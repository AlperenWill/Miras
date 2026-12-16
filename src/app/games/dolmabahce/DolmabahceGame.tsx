/**
 * Dolmabahçe Sarayı — "Kristal ve Işığın İhtişamı": Parıltı Avı. Ana yönetici.
 *
 * Oyuncu sarayı ilk kez gören bir misafirdir. Ziyaretçi rotasında ileri/geri yürür (W/S ya da joystick; bakılan yöne göre).
 * Kamera birinci şahıs, göz hizasında; bakış serbesttir (masaüstünde tıkla + fare, dokunmatikte sürükle).
 * Parıltı Avı: on nesne hafifçe nabız atar (hale + ışıma). Yaklaşınca kristal tınısı çalar ve "İncele" çıkar; bilgi kartı yalnızca
 * oyuncu E'ye ya da düğmeye basınca açılır (kamera kendiliğinden yakınlaşmaz). N / ≫: henüz bulunmamış en yakın nesneye yürür (açmaz).
 * Kalite: ReflectionOptimizer.reflectionPlan (düzlemsel yansıma / ortam küpü, transmission, kristal sayısı, LOD); kare hızı düşerse kademe iner.
 * Şanlıurfa ve öteki oyunlarla tutarlılık: aynı cihaz profili, ?q= / ?debug, pil tasarrufu, sesli okuma, WebGL yoksa fotoğraf yedeği.
 */
import { RUN_SPEED, WALK_SPEED, moveSpeed } from '../shared/speed';
import { PHOTOS } from './photos';
import { inputDir } from '../shared/route';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { create } from 'zustand';
import { Controls, GameMenu, Hint, HudTheme, IconButton, InfoSheet, StartSheet, EndSheet, TopRow, Objective } from '../shared/hud/Hud';
import { useSettings } from '../shared/hud/settings';
import { ChevronsRight, Footprints, Info, Move } from 'lucide-react';
import { Joystick } from '../shared/Joystick';
import { applyFp, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { ArrowLeft, Gem, Search, Sparkles } from 'lucide-react';
import { newRig } from '../kiz-kulesi/NPCController';
import { START, ZONE_LABEL, closestS, routeAt, slideWalk, supportAt, zoneAt, type Zone } from './palace';
import { GameVR, useXr, type GameVROpts } from '../shared/xr/GameVR';
import { SPARKLES, nearSparkleAt, nextUnfound, pulse, type Sparkle } from './SparkleHuntMechanic';
import { reflectionPlan, reflectorRoom, type Plan, type Tier } from './ReflectionOptimizer';
import { PalaceScene } from './PalaceScene';
import { palaceAudio } from './DolmabahceAudio';

const supportsWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
const pinned = (() => { const q = new URLSearchParams(location.search).get('q'); return q === 'low' || q === 'medium' || q === 'high' ? (q as Tier) : null; })();
function detectTier(): Tier {
  if (pinned) return pinned;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 3 || (nav.hardwareConcurrency ?? 8) <= 4) return 'low';
  return matchMedia('(pointer: coarse)').matches ? 'medium' : 'high';
}

/* ---------- durum ---------- */
interface S { started: boolean; zone: Zone; found: string[]; card: Sparkle | null; near: Sparkle | null; muted: boolean; tts: boolean; endShown: boolean; set: (p: Partial<S>) => void }
const INITIAL = { started: false, zone: 'medhal' as Zone, found: [] as string[], card: null, near: null, endShown: false };
const useDb = create<S>((set) => ({ ...INITIAL, muted: false, tts: true, set: (p) => set(p) }));
const pause = { on: false };   // ≡ menü açıkken oyun durur
const live = { x: START.x, y: START.y, z: START.z, input: 0, strafe: 0, goal: null as number | null, rig: newRig(START.x, START.z, 0), view: { yaw: START.yaw, pitch: 0 }, aimed: false, bob: 0 };
const here = (): [number, number, number] => [live.x, live.y, live.z];

export default function DolmabahceGame({ onExit }: { onExit: () => void }) {
  if (!supportsWebGL) return <Fallback onExit={onExit} />;
  return <Game onExit={onExit} />;
}

function Game({ onExit }: { onExit: () => void }) {
  const [tier, setTier] = useState<Tier>(detectTier), [saver, setSaver] = useState(false);
  const xr = useXr((s) => s.on);
  const plan = useMemo(() => { const p = reflectionPlan(xr ? 'low' : tier, saver); return xr ? { ...p, bloom: false } : p; }, [tier, saver, xr]);
  const S = useDb();
  const keys = useRef(new Set<string>()), stick = useRef({ x: 0, y: 0 });

  useEffect(() => {
    type B = EventTarget & { level: number; charging: boolean }; let b: B | null = null; const check = () => b && setSaver(b.level < 0.2 && !b.charging);
    (navigator as Navigator & { getBattery?: () => Promise<B> }).getBattery?.().then((x) => { b = x; check(); x.addEventListener('levelchange', check); x.addEventListener('chargingchange', check); }).catch(() => {});
    return () => { b?.removeEventListener('levelchange', check); b?.removeEventListener('chargingchange', check); };
  }, []);
  const G = useSettings(); useEffect(() => { palaceAudio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => { palaceAudio.setZone(S.zone); }, [S.zone]);
  useEffect(() => () => { palaceAudio.dispose(); useDb.setState(INITIAL); Object.assign(live, { x: START.x, y: START.y, z: START.z, input: 0, goal: null, aimed: false }); }, []);

  const open = useCallback((k: Sparkle) => { const s = useDb.getState(); s.set({ card: k, found: s.found.includes(k.id) ? s.found : [...s.found, k.id] }); if (useSettings.getState().tts) palaceAudio.speak(`${k.name}. ${k.text}`); }, []);
  const close = useCallback(() => { useDb.getState().set({ card: null }); palaceAudio.hush(); }, []);
  const goNext = useCallback(() => { const k = nextUnfound(closestS(here()), useDb.getState().found); if (k) live.goal = k.sAnchor; }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); const s = useDb.getState(); if (!s.started || e.repeat) return;
      if (e.code === 'KeyE' || e.code === 'Enter') { if (s.card) close(); else if (s.near) open(s.near); }
      if (e.code === 'Escape' && s.card) close(); if (e.code === 'KeyN') goNext();
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    addEventListener('keydown', down); addEventListener('keyup', up);
    let raf = 0; const loop = () => { const k = keys.current, kb = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0); live.input = THREE.MathUtils.clamp(kb - stick.current.y, -1, 1); live.strafe = THREE.MathUtils.clamp((k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + stick.current.x, -1, 1); if (Math.hypot(live.input, live.strafe) > 0.1) live.goal = null; raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); cancelAnimationFrame(raf); };
  }, [open, close, goNext]);
  useEffect(() => {
    if (!location.search.includes('debug')) return;
    (window as unknown as { __dolma: unknown }).__dolma = { go: (s: number) => { const p = routeAt(s).p; Object.assign(live, { x: p[0], y: p[1], z: p[2], goal: null }); useDb.getState().set({ started: true }); }, pos: () => here(), look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; live.aimed = true; }, at: (x: number, y: number, z: number) => Object.assign(live, { x, y, z, goal: null }), open: (id: string) => open(SPARKLES.find((k) => k.id === id)!), close, state: () => ({ ...useDb.getState(), p: here() }) };
  }, [open, close]);

  const fpl = useFpLook(live.view, () => { const a = useDb.getState(); return a.started && !a.card && !pause.on; }, () => palaceAudio.unlock());
  const start = () => { palaceAudio.unlock(); S.set({ started: true }); };

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#120d08] text-white" style={{ touchAction: 'none' }} {...fpl.handlers}>
      <HudTheme theme={THEME}>
      <Canvas dpr={plan.dpr} gl={{ antialias: plan.tier === 'high', powerPreference: 'high-performance' }} camera={{ fov: 55, near: 0.05, far: 200, position: [0, 2.4, 18] }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
        {!pinned && <PerformanceMonitor bounds={() => [28, 55]} flipflops={2} onDecline={() => setTier((t) => (t === 'high' ? 'medium' : 'low'))} />}
        <Suspense fallback={null}>
          <World plan={plan} />
          <GameVR opts={vrOpts(open, close, start)} />
          {plan.bloom && (
            <EffectComposer multisampling={0}>
              <Bloom mipmapBlur luminanceThreshold={0.95} luminanceSmoothing={0.25} intensity={plan.tier === 'high' ? 0.85 : 0.6} />
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
              <Vignette darkness={0.45} offset={0.3} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>

      <TopRow onExit={onExit} objective={S.started ? <Objective icon={<Gem size={15} />} label={S.found.length < SPARKLES.length ? 'Salonlarda parlayan nesneleri bul' : 'Hepsi bulundu'} done={S.found.length} total={SPARKLES.length} /> : undefined} right={<>{S.started && <IconButton label="Sıradaki parıltıya git (N)" onClick={goNext}><ChevronsRight size={18} /></IconButton>}<GameMenu onPause={(v) => { pause.on = v; }} help={<Controls items={CONTROLS} />} onExit={onExit} /></>} />
      {S.started && !S.card && S.near && (
        <button onPointerDown={(e) => e.stopPropagation()} onClick={() => open(S.near!)} className={`absolute bottom-24 left-1/2 z-40 flex h-12 -translate-x-1/2 items-center gap-2 rounded-full px-5 text-sm font-semibold shadow-xl ${S.found.includes(S.near.id) ? 'bg-black/60' : 'animate-pulse bg-[#b98b2e] text-white'}`}>
          <Search size={18} /> İncele: {S.near.name}<span className="hidden opacity-60 [@media(pointer:fine)]:inline">· E</span>
        </button>
      )}
      {S.started && <><Joystick stick={stick} onTouch={() => palaceAudio.unlock()} /><LookCrosshair locked={fpl.locked} /></>}
      {S.started && !S.card && <Hint>Parlayan nesneye yaklaş, E ile incele<span className="hidden [@media(pointer:fine)]:inline"> · WASD · fareyle sürükle: bak · N: sıradaki parıltı</span></Hint>}
      {S.card && <Card k={S.card} onClose={close} />}
      {!S.started && <TitleCard onStart={start} onExit={onExit} />}
      {S.started && S.found.length === SPARKLES.length && !S.endShown && !S.card && <EndCard onStay={() => S.set({ endShown: true })} onExit={onExit} />}
      </HudTheme>
    </div>
  );
}

/* ---------- 3B dünya ---------- */
function World({ plan }: { plan: Plan }) {
  const zone = useDb((s) => s.zone);
  return (
    <group>
      {/* ortam küpü: pencereler (soğuk) + avize halkaları (sıcak); metal ve kristal yansımaları buradan (düşük kademede tek yansıma kaynağı) */}
      <Environment resolution={plan.tier === 'high' ? 256 : 64} frames={1}>
        <color attach="background" args={['#2a2018']} />
        {[-1, 1].map((s) => <Lightformer key={s} form="rect" intensity={2.4} color="#dcecff" position={[s * 18, 5, -10]} rotation-y={s * -Math.PI / 2} scale={[30, 7, 1]} />)}
        <Lightformer form="ring" intensity={3} color="#ffcf8a" position={[0, 14, -10]} rotation-x={Math.PI / 2} scale={8} />
        <Lightformer form="rect" intensity={1.2} color="#f0d8b0" position={[0, 22, 0]} rotation-x={Math.PI / 2} scale={[40, 40, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#7a1a22" position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[40, 40, 1]} />
      </Environment>
      <hemisphereLight args={['#fff4e0', '#5a3a24', 0.55]} />
      <directionalLight position={[60, 30, -20]} intensity={1.6} color="#dcecff" />
      <ambientLight intensity={0.12} color="#ffe2b8" />
      <PalaceScene plan={plan} reflector={reflectorRoom(zone)} />
      <Halos saver={plan.saver} />
      <Controller />
    </group>
  );
}
/** Parıltı haleleri: eklemeli, kameraya dönük yumuşak ışık lekesi + dört küçük yıldız; parlaklık = nabız(t) */
function Halos({ saver }: { saver: boolean }) {
  const tex = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,248,225,1)'); gr.addColorStop(0.25, 'rgba(255,225,160,.55)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(255,255,240,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 10); g.lineTo(64, 118); g.moveTo(10, 64); g.lineTo(118, 64); g.stroke(); return new THREE.CanvasTexture(c); }, []);
  const mats = useMemo(() => SPARKLES.map(() => new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color('#ffe0a0') })), [tex]);
  const refs = useRef<(THREE.Sprite | null)[]>([]);
  const size = (k: Sparkle) => (k.id === 'muayede-avize' ? 5 : k.id === 'kubbe' ? 4 : k.material === 'hali' ? 3 : k.id === 'yaldiz-tavan' || k.id === 'cam-tavan' ? 3 : k.id === 'sufera-avize' ? 2.6 : 0.9);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, found = useDb.getState().found;
    SPARKLES.forEach((k, i) => { const s = refs.current[i]; if (!s) return; const p = pulse(t, k, found.includes(k.id), saver); mats[i].opacity = Math.min(1, p * 0.45); const sc = size(k) * (0.8 + p * 0.15); s.scale.set(sc, sc, sc); s.material.rotation = t * 0.2 + i; });
  });
  return <>{SPARKLES.map((k, i) => <sprite key={k.id} ref={(s) => { refs.current[i] = s; }} material={mats[i]} position={k.pos} />)}</>;
}

/* ---------- hareket + kendiliğinden en iyi açı ---------- */
const _c = new THREE.Vector3(), _l = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
function Controller() {
  const { camera, gl } = useThree();
  const st = useRef({ step: 0, near: '', zone: '' as Zone | '', chimed: new Set<string>(), fov: 55, last: 0 }), cam = useRef({ p: new THREE.Vector3(0, 2.6, 18), q: new THREE.Quaternion() });
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05), S = useDb.getState(), t = clock.elapsedTime, xr = gl.xr.isPresenting;
    // serbest yürüyüş: bakılan yöne W/S + A/D (joystick); Shift: koş. Yalnızca duvar, sütun, eşya ve düşme engeller (palace.supportAt).
    // ≫ / N: rota boyunca sıradaki parıltıya yürür (rota kapılardan geçer)
    const x0 = live.x, z0 = live.z;
    if (live.goal !== null && !S.card && !xr) {
      const sNow = closestS(here()), d = live.goal - sNow;
      if (Math.abs(d) < 0.5) live.goal = null;
      else { const tg = routeAt(sNow + Math.sign(d) * Math.min(Math.abs(d), 2)).p, dx = tg[0] - live.x, dz = tg[2] - live.z, l = Math.hypot(dx, dz) || 1, stp = Math.min(l, RUN_SPEED * 0.8 * dt);
        if (!slideWalk(live, (dx / l) * stp, (dz / l) * stp)) { live.x += (dx / l) * stp; live.z += (dz / l) * stp; live.y = supportAt(live.x, live.z, live.y) ?? tg[1]; } }
    }
    const idir = !xr && S.started && !S.card && !pause.on && live.goal === null ? inputDir(live.view.yaw, live.input, live.strafe) : null;
    if (idir) { const sp = moveSpeed() * Math.min(1, Math.hypot(live.input, live.strafe)) * dt; slideWalk(live, idir[0] * sp, idir[1] * sp); }
    const P = here(), r = live.rig, moved = Math.hypot(live.x - x0, live.z - z0);
    r.x = P[0]; r.y = P[1]; r.z = P[2]; r.speed = dt > 0 ? moved / dt : 0;   // ilk karede dt = 0 olabilir: NaN animasyonu kalıcı bozar
    st.current.step += moved; if (st.current.step > 0.75) { st.current.step = 0; palaceAudio.step(routeAt(closestS(P)).surface); }
    // bölge, yakın nesne, kristal tınısı
    const z = zoneAt(P); if (z !== st.current.zone) { st.current.zone = z; S.set({ zone: z }); }
    const n = nearSparkleAt(P); if ((n?.id ?? '') !== st.current.near) { st.current.near = n?.id ?? ''; S.set({ near: n }); if (n && !st.current.chimed.has(n.id) && (n.material === 'kristal' || n.material === 'altin')) { st.current.chimed.add(n.id); palaceAudio.chime(n.pos); } }
    // kamera: başlıkta süzülen görünüm; oyunda birinci şahıs (göz hizası), inceleme kamerayı oynatmaz
    if (xr) { /* VR: kamerayı başlık sürer */ } else if (!S.started) {
      _c.set(3, 2.4, 17); _l.set(0, 4, 0); const k = 1 - Math.exp(-dt * 2.6), C = cam.current;
      C.p.lerp(_c, k); _q.setFromRotationMatrix(_m.lookAt(C.p, _l, THREE.Object3D.DEFAULT_UP)); C.q.slerp(_q, k); camera.position.copy(C.p); camera.quaternion.copy(C.q);
    } else {
      if (!live.aimed) { live.aimed = true; live.view.yaw = START.yaw; live.view.pitch = 0.08; }
      live.bob += Math.abs(moved) * 3.1;
      applyFp(camera, P[0], P[1] + 1.62, P[2], live.view, r.speed > 0.1 ? Math.sin(live.bob) * 0.025 : 0);
      const want = z === 'muayede' || z === 'avize' ? 68 : 62, pc = camera as THREE.PerspectiveCamera; st.current.fov += (want - st.current.fov) * (1 - Math.exp(-dt * 3)); if (Math.abs(pc.fov - st.current.fov) > 0.05) { pc.fov = st.current.fov; pc.updateProjectionMatrix(); }
    }
    if (t - st.current.last > 0.15) { st.current.last = t; palaceAudio.listener([camera.position.x, camera.position.y - 1.6, camera.position.z], [-Math.sin(live.view.yaw), -Math.cos(live.view.yaw)]); }
  });
  return null;
}

/* ---------- arayüz ---------- */
function Card({ k, onClose }: { k: Sparkle; onClose: () => void }) {
  return <InfoSheet kicker={`${k.matLabel}`} title={k.name} photo={PHOTOS[k.id]} text={k.text} source={k.source} onClose={onClose} />;
}
const THEME = { accent: '#b98b2e' };
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick ya da WASD: bakılan yöne yürü · Shift: koş</> },
  { icon: <Move size={16} />, text: <>Bilgisayarda fareyle basılı tutup sürükle · telefonda ekranı sürükle</> },
  { icon: <Info size={16} />, text: <>E: parlayan nesneyi incele</> },
  { icon: <ChevronsRight size={16} />, text: <>≫ ya da N: sıradaki parıltıya yürü</> },
];
function TitleCard({ onStart, onExit }: { onStart: () => void; onExit?: () => void }) {
  return <StartSheet kicker="İstanbul · Beşiktaş · 1843–1856" title="Dolmabahçe: Kristal ve Işığın İhtişamı" intro={<>Sarayı ilk kez gören bir misafirsin. Salonlarda hafifçe parlayan on nesneyi bul: kristal avizeler, Baccarat korkuluklar, altın yaldızlı tavanlar, Hereke halısı… Yaklaş, incele, hikâyesini öğren.</>} controls={CONTROLS} note="Plan stilizedir, ölçüler kısaltılmıştır. Avizenin Kraliçe Victoria’nın hediyesi olduğu bilgisi tartışmalıdır." cta="Saraya gir" ctaIcon={<Sparkles size={18} />} onStart={onStart} onExit={onExit} />;
}
function EndCard({ onStay, onExit, onRestart }: { onStay: () => void; onExit: () => void; onRestart?: () => void }) {
  return <EndSheet kicker="Tüm parıltılar bulundu" title="Sarayın ışığı seninle" text="Bohem kristalinden Baccarat korkuluklara, altın varaktan Hereke halısına on nesneyi inceledin." stayLabel="Gezmeye devam" onStay={onStay} onExit={onExit} onRestart={onRestart} />;
}
function Fallback({ onExit }: { onExit: () => void }) {
  const [img, setImg] = useState<string | null>(null), [i, setI] = useState(0);
  useEffect(() => { fetch('https://tr.wikipedia.org/api/rest_v1/page/summary/Dolmabah%C3%A7e_Saray%C4%B1').then((r) => r.json()).then((j) => setImg(j.originalimage?.source ?? j.thumbnail?.source ?? null)).catch(() => {}); }, []);
  const k = SPARKLES[i];
  return (
    <div className="fixed inset-0 bg-[#120d08] text-white">
      {img && <img src={img} alt="Dolmabahçe Sarayı" className="absolute inset-0 h-full w-full object-cover opacity-75" />}
      <button onClick={onExit} className="absolute left-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-black/60" aria-label="Haritaya dön"><ArrowLeft size={20} /></button>
      <div className="absolute inset-x-3 bottom-3 mx-auto max-w-2xl rounded-2xl bg-black/80 p-4">
        <p className="text-xs text-white/60">Bu cihazda 3D desteklenmiyor · Fotoğraf: Vikipedi / Wikimedia Commons</p>
        <p className="mt-1 text-[11px] font-semibold uppercase text-amber-300">{k.matLabel}</p><h2 className="text-lg font-bold">{k.name}</h2><p className="mt-1 text-sm">{k.text}</p>
        <div className="mt-3 flex gap-2"><button onClick={() => palaceAudio.speak(k.text)} className="h-10 rounded-lg bg-white/15 px-3 text-sm">Dinle</button><button onClick={() => setI((i + 1) % SPARKLES.length)} className="h-10 rounded-lg bg-amber-400 px-4 text-sm font-semibold text-black">Sonraki</button></div>
      </div>
    </div>
  );
}

/* ---------- VR (Meta Quest): serbest yürüyüş, aynı çarpışma (palace.supportAt), ortak köprü ---------- */
function vrOpts(open: (k: Sparkle) => void, close: () => void, start: () => void): GameVROpts {
  const D = () => useDb.getState();
  return {
    accent: '#b8892f',
    getPose: () => ({ x: live.x, z: live.z, yaw: live.view.yaw }),
    setPose: (x, z, yaw) => { live.y = supportAt(x, z, live.y) ?? live.y; live.x = x; live.z = z; live.goal = null; live.view.yaw = yaw; live.view.pitch = 0; },
    ground: (x, z) => supportAt(x, z, live.y) ?? live.y,
    walkable: (x, z) => supportAt(x, z, live.y) !== null,
    walkSpeed: WALK_SPEED,
    canMove: () => { const d = D(); return d.started && !d.card; },
    modal: () => { const k = D().card; return k ? { tag: k.matLabel, title: k.name, blocks: [{ k: 'p', t: k.text }, { k: 'n', t: 'Kaynak: ' + k.source.title }], buttons: [{ label: 'Kapat', primary: true, run: close }] } : null; },
    hud: () => { const d = D(); if (!d.started) return null; return { tag: 'Dolmabahçe · ' + ZONE_LABEL[d.zone], title: d.near ? 'İncele: ' + d.near.name : 'Parıltı avı', lines: [d.near ? 'A / X: incele.' : 'Parlayan nesnelere ışınla işaret edip tetiğe bas.'], done: d.found.length, total: SPARKLES.length }; },
    actions: () => { const n = D().near; return n ? [{ label: 'İncele', primary: true, run: () => open(n) }] : []; },
    target: () => { const k = nextUnfound(closestS(here()), D().found); return k ? { x: k.anchor[0], z: k.anchor[2] } : null; },
    pickables: () => SPARKLES.map((k) => ({ x: k.pos[0], y: k.pos[1], z: k.pos[2], r: k.id.includes('avize') || k.id === 'kubbe' ? 2.5 : 0.9, run: () => open(k) })),
    onStart: () => { if (!D().started) start(); },
  };
}
