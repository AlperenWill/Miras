/**
 * Yer oyunu: "yürü, ayrıntıları bul" oyunlarının ortak yöneticisi. Yeri `yer` tanımı (yer.ts) ve public/yer/<id>/ dosyaları belirler.
 * Yürüme yüzeyi modelden çıkarılmış haritadır (nav.bin): merdiven, kat ve kapı geçişi kendiliğinden çalışır, kararma ya da ışınlanma yoktur.
 * Yaklaşınca yalnızca "İncele: … E" istemi çıkar; kart oyuncu E'ye basınca açılır. Kroki (M) bulunanları gösterir.
 */
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { create } from 'zustand';
import { Footprints, Map as MapIcon, MousePointer2, Search } from 'lucide-react';
import { Controls, EndSheet, GameMenu, Hint, HudTheme, IconButton, InfoSheet, InteractPrompt, Objective, StartSheet, TopRow } from '../hud/Hud';
import { useSettings, useTier, dprFor } from '../hud/settings';
import { Akici } from '../Akici';
import { RUN_SPEED, WALK_SPEED } from '../speed';
import { applyFp, easeFov, useFpLook } from '../fpLook';
import { LookCrosshair } from '../mouseLook';
import { Joystick } from '../Joystick';
import { WalkAudio } from '../walkKit';
import { Polish } from '../Polish';
import { GameVR } from '../xr/GameVR';
import { siteVR } from '../xr/siteVR';
import { Nav } from './nav';
import { KOK, YerDunya, type YerJson } from './YerSahne';
import type { Durak, Yer } from './tur';

const EYE = 1.62;
interface S { started: boolean; card: Durak | null; seen: string[]; near: Durak | null; map: boolean; endShown: boolean; set: (p: Partial<S>) => void }
const INITIAL = { started: false, card: null, seen: [] as string[], near: null, map: false, endShown: false };
const useYer = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
const live = { x: 0, y: 0, z: 0, /** yumuşatılmış göz altı kotu */ gy: 0, view: { yaw: 0, pitch: 0 }, speed: 0, bob: 0, fly: null as null | [number, number, number] };
const pause = { on: false };
const keys = new Set<string>();
/** Durak y verirse oyuncunun katı da tutmalı */
const yakinDurak = (D: Durak[]) => { let o: Durak | null = null, e = Infinity; for (const s of D) { const d = Math.hypot(live.x - s.at[0], live.z - s.at[1]); if (d < s.reach && d < e && (s.y === undefined || Math.abs(live.y - s.y) < 2.2)) { e = d; o = s; } } return o; };

interface Veri { J: YerJson; nav: Nav }
export default function YerGame({ yer, onExit }: { yer: Yer; onExit: () => void }) {
  const [veri, setVeri] = useState<Veri | null>(null), [hata, setHata] = useState(false);
  useEffect(() => {
    let iptal = false; const al = (f: string) => fetch(`${KOK}${yer.id}/${f}`).then((r) => { if (!r.ok) throw new Error(f); return r; });
    Promise.all([al('yer.json').then((r) => r.json() as Promise<YerJson>), al('nav.bin').then((r) => r.arrayBuffer())]).then(([J, b]) => { if (!iptal) { const nav = new Nav(new Uint8Array(b)); basla(yer, J); setVeri({ J, nav }); } }).catch(() => { if (!iptal) setHata(true); });
    return () => { iptal = true; };
  }, [yer]);
  if (hata) return <div className="fixed inset-0 grid place-items-center bg-[#eef0ee] p-6 text-center text-slate-700"><div><p className="mb-4">Yer yüklenemedi. Bağlantını denetleyip yeniden dene.</p><button className="rounded-full bg-slate-700 px-5 py-2 text-white" onClick={onExit}>Haritaya dön</button></div></div>;
  return veri ? <Oyun yer={yer} {...veri} onExit={onExit} /> : <div className="fixed inset-0 grid place-items-center text-slate-700" style={{ background: yer.arka }} role="status">Yükleniyor…</div>;
}
function basla(yer: Yer, J: YerJson) { Object.assign(live, { x: J.bas[0], y: J.bas[1], z: J.bas[2], gy: J.bas[1], speed: 0, fly: null }); live.view.yaw = yer.bas.yaw; live.view.pitch = yer.bas.pitch ?? 0; }

function Oyun({ yer, J, nav, onExit }: { yer: Yer; onExit: () => void } & Veri) {
  const SPOTS = yer.duraklar, audio = useMemo(() => new WalkAudio(yer.ses ?? { freq: 600, gain: 0.05 }, 'any'), [yer]);
  const [tier, indir] = useTier();
  const S = useYer(), G = useSettings(), [acik, setAcik] = useState(false), acildi = useCallback(() => setAcik(true), []), yuk = useYukleme(!acik);
  const stick = useRef({ x: 0, y: 0 });
  useEffect(() => { audio.setMuted(G.muted); }, [audio, G.muted]);
  useEffect(() => () => { audio.dispose(); useYer.setState(INITIAL); keys.clear(); }, [audio]);

  const inspect = useCallback((s: Durak) => {
    const st = useYer.getState(); st.set({ card: s, seen: st.seen.includes(s.id) ? st.seen : [...st.seen, s.id] }); audio.tone(true); audio.speak(`${s.name}. ${s.text}`);
  }, [audio]);
  const close = useCallback(() => { useYer.getState().set({ card: null }); audio.hush(); }, [audio]);
  const restart = useCallback(() => { audio.hush(); useYer.setState({ ...INITIAL, started: true }); basla(yer, J); }, [audio, yer, J]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      const s = useYer.getState(); if (!s.started || pause.on) return;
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
    (window as unknown as { __yer: unknown }).__yer = {
      go: (x: number, z: number, y = live.y) => { const p = nav.yakin(x, z, y, 5, 80); if (p) { live.x = p[0]; live.z = p[1]; live.y = live.gy = p[2]; } live.fly = null; useYer.getState().set({ started: true, card: null }); },
      look: (yaw: number, pitch = 0) => { live.view.yaw = yaw; live.view.pitch = pitch; },
      spot: (id: string) => { const s = SPOTS.find((q) => q.id === id); const p = s && nav.yakin(s.at[0], s.at[1], s.y ?? live.y, 3, s.y === undefined ? 80 : 2); if (p) { live.x = p[0]; live.z = p[1]; live.y = live.gy = p[2]; useYer.getState().set({ started: true, card: null }); } },
      map: (v: boolean) => useYer.getState().set({ map: v }),
      fly: (x: number, y: number, z: number) => { live.fly = [x, y, z]; },
      land: () => { live.fly = null; },
      seeAll: () => useYer.getState().set({ seen: SPOTS.map((s) => s.id) }),
      SPOTS, live, nav,
    };
  }, [nav, SPOTS]);

  const fpl = useFpLook(live.view, () => { const a = useYer.getState(); return a.started && !a.card && !pause.on; }, () => audio.unlock());
  const vr = useMemo(() => vrOpts(yer, nav, inspect, close), [yer, nav, inspect, close]);
  const done = S.seen.length >= SPOTS.length;
  return (
    <div className="fixed inset-0 select-none overflow-hidden text-white" style={{ touchAction: 'none', background: yer.arka }} {...fpl.handlers}>
      <HudTheme theme={{ accent: yer.accent }}>
        <Canvas dpr={dprFor(tier)} gl={{ antialias: tier === 'high' }}
          camera={{ fov: 66, near: 0.08, far: 4200, position: [J.bas[0], J.bas[1] + EYE, J.bas[2]] }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = yer.hava?.pozlama ?? 1.15; }}>
          <Akici tier={tier} indir={indir} />
          <Suspense fallback={null}>
            <YerDunya yer={yer} J={J} nav={nav} tier={tier} canli={live} acildi={acildi} />
            <Markers D={SPOTS} />
            <Controller stick={stick} nav={nav} D={SPOTS} />
            <Polish tier={tier} />
            <GameVR opts={vr} />
          </Suspense>
        </Canvas>
        <TopRow onExit={onExit}
          objective={S.started ? <Objective icon={<Search size={15} />} label={done ? 'Hepsini buldun' : yer.gorev} done={S.seen.length} total={SPOTS.length} /> : undefined}
          right={<>{S.started && <IconButton label="Krokiyi aç/kapat (M)" active={S.map} onClick={() => S.set({ map: !S.map })}><MapIcon size={18} /></IconButton>}<GameMenu onPause={(v) => { pause.on = v; if (v) keys.clear(); }} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} /></>} />
        {S.started && S.map && <Kroki yer={yer} J={J} seen={S.seen} />}
        {S.started && (<>
          <Joystick stick={stick} onTouch={() => audio.unlock()} color="bg-[#4a5a68]" />
          <LookCrosshair locked={fpl.locked} />
          {!S.card && S.near && <InteractPrompt icon={<Search size={18} />} label={`İncele: ${S.near.name}`} onClick={() => inspect(S.near!)} muted={S.seen.includes(S.near.id)} />}
          {!S.card && <Hint><span className="[@media(pointer:fine)]:hidden">Joystick ile yürü, sürükleyerek bak · parıltılı ayrıntıya yaklaş</span><span className="hidden [@media(pointer:fine)]:inline">WASD ile yürü · parıltılı ayrıntıya yaklaş, E ile incele · fareyle sürükle: bak · M: kroki</span></Hint>}
        </>)}
        {S.card && <InfoSheet kicker={`${S.card.kicker} · ${S.seen.length}/${SPOTS.length}`} title={S.card.name} text={S.card.etkinlik ? <><p>{S.card.text}</p><S.card.etkinlik /></> : S.card.text} source={S.card.source} photo={yer.foto[S.card.id]} uzun={!!S.card.etkinlik} onClose={close} onListen={() => { audio.hush(); audio.speak(`${S.card!.name}. ${S.card!.text}`); }} />}
        {!S.started && <StartSheet kicker={yer.giris.kicker} title={yer.giris.title} intro={yer.giris.intro} controls={CONTROLS} note={yer.giris.note} cta={acik ? yer.giris.cta : 'Yükleniyor…'} loading={acik ? undefined : yuk} ctaIcon={<Footprints size={18} />}
          onStart={() => { audio.unlock(); S.set({ started: true }); }} onExit={onExit} />}
        {S.started && done && !S.endShown && !S.card && <EndSheet kicker={yer.ad} title={yer.son.title} text={yer.son.text} stayLabel={yer.son.kal} onStay={() => S.set({ endShown: true })} onExit={onExit} onRestart={restart} />}
      </HudTheme>
    </div>
  );
}
/** İnen dosya sayısından yükleme oranı (0–1); geri gitmez */
function useYukleme(acik: boolean) {
  const [v, setV] = useState(0.05);
  useEffect(() => { if (!acik) return; const M = THREE.DefaultLoadingManager, eski = M.onProgress; M.onProgress = (u, n, t) => { eski?.(u, n, t); setV((o) => Math.max(o, Math.min(0.95, n / Math.max(t, 24)))); }; return () => { M.onProgress = eski; }; }, [acik]);
  return v;
}
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <>Joystick<span className="hidden [@media(pointer:fine)]:inline"> ya da <b>WASD</b></span> ile yürü<span className="hidden [@media(pointer:fine)]:inline"> (A/D yana adım, Shift: hızlı)</span></> },
  { icon: <MousePointer2 size={16} />, text: <>Ekranı<span className="hidden [@media(pointer:fine)]:inline"> ya da fareyle</span> basılı tutup sürükle: bak</> },
  { icon: <Search size={16} />, text: <>Parıltılı ayrıntıya yaklaş, çıkan düğmeyle incele<span className="hidden [@media(pointer:fine)]:inline"> (<b>E</b>) · <b>M</b>: kroki</span></> },
];

/** Bulunmamış ayrıntıların üstünde hafif parıltı (yakınken belirginleşir) */
function Markers({ D }: { D: Durak[] }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.85, depthWrite: false }), []);
  useFrame(({ clock }) => { const seen = useYer.getState().seen;
    D.forEach((s, i) => { const m = refs.current[i]; if (!m) return; m.visible = !seen.includes(s.id); const d = Math.hypot(live.x - s.at[0], live.z - s.at[1]);
      m.position.y = s.mark[1] + Math.sin(clock.elapsedTime * 2 + i) * 0.08; m.rotation.y = clock.elapsedTime * 1.2; m.scale.setScalar(d < 25 ? 1 : 0.6); }); });
  return <group>{D.map((s, i) => <mesh key={s.id} ref={(m) => { refs.current[i] = m; }} position={s.mark} material={mat}><octahedronGeometry args={[0.1, 0]} /></mesh>)}</group>;
}

/* ---------- hareket + kamera ---------- */
function Controller({ stick, nav, D }: { stick: React.MutableRefObject<{ x: number; y: number }>; nav: Nav; D: Durak[] }) {
  const { camera } = useThree(), nearId = useRef('');
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = useYer.getState(), active = S.started && !S.card && !pause.on;
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const ky = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    let wx = active ? Math.max(-1, Math.min(1, stick.current.x + kx)) : 0, wy = active ? Math.max(-1, Math.min(1, stick.current.y + ky)) : 0;
    const len = Math.hypot(wx, wy); if (len > 1) { wx /= len; wy /= len; }
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN_SPEED : WALK_SPEED) * Math.min(1, len), y = live.view.yaw, f = -wy, s = wx;
    let dx = 0, dz = 0; if (len > 0.08) { const k = 1 / Math.max(1e-6, Math.hypot(f, s)); dx = (-Math.sin(y) * f + Math.cos(y) * s) * k * sp * dt; dz = (-Math.cos(y) * f - Math.sin(y) * s) * k * sp * dt; }
    const [nx, nz, ny] = nav.slide(live.x, live.z, live.y, dx, dz), moved = Math.hypot(nx - live.x, nz - live.z); live.x = nx; live.z = nz; live.y = ny; live.speed = dt > 0 ? moved / dt : 0;
    live.bob += moved * 2.4;
    const near = S.started ? yakinDurak(D) : null; if ((near?.id ?? '') !== nearId.current) { nearId.current = near?.id ?? ''; S.set({ near }); }
    const hz = nav.zemin(live.x, live.z, live.y) ?? live.y; live.gy += (hz - live.gy) * (Math.abs(hz - live.gy) > 1.2 ? 1 : 1 - Math.exp(-14 * dt)); const gy = live.gy, sway = live.speed > 0.2 ? Math.sin(live.bob) * 0.035 : 0;
    if (live.fly) applyFp(camera, live.fly[0], live.fly[1], live.fly[2], live.view, 0); else applyFp(camera, live.x, gy + EYE, live.z, live.view, sway);
    easeFov(camera, 66, dt);
  });
  return null;
}

/* ---------- kroki ---------- */
/** Üstten görünüş (kroki.webp). Büyük yerlerde oyuncunun çevresini gösterir */
function Kroki({ yer, J, seen }: { yer: Yer; J: YerJson; seen: string[] }) {
  const [, force] = useState(0);
  useEffect(() => { const id = setInterval(() => force((x) => x + 1), 200); return () => clearInterval(id); }, []);
  const [x0, x1, z0, z1] = J.kroki, W = x1 - x0, H = z1 - z0, w = Math.min(W, 130), h = Math.min(H, w * 1.25), k = w / 100, sar = (v: number, a: number, b: number) => (b < a ? (a + b) / 2 : Math.max(a, Math.min(b, v))), vx = sar(live.x - w / 2, x0, x1 - w), vz = sar(live.z - h / 2, z0, z1 - h);
  return (
    <div className="pointer-events-none absolute right-3 top-[68px] z-30 w-44 rounded-xl bg-[#f7f5f1]/90 p-1.5 text-[#1f1b17] ring-1 ring-black/5 backdrop-blur-md sm:top-[72px] sm:w-60" aria-label={`${yer.ad} krokisi`}>
      <svg viewBox={`${vx} ${vz} ${w} ${h}`} className="w-full rounded-lg">
        <image href={`${KOK}${yer.id}/kroki.webp`} x={x0} y={z0} width={W} height={H} preserveAspectRatio="none" />
        {yer.duraklar.map((s) => <circle key={s.id} cx={s.at[0]} cy={s.at[1]} r={k * 3} fill={seen.includes(s.id) ? yer.accent : '#fff'} stroke={yer.accent} strokeWidth={k * 1.1} />)}
        <g transform={`translate(${live.x} ${live.z}) rotate(${(-live.view.yaw * 180) / Math.PI}) scale(${k * 0.75})`}><path d="M0,-7 L5,5 L0,2.5 L-5,5 Z" fill="#1f1b17" stroke="#fff" strokeWidth={1} /></g>
      </svg>
      <p className="px-1 pb-0.5 text-[11px] font-semibold text-[#4a433c]">Kroki · {seen.length}/{yer.duraklar.length} bulundu</p>
    </div>
  );
}

/** VR (ortak siteVR): yürüyüş, parıltılı ayrıntılar başlıktaki panelde */
function vrOpts(yer: Yer, nav: Nav, inspect: (s: Durak) => void, close: () => void) {
  const st = () => useYer.getState();
  return { insan: false, ...siteVR({ accent: yer.accent, tag: yer.ad, live, walkable: (x, z) => nav.at(x, z, live.y) !== null, ground: (x, z) => { const h = nav.zemin(x, z, live.y); if (h !== null) live.y = h; return h ?? live.y; }, spots: yer.duraklar, state: st, inspect, close, start: () => st().set({ started: true }),
    progress: () => [st().seen.length, yer.duraklar.length],
  }) };
}
