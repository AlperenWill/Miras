/**
 * Sümela Manastırı — "Kayadaki Manastır". Ana yönetici (öteki yeni oyunlarla aynı ortak arayüz ve yürüyüş düzeni).
 *
 * Oyuncu orman patikasından tırmanır, su kemerinin yanındaki uzun merdiveni çıkar, kapıdan girip avluya iner ve kaya kilisesinin içine kadar
 * hiç geçiş ekranı görmeden yürür. 8 ayrıntı: su kemeri, vadi, terk edilişi, kutsal su, kuruluş rivayeti, restorasyon, freskler, kaya kilisesi.
 * Yaklaşınca yalnızca "İncele: … E" istemi çıkar; kart oyuncu E'ye basınca açılır. Kroki (M) bulunanları gösterir.
 */
import { RUN_SPEED, WALK_SPEED } from '../shared/speed';
import { SceneFog } from '../shared/SceneFog';
import { PHOTOS } from './photos';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor, Sky } from '@react-three/drei';
import { create } from 'zustand';
import { DoorOpen, Footprints, Map as MapIcon, MousePointer2, Search } from 'lucide-react';
import { Controls, EndSheet, GameMenu, Hint, HudTheme, IconButton, InfoSheet, InteractPrompt, Objective, StartSheet, TopRow } from '../shared/hud/Hud';
import { adaptive, initialTier, useSettings } from '../shared/hud/settings';
import { applyFp, easeFov, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { Joystick } from '../shared/Joystick';
import { WalkAudio, type Tier } from '../shared/walkKit';
import { Clouds } from '../shared/scenery';
import { Polish } from '../shared/Polish';
import { BOUNDS, CHURCH, COURT, DESC, GATE, INNER, LANDING, LEFT, PATH, SPOTS, STAIR, START, churchXZ, groundY, nearestSpot, slide, type Spot, type V2 } from './site';
import { GameVR } from '../shared/xr/GameVR';
import { siteVR } from '../shared/xr/siteVR';
import { walkable as vrWalkable, groundY as vrGround, SPOTS as VR_SPOTS } from './site';
import { Arazi, Canli, HAZE, Kayalik, Orman, Sirtlar, Sis, SUN_DIR, Yapilar } from './SumelaModels';

const THEME = { accent: '#4d6a8a' };
const EYE = 1.62, WALK = WALK_SPEED, RUN = RUN_SPEED;
const audio = new WalkAudio({ freq: 600, gain: 0.07 }, 'any');

/* ---------- durum ---------- */
interface S { started: boolean; card: Spot | null; seen: string[]; near: Spot | null; map: boolean; endShown: boolean; set: (p: Partial<S>) => void }
const INITIAL = { started: false, card: null, seen: [] as string[], near: null, map: false, endShown: false };
const useSumela = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
const live = { x: START.at[0], z: START.at[1], view: { yaw: START.yaw, pitch: 0.09 }, speed: 0, bob: 0, fly: null as null | [number, number, number] };
const pause = { on: false };
const keys = new Set<string>();

export default function SumelaGame({ onExit }: { onExit: () => void }) {
  const [tier, setTier] = useState<Tier>(() => initialTier());
  const S = useSumela(), G = useSettings();
  const stick = useRef({ x: 0, y: 0 });
  useEffect(() => { audio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => () => { audio.dispose(); useSumela.setState(INITIAL); Object.assign(live, { x: START.at[0], z: START.at[1], speed: 0 }); live.view.yaw = START.yaw; live.view.pitch = 0.09; }, []);

  const inspect = useCallback((s: Spot) => {
    const st = useSumela.getState(); st.set({ card: s, seen: st.seen.includes(s.id) ? st.seen : [...st.seen, s.id] }); audio.tone(true); audio.speak(`${s.name}. ${s.text}`);
  }, []);
  const close = useCallback(() => { useSumela.getState().set({ card: null }); audio.hush(); }, []);
  const restart = useCallback(() => { audio.hush(); useSumela.setState({ ...INITIAL, started: true }); Object.assign(live, { x: START.at[0], z: START.at[1], speed: 0 }); live.view.yaw = START.yaw; live.view.pitch = 0.09; }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      const s = useSumela.getState(); if (!s.started || pause.on) return;
      if (e.code === 'KeyE') { if (s.card) close(); else if (s.near) inspect(s.near); }
      if (e.code === 'Escape' && s.card) { close(); e.preventDefault(); }
      if (e.code === 'KeyM') s.set({ map: !s.map });
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const blur = () => keys.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); keys.clear(); };
  }, [inspect, close]);

  useEffect(() => {
    if (!location.search.includes('debug')) return;
    (window as unknown as { __sumela: unknown }).__sumela = {
      go: (x: number, z: number) => { live.x = x; live.z = z; useSumela.getState().set({ started: true, card: null }); },
      look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; },
      spot: (id: string) => { const s = SPOTS.find((q) => q.id === id); if (s) { live.x = s.at[0]; live.z = s.at[1]; useSumela.getState().set({ started: true, card: null }); } },
      map: (v: boolean) => useSumela.getState().set({ map: v }),
      fly: (x: number, y: number, z: number) => { live.fly = [x, y, z]; },
      land: () => { live.fly = null; },
      seeAll: () => useSumela.getState().set({ seen: SPOTS.map((s) => s.id) }),
      SPOTS, live,
    };
  }, []);

  const fpl = useFpLook(live.view, () => { const a = useSumela.getState(); return a.started && !a.card && !pause.on; }, () => audio.unlock());
  const done = S.seen.length >= SPOTS.length;
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#dfe8ec] text-white" style={{ touchAction: 'none' }} {...fpl.handlers}>
      <HudTheme theme={THEME}>
        <Canvas dpr={tier === 'high' ? [1, 2] : tier === 'medium' ? [1, 1.5] : [0.75, 1]} gl={{ antialias: tier === 'high' }}
          camera={{ fov: 66, near: 0.08, far: 4200, position: [START.at[0], groundY(START.at[0], START.at[1]) + EYE, START.at[1]] }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; }}>
          {adaptive(G) && <PerformanceMonitor bounds={() => [28, 55]} flipflops={2} onDecline={() => setTier((t) => (t === 'high' ? 'medium' : 'low'))} />}
          <Suspense fallback={null}>
            <World tier={tier} />
            <Controller stick={stick} />
            <Polish tier={tier} />
            <GameVR opts={vrOpts(inspect, close)} />
          </Suspense>
        </Canvas>
        <TopRow onExit={onExit}
          objective={S.started ? <Objective icon={<DoorOpen size={15} />} label={done ? 'Hepsini buldun' : 'Manastırın ayrıntılarını bul'} done={S.seen.length} total={SPOTS.length} /> : undefined}
          right={<>{S.started && <IconButton label="Krokiyi aç/kapat (M)" active={S.map} onClick={() => S.set({ map: !S.map })}><MapIcon size={18} /></IconButton>}<GameMenu onPause={(v) => { pause.on = v; if (v) keys.clear(); }} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} /></>} />
        {S.started && S.map && <Kroki seen={S.seen} />}
        {S.started && (<>
          <Joystick stick={stick} onTouch={() => audio.unlock()} color="bg-[#4d6a8a]" />
          <LookCrosshair locked={fpl.locked} />
          {!S.card && S.near && <InteractPrompt icon={<Search size={18} />} label={`İncele: ${S.near.name}`} onClick={() => inspect(S.near!)} muted={S.seen.includes(S.near.id)} />}
          {!S.card && <Hint>Joystick ya da WASD ile yürü · parıltılı ayrıntıya yaklaş, E ile incele<span className="hidden [@media(pointer:fine)]:inline"> · fareyle sürükle: bak · M: kroki</span></Hint>}
        </>)}
        {S.card && <InfoSheet kicker={`${S.card.kicker} · ${S.seen.length}/${SPOTS.length}`} title={S.card.name} text={S.card.text} source={S.card.source} photo={PHOTOS[S.card.id]} onClose={close} onListen={() => speakAgain(S.card!)} />}
        {!S.started && <StartSheet kicker="Trabzon · Maçka · Altındere Vadisi" title="Kayadaki Manastır"
          intro={<>Orman patikasından tırman, su kemerinin yanındaki merdiveni çık, kapıdan geçip avluya in ve kaya kilisesinin içine gir. <b>8 ayrıntıyı</b> bul ve incele.</>}
          controls={CONTROLS} note="Cephe ve kayalık: GeopilotXYZ'nin 3B taraması (Sketchfab, CC BY 4.0), oyuna uyarlandı. Avlu fotoğraflara göre modellendi; ölçek kestirimdir, fresk sahneleri temsilî çizimdir." cta="Patikaya çık" ctaIcon={<Footprints size={18} />}
          onStart={() => { audio.unlock(); S.set({ started: true }); }} onExit={onExit} />}
        {S.started && done && !S.endShown && !S.card && <EndSheet kicker="Sümela Manastırı" title="Kayaya asılı yüzyıllar"
          text="Rivayete göre 4. yüzyılda kurulan, 1923'te terk edilen Sümela, kaya yüzüne tutunmuş yapıları ve freskleriyle restorasyondan sonra yeniden ziyaretçilerini ağırlıyor."
          stayLabel="Manastırda kal" onStay={() => S.set({ endShown: true })} onExit={onExit} onRestart={restart} />}
      </HudTheme>
    </div>
  );
}
function speakAgain(s: Spot) { audio.hush(); audio.speak(`${s.name}. ${s.text}`); }
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick ya da <b>WASD</b> ile yürü (A/D yana adım, Shift: hızlı)</> },
  { icon: <MousePointer2 size={16} />, text: <>Ekranı ya da fareyle basılı tutup sürükle: bak</> },
  { icon: <Search size={16} />, text: <>Parıltılı ayrıntıya yaklaş: <b>E</b> ya da düğme ile incele · <b>M</b>: kroki</> },
];

/* ---------- 3B dünya ---------- */
function World({ tier }: { tier: Tier }) {
  const low = tier === 'low', sky = SUN_DIR.clone().multiplyScalar(1000);
  return (
    <group>
      <Sky sunPosition={[sky.x, sky.y, sky.z]} turbidity={3.4} rayleigh={1.1} mieCoefficient={0.005} mieDirectionalG={0.85} distance={4000} />
      <SceneFog args={[HAZE, 160, 1500]} />
      {!low && <Clouds />}
      <Sirtlar />
      <Kayalik tier={tier} />
      <Yapilar tier={tier} />
      <Arazi tier={tier} />
      <Orman tier={tier} />
      <Sis n={low ? 8 : 20} />
      <Canli />
      <Markers />
    </group>
  );
}
/** Bulunmamış ayrıntıların üstünde hafif parıltı (yakınken belirginleşir) */
function Markers() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.85, depthWrite: false }), []);
  useFrame(({ clock }) => { const seen = useSumela.getState().seen;
    SPOTS.forEach((s, i) => { const m = refs.current[i]; if (!m) return; m.visible = !seen.includes(s.id); const d = Math.hypot(live.x - s.at[0], live.z - s.at[1]);
      m.position.y = s.mark[1] + Math.sin(clock.elapsedTime * 2 + i) * 0.08; m.rotation.y = clock.elapsedTime * 1.2; m.scale.setScalar(d < 25 ? 1 : 0.6); }); });
  return <group>{SPOTS.map((s, i) => <mesh key={s.id} ref={(m) => { refs.current[i] = m; }} position={s.mark} material={mat}><octahedronGeometry args={[0.1, 0]} /></mesh>)}</group>;
}

/* ---------- hareket + kamera ---------- */
function Controller({ stick }: { stick: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree(), nearId = useRef('');
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = useSumela.getState(), active = S.started && !S.card && !pause.on;
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const ky = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    let wx = active ? Math.max(-1, Math.min(1, stick.current.x + kx)) : 0, wy = active ? Math.max(-1, Math.min(1, stick.current.y + ky)) : 0;
    const len = Math.hypot(wx, wy); if (len > 1) { wx /= len; wy /= len; }
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN : WALK) * Math.min(1, len), y = live.view.yaw, f = -wy, s = wx;
    let dx = 0, dz = 0; if (len > 0.08) { const k = 1 / Math.max(1e-6, Math.hypot(f, s)); dx = (-Math.sin(y) * f + Math.cos(y) * s) * k * sp * dt; dz = (-Math.cos(y) * f - Math.sin(y) * s) * k * sp * dt; }
    const [nx, nz] = slide([live.x, live.z], dx, dz), moved = Math.hypot(nx - live.x, nz - live.z); live.x = nx; live.z = nz; live.speed = dt > 0 ? moved / dt : 0;
    live.bob += moved * 2.4;
    const near = S.started ? nearestSpot(live.x, live.z) : null; if ((near?.id ?? '') !== nearId.current) { nearId.current = near?.id ?? ''; S.set({ near }); }
    const gy = groundY(live.x, live.z), sway = live.speed > 0.2 ? Math.sin(live.bob) * 0.035 : 0;
    if (live.fly) applyFp(camera, live.fly[0], live.fly[1], live.fly[2], live.view, 0); else applyFp(camera, live.x, gy + EYE, live.z, live.view, sway);
    easeFov(camera, 66, dt);
  });
  return null;
}

/* ---------- kroki ---------- */
/** Vadi altta, kayalık üstte. Manastır küçük kaldığı için kapıdan girince kroki avluya yakınlaşır */
function Kroki({ seen }: { seen: string[] }) {
  const [, force] = useState(0);
  useEffect(() => { const id = setInterval(() => force((x) => x + 1), 200); return () => clearInterval(id); }, []);
  const ic = live.x > -31.5 && live.z < 31, B = ic ? { x0: -33, x1: 1, z0: -15, z1: 31 } : BOUNDS, W = B.x1 - B.x0, H = B.z1 - B.z0, k = W / 100;
  const pl = (p: readonly (readonly number[])[]) => p.map(([x, z]) => `${x - B.x0},${z - B.z0}`).join(' '), R = CHURCH.room, son = [CHURCH.w0, churchXZ(CHURCH.len, 0)];
  const arka = (d: number): V2[] => { const [a, b] = [LEFT.a, LEFT.b], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l * d, -(b[0] - a[0]) / l * d]; return [a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]; };
  return (
    <div className="pointer-events-none absolute right-3 top-[68px] z-30 w-44 rounded-xl bg-[#f7f5f1]/90 p-1.5 text-[#1f1b17] ring-1 ring-black/5 backdrop-blur-md sm:top-[72px] sm:w-60" aria-label="Manastır krokisi">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg">
        <rect width={W} height={H} fill="#a9bb97" />
        <polygon points={pl([[-120, -40], [40, -40], [40, 1], [17, 0.6], [4, -3], [-6, -4], [-16, -3], [-21, 7], [-31, 19], [-78, 27], [-120, 30]])} fill="#9b978c" />
        <polygon points={pl([...INNER, [17, 14], [-8, 19], [-21, 22]])} fill="#e9e1d0" stroke="#6b5a46" strokeWidth={k * 0.5} />
        <polygon points={pl(LANDING)} fill="#e2d6b8" /><polygon points={pl(COURT)} fill="#e2d6b8" />
        <polygon points={pl(arka(4))} fill="#d9c39a" stroke="#6b5a46" strokeWidth={k * 0.5} />
        <polygon points={pl([son[0], son[1], churchXZ(R.u1, R.o1), churchXZ(R.u0, R.o1)])} fill="#c98f6a" stroke="#6b5a46" strokeWidth={k * 0.5} />
        {[PATH, STAIR, GATE, DESC].map((w, i) => <polyline key={i} points={pl(w.pts)} fill="none" stroke={i === 1 || i === 3 ? '#cdb98c' : '#e2d6b8'} strokeWidth={w.w} strokeLinejoin="round" strokeLinecap="round" />)}
        {SPOTS.map((s) => <circle key={s.id} cx={s.at[0] - B.x0} cy={s.at[1] - B.z0} r={k * 3} fill={seen.includes(s.id) ? THEME.accent : '#fff'} stroke={THEME.accent} strokeWidth={k * 1.1} />)}
        <g transform={`translate(${live.x - B.x0} ${live.z - B.z0}) rotate(${(-live.view.yaw * 180) / Math.PI}) scale(${k * 0.75})`}><path d="M0,-7 L5,5 L0,2.5 L-5,5 Z" fill="#1f1b17" stroke="#fff" strokeWidth={1} /></g>
      </svg>
      <p className="px-1 pb-0.5 text-[11px] font-semibold text-[#4a433c]">Kroki · {seen.length}/{SPOTS.length} bulundu</p>
    </div>
  );
}

/** VR (ortak siteVR): yürüyüş, parıltılı ayrıntılar başlıktaki panelde */
function vrOpts(inspect: (s: Spot) => void, close: () => void) {
  const st = () => useSumela.getState();
  return siteVR({ accent: THEME.accent, tag: 'Sümela', live, walkable: vrWalkable, ground: vrGround, spots: VR_SPOTS, state: st, inspect, close, start: () => st().set({ started: true }),
    progress: () => [st().seen.length, VR_SPOTS.length],
  });
}
