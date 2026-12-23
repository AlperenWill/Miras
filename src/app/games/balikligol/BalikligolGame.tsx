/**
 * Balıklıgöl — ana yönetici (ortak arayüz ve yürüyüş düzeni).
 *
 * Gerçek plan üstünde 1:1: göl çevresi, Rızvaniye Camii ve avlusu, park, Aynzeliha yürünür; kent, kale ve Mevlid-i Halil Camii
 * uzaktan görünür. Duraklar E ile incelenir, göl kıyısında F ile balıklara yem atılır. Kroki (M): durağa dokununca oraya gidilir.
 */
import { RUN_SPEED, WALK_SPEED } from '../shared/speed';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor, Sky } from '@react-three/drei';
import { create } from 'zustand';
import { Fish, Footprints, Map as MapIcon, MousePointer2, ScrollText, Search } from 'lucide-react';
import { ActionDock, Controls, EndSheet, GameMenu, Hint, HudTheme, IconButton, InfoSheet, InteractPrompt, Objective, RoundAction, StartSheet, Toast, TopRow } from '../shared/hud/Hud';
import { adaptive, initialTier, useSettings } from '../shared/hud/settings';
import { applyFp, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { Joystick } from '../shared/Joystick';
import { WalkAudio, type Tier } from '../shared/walkKit';
import { Clouds, Sun } from '../shared/scenery';
import { Polish, SkyEnvironment } from '../shared/Polish';
import { Crowd } from '../shared/Crowd';
import { GameVR, useXr } from '../shared/xr/GameVR';
import { siteVR } from '../shared/xr/siteVR';
import { BOXES, COURT_POLY, EYE, LAKE, LIMIT, PATHS, SPOTS, START, TREES, ZELIHA, blocked, feedPoint, floorAt, move, nearestSpot, terrain, type Spot, type V2 } from './site';
import { Buildings } from './Buildings';
import { Carp, Furniture, Grass, Ground, Jets, SUN_DIR, Trees, Water, throwFeed } from './Nature';
import { Far } from './Far';
import { useMats } from './mats';
import { PEOPLE } from './people';
import { PHOTOS } from './photos';

const THEME = { accent: '#1f6f6b' };
const FOV = 66;
const audio = new WalkAudio({ freq: 480, gain: 0.07 }, 'any');

/* ---------- durum ---------- */
interface S { started: boolean; card: Spot | null; seen: string[]; near: Spot | null; map: boolean; endShown: boolean; fed: boolean; canFeed: boolean; toast: string | null; set: (p: Partial<S>) => void }
const INITIAL = { started: false, card: null, seen: [] as string[], near: null, map: false, endShown: false, fed: false, canFeed: false, toast: null as string | null };
const useBalik = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
const live = { x: START.at[0], y: 0, z: START.at[1], view: { yaw: START.yaw, pitch: 0.02 }, speed: 0, bob: 0, t: 0, feedAt: -9, fly: null as null | [number, number, number] };
const pause = { on: false };
const keys = new Set<string>();
let toastT: ReturnType<typeof setTimeout> | undefined;
const say = (t: string, ms = 3600) => { clearTimeout(toastT); useBalik.getState().set({ toast: t }); toastT = setTimeout(() => useBalik.getState().set({ toast: null }), ms); };
const yawTo = (from: V2, to: [number, number, number]) => Math.atan2(from[0] - to[0], from[1] - to[2]);
function travel(s: Spot) { const y = floorAt(...s.at) ?? 0; Object.assign(live, { x: s.at[0], y, z: s.at[1], speed: 0, fly: null }); live.view.yaw = yawTo(s.at, s.mark); live.view.pitch = Math.max(-0.3, Math.min(0.4, Math.atan2(s.mark[1] - y - EYE, Math.hypot(s.mark[0] - s.at[0], s.mark[2] - s.at[1])))); useBalik.getState().set({ map: false, card: null }); audio.tone(true); }
/** Baktığın yöne, suya bir avuç yem at */
function feedFish() {
  const to = feedPoint(live.x, live.z, live.view.yaw); if (!to || live.t - live.feedAt < 1.2) return;
  live.feedAt = live.t; throwFeed([live.x - Math.sin(live.view.yaw) * 0.4, live.y + 1.35, live.z - Math.cos(live.view.yaw) * 0.4], to, live.t); audio.tone(true);
  if (!useBalik.getState().fed) { useBalik.getState().set({ fed: true }); say('Sazanlar yeme toplanıyor'); }
}

export default function BalikligolGame({ onExit }: { onExit: () => void }) {
  const [tier, setTier] = useState<Tier>(() => initialTier());
  const S = useBalik(), G = useSettings();
  const stick = useRef({ x: 0, y: 0 });
  const reset = () => { Object.assign(live, { x: START.at[0], y: 0, z: START.at[1], speed: 0, fly: null }); live.view.yaw = START.yaw; live.view.pitch = 0.02; };
  useEffect(() => { audio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => () => { audio.dispose(); clearTimeout(toastT); useBalik.setState(INITIAL); reset(); }, []);

  const inspect = useCallback((s: Spot) => { const st = useBalik.getState(); st.set({ card: s, seen: st.seen.includes(s.id) ? st.seen : [...st.seen, s.id] }); audio.tone(true); audio.speak(`${s.name}. ${s.text}`); }, []);
  const close = useCallback(() => { useBalik.getState().set({ card: null }); audio.hush(); }, []);
  const restart = useCallback(() => { audio.hush(); useBalik.setState({ ...INITIAL, started: true }); reset(); }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      const s = useBalik.getState(); if (!s.started || pause.on) return;
      if (e.code === 'KeyE') { if (s.card) close(); else if (s.near) inspect(s.near); }
      if (e.code === 'Escape' && s.card) { close(); e.preventDefault(); }
      if (e.code === 'KeyF' && !s.card) feedFish();
      if (e.code === 'KeyM') s.set({ map: !s.map });
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code), blur = () => keys.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); keys.clear(); };
  }, [inspect, close]);

  useEffect(() => {
    if (!location.search.includes('debug')) return;
    (window as unknown as { __balik: unknown }).__balik = {
      go: (x: number, z: number) => { live.x = x; live.z = z; live.y = floorAt(x, z) ?? 0; live.fly = null; useBalik.getState().set({ started: true, card: null }); },
      look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; },
      at: (x: number, y: number, z: number) => { const [ex, ey, ez] = live.fly ?? [live.x, live.y + EYE, live.z]; live.view.yaw = Math.atan2(ex - x, ez - z); live.view.pitch = Math.atan2(y - ey, Math.hypot(ex - x, ez - z)); },
      fly: (x: number, y: number, z: number) => { live.fly = [x, y, z]; useBalik.getState().set({ started: true, card: null }); }, land: () => { live.fly = null; },
      map: (v: boolean) => useBalik.getState().set({ map: v }), feed: feedFish, seeAll: () => useBalik.getState().set({ seen: SPOTS.map((s) => s.id), fed: true }),
      travel: (id: string) => { useBalik.getState().set({ started: true }); travel(SPOTS.find((s) => s.id === id)!); }, live, SPOTS,
    };
  }, []);

  const fpl = useFpLook(live.view, () => { const a = useBalik.getState(); return a.started && !a.card && !pause.on; }, () => audio.unlock());
  const total = SPOTS.length + 1, found = S.seen.length + (S.fed ? 1 : 0), done = found >= total;
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#e8e4d9] text-white" style={{ touchAction: 'none' }} {...fpl.handlers}>
      <HudTheme theme={THEME}>
        <Canvas shadows={tier !== 'low' ? 'soft' : false} dpr={tier === 'high' ? [1, 2] : tier === 'medium' ? [1, 1.5] : [0.75, 1]} gl={{ antialias: tier === 'high' }}
          camera={{ fov: FOV, near: 0.1, far: 4000, position: [START.at[0], EYE, START.at[1]] }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.85; }}>
          {adaptive(G) && <PerformanceMonitor bounds={() => [28, 55]} flipflops={2} onDecline={() => setTier((t) => (t === 'high' ? 'medium' : 'low'))} />}
          <Suspense fallback={null}>
            <World tier={tier} />
            <Controller stick={stick} />
            <SkyEnvironment sky="#d9e6ee" sun="#fff0d6" ground="#a08f6d" sunDir={[SUN_DIR.x, SUN_DIR.y, SUN_DIR.z]} />
            <Polish tier={tier} />
            <GameVR opts={vrOpts(inspect, close)} />
          </Suspense>
        </Canvas>
        <TopRow onExit={onExit}
          objective={S.started ? <Objective icon={<ScrollText size={15} />} label={done ? 'Hepsini gördün' : S.fed || S.seen.length < SPOTS.length ? 'Gölün çevresini gez' : 'Balıklara yem at'} done={found} total={total} /> : undefined}
          right={<>{S.started && <IconButton label="Krokiyi aç/kapat (M)" active={S.map} onClick={() => S.set({ map: !S.map })}><MapIcon size={18} /></IconButton>}<GameMenu onPause={(v) => { pause.on = v; if (v) keys.clear(); }} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} /></>} />
        {S.started && S.map && <Kroki seen={S.seen} />}
        {S.started && !S.card && <Toast text={S.toast} tone="ok" />}
        {S.started && (<>
          <Joystick stick={stick} onTouch={() => audio.unlock()} color="bg-[#1f6f6b]" />
          <LookCrosshair locked={fpl.locked} />
          {!S.card && S.canFeed && <ActionDock><RoundAction label="Yem at (F)" primary size={56} onClick={feedFish}><Fish size={24} /></RoundAction></ActionDock>}
          {!S.card && S.near && <InteractPrompt icon={<Search size={18} />} label={`İncele: ${S.near.name}`} onClick={() => inspect(S.near!)} muted={S.seen.includes(S.near.id)} />}
          {!S.card && <Hint>Parıltılı noktaya yürü · suya bakınca yem at<span className="hidden [@media(pointer:fine)]:inline"> · WASD: yürü · E: incele · F: yem · M: kroki</span></Hint>}
        </>)}
        {S.card && <InfoSheet kicker={`${S.card.kicker} · ${S.seen.length}/${SPOTS.length}`} title={S.card.name} text={S.card.text} source={S.card.source} photo={PHOTOS[S.card.id]} onClose={close} onListen={() => speakAgain(S.card!)} />}
        {!S.started && <StartSheet kicker="Şanlıurfa · Halilürrahman Gölü" title="Balıklıgöl"
          intro={<>Gölün çevresinde yürü, sazanlara yem at, Rızvaniye Camii'ne ve medrese avlusuna gir, parktan Aynzeliha'ya in. <b>{SPOTS.length} durağı</b> incele.</>}
          controls={CONTROLS} note="Göllerin, camilerin ve yolların yeri gerçek plandandır (© OpenStreetMap katkıcıları); cephe ölçüleri fotoğraflardan okundu, yaklaşıktır. Çevredeki kent, kale ve Mevlid-i Halil Camii uzak görünümdür. Sazan: huykhoi2407, Urfa Adamı: verruapier (Sketchfab, CC BY 4.0)." cta="Göle yürü" ctaIcon={<Footprints size={18} />}
          onStart={() => { audio.unlock(); S.set({ started: true }); }} onExit={onExit} />}
        {S.started && done && !S.endShown && !S.card && <EndSheet kicker="Balıklıgöl" title="Göl, cami ve efsane bir arada"
          text="Halilürrahman ve Aynzeliha gölleri, çevrelerindeki camiler ve medreselerle yüzyıllardır Urfa'nın kalbi. Sazanlar hâlâ kutsal sayılıyor ve ziyaretçiler onlara yem atıyor."
          stayLabel="Göl kıyısında kal" onStay={() => S.set({ endShown: true })} onExit={onExit} onRestart={restart} />}
      </HudTheme>
    </div>
  );
}
function speakAgain(s: Spot) { audio.hush(); audio.speak(`${s.name}. ${s.text}`); }
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick ya da <b>WASD</b> ile yürü (A/D yana adım, Shift: hızlı)</> },
  { icon: <MousePointer2 size={16} />, text: <>Ekranı ya da fareyle basılı tutup sürükle: bak</> },
  { icon: <Search size={16} />, text: <>Parıltılı noktaya yaklaş: <b>E</b> ya da düğme ile incele · <b>M</b>: krokide bir durağa dokun, oraya git</> },
  { icon: <Fish size={16} />, text: <>Kıyıda suya bak: <b>F</b> ya da balık düğmesi ile yem at</> },
];

/* ---------- 3B dünya ---------- */
const playerRef = { current: live };
const canStand = (x: number, z: number) => !blocked(x, z, 0.3);
function World({ tier }: { tier: Tier }) {
  const m = useMats(), low = tier === 'low', { scene } = useThree(), xr = useXr((x) => x.on); useEffect(() => { scene.environmentIntensity = 0.6; }, [scene]);
  const sky = SUN_DIR.clone().multiplyScalar(1000);
  return (
    <group>
      <Sky sunPosition={[sky.x, sky.y, sky.z]} turbidity={3.6} rayleigh={1.1} mieCoefficient={0.004} mieDirectionalG={0.85} distance={3500} />
      <fog attach="fog" args={['#dbe2e4', 260, 2300]} />
      <hemisphereLight args={['#e7eff4', '#94866a', 0.95]} />
      <Sun tier={tier} dir={SUN_DIR} intensity={5.6} color="#fff0d8" />
      {!low && <Clouds />}
      <Far m={m} tier={tier} /><Ground m={m} /><Buildings m={m} /><Furniture m={m} /><Water tier={tier} /><Jets /><Carp tier={tier} />
      <Trees tier={xr && tier === 'high' ? 'medium' : tier} terrain={terrain} /><Grass tier={tier} live={live} />
      {!low && <Crowd list={PEOPLE} player={playerRef} lod={14} yieldTo walkable={canStand} />}
      <Markers />
    </group>
  );
}
/** İncelenmemiş durakların üstünde hafif parıltı */
function Markers() {
  const refs = useRef<(THREE.Mesh | null)[]>([]), mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.88, depthWrite: false }), []);
  useFrame(({ clock }) => { const seen = useBalik.getState().seen; SPOTS.forEach((s, i) => { const m = refs.current[i]; if (!m) return; m.visible = !seen.includes(s.id); m.position.y = s.mark[1] + Math.sin(clock.elapsedTime * 2 + i) * 0.08; m.rotation.y = clock.elapsedTime * 1.2; }); });
  return <group>{SPOTS.map((s, i) => <mesh key={s.id} ref={(m) => { refs.current[i] = m; }} position={s.mark} material={mat}><octahedronGeometry args={[0.13, 0]} /></mesh>)}</group>;
}

/* ---------- hareket + kamera ---------- */
function Controller({ stick }: { stick: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree(), nearId = useRef(''), gy = useRef(live.y);
  useFrame(({ clock }, raw) => {
    live.t = clock.elapsedTime; const dt = Math.min(raw, 0.05), S = useBalik.getState(), active = S.started && !S.card && !pause.on;
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0), ky = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    let wx = active ? Math.max(-1, Math.min(1, stick.current.x + kx)) : 0, wy = active ? Math.max(-1, Math.min(1, stick.current.y + ky)) : 0; const len = Math.hypot(wx, wy); if (len > 1) { wx /= len; wy /= len; }
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN_SPEED : WALK_SPEED) * Math.min(1, len), y = live.view.yaw, f = -wy, s = wx; let dx = 0, dz = 0;
    if (len > 0.08) { const k = 1 / Math.max(1e-6, Math.hypot(f, s)); dx = (-Math.sin(y) * f + Math.cos(y) * s) * k * sp * dt; dz = (-Math.cos(y) * f - Math.sin(y) * s) * k * sp * dt; }
    const [nx, nz] = dx || dz ? move(live.x, live.z, dx, dz) : [live.x, live.z], moved = Math.hypot(nx - live.x, nz - live.z); live.x = nx; live.z = nz; live.y = floorAt(nx, nz) ?? live.y; live.speed = dt > 0 ? moved / dt : 0; live.bob += moved * 2.4;
    const near = S.started ? nearestSpot(live.x, live.z) : null; if ((near?.id ?? '') !== nearId.current) { nearId.current = near?.id ?? ''; S.set({ near }); }
    const can = S.started && !!feedPoint(live.x, live.z, live.view.yaw); if (can !== S.canFeed) S.set({ canFeed: can });
    gy.current += (live.y - gy.current) * (Math.abs(live.y - gy.current) > 1.3 || useXr.getState().on ? 1 : Math.min(1, dt * 12));
    if (live.fly) applyFp(camera, live.fly[0], live.fly[1], live.fly[2], live.view, 0); else applyFp(camera, live.x, gy.current + EYE, live.z, live.view, live.speed > 0.2 ? Math.sin(live.bob) * 0.032 : 0);
  });
  return null;
}

/* ---------- kroki ---------- */
const KR = { x: -82, z: -40, w: 216, h: 190 };
let krokiUrl: string | null = null;
function drawKroki() {
  if (krokiUrl) return krokiUrl; const W = 1080, k = W / KR.w, c = document.createElement('canvas'); c.width = W; c.height = Math.round(KR.h * k); const g = c.getContext('2d')!, P = (p: V2[], close = true) => { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo((x - KR.x) * k, (z - KR.z) * k) : g.moveTo((x - KR.x) * k, (z - KR.z) * k))); if (close) g.closePath(); };
  g.fillStyle = '#f1ede2'; g.fillRect(0, 0, W, c.height); g.lineJoin = g.lineCap = 'round'; P(LIMIT); g.fillStyle = '#d5e2bd'; g.fill(); P(COURT_POLY); g.fillStyle = '#efe6d2'; g.fill();
  g.strokeStyle = '#fbf8f0'; g.lineWidth = 3.2 * k; for (const p of PATHS) { P(p, false); g.stroke(); } P(LAKE); g.lineWidth = 11 * k; g.stroke(); P(ZELIHA); g.lineWidth = 7 * k; g.stroke();
  g.fillStyle = 'rgba(96,132,70,.45)'; for (const t of TREES) { g.beginPath(); g.arc((t.x - KR.x) * k, (t.z - KR.z) * k, (t.k ? 1.3 : 3) * t.s * k, 0, 7); g.fill(); }
  g.fillStyle = '#7fb8b4'; g.strokeStyle = '#4e918c'; g.lineWidth = 3; for (const p of [LAKE, ZELIHA]) { P(p); g.fill(); g.stroke(); }
  g.fillStyle = '#c4ad84'; for (const b of BOXES) { if (b.hu < 1.2 && b.hv < 1.2) continue; const q = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as V2[]).map(([a, d]): V2 => [b.x + b.ux * b.hu * a - b.uz * b.hv * d, b.z + b.uz * b.hu * a + b.ux * b.hv * d]); P(q); g.fill(); }
  return (krokiUrl = c.toDataURL('image/png'));
}
function Kroki({ seen }: { seen: string[] }) {
  const [, force] = useState(0), url = useMemo(drawKroki, []); useEffect(() => { const id = setInterval(() => force((x) => x + 1), 200); return () => clearInterval(id); }, []);
  const px = (x: number) => ((x - KR.x) / KR.w) * 100, pz = (z: number) => ((z - KR.z) / KR.h) * 100;
  return (
    <div className="pointer-events-auto absolute right-3 top-[68px] z-30 w-[min(calc(100vw-24px),420px)] rounded-xl bg-[#f7f5f1]/95 p-1.5 text-[#1f1b17] shadow-lg ring-1 ring-black/5 sm:top-[72px]" aria-label="Balıklıgöl krokisi" onPointerDown={(e) => e.stopPropagation()}>
      <div className="relative w-full overflow-hidden rounded-lg" style={{ aspectRatio: `${KR.w} / ${KR.h}` }}>
        <img src={url} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
        {SPOTS.map((s, i) => { const ok = seen.includes(s.id), p = s.id === 'rizvaniye' ? s.at : [s.mark[0], s.mark[2]]; return (
          <button key={s.id} type="button" title={s.name} aria-label={`${s.name} durağına git`} onClick={() => travel(s)} className="absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ left: `${px(p[0])}%`, top: `${pz(p[1])}%` }}>
            <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold leading-none ring-2 ${ok ? 'bg-[#1f6f6b] text-white ring-white' : 'bg-white text-[#1f6f6b] ring-[#1f6f6b]'}`}>{i + 1}</span></button>); })}
        <svg viewBox="-8 -8 16 16" className="pointer-events-none absolute h-5 w-5" style={{ left: `${px(live.x)}%`, top: `${pz(live.z)}%`, transform: `translate(-50%,-50%) rotate(${(-live.view.yaw * 180) / Math.PI}deg)` }}><path d="M0,-7 L5,5 L0,2.4 L-5,5 Z" fill="#b3261e" stroke="#fff" strokeWidth={1.2} /></svg>
      </div>
      <p className="px-1 pt-1 text-[11px] font-semibold text-[#4a433c]">Bir durağa dokun, oraya git · {seen.length}/{SPOTS.length} durak</p>
      <ol className="grid max-h-[24vh] grid-cols-2 gap-x-1 overflow-y-auto px-0.5 pb-0.5 text-[12px]">{SPOTS.map((s, i) => <li key={s.id}><button type="button" onClick={() => travel(s)} className={`w-full truncate rounded px-1 py-1 text-left hover:bg-black/5 ${seen.includes(s.id) ? 'text-[#8a8278]' : 'font-semibold'}`}>{i + 1}. {s.name}</button></li>)}</ol>
      <p className="px-1 text-[9px] text-[#8a8278]">Plan: © OpenStreetMap katkıcıları</p>
    </div>
  );
}

/** VR: yürüyüş, durakları inceleme ve yem atma */
function vrOpts(inspect: (s: Spot) => void, close: () => void) {
  const st = () => useBalik.getState();
  return { insan: false, ...siteVR({
    accent: THEME.accent, tag: 'Balıklıgöl', live, spots: SPOTS,
    walkable: (x, z) => !blocked(x, z), ground: (x, z) => floorAt(x, z) ?? live.y,
    state: () => st(), inspect, close, start: () => st().set({ started: true }),
    objective: () => (st().fed ? 'Gölün çevresini gez' : 'Durakları gez, balıklara yem at'), progress: () => [st().seen.length + (st().fed ? 1 : 0), SPOTS.length + 1],
    actions: () => { const s = st(), n = s.near, out: { label: string; primary?: boolean; run: () => void }[] = []; if (n) out.push({ label: 'İncele: ' + n.name, primary: true, run: () => inspect(n) }); if (s.canFeed) out.push({ label: 'Yem at', primary: !n, run: feedFish }); return out; },
  }) };
}
