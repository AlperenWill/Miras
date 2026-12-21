/**
 * Ayasofya iç mekân bezemeleri: canvas ile üretilen dokular (dosya indirilmez).
 *  - revetment: alt duvarların çerçeveli mermer kaplaması (kitap açılımı damarlı levhalar, koyu bordürler, üstte friz)
 *  - ochre: üst duvarların aşı boyalı sıvası (soluk geometrik bezeme, lekeler)
 *  - roundel: hat levhası (yeşil zemin, altın çerçeve, altın yazı). Yazı sistemdeki Arapça yazı tipiyle çizilir; özgün hat değildir.
 *  - medallion: kubbe tepesindeki madalyon (Nur suresinden ayet; yine sade yazı tipi)
 *  - seraph: pandantiflerdeki altı kanatlı serafim (stilize)
 */
import * as THREE from 'three';
import { ALLAH_PATH, MUHAMMAD_PATH, ROUNDEL_FONT_PATHS, ROUNDEL_PATH_SIZE } from './roundelPaths';

const ARABIC = "'Amiri','Scheherazade New','Noto Naskh Arabic','Geeza Pro','Traditional Arabic','Times New Roman',serif";
function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
function finish(c: HTMLCanvasElement, repeat = true) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Damarlı mermer levha, kitap açılımı: dalgalı, sık, paralel damarlar (Prokonnesos / Tesalya mermeri gibi) */
function slab(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, base: string, vein: string, r: () => number, dense = 1) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = base; g.fillRect(x, y, w, h);
  const seed = Math.floor(r() * 1e6) + 1, n = Math.round(34 * dense);
  for (const mirror of [false, true]) {
    const q = rng(seed); g.save(); g.translate(x + w / 2, y); if (mirror) g.scale(-1, 1);
    const ph = [q() * 6, q() * 6, q() * 6], amp = h * (0.03 + q() * 0.05);
    for (let i = 0; i < n; i++) {
      const y0 = (i / n) * h * 1.3 - h * 0.15 + q() * h * 0.02;
      g.strokeStyle = vein; g.globalAlpha = 0.12 + q() * 0.35; g.lineWidth = 0.5 + q() * q() * 4;
      g.beginPath();
      for (let k = 0; k <= 24; k++) {
        const t = k / 24, xx = t * (w / 2 + 2);
        const yy = y0 + Math.sin(t * 5 + ph[0] + i * 0.13) * amp + Math.sin(t * 13 + ph[1] + i * 0.31) * amp * 0.35 + t * t * h * 0.12 * Math.sin(ph[2] + i * 0.07);
        if (k === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy);
      }
      g.stroke();
    }
    g.restore();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 6; i++) {   // bulutsu ton farkları
    const cx = x + r() * w, cy = y + r() * h, rr = Math.max(w, h) * (0.2 + r() * 0.4), gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr);
    gr.addColorStop(0, r() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  }
  g.restore();
}
/** Benekli taş (alt sıra bloklar, breş) */
function speckled(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, base: string, r: () => number) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let i = 0; i < w * h / 60; i++) { const s = 1 + r() * r() * 7; g.fillStyle = r() < 0.6 ? `rgba(60,50,40,${0.1 + r() * 0.3})` : `rgba(255,245,225,${0.08 + r() * 0.2})`; g.beginPath(); g.ellipse(x + r() * w, y + r() * h, s, s * (0.5 + r()), r() * 3, 0, Math.PI * 2); g.fill(); }
  g.restore();
}
/** Oyma (dantel gibi) gri taş şerit: kıvrık dal + palmet tekrarı */
function lace(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, dark = '#3f4140', light = '#9c9b94') {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = light; g.fillRect(x, y, w, h);
  const step = h * 1.1; g.strokeStyle = dark; g.fillStyle = dark; g.lineWidth = Math.max(1, h * 0.07);
  for (let cx = x - step; cx < x + w + step; cx += step) {
    g.beginPath(); g.arc(cx, y + h / 2, h * 0.3, 0, Math.PI * 2); g.stroke();                                   // kıvrım
    g.beginPath(); g.moveTo(cx + h * 0.3, y + h / 2); g.quadraticCurveTo(cx + step / 2, y + h * 0.05, cx + step - h * 0.3, y + h / 2); g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + step / 2, y + h / 2 + s * h * 0.22, h * 0.12, h * 0.06, 0, 0, Math.PI * 2); g.fill(); }   // yaprak
    g.beginPath(); g.arc(cx, y + h / 2, h * 0.08, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y, w, Math.max(1, h * 0.06)); g.fillRect(x, y + h - Math.max(1, h * 0.06), w, Math.max(1, h * 0.06));
  g.restore();
}

let _rev: THREE.CanvasTexture | null = null;
/** Mermer kaplama (fotoğraflara göre): 6 m × 13 m karo. Altta açık renkli benekli bloklar; ortada uzun gri-yeşil damarlı
 *  levhalar arasında dar mor porfir panolar, hepsi oymalı gri bordürle çerçeveli; üstte ikinci sıra ve dantel friz. uv: [6, 13] */
export function revetmentTexture() {
  if (_rev) return _rev;
  const W = 1024, H = 2048, [c, g] = canvas(W, H), r = rng(5), Y = (m: number) => H - (m / 13) * H, X = (m: number) => (m / 6) * W;
  g.fillStyle = '#8d8d85'; g.fillRect(0, 0, W, H);
  // alt sıra: krem / bej benekli bloklar
  speckled(g, 0, Y(0.35), W, Y(0) - Y(0.35), '#a9a395', r);
  [['#c9b79a', 0, 2.9], ['#b8ab95', 3, 6]].forEach(([col, a, b]) => speckled(g, X(a as number) + 2, Y(2.6), X((b as number) - (a as number)) - 4, Y(0.4) - Y(2.6), col as string, r));
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, Y(0.4), W, 3); g.fillRect(X(2.95), Y(2.6), 3, Y(0.4) - Y(2.6));
  lace(g, 0, Y(2.85), W, Y(2.6) - Y(2.85));
  // ana sıra: [levha][porfir][levha][porfir]  — bordürler oymalı gri
  const tones: [string, string][] = [['#7f877f', '#2f3832'], ['#8b8f86', '#353b35'], ['#9a978a', '#47463d'], ['#78827b', '#2b3430']];
  const panelRow = (y0: number, y1: number, k: number) => {
    const top = Y(y1), h = Y(y0) - top, B = X(0.12);
    lace(g, 0, top, W, h);                                    // bordür zemini
    const parts: [number, number, boolean][] = [[0.12, 2.0, false], [2.12, 0.66, true], [2.9, 2.0, false], [5.02, 0.86, true]];
    parts.forEach(([a, wm, porph], i) => {
      const x = X(a), w = X(wm);
      if (porph) { slab(g, x, top + B, w, h - 2 * B, '#5e3440', '#2e141d', r, 0.4); g.strokeStyle = 'rgba(210,200,180,0.5)'; g.lineWidth = 3; g.strokeRect(x + w * 0.12, top + B + w * 0.12, w * 0.76, h - 2 * B - w * 0.24); }
      else {   // kitap açılımı: aynı bloktan kesilen iki levha, damarlar ortadaki dikişe göre ayna simetrik
        const [b, v] = tones[(i + k) % tones.length], hw = Math.round(w / 2), y = top + B, hh = h - 2 * B;
        slab(g, x, y, hw, hh, b, v, r, 1.6);
        g.save(); g.translate(2 * x + 2 * hw, 0); g.scale(-1, 1); g.drawImage(c, x, y, hw, hh, x, y, hw, hh); g.restore();
        g.fillStyle = 'rgba(40,40,36,0.35)'; g.fillRect(x + hw - 1, y, 2, hh);
      }
    });
  };
  panelRow(2.85, 8.3, 0);
  lace(g, 0, Y(8.6), W, Y(8.3) - Y(8.6), '#333634', '#8c8b84');
  panelRow(8.6, 12.0, 1);
  lace(g, 0, Y(12.7), W, Y(12.0) - Y(12.7), '#2c2e2d', '#7f7e77');
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)'; g.fillRect(r() * W, r() * H, 1.5, 1.5); }
  return (_rev = finish(c));
}

let _lace: THREE.CanvasTexture | null = null;
/** Silmeler: oymalı gri taş; 2 m karoda dört şerit (her biri 0,5 m) */
export function laceTexture() {
  if (_lace) return _lace;
  const N = 512, [c, g] = canvas(N, N);
  for (let i = 0; i < 4; i++) lace(g, 0, (i * N) / 4, N, N / 4, '#363837', i % 2 ? '#8f8e87' : '#9a998f');
  return (_lace = finish(c));
}

let _ochre: THREE.CanvasTexture | null = null;
/** Üst yüzeyler: hardal sarısı (altın mozaiğin üstünü örten Osmanlı boyası); dökülmüş gri sıva lekeleri, soluk kalem işi. 8 m karo */
export function ochreTexture() {
  if (_ochre) return _ochre;
  const N = 1024, [c, g] = canvas(N, N), r = rng(17);
  g.fillStyle = '#d3a640'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 90; i++) {   // ton farkları
    const x = r() * N, y = r() * N, rr = 40 + r() * 220, gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, r() < 0.5 ? 'rgba(150,100,30,0.16)' : 'rgba(245,205,110,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let i = 0; i < 14; i++) {   // dökülmüş boya: grimsi düzensiz yamalar
    g.fillStyle = `rgba(${170 + r() * 20},${160 + r() * 15},${135 + r() * 15},${0.5 + r() * 0.4})`;
    const x = r() * N, y = r() * N; g.beginPath(); for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, rr = 10 + r() * 45; g.lineTo(x + Math.cos(a) * rr * 1.6, y + Math.sin(a) * rr); } g.fill();
  }
  const k = N / 4;                                         // soluk kalem işi rozetler (lacivert-kahve)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    if ((i + j) % 2) continue; const x = (i + 0.5) * k, y = (j + 0.5) * k;
    g.strokeStyle = 'rgba(40,50,80,0.22)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, k * 0.2, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(40,50,80,0.16)'; for (let p = 0; p < 8; p++) { const a = (p / 8) * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * k * 0.11, y + Math.sin(a) * k * 0.11, k * 0.06, k * 0.025, a, 0, Math.PI * 2); g.fill(); }
  }
  for (let i = 0; i < 30000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,240,200,0.05)' : 'rgba(60,35,5,0.06)'; g.fillRect(r() * N, r() * N, 2, 2); }
  return (_ochre = finish(c));
}

/** Hat levhaları: Allah, Muhammed, dört halife, Hasan, Hüseyin */
export const ROUNDEL_NAMES = ['الله', 'محمد', 'أبو بكر', 'عمر', 'عثمان', 'علي', 'الحسن', 'الحسين'] as const;
/** Yeşil zeminli, altın çerçeveli levha dokusu (dairenin dışı saydam) */
export function roundelTexture(text: string, res = 1024) {
  const [c, g] = canvas(res, res), m = res / 2;
  const disc = (rad: number, fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); g.arc(m, m, rad, 0, Math.PI * 2); g.fill(); };
  const gold = g.createLinearGradient(0, 0, res, res); gold.addColorStop(0, '#f2d27a'); gold.addColorStop(0.5, '#b9892f'); gold.addColorStop(1, '#f0cf73');
  // gerçek levhalar: ince altın çerçeve (boncuk dizisi), koyu yeşile çalan siyah zemin
  disc(m * 0.995, gold); disc(m * 0.955, '#3a2a10'); disc(m * 0.945, gold);
  g.fillStyle = '#5b3d16';
  for (let i = 0; i < 120; i++) { const a = (i / 120) * Math.PI * 2; g.beginPath(); g.arc(m + Math.cos(a) * m * 0.973, m + Math.sin(a) * m * 0.973, m * 0.009, 0, Math.PI * 2); g.fill(); }
  const ground = g.createRadialGradient(m, m * 0.85, m * 0.1, m, m, m * 0.93); ground.addColorStop(0, '#1d2e24'); ground.addColorStop(1, '#0d1711'); disc(m * 0.93, ground);
  const traced = text === 'الله' ? ALLAH_PATH : text === 'محمد' ? MUHAMMAD_PATH : ROUNDEL_FONT_PATHS[text] ?? null;
  g.save(); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = res * 0.008; g.fillStyle = gold;
  if (traced && typeof Path2D !== 'undefined') {
    // Allah ve Muhammed: fotoğraftan izlenen asıl yazı; diğerleri: önceden vektöre çevrilmiş yazı (roundelPaths.ts)
    const k = res / ROUNDEL_PATH_SIZE;
    g.scale(k, k); g.translate(0, ROUNDEL_PATH_SIZE); g.scale(0.25, -0.25);
    const P = ROUNDEL_PATH_SIZE * 4, pg = g.createLinearGradient(0, P, P, 0);              // dolgu, yol koordinatlarında
    pg.addColorStop(0, '#f2d27a'); pg.addColorStop(0.5, '#c4943a'); pg.addColorStop(1, '#f0cf73');
    g.fillStyle = pg; g.fill(new Path2D(traced), 'nonzero');
  } else {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    const size = text.length > 4 ? res * 0.3 : res * 0.42; g.font = `bold ${size}px ${ARABIC}`;
    const w = g.measureText(text).width, s = Math.min(1, (res * 0.62) / w);
    g.translate(m, m * 1.04); g.scale(s, s); g.fillText(text, 0, 0);
  }
  g.restore();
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

/** Pandantif serafimi: altı kanat (üç çift), ortada yüz; altın zemin üzerine boyalı (dış kısım saydam).
 *  covered: Osmanlı döneminde yüzler altın yıldız madalyonla örtülmüştü; kuzeydoğudaki yüz 2009'da açıldı (diğerleri örtülü). */
export function seraphTexture(res = 512, covered = false) {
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
  if (covered) {   // altın yıldız madalyon (sekiz köşe), ortada koyu göbek
    g.fillStyle = '#d9b04c'; g.strokeStyle = '#7a5418'; g.lineWidth = res * 0.006; g.beginPath();
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, rr = res * (i % 2 ? 0.07 : 0.11); g.lineTo(m + Math.cos(a) * rr, m + Math.sin(a) * rr); }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#a8792a'; g.beginPath(); g.arc(m, m, res * 0.035, 0, Math.PI * 2); g.fill();
  } else {         // açık yüz: uzun oval, iri koyu gözler, hâle
    g.fillStyle = '#e1c4a0'; g.beginPath(); g.ellipse(m, m, res * 0.055, res * 0.07, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a2618'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(m + s * res * 0.022, m - res * 0.01, res * 0.011, res * 0.007, 0, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = 'rgba(120,70,50,0.7)'; g.lineWidth = res * 0.004; g.beginPath(); g.moveTo(m, m - res * 0.005); g.lineTo(m, m + res * 0.025); g.moveTo(m - res * 0.012, m + res * 0.042); g.lineTo(m + res * 0.012, m + res * 0.042); g.stroke();
    g.strokeStyle = '#d8b25a'; g.lineWidth = res * 0.012; g.beginPath(); g.arc(m, m, res * 0.09, 0, Math.PI * 2); g.stroke();
  }
  return finish(c, false);
}

let _rail: THREE.CanvasTexture | null = null;
/** Galeri korkuluğu: koyu demir, yıldız ve baklava kafes (saydam zemin). 1,2 m × 1,1 m karo */
export function railingTexture() {
  if (_rail) return _rail;
  const W = 256, H = 256, [c, g] = canvas(W, H);
  g.strokeStyle = '#1d1c1a'; g.fillStyle = '#1d1c1a'; g.lineWidth = 7;
  g.fillRect(0, 0, W, 16); g.fillRect(0, H - 14, W, 14);                     // küpeşte ve alt lama
  g.fillRect(0, 16, 8, H); g.fillRect(W - 8, 16, 8, H);                      // dikmeler
  const cx = W / 2, cy = H / 2 + 2, r = 70;
  g.lineWidth = 6; g.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.5 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.stroke();   // sekiz köşeli yıldız
  g.beginPath(); g.arc(cx, cy, r * 0.22, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 5; for (const [x, y] of [[0, 16], [W, 16], [0, H - 14], [W, H - 14]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(cx + (x ? 1 : -1) * r * 0.7, cy + (y > H / 2 ? 1 : -1) * r * 0.7); g.stroke(); }   // köşegenler
  return (_rail = finish(c));
}

/** Apsis vitrayı: beyaz alçı kafes içinde renkli camlar (kırmızı, lacivert, yeşil, sarı); daireler ve baklavalar. Uv 0–1 tüm pencere. */
export function stainedGlassTexture() {
  const [c, g] = canvas(256, 512), cols = ['#c8312c', '#1f4fa8', '#2e8a4a', '#e9b62f'];
  g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 256, 512);                          // alçı kafes
  const cell = 64;
  for (let y = 0; y < 512; y += cell) for (let x = 0; x < 256; x += cell) {
    const row = y / cell, cx = x + cell / 2, cy = y + cell / 2, mid = x === 64 || x === 128;   // satır başına simetrik renk
    g.fillStyle = cols[(row + (mid ? 1 : 0)) % 4];
    g.beginPath(); g.arc(cx, cy, cell * 0.38, 0, Math.PI * 2); g.fill();         // yuvarlak göz
    g.fillStyle = cols[(row + 2) % 4];
    g.beginPath(); g.arc(cx, cy, cell * 0.14, 0, Math.PI * 2); g.fill();         // göbek
    g.fillStyle = '#1f4fa8'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y + 9); g.lineTo(x, y + 18); g.lineTo(x - 9, y + 9); g.fill();   // köşe baklavası
  }
  g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 256, 12); g.fillRect(0, 0, 12, 512); g.fillRect(244, 0, 12, 512); g.fillRect(0, 500, 256, 12);   // çerçeve
  return finish(c, false);
}
/** Apsisteki lacivert yazı kuşağı: altın kenar çizgileri, beyaz-altın yazı (sade yazı tipi; özgün hat değildir) */
export function blueBandTexture() {
  const [c, g] = canvas(2048, 128);
  g.fillStyle = '#1b3567'; g.fillRect(0, 0, 2048, 128);
  g.fillStyle = '#d8b25a'; g.fillRect(0, 6, 2048, 6); g.fillRect(0, 116, 2048, 6);
  g.fillStyle = '#f1e4bd'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.font = `bold 78px ${ARABIC}`;
  for (let i = 0; i < 2; i++) g.fillText('بسم الله الرحمن الرحيم', 512 + i * 1024, 66);
  return finish(c);
}
