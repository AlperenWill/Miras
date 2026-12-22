/**
 * Diyarbakır Surları, Sur içi ve Hevsel Bahçeleri. Ana yönetici (ortak arayüz ve yürüyüş düzeni).
 *
 * Gerçek plan üstünde 1:1 kent: Mardin Kapı'nın önünden başlanır; surlar, burçlar, sokaklar, Hevsel ve On Gözlü Köprü gerçek
 * yerlerindedir. Çok katlı zemin (sur üstü, burç terasları, Yedi Kardeş'in içi) world.ts'te. Ayrıntılar E ile, kitabeler dürbünle (B).
 * Kroki (M): durağa dokununca oraya gidilir.
 */
import { RUN_SPEED, WALK_SPEED } from '../shared/speed';
import { PHOTOS } from './photos';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { create } from 'zustand';
import { Binoculars, Footprints, Map as MapIcon, MousePointer2, ScrollText, Search } from 'lucide-react';
import { ActionDock, Controls, EndSheet, GameMenu, Hint, HudTheme, IconButton, InfoSheet, InteractPrompt, Objective, RoundAction, StartSheet, Toast, TopRow } from '../shared/hud/Hud';
import { adaptive, initialTier, useSettings } from '../shared/hud/settings';
import { applyFp, easeFov, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { Joystick } from '../shared/Joystick';
import { WalkAudio, type Tier } from '../shared/walkKit';
import { Sun } from '../shared/scenery';
import { Polish, SkyEnvironment } from '../shared/Polish';
import { GameVR, useXr } from '../shared/xr/GameVR';
import { siteVR } from '../shared/xr/siteVR';
import { BUILDINGS, EYE, FIELDS, KECI_POLY, LENS, RIVER_PTS, RIVER_W, ROADS, SPOTS, START, TARGETS, TOWERS, BIGS, DAG, WALLS, aimedTarget, bigPoly, floorAt, move, nearestSpot, spotYaw, terrain, towerPoly, type Spot, type V2 } from './site';
import { Bridge, Chain, City, Furniture, Grass, Ground, Horizon, River, SUN_DIR, Trees } from './CityModels';
import { Fortress } from './WallModels';
import { useMats } from './mats';

const THEME = { accent: '#4a5560' };
/** Alan çok büyük: yalnızca burada ortak hızın 1,5 katı (yürüyüş 5,4, Shift 10,8 m/s) */
const FAST = 1.5, WALK = WALK_SPEED * FAST, RUN = RUN_SPEED * FAST, FOV = 66;
const audio = new WalkAudio({ freq: 520, gain: 0.07 }, 'any');

/* ---------- durum ---------- */
interface S { started: boolean; card: Spot | null; seen: string[]; near: Spot | null; map: boolean; endShown: boolean; lens: boolean; read: string[]; aim: string | null; toast: string | null; set: (p: Partial<S>) => void }
const INITIAL = { started: false, card: null, seen: [] as string[], near: null, map: false, endShown: false, lens: false, read: [] as string[], aim: null as string | null, toast: null as string | null };
const useDiy = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
const Y0 = terrain(...START.at);
const live = { x: START.at[0], y: Y0, z: START.at[1], view: { yaw: START.yaw, pitch: 0.02 }, speed: 0, bob: 0, hold: 0, fly: null as null | [number, number, number] };
const pause = { on: false };
const keys = new Set<string>();
let toastT: ReturnType<typeof setTimeout> | undefined;
const say = (t: string, ms = 3600) => { clearTimeout(toastT); useDiy.getState().set({ toast: t }); toastT = setTimeout(() => useDiy.getState().set({ toast: null }), ms); };
/** Dürbün açıkken bakış duyarlılığı düşer: büyütmeyle birlikte hedefi tutmak kolaylaşır */
const lookView = {
  get yaw() { return live.view.yaw; }, set yaw(v: number) { live.view.yaw += (v - live.view.yaw) * (useDiy.getState().lens ? 0.25 : 1); },
  get pitch() { return live.view.pitch; }, set pitch(v: number) { live.view.pitch += (v - live.view.pitch) * (useDiy.getState().lens ? 0.25 : 1); },
};
/** Krokiden durağa git: parıltılı ayrıntıya bakarak dur */
function travel(s: Spot) { Object.assign(live, { x: s.at[0], y: s.y, z: s.at[1], speed: 0, hold: 0, fly: null }); live.view.yaw = spotYaw(s); live.view.pitch = Math.max(-0.3, Math.min(0.5, Math.atan2(s.mark[1] - s.y - EYE, Math.hypot(s.mark[0] - s.at[0], s.mark[2] - s.at[1])))); useDiy.getState().set({ map: false, lens: false, card: null }); audio.tone(true); }
function toggleLens() { const s = useDiy.getState(); s.set({ lens: !s.lens, aim: null }); live.hold = 0; audio.tone(!s.lens); }

export default function DiyarbakirSurGame({ onExit }: { onExit: () => void }) {
  const [tier, setTier] = useState<Tier>(() => initialTier());
  const S = useDiy(), G = useSettings();
  const stick = useRef({ x: 0, y: 0 });
  const reset = () => { Object.assign(live, { x: START.at[0], y: Y0, z: START.at[1], speed: 0, hold: 0 }); live.view.yaw = START.yaw; live.view.pitch = 0.02; };
  useEffect(() => { audio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => () => { audio.dispose(); useDiy.setState(INITIAL); reset(); }, []);

  const inspect = useCallback((s: Spot) => {
    const st = useDiy.getState(); st.set({ card: s, lens: false, seen: st.seen.includes(s.id) ? st.seen : [...st.seen, s.id] }); audio.tone(true); audio.speak(`${s.name}. ${s.text}`);
  }, []);
  const close = useCallback(() => { useDiy.getState().set({ card: null }); audio.hush(); }, []);
  const restart = useCallback(() => { audio.hush(); useDiy.setState({ ...INITIAL, started: true }); reset(); }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      const s = useDiy.getState(); if (!s.started || pause.on) return;
      if (e.code === 'KeyE') { if (s.card) close(); else if (s.near) inspect(s.near); }
      if (e.code === 'Escape' && s.card) { close(); e.preventDefault(); }
      if (e.code === 'KeyB' && !s.card) toggleLens();
      if (e.code === 'KeyM') s.set({ map: !s.map });
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const blur = () => keys.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); keys.clear(); };
  }, [inspect, close]);

  useEffect(() => {
    if (!location.search.includes('debug')) return;
    (window as unknown as { __diy: unknown }).__diy = {
      go: (x: number, z: number, y?: number) => { live.x = x; live.z = z; live.y = floorAt(x, z, y ?? terrain(x, z), 2, 2) ?? y ?? terrain(x, z); useDiy.getState().set({ started: true, card: null }); },
      look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; },
      /** hedefe bak: göz konumundan hedefin yönünü hesaplar */
      aimAt: (id: string) => { const t = TARGETS.find((q) => q.id === id); if (!t) return; const ey = live.y + EYE, dx = t.at[0] - live.x, dy = t.at[1] - ey, dz = t.at[2] - live.z;
        live.view.yaw = Math.atan2(-dx, -dz); live.view.pitch = Math.atan2(dy, Math.hypot(dx, dz)); },
      lens: (v: boolean) => { if (useDiy.getState().lens !== v) toggleLens(); },
      map: (v: boolean) => useDiy.getState().set({ map: v }),
      fly: (x: number, y: number, z: number) => { live.fly = [x, y, z]; },
      land: () => { live.fly = null; },
      seeAll: () => useDiy.getState().set({ seen: SPOTS.map((s) => s.id), read: TARGETS.map((t) => t.id) }),
      travel: (id: string) => { useDiy.getState().set({ started: true }); travel(SPOTS.find((s) => s.id === id)!); }, live, SPOTS, TARGETS,
    };
  }, []);

  const fpl = useFpLook(lookView, () => { const a = useDiy.getState(); return a.started && !a.card && !pause.on; }, () => audio.unlock());
  const total = SPOTS.length + TARGETS.length, found = S.seen.length + S.read.length, done = found >= total;
  const aimT = S.aim ? TARGETS.find((t) => t.id === S.aim) : null;
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#e6e2d8] text-white" style={{ touchAction: 'none' }} {...fpl.handlers}>
      <HudTheme theme={THEME}>
        <Canvas shadows={tier !== 'low' ? 'soft' : false} dpr={tier === 'high' ? [1, 2] : tier === 'medium' ? [1, 1.5] : [0.75, 1]} gl={{ antialias: tier === 'high' }}
          camera={{ fov: FOV, near: 0.12, far: 90000, position: [START.at[0], Y0 + EYE, START.at[1]] }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.85; }}>
          {adaptive(G) && <PerformanceMonitor bounds={() => [28, 55]} flipflops={2} onDecline={() => setTier((t) => (t === 'high' ? 'medium' : 'low'))} />}
          <Suspense fallback={null}>
            <World tier={tier} />
            <Controller stick={stick} />
            <SkyEnvironment sky="#d9e4ec" sun="#fff0d6" ground="#9a8a68" sunDir={[SUN_DIR.x, SUN_DIR.y, SUN_DIR.z]} />
            <Polish tier={tier} />
            <GameVR opts={vrOpts(inspect, close)} />
          </Suspense>
        </Canvas>
        {S.lens && <Scope aiming={!!S.aim} />}
        <TopRow onExit={onExit}
          objective={S.started ? <Objective icon={<ScrollText size={15} />} label={done ? 'Hepsini buldun' : 'Surların izlerini bul'} done={found} total={total} /> : undefined}
          right={<>{S.started && <IconButton label="Krokiyi aç/kapat (M)" active={S.map} onClick={() => S.set({ map: !S.map })}><MapIcon size={18} /></IconButton>}<GameMenu onPause={(v) => { pause.on = v; if (v) keys.clear(); }} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} /></>} />
        {S.started && S.map && <Kroki seen={S.seen} read={S.read} />}
        {S.started && !S.card && <Toast text={S.toast} tone={S.toast?.startsWith('Okundu') ? 'ok' : 'info'} />}
        {S.started && (<>
          <Joystick stick={stick} onTouch={() => audio.unlock()} color="bg-[#4a5560]" />
          {!S.lens && <LookCrosshair locked={fpl.locked} />}
          {!S.card && <ActionDock><RoundAction label="Dürbün (B)" primary={S.lens} size={56} onClick={toggleLens}><Binoculars size={24} /></RoundAction></ActionDock>}
          {!S.card && !S.lens && S.near && <InteractPrompt icon={<Search size={18} />} label={`İncele: ${S.near.name}`} onClick={() => inspect(S.near!)} muted={S.seen.includes(S.near.id)} />}
          {!S.card && S.lens && aimT && <InteractPrompt icon={<ScrollText size={18} />} label={`Okunuyor: ${aimT.name}`} onClick={() => undefined} />}
          {!S.card && <Hint>{S.lens ? 'Kitabeyi artı işaretinin ortasında tut · B: dürbünü kapat' : <>Parıltılı ayrıntıya yürü · dürbünle kitabeleri ara<span className="hidden [@media(pointer:fine)]:inline"> · WASD: yürü · E: incele · B: dürbün · M: kroki</span></>}</Hint>}
        </>)}
        {S.card && <InfoSheet kicker={`${S.card.kicker} · ${S.seen.length}/${SPOTS.length}`} title={S.card.name} text={S.card.text} source={S.card.source} photo={PHOTOS[S.card.id]} onClose={close} onListen={() => speakAgain(S.card!)} />}
        {!S.started && <StartSheet kicker="Diyarbakır · Sur ve Hevsel · UNESCO 2015" title="Bazalt Surların Kitabeleri"
          intro={<>Mardin Kapı'dan yola çık; surların üstüne tırman, Yedi Kardeş'in içine gir, Ulu Beden'e yürü, Hevsel Bahçeleri'ne ve On Gözlü Köprü'ye in. <b>{SPOTS.length} durağı</b> incele, <b>dürbünle {TARGETS.length} kitabe ve kabartmayı</b> bul.</>}
          controls={CONTROLS} note="Surların, sokakların ve anıtların yeri gerçek plandandır (© OpenStreetMap katkıcıları); Yedi Kardeş, Nur ve Ulu Beden kabartmaları gerçek fotoğraftan çıkarıldı. Evlerin çoğu ve yapı yükseklikleri temsilîdir." cta="Surlara yürü" ctaIcon={<Footprints size={18} />}
          onStart={() => { audio.unlock(); S.set({ started: true }); }} onExit={onExit} />}
        {S.started && done && !S.endShown && !S.card && <EndSheet kicker="Diyarbakır Surları" title="Taşa yazılmış bir kent"
          text="Bazalt surlar, üzerlerindeki onlarca kitabeyle yüzyılların onarımlarını taşıyor; içindeki kent ve surlarla Dicle arasındaki Hevsel Bahçeleri hâlâ yaşıyor."
          stayLabel="Surlarda kal" onStay={() => S.set({ endShown: true })} onExit={onExit} onRestart={restart} />}
      </HudTheme>
    </div>
  );
}
function speakAgain(s: Spot) { audio.hush(); audio.speak(`${s.name}. ${s.text}`); }
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick ya da <b>WASD</b> ile yürü (A/D yana adım, Shift: hızlı)</> },
  { icon: <MousePointer2 size={16} />, text: <>Ekranı ya da fareyle basılı tutup sürükle: bak</> },
  { icon: <Search size={16} />, text: <>Parıltılı ayrıntıya yaklaş: <b>E</b> ya da düğme ile incele · <b>M</b>: krokide bir durağa dokun, oraya git</> },
  { icon: <Binoculars size={16} />, text: <><b>B</b> ya da dürbün düğmesi: yakınlaştır; kitabeyi ortada kısa bir süre tut</> },
];
/** Dürbün görünümü: iki daire maskesi ve ortada artı işareti */
function Scope({ aiming }: { aiming: boolean }) {
  return <div className="pointer-events-none absolute inset-0">
    <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 50%, transparent 0, transparent min(34vw,34vh), rgba(12,12,12,0.88) calc(min(34vw,34vh) + 2px))' }} />
    <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2">
      <div className={`absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 ${aiming ? 'bg-[#ffd27a]' : 'bg-white/80'}`} />
      <div className={`absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 ${aiming ? 'bg-[#ffd27a]' : 'bg-white/80'}`} />
    </div>
  </div>;
}

/* ---------- 3B dünya ---------- */
/** Güneydoğu yazının açık, koyu mavi göğü: ufukta pus, güneş çevresinde parıltı */
function Gok() {
  const mat = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN_DIR } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: 'varying vec3 d; uniform vec3 sun; float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); } float fb(vec2 p){ float a = .5, v = 0.; for (int i = 0; i < 5; i++) { v += a*ns(p); p = p*2.03+vec2(7.1,3.7); a *= .5; } return v; } void main(){ vec3 n = normalize(d); float h = max(n.y, 0.), s = max(dot(n, sun), 0.); vec3 c = mix(vec3(.60,.73,.86), vec3(.20,.42,.78), 1.-exp(-h*5.)); c = mix(c, vec3(.07,.20,.52), smoothstep(.2,1.,h)); c += vec3(1.,.9,.72)*(pow(s,8.)*.10 + pow(s,120.)*.35 + smoothstep(.9994,.9997,s)*12.); if (n.y > .015) { vec2 u = n.xz/(n.y+.16); float q = fb(u*1.5+4.), b = smoothstep(.53,.78,q)*smoothstep(.015,.14,n.y)*.75, sh = fb(u*1.5+4.+sun.xz*.12); c = mix(c, vec3(.98,.97,.95)*(1.-.35*clamp((sh-q+.05)*3.,0.,1.))+vec3(.12,.1,.07)*pow(s,6.), b); } gl_FragColor = vec4(c*1.15, 1.); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'.replace('#include <tonemapping', '\n#include <tonemapping') }), []);
  return <mesh material={mat} frustumCulled={false} renderOrder={-10}><sphereGeometry args={[100, 32, 24]} /></mesh>;
}
function World({ tier }: { tier: Tier }) {
  const m = useMats(), low = tier === 'low', { scene } = useThree(); useEffect(() => { scene.environmentIntensity = 0.6; }, [scene]);
  return (
    <group>
      <Gok />
      <fogExp2 attach="fog" args={['#b9cbdb', 0.00004]} />
      <hemisphereLight args={['#e7eef2', '#8a7c62', 0.95]} />
      <Sun tier={tier} dir={SUN_DIR} intensity={6} color="#fff0d6" />
      <Horizon m={m} /><Ground tier={tier} m={m} /><Furniture m={m} /><River /><Bridge m={m} /><Chain m={m} />
      <Fortress m={m} fine={!low} /><City m={m} />
      <Trees tier={tier} m={m} /><Grass tier={tier} live={live} m={m} />
      <Markers />
    </group>
  );
}
/** Bulunmamış ayrıntıların üstünde hafif parıltı */
function Markers() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.85, depthWrite: false }), []);
  useFrame(({ clock }) => { const seen = useDiy.getState().seen;
    SPOTS.forEach((s, i) => { const m = refs.current[i]; if (!m) return; m.visible = !seen.includes(s.id); const d = Math.hypot(live.x - s.at[0], live.z - s.at[1]);
      m.position.y = s.mark[1] + Math.sin(clock.elapsedTime * 2 + i) * 0.1; m.rotation.y = clock.elapsedTime * 1.2; m.scale.setScalar(d < 30 ? 1.4 : 0.8); }); });
  return <group>{SPOTS.map((s, i) => <mesh key={s.id} ref={(m) => { refs.current[i] = m; }} position={s.mark} material={mat}><octahedronGeometry args={[0.14, 0]} /></mesh>)}</group>;
}

/* ---------- hareket + kamera + dürbün ---------- */
const _dir = new THREE.Vector3();
function Controller({ stick }: { stick: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree(), nearId = useRef(''), gyR = useRef(live.y);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = useDiy.getState(), active = S.started && !S.card && !pause.on;
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const ky = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    let wx = active ? Math.max(-1, Math.min(1, stick.current.x + kx)) : 0, wy = active ? Math.max(-1, Math.min(1, stick.current.y + ky)) : 0;
    const len = Math.hypot(wx, wy); if (len > 1) { wx /= len; wy /= len; }
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN : WALK) * Math.min(1, len) * (S.lens ? 0.4 : 1), y = live.view.yaw, f = -wy, s = wx;
    let dx = 0, dz = 0; if (len > 0.08) { const k = 1 / Math.max(1e-6, Math.hypot(f, s)); dx = (-Math.sin(y) * f + Math.cos(y) * s) * k * sp * dt; dz = (-Math.cos(y) * f - Math.sin(y) * s) * k * sp * dt; }
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.25)); let q: [number, number, number] = [live.x, live.y, live.z]; for (let i = 0; i < n; i++) q = move(q, dx / n, dz / n);   // küçük adımlar: hızlıyken duvar ve basamak atlanmaz
    const [nx, ny, nz] = q, moved = Math.hypot(nx - live.x, nz - live.z); live.x = nx; live.z = nz; live.y = floorAt(nx, nz, ny) ?? floorAt(nx, nz, ny, 14, 14) ?? ny; live.speed = dt > 0 ? moved / dt : 0;
    live.bob += (moved * 2.4) / FAST;
    const near = S.started ? nearestSpot(live.x, live.z, live.y) : null; if ((near?.id ?? '') !== nearId.current) { nearId.current = near?.id ?? ''; S.set({ near }); }
    const gy = (gyR.current += (live.y - gyR.current) * (Math.abs(live.y - gyR.current) > 1.2 || useXr.getState().on ? 1 : Math.min(1, dt * 14))), sway = live.speed > 0.2 && !S.lens ? Math.sin(live.bob) * 0.035 : 0;
    if (live.fly) applyFp(camera, live.fly[0], live.fly[1], live.fly[2], live.view, 0); else applyFp(camera, live.x, gy + EYE, live.z, live.view, sway);
    easeFov(camera, S.lens ? LENS.fov : FOV, dt);
    // dürbün: hedef ortada tutulursa okunur
    if (S.lens && active && (useXr.getState().on || (camera as THREE.PerspectiveCamera).fov < LENS.fov + 6)) {
      camera.getWorldDirection(_dir);
      const t = aimedTarget([camera.position.x, camera.position.y, camera.position.z], [_dir.x, _dir.y, _dir.z], S.read);
      if ((t?.id ?? null) !== S.aim) { S.set({ aim: t?.id ?? null }); live.hold = 0; }
      if (t) { live.hold += Math.min(raw, 0.25); if (live.hold >= LENS.hold) { live.hold = 0; const read = [...S.read, t.id]; S.set({ read, aim: null }); audio.tone(true); say(`Okundu: ${t.name} · ${t.note} · ${read.length}/${TARGETS.length} (surlarda 63 kitabe var)`, 5200); } }
    } else if (S.aim) S.set({ aim: null });
  });
  return null;
}

/* ---------- kroki ---------- */
const KR = { x: -480, z: 230, w: 1640, h: 860 };
let krokiUrl: string | null = null;
/** Gerçek plandan çizilen açık renkli kroki (bir kez üretilir) */
function drawKroki() {
  if (krokiUrl) return krokiUrl; const W = 1100, k = W / KR.w, c = document.createElement('canvas'); c.width = W; c.height = Math.round(KR.h * k); const g = c.getContext('2d')!;
  const P = (p: V2[], close = true) => { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo((x - KR.x) * k, (z - KR.z) * k) : g.moveTo((x - KR.x) * k, (z - KR.z) * k))); if (close) g.closePath(); };
  g.fillStyle = '#f3efe6'; g.fillRect(0, 0, c.width, c.height); g.lineCap = g.lineJoin = 'round';
  const im = g.getImageData(0, 0, c.width, c.height); for (let j = 0; j < c.height; j += 2) for (let i = 0; i < W; i += 2) { const h = terrain(KR.x + i / k, KR.z + j / k), t = Math.max(0, Math.min(1, (-h - 14) / 22)); if (t > 0) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = ((j + b) * W + i + a) * 4; im.data[q] = 243 - 54 * t; im.data[q + 1] = 239 - 25 * t; im.data[q + 2] = 230 - 76 * t; } } g.putImageData(im, 0, 0);
  for (const f of FIELDS) { P(f.p); g.fillStyle = '#c3d9a4'; g.fill(); }
  g.strokeStyle = '#9cc3cf'; g.lineWidth = RIVER_W * k; P(RIVER_PTS, false); g.stroke();
  for (const r of ROADS) { P(r.p, false); g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.4, r.w * 2 * k); g.stroke(); }
  for (const b of BUILDINGS) { P(b.p); g.fillStyle = b.kind === 2 ? '#8b9a72' : '#d8cfbf'; g.fill(); }
  g.fillStyle = '#8b9a72'; g.fillRect((377 - KR.x) * k, (-206 - KR.z) * k, 89 * k, 82 * k); g.fillStyle = '#efe9da'; g.fillRect((391 - KR.x) * k, (-174 - KR.z) * k, 59 * k, 30 * k);
  g.fillStyle = g.strokeStyle = '#3a3835'; g.lineWidth = 6 * k; for (const w of WALLS) { P(w.st.map((s): V2 => [(s.ox + s.ix) / 2, (s.oz + s.iz) / 2]), false); g.stroke(); } for (const t of TOWERS) { P(towerPoly(t)); g.fill(); } for (const b of BIGS) { P(bigPoly(b, b.r, -b.a)); g.fill(); } for (const d of DAG) { g.beginPath(); g.arc((d.x - KR.x) * k, (d.z - KR.z) * k, d.r * k, 0, 7); g.fill(); } P(KECI_POLY); g.fill();
  return (krokiUrl = c.toDataURL('image/png'));
}
function Kroki({ seen, read }: { seen: string[]; read: string[] }) {
  const [, force] = useState(0), url = useMemo(drawKroki, []);
  useEffect(() => { const id = setInterval(() => force((x) => x + 1), 200); return () => clearInterval(id); }, []);
  const px = (x: number) => Math.max(1.5, Math.min(98.5, ((x - KR.x) / KR.w) * 100)), pz = (z: number) => Math.max(2, Math.min(97, ((z - KR.z) / KR.h) * 100)), far = live.z > KR.z + KR.h;
  return (
    <div className="pointer-events-auto absolute right-3 top-[68px] z-30 w-[min(calc(100vw-24px),500px)] rounded-xl bg-[#f7f5f1]/95 p-1.5 text-[#1f1b17] shadow-lg ring-1 ring-black/5 sm:top-[72px]" aria-label="Diyarbakır krokisi" onPointerDown={(e) => e.stopPropagation()}>
      <div className="relative w-full overflow-hidden rounded-lg" style={{ aspectRatio: `${KR.w} / ${KR.h}` }}>
        <img src={url} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
        {TARGETS.map((t) => <span key={t.id} className={`pointer-events-none absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 ring-1 ring-[#9a6b12] ${read.includes(t.id) ? 'bg-[#ffd27a]' : 'bg-white'}`} style={{ left: `${px(t.at[0])}%`, top: `${pz(t.at[2])}%` }} />)}
        {SPOTS.map((s) => { const ok = seen.includes(s.id), low = s.id === 'kopru', [ox, oz] = MAP_OFF[s.id] ?? [0, 0]; return (
          <button key={s.id} type="button" title={s.name} aria-label={`${s.name} durağına git`} onClick={() => travel(s)} className="absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ left: `${px(s.at[0] + ox)}%`, top: `${pz(low ? KR.z + KR.h - 40 : s.at[1] + oz)}%` }}>
            <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold leading-none ring-2 ${ok ? 'bg-[#4a5560] text-white ring-white' : 'bg-white text-[#4a5560] ring-[#4a5560]'}`}>{SPOTS.indexOf(s) + 1}</span></button>); })}
        {!far && <svg viewBox="-8 -8 16 16" className="pointer-events-none absolute h-5 w-5" style={{ left: `${px(live.x)}%`, top: `${pz(live.z)}%`, transform: `translate(-50%,-50%) rotate(${(-live.view.yaw * 180) / Math.PI}deg)` }}><path d="M0,-7 L5,5 L0,2.4 L-5,5 Z" fill="#b3261e" stroke="#fff" strokeWidth={1.2} /></svg>}
      </div>
      <p className="px-1 pt-1 text-[11px] font-semibold text-[#4a433c]">Bir durağa dokun, oraya git · {seen.length}/{SPOTS.length} durak · {read.length}/{TARGETS.length} kitabe</p>
      <ol className="grid max-h-[24vh] grid-cols-2 gap-x-1 overflow-y-auto px-0.5 pb-0.5 text-[12px] sm:grid-cols-3">{SPOTS.map((s, i) => <li key={s.id}><button type="button" onClick={() => travel(s)} className={`w-full truncate rounded px-1 py-1 text-left hover:bg-black/5 ${seen.includes(s.id) ? 'text-[#8a8278]' : 'font-semibold'}`}>{i + 1}. {s.name}{s.id === 'kopru' ? ' ↓' : ''}</button></li>)}</ol>
      <p className="px-1 text-[9px] text-[#8a8278]">Plan: © OpenStreetMap katkıcıları · Uydu zemini: EOxCloudless (cloudless.eox.at), EOX IT Services GmbH, Copernicus Sentinel verisi 2016, CC BY 4.0 (renkleri değiştirildi) · Taş dokuları ve cepheler: Dosseman, CC BY-SA 4.0</p>
    </div>
  );
}
/** Üst üste binen düğmeleri krokide biraz ayırır (metre) */
const MAP_OFF: Record<string, V2> = { sur: [-60, -30], mardinkapi: [30, 40], yedikardes: [-70, 50], salon: [-10, -75], nur: [80, 60] };

/** VR: yürüyüş + parıltılı ayrıntılar; dürbün açıkken başını kitabeye çevirip tutarak okursun */
function vrOpts(inspect: (s: Spot) => void, close: () => void) {
  const st = () => useDiy.getState();
  return siteVR({
    accent: THEME.accent, tag: 'Diyarbakır Surları', live, speed: WALK, spots: SPOTS,
    walkable: (x, z) => { const k = 0.55 + Math.min(3, Math.hypot(x - live.x, z - live.z) * 0.25); return floorAt(x, z, live.y, k, k) !== null; }, ground: (x, z) => { const k = 0.55 + Math.min(3, Math.hypot(x - live.x, z - live.z) * 0.25); return floorAt(x, z, live.y, k, k) ?? live.y; },
    state: () => st(), inspect, close, start: () => st().set({ started: true }),
    objective: () => st().lens ? (st().aim ? 'Okunuyor: ' + TARGETS.find((t) => t.id === st().aim)?.name : 'Kitabeye bak ve başını sabit tut') : 'Ayrıntıları ve kitabeleri bul',
    progress: () => [st().seen.length + st().read.length, SPOTS.length + TARGETS.length],
    actions: () => { const s = st(), n = s.near, out = [{ label: s.lens ? 'Okumayı bitir' : 'Kitabe ara', primary: !n, run: toggleLens }];
      if (n && !s.lens) out.unshift({ label: 'İncele: ' + n.name, primary: true, run: () => inspect(n) }); return out; },
  });
}
