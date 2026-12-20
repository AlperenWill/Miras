/**
 * Ayasofya — iç ayrıntı dokuları (v17). Hepsi tarayıcıda canvas ile çizilir; dosya indirilmez.
 * Mozaik tasvirleri özgün eserlerin kopyası DEĞİLDİR: kompozisyonu, renkleri ve figürlerin duruşunu anımsatan stilize çizimlerdir.
 * Mozaik dokuları iki canvas üretir: renk (map) ve metaliklik (metal: altın zemin beyaz, figür siyah) — goldMosaic shader'ı ile kullanılır.
 * Testler node'da çalışır: `document` yoksa fonksiyonlar null döner.
 */
import * as THREE from 'three';

const T = Math.PI * 2;
export const hasDOM = () => typeof document !== 'undefined';
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function finish(c: HTMLCanvasElement, srgb = true, repeat = false) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
/** Arapça yazı için yazı tipi yığını (cihazda hangisi varsa) */
export const AR_FONT = '"Amiri","Noto Naskh Arabic","Scheherazade New","Geeza Pro","Traditional Arabic","Times New Roman","DejaVu Sans",serif';

/* ---------- mermer kaplama: kitap açılımı (book-matched) levhalar ---------- */
type RevKind = 'prokonnesos' | 'gri' | 'krem';
const REV: Record<RevKind, { base: number[]; vein: number[]; dark: number[]; frame: string; fillet: string; seed: number }> = {
  prokonnesos: { base: [214, 212, 206], vein: [112, 120, 132], dark: [178, 178, 176], frame: '#2f4a3c', fillet: '#e9e4d8', seed: 5 },   // beyaz-gri damarlı, yeşil çerçeve
  gri: { base: [176, 178, 180], vein: [72, 78, 90], dark: [140, 144, 150], frame: '#6a2c3a', fillet: '#ddd6c8', seed: 17 },            // koyu damarlı gri, porfir çerçeve
  krem: { base: [222, 206, 178], vein: [150, 112, 84], dark: [196, 176, 146], frame: '#3a4f45', fillet: '#efe6d2', seed: 23 },          // kremsi oniks benzeri
};
/** Tek bir "yaprak" (levhanın çeyreği) üretilir; yatay ve dikey aynalanarak dört parçalı simetrik açılım elde edilir. */
function leaf(kind: RevKind, w: number, h: number) {
  const p = REV[kind], r = rng(p.seed), c = canvas(w, h), g = c.getContext('2d')!, im = g.createImageData(w, h);
  const ph = Array.from({ length: 6 }, () => r() * T);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / h;
    const warp = Math.sin(u * 5 + ph[0]) * 0.9 + Math.sin(v * 7 + ph[1]) * 0.7 + Math.sin((u + v) * 11 + ph[2]) * 0.35 + Math.sin(u * 23 - v * 17 + ph[3]) * 0.12;
    // akan, yarı paralel damarlar (Prokonnesos mermerinin gri bantları) + ince kılcal damarlar + bulutlanma
    const band = Math.sin(v * 3.2 + u * 1.3 + warp * 0.9 + ph[0]) * 0.5 + 0.5;
    let vein = Math.abs(Math.sin(v * 7 + u * 2.5 + warp * 1.4)); vein = Math.pow(1 - vein, 14) * 0.55;
    let fine = Math.abs(Math.sin(u * 19 - v * 9 + warp * 2.6 + ph[4])); fine = Math.pow(1 - fine, 30) * 0.35;
    const cloud = Math.sin(u * 4 + warp * 0.6) * Math.sin(v * 3 - warp * 0.5 + ph[5]) * 0.5 + 0.5, n = (r() - 0.5) * 7, i = (y * w + x) * 4;
    for (let k = 0; k < 3; k++) { let val = p.base[k] + (p.dark[k] - p.base[k]) * (cloud * 0.45 + band * 0.35); val += (p.vein[k] - val) * Math.min(1, vein + fine); im.data[i + k] = val + n; }
    im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
const revCache = new Map<string, THREE.CanvasTexture>();
/**
 * Çerçeveli, kitap açılımlı mermer levha dokusu (RepeatWrapping: 1 UV birimi = 1 levha).
 * Dış şerit koyu renkli taş, ince açık fitil, içte dört parçalı simetrik damar deseni.
 */
export function revetmentTexture(kind: RevKind, w = 512, h = 512): THREE.CanvasTexture | null {
  if (!hasDOM()) return null;
  const key = `${kind}${w}x${h}`; if (revCache.has(key)) return revCache.get(key)!;
  const p = REV[kind], c = canvas(w, h), g = c.getContext('2d')!, b = Math.round(Math.min(w, h) * 0.045), f = Math.max(2, Math.round(w * 0.01));
  g.fillStyle = p.frame; g.fillRect(0, 0, w, h);
  // çerçeve şeridine hafif damar
  const fr = rng(p.seed + 3); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(fr() * w, 0); g.bezierCurveTo(fr() * w, h * 0.3, fr() * w, h * 0.7, fr() * w, h); g.stroke(); }
  g.fillStyle = p.fillet; g.fillRect(b - f, b - f, w - 2 * (b - f), h - 2 * (b - f));
  const iw = w - 2 * b, ih = h - 2 * b, L = leaf(kind, Math.ceil(iw / 2), Math.ceil(ih / 2));
  g.save(); g.beginPath(); g.rect(b, b, iw, ih); g.clip();
  const cx = b + iw / 2, cy = b + ih / 2;
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.save(); g.translate(cx, cy); g.scale(sx, sy); g.drawImage(L, 0, 0); g.restore(); }   // dört yönlü aynalama
  g.restore();
  // levha ekleri (açılımın dikiş çizgileri) çok ince
  g.strokeStyle = 'rgba(60,60,60,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, b); g.lineTo(cx, b + ih); g.moveTo(b, cy); g.lineTo(b + iw, cy); g.stroke();
  const t = finish(c, true, true); revCache.set(key, t); return t;
}

/* ---------- mozaik tasvirleri: iki katmanlı çizim (renk + metaliklik) ---------- */
interface Dual { g: CanvasRenderingContext2D; m: CanvasRenderingContext2D; W: number; H: number; fill: (p: Path2D, color: string, gold?: boolean) => void; stroke: (p: Path2D, color: string, w: number) => void }
function dual(W: number, H: number, ground = '#d4a23c') {
  const c = canvas(W, H), mc = canvas(W, H), g = c.getContext('2d')!, m = mc.getContext('2d')!;
  g.fillStyle = ground; g.fillRect(0, 0, W, H); m.fillStyle = '#fff'; m.fillRect(0, 0, W, H);
  // altın zeminde taştan taşa ince ton farkı (shader'daki tessera ile birlikte)
  const r = rng(77); for (let i = 0; i < (W * H) / 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,230,160,.10)' : 'rgba(120,70,10,.10)'; const s = W / 160; g.fillRect(r() * W, r() * H, s, s); }
  const D: Dual = {
    g, m, W, H,
    fill: (p, color, gold = false) => { g.fillStyle = color; g.fill(p); m.fillStyle = gold ? '#fff' : '#000'; m.fill(p); },
    stroke: (p, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.stroke(p); m.strokeStyle = '#000'; m.lineWidth = w; m.stroke(p); },
  };
  return { D, c, mc };
}
const ell = (x: number, y: number, rx: number, ry: number, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, T); return p; };
const poly = (pts: number[][]) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };

/** Hâle: altın disk, kırmızı-kahve kontur; haçlı hâle (İsa) */
function halo(D: Dual, x: number, y: number, r: number, cross = false) {
  const p = ell(x, y, r, r); D.g.fillStyle = '#e8c463'; D.g.fill(p); D.g.strokeStyle = '#7a2a22'; D.g.lineWidth = r * 0.07; D.g.stroke(p);
  if (cross) { D.g.fillStyle = '#7a2a22'; for (const a of [0, Math.PI / 2, Math.PI]) { D.g.save(); D.g.translate(x, y); D.g.rotate(a - Math.PI / 2); D.g.fillRect(r * 0.42, -r * 0.13, r * 0.55, r * 0.26); D.g.restore(); } }
}
/** Bizans yüzü: uzun oval, badem gözler, ince uzun burun, küçük ağız; yanak gölgesi. turn: −1..1 yana dönüş */
function face(D: Dual, x: number, y: number, r: number, o: { beard?: boolean; hair?: string; turn?: number; veil?: string; wild?: boolean } = {}) {
  const t = o.turn ?? 0, g = D.g;
  if (o.hair) { D.fill(ell(x - t * r * 0.15, y - r * 0.1, r * 1.05, r * 1.25), o.hair); if (o.wild) for (let i = -3; i <= 3; i++) D.fill(ell(x + i * r * 0.3, y + r * 0.9, r * 0.16, r * 0.6, i * 0.15), o.hair); }
  if (o.beard) D.fill(ell(x + t * r * 0.1, y + r * 0.85, r * 0.62, r * (o.wild ? 0.75 : 0.5)), o.hair ?? '#3b2618');
  D.fill(ell(x + t * r * 0.12, y, r * 0.72, r * 0.95), '#d9b08a');
  g.fillStyle = 'rgba(150,80,50,.35)'; g.fill(ell(x + t * r * 0.12 - r * 0.4, y + r * 0.25, r * 0.2, r * 0.3)); g.fill(ell(x + t * r * 0.12 + r * 0.4, y + r * 0.25, r * 0.2, r * 0.3));
  if (o.veil) { const v = new Path2D(); v.moveTo(x - r * 1.05, y + r * 1.4); v.quadraticCurveTo(x - r * 1.2, y - r * 1.5, x, y - r * 1.3); v.quadraticCurveTo(x + r * 1.2, y - r * 1.5, x + r * 1.05, y + r * 1.4); v.lineTo(x + r * 0.7, y + r * 0.9); v.quadraticCurveTo(x + r * 0.8, y - r * 0.9, x, y - r * 0.92); v.quadraticCurveTo(x - r * 0.8, y - r * 0.9, x - r * 0.7, y + r * 0.9); v.closePath(); D.fill(v, o.veil); }
  if (D.W >= 384) {
    const ex = x + t * r * 0.18; g.fillStyle = '#2a1a14';
    for (const s of [-1, 1]) { g.fill(ell(ex + s * r * 0.3, y - r * 0.08, r * 0.15, r * 0.07)); g.fillRect(ex + s * r * 0.3 - r * 0.18, y - r * 0.27, r * 0.36, r * 0.04); }
    g.strokeStyle = '#7a4a30'; g.lineWidth = Math.max(1, r * 0.05); g.beginPath(); g.moveTo(ex, y - r * 0.15); g.lineTo(ex - r * 0.05, y + r * 0.35); g.lineTo(ex + r * 0.07, y + r * 0.38); g.stroke();
    g.fillStyle = '#8a3a2e'; g.fillRect(ex - r * 0.14, y + r * 0.56, r * 0.28, r * 0.06);
  }
}
/** Giysi kıvrımları: gövde üstüne koyu ince çizgiler (mozaiğin altın ışıltılı kıvrımları) */
function folds(D: Dual, x: number, y0: number, y1: number, half: number, color: string, n = 5) {
  const g = D.g; g.strokeStyle = color; g.lineWidth = Math.max(1, D.W / 300);
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n - 0.5; g.beginPath(); g.moveTo(x + k * half * 0.8, y0); g.quadraticCurveTo(x + k * half * 1.5, (y0 + y1) / 2, x + k * half * 1.9, y1); g.stroke(); }
}
/** Yazıt: koyu kırmızı küçük harfler (IC XC, MP ΘΥ gibi kısaltmalar) */
function label(D: Dual, s: string, x: number, y: number, size: number) { D.g.fillStyle = '#5a1f1f'; D.g.font = `bold ${size}px serif`; D.g.textAlign = 'center'; D.g.textBaseline = 'middle'; D.g.fillText(s, x, y); }
function gemBand(D: Dual, x: number, y: number, w: number, h: number) {
  D.fill(poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), '#c99a3e', true);
  const n = Math.max(3, Math.round(w / h)); for (let i = 0; i < n; i++) D.fill(ell(x + ((i + 0.5) / n) * w, y + h / 2, h * 0.28, h * 0.32), i % 2 ? '#8a1c2a' : '#1f5a6a');
}

/** Apsis: Meryem (Theotokos) mücevherli, arkalıksız tahtta oturur; kucağında altın giysili Çocuk İsa. Koyu lacivert maforion. */
function theotokos(D: Dual) {
  const { W, H } = D, cx = W / 2, s = H / 100;   // s: yüzde birim
  // ayak taburesi ve taht (altın, mücevherli)
  gemBand(D, cx - 14 * s, 90 * s, 28 * s, 5 * s);
  D.fill(poly([[cx - 22 * s, 52 * s], [cx + 22 * s, 52 * s], [cx + 20 * s, 90 * s], [cx - 20 * s, 90 * s]]), '#b8862f', true);
  gemBand(D, cx - 22 * s, 50 * s, 44 * s, 4 * s); gemBand(D, cx - 20 * s, 84 * s, 40 * s, 4 * s);
  D.fill(ell(cx, 56 * s, 21 * s, 5 * s), '#2e6b4a');   // yastık (yeşil)
  halo(D, cx, 24 * s, 11 * s);
  // maforion: başı ve gövdeyi örten lacivert örtü, altında mavi elbise
  const body = new Path2D(); body.moveTo(cx - 8 * s, 30 * s); body.quadraticCurveTo(cx - 20 * s, 45 * s, cx - 19 * s, 70 * s); body.lineTo(cx - 15 * s, 90 * s); body.lineTo(cx + 15 * s, 90 * s); body.lineTo(cx + 19 * s, 70 * s); body.quadraticCurveTo(cx + 20 * s, 45 * s, cx + 8 * s, 30 * s); body.closePath();
  D.fill(body, '#1d2850'); folds(D, cx, 58 * s, 89 * s, 16 * s, 'rgba(120,140,200,.45)', 7);
  D.fill(poly([[cx - 6 * s, 82 * s], [cx + 6 * s, 82 * s], [cx + 5 * s, 90 * s], [cx - 5 * s, 90 * s]]), '#2a3a78');
  for (const sx of [-1, 1]) D.fill(ell(cx + sx * 3 * s, 91 * s, 2.6 * s, 1.4 * s), '#8a1c2a');   // kırmızı ayakkabılar
  face(D, cx, 24 * s, 6 * s, { veil: '#1a2448' });
  D.g.strokeStyle = '#d6b25a'; D.g.lineWidth = 0.6 * s; D.g.beginPath(); D.g.moveTo(cx - 6.2 * s, 32 * s); D.g.quadraticCurveTo(cx - 7.5 * s, 17 * s, cx, 16.6 * s); D.g.quadraticCurveTo(cx + 7.5 * s, 17 * s, cx + 6.2 * s, 32 * s); D.g.stroke();   // altın saçak
  for (const [x, y] of [[cx, 18.5 * s], [cx - 9 * s, 38 * s], [cx + 9 * s, 38 * s]]) { D.g.fillStyle = '#e8c463'; D.g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * T, rr = i % 2 ? 0.5 * s : 1.3 * s; D.g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } D.g.fill(); }   // üç yıldız
  // Çocuk İsa: kucakta, önden; altın giysi
  halo(D, cx, 44 * s, 5.5 * s, true);
  D.fill(poly([[cx - 6 * s, 48 * s], [cx + 6 * s, 48 * s], [cx + 8 * s, 66 * s], [cx - 8 * s, 66 * s]]), '#d9a945', true);
  folds(D, cx, 50 * s, 65 * s, 6 * s, 'rgba(110,70,20,.7)', 4);
  face(D, cx, 44 * s, 3.2 * s, { hair: '#4a2c18' });
  for (const sx of [-1, 1]) D.fill(ell(cx + sx * 9.5 * s, 58 * s, 2 * s, 2.6 * s), '#d9b08a');   // Meryem'in elleri
  label(D, 'MP', cx - 17 * s, 14 * s, 4 * s); label(D, 'ΘΥ', cx + 17 * s, 14 * s, 4 * s);
}
/** Deisis: ortada İsa (Pantokrator), solda başı eğik Meryem, sağda Vaftizci Yahya; alt yarı günümüze ulaşmamış */
function deesis(D: Dual) {
  const { W, H } = D, s = H / 100;
  const fig = (cx: number, robe: string, cloak: string, turn: number, o: Parameters<typeof face>[4], cross = false) => {
    halo(D, cx, 24 * s, 12 * s, cross);
    const b = new Path2D(); b.moveTo(cx - 9 * s, 31 * s); b.quadraticCurveTo(cx - 24 * s, 40 * s, cx - 25 * s, 100 * s); b.lineTo(cx + 25 * s, 100 * s); b.quadraticCurveTo(cx + 24 * s, 40 * s, cx + 9 * s, 31 * s); b.closePath(); D.fill(b, robe);
    const c = new Path2D(); c.moveTo(cx - 9 * s * (1 - turn), 32 * s); c.quadraticCurveTo(cx + turn * 18 * s, 55 * s, cx + (turn - 0.6) * 22 * s, 100 * s); c.lineTo(cx + (turn + 0.5) * 24 * s, 100 * s); c.quadraticCurveTo(cx + 18 * s, 50 * s, cx + 9 * s, 32 * s); c.closePath(); D.fill(c, cloak);
    folds(D, cx, 40 * s, 98 * s, 20 * s, 'rgba(255,255,255,.18)', 6);
    face(D, cx, 24 * s, 7 * s, { ...o, turn });
  };
  fig(W * 0.2, '#25305e', '#1b2448', 0.6, { veil: '#1d2752' });                                   // Meryem (İsa'ya dönük)
  fig(W * 0.5, '#7a4e24', '#1f2f62', 0, { hair: '#4a2c18', beard: true }, true);                  // İsa: kahve-altın kiton, lacivert himation
  fig(W * 0.8, '#5a5a34', '#6a4a2a', -0.6, { hair: '#3a2616', beard: true, wild: true });         // Yahya: dağınık saç ve sakal
  // İsa'nın kutsayan eli ve mücevherli İncil'i
  D.fill(ell(W * 0.5 - 7 * s, 46 * s, 2.2 * s, 3 * s), '#d9b08a');
  D.fill(poly([[W * 0.5 + 4 * s, 42 * s], [W * 0.5 + 13 * s, 42 * s], [W * 0.5 + 13 * s, 54 * s], [W * 0.5 + 4 * s, 54 * s]]), '#c99a3e', true);
  D.fill(ell(W * 0.5 + 8.5 * s, 48 * s, 1.6 * s, 2.2 * s), '#8a1c2a');
  label(D, 'IC', W * 0.5 - 16 * s, 16 * s, 5 * s); label(D, 'XC', W * 0.5 + 16 * s, 16 * s, 5 * s); label(D, 'MP ΘΥ', W * 0.2, 7 * s, 4 * s);
}
/** İmparator Kapısı timpanonu: tahtta İsa, önünde secdeye kapanmış imparator; madalyonlarda Meryem (sol) ve Cebrail (sağ). Üstü yarım daire (lünet). */
function imperialGate(D: Dual) {
  const { W, H } = D, s = H / 100, cx = W / 2;
  // lünet dışını sıva rengiyle boya
  const arch = new Path2D(); arch.moveTo(0, H); arch.lineTo(0, H * 0.55); arch.ellipse(cx, H * 0.55, cx, H * 0.55, 0, Math.PI, T); arch.lineTo(W, H); arch.closePath();
  D.m.fillStyle = '#000'; D.m.fillRect(0, 0, W, H); D.g.fillStyle = '#6e5a42'; D.g.fillRect(0, 0, W, H);
  D.fill(arch, '#d4a23c', true); D.stroke(arch, '#7a2424', 2.2 * s);
  // lir arkalıklı taht ve İsa
  D.fill(poly([[cx - 16 * s, 34 * s], [cx + 16 * s, 34 * s], [cx + 14 * s, 96 * s], [cx - 14 * s, 96 * s]]), '#b8862f', true); gemBand(D, cx - 16 * s, 33 * s, 32 * s, 4 * s);
  halo(D, cx, 30 * s, 10 * s, true);
  const b = new Path2D(); b.moveTo(cx - 7 * s, 37 * s); b.quadraticCurveTo(cx - 17 * s, 55 * s, cx - 15 * s, 96 * s); b.lineTo(cx + 15 * s, 96 * s); b.quadraticCurveTo(cx + 17 * s, 55 * s, cx + 7 * s, 37 * s); b.closePath(); D.fill(b, '#e3dccb');
  folds(D, cx, 45 * s, 95 * s, 13 * s, 'rgba(90,80,60,.5)', 6);
  D.fill(poly([[cx + 4 * s, 50 * s], [cx + 13 * s, 50 * s], [cx + 13 * s, 62 * s], [cx + 4 * s, 62 * s]]), '#f2ead6'); D.g.fillStyle = '#4a2a22'; for (let i = 0; i < 4; i++) D.g.fillRect(cx + 5.5 * s, (52 + i * 2.5) * s, 6 * s, 0.6 * s);   // açık kitap
  face(D, cx, 30 * s, 5.6 * s, { hair: '#4a2c18', beard: true });
  // secde eden imparator (sol): taçlı, mor-altın giysi
  const k = new Path2D(); k.moveTo(cx - 40 * s, 95 * s); k.quadraticCurveTo(cx - 38 * s, 75 * s, cx - 26 * s, 82 * s); k.lineTo(cx - 20 * s, 92 * s); k.lineTo(cx - 22 * s, 96 * s); k.closePath(); D.fill(k, '#6a2a4a');
  gemBand(D, cx - 36 * s, 82 * s, 12 * s, 2.5 * s); halo(D, cx - 25 * s, 84 * s, 5 * s); face(D, cx - 24 * s, 85 * s, 3.2 * s, { hair: '#3b2618', beard: true, turn: 0.6 });
  D.fill(poly([[cx - 27.5 * s, 80 * s], [cx - 21 * s, 80 * s], [cx - 21.5 * s, 82 * s], [cx - 27 * s, 82 * s]]), '#e8c463', true);
  // madalyonlar
  for (const [mx, veil] of [[cx - 30 * s, '#1d2752'], [cx + 30 * s, '']] as const) {
    D.fill(ell(mx, 42 * s, 10 * s, 10 * s), '#c7a14a', true); D.stroke(ell(mx, 42 * s, 10 * s, 10 * s), '#7a2424', 0.8 * s);
    halo(D, mx, 41 * s, 6.5 * s);
    if (veil) face(D, mx, 41 * s, 4 * s, { veil, turn: 0.5 });
    else { D.fill(ell(mx, 48 * s, 7 * s, 3.4 * s), '#e9e2d0'); face(D, mx, 41 * s, 4 * s, { hair: '#7a4a24', turn: -0.5 }); }
  }
  label(D, 'IC', cx - 13 * s, 26 * s, 4.5 * s); label(D, 'XC', cx + 13 * s, 26 * s, 4.5 * s);
}
/** Seraf: altı kanat (ikisi yukarıda, ikisi yanlarda açık, ikisi aşağıda gövdeyi örter). Yüz açık ya da Osmanlı dönemindeki gibi altın örtülü. */
function seraph(D: Dual, open: boolean) {
  const { W, H } = D, cx = W / 2, cy = H * 0.46, s = H / 100;
  const wing = (ang: number, len: number, wid: number) => {
    D.g.save(); D.m.save(); for (const c of [D.g, D.m]) { c.translate(cx, cy); c.rotate(ang); }
    const layers: [number, string][] = [[1, '#2b4f7a'], [0.82, '#3f8a7a'], [0.64, '#e8dcc0'], [0.46, '#b0413a']];
    for (const [k, col] of layers) { const p = new Path2D(); p.moveTo(0, 0); p.quadraticCurveTo(len * k * 0.5, -wid * k, len * k, 0); p.quadraticCurveTo(len * k * 0.5, wid * k * 0.55, 0, 0); D.fill(p, col); }
    D.g.strokeStyle = 'rgba(20,30,50,.55)'; D.g.lineWidth = Math.max(1, W / 400); for (let i = 1; i < 9; i++) { D.g.beginPath(); D.g.moveTo(len * i / 9.5, -wid * 0.75 * Math.sin((i / 9.5) * Math.PI)); D.g.lineTo(len * (i + 0.6) / 9.5, wid * 0.4 * Math.sin((i / 9.5) * Math.PI)); D.g.stroke(); }
    D.g.restore(); D.m.restore();
  };
  const L = W * 0.27;
  wing(-Math.PI / 2 - 0.55, L * 0.95, 11 * s); wing(-Math.PI / 2 + 0.55, L * 0.95, 11 * s);   // üst çift (başın üstünde)
  wing(Math.PI + 0.12, L * 1.15, 13 * s); wing(-0.12, L * 1.15, 13 * s);                     // yan çift
  wing(Math.PI / 2 + 0.38, L * 0.85, 11 * s); wing(Math.PI / 2 - 0.38, L * 0.85, 11 * s);   // alt çift
  if (open) { halo(D, cx, cy, 8 * s); face(D, cx, cy, 5 * s, { hair: '#5a3418' }); }
  else {   // Osmanlı dönemi örtüsü: altın yıldız madalyon
    const p = new Path2D(); for (let i = 0; i < 16; i++) { const a = (i / 16) * T - Math.PI / 2, rr = i % 2 ? 6 * s : 9.5 * s; p.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } p.closePath();
    D.fill(p, '#e2b84e', true); D.g.strokeStyle = '#8a5a1a'; D.g.lineWidth = 0.5 * s; D.g.stroke(p); D.fill(ell(cx, cy, 3.5 * s, 3.5 * s), '#c99633', true);
  }
}
export type MosaicArt = 'theotokos' | 'deesis' | 'imperialGate' | 'seraphOpen' | 'seraphCovered';
const ART: Record<MosaicArt, { aspect: number; draw: (D: Dual) => void; ground?: string }> = {
  theotokos: { aspect: 1.1, draw: theotokos },
  deesis: { aspect: 6 / 4.1, draw: (D) => { deesis(D); lossBelow(D, 0.56); } },
  imperialGate: { aspect: 4.4 / 2.3, draw: imperialGate },
  seraphOpen: { aspect: 1.42, draw: (D) => seraph(D, true) },
  seraphCovered: { aspect: 1.42, draw: (D) => seraph(D, false) },
};
/** Günümüze ulaşmayan alt bölüm: çıplak sıva (düzensiz kırık kenar) */
function lossBelow(D: Dual, k: number) {
  const { W, H } = D, p = new Path2D(); p.moveTo(0, H * k); for (let i = 0; i <= 16; i++) p.lineTo((i / 16) * W, H * (k + Math.sin(i * 2.1) * 0.04 + (i % 3) * 0.018)); p.lineTo(W, H); p.lineTo(0, H); p.closePath(); D.fill(p, '#b9a686');
}
export const ART_ASPECT = (a: MosaicArt) => ART[a].aspect;
/** Mozaik dokuları: renk ve metaliklik haritası. res: genişlik (px) */
export function mosaicTextures(art: MosaicArt, res: number): { map: THREE.CanvasTexture; metal: THREE.CanvasTexture } | null {
  if (!hasDOM()) return null;
  const a = ART[art], { D, c, mc } = dual(res, Math.round(res / a.aspect), a.ground);
  a.draw(D);
  return { map: finish(c), metal: finish(mc, false) };
}

/* ---------- hat: levhalar ve kubbe madalyonu ---------- */
/** Yeşil zemin üzerine altın yazı, altın çerçeve (çap ~7,5 m'lik levhalar). Yazı basit bir yazı tipiyle; hattatın istifi değil. */
export function roundelTexture(ar: string, res = 512): THREE.CanvasTexture | null {
  if (!hasDOM()) return null;
  const c = canvas(res, res), g = c.getContext('2d')!, h = res / 2;
  g.fillStyle = '#1d3a2a'; g.beginPath(); g.arc(h, h, h, 0, T); g.fill();
  const gr = g.createRadialGradient(h, h, h * 0.2, h, h, h); gr.addColorStop(0, 'rgba(60,110,80,.35)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fill();
  g.strokeStyle = '#d6a843'; g.lineWidth = res * 0.045; g.beginPath(); g.arc(h, h, h * 0.95, 0, T); g.stroke(); g.lineWidth = res * 0.008; g.beginPath(); g.arc(h, h, h * 0.86, 0, T); g.stroke();
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = res * 0.42; g.font = `bold ${size}px ${AR_FONT}`; const w = g.measureText(ar).width; if (w > res * 0.7) { size *= (res * 0.7) / w; g.font = `bold ${size}px ${AR_FONT}`; }
  g.fillStyle = '#7a5a1a'; g.fillText(ar, h + res * 0.006, h + res * 0.01); g.fillStyle = '#e9c060'; g.fillText(ar, h, h);
  return finish(c);
}
/**
 * Kubbe madalyonu: Nur suresi 35. ayet. Ortada ilk cümle; ayetin geri kalanı iki halka hâlinde çevrede.
 * Halka yazısı önce düz bir şeride yazılır, sonra kutupsal dönüşümle halkaya sarılır (Arapça harf bitişmeleri bozulmasın diye).
 */
export function medallionTexture(text: string, res = 1024): THREE.CanvasTexture | null {
  if (!hasDOM()) return null;
  const c = canvas(res, res), g = c.getContext('2d')!, h = res / 2, words = text.split(' ');
  g.fillStyle = '#d2a548'; g.beginPath(); g.arc(h, h, h, 0, T); g.fill();
  g.fillStyle = '#16301f'; g.beginPath(); g.arc(h, h, h * 0.97, 0, T); g.fill();
  const rest = words.slice(4), half = Math.ceil(rest.length * 0.58);
  const rings: [string, number, number][] = [[rest.slice(0, half).join(' '), 0.94, 0.72], [rest.slice(half).join(' '), 0.69, 0.47]];
  const img = g.getImageData(0, 0, res, res);
  for (const [str, r1, r0] of rings) {
    const ro = r1 * h, ri = r0 * h, SH = Math.round(ro - ri), SW = Math.round(T * (ro + ri) / 2);
    const st = canvas(SW, SH), sg = st.getContext('2d')!; sg.direction = 'rtl'; sg.textAlign = 'center'; sg.textBaseline = 'middle';
    sg.font = `bold ${SH * 0.72}px ${AR_FONT}`; const w = sg.measureText(str).width, k = Math.min(1, (SW * 0.97) / w);
    sg.save(); sg.translate(SW / 2, SH * 0.55); sg.scale(k, 1); sg.fillStyle = '#e6bd5c'; sg.fillText(str, 0, 0); sg.restore();
    const sd = sg.getImageData(0, 0, SW, SH).data;
    for (let y = Math.floor(h - ro); y < h + ro; y++) for (let x = Math.floor(h - ro); x < h + ro; x++) {
      const dx = x - h, dy = y - h, r = Math.hypot(dx, dy); if (r < ri || r >= ro) continue;
      const a = (Math.atan2(dy, dx) + Math.PI / 2 + T) % T, sx = Math.min(SW - 1, Math.floor((a / T) * SW)), sy = Math.min(SH - 1, Math.floor(ro - r));
      const si = (sy * SW + sx) * 4, al = sd[si + 3] / 255; if (al <= 0) continue;
      const di = (y * res + x) * 4; for (let q = 0; q < 3; q++) img.data[di + q] = img.data[di + q] * (1 - al) + sd[si + q] * al;
    }
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = '#d2a548'; g.lineWidth = res * 0.006; for (const r of [0.705, 0.455]) { g.beginPath(); g.arc(h, h, h * r, 0, T); g.stroke(); }
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ecc565';
  const lines = [words.slice(0, 2).join(' '), words.slice(2, 4).join(' ')];
  lines.forEach((l, i) => { let size = h * 0.24; g.font = `bold ${size}px ${AR_FONT}`; const w = g.measureText(l).width; if (w > h * 0.78) { size *= (h * 0.78) / w; g.font = `bold ${size}px ${AR_FONT}`; } g.fillText(l, h, h + (i - 0.5) * h * 0.3); });
  return finish(c);
}
/**
 * Kubbe kaburgaları: Osmanlı dönemi kalem işi bezemeyi anımsatan okra şerit (koyu kırmızı kenar, lacivert-kırmızı baklava zinciri).
 * Bir döşeme = iki kaburga arası (repeat.x = 40). Kaburga döşemenin iki kenarında; arası saydam (alttaki altın görünür).
 */
export function domeRibTexture(): THREE.CanvasTexture | null {
  if (!hasDOM()) return null;
  const W = 128, H = 1024, c = canvas(W, H), g = c.getContext('2d')!, bw = W * 0.15;
  const band = (x0: number, dir: number) => {
    g.fillStyle = '#b98a3e'; g.fillRect(dir > 0 ? x0 : x0 - bw, 0, bw, H);
    g.fillStyle = '#6a2a1e'; g.fillRect(dir > 0 ? x0 + bw - 3 : x0 - bw, 0, 3, H);
    for (let y = 8; y < H; y += 22) { g.fillStyle = (y / 22) % 2 < 1 ? '#22325a' : '#8a2a22'; g.beginPath(); const cx = x0; g.moveTo(cx, y); g.lineTo(cx + dir * bw * 0.7, y + 9); g.lineTo(cx, y + 18); g.closePath(); g.fill(); }
  };
  band(0, 1); band(W, -1);
  // madalyon çevresi ve pencere üstü kuşaklar (her döşemede aynı → halka oluşur)
  for (const [y0, hh] of [[0, 34], [H - 44, 44]] as const) { g.fillStyle = '#b98a3e'; g.fillRect(0, y0, W, hh); g.fillStyle = '#6a2a1e'; g.fillRect(0, y0 + 3, W, 3); g.fillRect(0, y0 + hh - 6, W, 3); for (let x = 0; x < W; x += 16) { g.fillStyle = '#22325a'; g.beginPath(); g.arc(x + 8, y0 + hh / 2, hh * 0.18, 0, T); g.fill(); } }
  const t = finish(c, true, false); t.wrapS = THREE.RepeatWrapping; t.repeat.set(40, 1); return t;
}

/* ---------- omphalion (opus sectile), kafes, bronz kapı ---------- */
/** Omphalion: kare içinde ortada büyük gri granit daire, çevresinde porfir, yeşil ve renkli taş daireler, aralarında örgü şeritler */
export function omphalionTexture(res = 1024): THREE.CanvasTexture | null {
  if (!hasDOM()) return null;
  const c = canvas(res, res), g = c.getContext('2d')!, r = rng(41), u = res / 100;
  g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, res, res);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { g.fillStyle = (i + j) % 2 ? '#cfc8b8' : '#ddd7ca'; g.fillRect(i * 10 * u, j * 10 * u, 10 * u, 10 * u); }   // zemin plakaları
  g.strokeStyle = 'rgba(90,80,70,.35)'; g.lineWidth = u * 0.25; for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(i * 10 * u, 0); g.lineTo(i * 10 * u, res); g.moveTo(0, i * 10 * u); g.lineTo(res, i * 10 * u); g.stroke(); }
  const stone = (x: number, y: number, rad: number, base: string, speck: string) => {
    g.fillStyle = '#efe9dc'; g.beginPath(); g.arc(x, y, rad + 1.6 * u, 0, T); g.fill();
    g.fillStyle = '#6a5a48'; g.beginPath(); g.arc(x, y, rad + 0.6 * u, 0, T); g.fill();
    g.fillStyle = base; g.beginPath(); g.arc(x, y, rad, 0, T); g.fill();
    g.save(); g.beginPath(); g.arc(x, y, rad, 0, T); g.clip(); g.fillStyle = speck; for (let i = 0; i < rad * rad * 0.02; i++) g.fillRect(x - rad + r() * 2 * rad, y - rad + r() * 2 * rad, u * 0.5, u * 0.5); g.restore();
  };
  // örgü şeritleri: daireleri birbirine bağlayan bantlar
  g.strokeStyle = '#efe9dc'; g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(14 * u, 14 * u); g.lineTo(86 * u, 86 * u); g.moveTo(86 * u, 14 * u); g.lineTo(14 * u, 86 * u); g.moveTo(50 * u, 6 * u); g.lineTo(50 * u, 94 * u); g.moveTo(6 * u, 50 * u); g.lineTo(94 * u, 50 * u); g.stroke();
  stone(50 * u, 50 * u, 17 * u, '#7d7d7a', 'rgba(30,30,30,.55)');                       // gri granit (merkez)
  const ring: [number, number, string, string][] = [[14, 14, '#6e2236', 'rgba(220,190,200,.5)'], [86, 14, '#24523e', 'rgba(190,220,200,.5)'], [14, 86, '#24523e', 'rgba(190,220,200,.5)'], [86, 86, '#6e2236', 'rgba(220,190,200,.5)']];
  for (const [x, y, b, s] of ring) stone(x * u, y * u, 9 * u, b, s);
  const mid: [number, number, string][] = [[50, 12, '#8a6a3a'], [50, 88, '#8a6a3a'], [12, 50, '#4a5a6a'], [88, 50, '#4a5a6a']];
  for (const [x, y, b] of mid) stone(x * u, y * u, 6 * u, b, 'rgba(255,255,255,.3)');
  for (const [x, y] of [[31, 31], [69, 31], [31, 69], [69, 69]]) stone(x * u, y * u, 4 * u, '#a33a2a', 'rgba(255,220,200,.4)');
  for (let i = 0; i < 24; i++) { const a = (i / 24) * T; stone(50 * u + Math.cos(a) * 21.5 * u, 50 * u + Math.sin(a) * 21.5 * u, 1.3 * u, i % 2 ? '#24523e' : '#6e2236', 'rgba(255,255,255,.2)'); }
  g.strokeStyle = '#4a3a2a'; g.lineWidth = 1.2 * u; g.strokeRect(0.6 * u, 0.6 * u, res - 1.2 * u, res - 1.2 * u);
  return finish(c);
}
/** Kafes (şebeke): baklava ızgara + kesişimlerde rozet. Saydam zemin (alphaTest ile). */
export function latticeTexture(color = '#d2a548'): THREE.CanvasTexture | null {
  if (!hasDOM()) return null;
  const n = 128, c = canvas(n, n), g = c.getContext('2d')!;
  g.strokeStyle = color; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(n, n); g.moveTo(n, 0); g.lineTo(0, n); g.stroke();
  g.lineWidth = 6; g.strokeRect(3, 3, n - 6, n - 6);
  g.fillStyle = color; for (const [x, y] of [[n / 2, n / 2], [0, 0], [n, 0], [0, n], [n, n]]) { g.beginPath(); g.arc(x, y, 11, 0, T); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(n / 2, n / 2, 4, 0, T); g.fill();
  return finish(c, true, true);
}
/** Bronz kapı kanadı: çerçeveli dört pano, ortalarda haç/kabartma */
export function bronzeDoorTexture(): THREE.CanvasTexture | null {
  if (!hasDOM()) return null;
  const W = 256, H = 768, c = canvas(W, H), g = c.getContext('2d')!;
  g.fillStyle = '#5a4630'; g.fillRect(0, 0, W, H);
  const r = rng(9); for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,220,160,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 3, 3); }
  for (let k = 0; k < 4; k++) {
    const y = 30 + k * 182, h = 160;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(28, y + 4, W - 52, h); g.fillStyle = '#7a6040'; g.fillRect(24, y, W - 48, h); g.fillStyle = '#4e3c28'; g.fillRect(36, y + 12, W - 72, h - 24);
    g.fillStyle = '#9a7a4e'; g.fillRect(W / 2 - 7, y + 30, 14, h - 60); g.fillRect(W / 2 - 40, y + h / 2 - 7 - 20, 80, 14);   // haç kabartma
    for (const [x, yy] of [[34, y + 10], [W - 34, y + 10], [34, y + h - 10], [W - 34, y + h - 10]]) { g.fillStyle = '#b8955e'; g.beginPath(); g.arc(x, yy, 6, 0, T); g.fill(); }
  }
  return finish(c);
}
