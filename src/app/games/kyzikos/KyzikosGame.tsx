/**
 * Kyzikos Antik Kenti — "Hadrian'ın Tapınağı". Ana yönetici (ortak arayüz ve yürüyüş düzeni).
 *
 * İki yer vardır: tapınağın höyüğü (basamaklar, mermer parçalar, tonozlu galeri, kireç kuyusu) ve 1,6 km kuzeydoğudaki amfiteatr vadisi; düğmeyle geçilir.
 * Yaklaşınca "İncele" istemi çıkar (E). Zaman merceği (T) yapıların temsilî eski hâlini gösterir. Kroki (M).
 */
import { RUN_SPEED, WALK_SPEED } from '../shared/speed';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor, Sky } from '@react-three/drei';
import { create } from 'zustand';
import { ArrowRightLeft, Footprints, History, Landmark, Map as MapIcon, MousePointer2, Search } from 'lucide-react';
import { ActionDock, Controls, EndSheet, GameMenu, Hint, HudTheme, IconButton, InfoSheet, InteractPrompt, Objective, RoundAction, StartSheet, Toast, TopRow } from '../shared/hud/Hud';
import { adaptive, initialTier, useSettings } from '../shared/hud/settings';
import { applyFp, easeFov, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { Joystick } from '../shared/Joystick';
import { WalkAudio, type Tier } from '../shared/walkKit';
import { Clouds, Sun } from '../shared/scenery';
import { Polish, SkyEnvironment } from '../shared/Polish';
import { GameVR } from '../shared/xr/GameVR';
import { siteVR } from '../shared/xr/siteVR';
import { AMFI, AMFI_START, AREA, BLOCKS, CAPITAL, GAL, KILN, LENS_TARGETS, PIERS, POD, SPOIL, SPOTS, START, groundY, inGallery, lensTargetsAt, lensWalk, lensY, near as nearFree, nearestSpot, slide, stream, walkable, yerOf, type Spot, type Yer } from './site';
import { Amphi, Grass, Kiln, Marbles, Mound, Plants, Poles, Reconstruction, Reeds, SUN_DIR, Terrain, lens as lensAmt, useMats } from './KyzikosModels';

const THEME = { accent: '#7a6a42' };
const EYE = 1.62, WALK = WALK_SPEED, RUN = RUN_SPEED;
const audio = new WalkAudio({ freq: 620, gain: 0.07 }, 'any');

/* ---------- durum ---------- */
interface S { started: boolean; card: Spot | null; seen: string[]; near: Spot | null; map: boolean; endShown: boolean; lens: boolean; lensSeen: string[]; toast: string | null; yer: Yer; set: (p: Partial<S>) => void }
const INITIAL = { started: false, card: null, seen: [] as string[], near: null, map: false, endShown: false, lens: false, lensSeen: [] as string[], toast: null as string | null, yer: 'tapinak' as Yer };
const useKyz = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
let toastTimer = 0;
/** Mercek açıkken oyuncu bir hedefin yakınındaysa o hedef "görüldü" sayılır ve kısa bir bildirim çıkar */
function markLens() { const s = useKyz.getState(); if (!s.lens) return; const fresh = lensTargetsAt(live.x, live.z).filter((id) => !s.lensSeen.includes(id)); if (!fresh.length) return;
  const names = fresh.map((id) => LENS_TARGETS.find((t) => t.id === id)!.name).join(' ve '); s.set({ lensSeen: [...s.lensSeen, ...fresh], toast: `${names}: eski hâli görüldü (canlandırma temsilîdir)` }); audio.tone(true);
  clearTimeout(toastTimer); toastTimer = window.setTimeout(() => useKyz.getState().set({ toast: null }), 3200); }
function say(toast: string) { useKyz.getState().set({ toast }); clearTimeout(toastTimer); toastTimer = window.setTimeout(() => useKyz.getState().set({ toast: null }), 3200); }
const free = (x: number, z: number) => (useKyz.getState().lens ? lensWalk(x, z) : walkable(x, z));
const height = (x: number, z: number) => { const v = lensAmt.v; return v < 0.01 ? groundY(x, z) : groundY(x, z) * (1 - v) + lensY(x, z) * v; };
function toggleLens() { const s = useKyz.getState(); if (!s.lens && inGallery(live.x, live.z)) return say('Zaman merceği galeride çalışmaz: önce dışarı çık'); s.set({ lens: !s.lens }); [live.x, live.z] = nearFree(free, live.x, live.z); audio.tone(!s.lens); markLens(); }
/** Tapınak ile amfiteatr arasında geçiş (arada 1,6 km var) */
function travel() { const s = useKyz.getState(), yer: Yer = s.yer === 'amfi' ? 'tapinak' : 'amfi', p = yer === 'amfi' ? AMFI_START : START; [live.x, live.z] = p.at; live.view.yaw = p.yaw; live.view.pitch = -0.02; lensAmt.v = 0; s.set({ yer, lens: false, card: null, near: null }); audio.tone(true); say(yer === 'amfi' ? 'Amfiteatr: tapınağın 1,6 km kuzeydoğusu' : 'Hadrian Tapınağı'); }
const GO = (y: Yer) => (y === 'amfi' ? 'Tapınağa dön' : 'Amfiteatra git (1,6 km)');
const live = { x: START.at[0], z: START.at[1], view: { yaw: START.yaw, pitch: -0.02 }, speed: 0, bob: 0, fly: null as null | [number, number, number] };
const pause = { on: false };
const keys = new Set<string>();

export default function KyzikosGame({ onExit }: { onExit: () => void }) {
  const [tier, setTier] = useState<Tier>(() => initialTier());
  const S = useKyz(), G = useSettings();
  const stick = useRef({ x: 0, y: 0 });
  useEffect(() => { audio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => () => { audio.dispose(); lensAmt.v = 0; useKyz.setState(INITIAL); Object.assign(live, { x: START.at[0], z: START.at[1], speed: 0 }); live.view.yaw = START.yaw; live.view.pitch = -0.02; }, []);

  const inspect = useCallback((s: Spot) => {
    const st = useKyz.getState(); st.set({ card: s, seen: st.seen.includes(s.id) ? st.seen : [...st.seen, s.id] }); audio.tone(true); audio.speak(`${s.name}. ${s.text}`);
  }, []);
  const close = useCallback(() => { useKyz.getState().set({ card: null }); audio.hush(); }, []);
  const restart = useCallback(() => { audio.hush(); lensAmt.v = 0; useKyz.setState({ ...INITIAL, started: true }); Object.assign(live, { x: START.at[0], z: START.at[1], speed: 0 }); live.view.yaw = START.yaw; live.view.pitch = -0.02; }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      const s = useKyz.getState(); if (!s.started || pause.on) return;
      if (e.code === 'KeyE') { if (s.card) close(); else if (s.near) inspect(s.near); }
      if (e.code === 'Escape' && s.card) { close(); e.preventDefault(); }
      if (e.code === 'KeyM') s.set({ map: !s.map });
      if (e.code === 'KeyT' && !s.card) toggleLens();
      if (e.code === 'KeyG' && !s.card) travel();
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const blur = () => keys.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); keys.clear(); };
  }, [inspect, close]);

  useEffect(() => {
    if (!location.search.includes('debug')) return;
    (window as unknown as { __kyz: unknown }).__kyz = {
      live, travel, gy: height, go: (x: number, z: number) => { live.x = x; live.z = z; useKyz.getState().set({ started: true, card: null, yer: yerOf(x) }); },
      look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; },
      spot: (id: string) => { const s = SPOTS.find((q) => q.id === id); if (s) { live.x = s.at[0]; live.z = s.at[1]; useKyz.getState().set({ started: true, card: null, yer: yerOf(live.x) }); } },
      map: (v: boolean) => useKyz.getState().set({ map: v }),
      fly: (x: number, y: number, z: number) => { live.fly = [x, y, z]; },
      land: () => { live.fly = null; },
      seeAll: () => useKyz.getState().set({ seen: SPOTS.map((s) => s.id), lensSeen: LENS_TARGETS.map((t) => t.id) }),
      lens: (v: boolean) => { useKyz.getState().set({ lens: v }); lensAmt.v = v ? 1 : 0; markLens(); },
      SPOTS,
    };
  }, []);

  const fpl = useFpLook(live.view, () => { const a = useKyz.getState(); return a.started && !a.card && !pause.on; }, () => audio.unlock());
  const total = SPOTS.length + LENS_TARGETS.length, found = S.seen.length + S.lensSeen.length, done = found >= total;
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#dde7ee] text-white" style={{ touchAction: 'none' }} {...fpl.handlers}>
      <HudTheme theme={THEME}>
        <Canvas shadows={tier !== 'low' ? 'soft' : false} dpr={tier === 'high' ? [1, 2] : tier === 'medium' ? [1, 1.5] : [0.75, 1]} gl={{ antialias: tier === 'high' }}
          camera={{ fov: 66, near: 0.12, far: 16000, position: [START.at[0], groundY(START.at[0], START.at[1]) + EYE, START.at[1]] }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.85; }}>
          {adaptive(G) && <PerformanceMonitor bounds={() => [28, 55]} flipflops={2} onDecline={() => setTier((t) => (t === 'high' ? 'medium' : 'low'))} />}
          <Suspense fallback={null}>
            <World tier={tier} />
            <Controller stick={stick} />
            <SkyEnvironment sky="#d3e3ee" sun="#fff1dc" ground="#84906a" sunDir={[SUN_DIR.x, SUN_DIR.y, SUN_DIR.z]} />
            <Polish tier={tier} />
            <GameVR opts={vrOpts(inspect, close)} />
          </Suspense>
        </Canvas>
        <TopRow onExit={onExit}
          objective={S.started ? <Objective icon={<Landmark size={15} />} label={done ? 'Hepsini buldun' : 'İzleri bul, eski hâlini gör'} done={found} total={total} /> : undefined}
          right={<>{S.started && <IconButton label="Krokiyi aç/kapat (M)" active={S.map} onClick={() => S.set({ map: !S.map })}><MapIcon size={18} /></IconButton>}<GameMenu onPause={(v) => { pause.on = v; if (v) keys.clear(); }} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} /></>} />
        <div className="pointer-events-none absolute inset-0 transition-opacity duration-700" style={{ opacity: S.lens ? 1 : 0, background: 'radial-gradient(ellipse at center, rgba(255,226,170,0.10) 40%, rgba(150,100,40,0.38) 100%)' }} />
        {S.started && S.map && <Kroki seen={S.seen} lensSeen={S.lensSeen} />}
        {S.started && (<>
          <Joystick stick={stick} onTouch={() => audio.unlock()} color="bg-[#7a6a42]" />
          <LookCrosshair locked={fpl.locked} />
          {!S.card && S.near && <InteractPrompt icon={<Search size={18} />} label={`İncele: ${S.near.name}`} onClick={() => inspect(S.near!)} muted={S.seen.includes(S.near.id)} />}
          {!S.card && <ActionDock><RoundAction label="Zaman merceği (T)" primary={S.lens} size={56} onClick={toggleLens}><History size={24} /></RoundAction><RoundAction label={`${GO(S.yer)} (G)`} onClick={travel}><ArrowRightLeft size={20} /></RoundAction></ActionDock>}
          <Toast text={S.toast} tone="ok" />
          {!S.card && <Hint>Joystick ya da WASD ile yürü · E ile incele · saat: zaman merceği · ok: {S.yer === 'amfi' ? 'tapınağa dön' : 'amfiteatra git'}<span className="hidden [@media(pointer:fine)]:inline"> · fareyle sürükle: bak · M: kroki</span></Hint>}
        </>)}
        {S.card && <InfoSheet kicker={`${S.card.kicker} · ${S.seen.length}/${SPOTS.length}`} title={S.card.name} text={S.card.text} source={S.card.source} onClose={close} onListen={() => speakAgain(S.card!)} />}
        {!S.started && <StartSheet kicker="Balıkesir · Erdek · Kyzikos" title="Hadrian'ın Tapınağı"
          intro={<>Bir tepeye dönüşen dev tapınağın basamaklarını, yirmi tonluk başlığını ve altındaki tonozlu galeriyi gez; ok düğmesiyle 1,6 km uzaktaki amfiteatra geç. <b>9 ayrıntıyı</b> incele, <b>zaman merceğiyle</b> iki yapının eski hâlini gör.</>}
          controls={CONTROLS} note="Arazi ve ana ölçüler gerçektir. Küçük blokların yeri, galerinin içi ve mercekteki eski hâl temsilîdir." cta="Antik kente gir" ctaIcon={<Footprints size={18} />}
          onStart={() => { audio.unlock(); S.set({ started: true }); }} onExit={onExit} />}
        {S.started && done && !S.endShown && !S.card && <EndSheet kicker="Kyzikos" title="Ovanın ortasındaki dev"
          text="Tapınağın ve amfiteatrın eski hâlini merceğin altında gördün. 1431'de 31 sütunu ayakta olan tapınaktan bugün geriye temeli, galerileri ve kırık mermerleri kaldı; taşları yüzyıllarca kireç ocaklarında yakıldı."
          stayLabel="Ovada kal" onStay={() => S.set({ endShown: true })} onExit={onExit} onRestart={restart} />}
      </HudTheme>
    </div>
  );
}
function speakAgain(s: Spot) { audio.hush(); audio.speak(`${s.name}. ${s.text}`); }
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick ya da <b>WASD</b> ile yürü (A/D yana adım, Shift: hızlı)</> },
  { icon: <MousePointer2 size={16} />, text: <>Ekranı ya da fareyle basılı tutup sürükle: bak</> },
  { icon: <Search size={16} />, text: <>Parıltılı ayrıntıya yaklaş: <b>E</b> ya da düğme ile incele · <b>M</b>: kroki</> },
  { icon: <History size={16} />, text: <>Saat düğmesi ya da <b>T</b>: zaman merceği (yapıların eski hâli)</> },
  { icon: <ArrowRightLeft size={16} />, text: <>Ok düğmesi ya da <b>G</b>: tapınak ile amfiteatr arasında geç</> },
];

/* ---------- 3B dünya ---------- */
function World({ tier }: { tier: Tier }) {
  const m = useMats(), g = useRef<THREE.Group>(null), ruin = useRef<THREE.Group>(null), low = tier === 'low', yer = useKyz((s) => s.yer), lens = useKyz((s) => s.lens);
  const { scene } = useThree(); useEffect(() => { scene.environmentIntensity = 0.35; }, [scene]);
  useEffect(() => { g.current?.traverse((o) => { const mesh = o as THREE.Mesh; if (!mesh.isMesh) return; let cast = true; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.userData.noCast) { cast = false; break; } mesh.castShadow = cast; mesh.receiveShadow = true; }); }, [tier, yer, lens]);
  useFrame(() => { if (ruin.current) ruin.current.visible = lensAmt.v < 0.5; });
  const sky = SUN_DIR.clone().multiplyScalar(1000);
  return (
    <group ref={g}>
      <group userData={{ noCast: true }}><Sky distance={14000} sunPosition={[sky.x, sky.y, sky.z]} turbidity={3.2} rayleigh={1.3} mieCoefficient={0.005} mieDirectionalG={0.85} /></group>
      <fog attach="fog" args={['#d8e2e8', 500, 11000]} />
      <hemisphereLight args={['#e6eef4', '#8a8266', 0.5]} />
      <Sun tier={tier} dir={SUN_DIR} intensity={5.2} color="#fff0d8" />
      {!low && <Clouds />}
      <Terrain m={m} />
      <Poles m={m} />
      <Kiln m={m} />
      <group ref={ruin}>{yer === 'tapinak' ? <><Mound m={m} /><Marbles m={m} /></> : <><Amphi m={m} /><Reeds n={low ? 350 : 1100} /></>}<Grass yer={yer} n={low ? 2500 : 11000} /></group>
      <Plants yer={yer} low={low} lensOn={lens} />
      <Reconstruction m={m} />
      <Markers />
    </group>
  );
}
/** Bulunmamış ayrıntıların üstünde hafif parıltı (yakınken belirginleşir) */
function Markers() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.85, depthWrite: false }), []);
  useFrame(({ clock }) => { const seen = useKyz.getState().seen;
    SPOTS.forEach((s, i) => { const m = refs.current[i]; if (!m) return; m.visible = !seen.includes(s.id); const d = Math.hypot(live.x - s.at[0], live.z - s.at[1]);
      m.position.y = s.mark[1] + Math.sin(clock.elapsedTime * 2 + i) * 0.08; m.rotation.y = clock.elapsedTime * 1.2; m.scale.setScalar(d < 25 ? 1 : 0.6); }); });
  return <group userData={{ noCast: true }}>{SPOTS.map((s, i) => <mesh key={s.id} ref={(m) => { refs.current[i] = m; }} position={s.mark} material={mat}><octahedronGeometry args={[0.1, 0]} /></mesh>)}</group>;
}

/* ---------- hareket + kamera ---------- */
function Controller({ stick }: { stick: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree(), nearId = useRef('');
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = useKyz.getState(), active = S.started && !S.card && !pause.on;
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const ky = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    let wx = active ? Math.max(-1, Math.min(1, stick.current.x + kx)) : 0, wy = active ? Math.max(-1, Math.min(1, stick.current.y + ky)) : 0;
    const len = Math.hypot(wx, wy); if (len > 1) { wx /= len; wy /= len; }
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN : WALK) * Math.min(1, len), y = live.view.yaw, f = -wy, s = wx;
    let dx = 0, dz = 0; if (len > 0.08) { const k = 1 / Math.max(1e-6, Math.hypot(f, s)); dx = (-Math.sin(y) * f + Math.cos(y) * s) * k * sp * dt; dz = (-Math.cos(y) * f - Math.sin(y) * s) * k * sp * dt; }
    const [nx, nz] = slide([live.x, live.z], dx, dz, free), moved = Math.hypot(nx - live.x, nz - live.z); live.x = nx; live.z = nz; live.speed = dt > 0 ? moved / dt : 0;
    live.bob += moved * 2.4;
    const near = S.started ? nearestSpot(live.x, live.z) : null; if ((near?.id ?? '') !== nearId.current) { nearId.current = near?.id ?? ''; S.set({ near }); }
    const gy = height(live.x, live.z), sway = live.speed > 0.2 ? Math.sin(live.bob) * 0.035 : 0;
    if (live.fly) applyFp(camera, live.fly[0], live.fly[1], live.fly[2], live.view, 0); else applyFp(camera, live.x, gy + EYE, live.z, live.view, sway);
    lensAmt.v += ((S.lens ? 1 : 0) - lensAmt.v) * Math.min(1, dt * 3); if (S.lens) markLens();
    easeFov(camera, 66, dt);
  });
  return null;
}

/* ---------- kroki ---------- */
function Kroki({ seen, lensSeen }: { seen: string[]; lensSeen: string[] }) {
  const [, force] = useState(0);
  useEffect(() => { const id = setInterval(() => force((x) => x + 1), 200); return () => clearInterval(id); }, []);
  const yer = useKyz((s) => s.yer), A = AREA[yer], sx = (x: number) => x - A.x0, sz = (z: number) => z - A.z0, W = A.x1 - A.x0, Hh = A.z1 - A.z0, box = (r: { x0: number; x1: number; z0: number; z1: number }, fill: string, key?: number) => <rect key={key} x={sx(r.x0)} y={sz(r.z0)} width={r.x1 - r.x0} height={r.z1 - r.z0} fill={fill} />;
  return (
    <div className="pointer-events-none absolute right-3 top-[68px] z-30 w-44 rounded-xl bg-[#f7f5f1]/92 p-1.5 text-[#1f1b17] ring-1 ring-black/5 backdrop-blur-md sm:top-[72px] sm:w-56" aria-label="Kroki (kuzey yukarıda)">
      <svg viewBox={`0 0 ${W} ${Hh}`} className="w-full overflow-hidden">
        <rect width={W} height={Hh} rx={4} fill="#c3cb9c" />
        {yer === 'tapinak' ? <>
          {box({ x0: POD.x0 - 10, x1: POD.x1, z0: POD.z0 - 12, z1: 0 }, '#a3ad78')}{box({ x0: -40, x1: 58, z0: -5.4, z1: 5 }, '#e6dfcd')}{GAL.map((q, i) => box(q, '#5b5040', i))}{box(SPOIL, '#b3a587')}
          {BLOCKS.map((q, i) => <circle key={i} cx={sx(q.x)} cy={sz(q.z)} r={0.8} fill="#f4f0e6" />)}<circle cx={sx(CAPITAL.c[0])} cy={sz(CAPITAL.c[1])} r={2} fill="#fff" stroke="#7a6c58" strokeWidth={0.5} /><circle cx={sx(KILN.c[0])} cy={sz(KILN.c[1])} r={2} fill="#4a4034" />
        </> : <>
          <ellipse cx={sx(AMFI.c[0])} cy={sz(AMFI.c[1])} rx={AMFI.a} ry={AMFI.b} fill="#b4bb8a" stroke="#7a6c58" strokeWidth={1} strokeDasharray="4 3" /><ellipse cx={sx(AMFI.c[0])} cy={sz(AMFI.c[1])} rx={AMFI.a * AMFI.arena} ry={AMFI.b * AMFI.arena} fill="#d6d3a4" />
          <polyline points={Array.from({ length: 29 }, (_, i) => { const d = -130 + i * 10; return `${sx(AMFI.c[0] + stream(d)[0])},${sz(AMFI.c[1] + d)}`; }).join(' ')} fill="none" stroke="#6f97a5" strokeWidth={2} />
          {PIERS.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sz(p.z)} r={4} fill="#8a7a60" />)}
        </>}
        {SPOTS.filter((s) => yerOf(s.at[0]) === yer).map((s) => <circle key={s.id} cx={sx(s.at[0])} cy={sz(s.at[1])} r={yer === 'amfi' ? 4.4 : 3.2} fill={seen.includes(s.id) ? THEME.accent : '#fff'} stroke={THEME.accent} strokeWidth={0.8} />)}
        <g transform={`translate(${sx(live.x)} ${sz(live.z)}) rotate(${(-live.view.yaw * 180) / Math.PI}) scale(${yer === 'amfi' ? 2.4 : 1.7})`}><path d="M0,-3 L2.2,2.2 L0,1.1 L-2.2,2.2 Z" fill="#1f1b17" stroke="#fff" strokeWidth={0.4} /></g>
      </svg>
      <p className="px-1 pb-0.5 text-[11px] font-semibold text-[#4a433c]">Kroki · {seen.length}/{SPOTS.length} ayrıntı · {lensSeen.length}/{LENS_TARGETS.length} eski hâl</p>
      <p className="px-1 text-[8px] leading-tight text-[#6b6258]">Uydu zemini: EOxCloudless (cloudless.eox.at), EOX IT Services GmbH, Copernicus Sentinel verisi 2016, CC BY 4.0 (renkleri değiştirildi)</p>
    </div>
  );
}

/** VR (ortak siteVR): yürüyüş, parıltılı ayrıntılar ve oyuna özgü düğmeler başlıktaki panelde */
function vrOpts(inspect: (s: Spot) => void, close: () => void) {
  const st = () => useKyz.getState();
  return siteVR({ accent: THEME.accent, tag: 'Kyzikos', live, walkable: free, ground: height, spots: SPOTS, state: st, inspect, close, start: () => st().set({ started: true }),
    progress: () => [st().seen.length + st().lensSeen.length, SPOTS.length + LENS_TARGETS.length],
    objective: () => st().lens ? 'Zaman merceği açık: kalıntıların yanında dolaş' : 'Ayrıntıları bul, zaman merceğiyle bak',
    actions: () => { const s = st(), out: { label: string; primary?: boolean; run: () => void }[] = [];
      if (s.near) { const n = s.near; out.push({ label: 'İncele: ' + n.name, primary: true, run: () => inspect(n) }); }
      out.push({ label: s.lens ? 'Zaman merceğini kapat' : 'Zaman merceği', primary: !out.length, run: toggleLens }, { label: GO(s.yer), run: travel });
      return out; },
  });
}
