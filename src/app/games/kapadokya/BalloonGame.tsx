/**
 * Kapadokya — "Gün Doğumunda Balon". Ana yönetici.
 *
 * Gün doğarken sıcak hava balonuyla Göreme vadilerinin üstünde uç. Dümen yok: brülörle yüksel, kapakla alçal; her yükseklikte
 * rüzgâr başka yöne eser (flight.ts). Beş noktayı (Göreme, Çavuşin, Paşabağı, Güvercinlik Vadisi, Uçhisar) ziyaret et.
 * KAMERA: birinci şahıs, sepetin içinde göz hizası; bakış serbest (tıkla + fare / sürükle), aşağı bakınca vadi görünür.
 * Bir noktanın üstündeyken "İncele" çıkar; bilgi kartı yalnızca oyuncu E'ye ya da düğmeye basınca açılır.
 * GÖRSEL: prosedürel tüf arazisi, instanced peribacaları (şapkalı), Uçhisar kayası ve oyukları, sürüklenen başka balonlar, gün doğumu göğü.
 * Öteki oyunlarla tutarlılık: ?q=, ?debug (__balon), pil tasarrufu, tr-TR sesli okuma, WebGL yoksa Vikipedi fotoğraflı yedek.
 */
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PHOTOS } from './photos';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { GameVR, useXr, type GameVROpts } from '../shared/xr/GameVR';
import { PerformanceMonitor } from '@react-three/drei';
import { create } from 'zustand';
import { ArrowDown, ArrowLeft, ArrowUp, Flame, MapPin, Move, Search, Wind } from 'lucide-react';
import { applyFp, useFpLook } from '../shared/fpLook';
import { LookCrosshair } from '../shared/mouseLook';
import { ActionDock, Controls, EndSheet, Hint, Hud, InfoSheet, Objective, RoundAction, GameMenu, StartSheet, ToolPanel, TopBar } from '../shared/hud/Hud';
import { LANDING, LAYERS, SPOTS, START, TOWN, UCHISAR, heightAt, landed, layerAt, nearSpot, step, wind, type Balloon, type Spot } from './flight';
import { speakTr } from '../shared/voice';
import { Polish, SkyEnvironment } from '../shared/Polish';
import { adaptive, initialTier, useSettings } from '../shared/hud/settings';

type Tier = 'low' | 'medium' | 'high';
const supportsWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

/* ---------- ses: brülör kükremesi + rüzgâr ---------- */
class BalloonAudio {
  private ctx: AudioContext | null = null; private master: GainNode | null = null; private burner: GainNode | null = null; muted = false;
  unlock() {
    if (this.ctx) { void this.ctx.resume(); return; } const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!AC) return;
    const ctx = (this.ctx = new AC()); this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.9 * this.vol; this.master.connect(ctx.destination);
    const n = ctx.sampleRate * 2, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const mk = (type: BiquadFilterType, f: number, g: number) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const gn = ctx.createGain(); gn.gain.value = g; s.connect(fl).connect(gn).connect(this.master!); s.start(0, Math.random()); return gn; };
    mk('lowpass', 300, 0.06); this.burner = mk('bandpass', 180, 0);
  }
  setBurner(on: boolean) { if (this.ctx && this.burner) this.burner.gain.setTargetAtTime(on && !this.muted ? 0.9 : 0, this.ctx.currentTime, 0.08); }
  private vol = 0.8;
  setVolume(v: number) { this.vol = v; this.setMuted(this.muted); }
  setMuted(m: boolean) { this.muted = m; if (m && 'speechSynthesis' in window) speechSynthesis.cancel(); if (this.ctx && this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.9 * this.vol, this.ctx.currentTime, 0.2); }
  speak(t: string) { if (!this.muted) speakTr(t); }
  hush() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  dispose() { this.hush(); void this.ctx?.close(); this.ctx = null; this.master = null; this.burner = null; }
}
const audio = new BalloonAudio();

/* ---------- durum ---------- */
interface S { started: boolean; paused: boolean; seen: string[]; card: Spot | null; near: Spot | null; agl: number; layer: number; endShown: boolean; landed: boolean; set: (p: Partial<S>) => void }
const INITIAL = { started: false, paused: false, seen: [] as string[], card: null, near: null, agl: 0, layer: 0, endShown: false, landed: false };
const useDb = create<S>((set) => ({ ...INITIAL, set: (p) => set(p) }));
const live = { b: { ...START } as Balloon, input: 0, t: 0, view: { yaw: 0, pitch: -0.15 }, burn: false, vrIn: 0 };

export default function BalloonGame({ onExit }: { onExit: () => void }) {
  if (!supportsWebGL) return <Fallback onExit={onExit} />;
  return <Game onExit={onExit} />;
}
function Game({ onExit }: { onExit: () => void }) {
  const G = useSettings(), [tier, setTier] = useState<Tier>(() => initialTier()), S = useDb();
  useEffect(() => { setTier(initialTier(G)); }, [G.quality, G.battery]);   // ayarlardan kalite değişince sahne yeniden kurulur
  const keys = useRef(new Set<string>()), hold = useRef(0);
  useEffect(() => { audio.setMuted(G.muted); audio.setVolume(G.volume); if (!G.tts) audio.hush(); }, [G.muted, G.volume, G.tts]);
  useEffect(() => () => { audio.dispose(); useDb.setState(INITIAL); Object.assign(live, { b: { ...START }, input: 0, t: 0 }); Object.assign(live.view, { yaw: 0, pitch: -0.15 }); }, []);
  const close = useCallback(() => { useDb.getState().set({ card: null }); audio.hush(); }, []);
  const open = useCallback((sp: Spot) => { const s = useDb.getState(); s.set({ card: sp, seen: s.seen.includes(sp.id) ? s.seen : [...s.seen, sp.id] }); if (useSettings.getState().tts) audio.speak(`${sp.name}. ${sp.text}`); }, []);
  useEffect(() => {
    const down = (e: KeyboardEvent) => { keys.current.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); const s = useDb.getState(); if (e.repeat || !s.started) return; if ((e.code === 'Escape' || e.code === 'KeyE') && s.card) close(); else if (e.code === 'KeyE' && s.near) open(s.near); };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    addEventListener('keydown', down); addEventListener('keyup', up);
    let raf = 0; const loop = () => { const k = keys.current, kb = (k.has('KeyW') || k.has('ArrowUp') || k.has('Space') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0); live.input = hold.current || kb || live.vrIn; raf = requestAnimationFrame(loop); };   // kamera klavyeyle çevrilmez: sürükle ya da tekerlekle raf = requestAnimationFrame(loop);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); cancelAnimationFrame(raf); };
  }, [close, open]);
  useEffect(() => { if (location.search.includes('debug')) (window as unknown as { __balon: unknown }).__balon = { tp: (x: number, z: number, agl = 60) => { live.b = { x, z, y: heightAt(x, z) + agl, vy: 0 }; useDb.getState().set({ started: true }); }, cam: (y: number, p = -0.15) => { live.view.yaw = y; live.view.pitch = p; }, state: () => ({ ...useDb.getState(), b: { ...live.b } }), SPOTS }; }, []);
  const fpl = useFpLook(live.view, () => { const a = useDb.getState(); return a.started && !a.card && !a.paused; }, () => audio.unlock());
  const btn = (v: number) => ({ onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); audio.unlock(); hold.current = v; }, onPointerUp: () => { hold.current = 0; }, onPointerLeave: () => { hold.current = 0; }, onPointerCancel: () => { hold.current = 0; } });
  const start = () => { audio.unlock(); S.set({ started: true }); };
  const restart = () => { audio.hush(); Object.assign(live, { b: { ...START }, input: 0, t: 0 }); Object.assign(live.view, { yaw: 0, pitch: -0.15 }); useDb.setState({ ...INITIAL, started: true }); };
  const next = SPOTS.find((x) => !S.seen.includes(x.id));
  const L = LAYERS[Math.max(0, S.layer)];

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#f3c9a0]" style={{ touchAction: 'none' }} {...fpl.handlers}>
      <Canvas shadows={tier !== 'low' ? 'soft' : false} dpr={tier === 'high' ? [1, 2] : tier === 'medium' ? [1, 1.5] : [0.75, 1]} gl={{ antialias: tier === 'high' }} camera={{ fov: 55, near: 0.5, far: 2500, position: [60, 80, 220] }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95; }}>
        {adaptive(G) && <PerformanceMonitor bounds={() => [28, 55]} flipflops={2} onDecline={() => setTier((t) => (t === 'high' ? 'medium' : 'low'))} />}
        <Suspense fallback={null}><World tier={tier} /><SkyEnvironment sky={'#f3c9a0'} sun={'#ffc98a'} ground={'#d9b896'} sunDir={[0.8, 0.1, -0.6]} /><Polish tier={tier} /><GameVR opts={vrOpts(open, close)} /></Suspense>
      </Canvas>
      <Hud theme={THEME}>
        <TopBar onExit={onExit}
          objective={S.started ? <Objective icon={<MapPin size={15} />} label={next ? `Sıradaki: ${next.name}` : S.landed ? 'Balon indi' : 'İniş tarlasına in (bayrak)'} done={S.seen.length} total={SPOTS.length} /> : undefined}
          right={<GameMenu onPause={(v) => S.set({ paused: v })} help={<Controls items={CONTROLS} />} onRestart={restart} onExit={onExit} />} />
        {S.started && <>
          {/* rüzgâr katmanları: hangi yükseklikte rüzgâr nereye eser (oklar kameraya göre) */}
          <ToolPanel title={<><Wind size={14} className="mr-1" style={{ color: THEME.accent }} />{Math.round(S.agl)} m · {L.name}</>}>
            <div className="grid gap-0.5 text-xs">{[...LAYERS].map((l, i) => ({ l, i })).reverse().map(({ l, i }) => <WindRow key={l.name} name={l.name} dir={l.dir} on={i === S.layer} range={i === 0 ? `0–${l.top}` : i === LAYERS.length - 1 ? `${LAYERS[i - 1].top}+` : `${LAYERS[i - 1].top}–${l.top}`} />)}</div>
          </ToolPanel>
          <LookCrosshair locked={fpl.locked} />
          {!S.card && S.near && <button onPointerDown={(e) => e.stopPropagation()} onClick={() => open(S.near!)} className="absolute bottom-[164px] left-1/2 z-40 flex h-12 max-w-[70vw] -translate-x-1/2 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white shadow-xl" style={{ background: THEME.accent }}><Search size={18} className="shrink-0" /><span className="truncate">İncele: {S.near.name}</span><span className="hidden opacity-70 [@media(pointer:fine)]:inline">· E</span></button>}
          {!S.card && <ActionDock>
            <RoundAction label="Brülör: yüksel" primary size={68} {...btn(1)}><Flame size={28} /></RoundAction>
            <RoundAction label="Kapak: alçal" size={54} {...btn(-1)}><ArrowDown size={22} /></RoundAction>
          </ActionDock>}
          {!S.card && <Hint>Alevi basılı tut: yüksel · ok: alçal · sürükle: etrafa bak<span className="hidden [@media(pointer:fine)]:inline"> · W/Boşluk · S · fareyle sürükle: bak · E: incele</span></Hint>}
        </>}
        {S.card && <InfoSheet kicker={`Kapadokya · ${S.seen.indexOf(S.card.id) + 1}/${SPOTS.length}`} title={S.card.name} text={S.card.text} source={S.card.source} photo={PHOTOS[S.card.id]} onClose={close} onListen={() => audio.speak(`${S.card!.name}. ${S.card!.text}`)} />}
        {!S.started && <StartSheet kicker="Nevşehir · Göreme · UNESCO Dünya Mirası" title="Gün Doğumunda Balon"
          intro={<>Balonun dümeni yok: brülörle yüksel, kapakla alçal. Her yükseklikte rüzgâr başka yöne eser. Doğru katmanı yakala, her noktanın üstünden geç, sonunda bayraklı tarlaya in.</>}
          controls={CONTROLS} note="Arazi stilizedir, mesafeler kısaltılmıştır. Rüzgâr katmanları oyun için basitleştirilmiştir." cta="Havalan" ctaIcon={<Flame size={18} />} onStart={start} onExit={onExit} />}
        {S.started && S.landed && !S.endShown && !S.card && <EndSheet kicker={`${SPOTS.length} nokta · güvenli iniş`} title="Rüzgârı okumayı öğrendin" text="Dümensiz bir balonla vadileri gezip tarlaya indin. Gerçek pilotlar da yönü yüksekliği değiştirerek seçer; inişten sonra yer ekibi balonu römorka yükler." onStay={() => S.set({ endShown: true })} stayLabel="Uçmaya devam" onExit={onExit} onRestart={restart} badge={<Flame size={24} />} />}
      </Hud>
    </div>
  );
}
/** Katman satırı: rüzgâr yönü oku kameranın bakışına göre döndürülür */
function WindRow({ name, dir, on, range }: { name: string; dir: [number, number]; on: boolean; range: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => { let raf = 0; const f = () => { if (ref.current) { const a = Math.atan2(dir[0], -dir[1]) + live.view.yaw; ref.current.style.transform = `rotate(${a}rad)`; } raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [dir]);
  return <div className={`flex items-center gap-2 rounded-lg px-1.5 py-1 font-semibold ${on ? '' : 'text-[#857b70]'}`} style={on ? { background: THEME.accent, color: '#fff' } : undefined}><span ref={ref} className="inline-block"><ArrowUp size={14} /></span><span className="w-12">{name}</span><span className="opacity-75">{range} m</span></div>;
}

/* ---------- 3B dünya ---------- */
/** Tüf detay dokusu: ince katman çizgileri + gözenek gürültüsü (renk çarpanı ve kabartma olarak kullanılır) */
const _rock: Record<string, THREE.CanvasTexture> = {};
function rockTex(bands = true) {
  const key = bands ? 'b' : 'n'; if (_rock[key]) return _rock[key]; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, img = g.createImageData(N, N), r = rng(9);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const band = !bands ? 0.5 : 0.5 + 0.5 * Math.sin((y + Math.sin(x * 0.049) * 9) * 0.0982 * 4), v = 210 + band * 18 + (r() - 0.5) * 46; const i = (y * N + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.max(0, Math.min(255, v)); img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return (_rock[key] = t);
}
function World({ tier }: { tier: Tier }) {
  return (
    <group>
      <Sunrise shadows={tier !== 'low'} hi={tier === 'high'} />
      <Terrain tier={tier} />
      <Chimneys n={tier === 'low' ? 160 : tier === 'medium' ? 300 : 420} />
      <ConeRocks n={tier === 'low' ? 160 : tier === 'medium' ? 320 : 520} />
      <Bushes n={tier === 'low' ? 600 : tier === 'medium' ? 1800 : 3200} />
      <Uchisar />
      <Town n={tier === 'low' ? 90 : 190} />
      <Mountains />
      <Landing />
      <OtherBalloons n={tier === 'low' ? 18 : tier === 'medium' ? 36 : 54} />
      <PlayerBalloon />
      <Controller />
    </group>
  );
}
function Terrain({ tier }: { tier: Tier }) {
  const geo = useMemo(() => {
    const N = tier === 'high' ? 320 : tier === 'medium' ? 220 : 120, g = new THREE.PlaneGeometry(1600, 1600, N, N); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), c = new THREE.Color(), tuff = new THREE.Color('#ebe1d0'), rose = new THREE.Color('#d9a38c'), vine = new THREE.Color('#7f9150'), white = new THREE.Color('#f6f1e8'), street = new THREE.Color('#9d9286'), r = rng(3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = heightAt(x, z); p.setY(i, y);
      c.copy(tuff).lerp(rose, Math.max(0, Math.sin(x * 0.01 + z * 0.006)) * 0.45);
      c.lerp(rose, Math.exp(-(((x - 150) ** 2 + (z - 60) ** 2) / 5000)) * 0.8);   // Kızılçukur: pembe/kızıl kayalar
      c.lerp(white, Math.max(0, Math.sin(x * 0.35 + Math.sin(z * 0.08) * 3)) * Math.max(0, Math.min(1, (20 - y) / 10)) * 0.7);   // vadi tabanında beyaz, dalgalı tüf sırtları
      const tw = Math.hypot(x - TOWN.x, z - TOWN.z); if (tw < TOWN.r + 5) c.lerp(street, 0.75 * Math.min(1, (TOWN.r + 5 - tw) / 12));   // kasaba: gri taş sokak zemini
      else { const f = Math.max(0, Math.min(1, (30 - y) / 4)), n = noiseLike(x * 0.35, z * 0.35), m = noiseLike(x * 0.12 + 7, z * 0.12); c.lerp(vine, f * Math.max(0, Math.min(1, (n - 0.45) * 4)) * 0.85); if (f > 0.5 && m > 0.68) c.lerp(new THREE.Color('#a9835a'), 0.55); }   // vadi tabanı: bağ, bahçe, sürülmüş tarla   // vadi tabanı: bağ, bahçe, tarla
      c.multiplyScalar(0.92 + r() * 0.1); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }, [tier]);
  const tex = useMemo(() => { const t = rockTex(false).clone(); t.repeat.set(36, 36); t.needsUpdate = true; return t; }, []);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors map={tex} bumpMap={tex} bumpScale={0.35} roughness={0.92} /></mesh>;
}
/** Peribacaları: koni gövde + koyu bazalt şapka; noktaların çevresinde (özellikle Paşabağı ve Göreme) yoğun */
function Chimneys({ n }: { n: number }) {
  const a = useRef<THREE.InstancedMesh>(null), b = useRef<THREE.InstancedMesh>(null);
  // peribacası profili (birim yükseklik): geniş etek → bel → hafif şişkinlik → ince boyun; yüzey gürültüyle aşınmış, tüf katmanları renk bandı
  const geo = useMemo(() => {
    const prof: [number, number][] = [[3.8, 0], [3.3, 0.04], [2.8, 0.1], [2.2, 0.2], [1.8, 0.3], [1.55, 0.4], [1.38, 0.5], [1.42, 0.58], [1.45, 0.65], [1.3, 0.74], [1.1, 0.82], [0.92, 0.9], [0.8, 0.95], [0.6, 0.985], [0.05, 1]];
    const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 28) as THREE.BufferGeometry, q = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(q.count * 3);
    const bands = ['#efdcbc', '#e7c9a6', '#f3e5cb', '#dcb898', '#ecd6b2'].map((c) => new THREE.Color(c)), c = new THREE.Color();
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x), k = 1 + 0.09 * Math.sin(a * 5 + y * 9) + 0.05 * Math.sin(a * 11 - y * 17); q.setX(i, x * k); q.setZ(i, z * k);
      c.copy(bands[Math.floor(y * 9) % bands.length]).multiplyScalar(0.94 + 0.08 * Math.sin(a * 3 + y * 40)); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }, []);
  const cap = useMemo(() => { const g = new THREE.SphereGeometry(1.25, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.55); g.scale(1.25, 0.75, 1.15); g.translate(0, 0.1, 0); return g; }, []);
  useEffect(() => { const r = rng(11), o = new THREE.Object3D(), centers = SPOTS.filter((s) => ['pasabag', 'askvadisi', 'cavusin', 'goreme'].includes(s.id)).map((s) => s.at) as [number, number][]; let k = 0;
    for (let i = 0; i < n * 3 && k < n; i++) { const c = centers[Math.floor(r() * centers.length)], ang = r() * 6.28, d = 4 + Math.pow(r(), 1.4) * 70, x = c[0] + Math.cos(ang) * d, z = c[1] + Math.sin(ang) * d;
      if (Math.hypot(x - UCHISAR.x, z - UCHISAR.z) < UCHISAR.r * 0.9 || Math.hypot(x - START.x, z - START.z) < 18 || Math.hypot(x - TOWN.x, z - TOWN.z) < TOWN.r * 0.8 || Math.hypot(x - LANDING.x, z - LANDING.z) < LANDING.r + 10) continue;
      const tall = r() < 0.25, h = tall ? 16 + r() * 18 : 4 + r() * 12, w = tall ? 0.55 + r() * 0.3 : 0.7 + r() * 0.9, y = heightAt(x, z) - 0.5; o.position.set(x, y, z); o.rotation.set(0, r() * 6, 0); o.scale.set(w, h, w); o.updateMatrix(); a.current?.setMatrixAt(k, o.matrix);
      o.position.set(x, y + h - 0.15, z); o.scale.set(w * 0.9, w * (0.8 + r() * 0.5), w * 0.9); o.updateMatrix(); b.current?.setMatrixAt(k, o.matrix); k++; }
    for (const m of [a.current, b.current]) if (m) { m.count = k; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); } }, [n]);
  const tex = useMemo(() => { const t = rockTex().clone(); t.repeat.set(3, 6); t.needsUpdate = true; return t; }, []);
  return (<><instancedMesh ref={a} args={[geo, undefined, n]} castShadow receiveShadow><meshStandardMaterial vertexColors map={tex} bumpMap={tex} bumpScale={1.2} roughness={0.9} /></instancedMesh><instancedMesh ref={b} args={[cap, undefined, n]} castShadow><meshStandardMaterial color="#5a4b42" roughness={0.8} bumpMap={tex} bumpScale={1.5} /></instancedMesh></>);
}
/** Uçhisar: arazinin tepesi zaten kaya; üstüne oyuk pencereler (koyu, instanced) */
function Uchisar() {
  const ref = useRef<THREE.InstancedMesh>(null), N = 90;
  useEffect(() => { const r = rng(5), o = new THREE.Object3D(); for (let i = 0; i < N; i++) { const a = r() * 6.28, y0 = 30 + r() * 52, x = UCHISAR.x + Math.cos(a) * 60, z = UCHISAR.z + Math.sin(a) * 60;
      // yüzeye yaklaş: merkeze doğru ilerle, arazinin içine girdiği ilk nokta
      let px = x, pz = z; for (let s = 0; s < 60; s++) { if (heightAt(px, pz) > y0) break; px += (UCHISAR.x - px) * 0.04; pz += (UCHISAR.z - pz) * 0.04; }
      o.position.set(px, y0, pz); o.lookAt(UCHISAR.x, y0, UCHISAR.z); o.scale.set(1 + r(), 1.4 + r(), 0.6); o.updateMatrix(); ref.current?.setMatrixAt(i, o.matrix); }
    if (ref.current) { ref.current.instanceMatrix.needsUpdate = true; ref.current.computeBoundingSphere(); } }, []);
  return <instancedMesh ref={ref} args={[undefined, undefined, N]}><boxGeometry args={[1, 1.2, 1]} /><meshBasicMaterial color="#3b2b22" /></instancedMesh>;
}
/** Balon gövdesi: armut biçimli (Lathe), dilimli renkli doku */
function envelopeGeo() {   // ağız (dar) → konik alt → küresel üst; gerçek sıcak hava balonu kesiti
  const pts: THREE.Vector2[] = [], R0 = 7.5, yc = 12, a0 = -0.95; pts.push(new THREE.Vector2(1.1, 0));
  for (let i = 1; i <= 6; i++) { const t = i / 6, ex = R0 * Math.cos(a0), ey = yc + R0 * Math.sin(a0); pts.push(new THREE.Vector2(1.1 + (ex - 1.1) * t, ey * t - 0.4 * Math.sin(t * Math.PI))); }
  for (let i = 1; i <= 22; i++) { const a = a0 + (Math.PI / 2 - a0) * (i / 22); pts.push(new THREE.Vector2(Math.max(0.01, R0 * Math.cos(a)), yc + R0 * Math.sin(a))); }
  return new THREE.LatheGeometry(pts, 32); }
const ENV = envelopeGeo(), BOX = new THREE.BoxGeometry(1, 1, 1), BASKET = new THREE.BoxGeometry(1.5, 1.1, 1.5).translate(0, -1.0, 0);
/** Hasır örgü dokusu (sepet) */
function wickerTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; g.fillStyle = '#5a3d1f'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) for (let x = 0; x < 128; x += 16) { const o = (y / 8) % 2 ? 8 : 0, gr = g.createLinearGradient(0, y, 0, y + 8); gr.addColorStop(0, '#c89a5c'); gr.addColorStop(0.5, '#a77a40'); gr.addColorStop(1, '#6e4c26');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x + o + 7, y + 4, 7.5, 3.6, 0, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(60,35,15,.8)'; g.lineWidth = 2; for (let x = 0; x < 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 7); t.anisotropy = 8; return t;
}
/** Oyuncunun balonu: hasır sepet, deri kenar, paslanmaz brülör çerçevesi, halatlar; yukarı bakınca gövdenin içi görünür */
function PlayerBalloon() {
  const g = useRef<THREE.Group>(null), flame = useRef<THREE.Mesh>(null), glow = useRef<THREE.PointLight>(null), tex = useMemo(() => balloonTex(['v', ['#d6332b', '#f2c230', '#1f6f8b', '#f7f3ea']]), []), wick = useMemo(() => wickerTex(), []);
  useFrame(({ clock }) => { const b = live.b; if (!g.current) return; g.current.position.set(b.x, b.y, b.z); g.current.rotation.z = Math.sin(clock.elapsedTime * 0.6) * 0.012;
    const f = 0.8 + Math.random() * 0.5; if (flame.current) { flame.current.visible = live.burn; flame.current.scale.set(f, f * 1.3, f); } if (glow.current) glow.current.intensity = live.burn ? 40 * f : 0; });
  const W = 1.8, H = 1.1, wall = (p: [number, number, number], r: number) => <mesh position={p} rotation-y={r}><boxGeometry args={[W, H, 0.08]} /><meshStandardMaterial map={wick} bumpMap={wick} bumpScale={2} roughness={1} /></mesh>;
  return (
    <group ref={g}>
      <mesh geometry={ENV} position={[0, 4.6, 0]} scale={[1.05, 1.05, 1.05]} castShadow><meshStandardMaterial map={tex} roughness={0.55} side={THREE.DoubleSide} /></mesh>
      {/* halatlar: sepet köşesinden gövde ağzına */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2, top = new THREE.Vector3(Math.cos(a) * 1.25, 4.7, Math.sin(a) * 1.25), bot = new THREE.Vector3(Math.sign(Math.cos(a)) * 0.85, 1.6, Math.sign(Math.sin(a) || 1) * 0.85), mid = top.clone().add(bot).multiplyScalar(0.5), len = top.distanceTo(bot);
        return <mesh key={i} position={mid} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize())}><cylinderGeometry args={[0.012, 0.012, len, 4]} /><meshStandardMaterial color="#d8cfc0" /></mesh>; })}
      {/* brülör çerçevesi: dört dikme + çelik çerçeve + çift brülör */}
            <mesh position={[0, 2.8, 0]}><boxGeometry args={[0.7, 0.06, 0.7]} /><meshStandardMaterial color="#9ea2a6" metalness={0.85} roughness={0.25} /></mesh>
      {[-0.17, 0.17].map((x) => <mesh key={x} position={[x, 2.95, 0]}><cylinderGeometry args={[0.12, 0.09, 0.3, 12]} /><meshStandardMaterial color="#cfd2d6" metalness={0.9} roughness={0.2} /></mesh>)}
      {/* sepet */}
      {wall([0, H / 2, 0.9], 0)}{wall([0, H / 2, -0.9], 0)}{wall([0.9, H / 2, 0], Math.PI / 2)}{wall([-0.9, H / 2, 0], Math.PI / 2)}
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[1.8, 0.06, 1.8]} /><meshStandardMaterial color="#4a3420" roughness={1} /></mesh>
      {[[0, 0.9, 0], [0, -0.9, 0], [0.9, 0, 1], [-0.9, 0, 1]].map(([x, z, r], i) => <mesh key={`r${i}`} position={[x, H + 0.02, z]} rotation={[0, r ? Math.PI / 2 : 0, Math.PI / 2]}><capsuleGeometry args={[0.07, 1.8, 4, 10]} /><meshStandardMaterial color="#3b2416" roughness={0.55} /></mesh>)}
      {/* gaz tüpü */}
      <mesh position={[0.55, 0.45, -0.55]}><cylinderGeometry args={[0.18, 0.18, 0.85, 16]} /><meshStandardMaterial color="#c8ccd0" metalness={0.7} roughness={0.35} /></mesh>
      <mesh ref={flame} position={[0, 3.6, 0]}><coneGeometry args={[0.28, 1.4, 12]} /><meshBasicMaterial color="#ffb347" toneMapped={false} transparent opacity={0.9} /></mesh>
      <pointLight ref={glow} position={[0, 3.8, 0]} color="#ffa040" distance={14} decay={2} intensity={0} />
    </group>
  );
}
/** Balon desenleri: dikey dilim, yatay bant, zikzak, baklava — dikiş çizgileriyle (fotoğraflardaki gibi) */
type Pat = 'v' | 'h' | 'z' | 'd';
const PATTERNS: [Pat, string[]][] = [
  ['v', ['#e8483f', '#f7f3ea']], ['h', ['#2f6fd0', '#f2c230', '#e8483f', '#f7f3ea']], ['z', ['#f08a24', '#f7f3ea', '#3a7bd5']],
  ['v', ['#f2c230', '#e8483f', '#43a047', '#3a7bd5']], ['d', ['#8e44ad', '#f2c230']], ['h', ['#ff7f50', '#f7f3ea', '#e8483f']],
  ['z', ['#e8483f', '#f2c230']], ['v', ['#3a7bd5', '#f7f3ea']],
];
function balloonTex([kind, cols]: [Pat, string[]]) {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  g.fillStyle = cols[0]; g.fillRect(0, 0, W, H);
  if (kind === 'v') { const n = 16; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect((i * W) / n, 0, W / n + 1, H); } }
  if (kind === 'h') { const n = cols.length * 2; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(0, (i * H) / n, W, H / n + 1); } }
  if (kind === 'z') { g.fillStyle = cols[1]; g.fillRect(0, H * 0.42, W, H * 0.28); g.fillStyle = cols[2 % cols.length]; g.beginPath(); for (let x = 0; x <= W; x += 32) { g.lineTo(x, H * (x / 32 % 2 ? 0.5 : 0.62)); } g.lineTo(W, H * 0.7); g.lineTo(0, H * 0.7); g.fill(); }
  if (kind === 'd') { g.fillStyle = cols[1]; for (let x = 0; x < W; x += 64) for (let y = 0; y < H; y += 64) { g.beginPath(); g.moveTo(x + 32, y); g.lineTo(x + 64, y + 32); g.lineTo(x + 32, y + 64); g.lineTo(x, y + 32); g.fill(); } }
  g.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 16; i++) g.fillRect((i * W) / 16, 0, 2, H);   // dikiş (gore) çizgileri
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, W, H * 0.06);   // ağız kenarı
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Öteki balonlar: desen başına bir instanced gövde + ortak sepet. Bir kısmı yerde şişirilir (iniş tarlası ve kasaba çevresi). */
function OtherBalloons({ n }: { n: number }) {
  const K = PATTERNS.length, per = Math.ceil(n / K);
  const mats = useMemo(() => PATTERNS.map((p) => new THREE.MeshStandardMaterial({ map: balloonTex(p), roughness: 0.5, metalness: 0.02, side: THREE.DoubleSide })), []);
  const seeds = useMemo(() => { const r = rng(21); return Array.from({ length: per * K }, (_, i) => { const ground = i % 7 === 3; const c = ground ? (i % 2 ? LANDING : TOWN) : null;
    return { x: c ? c.x + (r() - 0.5) * 70 : (r() - 0.5) * 520, z: c ? c.z + (r() - 0.5) * 70 + (c === TOWN ? 70 : 0) : (r() - 0.5) * 520, agl: ground ? 0 : 15 + r() * 240, s: 0.75 + r() * 0.45, ground, ph: r() * 6 }; }); }, [per, K]);
  const env = useRef<(THREE.InstancedMesh | null)[]>([]), bas = useRef<THREE.InstancedMesh>(null), o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }, raw) => { const dt = Math.min(raw, 0.05);
    seeds.forEach((q, i) => {
      if (!q.ground) { const [wx, wz] = wind(q.x, q.z, q.agl, live.t); q.x += wx * dt * 0.8; q.z += wz * dt * 0.8; if (Math.hypot(q.x, q.z) > 420) { q.x *= -0.8; q.z *= -0.8; } }
      const gy = heightAt(q.x, q.z), inflate = q.ground ? 0.55 + 0.45 * Math.min(1, Math.max(0, (live.t - q.ph * 8) / 40)) : 1;   // yerdekiler yavaş yavaş dolar
      o.position.set(q.x, gy + q.agl + (q.ground ? 4.2 * q.s * inflate : 4) + Math.sin(clock.elapsedTime * 0.3 + q.ph) * (q.ground ? 0 : 0.6), q.z); o.rotation.set(0, q.ph, 0); o.scale.set(q.s, q.s * inflate, q.s); o.updateMatrix();
      env.current[i % K]?.setMatrixAt(Math.floor(i / K), o.matrix); bas.current?.setMatrixAt(i, o.matrix); });
    for (const m of env.current) if (m) m.instanceMatrix.needsUpdate = true; if (bas.current) bas.current.instanceMatrix.needsUpdate = true; });
  return (<>
    {mats.map((m, k) => <instancedMesh key={k} ref={(el) => { env.current[k] = el; }} args={[ENV, m, per]} frustumCulled={false} castShadow />)}
    <instancedMesh ref={bas} args={[BASKET, undefined, per * K]} frustumCulled={false}><meshStandardMaterial color="#7a5a34" roughness={1} /></instancedMesh>
  </>);
}

/** Gün doğumu: güneş zamanla yükselir; gök, ışık ve sis rengi pembeden altına döner */
function Sunrise({ shadows, hi }: { shadows: boolean; hi: boolean }) {
  const sky = useRef<THREE.Mesh>(null), sun = useRef<THREE.DirectionalLight>(null), hemi = useRef<THREE.HemisphereLight>(null), { scene } = useThree();
  const fog = useMemo(() => new THREE.Fog('#f3c3a4', 300, 1500), []), a = useMemo(() => new THREE.Color('#f2bea6'), []), b = useMemo(() => new THREE.Color('#f6d3ae'), []);
  useEffect(() => { scene.fog = fog; return () => { scene.fog = null; }; }, [scene, fog]);
  // gök kubbesi: ufukta şeftali, ortada pembe, tepede yumuşak mavi; güneş tarafı daha parlak (fotoğraflardaki gün doğumu)
  const dome = useMemo(() => { const g = new THREE.SphereGeometry(2200, 48, 24), q = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(q.count * 3), c = new THREE.Color(),
      hz = new THREE.Color('#f7c48f'), pk = new THREE.Color('#eeb0b2'), tp = new THREE.Color('#9ab8dc'), sd = new THREE.Vector3(0.8, 0, -0.6).normalize(), v = new THREE.Vector3();
    for (let i = 0; i < q.count; i++) { v.set(q.getX(i), q.getY(i), q.getZ(i)).normalize(); const h = Math.max(0, v.y), toward = Math.max(0, v.x * sd.x + v.z * sd.z);
      c.copy(hz).lerp(pk, Math.min(1, h * 4)).lerp(tp, Math.max(0, Math.min(1, (h - 0.2) * 1.6))); c.lerp(new THREE.Color('#fff0cf'), toward ** 6 * Math.max(0, 1 - h * 3) * 0.8); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }, []);
  const disc = useRef<THREE.Mesh>(null), { camera } = useThree();
  useFrame(() => { const k = Math.min(1, live.t / 420), e = 0.11 + k * 0.2, p: [number, number, number] = [Math.cos(e) * 0.8 * 400, Math.sin(e) * 400, -Math.cos(e) * 0.6 * 400];
    sky.current?.position.copy(camera.position); if (disc.current) { disc.current.position.set(camera.position.x + p[0] * 5, camera.position.y + p[1] * 5, camera.position.z + p[2] * 5); disc.current.lookAt(camera.position); }
    if (sun.current) { const b = live.b; sun.current.position.set(b.x + p[0], b.y + p[1], b.z + p[2]); sun.current.target.position.set(b.x, b.y - 60, b.z); sun.current.target.updateMatrixWorld(); sun.current.intensity = 3.2 + k * 1.2; sun.current.color.setRGB(1, 0.7 + k * 0.2, 0.48 + k * 0.3); }
    if (hemi.current) hemi.current.intensity = 0.42 + k * 0.25;
    fog.color.copy(a).lerp(b, k); });
  return (<>
    <mesh ref={sky} geometry={dome} renderOrder={-1}><meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
    <mesh ref={disc} renderOrder={-1}><circleGeometry args={[28, 32]} /><meshBasicMaterial color="#fff1c8" fog={false} toneMapped={false} depthWrite={false} /></mesh>
    <hemisphereLight ref={hemi} args={['#ffe2d0', '#8a6a52', 0.8]} />
    <directionalLight ref={sun} position={[320, 6, -240]} intensity={1.6} color="#ffb27a" castShadow={shadows} shadow-mapSize={[hi ? 4096 : 2048, hi ? 4096 : 2048]} shadow-bias={-0.0004} shadow-normalBias={0.6}
      shadow-camera-left={-260} shadow-camera-right={260} shadow-camera-top={260} shadow-camera-bottom={-260} shadow-camera-near={10} shadow-camera-far={1200} />
    <ambientLight intensity={0.06} />
  </>);
}

/** Göreme kasabası: krem/şeftali renkli düz damlı taş evler, bir kısmı kiremit çatılı; kavaklar ve kasabadan çıkan yol */
function Town({ n }: { n: number }) {
  const box = useRef<THREE.InstancedMesh>(null), roof = useRef<THREE.InstancedMesh>(null), tree = useRef<THREE.InstancedMesh>(null), T = Math.round(n * 0.7);
  const win = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#5a4535'; g.fillRect(8, 18, 12, 16); g.fillRect(40, 18, 12, 16); g.fillRect(26, 40, 12, 24); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, 64, 5);   // pencereler, kapı, saçak gölgesi
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  const houseMats = useMemo(() => { const w = new THREE.MeshStandardMaterial({ map: win, roughness: 0.95 }), top = new THREE.MeshStandardMaterial({ roughness: 1 }); return [w, w, top, top, w, w]; }, [win]);   // pencere yalnız yan yüzlerde
  const roofGeo = useMemo(() => new THREE.ConeGeometry(0.75, 0.45, 4).rotateY(Math.PI / 4).translate(0, 0.22, 0), []);
  const road = useMemo(() => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) { const t = i / 60, x = TOWN.x - 70 + t * 330, z = TOWN.z + 10 + Math.sin(t * 5) * 22 - t * 40; pts.push(new THREE.Vector3(x, 0, z)); }
    const pos: number[] = [], idx: number[] = []; pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)], dx = q.x - r.x, dz = q.z - r.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l * 3, nz = dx / l * 3;
      for (const s of [1, -1]) { const x = p.x + nx * s, z = p.z + nz * s; pos.push(x, heightAt(x, z) + 0.35, z); } if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }, []);
  useEffect(() => { const r = rng(17), o = new THREE.Object3D(), c = new THREE.Color(), cols = ['#fbf3e4', '#f6e2c8', '#fff8ee', '#f3d4b4', '#efe6d6', '#f7d9bd'];
    let k = 0, rk = 0; for (let i = 0; i < n * 4 && k < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * TOWN.r, x = TOWN.x + Math.cos(a) * d, z = TOWN.z + Math.sin(a) * d;
      const w = 4 + r() * 5, h = 3 + r() * (r() < 0.2 ? 6 : 3), dp = 4 + r() * 5, y = heightAt(x, z) - 0.6, ry = Math.round(r() * 4) * Math.PI / 2 + (r() - 0.5) * 0.3;
      o.position.set(x, y + h / 2, z); o.rotation.set(0, ry, 0); o.scale.set(w, h, dp); o.updateMatrix(); box.current?.setMatrixAt(k, o.matrix); box.current?.setColorAt(k, c.set(cols[Math.floor(r() * cols.length)]).multiplyScalar(0.92 + r() * 0.1));
      if (r() < 0.35) { o.position.set(x, y + h, z); o.scale.set(w * 1.05, Math.min(w, dp) * 0.9, dp * 1.05); o.updateMatrix(); roof.current?.setMatrixAt(rk++, o.matrix); } k++; }
    for (const m of [box.current, roof.current]) if (m) { m.count = m === box.current ? k : rk; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); }
    let t = 0; for (let i = 0; i < T * 4 && t < T; i++) { const a = r() * 6.28, d = TOWN.r * (0.5 + r() * 1.2), x = TOWN.x + Math.cos(a) * d, z = TOWN.z + Math.sin(a) * d, h = 7 + r() * 6;
      o.position.set(x, heightAt(x, z) + h / 2 - 0.5, z); o.rotation.set(0, 0, 0); o.scale.set(1.1 + r() * 0.6, h, 1.1 + r() * 0.6); o.updateMatrix(); tree.current?.setMatrixAt(t++, o.matrix); }
    if (tree.current) { tree.current.count = t; tree.current.instanceMatrix.needsUpdate = true; tree.current.computeBoundingSphere(); }  }, [n, T]);
  return (<group>
    <instancedMesh ref={box} args={[BOX, houseMats, n]} castShadow receiveShadow />
    <instancedMesh ref={roof} args={[roofGeo, undefined, n]} castShadow><meshStandardMaterial color="#b4553a" roughness={0.75} /></instancedMesh>
    <instancedMesh ref={tree} args={[undefined, undefined, T]} castShadow><coneGeometry args={[0.5, 1, 12]} /><meshStandardMaterial color="#5f7a3a" roughness={1} flatShading /></instancedMesh>
    <mesh geometry={road}><meshStandardMaterial color="#6d655d" roughness={1} polygonOffset polygonOffsetFactor={-2} /></mesh>
  </group>);
}

/** Konik tüf kayaları: Göreme manzarasının çoğu şapkasız, yuvarlak tepeli koni ve sırt kayalarıdır; vadi kenarlarına dizilir */
function ConeRocks({ n }: { n: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => { const prof: [number, number][] = [[1, 0], [0.97, 0.06], [0.86, 0.18], [0.7, 0.35], [0.52, 0.55], [0.36, 0.72], [0.22, 0.86], [0.1, 0.95], [0.02, 1]];
    const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 28), q = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(q.count * 3), c = new THREE.Color();
    const bands = ['#f4ead8', '#ecd8bb', '#f7efe1', '#e6c9a8', '#f1e1c6'].map((x) => new THREE.Color(x));
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x), k = 1 + 0.12 * Math.sin(a * 4 + y * 5) + 0.06 * Math.sin(a * 9 - y * 13); q.setX(i, x * k); q.setZ(i, z * k);
      c.copy(bands[Math.floor(y * 7 + Math.sin(a * 2) * 0.6 + 7) % bands.length]); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }, []);
  const tex = useMemo(() => { const t = rockTex().clone(); t.repeat.set(4, 3); t.needsUpdate = true; return t; }, []);
  useEffect(() => { const r = rng(31), o = new THREE.Object3D(); let k = 0;
    for (let i = 0; i < n * 20 && k < n; i++) { const x = (r() - 0.5) * 700, z = (r() - 0.5) * 700, y = heightAt(x, z);
      if (y > 20 || y < 2 || Math.hypot(x - TOWN.x, z - TOWN.z) < TOWN.r + 8 || Math.hypot(x - LANDING.x, z - LANDING.z) < LANDING.r + 15 || Math.hypot(x - START.x, z - START.z) < 25) continue;   // yalnız vadi yamaçlarında
      const w = 4 + r() * 9, h = w * (1.3 + r() * 1.4); o.position.set(x, y - 1, z); o.rotation.set((r() - 0.5) * 0.08, r() * 6.3, (r() - 0.5) * 0.08); o.scale.set(w, h, w * (0.8 + r() * 0.4)); o.updateMatrix(); ref.current?.setMatrixAt(k++, o.matrix); }
    if (ref.current) { ref.current.count = k; ref.current.instanceMatrix.needsUpdate = true; ref.current.computeBoundingSphere(); } }, [n]);
  return <instancedMesh ref={ref} args={[geo, undefined, n]} castShadow receiveShadow><meshStandardMaterial vertexColors map={tex} bumpMap={tex} bumpScale={1.4} roughness={0.9} /></instancedMesh>;
}
/** Bitki örtüsü: vadi tabanında çalı, kayısı/elma bahçesi ve bağ kümeleri */
function Bushes({ n }: { n: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => { const r = rng(41), o = new THREE.Object3D(), c = new THREE.Color(), cols = ['#5d6e35', '#6f7d3c', '#4e5f2e', '#7d8a45', '#8a8f4e']; let k = 0;
    for (let i = 0; i < n * 10 && k < n; i++) { const x = (r() - 0.5) * 760, z = (r() - 0.5) * 760, y = heightAt(x, z); if (y > 16 || Math.hypot(x - LANDING.x, z - LANDING.z) < LANDING.r + 5) continue;
      const cl = noiseLike(x, z); if (r() > cl) continue;   // kümeler hâlinde
      const s = 0.8 + r() * 2.2; o.position.set(x, y + s * 0.4, z); o.rotation.set(0, r() * 6, 0); o.scale.set(s, s * (0.7 + r() * 0.5), s); o.updateMatrix(); ref.current?.setMatrixAt(k, o.matrix); ref.current?.setColorAt(k, c.set(cols[Math.floor(r() * cols.length)])); k++; }
    if (ref.current) { ref.current.count = k; ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true; ref.current.computeBoundingSphere(); } }, [n]);
  return <instancedMesh ref={ref} args={[undefined, undefined, n]} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial roughness={1} /></instancedMesh>;
}
const noiseLike = (x: number, z: number) => 0.5 + 0.5 * Math.sin(x * 0.031 + Math.sin(z * 0.023) * 2) * Math.cos(z * 0.027 + Math.sin(x * 0.019) * 2);

/** Ufuk: iki kat sıradağ (yakın daha koyu, uzak daha soluk — hava perspektifi) ve karlı Erciyes; güneşle gölgelenir */
function ridgeRing(r0: number, r1: number, base: number, amp: number, seed: number, near: string, far: string) {
  const g = new THREE.CylinderGeometry(r0, r1, 1, 220, 6, true), p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), c = new THREE.Color(), a0 = new THREE.Color(near), a1 = new THREE.Color(far);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = p.getY(i) + 0.5, a = Math.atan2(z, x);
    const top = base + amp * (0.55 * Math.abs(Math.sin(a * 3.1 + seed)) * Math.abs(Math.sin(a * 7.3 + seed * 2)) + 0.3 * Math.abs(Math.sin(a * 17 + seed)) + 0.15 * Math.abs(Math.sin(a * 41)));
    p.setY(i, -60 + (top + 60) * t); c.copy(a0).lerp(a1, t * 0.8); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function Mountains() {
  const nearR = useMemo(() => ridgeRing(820, 1000, 25, 90, 1, '#c4ab9c', '#e3d0c8'), []), farR = useMemo(() => ridgeRing(1350, 1600, 60, 160, 4, '#d3c0c6', '#ead9dc'), []);
  const erc = useMemo(() => { const g = new THREE.CylinderGeometry(0.5, 620, 470, 96, 12), p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), c = new THREE.Color(), rock = new THREE.Color('#a8929f'), snow = new THREE.Color('#fbf6f6');
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = (y + 235) / 470; const rr = 1 + 0.07 * Math.sin(a * 7) * (1 - k); p.setX(i, p.getX(i) * rr); p.setZ(i, p.getZ(i) * rr);
      c.copy(rock).lerp(snow, Math.max(0, Math.min(1, (k - 0.55) * 4 + 0.15 * Math.sin(a * 13) * (k > 0.4 ? 1 : 0)))); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }, []);
  return (<group>
    <mesh geometry={farR}><meshBasicMaterial vertexColors side={THREE.DoubleSide} /></mesh>
    <mesh geometry={nearR}><meshBasicMaterial vertexColors side={THREE.DoubleSide} /></mesh>
    <mesh geometry={erc} position={[1750, 175, 900]}><meshBasicMaterial vertexColors /></mesh>
  </group>);
}

/** İniş tarlası: beyaz çarpı işaret, bayrak direği ve yer ekibinin römorklu aracı */
function Landing() {
  const y = heightAt(LANDING.x, LANDING.z);
  return (<group position={[LANDING.x, y, LANDING.z]}>
    {[0.78, -0.78].map((r) => <mesh key={r} rotation={[-Math.PI / 2, 0, r]} position={[0, 0.3, 0]}><planeGeometry args={[30, 3]} /><meshBasicMaterial color="#ffffff" polygonOffset polygonOffsetFactor={-2} /></mesh>)}
    <mesh position={[0, 6, 0]}><cylinderGeometry args={[0.15, 0.15, 12, 6]} /><meshStandardMaterial color="#eeeeee" /></mesh>
    <mesh position={[1.6, 10.8, 0]}><boxGeometry args={[3.2, 2, 0.05]} /><meshBasicMaterial color={THEME.accent} toneMapped={false} /></mesh>
    <group position={[18, 0, 10]} rotation-y={0.6}>
      <mesh position={[0, 1.2, 0]}><boxGeometry args={[5, 1.6, 2.2]} /><meshStandardMaterial color="#f4f4f0" /></mesh>
      <mesh position={[0.9, 2.4, 0]}><boxGeometry args={[2.2, 1, 2]} /><meshStandardMaterial color="#2c3e50" /></mesh>
      <mesh position={[-5.2, 1, 0]}><boxGeometry args={[4, 1.2, 2.2]} /><meshStandardMaterial color="#8a6a3e" /></mesh>
    </group>
  </group>);
}

/* ---------- uçuş + kamera ---------- */
const _c = new THREE.Vector3(), _t = new THREE.Vector3();
function Controller() {
  const { camera } = useThree(), cam = useRef(new THREE.Vector3(60, 80, 220)), st = useRef({ spot: '', agl: -1, layer: -1, vr: null as null | [number, number, number] });
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = useDb.getState();
    if (S.started && !S.paused) { live.t += dt; live.burn = live.input > 0; audio.setBurner(live.burn); live.b = step(live.b, live.input, dt, live.t); } else audio.setBurner(false);   // menü açıkken oyun durur
    const b = live.b, agl = b.y - heightAt(b.x, b.z), layer = Math.max(0, layerAt(agl));
    if (Math.abs(agl - st.current.agl) > 1 || layer !== st.current.layer) { st.current.agl = agl; st.current.layer = layer; S.set({ agl, layer }); }
    const sp = S.started ? nearSpot(b) : null;
    if (S.started && !S.landed && S.seen.length === SPOTS.length && landed(b)) S.set({ landed: true });
    if ((sp?.id ?? '') !== st.current.spot) { st.current.spot = sp?.id ?? ''; S.set({ near: sp }); }   // kart kendiliğinden açılmaz: "İncele" (E)
    // kamera: başlıkta dışarıdan; uçuşta sepetin içinden birinci şahıs
    if (!S.started) { _c.set(b.x + 30, b.y + 14, b.z + 40); cam.current.lerp(_c, 1 - Math.exp(-dt * 3)); camera.position.copy(cam.current); camera.lookAt(_t.set(b.x, b.y + 4, b.z)); }
    else if (!useXr.getState().on) {   // aşağı bakınca sepetin kenarından dışarı eğil: vadi ve kasaba görünür
      const lean = Math.max(0, Math.min(1, (-live.view.pitch - 0.2) / 0.6)), fx = -Math.sin(live.view.yaw), fz = -Math.cos(live.view.yaw);
      applyFp(camera, b.x + fx * 0.95 * lean, b.y + 1.55 + 0.15 * lean, b.z + fz * 0.95 * lean, live.view, Math.sin(live.t * 0.6) * 0.03); }
    // VR: gözlük sepetle birlikte gider (rig, balonun yer değiştirmesi kadar kaydırılır)
    const rig = useXr.getState().on ? camera.parent : null;
    if (rig && st.current.vr) rig.position.add(_d.set(b.x - st.current.vr[0], b.y - st.current.vr[1], b.z - st.current.vr[2]));
    st.current.vr = rig ? [b.x, b.y, b.z] : null;
  });
  return null;
}

/* ---------- arayüz: ortak HUD (shared/hud/Hud.tsx) ---------- */
const THEME = { accent: '#e8702a' };   // gün doğumu turuncusu
const CONTROLS = [
  { icon: <Flame size={16} />, text: <>Alevi <b>basılı tut</b>: yüksel <span className="hidden [@media(pointer:fine)]:inline">(W / Boşluk)</span></> },
  { icon: <ArrowDown size={16} />, text: <>Ok düğmesi: alçal <span className="hidden [@media(pointer:fine)]:inline">(S)</span></> },
  { icon: <Move size={16} />, text: <>Bilgisayarda fareyle basılı tutup sürükle · telefonda sürükle</> },
  { icon: <Search size={16} />, text: <>Noktanın üstündeyken <b>E</b> / İncele: bilgi kartı</> },
  { icon: <Wind size={16} />, text: <>Soldaki tablo: hangi yükseklikte rüzgâr nereye eser</> },
];
function Fallback({ onExit }: { onExit: () => void }) {
  const [img, setImg] = useState<string | null>(null), [i, setI] = useState(0);
  useEffect(() => { fetch('https://tr.wikipedia.org/api/rest_v1/page/summary/Kapadokya').then((r) => r.json()).then((j) => setImg(j.originalimage?.source ?? j.thumbnail?.source ?? null)).catch(() => {}); }, []);
  const s = SPOTS[i];
  return (
    <div className="fixed inset-0 bg-[#2b1d16] text-white">
      {img && <img src={img} alt="Kapadokya" className="absolute inset-0 h-full w-full object-cover opacity-75" />}
      <button onClick={onExit} className="absolute left-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-black/60" aria-label="Haritaya dön"><ArrowLeft size={20} /></button>
      <div className="absolute inset-x-3 bottom-3 mx-auto max-w-2xl rounded-2xl bg-black/80 p-4">
        <p className="text-xs text-white/60">Bu cihazda 3D desteklenmiyor · Fotoğraf: Vikipedi / Wikimedia Commons</p>
        <h2 className="mt-1 text-lg font-bold">{s.name}</h2><p className="mt-1 text-sm">{s.text}</p>
        <div className="mt-3 flex gap-2"><button onClick={() => audio.speak(s.text)} className="h-10 rounded-lg bg-white/15 px-3 text-sm">Dinle</button><button onClick={() => setI((i + 1) % SPOTS.length)} className="h-10 rounded-lg bg-orange-400 px-4 text-sm font-semibold text-black">Sonraki</button></div>
      </div>
    </div>
  );
}

/** VR: sepette durulur (yürüme/ışınlanma yok); brülör ve kapak paneldeki düğmelerle, noktalar ışınla seçilir */
const _d = new THREE.Vector3();
function vrOpts(open: (s: Spot) => void, close: () => void): GameVROpts {
  const st = () => useDb.getState();
  const set = (v: number) => () => { live.vrIn = live.vrIn === v ? 0 : v; live.input = live.vrIn; };
  return {
    accent: THEME.accent,
    getPose: () => ({ x: live.b.x + 0.25, z: live.b.z + 0.2, yaw: live.view.yaw }),
    setPose: () => {},
    ground: () => live.b.y,
    walkable: () => false,
    canMove: () => false,
    modal: () => {
      const s = st();
      if (!s.started) return { tag: 'Nevşehir · Göreme', title: 'Gün Doğumunda Balon', blocks: [{ k: 'p', t: 'Dümen yok: yönü, rüzgârın farklı esdiği yüksekliği seçerek belirlersin. Brülörle yüksel, kapakla alçal.' }], buttons: [{ label: 'Havalan', primary: true, run: () => { audio.unlock(); s.set({ started: true }); } }] };
      if (s.card) return { tag: 'Kapadokya', title: s.card.name, blocks: [{ k: 'p', t: s.card.text }, { k: 'n', t: 'Kaynak: ' + s.card.source.title }], buttons: [{ label: 'Kapat', primary: true, run: close }] };
      return null;
    },
    hud: () => {
      const s = st(); if (!s.started) return null;
      return { tag: 'Kapadokya', title: `${Math.round(s.agl)} m · ${LAYERS[s.layer]?.name ?? ''}`, lines: [live.input > 0 ? 'Brülör açık: yükseliyorsun' : live.input < 0 ? 'Kapak açık: alçalıyorsun' : 'Süzülüyorsun'], done: s.seen.length, total: SPOTS.length };
    },
    actions: () => {
      const s = st(); if (!s.started || s.card) return [];
      const out = [{ label: live.input > 0 ? 'Brülörü kapat' : 'Brülör: yüksel', primary: live.input <= 0, run: set(1) }, { label: live.input < 0 ? 'Kapağı kapat' : 'Kapak: alçal', run: set(-1) }];
      if (s.near) { const n = s.near; out.unshift({ label: 'İncele: ' + n.name, primary: true, run: () => open(n) }); }
      return out;
    },
    onEnd: () => { live.vrIn = 0; live.input = 0; },
  };
}
