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
export type MosaicArt = 'theotokos' | 'deesis' | 'imperialGate';
const ART: Record<MosaicArt, { aspect: number; draw: (D: Dual) => void; ground?: string }> = {
  theotokos: { aspect: 1.1, draw: theotokos },
  deesis: { aspect: 6 / 4.1, draw: (D) => { deesis(D); lossBelow(D, 0.56); } },
  imperialGate: { aspect: 4.4 / 2.3, draw: imperialGate },
};
/** Günümüze ulaşmayan alt bölüm: çıplak sıva (düzensiz kırık kenar) */
function lossBelow(D: Dual, k: number) {
  const { W, H } = D, p = new Path2D(); p.moveTo(0, H * k); for (let i = 0; i <= 16; i++) p.lineTo((i / 16) * W, H * (k + Math.sin(i * 2.1) * 0.04 + (i % 3) * 0.018)); p.lineTo(W, H); p.lineTo(0, H); p.closePath(); D.fill(p, '#b9a686');
}

/** Mozaik dokuları: renk ve metaliklik haritası. res: genişlik (px) */
export function mosaicTextures(art: MosaicArt, res: number): { map: THREE.CanvasTexture; metal: THREE.CanvasTexture } | null {
  if (!hasDOM()) return null;
  const a = ART[art], { D, c, mc } = dual(res, Math.round(res / a.aspect), a.ground);
  a.draw(D);
  return { map: finish(c), metal: finish(mc, false) };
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
/** Bronz kapı kanadı: çerçeveli dört pano, ortalarda baklava kabartma ve göbek */
export function bronzeDoorTexture(): THREE.CanvasTexture | null {
  if (!hasDOM()) return null;
  const W = 256, H = 768, c = canvas(W, H), g = c.getContext('2d')!;
  g.fillStyle = '#5a4630'; g.fillRect(0, 0, W, H);
  const r = rng(9); for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,220,160,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 3, 3); }
  for (let k = 0; k < 4; k++) {
    const y = 30 + k * 182, h = 160;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(28, y + 4, W - 52, h); g.fillStyle = '#7a6040'; g.fillRect(24, y, W - 48, h); g.fillStyle = '#4e3c28'; g.fillRect(36, y + 12, W - 72, h - 24);
    // ortada baklava çerçeve ve göbek (stilize; özgün kapı süslemesinin kopyası değil)
    const cx = W / 2, cy = y + h / 2; g.strokeStyle = '#9a7a4e'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx, cy - 52); g.lineTo(cx + 52, cy); g.lineTo(cx, cy + 52); g.lineTo(cx - 52, cy); g.closePath(); g.stroke();
    g.fillStyle = '#b8955e'; g.beginPath(); g.arc(cx, cy, 13, 0, T); g.fill();
    for (const [x, yy] of [[34, y + 10], [W - 34, y + 10], [34, y + h - 10], [W - 34, y + h - 10]]) { g.fillStyle = '#b8955e'; g.beginPath(); g.arc(x, yy, 6, 0, T); g.fill(); }
  }
  return finish(c);
}
