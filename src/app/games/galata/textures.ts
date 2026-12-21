/**
 * Prosedürel taş dokusu (1024×1024) ve ondan türetilen normal haritası — dosya yok, 0 bayt indirme.
 * Kule gövdesi kaba yontu taş sıralarından oluşur; doku bu sıraları ve taşların yüzey pürüzünü taklit eder.
 */
import * as THREE from 'three';

let cache: { map: THREE.CanvasTexture; normal: THREE.CanvasTexture } | null = null;

function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

export function stoneTextures(size = 1024) {
  if (cache) return cache;
  const r = rng(11);
  const col = document.createElement('canvas'), hei = document.createElement('canvas');
  col.width = col.height = hei.width = hei.height = size;
  const c = col.getContext('2d')!, h = hei.getContext('2d')!;
  c.fillStyle = '#8f8576'; c.fillRect(0, 0, size, size);
  h.fillStyle = '#202020'; h.fillRect(0, 0, size, size);         // derz: alçak
  const rows = 12, rh = size / rows;
  for (let y = 0; y < rows; y++) {
    let x = -r() * 80;
    while (x < size) {
      const w = 70 + r() * 120, g = 4;
      const tone = 150 + (r() - 0.5) * 36, warm = r() * 14;
      c.fillStyle = `rgb(${tone + warm},${tone + warm * 0.6 - 4},${tone - 14})`;
      c.fillRect(x + g, y * rh + g, w - g * 2, rh - g * 2);
      // taş yüzeyi: ortası biraz kabarık, kenarları yuvarlatılmış
      const grd = h.createRadialGradient(x + w / 2, y * rh + rh / 2, 4, x + w / 2, y * rh + rh / 2, Math.max(w, rh) * 0.7);
      grd.addColorStop(0, '#d8d8d8'); grd.addColorStop(1, '#8a8a8a');
      h.fillStyle = grd; h.fillRect(x + g, y * rh + g, w - g * 2, rh - g * 2);
      // dikiş yerinde yatay sarmalama için taşı diğer kenara da çiz
      if (x + w > size) { c.fillRect(x + g - size, y * rh + g, w - g * 2, rh - g * 2); h.fillRect(x + g - size, y * rh + g, w - g * 2, rh - g * 2); }
      x += w;
    }
  }
  // pürüz ve leke
  for (let i = 0; i < 26000; i++) {
    const x = r() * size, y = r() * size, a = r() * 0.12;
    c.fillStyle = r() < 0.5 ? `rgba(40,34,28,${a})` : `rgba(235,225,205,${a})`; c.fillRect(x, y, 2, 2);
    h.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.15)' : 'rgba(255,255,255,.12)'; h.fillRect(x, y, 2, 2);
  }
  // yükseklik → normal (Sobel)
  const src = h.getImageData(0, 0, size, size).data, out = c.createImageData(size, size), o = out.data;
  const H = (x: number, y: number) => src[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  const k = 2.2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x - 1, y) - H(x - 1, y + 1)) * k;
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x, y - 1) - H(x + 1, y - 1)) * k;
    const l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    o[i] = ((-dx / l) * 0.5 + 0.5) * 255; o[i + 1] = ((dy / l) * 0.5 + 0.5) * 255; o[i + 2] = ((1 / l) * 0.5 + 0.5) * 255; o[i + 3] = 255;
  }
  const nc = document.createElement('canvas'); nc.width = nc.height = size; nc.getContext('2d')!.putImageData(out, 0, 0);
  const map = new THREE.CanvasTexture(col), normal = new THREE.CanvasTexture(nc);
  map.colorSpace = THREE.SRGBColorSpace;
  for (const t of [map, normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; }
  return (cache = { map, normal });
}

/** Stilize arma çizimi (kurgusal; bkz. dungeon.ts) */
export function crestTexture(id: string): THREE.CanvasTexture {
  const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#6f6556'; g.fillRect(0, 0, s, s);
  const shield = new Path2D('M40 30 H216 V120 C216 190 160 222 128 236 C96 222 40 190 40 120 Z');
  g.fillStyle = '#e9e1cf'; g.fill(shield); g.lineWidth = 8; g.strokeStyle = '#3a3128'; g.stroke(shield);
  g.save(); g.clip(shield);
  g.fillStyle = '#b3261e';
  if (id === 'haç') { g.fillRect(108, 20, 40, 230); g.fillRect(30, 92, 200, 40); }
  if (id === 'kule') { g.fillRect(100, 80, 56, 130); g.beginPath(); g.moveTo(92, 82); g.lineTo(128, 40); g.lineTo(164, 82); g.fill(); g.fillStyle = '#e9e1cf'; g.fillRect(120, 110, 16, 26); }
  if (id === 'gemi') { g.beginPath(); g.moveTo(60, 160); g.lineTo(196, 160); g.lineTo(172, 196); g.lineTo(84, 196); g.fill(); g.fillRect(124, 60, 8, 100); g.beginPath(); g.moveTo(134, 66); g.lineTo(184, 140); g.lineTo(134, 140); g.fill(); }
  g.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- dış cephe dokuları (fotoğraflara göre) ----------
 * Gövde: açık renk harçlı, düzensiz kaba yonu taş sıraları, arada tuğla parçaları. 1024 px = 4 m.
 * Krem kesme taş (üst katlar, pencere çerçeveleri): 512 px = 2 m. Kurşun: dikey dikişli levhalar. */
function heightToNormal(h: CanvasRenderingContext2D, size: number, k: number) {
  const src = h.getImageData(0, 0, size, size).data, nc = document.createElement('canvas'); nc.width = nc.height = size;
  const g = nc.getContext('2d')!, out = g.createImageData(size, size), o = out.data;
  const H = (x: number, y: number) => src[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x - 1, y) - H(x - 1, y + 1)) * k;
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x, y - 1) - H(x + 1, y - 1)) * k;
    const l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    o[i] = ((-dx / l) * 0.5 + 0.5) * 255; o[i + 1] = ((dy / l) * 0.5 + 0.5) * 255; o[i + 2] = ((1 / l) * 0.5 + 0.5) * 255; o[i + 3] = 255;
  }
  g.putImageData(out, 0, 0); return nc;
}
function tex(cv: HTMLCanvasElement, srgb: boolean, rep: number) { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(rep, rep); return t; }
let facade: { rubble: THREE.CanvasTexture; rubbleN: THREE.CanvasTexture; ashlar: THREE.CanvasTexture; ashlarN: THREE.CanvasTexture; lead: THREE.CanvasTexture } | null = null;
export function facadeTextures() {
  if (facade) return facade;
  const r = rng(29);
  // --- kaba yonu taş ---
  const N = 1024, col = document.createElement('canvas'), hei = document.createElement('canvas'); col.width = col.height = hei.width = hei.height = N;
  const c = col.getContext('2d')!, h = hei.getContext('2d')!;
  c.fillStyle = '#c4bba8'; c.fillRect(0, 0, N, N); h.fillStyle = '#3a3a3a'; h.fillRect(0, 0, N, N);
  const pal = ['#a89c8a', '#b4a58e', '#9a8f82', '#bca98f', '#a8927a', '#8f877e', '#b8a68c', '#a79b88', '#9c9286', '#c0ae94', '#857d75'];   // fotoğraflardaki bej-gri taşlar (tahmin)
  const stone = (x: number, y: number, w: number, hh: number, color: string, brick: boolean) => {
    const j = () => (r() - 0.5) * 8, pts = [[x + 4 + j(), y + 4 + j()], [x + w - 4 + j(), y + 4 + j()], [x + w - 4 + j(), y + hh - 4 + j()], [x + 4 + j(), y + hh - 4 + j()]];
    const path = new Path2D(); path.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= 4; i++) { const p = pts[i % 4], q = pts[i - 1]; path.quadraticCurveTo(q[0] + (p[0] - q[0]) * 0.5 + j(), q[1] + (p[1] - q[1]) * 0.5 + j(), p[0], p[1]); }
    c.fillStyle = color; c.fill(path); if (!brick) { c.save(); c.clip(path); c.fillStyle = 'rgba(255,250,235,.10)'; c.fillRect(x, y, w, 6); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x, y + hh - 9, w, 9); c.restore(); }
    const gr = h.createRadialGradient(x + w / 2, y + hh / 2, 2, x + w / 2, y + hh / 2, Math.max(w, hh) * 0.62); gr.addColorStop(0, brick ? '#a8a8a8' : '#e2e2e2'); gr.addColorStop(1, '#808080'); h.fillStyle = gr; h.fill(path);
  };
  let y = 0;
  while (y < N) { const ch = Math.min(N - y, 62 + r() * 70); let x = -r() * 120; const brickRow = false;
    while (x < N) { const brick = brickRow || r() < 0.015, w = brick ? 70 + r() * 40 : 80 + r() * 230, hh = brick ? Math.min(ch, 22) : ch - r() * 14;
      const colr = brick ? ['#9a5a44', '#a5664c', '#8a4e3c'][(r() * 3) | 0] : pal[(r() * pal.length) | 0];
      for (const o of [0, -N]) { stone(x + o, y + (brick ? (ch - hh) / 2 : 0), w, hh, colr, brick); }
      if (x + w > N) stone(x - N, y, w, hh, colr, brick); x += w; }
    y += ch; }
  for (let i = 0; i < 40000; i++) { const v = r(); c.fillStyle = v < 0.5 ? `rgba(30,25,20,${r() * 0.16})` : `rgba(240,232,215,${r() * 0.12})`; const s = 1 + r() * 2.5, px = r() * N, py = r() * N; c.fillRect(px, py, s, s); h.fillStyle = v < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.14)'; h.fillRect(px, py, s, s); }
  for (let i = 0; i < 40; i++) { const x = r() * N, len = 120 + r() * 400, gr = c.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(40,34,28,.16)'); gr.addColorStop(1, 'rgba(40,34,28,0)'); c.save(); c.translate(x, r() * N); c.fillStyle = gr; c.fillRect(0, 0, 4 + r() * 14, len); c.restore(); }
  const rubble = tex(col, true, 0.25), rubbleN = tex(heightToNormal(h, N, 2.4), false, 0.25);
  // --- krem kesme taş ---
  const M = 512, ac = document.createElement('canvas'), ah = document.createElement('canvas'); ac.width = ac.height = ah.width = ah.height = M;
  const a = ac.getContext('2d')!, b = ah.getContext('2d')!; a.fillStyle = '#c4b79e'; a.fillRect(0, 0, M, M); b.fillStyle = '#505050'; b.fillRect(0, 0, M, M);
  const apal = ['#e3d7c0', '#dccfb5', '#e8decb', '#d6c8ad', '#e0d2b8'];
  for (let row = 0; row < 5; row++) { const yy = row * (M / 5), ch = M / 5; let x = -r() * 100;
    while (x < M) { const w = 140 + r() * 120, colr = apal[(r() * apal.length) | 0];
      for (const o of [0, -M]) { a.fillStyle = colr; a.fillRect(x + o + 2, yy + 2, w - 4, ch - 4); a.fillStyle = 'rgba(255,255,255,.12)'; a.fillRect(x + o + 2, yy + 2, w - 4, 3); a.fillStyle = 'rgba(0,0,0,.08)'; a.fillRect(x + o + 2, yy + ch - 6, w - 4, 4); const v = 190 + r() * 40 | 0; b.fillStyle = `rgb(${v},${v},${v})`; b.fillRect(x + o + 2, yy + 2, w - 4, ch - 4); }
      x += w; } }
  for (let i = 0; i < 12000; i++) { const v = r(); a.fillStyle = v < 0.5 ? `rgba(60,50,35,${r() * 0.1})` : `rgba(255,255,250,${r() * 0.1})`; a.fillRect(r() * M, r() * M, 1.5, 1.5); }
  for (let i = 0; i < 14; i++) { const x = r() * M, len = 80 + r() * 200, gr = a.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(90,80,60,.10)'); gr.addColorStop(1, 'rgba(90,80,60,0)'); a.save(); a.translate(x, r() * M); a.fillStyle = gr; a.fillRect(0, 0, 3 + r() * 8, len); a.restore(); }
  const ashlar = tex(ac, true, 0.5), ashlarN = tex(heightToNormal(b, M, 1.6), false, 0.5);
  // --- kurşun külah: dikey dikişler (u yönünde 1 birim = 1 levha) ---
  const L = 256, lc = document.createElement('canvas'); lc.width = 64; lc.height = L; const l = lc.getContext('2d')!;
  const lg = l.createLinearGradient(0, 0, 64, 0); lg.addColorStop(0, '#7e888d'); lg.addColorStop(0.5, '#98a3a8'); lg.addColorStop(1, '#838d92'); l.fillStyle = lg; l.fillRect(0, 0, 64, L);
  l.fillStyle = '#c3cbce'; l.fillRect(0, 0, 3, L); l.fillStyle = '#4d5559'; l.fillRect(3, 0, 2, L);
  for (let i = 0; i < 30; i++) { l.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,45,48'},${0.04 + r() * 0.06})`; l.fillRect(5 + r() * 56, r() * L, 2 + r() * 6, 20 + r() * 120); }
  for (let yy = 0; yy < L; yy += 64) { l.fillStyle = 'rgba(40,45,48,.35)'; l.fillRect(5, yy, 59, 1.5); }
  const lead = tex(lc, true, 1); lead.repeat.set(1, 1);
  return (facade = { rubble, rubbleN, ashlar, ashlarN, lead });
}

/* ---------- meydan (kule çevresi) dokuları: hepsi prosedürel, dosya indirilmez ----------
 * Renkler kullanıcının fotoğraflarından tahmindir (ölçülmedi). Cephe dokuları beyaz/gri tabanlıdır: renk köşe rengiyle (vertexColors) çarpılır. */
const canvas = (w: number, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

let plasterCache: THREE.CanvasTexture | null = null;
/** Eskimiş sıva: açık gri lekeler, pencere altı akıntıları, dökülmüş yamalar. 512 px = 4 m (UV metre/4). */
export function plasterTexture() {
  if (plasterCache) return plasterCache;
  const N = 512, cv = canvas(N), g = cv.getContext('2d')!, r = rng(41);
  g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 90; i++) { const x = r() * N, y = r() * N, rad = 20 + r() * 90, v = r() < 0.5 ? 0 : 255, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${v},${v},${v},${0.04 + r() * 0.06})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 26; i++) { const x = r() * N, len = 60 + r() * 220, gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(70,60,50,.16)'); gr.addColorStop(1, 'rgba(70,60,50,0)');
    g.save(); g.translate(x, r() * N); g.fillStyle = gr; g.fillRect(0, 0, 2 + r() * 10, len); g.restore(); }
  for (let i = 0; i < 7; i++) { const x = r() * N, y = r() * N; g.fillStyle = 'rgba(150,135,118,.35)'; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) g.lineTo(x + (r() - 0.3) * 40, y + (r() - 0.3) * 30); g.fill(); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * 0.06})` : `rgba(255,255,255,${r() * 0.08})`; g.fillRect(r() * N, r() * N, 2, 2); }
  g.strokeStyle = 'rgba(60,50,40,.18)'; g.lineWidth = 1;
  for (let i = 0; i < 6; i++) { let x = r() * N, y = r() * N; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 18; y += r() * 14; g.lineTo(x, y); } g.stroke(); }
  return (plasterCache = tex(cv, true, 1));
}

let cobbleCache: { map: THREE.CanvasTexture; normal: THREE.CanvasTexture } | null = null;
/** Arnavut kaldırımı / bazalt parke: gri-mavi, yuvarlatılmış taşlar. 1024 px = 4 m. */
export function cobbleTextures() {
  if (cobbleCache) return cobbleCache;
  const N = 1024, col = canvas(N), hei = canvas(N), c = col.getContext('2d')!, h = hei.getContext('2d')!, r = rng(57);
  c.fillStyle = '#4a4744'; c.fillRect(0, 0, N, N); h.fillStyle = '#202020'; h.fillRect(0, 0, N, N);
  const pal = ['#7d7a7c', '#6f6d72', '#86817b', '#77737a', '#8c8781', '#69666b', '#7a7468', '#908a84'];
  const rowH = N / 26;
  for (let row = 0; row < 26; row++) { let x = -r() * 30; const y = row * rowH;
    while (x < N) { const w = rowH * (0.8 + r() * 0.6), hh = rowH * (0.82 + r() * 0.12), cx = x + w / 2, cy = y + rowH / 2 + (r() - 0.5) * 3, colr = pal[(r() * pal.length) | 0];
      for (const o of [0, -N, N]) {
        c.fillStyle = colr; c.beginPath(); c.ellipse(cx + o, cy, w * 0.46, hh * 0.46, (r() - 0.5) * 0.3, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.10)'; c.beginPath(); c.ellipse(cx + o - w * 0.08, cy - hh * 0.1, w * 0.26, hh * 0.2, 0, 0, Math.PI * 2); c.fill();
        const gr = h.createRadialGradient(cx + o, cy, 1, cx + o, cy, w * 0.5); gr.addColorStop(0, '#e8e8e8'); gr.addColorStop(0.75, '#9a9a9a'); gr.addColorStop(1, '#303030');
        h.fillStyle = gr; h.beginPath(); h.ellipse(cx + o, cy, w * 0.47, hh * 0.47, 0, 0, Math.PI * 2); h.fill(); }
      x += w; } }
  for (let i = 0; i < 30000; i++) { c.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * 0.12})` : `rgba(255,255,255,${r() * 0.07})`; c.fillRect(r() * N, r() * N, 2, 2); }
  for (let i = 0; i < 30; i++) { const x = r() * N, y = r() * N, rad = 40 + r() * 140, gr = c.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(40,36,32,.18)'); gr.addColorStop(1, 'rgba(40,36,32,0)'); c.fillStyle = gr; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  return (cobbleCache = { map: tex(col, true, 1), normal: tex(heightToNormal(h, N, 3), false, 1) });
}

let tileCache: THREE.CanvasTexture | null = null;
/** Alaturka kiremit: yarım silindir sütunlar, ~0,35 m'de bir bindirme, eskimiş tonlar. 256 px = 2 m. */
export function tileRoofTexture() {
  if (tileCache) return tileCache;
  const N = 256, cv = canvas(N), g = cv.getContext('2d')!, r = rng(73);
  g.fillStyle = '#b9aba2'; g.fillRect(0, 0, N, N);   // nötr: kiremit rengini köşe rengi verir (iki kez çarpılıp koyulaşmasın)
  const cols = 14, cw = N / cols, rows = 6, rh = N / rows;
  for (let row = 0; row < rows; row++) for (let k = 0; k < cols; k++) {
    const x = k * cw + (row % 2) * 0, y = row * rh, t = 0.85 + r() * 0.3, base = [248 * t, 236 * t, 228 * t].map((v) => Math.min(255, v | 0));
    const gr = g.createLinearGradient(x, 0, x + cw, 0); gr.addColorStop(0, `rgb(${base[0] * 0.62},${base[1] * 0.6},${base[2] * 0.6})`); gr.addColorStop(0.45, `rgb(${base})`); gr.addColorStop(1, `rgb(${base[0] * 0.7},${base[1] * 0.66},${base[2] * 0.66})`);
    g.fillStyle = gr; g.fillRect(x + 0.5, y, cw - 1, rh);
    g.fillStyle = 'rgba(40,20,12,.32)'; g.fillRect(x, y + rh - 3, cw, 3);    // bindirme gölgesi
    if (r() < 0.12) { g.fillStyle = `rgba(70,75,50,${0.2 + r() * 0.2})`; g.fillRect(x, y + r() * rh, cw, rh * 0.4); }   // yosun / is
  }
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * 0.12})` : `rgba(255,230,200,${r() * 0.08})`; g.fillRect(r() * N, r() * N, 1.5, 1.5); }
  return (tileCache = tex(cv, true, 1));
}

let fillerCache: THREE.CanvasTexture | null = null;
/** Uzak dolgu blokları: 2 sütun × 2 kat pencere (5 m × 6,4 m), beyaz taban (köşe rengiyle çarpılır) */
export function fillerFacadeTexture() {
  if (fillerCache) return fillerCache;
  const N = 256, cv = canvas(N), g = cv.getContext('2d')!;
  g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, N, N);
  for (let f = 0; f < 2; f++) for (let k = 0; k < 2; k++) { const x = 34 + k * 128, y = 22 + f * 128;
    g.fillStyle = '#efe9df'; g.fillRect(x - 6, y - 6, 72, 98); g.fillStyle = '#39414a'; g.fillRect(x, y, 60, 86); g.fillStyle = '#5d6872'; g.fillRect(x, y, 60, 26);
    g.fillStyle = '#e8e2d6'; g.fillRect(x + 28, y, 4, 86); g.fillRect(x - 8, y + 86, 76, 7); }
  g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, 124, N, 5); g.fillRect(0, 252, N, 4);
  return (fillerCache = tex(cv, true, 1));
}

/* ---------- meydan atlası: pencere, kepenk, vitrin, tabela, tente, kapı, korkuluk tek dokuda (tek çizim çağrısı) ---------- */
export type AtlasRect = [number, number, number, number];   // u0, v0 (alt), u1, v1 (üst)
export type VitrinKind = 'muzik' | 'ney' | 'mevlevihane' | 'simit' | 'kahve' | 'lokum' | 'cini' | 'antika' | 'sahaf' | 'firin' | 'dondurma' | 'kartpostal';
export interface MeydanAtlas {
  texture: THREE.CanvasTexture;
  window: AtlasRect[]; door: AtlasRect[]; shutter: AtlasRect[]; interior: AtlasRect[]; awning: AtlasRect[]; sign: AtlasRect[];
  special: Record<string, AtlasRect>; specialSign: Record<string, AtlasRect>;
  railing: AtlasRect; flag: AtlasRect; check: AtlasRect; ac: AtlasRect; banner: AtlasRect; poster: AtlasRect; glass: AtlasRect;
}
export const GENERIC_SIGNS: [string, string, string][] = [   // metin, zemin, yazı
  ['BAKKAL', '#1f4d3a', '#f3e6c4'], ['BÜFE', '#7a1f24', '#ffffff'], ['KUAFÖR', '#1d1d1f', '#e8c46a'], ['TERZİ', '#2c3e64', '#ffffff'],
  ['HEDİYELİK EŞYA', '#5b2333', '#f6dfa8'], ['CAFE', '#0f5a44', '#bff5c8'], ['LOKANTA', '#6b3a1c', '#ffe3a3'], ['OTEL', '#f1ece2', '#26324a'],
  ['ECZANE', '#ffffff', '#c8102e'], ['BUTİK', '#111111', '#ffffff'], ['NAZAR', '#14427a', '#ffffff'], ['SANAT GALERİSİ', '#2a2a2a', '#d9c28c'],
  ['KUYUMCU', '#1d1d1f', '#d9b45a'], ['HALI · KİLİM', '#7a1f24', '#f3d9a0'], ['ÇİÇEKÇİ', '#f4f0e6', '#3f7a3a'], ['BAHARAT', '#8e3b12', '#ffe3a3'],
  ['SAATÇİ', '#26324a', '#e8d6a8'], ['OPTİK', '#ffffff', '#1f4d7a'], ['AYAKKABI', '#3a2a22', '#ffffff'], ['MOZAİK LAMBA', '#14313f', '#f2b84b'],
  ['MEYHANE', '#2f4a3a', '#f3e6c4'], ['TATLICI', '#f8e9ef', '#a3164a'], ['PLAK', '#111111', '#f2d23c'], ['KIRTASİYE', '#1f5b9a', '#ffffff'],
];
/** Açık genel dükkânlar: tabela (GENERIC_SIGNS sırası) + ona uyan vitrin içi (interior sırası). Her biri bir kez kullanılır, sonra deste yeniden karışır. */
export const GENERIC_SHOPS: [sign: number, interior: number][] = [
  [0, 0], [2, 10], [3, 1], [10, 2], [19, 3], [5, 8], [6, 4], [8, 9], [11, 6], [12, 5], [13, 7], [14, 11], [15, 12], [16, 13], [17, 14], [18, 15], [9, 1], [20, 4],
];
/** Kepenkli dükkânların tabelaları (açık dükkânlarda olmayanlar dahil) */
export const CLOSED_SIGNS = [1, 4, 7, 9, 20, 21, 22, 23, 0, 3, 13, 17];
let atlasCache: { key: string; a: MeydanAtlas } | null = null;
/** 2048² atlas. `specials`: [id, tür, tabela metni] */
export function meydanAtlas(specials: [string, VitrinKind, string][]): MeydanAtlas {
  const key = specials.map((s) => s.join(':')).join('|');
  if (atlasCache && atlasCache.key === key) return atlasCache.a;
  const S = 2048, SH = 2816, cv = canvas(S, SH), g = cv.getContext('2d')!, r = rng(91);   // 2048 geniş, 2816 yüksek (ek vitrin ve tabela sırası)
  g.clearRect(0, 0, S, SH);
  const R = (x: number, y: number, w: number, h: number): AtlasRect => [(x + 2) / S, 1 - (y + h - 2) / SH, (x + w - 2) / S, 1 - (y + 2) / SH];
  const a = { window: [], door: [], shutter: [], interior: [], awning: [], sign: [], special: {}, specialSign: {} } as unknown as MeydanAtlas;

  // --- pencereler (128×256): 0 beyaz çift kanat, 1 ahşap+perde, 2 beyaz+yarı jaluzi, 3 yeşil panjur, 4 kahve panjur, 5 içi ışıklı, 6 kemerli (alfa), 7 PVC+perde
  const glassFill = (x: number, y: number, w: number, h: number, lit = false) => { const gr = g.createLinearGradient(x, y, x + w, y + h);
    if (lit) { gr.addColorStop(0, '#6b5238'); gr.addColorStop(1, '#a88454'); } else { gr.addColorStop(0, '#5f7184'); gr.addColorStop(0.45, '#2c3540'); gr.addColorStop(1, '#3b4652'); }
    g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(x, y + h * 0.15); g.lineTo(x + w * 0.5, y); g.lineTo(x + w * 0.75, y); g.lineTo(x, y + h * 0.5); g.fill(); };
  const recess = (x: number, y: number, w: number, h: number) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, w, 8); g.fillRect(x, y, 6, h); };
  for (let k = 0; k < 8; k++) {
    const x = k * 128, y = 0, W = 128, H = 256, fr = k === 1 || k === 4 ? '#5a3a22' : k === 5 ? '#2a2420' : '#f2efe8';
    if (k === 6) { g.save(); g.beginPath(); g.moveTo(x, y + H); g.lineTo(x, y + 64); g.arc(x + 64, y + 64, 64, Math.PI, 0); g.lineTo(x + W, y + H); g.closePath(); g.clip(); }
    g.fillStyle = fr; g.fillRect(x, y, W, H);
    if (k === 3 || k === 4) {   // kapalı panjur: yatay lameller
      const c0 = k === 3 ? [62, 98, 70] : [96, 66, 44]; g.fillStyle = `rgb(${c0})`; g.fillRect(x + 8, y + 8, W - 16, H - 16);
      for (let yy = y + 12; yy < y + H - 12; yy += 9) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 10, yy + 6, W - 20, 3); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + 10, yy, W - 20, 2); }
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 62, y + 8, 4, H - 16);
    } else {
      const lit = k === 5; glassFill(x + 12, y + 12, 48, H - 24, lit); glassFill(x + 68, y + 12, 48, H - 24, lit);
      recess(x + 12, y + 12, 104, H - 24);
      g.fillStyle = fr; g.fillRect(x + 12, y + 84, 104, 8);                         // vasistas kayıt
      if (k === 1 || k === 7) { g.fillStyle = k === 1 ? 'rgba(236,226,205,.85)' : 'rgba(250,250,248,.8)'; g.beginPath(); g.moveTo(x + 12, y + 92); g.quadraticCurveTo(x + 30, y + 170, x + 22, y + H - 12); g.lineTo(x + 12, y + H - 12); g.fill(); g.beginPath(); g.moveTo(x + 116, y + 92); g.quadraticCurveTo(x + 98, y + 170, x + 106, y + H - 12); g.lineTo(x + 116, y + H - 12); g.fill(); }
      if (k === 2) { g.fillStyle = 'rgba(225,222,210,.95)'; g.fillRect(x + 12, y + 12, 104, 90); for (let yy = y + 14; yy < y + 100; yy += 6) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 12, yy, 104, 1.5); } }
      if (k === 5) { g.fillStyle = 'rgba(255,214,150,.45)'; g.fillRect(x + 20, y + 120, 30, 60); }
    }
    if (k === 6) g.restore();
    a.window.push(R(x, y, W, H));
  }
  // --- kapılar (128×256): ahşap çift kanat + üst pencere
  for (let k = 0; k < 4; k++) {
    const x = 1024 + k * 128, y = 0, wood = ['#4a2f1d', '#2f3b2c', '#5b2a22', '#2a2a2e'][k];
    g.fillStyle = '#d8cfbf'; g.fillRect(x, y, 128, 256); g.fillStyle = wood; g.fillRect(x + 10, y + 70, 108, 186);
    glassFill(x + 14, y + 12, 100, 52); g.fillStyle = '#d8cfbf'; g.fillRect(x + 62, y + 12, 4, 52);
    for (const px of [x + 18, x + 68]) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(px, y + 84, 42, 70); g.strokeRect(px, y + 166, 42, 76); }
    g.fillStyle = '#c9a55a'; g.fillRect(x + 58, y + 158, 4, 14); g.fillRect(x + 66, y + 158, 4, 14);
    a.door.push(R(x, y, 128, 256));
  }
  // --- korkuluk (256×128, alfa), bayrak, onay, klima, afiş, poster, düz cam
  { const x = 1536, y = 0; g.strokeStyle = '#1c1b1a'; g.fillStyle = '#1c1b1a'; g.lineWidth = 7; g.strokeRect(x + 4, y + 6, 248, 116); g.lineWidth = 4;
    for (let k = 0; k < 12; k++) { const px = x + 14 + k * 20.5; g.beginPath(); g.moveTo(px, y + 8); g.lineTo(px, y + 120); g.stroke(); }
    for (let k = 0; k < 6; k++) { g.lineWidth = 3; g.beginPath(); g.ellipse(x + 34 + k * 38, y + 64, 14, 22, 0, 0, Math.PI * 2); g.stroke(); }
    a.railing = R(x, y, 256, 128); }
  { const x = 1536, y = 128; g.fillStyle = '#e30a17'; g.fillRect(x, y, 128, 128); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 50, y + 64, 30, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(x + 58, y + 64, 24, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 6 : 14; g.lineTo(x + 86 + Math.cos(an) * rr, y + 64 + Math.sin(an) * rr); } g.fill(); a.flag = R(x, y, 128, 128); }
  { const x = 1664, y = 128; g.fillStyle = '#2e9e5b'; g.beginPath(); g.arc(x + 64, y + 64, 60, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 36, y + 66); g.lineTo(x + 56, y + 88); g.lineTo(x + 94, y + 42); g.stroke(); g.lineCap = 'butt'; a.check = R(x, y, 128, 128); }
  { const x = 1792, y = 0; g.fillStyle = '#e9e9e6'; g.fillRect(x, y, 128, 128); g.fillStyle = '#c9c9c4'; g.fillRect(x, y + 100, 128, 28); g.fillStyle = '#3a3a3a'; g.beginPath(); g.arc(x + 80, y + 54, 36, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#9a9a96'; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + 44, y + 22 + k * 12); g.lineTo(x + 116, y + 22 + k * 12); g.stroke(); } a.ac = R(x, y, 128, 128); }
  { const x = 1920, y = 0; g.fillStyle = '#a3161f'; g.fillRect(x, y, 128, 128); g.fillStyle = '#f6e6b8'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('GALATA', x + 64, y + 50); g.font = '16px sans-serif'; g.fillText('1348', x + 64, y + 80); a.banner = R(x, y, 128, 128); }
  { const x = 1792, y = 128; const gr = g.createLinearGradient(x, y, x, y + 128); gr.addColorStop(0, '#3a6ea5'); gr.addColorStop(1, '#f2b36b'); g.fillStyle = gr; g.fillRect(x, y, 128, 128); g.fillStyle = '#222'; g.fillRect(x + 56, y + 40, 16, 70); g.beginPath(); g.moveTo(x + 52, y + 42); g.lineTo(x + 64, y + 14); g.lineTo(x + 76, y + 42); g.fill(); a.poster = R(x, y, 128, 128); }
  { const x = 1920, y = 128; glassFill(x, y, 128, 128); a.glass = R(x, y, 128, 128); }

  // --- kepenkler (256×256): oluklu metal, bazılarında grafiti
  const graffiti = (x: number, y: number) => { const cols = ['#e04a8a', '#3fb6e0', '#f2d23c', '#53c26b', '#ffffff', '#ff7a2f']; g.lineWidth = 7; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.strokeStyle = cols[(r() * cols.length) | 0]; g.beginPath(); let px = x + 30 + r() * 120, py = y + 90 + r() * 110; g.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.3) * 40; py += (r() - 0.5) * 40; g.lineTo(px, py); } g.stroke(); } g.lineCap = 'butt'; };
  for (let k = 0; k < 8; k++) {
    const x = k * 256, y = 256, base = [['#8d8984'], ['#6d6660'], ['#9fa2a3'], ['#5e504b'], ['#7c8a86'], ['#a49b8c'], ['#4f5156'], ['#8a7d70']][k][0];
    g.fillStyle = base; g.fillRect(x, y, 256, 256);
    for (let yy = y; yy < y + 256; yy += 8) { g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x, yy, 256, 2); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, yy + 5, 256, 2); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, 256, 18); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + 238, 256, 18);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y, 10, 256); g.fillRect(x + 246, y, 10, 256);
    if (k % 2 === 1 || k === 6) graffiti(x, y);
    a.shutter.push(R(x, y, 256, 256));
  }
  // --- genel vitrinler (256×256): sıcak ışıklı iç mekân
  const shelf = (x: number, y: number, w: number, rows: number, item: (ix: number, iy: number) => void) => { for (let rr = 0; rr < rows; rr++) { const yy = y + 40 + rr * 52; g.fillStyle = '#5a4030'; g.fillRect(x + 10, yy + 40, w - 20, 5); for (let ix = x + 16; ix < x + w - 24; ix += 18) item(ix, yy + 40); } };
  const room = (x: number, y: number, wall: string) => { const gr = g.createLinearGradient(x, y, x, y + 256); gr.addColorStop(0, wall); gr.addColorStop(1, '#2a2018'); g.fillStyle = gr; g.fillRect(x, y, 256, 256); g.fillStyle = 'rgba(255,220,160,.35)'; g.beginPath(); g.ellipse(x + 128, y + 20, 110, 30, 0, 0, Math.PI * 2); g.fill(); };
  const frameGlass = (x: number, y: number) => { g.fillStyle = 'rgba(190,215,235,.10)'; g.beginPath(); g.moveTo(x, y + 90); g.lineTo(x + 120, y); g.lineTo(x + 170, y); g.lineTo(x, y + 150); g.fill(); g.strokeStyle = '#1e1c1a'; g.lineWidth = 10; g.strokeRect(x + 5, y + 5, 246, 246); g.lineWidth = 6; g.beginPath(); g.moveTo(x + 128, y); g.lineTo(x + 128, y + 256); g.stroke(); };
  const pick = <T,>(arr: T[]) => arr[(r() * arr.length) | 0];
  const interiors: ((x: number, y: number) => void)[] = [
    (x, y) => { room(x, y, '#d9c7a4'); shelf(x, y, 256, 4, (ix, iy) => { g.fillStyle = pick(['#d23b2e', '#f2c230', '#2f7fc1', '#3aa04a', '#f07f2c', '#ffffff']); g.fillRect(ix, iy - 14 - r() * 14, 13, 30); }); },   // bakkal
    (x, y) => { room(x, y, '#e8ddd0'); g.fillStyle = '#444'; g.fillRect(x + 20, y + 60, 216, 4); for (let ix = x + 26; ix < x + 230; ix += 22) { g.fillStyle = pick(['#a6343a', '#25344f', '#e8d6b0', '#6b8f71', '#1d1d1d', '#c97b52']); g.beginPath(); g.moveTo(ix, y + 64); g.lineTo(ix + 20, y + 64); g.lineTo(ix + 24, y + 160); g.lineTo(ix - 4, y + 160); g.fill(); } },   // butik
    (x, y) => { room(x, y, '#2b3a55'); for (let i = 0; i < 26; i++) { const cx = x + 20 + r() * 216, cy = y + 30 + r() * 150, rr = 7 + r() * 9; g.fillStyle = '#1f4fa8'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, rr * 0.6, 0, 7); g.fill(); g.fillStyle = '#7fc4f0'; g.beginPath(); g.arc(cx, cy, rr * 0.4, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(cx, cy, rr * 0.2, 0, 7); g.fill(); } },   // nazarlık
    (x, y) => { room(x, y, '#3a2a22'); for (let i = 0; i < 14; i++) { const cx = x + 20 + (i % 5) * 50, cy = y + 30 + Math.floor(i / 5) * 60; g.fillStyle = pick(['#ff9f43', '#e84393', '#00b894', '#fdcb6e', '#0984e3', '#d63031']); g.beginPath(); g.ellipse(cx, cy + 20, 15, 18, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(cx - 2, cy, 4, 6); g.strokeStyle = '#c9a55a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, y); g.lineTo(cx, cy + 2); g.stroke(); } },   // mozaik lamba
    (x, y) => { room(x, y, '#e0d3bd'); for (const tx of [x + 40, x + 150]) { g.fillStyle = '#f5f1e8'; g.fillRect(tx, y + 150, 70, 8); g.fillStyle = '#5a3d2a'; g.fillRect(tx + 32, y + 158, 6, 60); g.fillStyle = '#3a2a20'; g.fillRect(tx - 10, y + 165, 14, 50); g.fillRect(tx + 66, y + 165, 14, 50); } },   // lokanta
    (x, y) => { room(x, y, '#141414'); for (let i = 0; i < 40; i++) { g.fillStyle = pick(['#f5d77a', '#ffffff', '#e0b84c']); g.fillRect(x + 20 + r() * 216, y + 80 + r() * 90, 3, 3); } g.fillStyle = '#2a2a2a'; g.fillRect(x + 10, y + 180, 236, 40); },   // kuyumcu
    (x, y) => { room(x, y, '#f0ede6'); for (let i = 0; i < 5; i++) { const fx = x + 18 + i * 46, fy = y + 50 + (i % 2) * 30; g.fillStyle = '#2a2622'; g.fillRect(fx, fy, 40, 52); g.fillStyle = pick(['#d9a441', '#4a7fb5', '#c0504d', '#6b9e6b', '#e8c39e']); g.fillRect(fx + 4, fy + 4, 32, 44); } },   // galeri
    (x, y) => { room(x, y, '#c9a27a'); shelf(x, y, 256, 3, (ix, iy) => { g.fillStyle = pick(['#8a2b2b', '#c46b2b', '#e2c27a', '#2b4f8a']); g.beginPath(); g.arc(ix + 6, iy - 10, 9, 0, 7); g.fill(); }); g.fillStyle = '#b53'; g.fillRect(x + 20, y + 200, 216, 30); for (let k = 0; k < 8; k++) { g.fillStyle = pick(['#a3161f', '#1f4d7a', '#e0b84c']); g.fillRect(x + 22 + k * 27, y + 202, 22, 26); } },   // halı-kilim
  ];
  // ek vitrinler (2. sıra, y 2048): kafe, eczane, kuaför, çiçekçi, baharatçı, saatçi, optik, ayakkabıcı
  const counter = (x: number, y: number, col: string) => { g.fillStyle = col; g.fillRect(x + 8, y + 176, 240, 64); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 8, y + 176, 240, 5); };
  interiors.push(
    (x, y) => { room(x, y, '#d8c3a5'); g.fillStyle = '#2a1d14'; g.fillRect(x + 20, y + 30, 216, 60); g.fillStyle = '#f3e6c4'; g.font = 'bold 15px sans-serif'; for (let k = 0; k < 4; k++) g.fillRect(x + 32, y + 42 + k * 12, 90 + r() * 80, 4); counter(x, y, '#6b4a32'); g.fillStyle = '#b9b9b6'; g.fillRect(x + 150, y + 130, 60, 46); g.fillStyle = '#333'; g.fillRect(x + 160, y + 150, 10, 20); for (let k = 0; k < 5; k++) { g.fillStyle = '#fff'; g.fillRect(x + 30 + k * 22, y + 160, 14, 16); } },   // kafe
    (x, y) => { room(x, y, '#f4f6f4'); shelf(x, y, 256, 3, (ix, iy) => { g.fillStyle = pick(['#ffffff', '#e8f1f8', '#d8eedd', '#fbe9e7']); g.fillRect(ix, iy - 20, 14, 20); g.fillStyle = pick(['#2a8a4a', '#c8102e', '#1f5b9a']); g.fillRect(ix + 2, iy - 14, 10, 4); }); g.fillStyle = '#2bb24c'; g.fillRect(x + 108, y + 196, 40, 12); g.fillRect(x + 122, y + 182, 12, 40); },   // eczane
    (x, y) => { room(x, y, '#e9e4dc'); for (const mx of [x + 22, x + 100, x + 178]) { g.fillStyle = '#c9d6df'; g.fillRect(mx, y + 40, 56, 90); g.strokeStyle = '#1d1d1f'; g.lineWidth = 4; g.strokeRect(mx, y + 40, 56, 90); g.fillStyle = '#1d1d1f'; g.fillRect(mx + 8, y + 150, 40, 34); g.fillRect(mx + 24, y + 184, 8, 40); } },   // kuaför
    (x, y) => { room(x, y, '#eef3e6'); for (let i = 0; i < 9; i++) { const cx = x + 22 + (i % 5) * 52 + (i > 4 ? 26 : 0), cy = y + 150 - (i > 4 ? 70 : 0); g.fillStyle = '#6d6a60'; g.fillRect(cx - 14, cy + 20, 28, 40); g.fillStyle = '#3f7a3a'; g.beginPath(); g.arc(cx, cy + 6, 20, 0, 7); g.fill(); for (let k = 0; k < 6; k++) { g.fillStyle = pick(['#e84a5f', '#f7d046', '#ffffff', '#b05cc6', '#ff8c42']); g.beginPath(); g.arc(cx + (r() - 0.5) * 30, cy + (r() - 0.5) * 24, 6, 0, 7); g.fill(); } } },   // çiçekçi
    (x, y) => { room(x, y, '#b98a5a'); for (let k = 0; k < 8; k++) { const cx = x + 20 + (k % 4) * 58, cy = y + 70 + Math.floor(k / 4) * 90; g.fillStyle = '#d9c7a1'; g.fillRect(cx, cy + 10, 48, 60); g.fillStyle = ['#c0392b', '#e67e22', '#f1c40f', '#7d5a3c', '#5a7d2a', '#8e2b1f', '#d35400', '#b7950b'][k]; g.beginPath(); g.ellipse(cx + 24, cy + 12, 24, 10, 0, 0, 7); g.fill(); } },   // baharat
    (x, y) => { room(x, y, '#3a2c24'); for (let k = 0; k < 9; k++) { const cx = x + 40 + (k % 3) * 88, cy = y + 50 + Math.floor(k / 3) * 66, rr = 18 + (k % 2) * 6; g.fillStyle = '#c9a55a'; g.beginPath(); g.arc(cx, cy, rr + 4, 0, 7); g.fill(); g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + rr * 0.6 * Math.cos(k), cy + rr * 0.6 * Math.sin(k)); g.moveTo(cx, cy); g.lineTo(cx, cy - rr * 0.8); g.stroke(); } },   // saatçi
    (x, y) => { room(x, y, '#f2efe9'); for (let row = 0; row < 4; row++) { g.fillStyle = '#d9d4cc'; g.fillRect(x + 14, y + 60 + row * 44, 228, 4); for (let k = 0; k < 6; k++) { const cx = x + 32 + k * 38, cy = y + 50 + row * 44; g.strokeStyle = pick(['#1d1d1f', '#8a5a2b', '#a3161f', '#1f4d7a']); g.lineWidth = 3; g.beginPath(); g.arc(cx - 7, cy, 7, 0, 7); g.arc(cx + 7, cy, 7, Math.PI, Math.PI * 3); g.stroke(); } } },   // optik
    (x, y) => { room(x, y, '#e6ddd0'); shelf(x, y, 256, 3, (ix, iy) => { g.fillStyle = pick(['#2a2a2a', '#7a4a2a', '#f2f2f2', '#a3161f', '#1f4d7a']); g.beginPath(); g.moveTo(ix, iy); g.lineTo(ix + 22, iy); g.lineTo(ix + 22, iy - 8); g.lineTo(ix + 8, iy - 14); g.lineTo(ix, iy - 14); g.fill(); }); },   // ayakkabı
  );
  interiors.forEach((f, k) => { const x = (k % 8) * 256, y = k < 8 ? 512 : 2048; f(x, y); frameGlass(x, y); a.interior.push(R(x, y, 256, 256)); });

  // --- özel vitrinler (256×256): dükkân türüne göre mal
  const ud = (cx: number, cy: number, s: number, col = '#8a5a2b') => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy + 22 * s, 20 * s, 26 * s, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(cx, cy + 18 * s, 5 * s, 0, 7); g.fill(); g.fillStyle = col; g.fillRect(cx - 3 * s, cy - 30 * s, 6 * s, 30 * s); g.fillStyle = '#2a1a10'; g.fillRect(cx - 4 * s, cy - 34 * s, 8 * s, 6 * s); };
  const guitar = (cx: number, cy: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy + 30, 17, 15, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx, cy + 8, 13, 12, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(cx, cy + 20, 5, 0, 7); g.fill(); g.fillStyle = '#3a2516'; g.fillRect(cx - 3, cy - 42, 6, 46); };
  const drawSpecial: Record<VitrinKind, (x: number, y: number) => void> = {
    muzik: (x, y) => { room(x, y, '#c08a52'); ud(x + 45, y + 70, 1.1); ud(x + 110, y + 62, 1.2, '#a8743c'); guitar(x + 175, y + 80, '#c4472d'); guitar(x + 220, y + 76, '#d9a441'); ud(x + 70, y + 160, 1, '#6e4521'); g.fillStyle = '#9b6b3a'; g.beginPath(); g.ellipse(x + 160, y + 205, 26, 14, 0, 0, 7); g.fill(); g.fillStyle = '#e8d9b8'; g.beginPath(); g.ellipse(x + 160, y + 198, 24, 7, 0, 0, 7); g.fill(); g.fillStyle = '#9b6b3a'; g.fillRect(x + 145, y + 200, 30, 40); },
    ney: (x, y) => { room(x, y, '#3f5a46'); for (let k = 0; k < 16; k++) { const px = x + 16 + k * 14; g.fillStyle = k % 3 ? '#d8c38f' : '#c7ad72'; g.fillRect(px, y + 30 + (k % 2) * 8, 6, 170); for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(80,60,30,.6)'; g.fillRect(px, y + 70 + j * 32, 6, 2); } } ud(x + 200, y + 150, 1, '#7a4a22'); },
    mevlevihane: (x, y) => { g.fillStyle = '#e6dcc6'; g.fillRect(x, y, 256, 256); g.fillStyle = '#2f4a3a'; g.beginPath(); g.moveTo(x + 40, y + 256); g.lineTo(x + 40, y + 110); g.arc(x + 128, y + 110, 88, Math.PI, 0); g.lineTo(x + 216, y + 256); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 128, y + 30); g.lineTo(x + 128, y + 256); g.stroke(); for (const px of [x + 60, x + 140]) for (const py of [y + 120, y + 190]) g.strokeRect(px, py, 56, 56); g.fillStyle = '#c9a55a'; g.beginPath(); g.arc(x + 118, y + 170, 4, 0, 7); g.arc(x + 138, y + 170, 4, 0, 7); g.fill(); },
    simit: (x, y) => { g.fillStyle = '#f3e7cf'; g.fillRect(x, y, 256, 256); for (let row = 0; row < 5; row++) for (let k = 0; k < 6; k++) { const cx = x + 26 + k * 41 + (row % 2) * 18, cy = y + 40 + row * 44; g.strokeStyle = '#a5652a'; g.lineWidth = 12; g.beginPath(); g.ellipse(cx, cy, 16, 12, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(250,240,210,.8)'; for (let s = 0; s < 6; s++) g.fillRect(cx - 14 + r() * 28, cy - 12 + r() * 6, 2, 2); } g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, 250, 250); },
    kahve: (x, y) => { room(x, y, '#8a5a3a'); shelf(x, y, 256, 2, (ix, iy) => { g.fillStyle = '#b87333'; g.beginPath(); g.moveTo(ix, iy); g.lineTo(ix + 12, iy); g.lineTo(ix + 10, iy - 16); g.lineTo(ix + 2, iy - 16); g.fill(); g.fillRect(ix + 10, iy - 14, 8, 3); }); for (const tx of [x + 50, x + 170]) { g.fillStyle = '#f2ead8'; g.beginPath(); g.ellipse(tx, y + 190, 34, 8, 0, 0, 7); g.fill(); g.fillStyle = '#3a2a20'; g.fillRect(tx - 3, y + 192, 6, 50); g.fillStyle = '#fff'; g.fillRect(tx - 10, y + 178, 8, 9); g.fillRect(tx + 6, y + 178, 8, 9); } },
    lokum: (x, y) => { room(x, y, '#f0dfe2'); for (let row = 0; row < 4; row++) { const yy = y + 40 + row * 52, col = ['#e88fae', '#9ccf6e', '#f6f1e6', '#f4c542', '#d9534f'][row % 5]; g.fillStyle = '#c0c0c0'; g.fillRect(x + 12, yy + 30, 232, 6); for (let k = 0; k < 12; k++) { g.fillStyle = k % 4 === 3 ? '#9ccf6e' : col; g.fillRect(x + 16 + k * 19, yy + 12 + (k % 2) * 2, 15, 16); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 16 + k * 19, yy + 12, 15, 3); } } for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(220,240,255,.5)'; g.fillRect(x + 20 + k * 58, y + 210, 40, 40); g.fillStyle = ['#e74c3c', '#f39c12', '#27ae60', '#8e44ad'][k]; g.fillRect(x + 24 + k * 58, y + 226, 32, 22); } },
    cini: (x, y) => { room(x, y, '#f2f0ea'); for (let row = 0; row < 3; row++) for (let k = 0; k < 4; k++) { const cx = x + 36 + k * 61, cy = y + 50 + row * 70, rr = 26; g.fillStyle = '#fbfbfb'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); g.strokeStyle = '#1d4fa0'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, rr - 3, 0, 7); g.stroke(); g.fillStyle = (row + k) % 3 === 0 ? '#c0392b' : '#1d4fa0'; for (let p = 0; p < 6; p++) { const an = (p / 6) * Math.PI * 2; g.beginPath(); g.ellipse(cx + Math.cos(an) * 12, cy + Math.sin(an) * 12, 5, 3, an, 0, 7); g.fill(); } g.fillStyle = '#2e8b57'; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill(); } },
    antika: (x, y) => { room(x, y, '#6b4a32'); g.fillStyle = '#c9a55a'; g.beginPath(); g.moveTo(x + 60, y + 140); g.lineTo(x + 20, y + 60); g.quadraticCurveTo(x + 70, y + 50, x + 90, y + 80); g.closePath(); g.fill(); g.fillStyle = '#4a2f1d'; g.fillRect(x + 40, y + 140, 50, 40); for (let i = 0; i < 4; i++) { g.fillStyle = '#b87333'; g.beginPath(); g.arc(x + 130 + i * 30, y + 190, 12, 0, 7); g.fill(); } g.strokeStyle = '#c9a55a'; g.lineWidth = 6; g.strokeRect(x + 140, y + 40, 80, 100); g.fillStyle = '#3a5a6a'; g.fillRect(x + 146, y + 46, 68, 88); g.fillStyle = '#e6d8a8'; g.beginPath(); g.arc(x + 200, y + 20, 14, 0, 7); g.fill(); },
    sahaf: (x, y) => { room(x, y, '#4a3626'); for (let row = 0; row < 4; row++) { const yy = y + 24 + row * 56; g.fillStyle = '#2e2016'; g.fillRect(x + 8, yy + 48, 240, 6); for (let bx = x + 10; bx < x + 244;) { const w = 6 + r() * 9, h = 30 + r() * 16; g.fillStyle = pick(['#7a1f24', '#1f3d6b', '#2e5d3a', '#c9a55a', '#d8cbb0', '#5b2a4a', '#8a5a2b', '#1d1d1d']); g.fillRect(bx, yy + 48 - h, w, h); bx += w + 1; } } },
    firin: (x, y) => { room(x, y, '#e6c38f'); for (let row = 0; row < 3; row++) { const yy = y + 50 + row * 62; g.fillStyle = '#8a8a8a'; g.fillRect(x + 12, yy + 24, 232, 4); for (let k = 0; k < 6; k++) { g.fillStyle = pick(['#c4823a', '#b0702c', '#d9a05a']); g.beginPath(); g.ellipse(x + 34 + k * 38, yy + 12, 16, 10, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,240,200,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 26 + k * 38, yy + 8); g.lineTo(x + 40 + k * 38, yy + 14); g.stroke(); } } },
    dondurma: (x, y) => { room(x, y, '#f3ece0'); g.fillStyle = '#d0d4d8'; g.fillRect(x + 10, y + 150, 236, 90); for (let k = 0; k < 6; k++) { g.fillStyle = ['#f7e7c6', '#c46b8a', '#6bc48a', '#8a5a3a', '#f2d23c', '#e8e8e8'][k]; g.beginPath(); g.ellipse(x + 32 + k * 38, y + 160, 16, 9, 0, 0, 7); g.fill(); } g.fillStyle = '#c0392b'; g.fillRect(x + 100, y + 40, 40, 26); g.fillStyle = '#1d1d1d'; g.fillRect(x + 118, y + 34, 4, 8); for (let k = 0; k < 5; k++) { g.fillStyle = '#d9a05a'; g.beginPath(); g.moveTo(x + 30 + k * 46, y + 120); g.lineTo(x + 40 + k * 46, y + 90); g.lineTo(x + 20 + k * 46, y + 90); g.fill(); g.fillStyle = '#f7e7c6'; g.beginPath(); g.arc(x + 30 + k * 46, y + 86, 10, 0, 7); g.fill(); } },
    kartpostal: (x, y) => { room(x, y, '#ece6da'); for (let row = 0; row < 4; row++) for (let k = 0; k < 6; k++) { const px = x + 14 + k * 39, py = y + 24 + row * 54, gr = g.createLinearGradient(px, py, px, py + 44); gr.addColorStop(0, pick(['#3a6ea5', '#5aa0d8', '#f2b36b', '#1f2f5a'])); gr.addColorStop(1, pick(['#f2d4a0', '#d97b4a', '#8fb3c9'])); g.fillStyle = gr; g.fillRect(px, py, 34, 46); g.fillStyle = '#222'; g.fillRect(px + 15, py + 16, 5, 26); g.beginPath(); g.moveTo(px + 13, py + 17); g.lineTo(px + 17.5, py + 6); g.lineTo(px + 22, py + 17); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(px, py, 34, 46); } },
  };
  specials.forEach(([id, kind], k) => { const x = (k % 8) * 256, y = 768 + Math.floor(k / 8) * 256; drawSpecial[kind](x, y); if (kind !== 'mevlevihane' && kind !== 'simit') frameGlass(x, y); a.special[id] = R(x, y, 256, 256); });
  // --- tenteler (256×256, 4 adet): dikey çizgili / düz
  const awnCols: [string, string][] = [['#a3161f', '#f4ede0'], ['#1f5b3a', '#f4ede0'], ['#7a1f24', '#7a1f24'], ['#2b2b2b', '#2b2b2b']];
  awnCols.forEach(([c1, c2], k) => { const x = 1024 + k * 256, y = 1024; for (let s = 0; s < 8; s++) { g.fillStyle = s % 2 ? c2 : c1; g.fillRect(x + s * 32, y, 32, 256); } g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + 230, 256, 26); a.awning.push(R(x, y, 256, 256)); });

  // --- tabelalar (512×128)
  const signBoard = (x: number, y: number, text: string, bg: string, fg: string, gold = false) => {
    g.fillStyle = bg; g.fillRect(x, y, 512, 128); g.strokeStyle = gold ? '#c9a55a' : 'rgba(255,255,255,.35)'; g.lineWidth = 6; g.strokeRect(x + 8, y + 8, 496, 112);
    let fs = 78; g.font = `bold ${fs}px "Trebuchet MS", "DejaVu Sans", sans-serif`; while (g.measureText(text).width > 450 && fs > 24) { fs -= 4; g.font = `bold ${fs}px "Trebuchet MS", "DejaVu Sans", sans-serif`; }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x + 256, y + 68); g.textBaseline = 'alphabetic';
  };
  GENERIC_SIGNS.forEach(([t, bg, fg], k) => { const x = (k % 4) * 512, y = k < 12 ? 1280 + Math.floor(k / 4) * 128 : 2304 + Math.floor((k - 12) / 4) * 128; signBoard(x, y, t, bg, fg); a.sign.push(R(x, y, 512, 128)); });
  const specialBg: Record<VitrinKind, [string, string]> = { muzik: ['#1d1d1f', '#e8c46a'], ney: ['#22402f', '#f3e6c4'], mevlevihane: ['#e9e2d0', '#2f4a3a'], simit: ['#b3261e', '#ffffff'], kahve: ['#3b2418', '#f0d39a'],
    lokum: ['#8a1f4a', '#fde8f0'], cini: ['#1d4fa0', '#ffffff'], antika: ['#2a2622', '#d9c28c'], sahaf: ['#5b2a22', '#f3e6c4'], firin: ['#f3e6c4', '#7a3b1c'], dondurma: ['#ffffff', '#c0392b'], kartpostal: ['#26324a', '#ffffff'] };
  specials.forEach(([id, kind, text], k) => { const x = (k % 4) * 512, y = 1664 + Math.floor(k / 4) * 128; signBoard(x, y, text, specialBg[kind][0], specialBg[kind][1], true); a.specialSign[id] = R(x, y, 512, 128); });

  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true;
  a.texture = t; atlasCache = { key, a }; return a;
}
