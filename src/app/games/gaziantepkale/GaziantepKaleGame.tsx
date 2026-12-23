/**
 * Gaziantep Kalesi: "Antep'in Tepesi" (kısa oyun). Ana yönetici (ortak arayüz ve yürüyüş düzeni).
 *
 * Oyuncu köprüden merdivene, kapıdan tonozlu koridora ve tepeye yürür. 8 durak ve 5 buluntu: buluntunun başında E ile höyüğün
 * kesiti açılır; buluntu ait olduğu katmana yerleştirilir.
 */
import { RUN_SPEED, WALK_SPEED } from '../shared/speed';
import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import { create } from 'zustand';
import { Layers, Footprints, MousePointer2, Search } from 'lucide-react';
import { Controls, EndSheet, GameMenu, Hint, HudTheme, InfoSheet, InteractPrompt, Modal, Objective, StartSheet, TopRow } from '../shared/hud/Hud';
import { useSettings, useTier, dprFor } from '../shared/hud/settings';
import { Akici } from '../shared/Akici';
import { applyFp, easeFov, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { Joystick } from '../shared/Joystick';
import { WalkAudio, type Tier } from '../shared/walkKit';
import { Clouds, Sun } from '../shared/scenery';
import { Polish, SkyEnvironment } from '../shared/Polish';
import { BULUNTULAR, CARD_DONE, KATMANLAR, SPOTS, START, groundY, kat, katGuncelle, nearestBuluntu, nearestSpot, slide, walkable, yerlestir, type Buluntu, type Spot } from './site';
import { GameVR } from '../shared/xr/GameVR';
import { siteVR } from '../shared/xr/siteVR';
import { Arazi, Bitki, SUN_DIR, Yapilar, useMats } from './GaziantepModels';

const THEME = { accent: '#8a5a2b' };
const EYE = 1.62, WALK = WALK_SPEED, RUN = RUN_SPEED, FOV = 66;
const audio = new WalkAudio({ freq: 600, gain: 0.07 }, 'any');

type Card = Pick<Spot, 'id' | 'name' | 'kicker' | 'text' | 'source'>;
interface S { started: boolean; card: Card | null; seen: string[]; near: Spot | null; nearPatch: Buluntu | null; open: string | null; yanlis: string[]; solved: string[]; endShown: boolean; set: (p: Partial<S>) => void }
const INITIAL = { started: false, card: null, seen: [] as string[], near: null, nearPatch: null, open: null, yanlis: [] as string[], solved: [] as string[], endShown: false };
const useGk = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
const live = { x: START.at[0], z: START.at[1], view: { yaw: START.yaw, pitch: 0.04 }, speed: 0, bob: 0, fly: null as null | [number, number, number] };
const pause = { on: false };
const keys = new Set<string>();
/** Buluntuyu bir katmana koy; doğruysa kart açılır, değilse ipucu görünür */
function koy(o: Buluntu, katman: string) {
  const s = useGk.getState(); if (s.solved.includes(o.id)) return; if (!yerlestir(o, katman)) { s.set({ yanlis: [...s.yanlis, katman] }); audio.tone(false); return; }
  const solved = [...s.solved, o.id]; s.set({ solved, open: null, yanlis: [] }); audio.tone(true);
  if (solved.length === BULUNTULAR.length) { s.set({ card: CARD_DONE }); audio.speak(`${o.text} ${CARD_DONE.text}`); } else { s.set({ card: { id: o.id, kicker: `Katman bulundu · ${solved.length}/${BULUNTULAR.length}`, name: o.name, text: o.text, source: o.source } }); audio.speak(`${o.name}. ${o.text}`); }
}

export default function GaziantepKaleGame({ onExit }: { onExit: () => void }) {
  const [tier, indir] = useTier();
  const S = useGk(), G = useSettings();
  const stick = useRef({ x: 0, y: 0 });
  const reset = () => { Object.assign(live, { x: START.at[0], z: START.at[1], speed: 0 }); kat.k = 0; live.view.yaw = START.yaw; live.view.pitch = 0.04; };
  useEffect(() => { audio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => () => { audio.dispose(); useGk.setState(INITIAL); reset(); }, []);
  const inspect = useCallback((s: Spot) => { const st = useGk.getState(); st.set({ card: s, seen: st.seen.includes(s.id) ? st.seen : [...st.seen, s.id] }); audio.tone(true); audio.speak(`${s.name}. ${s.text}`); }, []);
  const close = useCallback(() => { useGk.getState().set({ card: null }); audio.hush(); }, []);
  const restart = useCallback(() => { audio.hush(); useGk.setState({ ...INITIAL, started: true }); reset(); }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      const s = useGk.getState(); if (!s.started || pause.on) return;
      if (e.code === 'KeyE') { if (s.card) close(); else if (s.open) s.set({ open: null }); else if (s.nearPatch && !s.solved.includes(s.nearPatch.id)) s.set({ open: s.nearPatch.id, yanlis: [] }); else if (s.near) inspect(s.near); }
      if (e.code === 'Escape') { if (s.card) close(); else if (s.open) s.set({ open: null }); }
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const blur = () => keys.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); keys.clear(); };
  }, [inspect, close]);

  useEffect(() => {
    if (!location.search.includes('debug')) return;
    (window as unknown as { __gkale: unknown }).__gkale = {
      go: (x: number, z: number, k = 0) => { live.x = x; live.z = z; kat.k = k; katGuncelle(x, z); useGk.getState().set({ started: true, card: null, open: null }); },
      kat: (v: number) => { kat.k = +v; }, ground: groundY, live, state: useGk.getState, walkable,
      look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; },
      open: (id: string | null) => useGk.getState().set({ open: id }),
      koy: (id: string, k: string) => koy(BULUNTULAR.find((o) => o.id === id)!, k),
      fly: (x: number, y: number, z: number) => { live.fly = [x, y, z]; }, land: () => { live.fly = null; },
    };
  }, []);

  const fpl = useFpLook(live.view, () => { const a = useGk.getState(); return a.started && !a.card && !a.open && !pause.on; }, () => audio.unlock());
  const total = SPOTS.length + BULUNTULAR.length, found = S.seen.length + S.solved.length, done = found >= total;
  const openP = S.open ? BULUNTULAR.find((p) => p.id === S.open)! : null;
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#eee6d6] text-white" style={{ touchAction: 'none' }} {...fpl.handlers}>
      <HudTheme theme={THEME}>
        <Canvas shadows={tier !== 'low' ? 'soft' : false} dpr={dprFor(tier)} gl={{ antialias: tier === 'high' }}
          camera={{ fov: FOV, near: 0.1, far: 30000, position: [START.at[0], groundY(...START.at) + EYE, START.at[1]] }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.85; }}>
          <Akici tier={tier} indir={indir} />
          <Suspense fallback={null}>
            <World tier={tier} />
            <Controller stick={stick} />
            <SkyEnvironment sky="#dde6ec" sun="#fff0d6" ground="#a8936a" sunDir={[SUN_DIR.x, SUN_DIR.y, SUN_DIR.z]} />
            <Polish tier={tier} />
            <GameVR opts={vrOpts(inspect, close)} />
          </Suspense>
        </Canvas>
        <TopRow onExit={onExit}
          objective={S.started ? <Objective icon={<Layers size={15} />} label={done ? 'Hepsini buldun' : `Buluntuları katmanına yerleştir · ${S.solved.length}/${BULUNTULAR.length}`} done={found} total={total} /> : undefined}
          right={<GameMenu onPause={(v) => { pause.on = v; if (v) keys.clear(); }} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} />} />
        {openP && <KesitPaneli o={openP} yanlis={S.yanlis} onClose={() => S.set({ open: null })} />}
        {S.started && (<>
          <Joystick stick={stick} onTouch={() => audio.unlock()} color="bg-[#8a5a2b]" />
          <LookCrosshair locked={fpl.locked} />
          {!S.card && !S.open && S.nearPatch && !S.solved.includes(S.nearPatch.id) && <InteractPrompt icon={<Layers size={18} />} label={`Yerleştir: ${S.nearPatch.name}`} onClick={() => S.set({ open: S.nearPatch!.id, yanlis: [] })} />}
          {!S.card && !S.open && !(S.nearPatch && !S.solved.includes(S.nearPatch.id)) && S.near && <InteractPrompt icon={<Search size={18} />} label={`İncele: ${S.near.name}`} onClick={() => inspect(S.near!)} muted={S.seen.includes(S.near.id)} />}
          {!S.card && !S.open && <Hint>Joystick ya da WASD ile yürü · buluntuya yaklaş, E ile katmanını seç · parıltılı ayrıntıda E</Hint>}
        </>)}
        {S.card && <InfoSheet kicker={S.card.kicker} title={S.card.name} text={S.card.text} source={S.card.source} onClose={close} onListen={() => { audio.hush(); audio.speak(`${S.card!.name}. ${S.card!.text}`); }} />}
        {!S.started && <StartSheet kicker="Gaziantep · Şahinbey" title="Antep'in Tepesi"
          intro={<>Kale bir höyüğün üstünde durur: her çağ bir öncekinin üstüne kurulmuş. Köprüyü geç, tonozlu koridordan tepeye çık; <b>5 buluntuyu</b> ait olduğu katmana yerleştir, <b>8 durağı</b> incele.</>}
          controls={CONTROLS} note="Sur planı ve arazi gerçek veriden; yükseklikler ve tepedeki kalıntıların yerleri fotoğraflardan tahmindir. Buluntuların yerleri, müze içi ve çevredeki binaların katları temsilîdir. Uydu görüntüsü: Sentinel-2 cloudless, EOX (2016, CC BY 4.0). Harita verisi: © OpenStreetMap katkıcıları." cta="Kaleye çık" ctaIcon={<Footprints size={18} />}
          onStart={() => { audio.unlock(); S.set({ started: true }); }} onExit={onExit} />}
        {S.started && done && !S.endShown && !S.card && <EndSheet kicker="Gaziantep Kalesi" title="Beş katman yerinde"
          text="Altı bin yıla yakın yerleşim, Roma kulesi, Justinianus'un surları, Memlûk onarımı ve Osmanlı kapısı tek tepede buluşuyor."
          stayLabel="Tepede kal" onStay={() => S.set({ endShown: true })} onExit={onExit} onRestart={restart} />}
      </HudTheme>
    </div>
  );
}
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick ya da <b>WASD</b> ile yürü</> },
  { icon: <MousePointer2 size={16} />, text: <>Ekranı ya da fareyle basılı tutup sürükle: bak</> },
  { icon: <Layers size={16} />, text: <>Buluntuya yaklaş: höyüğün kesitinde ait olduğu katmanı seç</> },
  { icon: <Search size={16} />, text: <>Parıltılı ayrıntıya yaklaş: <b>E</b> ile incele</> },
];
/** Höyüğün kesiti: beş katman üst üste; doğru katmana dokun */
function KesitPaneli({ o, yanlis, onClose }: { o: Buluntu; yanlis: string[]; onClose: () => void }) {
  return <Modal title={o.name} onClose={onClose} wide>
    <p className="mb-2 text-sm text-[#4a433c]">{o.soru}. Hangi katmana ait?</p>
    <svg viewBox="0 0 100 74" className="mx-auto block w-full max-w-[min(30rem,62vh)] touch-manipulation rounded-xl bg-[#dfe9ee]">
      <path d="M28 5 v-3 h5 v2 h6 v-2 h5 v2 h12 v-2 h5 v2 h6 v-2 h5 v3 z" fill="#b9a585" />
      {KATMANLAR.map((k, i) => { const y = 5 + i * 13.4, h = 13.4, g = (t: number) => 26 - 5.2 * t, a = g(i), b = g(i + 1), y2 = i === 4 ? 74 : y + h, w = yanlis.includes(k.id); return <g key={k.id} role="button" aria-label={`${k.ad}, ${k.tarih}`} tabIndex={0} className="cursor-pointer outline-none" onClick={() => koy(o, k.id)} onKeyDown={(e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); koy(o, k.id); } }}>
        <path d={`M${a} ${y} H${100 - a} L${100 - b} ${y2} H${b} Z`} fill={k.renk} opacity={w ? 0.45 : 1} stroke="#fff7ea" strokeWidth={0.5} />
        <text x={50} y={y + 6.4} textAnchor="middle" fontSize={4.6} fontWeight={700} fill={i < 3 ? '#1f1b17' : '#fff'}>{k.ad}{w ? ' ✕' : ''}</text><text x={50} y={y + 11} textAnchor="middle" fontSize={3.4} fill={i < 3 ? '#2d2620' : '#fff'}>{k.tarih}</text></g>; })}
    </svg>
    <p className="mt-2 min-h-5 text-center text-sm font-semibold text-[#1f1b17]" aria-live="polite">{yanlis.length ? `Bu katman değil. ${o.ipucu}` : 'Üstteki katman en yenisi, alttaki en eskisi.'}</p>
  </Modal>;
}

/* ---------- 3B dünya ---------- */
function World({ tier }: { tier: Tier }) {
  const m = useMats(), g = useRef<THREE.Group>(null), low = tier === 'low';
  const { scene } = useThree(); useEffect(() => { scene.environmentIntensity = 0.35; }, [scene]);
  useEffect(() => { g.current?.traverse((o) => { const mesh = o as THREE.Mesh; if (!mesh.isMesh) return; let cast = true; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.userData.noCast) { cast = false; break; } mesh.castShadow = cast; mesh.receiveShadow = true; }); }, [tier]);
  const sky = SUN_DIR.clone().multiplyScalar(1000);
  return (
    <group ref={g}>
      <group userData={{ noCast: true }}><Sky sunPosition={[sky.x, sky.y, sky.z]} turbidity={4} rayleigh={1.2} mieCoefficient={0.005} mieDirectionalG={0.85} /></group>
      <fog attach="fog" args={['#dfe0da', 600, 19000]} />
      <hemisphereLight args={['#e7eef2', '#8a7a58', 0.5]} />
      <Sun tier={tier} dir={SUN_DIR} intensity={5.5} color="#fff0d6" />
      {!low && <Clouds />}
      <Arazi m={m} />
      <Yapilar m={m} low={low} />
      <Bitki low={low} />
      <Markers />
    </group>
  );
}
function Markers() {
  const refs = useRef<(THREE.Mesh | null)[]>([]), tz = useRef<(THREE.Mesh | null)[]>([]), mat2 = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ff9a5a' }), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.85, depthWrite: false }), []);
  useFrame(({ clock }) => { const st = useGk.getState(); SPOTS.forEach((s, i) => { const m = refs.current[i]; if (!m) return; m.visible = !st.seen.includes(s.id); m.position.y = s.mark[1] + Math.sin(clock.elapsedTime * 2 + i) * 0.06; m.rotation.y = clock.elapsedTime * 1.2; }); BULUNTULAR.forEach((o, i) => { const m = tz.current[i]; if (m) { m.visible = !st.solved.includes(o.id); m.rotation.y = clock.elapsedTime; m.position.y = o.mark[1] + 0.35 + Math.sin(clock.elapsedTime * 2 + i) * 0.05; } }); });
  return <group userData={{ noCast: true }}>{SPOTS.map((s, i) => <mesh key={s.id} ref={(m) => { refs.current[i] = m; }} position={s.mark} material={mat}><octahedronGeometry args={[0.08, 0]} /></mesh>)}{BULUNTULAR.map((o, i) => <mesh key={o.id} ref={(m) => { tz.current[i] = m; }} position={o.mark} material={mat2}><coneGeometry args={[0.1, 0.2, 4]} /></mesh>)}</group>;
}

/* ---------- hareket + kamera ---------- */
function Controller({ stick }: { stick: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree(), nearId = useRef(''), patchId = useRef('');
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = useGk.getState(), active = S.started && !S.card && !S.open && !pause.on;
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const ky = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    let wx = active ? Math.max(-1, Math.min(1, stick.current.x + kx)) : 0, wy = active ? Math.max(-1, Math.min(1, stick.current.y + ky)) : 0;
    const len = Math.hypot(wx, wy); if (len > 1) { wx /= len; wy /= len; }
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN : WALK) * Math.min(1, len), y = live.view.yaw, f = -wy, s = wx;
    let dx = 0, dz = 0; if (len > 0.08) { const k = 1 / Math.max(1e-6, Math.hypot(f, s)); dx = (-Math.sin(y) * f + Math.cos(y) * s) * k * sp * dt; dz = (-Math.cos(y) * f - Math.sin(y) * s) * k * sp * dt; }
    const [nx, nz] = slide([live.x, live.z], dx, dz), moved = Math.hypot(nx - live.x, nz - live.z); live.x = nx; live.z = nz; live.speed = dt > 0 ? moved / dt : 0;
    live.bob += moved * 2.4;
    const near = S.started ? nearestSpot(live.x, live.z) : null; if ((near?.id ?? '') !== nearId.current) { nearId.current = near?.id ?? ''; S.set({ near }); }
    const np = S.started ? nearestBuluntu(live.x, live.z) : null; if ((np?.id ?? '') !== patchId.current) { patchId.current = np?.id ?? ''; S.set({ nearPatch: np }); }
    const sway = live.speed > 0.2 ? Math.sin(live.bob) * 0.03 : 0;
    if (live.fly) applyFp(camera, live.fly[0], live.fly[1], live.fly[2], live.view, 0); else applyFp(camera, live.x, groundY(live.x, live.z) + EYE, live.z, live.view, sway);
    easeFov(camera, FOV, dt);
  });
  return null;
}

/* ---------- VR (WebXR): katmanlar düğmelerle seçilir ---------- */
function vrOpts(inspect: (s: Spot) => void, close: () => void) {
  const C = () => useGk.getState();
  return siteVR({
    accent: THEME.accent, tag: 'Gaziantep Kalesi', live, walkable, ground: (x, z) => { katGuncelle(x, z); return groundY(x, z); }, get spots() { return SPOTS.filter((s) => s.k === kat.k); },
    state: C, inspect, close, start: () => { audio.unlock(); C().set({ started: true }); },
    objective: () => `Buluntuları katmanına yerleştir · ${C().solved.length}/${BULUNTULAR.length}`,
    progress: () => [C().seen.length + C().solved.length, SPOTS.length + BULUNTULAR.length],
    canMove: () => !C().open,
    modal: () => {
      const s = C(); if (!s.open) return null; const o = BULUNTULAR.find((q) => q.id === s.open)!;
      return { tag: 'Höyüğün kesiti', title: o.name, blocks: [{ k: 'p', t: o.soru + '. Hangi katmana ait?' }, ...(s.yanlis.length ? [{ k: 'n' as const, t: 'Bu katman değil. ' + o.ipucu }] : [])],
        buttons: [...KATMANLAR.map((k) => ({ label: `${k.ad} · ${k.tarih}`, run: () => koy(o, k.id) })), { label: 'Kapat', run: () => C().set({ open: null }) }] };
    },
    actions: () => { const s = C(); if (s.open || !s.nearPatch || s.solved.includes(s.nearPatch.id)) return []; const id = s.nearPatch.id; return [{ label: 'Yerleştir: ' + s.nearPatch.name, primary: true, run: () => C().set({ open: id, yanlis: [] }) }]; },
  });
}
