/**
 * Şırnak Cizre — Kırmızı Medrese: "Tuğla Tuğla" (kısa oyun). Ana yönetici (ortak arayüz ve yürüyüş düzeni).
 *
 * Oyuncu sokaktan eyvana, oradan avluya girer. 7 durak ve ustanın tezgâhı duran 3 yer: tezgâhta E ile örgü panosu açılır, eksik
 * tuğlaya dokundukça 45° döner; hepsi örgüye uyunca o yer tamamlanır.
 */
import { RUN_SPEED, WALK_SPEED } from '../shared/speed';
import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import { create } from 'zustand';
import { BrickWall, Footprints, MousePointer2, Search } from 'lucide-react';
import { Controls, EndSheet, GameMenu, Hint, HudTheme, InfoSheet, InteractPrompt, Modal, Objective, StartSheet, TopRow } from '../shared/hud/Hud';
import { useSettings, useTier, dprFor } from '../shared/hud/settings';
import { Akici } from '../shared/Akici';
import { applyFp, easeFov, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { Joystick } from '../shared/Joystick';
import { WalkAudio, type Tier } from '../shared/walkKit';
import { Clouds, Sun } from '../shared/scenery';
import { Polish, SkyEnvironment } from '../shared/Polish';
import { CARD_DONE, ORGULER, SPOTS, START, donukBas, groundY, kat, katGuncelle, nearestOrgu, nearestSpot, orguTamam, slide, walkable, type Orgu, type Spot } from './site';
import { GameVR } from '../shared/xr/GameVR';
import { siteVR } from '../shared/xr/siteVR';
import { Arazi, Bitki, SUN_DIR, Yapilar, useMats } from './CizreModels';
import { TEZGAH } from './yapi';

const THEME = { accent: '#a5482f' };
const EYE = 1.62, WALK = WALK_SPEED, RUN = RUN_SPEED, FOV = 66;
const audio = new WalkAudio({ freq: 600, gain: 0.07 }, 'any');

type Card = Pick<Spot, 'id' | 'name' | 'kicker' | 'text' | 'source'>;
interface S { started: boolean; card: Card | null; seen: string[]; near: Spot | null; nearPatch: Orgu | null; open: string | null; picks: Record<string, number[]>; solved: string[]; endShown: boolean; set: (p: Partial<S>) => void }
const INITIAL = { started: false, card: null, seen: [] as string[], near: null, nearPatch: null, open: null, picks: {} as Record<string, number[]>, solved: [] as string[], endShown: false };
const useCiz = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
const live = { x: START.at[0], z: START.at[1], view: { yaw: START.yaw, pitch: 0.04 }, speed: 0, bob: 0, fly: null as null | [number, number, number] };
const pause = { on: false };
const keys = new Set<string>();
const acilar = (o: Orgu, p: Record<string, number[]>) => p[o.id] ?? donukBas(o);
/** k. eksik tuğlayı 45° çevir; hepsi yerine oturduysa örgü tamam */
function cevir(o: Orgu, k: number) {
  const s = useCiz.getState(); if (s.solved.includes(o.id)) return; const a = acilar(o, s.picks).map((v, i) => (i === k ? (v + 45) % 180 : v)); s.set({ picks: { ...s.picks, [o.id]: a } }); audio.step(1200);
  if (!orguTamam(o, a)) return; const solved = [...s.solved, o.id]; s.set({ solved, open: null }); audio.tone(true);
  if (solved.length === ORGULER.length) { s.set({ card: CARD_DONE }); audio.speak(`${CARD_DONE.name}. ${CARD_DONE.text}`); } else { s.set({ card: { id: o.id, kicker: `Örgü tamam · ${solved.length}/${ORGULER.length}`, name: o.name, text: o.text, source: SPOTS[1].source } }); audio.speak(`${o.name}. ${o.text}`); }
}

export default function CizreGame({ onExit }: { onExit: () => void }) {
  const [tier, indir] = useTier();
  const S = useCiz(), G = useSettings();
  const stick = useRef({ x: 0, y: 0 });
  const reset = () => { Object.assign(live, { x: START.at[0], z: START.at[1], speed: 0 }); kat.alt = false; live.view.yaw = START.yaw; live.view.pitch = 0.04; };
  useEffect(() => { audio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => () => { audio.dispose(); useCiz.setState(INITIAL); reset(); }, []);
  const inspect = useCallback((s: Spot) => { const st = useCiz.getState(); st.set({ card: s, seen: st.seen.includes(s.id) ? st.seen : [...st.seen, s.id] }); audio.tone(true); audio.speak(`${s.name}. ${s.text}`); }, []);
  const close = useCallback(() => { useCiz.getState().set({ card: null }); audio.hush(); }, []);
  const restart = useCallback(() => { audio.hush(); useCiz.setState({ ...INITIAL, started: true }); reset(); }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      const s = useCiz.getState(); if (!s.started || pause.on) return;
      if (e.code === 'KeyE') { if (s.card) close(); else if (s.open) s.set({ open: null }); else if (s.nearPatch && !s.solved.includes(s.nearPatch.id)) s.set({ open: s.nearPatch.id }); else if (s.near) inspect(s.near); }
      if (e.code === 'Escape') { if (s.card) close(); else if (s.open) s.set({ open: null }); }
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const blur = () => keys.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); keys.clear(); };
  }, [inspect, close]);

  useEffect(() => {
    if (!location.search.includes('debug')) return;
    (window as unknown as { __cizre: unknown }).__cizre = {
      go: (x: number, z: number) => { live.x = x; live.z = z; kat.alt = false; katGuncelle(x, z); useCiz.getState().set({ started: true, card: null, open: null }); },
      kat: (v: boolean) => { kat.alt = v; }, ground: groundY, live, state: useCiz.getState, walkable,
      look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; },
      open: (id: string | null) => useCiz.getState().set({ open: id }),
      turn: (id: string, k: number) => cevir(ORGULER.find((o) => o.id === id)!, k),
      solve: (id: string) => { const o = ORGULER.find((q) => q.id === id)!; o.eksik.forEach((i, k) => { for (let n = 0; n < 4 && acilar(o, useCiz.getState().picks)[k] !== o.parca[i].a; n++) cevir(o, k); }); },
      fly: (x: number, y: number, z: number) => { live.fly = [x, y, z]; }, land: () => { live.fly = null; },
    };
  }, []);

  const fpl = useFpLook(live.view, () => { const a = useCiz.getState(); return a.started && !a.card && !a.open && !pause.on; }, () => audio.unlock());
  const total = SPOTS.length + ORGULER.length, found = S.seen.length + S.solved.length, done = found >= total;
  const openP = S.open ? ORGULER.find((p) => p.id === S.open)! : null;
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#eee4d6] text-white" style={{ touchAction: 'none' }} {...fpl.handlers}>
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
          objective={S.started ? <Objective icon={<BrickWall size={15} />} label={done ? 'Hepsini buldun' : `Tuğla örgüsünü tamamla · ${S.solved.length}/${ORGULER.length}`} done={found} total={total} /> : undefined}
          right={<GameMenu onPause={(v) => { pause.on = v; if (v) keys.clear(); }} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} />} />
        {openP && <OrguPaneli o={openP} a={acilar(openP, S.picks)} onClose={() => S.set({ open: null })} />}
        {S.started && (<>
          <Joystick stick={stick} onTouch={() => audio.unlock()} color="bg-[#a5482f]" />
          <LookCrosshair locked={fpl.locked} />
          {!S.card && !S.open && S.nearPatch && !S.solved.includes(S.nearPatch.id) && <InteractPrompt icon={<BrickWall size={18} />} label={`Ör: ${S.nearPatch.name}`} onClick={() => S.set({ open: S.nearPatch!.id })} />}
          {!S.card && !S.open && !(S.nearPatch && !S.solved.includes(S.nearPatch.id)) && S.near && <InteractPrompt icon={<Search size={18} />} label={`İncele: ${S.near.name}`} onClick={() => inspect(S.near!)} muted={S.seen.includes(S.near.id)} />}
          {!S.card && !S.open && <Hint>Joystick ya da WASD ile yürü · tuğla yığılı tezgâha yaklaş, E ile ör · parıltılı ayrıntıda E</Hint>}
        </>)}
        {S.card && <InfoSheet kicker={S.card.kicker} title={S.card.name} text={S.card.text} source={S.card.source} onClose={close} onListen={() => { audio.hush(); audio.speak(`${S.card!.name}. ${S.card!.text}`); }} />}
        {!S.started && <StartSheet kicker="Şırnak · Cizre · Medresa Sor" title="Tuğla Tuğla"
          intro={<>Adını kırmızı tuğlasından alan medrese Cizre surlarının üstüne oturur. Avluyu, mescidi ve mezar odasını gez; <b>3 tezgâhta</b> eksik tuğlaları yapının kendi örgüsüne göre çevir, <b>7 durağı</b> incele.</>}
          controls={CONTROLS} note="Plan 1973 rölövesinden, arazi ve yollar gerçek veriden. Yükseklikler fotoğraflardan tahmindir; eksik tuğlaların yerleri ve çevredeki binaların katları temsilîdir. Uydu görüntüsü: Sentinel-2 cloudless, EOX (2016, CC BY 4.0). Harita verisi: © OpenStreetMap katkıcıları." cta="Medreseye gir" ctaIcon={<Footprints size={18} />}
          onStart={() => { audio.unlock(); S.set({ started: true }); }} onExit={onExit} />}
        {S.started && done && !S.endShown && !S.card && <EndSheet kicker="Cizre" title="Kırmızı tuğlalar yerinde"
          text="Cizre beylerinin medresesi, kuzey kanadı temelleriyle, geri kalanı ayakta: aynı tuğla yön değiştirdikçe duvar, köşe ve kubbe oluyor."
          stayLabel="Avluda kal" onStay={() => S.set({ endShown: true })} onExit={onExit} onRestart={restart} />}
      </HudTheme>
    </div>
  );
}
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick ya da <b>WASD</b> ile yürü</> },
  { icon: <MousePointer2 size={16} />, text: <>Ekranı ya da fareyle basılı tutup sürükle: bak</> },
  { icon: <BrickWall size={16} />, text: <>Tezgâhta eksik tuğlaya dokun: her dokunuş 45° çevirir</> },
  { icon: <Search size={16} />, text: <>Parıltılı ayrıntıya yaklaş: <b>E</b> ile incele</> },
];
/** Örgü panosu: eksik tuğlalar açık renkli ve yanlış yönde; dokundukça döner */
function OrguPaneli({ o, a, onClose }: { o: Orgu; a: number[]; onClose: () => void }) {
  return <Modal title={o.name} onClose={onClose} wide>
    <p className="mb-2 text-sm text-[#4a433c]">{o.soru}: açık renkli tuğlalara dokunarak çevir. {o.ipucu}</p>
    <svg viewBox="0 0 100 100" className="mx-auto block w-full max-w-[min(26rem,52vh)] touch-manipulation rounded-xl bg-[#d9cdb8]">
      {o.parca.map((t, i) => { const k = o.eksik.indexOf(i), w = t.w ?? 18, h = 7; if (k < 0) return <rect key={i} x={t.x - w / 2} y={t.y - h / 2} width={w} height={h} rx={0.8} fill={['#8e4030', '#9a4835', '#83392b'][i % 3]} transform={`rotate(${t.a} ${t.x} ${t.y})`} />;
        const ok = a[k] === t.a; return <g key={i} role="button" aria-label={`Eksik tuğla ${k + 1}, ${ok ? 'yerinde' : 'çevir'}`} tabIndex={0} className="cursor-pointer outline-none" onClick={() => cevir(o, k)} onKeyDown={(e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); cevir(o, k); } }}>
          <circle cx={t.x} cy={t.y} r={10} fill="transparent" /><rect x={t.x - w / 2} y={t.y - h / 2} width={w} height={h} rx={0.8} fill={ok ? '#b5523a' : '#e9a06f'} stroke={ok ? '#5e2417' : '#5b2b17'} strokeWidth={ok ? 0.5 : 1} transform={`rotate(${a[k]} ${t.x} ${t.y})`} /></g>; })}
    </svg>
    <p className="mt-2 text-center text-sm font-semibold text-[#1f1b17]">{o.eksik.filter((i, k) => a[k] === o.parca[i].a).length}/{o.eksik.length} tuğla yerinde</p>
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
  useFrame(({ clock }) => { const st = useCiz.getState(); SPOTS.forEach((s, i) => { const m = refs.current[i]; if (!m) return; m.visible = !st.seen.includes(s.id); m.position.y = s.mark[1] + Math.sin(clock.elapsedTime * 2 + i) * 0.06; m.rotation.y = clock.elapsedTime * 1.2; }); ORGULER.forEach((o, i) => { const m = tz.current[i]; if (m) { m.visible = !st.solved.includes(o.id); m.rotation.y = clock.elapsedTime; m.position.y = 1.35 + Math.sin(clock.elapsedTime * 2 + i) * 0.05; } }); });
  return <group userData={{ noCast: true }}>{SPOTS.map((s, i) => <mesh key={s.id} ref={(m) => { refs.current[i] = m; }} position={s.mark} material={mat}><octahedronGeometry args={[0.08, 0]} /></mesh>)}{TEZGAH.map(([x, z], i) => <mesh key={i} ref={(m) => { tz.current[i] = m; }} position={[x, 1.35, z]} material={mat2}><boxGeometry args={[0.2, 0.07, 0.1]} /></mesh>)}</group>;
}

/* ---------- hareket + kamera ---------- */
function Controller({ stick }: { stick: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree(), nearId = useRef(''), patchId = useRef('');
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = useCiz.getState(), active = S.started && !S.card && !S.open && !pause.on;
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const ky = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    let wx = active ? Math.max(-1, Math.min(1, stick.current.x + kx)) : 0, wy = active ? Math.max(-1, Math.min(1, stick.current.y + ky)) : 0;
    const len = Math.hypot(wx, wy); if (len > 1) { wx /= len; wy /= len; }
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN : WALK) * Math.min(1, len), y = live.view.yaw, f = -wy, s = wx;
    let dx = 0, dz = 0; if (len > 0.08) { const k = 1 / Math.max(1e-6, Math.hypot(f, s)); dx = (-Math.sin(y) * f + Math.cos(y) * s) * k * sp * dt; dz = (-Math.cos(y) * f - Math.sin(y) * s) * k * sp * dt; }
    const [nx, nz] = slide([live.x, live.z], dx, dz), moved = Math.hypot(nx - live.x, nz - live.z); live.x = nx; live.z = nz; live.speed = dt > 0 ? moved / dt : 0;
    live.bob += moved * 2.4;
    const near = S.started ? nearestSpot(live.x, live.z) : null; if ((near?.id ?? '') !== nearId.current) { nearId.current = near?.id ?? ''; S.set({ near }); }
    const np = S.started ? nearestOrgu(live.x, live.z) : null; if ((np?.id ?? '') !== patchId.current) { patchId.current = np?.id ?? ''; S.set({ nearPatch: np }); }
    const sway = live.speed > 0.2 ? Math.sin(live.bob) * 0.03 : 0;
    if (live.fly) applyFp(camera, live.fly[0], live.fly[1], live.fly[2], live.view, 0); else applyFp(camera, live.x, groundY(live.x, live.z) + EYE, live.z, live.view, sway);
    easeFov(camera, FOV, dt);
  });
  return null;
}

/* ---------- VR (WebXR): eksik tuğlalar düğmelerle çevrilir ---------- */
const YON = ['yatay', 'sola eğik', 'dikey', 'sağa eğik'];
function vrOpts(inspect: (s: Spot) => void, close: () => void) {
  const C = () => useCiz.getState();
  return siteVR({
    accent: THEME.accent, tag: 'Cizre · Kırmızı Medrese', live, walkable, ground: (x, z) => { katGuncelle(x, z); return groundY(x, z); }, spots: SPOTS,
    state: C, inspect, close, start: () => { audio.unlock(); C().set({ started: true }); },
    objective: () => `Tuğla örgüsünü tamamla · ${C().solved.length}/${ORGULER.length}`,
    progress: () => [C().seen.length + C().solved.length, SPOTS.length + ORGULER.length],
    canMove: () => !C().open,
    modal: () => {
      const s = C(); if (!s.open) return null; const o = ORGULER.find((q) => q.id === s.open)!, a = acilar(o, s.picks), kalan = o.eksik.findIndex((i, k) => a[k] !== o.parca[i].a), k = Math.max(0, kalan), i = o.eksik[k], t = o.parca[i];
      const kom = o.parca.filter((_, j) => j !== i && !o.eksik.includes(j)).sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y))[0];
      return { tag: 'Tuğla örgüsü', title: o.name, blocks: [{ k: 'p', t: `Eksik tuğla ${k + 1}/${o.eksik.length}: şimdi ${YON[Math.round(a[k] / 45) % 4]}. En yakın komşusu ${YON[Math.round(kom.a / 45) % 4]}.` }, { k: 'n', t: 'İpucu: ' + o.ipucu }],
        buttons: [{ label: 'Tuğlayı çevir', primary: true, run: () => cevir(o, k) }, { label: 'Kapat', run: () => C().set({ open: null }) }] };
    },
    actions: () => { const s = C(); if (s.open || !s.nearPatch || s.solved.includes(s.nearPatch.id)) return []; const id = s.nearPatch.id; return [{ label: 'Ör: ' + s.nearPatch.name, primary: true, run: () => C().set({ open: id }) }]; },
  });
}
