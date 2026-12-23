/**
 * Galata Kulesi — kat bazlı ses. Hepsi Web Audio ile sentezlenir (ses dosyası yok, 0 bayt):
 *   meydan  : kalabalık uğultusu (yavaşça dalgalanan süzülmüş gürültü), martılar, arada sokak müziğinden birkaç nota
 *   zindan  : seyrek su damlaları + taşın alçak uğultusu
 *   merdiven: her basamakta ayak sesi (yankılı), sahanlıkta nefes, pencerelerden hafif rüzgâr
 *   sergi   : sakin oda tonu
 *   teras   : rüzgâr + martılar (yerleri Martilar.tsx'ten; uzaklığa ve yöne göre)
 * Katlar arasında 1,5 sn'lik çapraz geçiş yapılır. Sesli anlatım yoktur; metinler ekranda okunur.
 */
export type Floor = 'giris' | 'meydan' | 'zindan' | 'merdiven' | 'sergi' | 'teras';
type Layer = 'drone' | 'drips' | 'wind' | 'room' | 'gulls' | 'crowd' | 'music';

const MIX: Record<Floor, Partial<Record<Layer, number>>> = {
  giris: { wind: 0.25, drone: 0.15, gulls: 0.6 },
  meydan: { crowd: 0.9, gulls: 0.8, wind: 0.08, music: 0.5 },
  zindan: { drone: 0.5, drips: 1 },
  merdiven: { drone: 0.2, wind: 0.18 },
  sergi: { room: 0.6, wind: 0.05 },
  teras: { wind: 0.7, gulls: 1 },
};

class GalataAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private layers = {} as Record<Layer, GainNode>;
  private noise: AudioBuffer | null = null;
  private timers: ReturnType<typeof setInterval>[] = [];
  private floor: Floor = 'giris';
  muted = false;

  /** Tarayıcılar sesi ancak bir kullanıcı hareketinden sonra açar: ilk dokunuşta çağrılır */
  unlock() {
    if (this.ctx) { void this.ctx.resume(); return; }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.7; this.master.connect(ctx.destination);
    // kuleye uygun uzun, taş yankısı: üstel sönen gürültüden oluşturulan dürtü yanıtı
    const ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
    this.reverb = ctx.createConvolver(); this.reverb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.35; this.reverb.connect(wet).connect(this.master);
    const len = ctx.sampleRate * 2; this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const nd = this.noise.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; nd[i] = last * 3.5; }

    for (const name of ['drone', 'drips', 'wind', 'room', 'gulls', 'crowd', 'music'] as Layer[]) {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(this.master); if (name !== 'crowd') g.connect(this.reverb); this.layers[name] = g;
    }
    this.loopNoise(this.layers.wind, 'lowpass', 420, 0.7, 0.08, 220);
    this.loopNoise(this.layers.room, 'bandpass', 250, 0.5);
    // kalabalık: iki bant (gövde + konuşma "formant"ı); genlik ve formant yavaşça dalgalanır → uğultu, tek tek kelime yok
    for (const [f, q, wob, lfoHz, lfoAmt] of [[480, 0.7, 0.11, 0.6, 120], [1150, 2.5, 0.23, 1.7, 380]] as const) {
      const w = ctx.createGain(); w.gain.value = 0.55; w.connect(this.layers.crowd); this.loopNoise(w, 'bandpass', f, q, lfoHz, lfoAmt);
      const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = wob; og.gain.value = 0.3; o.connect(og).connect(w.gain); o.start();
    }
    for (const f of [55, 82.4]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f; og.gain.value = 0.08; o.connect(og).connect(this.layers.drone); o.start(); }
    this.timers.push(setInterval(() => Math.random() < 0.55 && this.drip(), 700));
    this.timers.push(setInterval(() => this.floor === 'meydan' && Math.random() < 0.4 && this.tune(), 2600));
    this.setFloor(this.floor, 0.1);
  }

  private loopNoise(out: GainNode, type: BiquadFilterType, f: number, q: number, lfoHz = 0, lfoAmt = 0) {
    const ctx = this.ctx!, s = ctx.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = f; flt.Q.value = q; s.connect(flt).connect(out); s.start();
    if (lfoHz) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = lfoHz; g.gain.value = lfoAmt; o.connect(g).connect(flt.frequency); o.start(); }
  }
  private drip() {
    const ctx = this.ctx; if (!ctx) return;
    const t = ctx.currentTime, f = 1100 + Math.random() * 900, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.1);
    g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(this.layers.drips); o.start(t); o.stop(t + 0.25);
  }
  /**
   * Martı sesi. uzaklik (m) sesi kısar ve tizini keser, yon −1 (sol) … 1 (sağ). urkek: kısa "kek-kek"; değilse tek tek uzun
   * "kiyov"lar ya da hızlanan uzun çağrı. Kaynak testere dalgadır; iki süzgeç boğaz tınısını, hızlı genlik titremesi cızırtısını verir.
   */
  marti(uzaklik: number, yon: number, urkek: boolean) {
    const ctx = this.ctx; if (!ctx || ctx.state !== 'running') return;
    const g0 = ctx.createGain(), hava = ctx.createBiquadFilter(), pan = ctx.createStereoPanner(), t = ctx.currentTime + 0.02; g0.gain.value = Math.min(0.6, 4.6 / (6 + uzaklik)); hava.type = 'lowpass'; hava.frequency.value = Math.max(1800, 9000 - uzaklik * 90); pan.pan.value = Math.max(-0.9, Math.min(0.9, yon)); g0.connect(hava).connect(pan).connect(this.layers.gulls);
    const ses = 0.92 + Math.random() * 0.2, uzun = !urkek && Math.random() < 0.35, n = urkek ? 3 + Math.floor(Math.random() * 3) : uzun ? 6 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 2); let s = t;
    for (let i = 0; i < n; i++) {
      const L = urkek ? 0.09 : uzun ? Math.max(0.17, 0.5 - i * 0.07) : 0.42 + Math.random() * 0.15, tepe = (urkek ? 1050 : uzun ? 1180 - i * 18 : 1120) * ses, o = ctx.createOscillator(), zarf = ctx.createGain(), titre = ctx.createOscillator(), tg = ctx.createGain(), am = ctx.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(tepe * 0.6, s); o.frequency.exponentialRampToValueAtTime(tepe, s + L * 0.28); o.frequency.setValueAtTime(tepe, s + L * 0.45); o.frequency.exponentialRampToValueAtTime(tepe * (urkek ? 0.8 : 0.62), s + L);
      titre.frequency.value = 62 + Math.random() * 16; tg.gain.value = 0.28; am.gain.value = 0.72; titre.connect(tg).connect(am.gain);
      zarf.gain.setValueAtTime(0.0001, s); zarf.gain.exponentialRampToValueAtTime(1, s + L * 0.16); zarf.gain.setValueAtTime(0.9, s + L * 0.55); zarf.gain.exponentialRampToValueAtTime(0.001, s + L);
      for (const [f, q, k] of [[1500, 2.2, 0.8], [2900, 3.5, 0.5]]) { const b = ctx.createBiquadFilter(), bg = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f * ses; b.Q.value = q; bg.gain.value = k; o.connect(b).connect(bg).connect(am); }
      am.connect(zarf).connect(g0); o.start(s); titre.start(s); o.stop(s + L + 0.02); titre.stop(s + L + 0.02);
      s += L + (urkek ? 0.06 : uzun ? Math.max(0.05, 0.13 - i * 0.012) : 0.35);
    }
  }

  /** Uzaktan sokak müziği izlenimi: hicaz dizisinden birkaç kısa, telli çalgı benzeri nota (yalnızca meydanda çalınır) */
  private tune() {
    const ctx = this.ctx; if (!ctx) return;
    const t = ctx.currentTime, scale = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25], n = 3 + Math.floor(Math.random() * 4);
    let k = Math.floor(Math.random() * scale.length);
    for (let i = 0; i < n; i++) {
      k = Math.max(0, Math.min(scale.length - 1, k + Math.round(Math.random() * 2 - 1)));
      const s = t + i * 0.24, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = scale[k];
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.03, s + 0.01); g.gain.exponentialRampToValueAtTime(0.001, s + 0.5);
      o.connect(g).connect(this.layers.music); o.start(s); o.stop(s + 0.52);
    }
  }

  /** Kat değişince katmanları çapraz geçişle karıştır */
  setFloor(floor: Floor, fade = 1.5) {
    this.floor = floor;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const name of Object.keys(this.layers) as Layer[]) this.layers[name].gain.setTargetAtTime(MIX[floor][name] ?? 0, t, fade / 3);
  }

  /** Merdivende basamak: kısa, yankılı taş tıkırtısı; "tam" vuruşta biraz daha parlak */
  footstep(bright = false) {
    const ctx = this.ctx; if (!ctx || !this.noise || !this.master) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = this.noise; s.playbackRate.value = 3 + Math.random();
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = bright ? 900 : 600; f.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    s.connect(f).connect(g); g.connect(this.master); g.connect(this.reverb!); s.start(t, Math.random()); s.stop(t + 0.14);
  }
  /** Vuruş tıkı (merdiven ritmi): çok kısa, alçak sesli */
  tick(accent = false) {
    const ctx = this.ctx; if (!ctx || !this.master) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = accent ? 660 : 440;
    g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.08);
  }
  /** Nefes: süre boyunca yükselen, yumuşak süzülmüş gürültü */
  breath(seconds: number) {
    const ctx = this.ctx; if (!ctx || !this.noise || !this.master) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1100, t + seconds);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + seconds * 0.8); g.gain.linearRampToValueAtTime(0, t + seconds + 0.6);
    s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + seconds + 0.7);
  }
  chime() {
    const ctx = this.ctx; if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    [587.33, 739.99, 880].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f;
      g.gain.setValueAtTime(0, t + i * 0.1); g.gain.linearRampToValueAtTime(0.1, t + i * 0.1 + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.1 + 1.4);
      o.connect(g); g.connect(this.master!); g.connect(this.reverb!); o.start(t + i * 0.1); o.stop(t + i * 0.1 + 1.5);
    });
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.2);
  }
  dispose() {
    this.timers.forEach(clearInterval); this.timers = [];
    void this.ctx?.close(); this.ctx = null; this.master = null; this.reverb = null; this.layers = {} as Record<Layer, GainNode>;
  }
}
export const galataAudio = new GalataAudio();
