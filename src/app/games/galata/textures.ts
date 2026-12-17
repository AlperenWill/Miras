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
  const pal = ['#9e978c', '#aaa294', '#938b80', '#b3aa98', '#a0927f', '#8a847c', '#b0a491', '#a39a8b', '#968f86'];
  const stone = (x: number, y: number, w: number, hh: number, color: string, brick: boolean) => {
    const j = () => (r() - 0.5) * 8, pts = [[x + 4 + j(), y + 4 + j()], [x + w - 4 + j(), y + 4 + j()], [x + w - 4 + j(), y + hh - 4 + j()], [x + 4 + j(), y + hh - 4 + j()]];
    const path = new Path2D(); path.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= 4; i++) { const p = pts[i % 4], q = pts[i - 1]; path.quadraticCurveTo(q[0] + (p[0] - q[0]) * 0.5 + j(), q[1] + (p[1] - q[1]) * 0.5 + j(), p[0], p[1]); }
    c.fillStyle = color; c.fill(path); if (!brick) { c.save(); c.clip(path); c.fillStyle = 'rgba(255,250,235,.10)'; c.fillRect(x, y, w, 6); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x, y + hh - 9, w, 9); c.restore(); }
    const gr = h.createRadialGradient(x + w / 2, y + hh / 2, 2, x + w / 2, y + hh / 2, Math.max(w, hh) * 0.62); gr.addColorStop(0, brick ? '#a8a8a8' : '#e2e2e2'); gr.addColorStop(1, '#808080'); h.fillStyle = gr; h.fill(path);
  };
  let y = 0;
  while (y < N) { const ch = Math.min(N - y, 50 + r() * 60); let x = -r() * 120; const brickRow = false;
    while (x < N) { const brick = brickRow || r() < 0.015, w = brick ? 70 + r() * 40 : 60 + r() * 190, hh = brick ? Math.min(ch, 22) : ch - r() * 14;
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
