/**
 * Kat modellerindeki `img:…` ve `txt:…` malzemelerinin görüntüleri. Gravür ve fotoğraflar kamu malı eserlerdir
 * (public/galata-kulesi/katlar/eser, liste ve kaynaklar README'de); ötekiler tuvalde çizilir. GLB UV'leri için flipY kapalıdır.
 */
import * as THREE from 'three';
import { cityMapTexture } from './cityMap';
import { halicMapTexture, kilimTexture } from './exhibitTextures';
import { plaqueTexture } from './interiorTextures';
import { floorDef } from './floors';

export const KAT_URL = `${import.meta.env.BASE_URL}galata-kulesi/katlar/`;
const cache = new Map<string, THREE.Texture>();
const srgb = (t: THREE.Texture) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; return t; };
const kuyruk = new Set<Promise<void>>(); const bekle = (p: Promise<void>) => { const q = p.catch(() => {}).finally(() => kuyruk.delete(q)); kuyruk.add(q); };
/** İstenen bütün görüntüler indirilip çözülünce biter: ilk çizimde çözme beklemesi (takılma) olmaz */
export const dokularHazir = async () => { while (kuyruk.size) await Promise.all(kuyruk); };
/** Dosyadan doku (önbellekli) */
export function fileTexture(name: string, repeat = false) {
  let t = cache.get(name);
  if (!t) { const im = new Image(); im.fetchPriority = 'low'; im.src = KAT_URL + name; t = srgb(new THREE.Texture(im)); const k = t; bekle(im.decode().then(() => { k.needsUpdate = true; })); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; cache.set(name, t); }
  return t;
}
const flip = (t: THREE.Texture) => { const k = t.clone(); k.repeat.set(1, 1); k.offset.set(0, 0); k.flipY = false; k.needsUpdate = true; return k; };
type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;
function drawn(w: number, h: number, f: Draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!, w, h); return srgb(new THREE.CanvasTexture(c)); }
/** Dosya gelince tuvale işlenen görüntü (sepya, yazı bindirme…) */
function composed(w: number, h: number, srcs: string[], f: (g: CanvasRenderingContext2D, im: HTMLImageElement[]) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.fillStyle = '#d9ccb4'; g.fillRect(0, 0, w, h);
  const t = srgb(new THREE.CanvasTexture(c)); const ims = srcs.map((s) => { const i = new Image(); i.src = KAT_URL + s; return i; });
  bekle(Promise.all(ims.map((i) => i.decode())).then(() => { f(g, ims); t.needsUpdate = true; })); return t;
}
function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number) {
  let line = ''; for (const word of text.split(' ')) { const t = line ? line + ' ' + word : word; if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; line = word; } else line = t; } g.fillText(line, x, y); return y + lh;
}
/** Koyu mor-kahve bilgi panosu (4. kattaki gibi): ince çerçeve, başlık, metin */
const panel = (title: string, body: string, w = 640, h = 1067): THREE.Texture => drawn(w, h, (g) => {
  g.fillStyle = '#584a50'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(240,230,215,.55)'; g.lineWidth = 2; g.strokeRect(26, 26, w - 52, h - 52);
  const k = w / 640; let size = 44 * k;
  g.fillStyle = '#f1e9dc'; g.textAlign = 'center'; g.font = `700 ${46 * k}px Georgia, serif`; let y = wrap(g, title.toLocaleUpperCase('tr'), w / 2, 112 * k, w - 110 * k, 56 * k);
  g.fillRect(w / 2 - 50 * k, y - 22 * k, 100 * k, 2 * k); g.textAlign = 'left'; g.fillStyle = '#e8dfd2';
  const lines = () => { g.font = `${size}px Georgia, serif`; let n = 1, l = ''; for (const q of body.split(' ')) { const t = l ? l + ' ' + q : q; if (g.measureText(t).width > w - 116 * k && l) { n++; l = q; } else l = t; } return n; };
  while (size > 16 * k && y + 50 * k + lines() * size * 1.45 > h - 50 * k) size *= 0.94;   // metin panoya sığana kadar küçült
  y = wrap(g, body, 58 * k, y + 50 * k, w - 116 * k, size * 1.45);
});
/** Rasathane sergisinin panosu (gri-kahve zemin, beyaz sans yazı): `yan` tarafı dış kenardır, ince beyaz çerçeve orada kapanır */
const SERGI = '#6b5d55';
const sergiPano = (yan: 'sol' | 'sag', baslik: string, metin: string[], w: number, h: number, punto: number) => drawn(w, h, (g) => {
  g.fillStyle = SERGI; g.fillRect(0, 0, w, h); const m = 46, x0 = yan === 'sol' ? m : -9, x1 = yan === 'sol' ? w + 9 : w - m; g.strokeStyle = 'rgba(255,252,245,.92)'; g.lineWidth = 5; g.strokeRect(x0, m, x1 - x0, h - 2 * m);
  const X = yan === 'sol' ? 150 : 84, W = w - X - (yan === 'sol' ? 84 : 130); g.fillStyle = '#fbf8f1'; g.font = `700 ${punto * 1.5}px Inter, system-ui, sans-serif`; let y = wrap(g, baslik, X, 160, W, punto * 1.85) + punto * 0.5; g.font = `500 ${punto}px Inter, system-ui, sans-serif`; for (const p of metin) y = wrap(g, p, X, y, W, punto * 1.5) + punto * 0.8;
});
/** Masadaki levha: başlık ve kısa açıklama */
const levha = (w: number, h: number, L: [string, string][]) => drawn(w, h, (g) => {
  g.fillStyle = SERGI; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,252,245,.7)'; g.lineWidth = 3; g.strokeRect(12, 12, w - 24, h - 24); const n = L.length, W = (w - 60) / n;
  L.forEach(([ad, alt], i) => { const x = 40 + i * W; g.fillStyle = '#fbf8f1'; g.font = '700 48px Inter, system-ui, sans-serif'; g.fillText(ad, x, 68, W - 24); g.font = '500 34px Inter, system-ui, sans-serif'; g.fillStyle = '#eee7db'; wrap(g, alt, x, 118, W - 30, 41); });
});
/** Kulenin çizgi simgesi (resmî logo değildir) */
function icon(g: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  g.strokeStyle = color; g.lineWidth = s * 0.05; g.lineJoin = 'round'; g.beginPath();
  g.moveTo(x - s * 0.28, y + s); g.lineTo(x - s * 0.26, y); g.lineTo(x - s * 0.36, y); g.lineTo(x - s * 0.34, y - s * 0.18); g.lineTo(x, y - s); g.lineTo(x + s * 0.34, y - s * 0.18); g.lineTo(x + s * 0.36, y); g.lineTo(x + s * 0.26, y); g.lineTo(x + s * 0.28, y + s); g.closePath(); g.moveTo(x - s * 0.34, y - s * 0.18); g.lineTo(x + s * 0.34, y - s * 0.18); g.stroke();
}
const FLOOR_NAMES: [number, string][] = [[8, 'Seyir terası'], [7, 'İstanbul maketi'], [6, 'Geçiş alanı'], [5, 'İstanbul ve Galata'], [4, 'Galata ve surları'], [3, 'Süreli sergi'], [2, 'Simülasyon alanı'], [1, 'Müze mağazası'], [0, 'Giriş'], [-1, 'Müze mağazası']];
/** Işıklı kat panosu: solda kule kesiti (bulunulan kat kırmızı), sağda iri yazılı kat listesi */
const totem = (n: number) => drawn(640, 1891, (g, w, h) => {
  g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#b23f33'; g.fillRect(0, 0, w, 330);
  const o = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '700 128px Georgia, serif'; g.fillText(`${n}. KAT`, 44, 180); g.font = '500 54px Georgia, serif'; g.fillText(`${n}${o} floor`, 48, 264); icon(g, 556, 190, 84, '#fff');
  const X0 = 44, X1 = 150, top = 620, ch = 118, bot = top + ch * 10; g.fillStyle = '#d9d1c2'; g.fillRect(X0, top, X1 - X0, bot - top); g.fillStyle = '#7f8d8b'; g.beginPath(); g.moveTo(X0 - 12, top); g.lineTo((X0 + X1) / 2, 400); g.lineTo(X1 + 12, top); g.fill();
  FLOOR_NAMES.forEach(([k, name], i) => { const y = top + i * ch, on = k === n;
    if (on) { g.fillStyle = '#b23f33'; g.fillRect(X0, y, X1 - X0, ch); g.fillStyle = 'rgba(178,63,51,.12)'; g.fillRect(X1, y, w - X1 - 24, ch); }
    g.strokeStyle = '#fffdf8'; g.lineWidth = 4; g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); g.strokeStyle = 'rgba(60,50,40,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X1 + 18, y + ch); g.lineTo(w - 24, y + ch); g.stroke();
    g.fillStyle = on ? '#b23f33' : '#2f2923'; g.textAlign = 'center'; g.font = '700 52px Georgia, serif'; g.fillText(String(k), 212, y + 76); g.textAlign = 'left'; g.font = `${on ? 700 : 500} 42px Georgia, serif`; g.fillText(name, 268, y + 73, 344); });
});
/** Vitrin tabakları (tekrar yok): her biri başka desen; Osmanlı ve Bizans seramiğinden esinli, belirli bir eserin kopyası değildir */
type Boya = (g: CanvasRenderingContext2D) => void;
const tabak = (zemin: string, boya: Boya) => drawn(512, 512, (g) => { g.fillStyle = zemin; g.fillRect(0, 0, 512, 512); g.translate(256, 256); g.lineCap = g.lineJoin = 'round'; boya(g); });
const halka = (g: CanvasRenderingContext2D, r: number, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
const don = (g: CanvasRenderingContext2D, n: number, f: (k: number) => void) => { for (let k = 0; k < n; k++) { g.save(); g.rotate((k / n) * Math.PI * 2); f(k); g.restore(); } };
const yaprak = (g: CanvasRenderingContext2D, x: number, y: number, a: number, l: number, w: number, c: string) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -l * 0.5, 0, -l); g.quadraticCurveTo(-w, -l * 0.5, 0, 0); g.fill(); g.restore(); };
const TABAK: Record<string, () => THREE.Texture> = {
  // lale ve karanfil: dipten çıkan demet (İznik esintisi)
  cini: () => tabak('#f3efe6', (g) => { halka(g, 246, '#1f4f86', 12); don(g, 18, (k) => { g.strokeStyle = '#1f4f86'; g.lineWidth = 6; g.beginPath(); g.arc(0, -214, 17, 0.4, 4.6); g.stroke(); g.fillStyle = k % 2 ? '#2f8a93' : '#1f4f86'; g.beginPath(); g.arc(24, -204, 7, 0, 7); g.fill(); }); halka(g, 182, '#1f4f86', 5);
    const sap = (x: number, y: number, cx: number) => { g.strokeStyle = '#2f6b4a'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 160); g.quadraticCurveTo(cx, 40, x, y); g.stroke(); }; sap(0, -70, 0); sap(-92, -40, -10); sap(92, -40, 10); sap(-120, 60, -40); sap(120, 60, 40);
    for (const [x, y, a] of [[-92, -40, -0.45], [92, -40, 0.45], [0, -70, 0]]) for (const d of [-0.32, 0.32, 0]) yaprak(g, x, y + 12, a + d, 84, 26, d ? '#b3402e' : '#cf5a40'); for (const [x, y] of [[-120, 60], [120, 60]]) { g.fillStyle = '#1f4f86'; g.beginPath(); for (let k = 0; k <= 20; k++) { const r = k % 2 ? 24 : 38, t = (k / 20) * Math.PI * 2; g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.fill(); g.fillStyle = '#f3efe6'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
    for (const [x, y, a] of [[-6, 150, -1.1], [6, 150, 1.1], [-20, 60, -0.8], [20, 60, 0.8]]) yaprak(g, x, y, a, 92, 20, '#2f8a93'); }),
  // yeşil-kahve kazıma: iç içe örgü ve ortada kuş (sgrafitto esintisi)
  cini2: () => tabak('#dcc48e', (g) => { halka(g, 244, '#6d4a24', 16); halka(g, 176, '#6d4a24', 6); don(g, 12, (k) => { g.fillStyle = k % 2 ? 'rgba(86,122,62,.75)' : 'rgba(166,98,44,.7)'; g.beginPath(); g.ellipse(0, -210, 34, 22, 0, 0, 7); g.fill(); g.strokeStyle = '#6d4a24'; g.lineWidth = 5; g.beginPath(); g.moveTo(-50, -232); g.lineTo(50, -188); g.stroke(); });
    g.strokeStyle = '#6d4a24'; g.lineWidth = 8; g.fillStyle = 'rgba(86,122,62,.6)'; g.beginPath(); g.moveTo(-120, 20); g.quadraticCurveTo(-40, 100, 60, 40); g.quadraticCurveTo(110, 0, 84, -70); g.lineTo(126, -86); g.lineTo(82, -104); g.quadraticCurveTo(40, -110, 34, -50); g.quadraticCurveTo(-20, -30, -120, 20); g.fill(); g.stroke(); for (const x of [-30, 10, 44]) { g.beginPath(); g.moveTo(x - 30, 10); g.quadraticCurveTo(x, 44, x + 20, 4); g.stroke(); } for (const x of [-6, 26]) { g.beginPath(); g.moveTo(x, 62); g.lineTo(x - 6, 116); g.stroke(); } g.fillStyle = '#6d4a24'; g.beginPath(); g.arc(70, -84, 6, 0, 7); g.fill(); }),
  // turkuaz sır üstüne siyah: sekizgen yıldız
  cini3: () => tabak('#3f9c9a', (g) => { g.strokeStyle = '#14282b'; halka(g, 240, '#14282b', 10); halka(g, 196, '#14282b', 4); don(g, 32, () => { g.lineWidth = 5; g.beginPath(); g.moveTo(0, -232); g.lineTo(0, -202); g.stroke(); }); g.lineWidth = 10; for (const a of [0, Math.PI / 4]) { g.save(); g.rotate(a); g.strokeRect(-112, -112, 224, 224); g.restore(); } don(g, 8, () => yaprak(g, 0, -20, 0, 84, 26, '#14282b')); g.fillStyle = '#14282b'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); }),
  // mavi-beyaz: kıvrık dal (rumî) bordür, ortada gemi
  cini4: () => tabak('#eef0ee', (g) => { const c = '#2b5ea3'; halka(g, 246, c, 8); g.strokeStyle = c; don(g, 10, (k) => { g.lineWidth = 6; g.beginPath(); g.moveTo(-64, -206); g.quadraticCurveTo(-32, k % 2 ? -250 : -166, 0, -206); g.quadraticCurveTo(32, k % 2 ? -166 : -250, 64, -206); g.stroke(); yaprak(g, 0, -206, 0.9, 34, 14, c); }); halka(g, 164, c, 4);
    g.fillStyle = c; g.beginPath(); g.moveTo(-104, 40); g.quadraticCurveTo(0, 104, 104, 40); g.lineTo(82, 76); g.quadraticCurveTo(0, 122, -82, 76); g.fill(); g.lineWidth = 7; g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -120); g.stroke(); g.fillStyle = 'rgba(43,94,163,.45)'; g.beginPath(); g.moveTo(8, -110); g.quadraticCurveTo(96, -40, 74, 30); g.lineTo(8, 30); g.fill(); g.beginPath(); g.moveTo(-8, -90); g.quadraticCurveTo(-70, -30, -60, 30); g.lineTo(-8, 30); g.fill(); g.lineWidth = 4; for (const y of [112, 128]) { g.beginPath(); for (let x = -90; x <= 90; x += 6) g.lineTo(x, y + Math.sin(x * 0.14) * 5); g.stroke(); } }),
  // krem zemin üstüne kahve çizgi ve akıtma yeşil sır
  cini5: () => tabak('#e7dcc0', (g) => { let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let k = 0; k < 26; k++) { const a = r() * 6.28; g.strokeStyle = ['rgba(96,138,70,.55)', 'rgba(178,112,44,.5)', 'rgba(74,110,66,.5)'][k % 3]; g.lineWidth = 12 + r() * 22; g.beginPath(); g.moveTo(Math.cos(a) * 246, Math.sin(a) * 246); g.quadraticCurveTo(Math.cos(a + 0.2) * 160, Math.sin(a + 0.2) * 160, Math.cos(a) * (60 + r() * 90), Math.sin(a) * (60 + r() * 90)); g.stroke(); } g.strokeStyle = '#5a3a1e'; g.lineWidth = 7; g.beginPath(); for (let t = 0; t < 26; t += 0.1) g.lineTo(Math.cos(t) * t * 4.6, Math.sin(t) * t * 4.6); g.stroke(); halka(g, 236, '#5a3a1e', 9); }),
  // Çanakkale esintisi: patlıcan moru, fırça çiçek
  cini6: () => tabak('#efe4c6', (g) => { const c = '#5b3150'; halka(g, 240, c, 14); halka(g, 206, '#b0702e', 6); don(g, 24, () => { g.fillStyle = c; g.beginPath(); g.arc(0, -184, 7, 0, 7); g.fill(); }); don(g, 7, (k) => { yaprak(g, 0, -30, 0, 104, 40, k % 2 ? '#b0702e' : c); yaprak(g, 0, -24, 0.45, 76, 12, '#5f7d3f'); }); g.fillStyle = '#b0702e'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); }),
  // duvar çinileri
  karo1: () => tabak('#f1eee5', (g) => { g.fillStyle = '#1f4f86'; for (const [x, y] of [[-256, -256], [256, -256], [-256, 256], [256, 256]]) { g.beginPath(); g.arc(x, y, 120, 0, 7); g.fill(); } don(g, 8, (k) => yaprak(g, 0, -30, 0, k % 2 ? 130 : 190, 46, k % 2 ? '#2f8a93' : '#1f4f86')); g.fillStyle = '#b3402e'; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.strokeStyle = '#1f4f86'; g.lineWidth = 10; g.strokeRect(-250, -250, 500, 500); }),
  karo2: () => tabak('#2f7f86', (g) => { g.strokeStyle = '#f1eee5'; g.lineWidth = 16; for (const a of [0, Math.PI / 4]) { g.save(); g.rotate(a); g.strokeRect(-120, -120, 240, 240); g.restore(); } for (const [x, y] of [[-256, 0], [256, 0], [0, -256], [0, 256]]) { g.beginPath(); g.arc(x, y, 86, 0, 7); g.stroke(); } g.fillStyle = '#1b3f66'; don(g, 8, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(26, -62); g.lineTo(0, -108); g.lineTo(-26, -62); g.fill(); }); }),
  karo3: () => tabak('#f1eee5', (g) => { g.strokeStyle = '#2f6b4a'; g.lineWidth = 14; g.beginPath(); g.moveTo(-256, 200); g.bezierCurveTo(-60, 210, -120, -120, 60, -90); g.bezierCurveTo(200, -60, 150, 110, 256, 90); g.stroke(); for (const [x, y, a] of [[-120, 90, -0.6], [-40, -60, 0.3], [120, -70, 0.9], [170, 50, 2.2]]) yaprak(g, x, y, a, 130, 44, '#2f8a93'); for (const [x, y] of [[-150, -130], [60, 120], [180, -190]]) { g.save(); g.translate(x, y); don(g, 6, () => yaprak(g, 0, -8, 0, 62, 32, '#b3402e')); g.fillStyle = '#e2b73a'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.restore(); } }),
};
/** Vitrin etiketi: vitrinin adı ve parça listesi */
const ETIKET: Record<string, [string, string]> = { etiket1: ['Sırlı kâse ve tabaklar', 'Sgrafitto kâse · turkuaz sırlı tabak · akıtma sırlı tabak'], etiket2: ['Bizans ve Ceneviz kapları', 'Amfora · testi · yağ kandilleri · sikkeler'], etiket3: ['Osmanlı dönemi', 'Çiçekli tabak · ibrik · fincan · lüleler'], etiket4: ['Cam ve çini parçaları', 'Şişe ve bardaklar · duvar çinileri · şamdan'] };
const etiket = (k: string) => drawn(1024, 297, (g, w, h) => { const [ad, alt] = ETIKET[k]; g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a4c50'; g.fillRect(0, 0, 18, h); g.fillStyle = '#2f2923'; g.font = '700 74px Georgia, serif'; g.fillText(ad, 56, 104, w - 90); g.font = '500 44px Georgia, serif'; g.fillStyle = '#5a4c50'; wrap(g, alt, 56, 178, w - 90, 56); });

/** Fırçalanmış altın kapı: dikey yansıma bantları (UV metre: 0,51 × 2,16 kanat) */
export function goldTexture() {
  const hit = cache.get('altin'); if (hit) return hit;
  const t = drawn(256, 512, (g, w, h) => {
    const a = g.createLinearGradient(0, 0, w, 0); [['#8f6a2c', 0], ['#d9b463', 0.18], ['#f3dc9c', 0.34], ['#c69a45', 0.52], ['#a67c33', 0.74], ['#dcb866', 0.9], ['#94702f', 1]].forEach(([c, s]) => a.addColorStop(s as number, c as string)); g.fillStyle = a; g.fillRect(0, 0, w, h);
    const b = g.createLinearGradient(0, 0, 0, h); b.addColorStop(0, 'rgba(255,244,214,.35)'); b.addColorStop(0.4, 'rgba(255,244,214,0)'); b.addColorStop(1, 'rgba(60,36,8,.42)'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(${y % 4 ? '255,240,200' : '70,45,10'},.05)`; g.fillRect(0, y, w, 1); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 0.512, 1 / 2.2); cache.set('altin', t); return t;
}

/** Hazır görüntüler: scripts/galata_gorsel.py (kulenin ve şehrin oyundaki görüntüsünden gravür / eski fotoğraf görünümü) ve
 *  scripts/blender/galata_hezarfen.py. Çalışırken piksel piksel işlenmez (kat açılırken takılma yapıyordu). `flandin` kamu malı eserdir (README). */
const HAZIR = new Set(['gravur', 'liman', 'sepya', 'comidas', 'lemaitre', 'spry', 'isaac', 'amicis', 'dunn', 'foto1', 'foto2', 'foto3', 'foto4', 'hezarfen', 'rasathane', 'usturlap', 'rubu']);
const text = (id: string) => { for (const n of [-1, 0, 1, 2, 3, 4, 5, 6, 7]) { const it = floorDef(n).items.find((x) => x.id === id); if (it) return it; } return null; };

/** Malzeme adından (img:… / txt:…) doku */
export function imageTexture(name: string, floor: number): THREE.Texture {
  const key = name === 'img:kattotemi' ? `${name}:${floor}` : name; const hit = cache.get(key); if (hit) return hit;
  const k = name.slice(4); let t: THREE.Texture;
  if (name.startsWith('txt:')) {
    if (k === 'k2-rasat') t = sergiPano('sol', 'Galata Kulesi Rasathane Dönemi', ['Takiyüddin bin Maruf, 16. yüzyılda yaşamış Osmanlı gökbilimcisidir. Matematik, optik ve mekanik saatler üzerine de çalıştı.', 'Sultan III. Murad döneminde Tophane sırtlarında İstanbul Rasathanesi’ni kurdu. Burada güneşin, ayın ve yıldızların konumunu büyük aletlerle ölçtü. Rasathane 1580’de yıkıldı.', 'Rasathane kurulmadan önce Galata Kulesi’nden gözlem yaptığı anlatılır; bu bilgi kesin değildir.'], 1280, 1406, 43);
    else if (k === 'k2-rasat2') t = sergiPano('sag', 'Galata Tower Observatory Period', ['Taqi al-Din was a 16th-century Ottoman astronomer who also wrote on mathematics, optics and mechanical clocks.', 'Under Sultan Murad III he founded the Istanbul Observatory on the slopes of Tophane. It was demolished in 1580.', 'He is said to have observed the sky from Galata Tower before the observatory was built; this is not certain.'], 1120, 1406, 41);
    else if (k === 'k4-amfora') t = drawn(830, 220, (g) => { g.fillStyle = '#5a4c50'; g.fillRect(0, 0, 830, 220); g.fillStyle = '#f1e9dc'; g.font = '700 38px Georgia, serif'; g.fillText('Amforalar', 30, 56); g.font = '25px Georgia, serif'; wrap(g, 'Zeytinyağı ve şarap taşımak için kullanılan iki kulplu toprak kaplar. Sivri dipleri gemi ambarında kuma saplanıp dik durmalarını sağlardı.', 30, 98, 770, 34); });
    else { const it = text(k); t = panel(it?.name ?? '', it?.text ?? ''); }
  } else if (HAZIR.has(k)) t = fileTexture(`eser/${k}.webp`);
  else if (TABAK[k]) t = TABAK[k]();
  else if (ETIKET[k]) t = etiket(k);
  else switch (k) {
    case 'kattotemi': t = totem(floor); break;
    case 'rasatlevha': t = levha(1720, 200, [['Rubu tahtası', 'Kutulu çeyrek daire: açı ve vakit hesabı'], ['Sekstant', 'İki nokta arasındaki açıyı ölçer (18. yüzyıl)'], ['El dürbünü', 'Uzağı yakınlaştırır (17. yüzyıl)']]); break;
    case 'rasatlevha1': t = levha(520, 300, [['Usturlap', 'Yıldızların yüksekliğini ölçer; vakti ve yönü bulmaya yarar.']]); break;
    case 'rasatlevha2': t = levha(480, 260, [['Küçük usturlap', 'Yolcuların taşıdığı boy ve ahşap kutusu.']]); break;
    case 'flandin': t = fileTexture('eser/flandin.jpg'); break;
    case 'kilim0': case 'kilim1': case 'kilim2': t = flip(kilimTexture(Number(k[5]))); break;
    case 'kilimyesil': t = drawn(512, 336, (g, w, h) => { g.fillStyle = '#5d7440'; g.fillRect(0, 0, w, h); let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 260; i++) { g.fillStyle = ['#8fa25a', '#c98a4e', '#3f5a34', '#d9c98a', '#a8503a'][Math.floor(r() * 5)]; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 14, 3 + r() * 7, r() * 3, 0, 7); g.fill(); } g.strokeStyle = '#d9c98a'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); }); break;
    case 'tisort': t = drawn(512, 490, (g, w, h) => { g.fillStyle = '#b3241f'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4ece0'; g.textAlign = 'center'; g.font = '800 54px system-ui, sans-serif'; g.fillText('İSTANBUL', w / 2, 190); icon(g, w / 2, 300, 74, '#f4ece0'); }); break;
    case 'etiket': t = drawn(384, 110, (g, w, h) => { g.fillStyle = '#5a4c50'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(241,233,220,.85)'; g.fillRect(22, 20, 180, 12); for (let y = 46; y < 96; y += 14) g.fillRect(22, y, 330 - ((y * 7) % 60), 5); }); break;
    case 'logo': t = drawn(256, 256, (g) => { g.fillStyle = '#c2935a'; g.fillRect(0, 0, 256, 256); icon(g, 128, 120, 80, '#f7efe0'); g.fillStyle = '#f7efe0'; g.textAlign = 'center'; g.font = '700 24px Georgia, serif'; g.fillText('GALATA KULESİ', 128, 236); }); break;
    case 'sari': t = drawn(8, 8, (g) => { g.fillStyle = '#e2b73a'; g.fillRect(0, 0, 8, 8); }); break;
    case 'ekran': t = drawn(256, 188, (g, w, h) => { g.fillStyle = '#7d1f22'; g.fillRect(0, 0, w, h); icon(g, 128, 74, 46, '#fff'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 22px system-ui, sans-serif'; g.fillText('Dokun ve keşfet', 128, 164); }); break;
    case 'ceneviz': t = flip(plaqueTexture(28)); break;
    case 'osmanli': t = drawn(768, 608, (g, w, h) => { g.fillStyle = '#dcd4c4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(110,98,80,.8)'; g.lineWidth = 5; let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const x = 30 + i * 364, y = 26 + j * 142; g.strokeRect(x, y, 344, 126); for (let k = 0; k < 9; k++) { const a = x + 24 + k * 35; g.beginPath(); g.moveTo(a, y + 40 + r() * 30); g.bezierCurveTo(a + 10, y + 100, a + 34, y + 100, a + 30, y + 30 + r() * 30); g.stroke(); if (r() < 0.6) g.fillRect(a + 12, y + 24, 7, 7); } } }); break;
    case 'dock': t = drawn(480, 320, (g, w) => { g.fillStyle = '#ddd8cc'; g.fillRect(0, 0, w, 320); g.fillStyle = '#4c4640'; g.textAlign = 'center'; g.font = '700 38px Georgia, serif'; ['DOCKS ET ATELIERS', 'DU HAUT BOSPHORE'].forEach((s, i) => g.fillText(s, w / 2, 84 + i * 50, 420)); g.font = '700 32px Georgia, serif'; g.fillText('20 DÉCEMBRE 1912', w / 2, 212, 400); }); break;
    case 'gunes': t = drawn(1024, 1024, (g) => { g.translate(512, 512); const disc = (r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }; disc(512, '#8a6a47'); disc(496, '#e2d6c0'); disc(478, '#5d4632'); disc(468, '#e6dbc6');
      for (let k = 0; k < 24; k++) for (const s of [-1, 1]) { g.save(); g.rotate((k / 24) * Math.PI * 2); g.fillStyle = s < 0 ? '#8d3f2c' : k % 2 ? '#c98f5c' : '#4b3a30'; g.beginPath(); g.moveTo(0, -150); g.lineTo(s * 44, -260); g.lineTo(0, -455); g.fill(); g.restore(); } disc(165, '#f3ece0'); disc(120, '#ddd0bb'); }); break;
    case 'harita': t = flip(halicMapTexture()); break;
    case 'maketzemin': t = flip(cityMapTexture(3000, 1024)); break;
    case 'tanitim': t = composed(1100, 640, ['manzara.jpg'], (g, [m]) => { g.drawImage(m, 1240, 60, 520, 302, 0, 0, 1100, 640); g.fillStyle = '#fff'; g.font = '800 64px system-ui, sans-serif'; g.fillText('Galata Kulesi', 50, 580); }); break;
    case 'pano3': t = composed(1100, 1980, ['eser/flandin.jpg'], (g, [m]) => {   // Flandin, "Rue de Galata" (1853)
      g.fillStyle = '#e9e0cc'; g.fillRect(0, 0, 1100, 1980); g.globalCompositeOperation = 'multiply'; g.drawImage(m, 200, 54, 384, 950, 400, 249, 700, 1731); g.globalCompositeOperation = 'source-over';
      const f = g.createLinearGradient(395, 0, 560, 0); f.addColorStop(0, '#e9e0cc'); f.addColorStop(1, 'rgba(233,224,204,0)'); g.fillStyle = f; g.fillRect(390, 200, 180, 1780); const u = g.createLinearGradient(0, 245, 0, 420); u.addColorStop(0, '#e9e0cc'); u.addColorStop(1, 'rgba(233,224,204,0)'); g.fillStyle = u; g.fillRect(390, 240, 710, 190);
      icon(g, 190, 190, 100, '#b23f33'); g.fillStyle = '#4a4038'; g.font = '40px Georgia, serif'; ['İstanbul Kitaplığı', 'arşivinden', 'seçmelerle'].forEach((q, k) => g.fillText(q, 60, 560 + k * 52)); g.font = '52px Georgia, serif'; g.fillText('GEÇMİŞTEN', 60, 790); g.fillText('GÜNÜMÜZE', 60, 856); g.font = '700 74px Georgia, serif'; g.fillStyle = '#1f1a16'; g.fillText('GALATA', 60, 976); g.fillText('KULESİ', 60, 1060);
    }); break;
    default: t = drawn(4, 4, (g) => { g.fillStyle = '#b9ad98'; g.fillRect(0, 0, 4, 4); });
  }
  cache.set(key, t); return t;
}
