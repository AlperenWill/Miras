/**
 * Ayasofya — akustik ve atmosfer (Web Audio; dosya yok, hepsi sentezlenir).
 *
 * Yankı: her bölgenin kendi dürtü yanıtı (IR) var. IR = ön gecikme + erken yansımalar (birkaç ayrık tık) + üstel sönen gürültü kuyruğu;
 * kuyruk zamanla kararır (tizler basslardan önce söner, taş hacimde olduğu gibi). Süreler: ana nef 7 sn, apsis 4 sn, narteks 2,6 sn,
 * galeri 1,8 sn, avlu 0,5 sn (cepheden kısa yansıma). Sesler tek bir "gönderme" yoluna gider; bölge değişince gönderme 1 sn'de
 * çapraz geçer, eski bölgenin kuyruğu doğal biçimde söner (geçiş yumuşak).
 * Adım: zemine göre — içeride halı (boğuk, az yankı), narteks/galeri mermer (topuk tıkı, çok yankı), avlu taşı (sert), çim (hışırtı).
 * Koşarken daha sık ve daha sert; sol/sağ ayak hafif sağ/sol kanalda.
 * Ortam: dışarıda rüzgâr, şehir uğultusu, yaprak hışırtısı, kuş cıvıltıları, güvercin, şadırvana yaklaştıkça su;
 * içeride ziyaretçi uğultusu (formantlı gürültü + hece zarfı; söz yok) yankıya gider, ara ara fısıltı ve uzak adımlar.
 * Rehber konuşurken uğultu kısılır. Sekme gizlenince ses bağlamı askıya alınır (pil).
 * Müzik (isteğe bağlı, varsayılan kapalı): sentezlenmiş, çok kısık bir dem sesi (ison) — bir Bizans ilahisi ya da Osmanlı eseri DEĞİLDİR.
 * Ezan sentezlenmez; dini okuyuşu taklit etmek yerine mihrap önünde yalnızca ışık odaklanır.
 */
import { speakTr } from '../shared/voice';
import type { Zone } from './hagia';
import { SADIRVAN } from './walk';

const RT: Record<Zone, number> = { avlu: 0.5, nef: 7, apsis: 4, galeri: 1.8, narteks: 2.6 };
/** Bölge akustiği: ön gecikme (sn), yankı seviyesi, kuyruk parlaklığı (0 boğuk … 1 parlak) */
const ROOM: Record<Zone, { pre: number; wet: number; bright: number }> = {
  avlu: { pre: 0.045, wet: 0.22, bright: 0.5 }, narteks: { pre: 0.012, wet: 0.5, bright: 0.55 },
  nef: { pre: 0.035, wet: 0.72, bright: 0.45 }, apsis: { pre: 0.025, wet: 0.62, bright: 0.5 }, galeri: { pre: 0.01, wet: 0.42, bright: 0.4 },
};

/* ---------- saf yardımcılar (test edilir) ---------- */
export type Surface = 'hali' | 'mermer' | 'tas' | 'cim';
/** Ayak altındaki zemin: nef ve apsiste halı; narteks ve galeri mermer; avluda yol taşı, yan tarhlar çim (Outside.tsx ile aynı sınırlar) */
export function surfaceAt(zone: Zone, x: number, z: number): Surface {
  if (zone === 'avlu') return Math.abs(z) > 8 && x > -119 && x < -65 ? 'cim' : 'tas';
  return zone === 'nef' || zone === 'apsis' ? 'hali' : 'mermer';
}
/** Adım sıklığı (adım/sn): yürürken ~2, koşarken ~2,7; durunca 0 */
export const stepRate = (speed: number) => (speed < 0.3 ? 0 : 1.5 + Math.min(speed, 8) * 0.17);
export const RUN_FROM = 5;   // m/sn üstü koşu sayılır
/** Bölgeye göre ortam karışımı (hedef kazançlar) */
export function ambience(zone: Zone) {
  const out = zone === 'avlu';
  return {
    wind: out ? 0.12 : 0.025, city: out ? 0.2 : 0.06, leaves: out ? 0.05 : 0, birds: out ? 1 : zone === 'narteks' ? 0.12 : 0,
    crowdDry: out ? 0.05 : zone === 'galeri' ? 0.03 : 0.045, crowdWet: out ? 0.04 : zone === 'nef' ? 0.55 : zone === 'galeri' ? 0.32 : 0.4,
  };
}

class HagiaAudio {
  private ctx: AudioContext | null = null; private master: GainNode | null = null;
  private verbs = {} as Record<Zone, { in: GainNode; wet: GainNode; send: GainNode }>;
  private send: GainNode | null = null;                       // tüm kısa seslerin yankı girişi (bölgeye göre dağıtılır)
  private white: AudioBuffer | null = null; private brown: AudioBuffer | null = null;
  private timers: ReturnType<typeof setInterval>[] = []; private later: ReturnType<typeof setTimeout>[] = [];
  private bus = {} as Record<'wind' | 'city' | 'leaves' | 'water' | 'crowdDry' | 'crowdWet' | 'birds', GainNode>;
  private crowd: GainNode | null = null; private music: GainNode | null = null;
  private zone: Zone = 'narteks'; private foot = 0; private duck = false; private lastL = 0; private onVis: (() => void) | null = null;
  muted = false;

  unlock() {
    if (this.ctx) { void this.ctx.resume(); return; }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!AC) return;
    const ctx = (this.ctx = new AC()); const sr = ctx.sampleRate;
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4;   // tepe koruması
    this.master.connect(comp).connect(ctx.destination);
    // gürültü kaynakları: beyaz (tıklar, fısıltı, su) ve kahverengi (rüzgâr, uğultu)
    const n = sr * 2; this.white = ctx.createBuffer(1, n, sr); this.brown = ctx.createBuffer(1, n, sr);
    const wd = this.white.getChannelData(0), bd = this.brown.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; wd[i] = w; last = (last + 0.02 * w) / 1.02; bd[i] = last * 3.5; }
    // yankılar
    // yankılar: bulunulan bölgeninki hemen, diğerleri birer birer sonradan üretilir (dokunuşta uzun takılma olmasın)
    this.send = ctx.createGain();
    const convs = {} as Record<Zone, ConvolverNode>;
    for (const z of Object.keys(RT) as Zone[]) {
      const conv = (convs[z] = ctx.createConvolver());
      const input = ctx.createGain(), wet = ctx.createGain(), send = ctx.createGain();
      wet.gain.value = ROOM[z].wet; send.gain.value = z === this.zone ? 1 : 0;
      this.send.connect(send).connect(input).connect(conv).connect(wet).connect(this.master); this.verbs[z] = { in: input, wet, send };
    }
    convs[this.zone].buffer = this.impulse(this.zone);
    (Object.keys(RT) as Zone[]).filter((z) => z !== this.zone).forEach((z, k) => this.later.push(setTimeout(() => { if (this.ctx === ctx) convs[z].buffer = this.impulse(z); }, 300 + k * 250)));
    // sürekli ortam döngüleri
    const loop = (buf: AudioBuffer, type: BiquadFilterType, f: number, q: number, lfo = 0, amt = 0, rate = 1) => {
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate;
      const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = 0;
      s.connect(fl).connect(g); s.start(0, Math.random() * 1.5);
      if (lfo) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = lfo; og.gain.value = amt; o.connect(og).connect(fl.frequency); o.start(); }
      return g;
    };
    this.bus.wind = loop(this.brown, 'lowpass', 300, 0.6, 0.06, 120); this.bus.wind.connect(this.master);
    this.bus.city = loop(this.brown, 'lowpass', 110, 0.5, 0.03, 40); this.bus.city.connect(this.master);
    this.bus.leaves = loop(this.white, 'highpass', 4200, 0.5, 0.11, 900, 0.9); this.bus.leaves.connect(this.master);
    this.bus.water = loop(this.white, 'bandpass', 1300, 0.6, 0.5, 450); this.bus.water.connect(this.master); this.bus.water.connect(this.send);
    // ziyaretçi uğultusu: 4 "konuşmacı" (iki formantlı gürültü), hece zarfı yavaş örneklenmiş rastgele bir tampondan
    this.crowd = ctx.createGain(); this.bus.crowdDry = ctx.createGain(); this.bus.crowdWet = ctx.createGain();
    this.crowd.connect(this.bus.crowdDry).connect(this.master); this.crowd.connect(this.bus.crowdWet).connect(this.send);
    for (const [f1, f2, pan] of [[420, 1250, -0.6], [560, 1700, 0.5], [350, 980, 0.15], [700, 2100, -0.25]] as const) this.talker(f1, f2, pan);
    this.bus.birds = ctx.createGain(); this.bus.birds.gain.value = 0; this.bus.birds.connect(this.master); this.bus.birds.connect(this.send);
    // rastgele olaylar
    this.timers.push(setInterval(() => this.events(), 700));
    // isteğe bağlı müzik: dem sesi (iki beşli aralıklı sinüs, çok yavaş nabız)
    this.music = ctx.createGain(); this.music.gain.value = 0; this.music.connect(this.verbs.nef.in); this.music.connect(this.master);
    for (const [f, a] of [[110, 0.05], [165, 0.03], [220, 0.018]] as const) { const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain(); g.gain.value = a; const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 0.07 + f / 4000; lg.gain.value = a * 0.5; l.connect(lg).connect(g.gain); l.start(); o.connect(g).connect(this.music); o.start(); }
    // sekme gizlenince askıya al
    this.onVis = () => { if (!this.ctx) return; if (document.hidden) void this.ctx.suspend(); else void this.ctx.resume(); };
    document.addEventListener('visibilitychange', this.onVis);
    this.setZone(this.zone, true);
  }

  /** Dürtü yanıtı: ön gecikme + erken yansımalar + kararan üstel kuyruk (stereo, kanallar ilintisiz) */
  private impulse(z: Zone) {
    const ctx = this.ctx!, sr = ctx.sampleRate, rt = RT[z], { pre, bright } = ROOM[z];
    const tail = Math.min(rt, 5.5), len = Math.floor(sr * (pre + tail)), ir = ctx.createBuffer(2, len, sr), p0 = Math.floor(pre * sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c), kE = Math.exp(-6.91 / rt / sr), kA = Math.exp(-3 / rt / sr), kO = Math.exp(-60 / sr);
      let y = 0, env = 1, ab = bright * 0.85, on = 0.4;   // üstel zarflar örnek başına çarpanla (Math.exp yerine; açılışta takılma azalır)
      for (let i = p0; i < len; i++) {
        y += (0.08 + ab) * ((Math.random() * 2 - 1) - y); d[i] = y * env * (1 - on);   // tek kutuplu alçak geçiren: zamanla kararır
        env *= kE; ab *= kA; on *= kO;
      }
      // erken yansımalar: duvarlardan 6–9 ayrık yansıma, ilk ~90 ms (avluda yalnızca cephe)
      const taps = z === 'avlu' ? 3 : 8;
      for (let k = 0; k < taps; k++) { const at = p0 + Math.floor(sr * (0.004 + Math.random() * (z === 'galeri' ? 0.04 : 0.085))); if (at < len) d[at] += (Math.random() < 0.5 ? -1 : 1) * (0.9 - k * 0.08); }
    }
    return ir;
  }
  /** Bir uğultu sesi: gürültü → iki formant → hece zarfıyla kısılan kazanç → stereo konum */
  private talker(f1: number, f2: number, pan: number) {
    const ctx = this.ctx!, er = 22050, len = er * 9,   // 22,05 kHz: eski Safari daha düşük örnekleme hızını kabul etmez
      env = ctx.createBuffer(1, len, er), d = env.getChannelData(0);
    let i = 0;
    while (i < len) {   // cümle: 4–12 hece, sonra 0,4–1,6 sn sessizlik
      const syl = 4 + Math.floor(Math.random() * 9);
      for (let k = 0; k < syl && i < len; k++) { const L = Math.floor(er * (0.12 + Math.random() * 0.16)), A = 0.5 + Math.random() * 0.5; for (let j = 0; j < L && i < len; j++, i++) d[i] = A * Math.sin((Math.PI * j) / L) ** 2; }
      i += Math.floor(er * (0.4 + Math.random() * 1.2));
    }
    const src = ctx.createBufferSource(); src.buffer = this.white; src.loop = true; src.start(0, Math.random() * 1.8);
    const g = ctx.createGain(); g.gain.value = 0;
    for (const [f, q, a] of [[f1, 4, 1], [f2, 6, 0.45]] as const) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const ga = ctx.createGain(); ga.gain.value = a; src.connect(b).connect(ga).connect(g); }
    const e = ctx.createBufferSource(); e.buffer = env; e.loop = true; e.playbackRate.value = 0.85 + Math.random() * 0.3; e.connect(g.gain); e.start(0, Math.random() * 8);
    const pn = ctx.createStereoPanner(); pn.pan.value = pan; g.connect(pn).connect(this.crowd!);
  }
  /** Kısa gürültü patlaması: filtre + zarf; `wet` = yankıya gönderme miktarı */
  private burst(o: { f: number; q?: number; type?: BiquadFilterType; amp: number; dur: number; at?: number; rate?: number; wet?: number; pan?: number; buf?: AudioBuffer | null; attack?: number }) {
    const ctx = this.ctx; if (!ctx || !this.master || !this.send) return; const t = ctx.currentTime + (o.at ?? 0), s = ctx.createBufferSource();
    s.buffer = o.buf ?? this.white; s.playbackRate.value = o.rate ?? 1;
    const fl = ctx.createBiquadFilter(); fl.type = o.type ?? 'bandpass'; fl.frequency.value = o.f; fl.Q.value = o.q ?? 1;
    const g = ctx.createGain(), atk = o.attack ?? Math.min(0.006, o.dur * 0.2);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.amp, t + atk); g.gain.exponentialRampToValueAtTime(0.0008, t + o.dur);
    let out: AudioNode = g;
    if (o.pan) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); out = p; }
    s.connect(fl).connect(g); out.connect(this.master);
    if (o.wet) { const w = ctx.createGain(); w.gain.value = o.wet; out.connect(w).connect(this.send); }
    s.start(t, Math.random() * 1.5); s.stop(t + o.dur + 0.05);
  }
  /** Adım sesi: zemine göre; koşarken daha sert ve kısa */
  footstep(surface: Surface = 'mermer', run = false) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const side = (this.foot ^= 1) ? 0.12 : -0.12, v = 0.9 + Math.random() * 0.2, k = run ? 1.35 : 1, sh = run ? 0.85 : 1, fr = (run ? 1.08 : 1) * (0.94 + Math.random() * 0.12);
    if (surface === 'hali') {        // halı: boğuk gümleme, çok az yankı
      this.burst({ f: 180 * fr, type: 'lowpass', q: 0.7, amp: 1.3 * v * k, dur: 0.12 * sh, wet: 0.12, pan: side, buf: this.brown, rate: 2 });
      this.burst({ f: 900 * fr, type: 'lowpass', q: 0.5, amp: 0.06 * v * k, dur: 0.16 * sh, at: 0.015, wet: 0.08, pan: side });
    } else if (surface === 'mermer') { // mermer: topuk tıkı + gövde, uzun yankı
      this.burst({ f: 2700 * fr, q: 2.2, amp: 0.9 * v * k, dur: 0.035, wet: 1, pan: side });
      this.burst({ f: 430 * fr, q: 1.3, amp: 1.3 * v * k, dur: 0.09 * sh, at: 0.004, wet: 0.8, pan: side, buf: this.brown, rate: 3 });
      if (run) this.burst({ f: 1500, q: 0.8, amp: 0.04, dur: 0.08, at: 0.05, wet: 0.5, pan: side });   // koşarken taban sürtmesi
    } else if (surface === 'tas') {  // avlu taşı: kuru tık + taneli sürtme
      this.burst({ f: 1900 * fr, q: 1.6, amp: 0.16 * v * k, dur: 0.04, wet: 0.5, pan: side });
      this.burst({ f: 330 * fr, q: 1.1, amp: 0.32 * v * k, dur: 0.1 * sh, at: 0.004, wet: 0.35, pan: side, buf: this.brown, rate: 3 });
      this.burst({ f: 3200, type: 'highpass', q: 0.6, amp: 0.025 * v * k, dur: 0.08, at: 0.02, pan: side });
    } else {                         // çim: yumuşak hışırtı + hafif gümleme
      this.burst({ f: 2600 * fr, type: 'highpass', q: 0.5, amp: 0.14 * v * k, dur: 0.16 * sh, attack: 0.02, wet: 0.05, pan: side });
      this.burst({ f: 160, type: 'lowpass', q: 0.7, amp: 0.3 * v * k, dur: 0.09, pan: side, buf: this.brown, rate: 2 });
    }
  }
  /** Rastgele ortam olayları: kuşlar/güvercin (dışarı), fısıltı ve uzak adımlar (içeri) */
  private events() {
    const ctx = this.ctx; if (!ctx || ctx.state !== 'running' || this.muted) return;
    const z = this.zone, inside = z !== 'avlu', r = Math.random;
    if (!inside || z === 'narteks') { if (r() < 0.35) this.chirp(); if (!inside && r() < 0.05) this.coo(); }
    if (inside && r() < (this.duck ? 0.06 : 0.16)) this.whisper();
    if (r() < 0.06) {   // uzaktan başka bir ziyaretçinin adımları (mermer/taş zeminde duyulur)
      const surf: Surface = inside ? 'mermer' : 'tas', pan = r() * 1.4 - 0.7, n = 3 + Math.floor(r() * 4), amp = inside ? 0.05 : 0.04;
      for (let i = 0; i < n; i++) this.burst({ f: surf === 'mermer' ? 2300 : 1700, q: 1.6, amp, dur: 0.04, at: i * 0.5 + r() * 0.05, wet: inside ? 1.4 : 0.4, pan });
    }
  }
  private whisper() {
    const pan = Math.random() * 1.6 - 0.8, n = 2 + Math.floor(Math.random() * 4), f = 2600 + Math.random() * 1400;
    for (let i = 0; i < n; i++) this.burst({ f: f * (0.9 + Math.random() * 0.2), q: 1.4, amp: 0.025 + Math.random() * 0.02, dur: 0.16 + Math.random() * 0.12, at: i * 0.22, attack: 0.05, wet: 1.2, pan });
  }
  /** Serçe benzeri cıvıltı: hızlı frekans süpürmeli birkaç kısa nota */
  private chirp() {
    const ctx = this.ctx!, out = this.bus.birds, t0 = ctx.currentTime + Math.random() * 0.4, pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(out);
    const n = 2 + Math.floor(Math.random() * 5), base = 2800 + Math.random() * 1800, gap = 0.07 + Math.random() * 0.08, a = 0.012 + Math.random() * 0.018;
    for (let i = 0; i < n; i++) {
      const t = t0 + i * gap, o = ctx.createOscillator(), g = ctx.createGain(), f = base * (0.9 + Math.random() * 0.25), up = Math.random() < 0.5;
      o.frequency.setValueAtTime(up ? f * 0.75 : f * 1.2, t); o.frequency.exponentialRampToValueAtTime(up ? f * 1.2 : f * 0.8, t + 0.05);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.06);
      o.connect(g).connect(pan); o.start(t); o.stop(t + 0.07);
    }
  }
  /** Güvercin: alçak, titreşimli "guu-ruu" (avlu) */
  private coo() {
    const ctx = this.ctx!, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), tr = ctx.createOscillator(), tg = ctx.createGain(), p = ctx.createStereoPanner();
    o.type = 'sine'; o.frequency.setValueAtTime(400, t); o.frequency.linearRampToValueAtTime(330, t + 0.9);
    tr.frequency.value = 22; tg.gain.value = 0.01; tr.connect(tg).connect(g.gain);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.02, t + 0.12); g.gain.setValueAtTime(0.02, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0005, t + 1);
    p.pan.value = Math.random() * 1.2 - 0.6; o.connect(g).connect(p).connect(this.bus.birds);
    o.start(t); tr.start(t); o.stop(t + 1.05); tr.stop(t + 1.05);
  }
  chime() { const ctx = this.ctx; if (!ctx || !this.master || !this.send) return; const t = ctx.currentTime; [392, 587.3].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t + i * 0.15); g.gain.linearRampToValueAtTime(0.06, t + i * 0.15 + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.15 + 2.2); o.connect(g); g.connect(this.master!); g.connect(this.send!); o.start(t + i * 0.15); o.stop(t + i * 0.15 + 2.3); }); }
  setZone(z: Zone, now = false) {
    this.zone = z; const ctx = this.ctx; if (!ctx) return; const t = ctx.currentTime, tc = now ? 0.01 : 0.45;
    for (const k of Object.keys(this.verbs) as Zone[]) this.verbs[k].send.gain.setTargetAtTime(k === z ? 1 : 0, t, tc);
    const a = ambience(z);
    for (const k of ['wind', 'city', 'leaves', 'birds', 'crowdWet'] as const) this.bus[k].gain.setTargetAtTime(a[k], t, now ? 0.01 : 0.9);
    this.bus.crowdDry.gain.setTargetAtTime(a.crowdDry, t, now ? 0.01 : 0.9);
    this.crowd?.gain.setTargetAtTime(this.duck ? 0.5 : 1, t, 0.6);
    this.water(this.lastWater, now);
  }
  private lastWater = 999;
  private water(d: number, now = false) {
    if (!this.ctx) return; const z = this.zone;
    const g = z === 'avlu' ? 0.04 + 0.3 * Math.max(0, 1 - d / 38) ** 2 : z === 'narteks' ? 0.025 : 0.004;   // şadırvan avluda
    this.bus.water.gain.setTargetAtTime(g, this.ctx.currentTime, now ? 0.01 : 0.6);
  }
  /** Oyuncu konumu (her kare çağrılabilir; ~4 Hz işlenir): şadırvana uzaklıkla su sesi */
  setListener(x: number, z: number) {
    const ctx = this.ctx; if (!ctx) return; const t = ctx.currentTime; if (t - this.lastL < 0.25) return; this.lastL = t;
    this.lastWater = Math.hypot(x - SADIRVAN.x, z - SADIRVAN.z); this.water(this.lastWater);
  }
  /** Rehber konuşurken ortam uğultusunu kıs */
  setDuck(on: boolean) { this.duck = on; if (this.ctx && this.crowd) this.crowd.gain.setTargetAtTime(on ? 0.5 : 1, this.ctx.currentTime, 0.6); }
  setMusic(on: boolean) { if (this.ctx && this.music) this.music.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 1.5); }
  setMuted(m: boolean) { this.muted = m; if (m) this.hush(); if (this.ctx && this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.2); }
  speak(text: string) { if (this.muted) return; speakTr(text, { gender: 'female', rate: 0.95 }); } // Elif Hoca: kadın sesi
  hush() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  /** Hata ayıklama: çıkış seviyesi (RMS, dBFS) — yalnızca ?debug ile kullanılır */
  meter() {
    const ctx = this.ctx; if (!ctx || !this.master) return null;
    const an = ctx.createAnalyser(); an.fftSize = 2048; this.master.connect(an); const buf = new Float32Array(an.fftSize);
    return () => { an.getFloatTimeDomainData(buf); let s = 0, pk = 0; for (let i = 0; i < buf.length; i++) { const v = buf[i]; s += v * v; pk = Math.max(pk, Math.abs(v)); } return { rmsDb: 10 * Math.log10(s / buf.length + 1e-12), peak: pk, state: ctx.state }; };
  }
  dispose() {
    this.timers.forEach(clearInterval); this.timers = []; this.later.forEach(clearTimeout); this.later = []; this.hush();
    if (this.onVis) document.removeEventListener('visibilitychange', this.onVis); this.onVis = null;
    void this.ctx?.close(); this.ctx = null; this.master = null; this.send = null; this.crowd = null; this.music = null;
    this.verbs = {} as never; this.bus = {} as never; this.lastL = 0; this.lastWater = 999;
  }
}
export const hagiaAudio = new HagiaAudio();
export { RT as REVERB_SECONDS };
