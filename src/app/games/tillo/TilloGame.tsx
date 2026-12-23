/**
 * Siirt Tillo — "Işık Hadisesi" (kısa oyun). Ana yönetici (ortak arayüz ve yürüyüş düzeni).
 *
 * Oyuncu doğudaki yoldan türbeye gelir, içeri girer, 2,8 km doğudaki tepeye gidip taş duvarı görür. Sonra ışığın üç halkasını ayarlar:
 * gün (takvim), kuledeki ayna ve türbenin penceresi. "Gün doğumunu izle" ışığı duvardan kuleye, kuleden türbeye izletir; zincir hangi
 * halkada kopuyorsa orada durur ve nedenini söyler. 5 durak + pencere + ışık.
 */
import { RUN_SPEED, WALK_SPEED } from '../shared/speed';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor, Sky } from '@react-three/drei';
import { create } from 'zustand';
import { CalendarDays, Footprints, Mountain, MousePointer2, Search, SlidersHorizontal, Sunrise } from 'lucide-react';
import { Controls, EndSheet, GameMenu, Hint, HudTheme, InfoSheet, InteractPrompt, Modal, Objective, StartSheet, ToolPanel, TopRow } from '../shared/hud/Hud';
import { adaptive, initialTier, useSettings } from '../shared/hud/settings';
import { applyFp, easeFov, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { Joystick } from '../shared/Joystick';
import { WalkAudio, type Tier } from '../shared/walkKit';
import { Clouds, Sun } from '../shared/scenery';
import { Polish, SkyEnvironment } from '../shared/Polish';
import { GameVR } from '../shared/xr/GameVR';
import { siteVR } from '../shared/xr/siteVR';
import { AYAR, AYNA, CARD_LIGHT, CARD_WIN, ESKI, HEDEF, OKT, PENCERE, PENC_Y, SAND, SPOTS, START, TEPE_BAS, TURBE_BAS, YENI, dateLabel, dayOf, dw, groundY, isikZ, nearestSpot, sapma, slide, sonuc, tepede, walkable, type Spot, type V3 } from './site';
import { Arazi, Bitki, DUVAR_PEN, Huzme, SUN_DIR, Yapilar, useMats } from './TilloModels';

const THEME = { accent: '#a8642a' };
const EYE = 1.62, WALK = WALK_SPEED, RUN = RUN_SPEED, FOV = 66;
const audio = new WalkAudio({ freq: 600, gain: 0.07 }, 'any');

type Card = Pick<Spot, 'id' | 'name' | 'kicker' | 'text'> & Partial<Pick<Spot, 'source'>>;
interface S { started: boolean; card: Card | null; seen: string[]; near: Spot | null; endShown: boolean; day: number; cevir: number; win: number; winFixed: boolean; lit: boolean; watching: boolean; panel: boolean; tepe: boolean; set: (p: Partial<S>) => void }
const INITIAL = { started: false, card: null, seen: [] as string[], near: null, endShown: false, day: dayOf(6, 1), cevir: AYAR.bas, win: ESKI, winFixed: false, lit: false, watching: false, panel: false, tepe: false };
const useTil = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
const live = { x: START.at[0], z: START.at[1], view: { yaw: START.yaw, pitch: 0.06 }, speed: 0, bob: 0, t: 0, son: null as null | { x: number; z: number; yaw: number; pitch: number }, fly: null as null | V3 };
const pause = { on: false };
const keys = new Set<string>();

/* ---------- gün doğumu: üç sahne ---------- */
const A_S = 4.6, B_S = 4, C_S = 6;
/** Zincir nerede kopuyorsa film o sahnenin sonunda biter */
const sure = () => { const s = useTil.getState(), r = sonuc(s.day, s.cevir, s.win); return r === 'gun' ? A_S : r === 'tamam' ? A_S + B_S + C_S : A_S + B_S; };
const [ax, az] = dw(-0.15, 6.4);
const KAMERA: { p: V3; b: V3 }[] = [{ p: [ax, DUVAR_PEN[1] - 0.35, az], b: DUVAR_PEN }, { p: [21, 11.5, 13], b: [4.5, 8.7, 0.6] }, { p: [-3.75, 1.75, 0.15], b: [-7.3, 2.15, 2.55] }];
const sahne = (t: number) => (t < A_S ? 0 : t < A_S + B_S ? 1 : 2);
function watch() { const s = useTil.getState(); if (s.watching || s.card) return; live.son = { x: live.x, z: live.z, yaw: live.view.yaw, pitch: live.view.pitch }; live.t = 0; s.set({ watching: true, panel: false }); audio.tone(true); }
function finishWatch() {
  const s = useTil.getState(), r = sonuc(s.day, s.cevir, s.win), d = sapma(s.day), o = live.son; s.set({ watching: false });
  if (o) { live.x = o.x; live.z = o.z; live.view.yaw = o.yaw; live.view.pitch = o.pitch; }
  if (r === 'tamam') { s.set({ lit: true, card: CARD_LIGHT }); audio.tone(true); audio.speak(`${CARD_LIGHT.name}. ${CARD_LIGHT.text}`); return; }
  audio.tone(false);
  const n = Math.round(Math.abs(d)), text = r === 'gun' ? `${dateLabel(s.day)} sabahı güneş, duvardaki pencerenin ${n < 1 ? 'hemen yanından' : `${n}° ${d < 0 ? 'kuzeyinden' : 'güneyinden'}`} doğdu; ışık pencereden geçmedi. Gece ile gündüzün eşit olduğu günü dene.`
    : r === 'ayna' ? 'Işık kuleye ulaştı ama aynadan türbenin duvarına çarptı. "Işık yolu"nu açıp aynayı pencereye çevir.'
    : s.win === ESKI ? 'Işık pencereye vardı ama sandukaya ulaşmadı. Pencerenin yeri 1960\'lardaki onarımda değişmişti: "Işık yolu"nda pencereyi düzelt, aynayı ona çevir.' : 'Işık kapalı pencereye çarptı. "Işık yolu"nda aynayı açık olan pencereye çevir.';
  s.set({ card: { id: 'olmadi', kicker: 'Gün doğdu', name: 'Işık sandukaya ulaşmadı', text } }); audio.speak(text);
}
const git = (tepe: boolean) => { const b = tepe ? TEPE_BAS : TURBE_BAS; live.x = b.at[0]; live.z = b.at[1]; live.view.yaw = b.yaw; live.view.pitch = 0; useTil.getState().set({ tepe, near: null }); audio.step(500); };
const pencere = (i: number) => { const s = useTil.getState(); s.set({ win: i }); if (i === YENI && !s.winFixed) { s.set({ winFixed: true, panel: false, card: CARD_WIN }); audio.tone(true); audio.speak(`${CARD_WIN.name}. ${CARD_WIN.text}`); } };
const gun = (d: number) => { const s = useTil.getState(); if (!s.watching) s.set({ day: (((s.day - 1 + d) % 365) + 365) % 365 + 1 }); };
const cevirAyar = (v: number) => useTil.getState().set({ cevir: Math.max(AYAR.min, Math.min(AYAR.max, v)) });

export default function TilloGame({ onExit }: { onExit: () => void }) {
  const [tier, setTier] = useState<Tier>(() => initialTier());
  const S = useTil(), G = useSettings();
  const stick = useRef({ x: 0, y: 0 });
  const reset = () => { Object.assign(live, { x: START.at[0], z: START.at[1], speed: 0, t: 0, son: null }); live.view.yaw = START.yaw; live.view.pitch = 0.06; };
  useEffect(() => { audio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => () => { audio.dispose(); useTil.setState(INITIAL); reset(); }, []);
  const inspect = useCallback((s: Spot) => { const st = useTil.getState(); st.set({ card: s, seen: st.seen.includes(s.id) ? st.seen : [...st.seen, s.id] }); audio.tone(true); audio.speak(`${s.name}. ${s.text}`); }, []);
  const close = useCallback(() => { useTil.getState().set({ card: null }); audio.hush(); }, []);
  const restart = useCallback(() => { audio.hush(); useTil.setState({ ...INITIAL, started: true }); reset(); }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      const s = useTil.getState(); if (!s.started || pause.on) return;
      if (e.code === 'KeyE') { if (s.card) close(); else if (s.panel) s.set({ panel: false }); else if (s.near && !s.watching) inspect(s.near); }
      if (e.code === 'Escape') { if (s.card) close(); else if (s.panel) s.set({ panel: false }); }
      if (s.card || s.watching) return;
      if (e.code === 'KeyG') watch(); if (e.code === 'KeyF') s.set({ panel: !s.panel }); if (e.code === 'KeyT' && !s.panel) git(!s.tepe);
      if (e.code === 'BracketRight' || e.code === 'Period') gun(1); if (e.code === 'BracketLeft' || e.code === 'Comma') gun(-1);
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const blur = () => keys.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); keys.clear(); };
  }, [inspect, close]);

  useEffect(() => {
    if (!location.search.includes('debug')) return;
    (window as unknown as { __tillo: unknown }).__tillo = {
      go: (x: number, z: number) => { live.x = x; live.z = z; useTil.getState().set({ started: true, card: null, tepe: tepede(x) }); },
      ground: groundY, live, state: useTil.getState, set: (o: object) => useTil.getState().set(o), look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; },
      day: (m: number, d: number) => useTil.getState().set({ day: dayOf(m, d) }), win: pencere, mirror: cevirAyar, panel: (v: boolean) => useTil.getState().set({ panel: v }),
      watch: () => { useTil.getState().set({ started: true, card: null }); watch(); }, at: (t: number) => { live.t = t; },
      fly: (x: number, y: number, z: number) => { live.fly = [x, y, z]; }, land: () => { live.fly = null; },
    };
  }, []);

  const fpl = useFpLook(live.view, () => { const a = useTil.getState(); return a.started && !a.card && !a.panel && !a.watching && !pause.on; }, () => audio.unlock());
  const total = SPOTS.length + 2, found = S.seen.length + (S.winFixed ? 1 : 0) + (S.lit ? 1 : 0), done = found >= total, bos = S.started && !S.card && !S.panel && !S.watching;
  const gorev = done ? 'Hepsini buldun' : S.watching ? 'Gün doğuyor…' : !S.seen.includes('fakirullah') ? 'Türbeye gir, sandukayı bul' : !S.seen.includes('duvar') ? 'Tepedeki taş duvara git' : S.lit ? 'Kalan ayrıntıları bul' : 'Işığı sandukaya ulaştır';
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#ece4d4] text-white" style={{ touchAction: 'none' }} {...fpl.handlers}>
      <HudTheme theme={THEME}>
        <Canvas shadows={tier !== 'low' ? 'soft' : false} dpr={tier === 'high' ? [1, 2] : tier === 'medium' ? [1, 1.5] : [0.75, 1]} gl={{ antialias: tier === 'high', logarithmicDepthBuffer: false }}
          camera={{ fov: FOV, near: 0.1, far: 30000, position: [START.at[0], groundY(...START.at) + EYE, START.at[1]] }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.85; }}>
          {adaptive(G) && <PerformanceMonitor bounds={() => [28, 55]} flipflops={2} onDecline={() => setTier((t) => (t === 'high' ? 'medium' : 'low'))} />}
          <Suspense fallback={null}>
            <World tier={tier} />
            <Controller stick={stick} />
            <SkyEnvironment sky="#dde6ec" sun="#fff0d6" ground="#a8936a" sunDir={[SUN_DIR.x, SUN_DIR.y, SUN_DIR.z]} />
            <Polish tier={tier} />
            <GameVR opts={vrOpts(inspect, close)} />
          </Suspense>
        </Canvas>
        <TopRow onExit={onExit}
          objective={S.started ? <Objective icon={<Sunrise size={15} />} label={gorev} done={found} total={total} /> : undefined}
          right={<GameMenu onPause={(v) => { pause.on = v; if (v) keys.clear(); }} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} />} />
        {bos && <ToolPanel title={<span className="flex items-center gap-1.5"><CalendarDays size={14} /> Gün doğumu</span>}>
          <div className="w-[min(11rem,calc(46vw-20px))] space-y-2 text-[#1f1b17]">
            <div className="text-center text-sm font-bold">{dateLabel(S.day)}</div>
            <div className="grid grid-cols-4 gap-1 text-xs font-semibold">{[-10, -1, 1, 10].map((d) => <button key={d} onClick={() => gun(d)} className="rounded-lg bg-black/5 py-1.5 active:scale-95">{d > 0 ? `+${d}` : d}</button>)}</div>
            <button onClick={() => S.set({ panel: true })} className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-black/5 py-2 text-xs font-bold"><SlidersHorizontal size={14} /> Işık yolu</button>
            <button onClick={watch} className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-white" style={{ background: THEME.accent }}><Sunrise size={14} /> Gün doğumunu izle</button>
            <button onClick={() => git(!S.tepe)} className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-black/5 py-2 text-xs font-bold"><Mountain size={14} /> {S.tepe ? 'Türbeye dön' : 'Tepeye git'}</button>
          </div>
        </ToolPanel>}
        {S.panel && <IsikYolu onClose={() => S.set({ panel: false })} />}
        {bos && (<>
          <Joystick stick={stick} onTouch={() => audio.unlock()} color="bg-[#a8642a]" />
          <LookCrosshair locked={fpl.locked} />
          {S.near && <InteractPrompt icon={<Search size={18} />} label={`İncele: ${S.near.name}`} onClick={() => inspect(S.near!)} muted={S.seen.includes(S.near.id)} />}
          <Hint>Günü seç, ışık yolunu ayarla, gün doğumunu izle<span className="hidden [@media(pointer:fine)]:inline"> · G: izle · F: ışık yolu · T: tepe · [ ]: gün</span></Hint>
        </>)}
        {S.card && <InfoSheet kicker={S.card.kicker} title={S.card.name} text={S.card.text} source={S.card.source} onClose={close} onListen={() => { audio.hush(); audio.speak(`${S.card!.name}. ${S.card!.text}`); }} />}
        {!S.started && <StartSheet kicker="Siirt · Tillo · İsmail Fakirullah Türbesi" title="Işık Hadisesi"
          intro={<>Yılda iki sabah güneşin ilk ışığı uzak bir tepedeki taş duvarın penceresinden geçer, türbenin kulesine vurur ve bir sandukanın baş ucuna düşer. <b>Doğru günü bul</b>, <b>aynayı çevir</b>, <b>yeri değişen pencereyi düzelt</b>.</>}
          controls={CONTROLS} note="Arazi, tepe ve yollar gerçek veriden. Türbenin ölçüleri fotoğraflardan tahmindir; ayna açısı ve pencere yerleri temsilîdir. Uydu görüntüsü: Sentinel-2 cloudless, EOX (2016, CC BY 4.0). Harita verisi: © OpenStreetMap katkıcıları." cta="Türbeye yürü" ctaIcon={<Footprints size={18} />}
          onStart={() => { audio.unlock(); S.set({ started: true }); }} onExit={onExit} />}
        {S.started && done && !S.endShown && !S.card && <EndSheet kicker="Tillo" title="Gün ile gecenin eşitlendiği sabah"
          text="Bir bilginin hocası için kurduğu ışık düzeneği, yerini değiştiren bir onarımdan sonra 2011'de yeniden çalıştı; her yıl iki sabah, birkaç dakikalığına."
          stayLabel="Türbede kal" onStay={() => S.set({ endShown: true })} onExit={onExit} onRestart={restart} />}
      </HudTheme>
    </div>
  );
}
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick ya da <b>WASD</b> ile yürü (Shift: hızlı)</> },
  { icon: <MousePointer2 size={16} />, text: <>Ekranı ya da fareyle basılı tutup sürükle: bak</> },
  { icon: <CalendarDays size={16} />, text: <>Takvimden günü seç; <b>Gün doğumunu izle</b> (G)</> },
  { icon: <SlidersHorizontal size={16} />, text: <><b>Işık yolu</b> (F): ayna ve pencere · <b>Tepeye git</b> (T)</> },
  { icon: <Search size={16} />, text: <>Parıltılı ayrıntıya yaklaş: <b>E</b> ile incele</> },
];
/** Üstten görünüş: kuleden türbeye giden ışık, aynanın açısı ve pencerenin yeri */
function IsikYolu({ onClose }: { onClose: () => void }) {
  const { cevir, win } = useTil(), s = 15, X = (x: number) => 176 + x * s, Z = (z: number) => 62 + z * s, z = isikZ(cevir), y = OKT.x + OKT.a, r = sonuc(dayOf(3, 21), cevir, win), ic = r === 'tamam', son = ic ? [HEDEF[0], HEDEF[2]] : [y, z];
  const sek = Array.from({ length: 8 }, (_, k) => { const a = ((k + 0.5) * Math.PI) / 4, q = OKT.a / Math.cos(Math.PI / 8); return `${X(OKT.x + Math.cos(a) * q)},${Z(OKT.z + Math.sin(a) * q)}`; }).join(' ');
  return <Modal title="Işık yolu · üstten görünüş" onClose={onClose} wide>
    <svg viewBox="0 0 380 190" className="mb-3 w-full rounded-xl bg-[#f3ede2]">
      <polygon points={sek} fill="#efe5d2" stroke="#b98b55" strokeWidth={8} />
      {SAND.zs.map((c, i) => <rect key={i} x={X(SAND.bas)} y={Z(c) - 4} width={(SAND.ayak - SAND.bas) * s} height={8} rx={2} fill={i === SAND.fakir ? '#7a4a24' : '#c0a585'} />)}
      <circle cx={X(HEDEF[0])} cy={Z(HEDEF[2])} r={5} fill={ic ? '#f0a51f' : '#7a4a24'} />
      {PENCERE.map((p, i) => <rect key={i} x={X(y) - 5} y={Z(OKT.z + p.s) - (p.w * s) / 2} width={10} height={p.w * s} fill={i === win ? '#fff' : '#b98b55'} stroke="#6b4b27" strokeWidth={1.2} strokeDasharray={i === win ? '' : '2 2'} />)}
      <line x1={380} y1={Z(AYNA[2] + (X(0) + 20 - 0) * 0 + ((380 - X(AYNA[0])) / s) * 0.124)} x2={X(AYNA[0])} y2={Z(AYNA[2])} stroke="#f0a51f" strokeWidth={3} />
      <polyline points={`${X(AYNA[0])},${Z(AYNA[2])} ${X(y)},${Z(z)}${ic ? ` ${X(son[0])},${Z(son[1])}` : ''}`} fill="none" stroke="#f0a51f" strokeWidth={3} strokeLinejoin="round" />
      {!ic && <text x={X(y) + 9} y={Z(z) + 4} fontSize={12} fontWeight={700} fill="#b3261e">×</text>}
      <circle cx={X(AYNA[0])} cy={Z(AYNA[2])} r={9} fill="#d8b27a" stroke="#6b4b27" strokeWidth={1.5} />
      <g fontSize={10} fontWeight={600} fill="#4a433c"><text x={X(AYNA[0])} y={Z(AYNA[2]) + 22} textAnchor="middle">kule · ayna</text><text x={374} y={Z(AYNA[2]) - 8} textAnchor="end">tepeden ışık</text><text x={X(OKT.x)} y={182} textAnchor="middle">türbe</text></g>
    </svg>
    <label className="mb-1 block text-sm font-bold text-[#1f1b17]">Kuledeki ayna: {cevir}°</label>
    <input type="range" min={AYAR.min} max={AYAR.max} step={1} value={cevir} onChange={(e) => cevirAyar(+e.target.value)} className="mb-3 w-full" style={{ accentColor: THEME.accent }} aria-label="Ayna açısı" />
    <div className="mb-1 text-sm font-bold text-[#1f1b17]">Türbenin penceresi</div>
    <div className="grid grid-cols-2 gap-2">{[['1960\'lardaki yeri', ESKI], ['2011\'de açılan yer', YENI]].map(([t, i]) => <button key={i} onClick={() => pencere(i as number)} className={`rounded-xl py-2.5 text-sm font-bold ${i === win ? 'text-white' : 'bg-black/5 text-[#1f1b17]'}`} style={i === win ? { background: THEME.accent } : undefined}>{t}</button>)}</div>
    <p className="mt-2 text-xs text-[#4a433c]">Işığın içeri girip koyu renkli sandukanın baş ucuna varması gerekir. Açı ve pencere yerleri temsilîdir.</p>
  </Modal>;
}

/* ---------- 3B dünya ---------- */
/** Şafak göğü: ufukta sıcak, tepede lacivert; güneşin olduğu yanda parlak */
const SAFAK_GOK = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { g: { value: new THREE.Vector3(1, 0, 0) }, k: { value: 1 } }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; uniform vec3 g; uniform float k; void main(){ vec3 n = normalize(d); float y = max(n.y,0.); float s = pow(max(dot(normalize(vec3(n.x,0.,n.z)),g),0.),3.); vec3 u = mix(vec3(.62,.3,.16)*(.45+1.3*s), vec3(.2,.2,.32), smoothstep(0.,.28,y)); u = mix(u, vec3(.05,.08,.19), smoothstep(.2,.9,y)); gl_FragColor = vec4(u*(.45+.75*k),1.); }' });
const GECE = new THREE.Color('#2a3448'), SAFAK = new THREE.Color('#b07a56');
function World({ tier }: { tier: Tier }) {
  const m = useMats(), g = useRef<THREE.Group>(null), low = tier === 'low', win = useTil((s) => s.win), day = useTil((s) => s.day), cevir = useTil((s) => s.cevir), watching = useTil((s) => s.watching);
  const { scene, gl } = useThree(), sun = useRef<THREE.Group>(null), hemi = useRef<THREE.HemisphereLight>(null), gok = useRef<THREE.Group>(null), saf = useRef<THREE.Mesh>(null), dl = useRef<THREE.DirectionalLight>(null), fog = useRef<THREE.Fog>(null), bg = useMemo(() => new THREE.Color(), []);
  useEffect(() => { g.current?.traverse((o) => { const mesh = o as THREE.Mesh; if (!mesh.isMesh) return; let cast = true; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.userData.noCast) { cast = false; break; } mesh.castShadow = cast; mesh.receiveShadow = true; }); }, [tier, watching]);
  const yol = useMemo(() => { const z = isikZ(cevir), x = OKT.x + OKT.a, tam = sonuc(dayOf(3, 21), cevir, win) === 'tamam', p: V3 = [x, tam ? PENC_Y + 0.05 : PENC_Y, z], t = 0.02, k: V3 = [DUVAR_PEN[0] + (AYNA[0] - DUVAR_PEN[0]) * t, DUVAR_PEN[1] + (AYNA[1] - DUVAR_PEN[1]) * t, DUVAR_PEN[2] + (AYNA[2] - DUVAR_PEN[2]) * t]; return { k, p, tam }; }, [cevir, win]);
  // sahne 1: güneş duvarın arkasından, o günün sapması kadar yana kayarak yükselir
  const bak = useMemo(() => { const c = new THREE.Vector3(...KAMERA[0].p), d = new THREE.Vector3(...DUVAR_PEN).sub(c); return { c, az: Math.atan2(d.x, -d.z), el: Math.atan2(d.y, Math.hypot(d.x, d.z)) }; }, []);
  const kos = (t0: number, t1: number, w = 0.7) => () => { if (!useTil.getState().watching) return 0; const t = live.t; return Math.max(0, Math.min(1, (t - t0) / w)) * Math.max(0, Math.min(1, (t1 - t) / 0.4)); };
  useFrame(({ camera }, raw) => {
    const st = useTil.getState(), on = st.watching; if (on) { live.t += Math.min(raw, 0.25); if (live.t >= sure()) finishWatch(); }
    const k = on ? Math.min(1, live.t / A_S) : 1, r = Math.PI / 180, a = bak.az + sapma(day) * r, e = bak.el + (-9 + 10.2 * Math.min(1, k / 0.72)) * r;
    if (sun.current) { sun.current.visible = on && live.t < A_S; sun.current.position.set(bak.c.x + Math.sin(a) * Math.cos(e) * 6000, bak.c.y + Math.sin(e) * 6000, bak.c.z - Math.cos(a) * Math.cos(e) * 6000); sun.current.lookAt(camera.position); }
    const s = on ? sahne(live.t) : -1, dawn = s === 0 ? 0.25 + 0.75 * k : 1;
    scene.environmentIntensity = !on ? 0.35 : s === 2 ? 0.05 : 0.1 + 0.08 * dawn; gl.toneMappingExposure = on ? (s === 2 ? 0.62 : 0.75) : 0.85;
    if (hemi.current) hemi.current.intensity = on ? (s === 2 ? 0.08 : 0.25 + 0.25 * dawn) : 0.5;
    if (dl.current) { dl.current.intensity = s === 1 ? 1.5 : 0; dl.current.position.set(camera.position.x + 60, camera.position.y + 14, camera.position.z + 6); dl.current.target.position.copy(camera.position); dl.current.target.updateMatrixWorld(); }
    if (gok.current) { gok.current.visible = !on; gok.current.position.set(camera.position.x, 0, camera.position.z); }
    if (saf.current) { saf.current.visible = on; saf.current.position.copy(camera.position); SAFAK_GOK.uniforms.k.value = dawn; SAFAK_GOK.uniforms.g.value.set(Math.sin(a), 0, -Math.cos(a)); }
    scene.background = on ? bg.copy(GECE).lerp(SAFAK, 0.2 + 0.65 * dawn) : null; if (fog.current) { if (on) fog.current.color.copy(bg); else fog.current.color.set('#dfe0da'); }
  });
  return (
    <group ref={g}>
      <group ref={gok} userData={{ noCast: true }}><Sky sunPosition={[SUN_DIR.x * 1000, SUN_DIR.y * 1000, SUN_DIR.z * 1000]} turbidity={3.6} rayleigh={1.3} mieCoefficient={0.005} mieDirectionalG={0.85} /></group>
      <mesh ref={saf} visible={false} material={SAFAK_GOK} userData={{ noCast: true }} renderOrder={-5}><sphereGeometry args={[21000, 32, 20]} /></mesh>
      <fog ref={fog} attach="fog" args={['#dfe0da', 600, 19000]} />
      <hemisphereLight ref={hemi} args={['#e7eef2', '#8a7a58', 0.5]} />
      {!watching && <Sun tier={tier} dir={SUN_DIR} intensity={5.5} color="#fff0d6" />}
      <directionalLight ref={dl} color="#ffb473" intensity={0} />
      <group ref={sun} userData={{ noCast: true }} visible={false}><mesh><circleGeometry args={[62, 40]} /><meshBasicMaterial color={[4, 3, 1.7]} fog={false} toneMapped={false} /></mesh><mesh position={[0, 0, -10]}><circleGeometry args={[900, 48]} /><shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} vertexShader="varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }" fragmentShader="varying vec2 u; void main(){ float d=max(0.,1.-length(u)); gl_FragColor=vec4(vec3(1.,.62,.3)*pow(d,3.)*.9,1.); }" /></mesh></group>
      {!low && !watching && <Clouds />}
      <Arazi m={m} low={low} />
      <Yapilar m={m} low={low} win={win} cevir={cevir} />
      <Bitki m={m} low={low} />
      <Huzme a={yol.k} b={AYNA} r0={0.5} r1={0.14} guc={kos(A_S + 0.2, A_S + B_S)} hedef={0.3} />
      <Huzme a={AYNA} b={yol.p} r0={0.13} r1={0.24} guc={kos(A_S + 1.5, A_S + B_S)} hedef={0.34} />
      <Huzme a={yol.p} b={HEDEF} r0={0.24} r1={0.15} guc={() => yol.tam ? kos(A_S + B_S + 0.6, A_S + B_S + C_S, 1.6)() : 0} hedef={0.24} />
      <Isilti />
      <Markers />
    </group>
  );
}
/** Işık sandukaya vardığında baş ucunu aydınlatan sıcak ışık */
function Isilti() { const l = useRef<THREE.PointLight>(null); useFrame(() => { if (l.current) l.current.intensity = useTil.getState().watching && live.t > A_S + B_S ? 5 * Math.min(1, (live.t - A_S - B_S) / 2.4) : 0; }); return <pointLight ref={l} position={[HEDEF[0] + 0.45, HEDEF[1] + 0.35, HEDEF[2] - 0.1]} color="#ffc36b" intensity={0} distance={3.2} decay={1.8} />; }
function Markers() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.85, depthWrite: false }), []);
  useFrame(({ clock }) => { const st = useTil.getState(); SPOTS.forEach((s, i) => { const m = refs.current[i]; if (!m) return; m.visible = !st.seen.includes(s.id) && !st.watching; m.position.y = s.mark[1] + Math.sin(clock.elapsedTime * 2 + i) * 0.06; m.rotation.y = clock.elapsedTime * 1.2; }); });
  return <group userData={{ noCast: true }}>{SPOTS.map((s, i) => <mesh key={s.id} ref={(m) => { refs.current[i] = m; }} position={s.mark} material={mat}><octahedronGeometry args={[0.08, 0]} /></mesh>)}</group>;
}

/* ---------- hareket + kamera ---------- */
const VIEW = { yaw: 0, pitch: 0 };
function Controller({ stick }: { stick: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree(), nearId = useRef('');
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = useTil.getState(), active = S.started && !S.card && !S.panel && !S.watching && !pause.on;
    if (S.watching) { const { p, b } = KAMERA[sahne(live.t)], d = [b[0] - p[0], b[1] - p[1], b[2] - p[2]]; VIEW.yaw = Math.atan2(-d[0], -d[2]); VIEW.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); applyFp(camera, p[0], p[1], p[2], VIEW, 0); easeFov(camera, sahne(live.t) === 0 ? 46 : 58, dt); return; }
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const ky = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    let wx = active ? Math.max(-1, Math.min(1, stick.current.x + kx)) : 0, wy = active ? Math.max(-1, Math.min(1, stick.current.y + ky)) : 0;
    const len = Math.hypot(wx, wy); if (len > 1) { wx /= len; wy /= len; }
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN : WALK) * Math.min(1, len), y = live.view.yaw, f = -wy, s = wx;
    let dx = 0, dz = 0; if (len > 0.08) { const k = 1 / Math.max(1e-6, Math.hypot(f, s)); dx = (-Math.sin(y) * f + Math.cos(y) * s) * k * sp * dt; dz = (-Math.cos(y) * f - Math.sin(y) * s) * k * sp * dt; }
    const [nx, nz] = slide([live.x, live.z], dx, dz), moved = Math.hypot(nx - live.x, nz - live.z); live.x = nx; live.z = nz; live.speed = dt > 0 ? moved / dt : 0;
    live.bob += moved * 2.4;
    const near = S.started ? nearestSpot(live.x, live.z) : null; if ((near?.id ?? '') !== nearId.current) { nearId.current = near?.id ?? ''; S.set({ near }); }
    const sway = live.speed > 0.2 ? Math.sin(live.bob) * 0.03 : 0;
    if (live.fly) applyFp(camera, ...live.fly, live.view, 0); else applyFp(camera, live.x, groundY(live.x, live.z) + EYE, live.z, live.view, sway);
    easeFov(camera, FOV, dt);
  });
  return null;
}

/** VR: takvim, ayna, pencere ve tepe eylem düğmeleriyle */
function vrOpts(inspect: (s: Spot) => void, close: () => void) {
  const st = () => useTil.getState();
  return siteVR({ accent: THEME.accent, tag: 'Tillo', live, walkable, ground: groundY, spots: SPOTS, state: st, inspect, close, start: () => st().set({ started: true }),
    canMove: () => !st().watching && !st().panel,
    objective: () => st().watching ? 'Gün doğuyor…' : st().lit ? 'Türbeyi gez' : 'Işığı sandukaya ulaştır · ' + dateLabel(st().day),
    progress: () => [st().seen.length + (st().winFixed ? 1 : 0) + (st().lit ? 1 : 0), SPOTS.length + 2],
    modal: () => { const s = st(); if (!s.panel) return null; const r = sonuc(dayOf(3, 21), s.cevir, s.win);
      return { tag: 'Işık yolu', title: `Ayna ${s.cevir}°`, blocks: [{ k: 'p', t: r === 'tamam' ? 'Işık pencereden girip sandukanın baş ucuna varıyor.' : r === 'pencere' ? 'Işık bir pencere yerine düşüyor ama sandukaya ulaşmıyor.' : 'Işık türbenin duvarına çarpıyor.' }],
        buttons: [{ label: 'Ayna −1°', run: () => cevirAyar(s.cevir - 1) }, { label: 'Ayna +1°', run: () => cevirAyar(s.cevir + 1) }, { label: '1960\'lar penceresi', primary: s.win === ESKI, run: () => pencere(ESKI) }, { label: '2011 penceresi', primary: s.win === YENI, run: () => pencere(YENI) }, { label: 'Kapat', run: () => s.set({ panel: false }) }] }; },
    actions: () => { const s = st(); if (s.watching) return [];
      const out: { label: string; primary?: boolean; run: () => void }[] = [{ label: '−10 gün', run: () => gun(-10) }, { label: '−1', run: () => gun(-1) }, { label: '+1', run: () => gun(1) }, { label: '+10 gün', run: () => gun(10) }, { label: 'Işık yolu', run: () => s.set({ panel: true }) }, { label: s.tepe ? 'Türbeye dön' : 'Tepeye git', run: () => git(!s.tepe) }, { label: 'Gün doğumunu izle · ' + dateLabel(s.day), primary: true, run: watch }];
      if (s.near) { const n = s.near; out.unshift({ label: 'İncele: ' + n.name, primary: true, run: () => inspect(n) }); }
      return out; },
  });
}
