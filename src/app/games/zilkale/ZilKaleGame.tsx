/**
 * Rize — Zil Kale: "Sisteki Kale" (kısa). Ana yönetici (ortak arayüz ve yürüyüş düzeni, Harput ile aynı).
 *
 * Oyuncu sisli Fırtına Vadisi'nde serenderin yanından başlar, tek kemerli taş köprüden dereyi geçer, yamaçtaki patikadan kayalık burundaki
 * Zil Kale'ye çıkar (~120 m). Dört iz var (serender, köprü, dış sur, ana burç); her iz E ile incelenince sis biraz açılır, dördünde vadi
 * açılır ve uzak sırtlar görünür. Hiçbir kart kendiliğinden açılmaz.
 */
import { RUN_SPEED, WALK_SPEED } from '../shared/speed';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { create } from 'zustand';
import { CloudFog, Footprints, MousePointer2, Search } from 'lucide-react';
import { Controls, EndSheet, GameMenu, Hint, HudTheme, InfoSheet, InteractPrompt, Objective, StartSheet, Toast, TopRow } from '../shared/hud/Hud';
import { adaptive, initialTier, useSettings } from '../shared/hud/settings';
import { applyFp, easeFov, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { Joystick } from '../shared/Joystick';
import { WalkAudio, type Tier } from '../shared/walkKit';
import { Sun } from '../shared/scenery';
import { Polish, SkyEnvironment } from '../shared/Polish';
import { GameVR } from '../shared/xr/GameVR';
import { siteVR } from '../shared/xr/siteVR';
import { SPOTS, START, fogFar, groundY, nearestSpot, slide, walkable, type Spot } from './site';
import { Bridge, Castle, Forest, Ground, Mountains, River, Village, useMats } from './ZilModels';

const THEME = { accent: '#3f8a5f' };
const EYE = 1.62, WALK = WALK_SPEED, RUN = RUN_SPEED, FOV = 66;
const FOG = new THREE.Color('#cdd5d4'), CLEAR = new THREE.Color('#c9dbe6');
const audio = new WalkAudio({ freq: 420, gain: 0.1 }, 'any');
const SUN_DIR = new THREE.Vector3(0.5, 0.6, -0.6).normalize();

interface S { started: boolean; card: Spot | null; seen: string[]; near: Spot | null; endShown: boolean; toast: string | null; set: (p: Partial<S>) => void }
const INITIAL = { started: false, card: null, seen: [] as string[], near: null, endShown: false, toast: null as string | null };
const useZil = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
const live = { x: START.at[0], z: START.at[1], view: { yaw: START.yaw, pitch: 0.02 }, speed: 0, bob: 0, step: 0 };
const pause = { on: false };
const keys = new Set<string>();
let toastT: ReturnType<typeof setTimeout> | undefined;
const say = (t: string, ms = 3200) => { clearTimeout(toastT); useZil.getState().set({ toast: t }); toastT = setTimeout(() => useZil.getState().set({ toast: null }), ms); };

export default function ZilKaleGame({ onExit }: { onExit: () => void }) {
  const [tier, setTier] = useState<Tier>(() => initialTier());
  const S = useZil(), G = useSettings();
  const stick = useRef({ x: 0, y: 0 });
  const reset = () => { Object.assign(live, { x: START.at[0], z: START.at[1], speed: 0 }); live.view.yaw = START.yaw; live.view.pitch = 0.02; };
  useEffect(() => { audio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => () => { audio.dispose(); clearTimeout(toastT); useZil.setState(INITIAL); reset(); keys.clear(); }, []);
  const inspect = useCallback((s: Spot) => {
    const st = useZil.getState(), first = !st.seen.includes(s.id), seen = first ? [...st.seen, s.id] : st.seen;
    st.set({ card: s, seen }); audio.tone(true); audio.speak(`${s.name}. ${s.text}`);
    if (first && seen.length < SPOTS.length) say('Sis biraz aralandı');
  }, []);
  const close = useCallback(() => { useZil.getState().set({ card: null }); audio.hush(); }, []);
  const restart = useCallback(() => { audio.hush(); useZil.setState({ ...INITIAL, started: true }); reset(); }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      const s = useZil.getState(); if (!s.started || pause.on || e.repeat) return;
      if (e.code === 'KeyE') { if (s.card) close(); else if (s.near) inspect(s.near); }
      if (e.code === 'Escape' && s.card) close();
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const blur = () => keys.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); keys.clear(); };
  }, [inspect, close]);

  useEffect(() => {
    if (!location.search.includes('debug')) return;
    (window as unknown as { __zil: unknown }).__zil = {
      go: (x: number, z: number) => { live.x = x; live.z = z; useZil.getState().set({ started: true, card: null }); },
      look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; },
      find: (n: number) => useZil.getState().set({ seen: SPOTS.slice(0, n).map((s) => s.id), card: null }),
      state: () => ({ ...useZil.getState(), x: live.x, z: live.z }),
    };
  }, []);

  const fpl = useFpLook(live.view, () => { const a = useZil.getState(); return a.started && !a.card && !pause.on; }, () => audio.unlock());
  const done = S.seen.length >= SPOTS.length, next = SPOTS.find((s) => !S.seen.includes(s.id));
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#cdd5d4] text-white" style={{ touchAction: 'none' }} {...fpl.handlers}>
      <HudTheme theme={THEME}>
        <Canvas shadows={tier !== 'low' ? 'soft' : false} dpr={tier === 'high' ? [1, 2] : tier === 'medium' ? [1, 1.5] : [0.75, 1]} gl={{ antialias: tier === 'high' }}
          camera={{ fov: FOV, near: 0.05, far: 1500, position: [START.at[0], groundY(START.at[0], START.at[1]) + EYE, START.at[1]] }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.9; }}>
          {adaptive(G) && <PerformanceMonitor bounds={() => [28, 55]} flipflops={2} onDecline={() => setTier((t) => (t === 'high' ? 'medium' : 'low'))} />}
          <Suspense fallback={null}>
            <World tier={tier} />
            <Controller stick={stick} />
            <SkyEnvironment sky="#dfe6e8" sun="#fff1dc" ground="#5f7a3c" sunDir={[SUN_DIR.x, SUN_DIR.y, SUN_DIR.z]} />
            <Polish tier={tier} /><GameVR opts={vrOpts(inspect, close)} />
          </Suspense>
        </Canvas>
        <TopRow onExit={onExit}
          objective={S.started ? <Objective icon={<CloudFog size={15} />} label={done ? 'Sis aralandı' : `Sıradaki iz: ${next?.name}`} done={S.seen.length} total={SPOTS.length} /> : undefined}
          right={<GameMenu onPause={(v) => { pause.on = v; if (v) keys.clear(); }} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} />} />
        {S.started && !S.card && <Toast text={S.toast} tone="ok" />}
        {S.started && (<>
          <Joystick stick={stick} onTouch={() => audio.unlock()} color="bg-[#3f8a5f]" />
          <LookCrosshair locked={fpl.locked} />
          {!S.card && S.near && <InteractPrompt icon={<Search size={18} />} label={`İncele: ${S.near.name}`} onClick={() => inspect(S.near!)} muted={S.seen.includes(S.near.id)} />}
          {!S.card && <Hint>Toprak patikayı izle: köprüden geç, yokuştan kaleye çık · parıltılı izler sisi açar</Hint>}
        </>)}
        {S.card && <InfoSheet kicker={S.card.kicker} title={S.card.name} text={S.card.text} source={S.card.source} onClose={close} onListen={() => { audio.hush(); audio.speak(`${S.card!.name}. ${S.card!.text}`); }} />}
        {!S.started && <StartSheet kicker="Rize · Çamlıhemşin · Fırtına Vadisi" title="Zil Kale: Sisteki Kale"
          intro={<>Fırtına Vadisi sise gömülü. Toprak patikayı izle: <b>serenderin</b> yanından <b>taş köprüye</b>, oradan yokuşla <b>Zil Kale</b>'ye çık. Bulduğun her iz sisi biraz açar; dördünü bulunca vadi görünür.</>}
          controls={CONTROLS} note="Vadi stilizedir, mesafeler kısaltıldı. Köprü, sur ve burcun biçimi temsilîdir; kalenin yapım tarihi kesin bilinmiyor." cta="Vadiye gir" ctaIcon={<Footprints size={18} />}
          onStart={() => { audio.unlock(); S.set({ started: true }); }} onExit={onExit} />}
        {S.started && done && !S.endShown && !S.card && <EndSheet kicker="Bütün izler bulundu" title="Sis aralandı"
          text="Serenderden taş köprüye, oradan Zil Kale'nin surlarına ve burcuna çıktın. Sis kalkınca Fırtına Vadisi'nin yamaçları ve uzak sırtlar göründü."
          stayLabel="Manzaraya bak" onStay={() => S.set({ endShown: true })} onExit={onExit} onRestart={restart} />}
      </HudTheme>
    </div>
  );
}
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick ya da <b>WASD</b> ile yürü (Shift: hızlı)</> },
  { icon: <MousePointer2 size={16} />, text: <>Ekranı ya da fareyle basılı tutup sürükle: bak</> },
  { icon: <Search size={16} />, text: <>Parıltılı ize yaklaş: <b>E</b> ile incele (sis açılır)</> },
];

/* ---------- 3B dünya ---------- */
function World({ tier }: { tier: Tier }) {
  const m = useMats(), g = useRef<THREE.Group>(null);
  const { scene } = useThree();
  useEffect(() => { scene.environmentIntensity = 0.4; const f = new THREE.Fog(FOG.getHex(), 3, fogFar(0)); scene.fog = f; scene.background = FOG.clone(); return () => { scene.fog = null; scene.background = null; }; }, [scene]);
  useEffect(() => { g.current?.traverse((o) => { const mesh = o as THREE.Mesh; if (!mesh.isMesh) return; let cast = true; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.userData.noCast) { cast = false; break; } if (cast) mesh.castShadow = true; mesh.receiveShadow = true; }); }, [tier]);
  return (
    <group ref={g}>
      <hemisphereLight args={['#eef3f4', '#4e6040', 0.9]} />
      <Sun tier={tier} dir={SUN_DIR} intensity={2.6} color="#fff1dc" />
      <FogCtl />
      <Mountains />
      <Ground tier={tier} />
      <River />
      <Bridge m={m} />
      <Castle m={m} />
      <Village m={m} />
      <Forest tier={tier} />
      <Markers />
    </group>
  );
}
/** Sis: bulunan iz sayısına göre yavaşça açılır; hepsi bulununca gök maviye döner */
function FogCtl() {
  const { scene } = useThree(), c = useRef(new THREE.Color());
  useFrame((_, dt) => {
    const f = scene.fog as THREE.Fog | null; if (!f || !(f as THREE.Fog).isFog) return;
    const n = useZil.getState().seen.length, target = fogFar(n), k = 1 - Math.exp(-dt * 0.9);
    f.far += (target - f.far) * k; f.near = Math.min(40, f.far * 0.08);
    c.current.copy(FOG).lerp(CLEAR, THREE.MathUtils.clamp((f.far - 160) / 500, 0, 1)); f.color.copy(c.current); (scene.background as THREE.Color).copy(c.current);
  });
  return null;
}
function Markers() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const mat = useRef(new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.9, depthWrite: false, fog: false })).current;
  useFrame(({ clock }) => { const st = useZil.getState(); SPOTS.forEach((s, i) => { const m = refs.current[i]; if (!m) return; m.visible = !st.seen.includes(s.id); m.position.y = s.mark[1] + Math.sin(clock.elapsedTime * 2 + i) * 0.08; m.rotation.y = clock.elapsedTime * 1.2; }); });
  return <group userData={{ noCast: true }}>{SPOTS.map((s, i) => <mesh key={s.id} ref={(m) => { refs.current[i] = m; }} position={s.mark} material={mat}><octahedronGeometry args={[0.14, 0]} /></mesh>)}</group>;
}

/* ---------- hareket + kamera ---------- */
function Controller({ stick }: { stick: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree(), nearId = useRef('');
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = useZil.getState(), active = S.started && !S.card && !pause.on;
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const ky = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    let wx = active ? Math.max(-1, Math.min(1, stick.current.x + kx)) : 0, wy = active ? Math.max(-1, Math.min(1, stick.current.y + ky)) : 0;
    const len = Math.hypot(wx, wy); if (len > 1) { wx /= len; wy /= len; }
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN : WALK) * Math.min(1, len), y = live.view.yaw, f = -wy, s = wx;
    let dx = 0, dz = 0; if (len > 0.08) { const k = 1 / Math.max(1e-6, Math.hypot(f, s)); dx = (-Math.sin(y) * f + Math.cos(y) * s) * k * sp * dt; dz = (-Math.cos(y) * f - Math.sin(y) * s) * k * sp * dt; }
    const [nx, nz] = slide([live.x, live.z], dx, dz), moved = Math.hypot(nx - live.x, nz - live.z); live.x = nx; live.z = nz; live.speed = dt > 0 ? moved / dt : 0;
    live.step += moved; if (live.step > 0.7) { live.step = 0; audio.step(800); } live.bob += moved * 2.4;
    const near = S.started ? nearestSpot(live.x, live.z) : null; if ((near?.id ?? '') !== nearId.current) { nearId.current = near?.id ?? ''; S.set({ near }); }
    const sway = live.speed > 0.2 ? Math.sin(live.bob) * 0.03 : 0;
    applyFp(camera, live.x, groundY(live.x, live.z) + EYE, live.z, live.view, sway);
    easeFov(camera, FOV, dt);
  });
  return null;
}

/** VR (ortak siteVR): yürüyüş ve izler; kart başlıktaki panelde */
function vrOpts(inspect: (s: Spot) => void, close: () => void) {
  const st = () => useZil.getState();
  return siteVR({ accent: THEME.accent, tag: 'Zil Kale', live, walkable, ground: groundY, spots: SPOTS, state: st, inspect, close, start: () => st().set({ started: true }),
    objective: () => { const n = SPOTS.find((s) => !st().seen.includes(s.id)); return n ? 'Sıradaki iz: ' + n.name : 'Sis aralandı'; },
    progress: () => [st().seen.length, SPOTS.length],
  });
}
