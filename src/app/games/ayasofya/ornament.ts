/**
 * Ayasofya iç mekân bezemeleri: canvas ile üretilen dokular (dosya indirilmez).
 *  - revetment: alt duvarların çerçeveli mermer kaplaması (kitap açılımı damarlı levhalar, koyu bordürler, üstte friz)
 *  - ochre: üst duvarların aşı boyalı sıvası (soluk geometrik bezeme, lekeler)
 *  - roundel: hat levhası (yeşil zemin, altın çerçeve, altın yazı). Yazı sistemdeki Arapça yazı tipiyle çizilir; özgün hat değildir.
 *  - medallion: kubbe tepesindeki madalyon (Nur suresinden ayet; yine sade yazı tipi)
 *  - seraph: pandantiflerdeki altı kanatlı serafim (stilize)
 */
import * as THREE from 'three';

const ARABIC = "'Amiri','Scheherazade New','Noto Naskh Arabic','Geeza Pro','Traditional Arabic','Times New Roman',serif";
function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
function finish(c: HTMLCanvasElement, repeat = true) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Damarlı mermer levha: kitap açılımı (sol yarı sağın aynası) */
function slab(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, base: string, vein: string, r: () => number) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = base; g.fillRect(x, y, w, h);
  const seed = Math.floor(r() * 1e6) + 1;
  const half = (mirror: boolean) => {
    const q = rng(seed); g.save(); g.translate(x + w / 2, y); if (mirror) g.scale(-1, 1);
    for (let i = 0; i < 26; i++) {   // damarlar: ortadan dışa doğru kıvrılan ince çizgiler
      g.strokeStyle = vein; g.globalAlpha = 0.08 + q() * 0.22; g.lineWidth = 0.6 + q() * 2.2;
      const y0 = q() * h; g.beginPath(); g.moveTo(0, y0);
      g.bezierCurveTo(w * 0.15 * q(), y0 + (q() - 0.5) * h * 0.4, w * 0.35 * q(), y0 + (q() - 0.5) * h * 0.6, w / 2, y0 + (q() - 0.5) * h * 0.8); g.stroke();
    }
    g.restore();
  };
  half(false); half(true);
  g.globalAlpha = 1;
  const grd = g.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.7); grd.addColorStop(0, 'rgba(255,255,255,0.06)'); grd.addColorStop(1, 'rgba(0,0,0,0.18)');
  g.fillStyle = grd; g.fillRect(x, y, w, h); g.restore();
}

let _rev: THREE.CanvasTexture | null = null;
/** Mermer kaplama: 6 m genişlik × 13 m yükseklik (zeminden galeri silmesine): koyu süpürgelik, uzun ana levhalar (1,5 m),
 *  porfir şerit, üst sıra kısa levhalar, friz. Bordürler ince ve orta tonda; levhalar kitap açılımı damarlı. uv: [6, 13] */
export function revetmentTexture() {
  if (_rev) return _rev;
  const W = 1024, H = 2048, [c, g] = canvas(W, H), r = rng(5), Y = (m: number) => H - (m / 13) * H;   // m: zeminden yükseklik
  g.fillStyle = '#4f554c'; g.fillRect(0, 0, W, H);
  const tones: [string, string][] = [['#8e8c82', '#4a4d45'], ['#7f877e', '#3c463e'], ['#9a9283', '#5a5044'], ['#868b82', '#454b42'], ['#948a7c', '#5b5045']];
  const row = (y0: number, y1: number, n: number, k: number) => {
    const gap = W * 0.008, w = (W - gap * (n + 1)) / n, top = Y(y1), h = Y(y0) - top;
    for (let i = 0; i < n; i++) { const [b, v] = tones[(i + k) % tones.length], x = gap + i * (w + gap); g.fillStyle = '#b5ae9c'; g.fillRect(x - 2, top - 2, w + 4, h + 4); slab(g, x, top, w, h, b, v, r); }
  };
  g.fillStyle = '#26382f'; g.fillRect(0, Y(0.9), W, Y(0) - Y(0.9));          // süpürgelik: koyu yeşil
  row(1.0, 8.4, 4, 0);
  g.fillStyle = '#5e2c2a'; g.fillRect(0, Y(8.75), W, Y(8.45) - Y(8.75));     // porfir şerit
  row(8.85, 11.9, 4, 2);
  g.fillStyle = '#2f4237'; g.fillRect(0, Y(12.5), W, Y(12.0) - Y(12.5));     // friz
  g.fillStyle = '#c9b98f'; g.fillRect(0, Y(12.62), W, 4);
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)'; g.fillRect(r() * W, r() * H, 1.5, 1.5); }
  return (_rev = finish(c));
}

let _ochre: THREE.CanvasTexture | null = null;
/** Üst duvarların aşı boyalı sıvası: 8 m'lik karo; soluk Osmanlı kalem işi (baklava ızgara, rozetler), lekeler */
export function ochreTexture() {
  if (_ochre) return _ochre;
  const N = 1024, [c, g] = canvas(N, N), r = rng(17);
  g.fillStyle = '#a07b45'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 110; i++) {   // büyük lekeler (nem, yıpranma)
    const x = r() * N, y = r() * N, rr = 40 + r() * 200, gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, r() < 0.5 ? 'rgba(70,45,20,0.16)' : 'rgba(210,175,110,0.13)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  g.strokeStyle = 'rgba(70,40,18,0.1)'; g.lineWidth = 2; const k = N / 4;                   // baklava ızgara
  for (let i = -8; i <= 16; i++) { g.beginPath(); g.moveTo(i * k, 0); g.lineTo(i * k + N, N); g.stroke(); g.beginPath(); g.moveTo(i * k, 0); g.lineTo(i * k - N, N); g.stroke(); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {                                // kesişimlerde soluk rozet
    const x = (i + 0.5) * k, y = (j + 0.5) * k; g.fillStyle = 'rgba(120,70,30,0.08)'; g.beginPath(); g.arc(x, y, k * 0.16, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(215,180,105,0.1)'; for (let p = 0; p < 8; p++) { const a = (p / 8) * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * k * 0.1, y + Math.sin(a) * k * 0.1, k * 0.05, k * 0.022, a, 0, Math.PI * 2); g.fill(); }
  }
  for (let i = 0; i < 30000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,240,200,0.05)' : 'rgba(40,20,5,0.06)'; g.fillRect(r() * N, r() * N, 2, 2); }
  return (_ochre = finish(c));
}

/** Hat levhaları: Allah, Muhammed, dört halife, Hasan, Hüseyin */
export const ROUNDEL_NAMES = ['الله', 'محمد', 'أبو بكر', 'عمر', 'عثمان', 'علي', 'الحسن', 'الحسين'] as const;
/** Yeşil zeminli, altın çerçeveli levha dokusu (dairenin dışı saydam) */
export function roundelTexture(text: string, res = 1024) {
  const [c, g] = canvas(res, res), m = res / 2;
  const disc = (rad: number, fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); g.arc(m, m, rad, 0, Math.PI * 2); g.fill(); };
  const gold = g.createLinearGradient(0, 0, res, res); gold.addColorStop(0, '#f2d27a'); gold.addColorStop(0.5, '#b9892f'); gold.addColorStop(1, '#f0cf73');
  disc(m * 0.995, gold); disc(m * 0.93, '#5b3d16'); disc(m * 0.915, gold);                // çift altın çerçeve
  const green = g.createRadialGradient(m, m * 0.8, m * 0.1, m, m, m * 0.9); green.addColorStop(0, '#2f6247'); green.addColorStop(1, '#173826'); disc(m * 0.88, green);
  g.fillStyle = gold; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  const size = text.length > 4 ? res * 0.3 : res * 0.42; g.font = `bold ${size}px ${ARABIC}`;
  const w = g.measureText(text).width, s = Math.min(1, (res * 0.62) / w);
  g.save(); g.translate(m, m * 1.04); g.scale(s, s); g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = res * 0.01; g.fillText(text, 0, 0); g.restore();
  return finish(c, false);
}

/** Kubbe madalyonu: "Allah göklerin ve yerin nurudur" (Nur 35) — lacivert zemin, altın yazı ve kuşaklar */
export function medallionTexture(res = 1024) {
  const [c, g] = canvas(res, res), m = res / 2;
  const disc = (rad: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.arc(m, m, rad, 0, Math.PI * 2); g.fill(); };
  disc(m, '#d4a548'); disc(m * 0.95, '#162038'); disc(m * 0.9, '#d4a548'); disc(m * 0.875, '#101a30');
  g.strokeStyle = '#c9983c'; g.lineWidth = res * 0.006;                                   // ışınsal ince süsleme
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; g.beginPath(); g.moveTo(m + Math.cos(a) * m * 0.62, m + Math.sin(a) * m * 0.62); g.lineTo(m + Math.cos(a) * m * 0.86, m + Math.sin(a) * m * 0.86); g.stroke(); }
  disc(m * 0.6, '#101a30'); g.lineWidth = res * 0.008; g.beginPath(); g.arc(m, m, m * 0.6, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#e2b955'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  const lines = ['اللّٰهُ نُورُ', 'السَّمٰوَاتِ', 'وَالْأَرْضِ'];
  lines.forEach((t, i) => { g.font = `bold ${res * 0.11}px ${ARABIC}`; const w = g.measureText(t).width, s = Math.min(1, (res * 0.82) / w); g.save(); g.translate(m, m + (i - 1) * res * 0.135); g.scale(s, s); g.fillText(t, 0, 0); g.restore(); });
  return finish(c, false);
}

/** Pandantif serafimi: altı kanat (üç çift), ortada yüz; altın zemin üzerine boyalı (dış kısım saydam) */
export function seraphTexture(res = 512) {
  const [c, g] = canvas(res, res), m = res / 2;
  const wing = (a: number, len: number, col: string) => {
    g.save(); g.translate(m, m); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(len * 0.25, -len * 0.22, len * 0.75, -len * 0.2, len, -len * 0.05); g.bezierCurveTo(len * 0.7, len * 0.12, len * 0.3, len * 0.16, 0, 0); g.fill();
    g.strokeStyle = 'rgba(240,215,150,0.55)'; g.lineWidth = res * 0.006;                   // tüy çizgileri
    for (let i = 1; i < 6; i++) { const t = i / 6; g.beginPath(); g.moveTo(len * t * 0.9, -len * 0.14 * Math.sin(t * Math.PI)); g.lineTo(len * t * 0.9 + len * 0.08, len * 0.06); g.stroke(); }
    g.restore();
  };
  const L = res * 0.48;
  for (const s of [-1, 1]) {
    wing(s > 0 ? -0.6 : Math.PI + 0.6, L, '#3a4a6e');            // üst çift (mavi)
    wing(s > 0 ? 0.05 : Math.PI - 0.05, L * 0.95, '#6d3b3b');     // orta çift (kızıl)
    wing(s > 0 ? 0.75 : Math.PI - 0.75, L * 0.9, '#3f5a48');      // alt çift (yeşil)
  }
  g.fillStyle = '#e1c4a0'; g.beginPath(); g.ellipse(m, m, res * 0.055, res * 0.07, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#d8b25a'; g.lineWidth = res * 0.012; g.beginPath(); g.arc(m, m, res * 0.09, 0, Math.PI * 2); g.stroke();
  return finish(c, false);
}
