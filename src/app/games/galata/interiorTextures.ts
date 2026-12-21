/**
 * Galata Kulesi — iç mekân dokuları ve ortak iç mekân geometrisi (zindan, merdiven, sergi).
 *
 * Referans: kullanıcının verdiği merdiven fotoğrafı (kalın moloz taş duvar: iri koyu gri/mavimsi taşlar, kalın
 * açık renk kireç harcı; kırmızı tuğla beşik tonoz ve tuğla kemerli nişler; bej basamaklarda siyah kaymaz şerit;
 * duvar boyunca sıcak LED'li tutamak) ve Wikimedia Commons "Interior of Galata Tower" kategorisindeki dosya
 * açıklamaları (bkz. README "İç mekân"). Hepsi prosedüreldir: görüntü dosyası yok, CanvasTexture + Sobel normal.
 *
 * Kural: Bu dosyadaki bütün geometrilerde UV **metre** cinsindendir; dokuların `repeat` değeri 1 / karo boyu.
 * Böylece her yüzeyde taş ve tuğla aynı gerçek ölçüde görünür.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* ---------------- yardımcılar ---------------- */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const canvas = (w: number, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** Yükseklik haritasından (kırmızı kanal) Sobel ile teğet uzayı normal haritası; kenarlar sarar (karo) */
function heightToNormal(src: HTMLCanvasElement, k: number) {
  const w = src.width, h = src.height, d = src.getContext('2d')!.getImageData(0, 0, w, h).data;
  const out = canvas(w, h), g = out.getContext('2d')!, img = g.createImageData(w, h), o = img.data;
  const H = (x: number, y: number) => d[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x - 1, y) - H(x - 1, y + 1)) * k;
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x, y - 1) - H(x + 1, y - 1)) * k;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    o[i] = (-dx / l * 0.5 + 0.5) * 255; o[i + 1] = (dy / l * 0.5 + 0.5) * 255; o[i + 2] = (1 / l * 0.5 + 0.5) * 255; o[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return out;
}
/** Doku: metre cinsinden UV için repeat = 1 / karo (m) */
function tex(cv: HTMLCanvasElement, srgb: boolean, tile: number) {
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(1 / tile, 1 / tile); return t;
}
/** Tüm piksellere hafif tanecik (sıva/taş yüzeyi) */
function grain(g: CanvasRenderingContext2D, w: number, h: number, amt: number, r: () => number) {
  const img = g.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
}
/** Karo kenarlarında sarmak için şekli dokuz konumda çiz */
const wrapDraw = (size: number, x: number, y: number, rad: number, f: (ox: number, oy: number) => void) => {
  for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
    if (x + ox + rad < 0 || x + ox - rad > size || y + oy + rad < 0 || y + oy - rad > size) continue;
    f(x + ox, y + oy);
  }
};

type Pair = { map: THREE.CanvasTexture; normal: THREE.CanvasTexture };

/* ---------------- moloz taş duvar (fotoğraftaki gibi) ----------------
 * 1024 px = 2,4 m. İri (25–55 cm), düzensiz çokgen, koyu gri/mavimsi taşlar; arada 3–8 cm kalın, açık kireç harcı.
 * Yer yer küçük taş ve kırmızı tuğla kırıkları (fotoğrafta da var). */
export const RUBBLE_TILE = 2.4;
const rubbleCache: Record<string, Pair> = {};
/** light: kule katlarındaki (müze) açık renkli, kireç harçlı taş: bej/açık gri taşlar, daha az zıtlık */
export function rubbleTextures(light = false): Pair {
  const key = light ? 'light' : 'dark';
  if (rubbleCache[key]) return rubbleCache[key];
  if (light) return (rubbleCache[key] = museumRubble());
  const S = 1024, r = rng(1348), col = canvas(S), hc = canvas(S), g = col.getContext('2d')!, h = hc.getContext('2d')!;
  g.fillStyle = light ? '#ddd5c6' : '#d5ccbc'; g.fillRect(0, 0, S, S);
  h.fillStyle = '#4a4a4a'; h.fillRect(0, 0, S, S);
  // harç: kaba kum tanecikleri
  for (let i = 0; i < 9000; i++) { const x = r() * S, y = r() * S, s = 1 + r() * 2.5, v = 170 + r() * 70; g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(x, y, s, s); }
  const palette = light ? ['#a39684', '#b09f86', '#978b7a', '#bca98c', '#c7b699', '#9d9182', '#8a8073', '#b3a48d', '#c1ae92', '#958a7c', '#ab9a82', '#7d766c'] : ['#424952', '#4c535d', '#575e68', '#3b4048', '#646a72', '#5a5650', '#6d675d', '#4a4e55', '#8f8573', '#33383f', '#6b7079'];
  const stone = (cx: number, cy: number, rx: number, ry: number, small: boolean) => {
    // köşeli, düzensiz kırık taş: az köşe, güçlü yarıçap sapması
    const n = 6 + Math.floor(r() * 5), rot = (r() - 0.5) * 1.2, pts: [number, number][] = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + (r() - 0.5) * 0.45, j = 0.74 + r() * 0.3; pts.push([Math.cos(a + rot) * rx * j, Math.sin(a + rot) * ry * j]); }
    // kenarları kır: her kenarın ortasına içe/dışa sapmış bir köşe ekle (yonu taşın pürüzlü kenarı)
    for (let k = n - 1; k >= 0; k--) {
      const [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % n], mx = (ax + bx) / 2, my = (ay + by) / 2, l = Math.hypot(bx - ax, by - ay), q = (r() - 0.4) * 0.16 * l;
      pts.splice(k + 1, 0, [mx + (-(by - ay) / l) * -q + (r() - 0.5) * 0.1 * l, my + ((bx - ax) / l) * -q]);
    }
    const brickBit = small && r() < (light ? 0.04 : 0.25), base = brickBit ? ['#8e4a32', '#a35a3a', '#7b3f2b'][Math.floor(r() * 3)] : palette[Math.floor(r() * palette.length)];
    const lighter = r() * 0.25, specks = Math.floor(rx * ry / 60);
    const seeds = Array.from({ length: specks }, () => [(r() - 0.5) * 2 * rx, (r() - 0.5) * 2 * ry, 1 + r() * 4, r()]);
    wrapDraw(S, cx, cy, Math.max(rx, ry) * 1.2, (x, y) => {
      const p = new Path2D(); pts.forEach(([px, py], k) => (k ? p.lineTo(x + px, y + py) : p.moveTo(x + px, y + py))); p.closePath();
      g.save(); g.fillStyle = base; g.fill(p); g.clip(p);
      // yüzey: kırık taş yüzlerinin açık/koyu lekeleri
      for (const [sx, sy, ss, sv] of seeds) { g.fillStyle = sv > 0.5 ? `rgba(220,225,230,${0.05 + lighter * 0.3})` : `rgba(10,12,16,${light ? 0.1 : 0.16})`; g.beginPath(); g.ellipse(x + sx, y + sy, ss * 3, ss * 1.6, sv * 3, 0, 6.3); g.fill(); }
      const gr = g.createLinearGradient(x - rx, y - ry, x + rx, y + ry); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(0,0,0,.22)');
      g.fillStyle = gr; g.fillRect(x - rx * 1.3, y - ry * 1.3, rx * 2.6, ry * 2.6);
      g.lineWidth = 10; g.strokeStyle = light ? 'rgba(40,32,24,.14)' : 'rgba(15,15,18,.22)'; g.stroke(p);   // kenarda iç gölge (taş harçtan çıkıntılı)
      g.restore();
      g.strokeStyle = light ? 'rgba(90,80,66,.22)' : 'rgba(90,80,66,.45)'; g.lineWidth = light ? 1.5 : 3; g.stroke(p);
      h.save(); const hg = h.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); hg.addColorStop(0, '#e6e6e6'); hg.addColorStop(0.7, '#b0b0b0'); hg.addColorStop(1, '#7a7a7a');
      h.fillStyle = hg; h.fill(p); h.restore();
    });
  };
  // büyük taşlar: titreşimli ızgara
  // sıralar hafifçe kaydırılmış (yatay yatırılmış taşlar); taşlar birbirine yakın, harç ~%30
  const N = light ? 8 : 6, cell = S / N;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const big = r() < 0.3, rx = cell * (big ? 0.7 + r() * 0.12 : 0.48 + r() * 0.16), ry = cell * (big ? 0.55 + r() * 0.1 : 0.4 + r() * 0.14);
    stone((i + 0.5 + (j % 2) * 0.5) * cell + (r() - 0.5) * cell * 0.34, (j + 0.5) * cell + (r() - 0.5) * cell * 0.26, rx, ry, false);
  }
  // ara taşlar (boşluklarda)
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) if (r() < 0.7) stone((i + (j % 2) * 0.5) * cell + (r() - 0.5) * 30, j * cell + (r() - 0.5) * 24, (22 + r() * 22) * (light ? 0.8 : 1), (16 + r() * 14) * (light ? 0.8 : 1), true);
  grain(g, S, S, 14, r); grain(h, S, S, 18, r);
  rubbleCache[key] = { map: tex(col, true, RUBBLE_TILE), normal: tex(heightToNormal(hc, 3.2), false, RUBBLE_TILE) };
  return rubbleCache[key];
}

/**
 * Kule katlarının (müze) moloz taş duvarı, fotoğraflara göre: 15–40 cm, düzensiz, yatık yerleşmiş bej/açık gri/okr taşlar;
 * arada geniş, içeri çekik açık kireç harcı. Çizim: ağırlıklı Voronoi (taş başına yarıçap), sarmalı karo.
 * 1024 px = 2,4 m. Taş yüzeyi iki oktav değer gürültüsüyle lekelenir; kenarlara doğru hafif kararır (yuvarlak taş).
 */
function museumRubble(): Pair {
  const S = 1024, r = rng(2207);
  // taş merkezleri: değişken yarıçaplı dart atışı
  const pts: { x: number; y: number; rad: number; c: [number, number, number]; tilt: number }[] = [];
  const pal = ['#b7a993', '#c4b59c', '#a99c88', '#cdbfa6', '#9f9586', '#bcae95', '#d3c6ae', '#a89a83', '#b9a47f', '#958d82', '#c7b28f', '#aea594'];
  const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const wd = (a: number, b: number) => { const d = Math.abs(a - b) % S; return Math.min(d, S - d); };
  for (let k = 0; k < 9000 && pts.length < 260; k++) {
    const rad = 36 + Math.pow(r(), 2.2) * 120, x = r() * S, y = r() * S;
    if (pts.some((p) => Math.hypot(wd(p.x, x), wd(p.y, y) * 1.35) < (p.rad + rad) * 0.86)) continue;
    pts.push({ x, y, rad, c: hex(pal[Math.floor(r() * pal.length)]), tilt: (r() - 0.5) * 0.5 });
  }
  // ızgara araması
  const G = 8, cs = S / G, grid: number[][] = Array.from({ length: G * G }, () => []);
  pts.forEach((p, i) => grid[Math.floor(p.y / cs) * G + Math.floor(p.x / cs)].push(i));
  // değer gürültüsü (sarmalı)
  const noiseGrid = (n: number) => { const v = Array.from({ length: n * n }, () => r()); return (x: number, y: number) => {
    const fx = (x / S) * n, fy = (y / S) * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const at = (i: number, j: number) => v[(((j % n) + n) % n) * n + (((i % n) + n) % n)];
    return (at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy; }; };
  const n1 = noiseGrid(32), n2 = noiseGrid(128), n3 = noiseGrid(16);
  const col = canvas(S), hc = canvas(S), g = col.getContext('2d')!, h = hc.getContext('2d')!;
  const ci = g.createImageData(S, S), hi = h.createImageData(S, S), C = ci.data, H = hi.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    // en yakın iki taş (yarıçapa bölünmüş uzaklık; yatay yatık taş için dikey 1,35 kat)
    let b1 = 1e9, b2 = 1e9, i1 = 0, i2 = 0;
    const gx = Math.floor(x / cs), gy = Math.floor(y / cs);
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      for (const i of grid[(((gy + oy) % G + G) % G) * G + (((gx + ox) % G + G) % G)]) {
        const p = pts[i]; let dx = x - p.x, dy = y - p.y; if (dx > S / 2) dx -= S; if (dx < -S / 2) dx += S; if (dy > S / 2) dy -= S; if (dy < -S / 2) dy += S;
        // güç (power) uzaklığı: sınırlar düz olur, taşlar köşeli çokgen görünür
        const rx = dx + dy * p.tilt, ry = dy * 1.45, d = rx * rx + ry * ry - p.rad * p.rad;
        if (d < b1) { b2 = b1; i2 = i1; b1 = d; i1 = i; } else if (d < b2) { b2 = d; i2 = i; }
      }
    }
    const p = pts[i1], q = pts[i2], nz = n1(x, y);
    let sx = q.x - p.x, sy = q.y - p.y; if (sx > S / 2) sx -= S; if (sx < -S / 2) sx += S; if (sy > S / 2) sy -= S; if (sy < -S / 2) sy += S;
    const edge = (b2 - b1) / (2 * Math.hypot(sx, sy * 1.45) + 1e-3) + (nz - 0.5) * 9 + (n2(x, y) - 0.5) * 5;   // px; iki taş arasındaki sınıra uzaklık (pürüzlü)
    const o = (y * S + x) * 4, mortar = 7 + n3(x, y) * 7;
    if (edge < mortar || b1 > p.rad * p.rad * 0.6) {
      const v = 200 + (n2(x, y) - 0.5) * 26 + (r() - 0.5) * 14;
      C[o] = v; C[o + 1] = v - 6; C[o + 2] = v - 17; H[o] = 60 + n2(x, y) * 30;
    } else {
      const t = Math.min(1, (edge - mortar) / 22), shade = 0.8 + 0.2 * t, spot = 0.86 + nz * 0.22 + (n2(x, y) - 0.5) * 0.16 + (r() - 0.5) * 0.06;
      C[o] = p.c[0] * shade * spot; C[o + 1] = p.c[1] * shade * spot; C[o + 2] = p.c[2] * shade * spot; H[o] = 150 + t * 90 + (nz - 0.5) * 30;
    }
    C[o + 3] = 255; H[o + 1] = H[o + 2] = H[o]; H[o + 3] = 255;
  }
  g.putImageData(ci, 0, 0); h.putImageData(hi, 0, 0);
  return { map: tex(col, true, RUBBLE_TILE), normal: tex(heightToNormal(hc, 2.6), false, RUBBLE_TILE) };
}

/* ---------------- tuğla tonoz ----------------
 * 512 px = 1 m. İnce kırmızı tuğlalar (~24 × 4,5 cm), kalın açık harç, şaşırtmalı. Sıra yüksekliği 1/15 m. */
export const BRICK_TILE = 1;
let brickCache: Pair | null = null;
export function brickTextures(): Pair {
  if (brickCache) return brickCache;
  const S = 512, r = rng(1831), col = canvas(S), hc = canvas(S), g = col.getContext('2d')!, h = hc.getContext('2d')!;
  g.fillStyle = '#c9bca8'; g.fillRect(0, 0, S, S); h.fillStyle = '#3c3c3c'; h.fillRect(0, 0, S, S);
  for (let i = 0; i < 3000; i++) { const v = 160 + r() * 70; g.fillStyle = `rgb(${v},${v - 8},${v - 18})`; g.fillRect(r() * S, r() * S, 1.5, 1.5); }
  const rows = 15, ph = S / rows, per = 4, bw = S / per, mort = 7;
  const reds = ['#8f3f27', '#a24b2e', '#b35a36', '#7a3522', '#9b4630', '#5f2a1d', '#b9673f', '#874030'];
  for (let j = 0; j < rows; j++) {
    const off = (j % 2) * bw / 2 + (r() - 0.5) * 10;
    for (let i = -1; i <= per; i++) {
      const x = i * bw + off + mort / 2, y = j * ph + mort / 2, w = bw - mort - r() * 6, hh = ph - mort - r() * 3;
      const c = reds[Math.floor(r() * reds.length)];
      for (const ox of [0, S, -S]) {
        g.fillStyle = c; g.fillRect(x + ox, y, w, hh);
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + ox, y + hh - 3, w, 3);   // alt kenar gölgesi
        for (let k = 0; k < 14; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,200,170,.12)' : 'rgba(30,10,5,.18)'; g.fillRect(x + ox + r() * w, y + r() * hh, 2 + r() * 8, 1 + r() * 3); }
        const hg = h.createLinearGradient(0, y, 0, y + hh); hg.addColorStop(0, '#9a9a9a'); hg.addColorStop(0.3, '#dadada'); hg.addColorStop(1, '#a5a5a5');
        h.fillStyle = hg; h.fillRect(x + ox, y, w, hh);
      }
    }
  }
  grain(g, S, S, 12, r); grain(h, S, S, 14, r);
  brickCache = { map: tex(col, true, BRICK_TILE), normal: tex(heightToNormal(hc, 2.4), false, BRICK_TILE) };
  return brickCache;
}

/* ---------------- kireç taşı döşeme (sergi; zindanda koyu tonla) ----------------
 * 512 px = 2 m. Düzensiz boylarda dikdörtgen plakalar, ince derz. */
export const SLAB_TILE = 2;
let slabCache: Pair | null = null;
export function slabTextures(): Pair {
  if (slabCache) return slabCache;
  const S = 512, r = rng(2020), col = canvas(S), hc = canvas(S), g = col.getContext('2d')!, h = hc.getContext('2d')!;
  g.fillStyle = '#8f8576'; g.fillRect(0, 0, S, S); h.fillStyle = '#505050'; h.fillRect(0, 0, S, S);
  const rows = 4, rh = S / rows;   // 50 cm sıralar
  for (let j = 0; j < rows; j++) {
    let x = r() * 60;
    const start = x;
    while (x < start + S) {
      const w = 110 + r() * 120, v = 196 + r() * 26, c = `rgb(${v},${v - 9},${v - 26})`;
      const w2 = Math.min(w, start + S - x);
      for (const ox of [0, -S]) {
        g.fillStyle = c; g.fillRect(x + ox + 1.5, j * rh + 1.5, w2 - 3, rh - 3);
        for (let k = 0; k < 40; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,250,235,.10)' : 'rgba(90,70,40,.08)'; g.beginPath(); g.ellipse(x + ox + r() * w2, j * rh + r() * rh, 2 + r() * 14, 1 + r() * 5, r() * 3, 0, 6.3); g.fill(); }
        h.fillStyle = '#c8c8c8'; h.fillRect(x + ox + 1.5, j * rh + 1.5, w2 - 3, rh - 3);
      }
      x += w;
    }
  }
  grain(g, S, S, 10, r); grain(h, S, S, 6, r);
  slabCache = { map: tex(col, true, SLAB_TILE), normal: tex(heightToNormal(hc, 1.6), false, SLAB_TILE) };
  return slabCache;
}

/* ---------------- pencereden görünen dış (gökyüzü, karşı kıyı, su) ---------------- */
let viewCache: THREE.CanvasTexture | null = null;
export function windowViewTexture() {
  if (viewCache) return viewCache;
  const c = canvas(128, 256), g = c.getContext('2d')!, r = rng(7);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#a9cbe6'); gr.addColorStop(0.6, '#e9e2d4'); gr.addColorStop(1, '#d9c6a6');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 26; i++) { const v = 150 + r() * 70; g.fillStyle = `rgb(${v},${v - 14},${v - 30})`; const hh = 8 + r() * 30; g.fillRect(i * 5, 186 - hh, 6, hh + 30); }
  g.fillStyle = '#6f93ab'; g.fillRect(0, 214, 128, 42);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; viewCache = t; return t;
}

/* ---------------- sergi: bilgi panosu ve sur kitabesi ---------------- */
function wrapText(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  let line = '';
  for (const w of text.split(' ')) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t;
  }
  if (line) g.fillText(line, x, y);
  return y + lh;
}
/** Müze bilgi panosu (açık zemin, koyu yazı): başlık, dönem, metin */
export function infoPanelTexture(title: string, era: string, body: string) {
  const c = canvas(512, 704), g = c.getContext('2d')!;
  g.fillStyle = '#f3efe6'; g.fillRect(0, 0, 512, 704);
  g.fillStyle = '#9c2b22'; g.fillRect(40, 44, 60, 8);
  g.fillStyle = '#6b5a48'; g.font = '600 22px system-ui, sans-serif'; g.fillText(era.toUpperCase(), 40, 92);
  g.fillStyle = '#1f1b17'; g.font = '700 36px Georgia, serif';
  let y = wrapText(g, title, 40, 142, 432, 42);
  g.font = '22px system-ui, sans-serif'; g.fillStyle = '#3a332b';
  y = wrapText(g, body, 40, y + 18, 432, 31);
  g.fillStyle = '#d8d1c3'; g.fillRect(40, 640, 432, 2);
  g.fillStyle = '#8a7c6a'; g.font = '18px system-ui, sans-serif'; g.fillText('Galata Kulesi · temsilî pano', 40, 674);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Galata surlarından mermer kitabe (temsilî): Ceneviz kalkanları ve okunmaz kazıma satırları */
export function plaqueTexture(seed: number) {
  const c = canvas(512, 384), g = c.getContext('2d')!, r = rng(seed);
  g.fillStyle = '#d9d6cf'; g.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(120,118,112,${0.1 + r() * 0.15})`; g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * 512, y = r() * 384; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.3) * 120; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(60,55,50,.55)'; g.lineWidth = 6; g.strokeRect(14, 14, 484, 356);
  const shield = (x: number, y: number, s: number, kind: number) => {
    const p = new Path2D(`M${x - s} ${y - s} H${x + s} V${y} C${x + s} ${y + s * 0.9} ${x + s * 0.3} ${y + s * 1.2} ${x} ${y + s * 1.35} C${x - s * 0.3} ${y + s * 1.2} ${x - s} ${y + s * 0.9} ${x - s} ${y} Z`);
    g.fillStyle = 'rgba(150,145,135,.55)'; g.fill(p); g.lineWidth = 4; g.strokeStyle = 'rgba(70,64,58,.8)'; g.stroke(p);
    g.fillStyle = 'rgba(80,72,64,.7)';
    if (kind === 0) { g.fillRect(x - s * 0.14, y - s, s * 0.28, s * 2.3); g.fillRect(x - s, y - s * 0.3, s * 2, s * 0.28); }
    else { g.fillRect(x - s * 0.5, y - s * 0.6, s, s * 1.3); g.fillRect(x - s * 0.65, y - s * 0.8, s * 1.3, s * 0.25); }
  };
  shield(120, 140, 62, 0); shield(256, 140, 62, 1); shield(392, 140, 62, 0);
  g.fillStyle = 'rgba(70,64,58,.75)';
  for (let l = 0; l < 3; l++) { let x = 50; const y = 270 + l * 32; while (x < 460) { const w = 8 + r() * 16; g.fillRect(x, y, w, 16); x += w + 4 + (r() < 0.15 ? 14 : 0); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------------- malzemeler ---------------- */
export function rubbleMaterial(color = '#ffffff', side: THREE.Side = THREE.FrontSide, light = false) {
  const { map, normal } = rubbleTextures(light);
  return new THREE.MeshStandardMaterial({ map, normalMap: normal, color, roughness: 0.96, side, normalScale: new THREE.Vector2(1.2, 1.2) });
}
export function brickMaterial(color = '#ffffff', side: THREE.Side = THREE.FrontSide) {
  const { map, normal } = brickTextures();
  return new THREE.MeshStandardMaterial({ map, normalMap: normal, color, roughness: 0.92, side, normalScale: new THREE.Vector2(1, 1) });
}
export function slabMaterial(color = '#ffffff') {
  const { map, normal } = slabTextures();
  return new THREE.MeshStandardMaterial({ map, normalMap: normal, color, roughness: 0.7, normalScale: new THREE.Vector2(0.6, 0.6) });
}

/** Yuvarlak duvarda (eksen y, merkez 0) kemerli delikler: fragman shader'ında `discard`.
 *  Delik: a = açı (rad, atan2(z, x)), hw = yarı genişlik (m, yay boyu), sill = alt (m), spring = kemerin başladığı yükseklik (m).
 *  Kemer yarıçapı hw; en fazla 8 delik. */
export interface Hole { a: number; hw: number; sill: number; spring: number }
export function withHoles<M extends THREE.Material>(mat: M, holes: Hole[]) {
  const arr = Array.from({ length: 8 }, (_, i) => { const h = holes[i]; return h ? new THREE.Vector4(h.a, h.hw, h.sill, h.spring) : new THREE.Vector4(0, -1, 0, 0); });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uHoles = { value: arr };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHoleW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvHoleW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHoleW;\nuniform vec4 uHoles[8];')
      .replace('void main() {', `void main() {
        float th = atan(vHoleW.z, vHoleW.x), rr = length(vHoleW.xz);
        for (int i = 0; i < 8; i++) {
          vec4 h = uHoles[i]; if (h.y < 0.0) continue;
          float d = (mod(th - h.x + PI, 2.0 * PI) - PI) * rr;
          if (abs(d) < h.y && vHoleW.y > h.z && (vHoleW.y < h.w || length(vec2(d, vHoleW.y - h.w)) < h.y)) discard;
        }`);
  };
  mat.customProgramCacheKey = () => `holes:${holes.map((h) => `${h.a.toFixed(3)},${h.hw},${h.sill.toFixed(2)},${h.spring.toFixed(2)}`).join(';')}`;
  return mat;
}

/* ---------------- geometri ---------------- */
/** Statik parçaları birleştir: indekssiz yap, eksik normal/uv ekle (tek çizim çağrısı) */
export function merge(parts: THREE.BufferGeometry[]) {
  return mergeGeometries(parts.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    if (!n.attributes.normal) n.computeVertexNormals();
    if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
    for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') n.deleteAttribute(k);
    return n;
  }))!;
}
/** Silindir UV'sini metreye çevir */
export function meterUV(geo: THREE.BufferGeometry, sx: number, sy: number) {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
  return geo;
}

/** Yerel çerçeve: o = ağız ortası (zeminde), right = yan, up = yukarı, fwd = duvarın içine doğru */
export interface Frame { o: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; fwd: THREE.Vector3 }
export const radialFrame = (a: number, r: number, y = 0): Frame => ({
  o: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), right: new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)),
  up: new THREE.Vector3(0, 1, 0), fwd: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)),
});
/** Kemerli açıklık: genişlik w, alt sill, kemer başlangıcı spring (yarım daire kemer, yarıçap w/2) */
export interface Opening { w: number; sill: number; spring: number }
const at = (f: Frame, x: number, y: number, d: number) => f.o.clone().addScaledVector(f.right, x).addScaledVector(f.up, y).addScaledVector(f.fwd, d);
const archPts = (o: Opening, seg: number) => Array.from({ length: seg + 1 }, (_, k) => { const p = Math.PI - (k / seg) * Math.PI; return [Math.cos(p) * o.w / 2, o.spring + Math.sin(p) * o.w / 2] as [number, number]; });

/** İki profil arasında şerit (ağızdan derinliğe). UV: u = ağız profili boyunca metre, v = derinlik metre */
function loft(f: Frame, pa: [number, number][], pb: [number, number][], d0: number, d1: number) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let u = 0;
  for (let k = 0; k < pa.length; k++) {
    if (k) u += Math.hypot(pa[k][0] - pa[k - 1][0], pa[k][1] - pa[k - 1][1]);
    const A = at(f, pa[k][0], pa[k][1], d0), B = at(f, pb[k][0], pb[k][1], d1);
    pos.push(A.x, A.y, A.z, B.x, B.y, B.z); uv.push(u, 0, u, d1 - d0);
    if (k) { const i = k * 2; idx.push(i - 2, i - 1, i, i - 1, i + 1, i); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/**
 * Derin, içe doğru daralan (şevli) pencere/kapı boşluğu: kalın duvarın içinden geçen tünel.
 * Yan yüzler (taş), kemer altı (tuğla), denizlik/eşik (taş) ve dış uçta kemerli kapak düzlemi ayrı döner;
 * malzemeye göre birleştirmek çağıranın işidir. Malzemeler iki yüzlü olmalı (DoubleSide).
 */
export function embrasure(f: Frame, mouth: Opening, end: Opening, depth: number, d0 = -0.06, seg = 10) {
  const L = (o: Opening): [number, number][] => [[-o.w / 2, o.sill], [-o.w / 2, o.spring]];
  const R = (o: Opening): [number, number][] => [[o.w / 2, o.spring], [o.w / 2, o.sill]];
  const S = (o: Opening): [number, number][] => [[o.w / 2, o.sill], [-o.w / 2, o.sill]];
  const shape = new THREE.Shape(); const ap = archPts(end, seg);
  shape.moveTo(-end.w / 2, end.sill); ap.forEach(([x, y]) => shape.lineTo(x, y)); shape.lineTo(end.w / 2, end.sill); shape.closePath();
  const cap = new THREE.ShapeGeometry(shape, seg), p = cap.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const v = at(f, p.getX(i), p.getY(i), depth - 0.01); p.setXYZ(i, v.x, v.y, v.z); }
  cap.computeVertexNormals();
  return {
    jambs: merge([loft(f, L(mouth), L(end), d0, depth), loft(f, R(mouth), R(end), d0, depth)]),
    arch: loft(f, archPts(mouth, seg), archPts(end, seg), d0, depth),
    sill: loft(f, S(mouth), S(end), d0, depth),
    cap,
  };
}
/** Düz duvar için kemerli delik yolu (ShapeGeometry delikleri; x yatay, y yükseklik) */
export function archHole(cx: number, o: Opening, seg = 12) {
  const p = new THREE.Path(); p.moveTo(cx - o.w / 2, o.sill);
  archPts(o, seg).forEach(([x, y]) => p.lineTo(cx + x, y)); p.lineTo(cx + o.w / 2, o.sill); p.closePath(); return p;
}
/** Dikdörtgen duvar (genişlik w, yükseklik h, x = -w/2..w/2) içinde kemerli delikler; UV metre */
export function wallWithHoles(w: number, h: number, holes: THREE.Path[]) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  s.holes.push(...holes); return new THREE.ShapeGeometry(s, 12);
}
/** Kemer alnı: açıklığın çevresinde tuğla halkası (düz duvar yüzüne, t kalınlık, d çıkıntı) */
export function archRing(o: Opening, t: number, d: number, seg = 14) {
  const s = new THREE.Shape(), R0 = o.w / 2, R1 = R0 + t;
  s.absarc(0, o.spring, R1, 0, Math.PI, false); s.lineTo(-R0, o.spring); s.absarc(0, o.spring, R0, Math.PI, 0, true); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: seg });   // UV: x, y metre
}

/** Dikey solma (alfa): ışık huzmesi ve LED yıkaması için; v=1 (üst) dolu, v=0 boş */
let fadeCache: THREE.CanvasTexture | null = null;
export function fadeAlphaTexture() {
  if (fadeCache) return fadeCache;
  const c = canvas(4, 64), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 64); fadeCache = new THREE.CanvasTexture(c); return fadeCache;
}

/** UV'si metre cinsinden kutu (taş ayak, pano arkalığı vb.) */
export function meterBox(w: number, h: number, d: number) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv as THREE.BufferAttribute;
  // yüz sırası: +x, -x, +y, -y, +z, -z (her biri 4 köşe)
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]); }
  return g;
}
