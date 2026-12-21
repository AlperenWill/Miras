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
const loader = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();
const srgb = (t: THREE.Texture) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; return t; };
/** Dosyadan doku (önbellekli); yüklenince onLoad ile haber verir */
export function fileTexture(name: string, repeat = false) {
  let t = cache.get(name);
  if (!t) { t = srgb(loader.load(KAT_URL + name)); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; cache.set(name, t); }
  return t;
}
const flip = (t: THREE.Texture) => { const k = t.clone(); k.repeat.set(1, 1); k.offset.set(0, 0); k.flipY = false; k.needsUpdate = true; return k; };
type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;
function drawn(w: number, h: number, f: Draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!, w, h); return srgb(new THREE.CanvasTexture(c)); }
/** Dosya gelince tuvale işlenen görüntü (sepya, yazı bindirme…) */
function composed(w: number, h: number, srcs: string[], f: (g: CanvasRenderingContext2D, im: HTMLImageElement[]) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.fillStyle = '#d9ccb4'; g.fillRect(0, 0, w, h);
  const t = srgb(new THREE.CanvasTexture(c)); let left = srcs.length; if (!left) f(g, []);
  const ims = srcs.map((s) => { const i = new Image(); i.onload = () => { if (--left === 0) { f(g, ims); t.needsUpdate = true; } }; i.src = KAT_URL + s; return i; });
  return t;
}
function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number) {
  let line = ''; for (const word of text.split(' ')) { const t = line ? line + ' ' + word : word; if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; line = word; } else line = t; } g.fillText(line, x, y); return y + lh;
}
/** Eski gravür görünümü: tek renk sepya, taranmış çizgi (açıklığa göre kalınlaşan), solan gökyüzü. [x, y, w, h]: kaynaktaki bölge */
const etched = (w: number, h: number, src: string, [sx, sy, sw, sh]: Crop) => composed(w, h, [src], (g, [m]) => {
  g.drawImage(m, sx, sy, sw, sh, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), d = im.data, L = new Float32Array(w * h);
  for (let i = 0; i < L.length; i++) L[i] = (d[i * 4] * 0.35 + d[i * 4 + 1] * 0.5 + d[i * 4 + 2] * 0.15) / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, l = L[i], e = Math.min(1, (Math.abs(l - L[Math.min(L.length - 1, i + 2)]) + Math.abs(l - L[Math.min(L.length - 1, i + 2 * w)])) * 3.2);   // kenar çizgisi
    const wave = 0.5 + 0.5 * Math.sin((y + Math.sin(x * 0.02) * 2.2) * 1.15), hatch = wave > Math.min(0.98, l * 1.25 + 0.18) ? 0.55 : 0, cross = l < 0.32 && Math.sin((x + y) * 0.9) > 0.35 ? 0.3 : 0;
    const k = Math.min(0.88, e * 0.8 + hatch + cross + (1 - l) * 0.16);
    d[i * 4] = 226 - k * 172; d[i * 4 + 1] = 212 - k * 172; d[i * 4 + 2] = 184 - k * 156;
  }
  g.putImageData(im, 0, 0); const f = g.createLinearGradient(0, 0, 0, h * 0.3); f.addColorStop(0, '#e6dfd0'); f.addColorStop(1, 'rgba(230,223,208,0)'); g.fillStyle = f; g.fillRect(0, 0, w, h * 0.3);
});
/** Rasathane minyatürü (temsilî çizim, belirli bir eserin kopyası değildir): kubbeli yapı, minareler, deniz, usturlap tutan gökbilimciler */
const miniature = () => drawn(520, 720, (g, w, h) => {
  g.fillStyle = '#d9b45c'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6fa5'; g.fillRect(22, 22, w - 44, 330); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let y = 40; y < 340; y += 18) { g.beginPath(); for (let x = 22; x <= w - 22; x += 12) g.lineTo(x, y + Math.sin(x * 0.09 + y) * 4); g.stroke(); }
  g.fillStyle = '#7fa35c'; g.beginPath(); g.moveTo(22, 330); g.quadraticCurveTo(w / 2, 230, w - 22, 330); g.lineTo(w - 22, h - 22); g.lineTo(22, h - 22); g.fill();
  const minar = (x: number) => { g.fillStyle = '#f0e6cf'; g.fillRect(x - 9, 150, 18, 260); g.fillRect(x - 15, 205, 30, 10); g.fillStyle = '#3f5f8a'; g.beginPath(); g.moveTo(x - 11, 150); g.lineTo(x, 88); g.lineTo(x + 11, 150); g.fill(); }; [96, 170, 350, 424].forEach(minar);
  g.fillStyle = '#f0e6cf'; g.fillRect(140, 300, 240, 150); g.fillStyle = '#6f8fae'; g.beginPath(); g.arc(260, 300, 88, Math.PI, 0); g.fill(); g.beginPath(); g.arc(165, 306, 26, Math.PI, 0); g.arc(355, 306, 26, Math.PI, 0); g.fill(); g.fillStyle = '#b3402e'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(158 + k * 46, 440); g.lineTo(158 + k * 46, 385); g.arc(172 + k * 46, 385, 14, Math.PI, 0); g.lineTo(186 + k * 46, 440); g.fill(); }
  g.fillStyle = '#e9d9b4'; g.fillRect(60, 480, 400, 200); g.strokeStyle = '#a8503a'; g.lineWidth = 6; g.strokeRect(60, 480, 400, 200); [['#b3402e', 120], ['#2f6fa5', 205], ['#4f7a45', 300], ['#8a4f86', 390]].forEach(([c, x]) => { const X = x as number; g.fillStyle = c as string; g.beginPath(); g.moveTo(X - 34, 662); g.quadraticCurveTo(X, 540, X + 34, 662); g.fill(); g.fillStyle = '#e2b98c'; g.beginPath(); g.arc(X, 558, 14, 0, 7); g.fill(); g.fillStyle = '#fbf6ea'; g.beginPath(); g.ellipse(X, 544, 20, 12, 0, 0, 7); g.fill(); });
  g.strokeStyle = '#c79a45'; g.lineWidth = 5; for (const x of [162, 346]) { g.beginPath(); g.arc(x, 602, 17, 0, 7); g.moveTo(x - 17, 602); g.lineTo(x + 17, 602); g.stroke(); } g.strokeStyle = '#7b2b25'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24);
});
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
/** Kulenin çizgi simgesi (resmî logo değildir) */
function icon(g: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  g.strokeStyle = color; g.lineWidth = s * 0.05; g.lineJoin = 'round'; g.beginPath();
  g.moveTo(x - s * 0.28, y + s); g.lineTo(x - s * 0.26, y); g.lineTo(x - s * 0.36, y); g.lineTo(x - s * 0.34, y - s * 0.18); g.lineTo(x, y - s); g.lineTo(x + s * 0.34, y - s * 0.18); g.lineTo(x + s * 0.36, y); g.lineTo(x + s * 0.26, y); g.lineTo(x + s * 0.28, y + s); g.closePath(); g.moveTo(x - s * 0.34, y - s * 0.18); g.lineTo(x + s * 0.34, y - s * 0.18); g.stroke();
}
const FLOOR_NAMES: [number, string][] = [[8, 'Seyir terası'], [7, 'İstanbul maketi'], [6, 'Geçiş alanı'], [5, 'İstanbul ve Galata'], [4, 'Galata ve surları'], [3, 'Süreli sergi'], [2, 'Simülasyon alanı'], [1, 'Müze mağazası'], [0, 'Giriş'], [-1, 'Müze mağazası']];
/** Buzlu akrilik kat panosu: kule kesiti, kat listesi, bulunulan kat kırmızı */
const totem = (n: number) => drawn(512, 1513, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, 'rgba(236,236,232,.80)'); bg.addColorStop(0.5, 'rgba(224,224,220,.66)'); bg.addColorStop(1, 'rgba(236,236,232,.82)'); g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill();
  icon(g, 400, 130, 60, '#7a736b'); g.fillStyle = '#4b453f'; g.textAlign = 'right'; g.font = '700 62px Georgia, serif'; g.fillText(`${n}. KAT`, 470, 340); g.font = '600 38px Georgia, serif'; const o = n === 1 ? 'ST' : n === 2 ? 'ND' : n === 3 ? 'RD' : 'TH'; g.fillText(`${n}${o} FLOOR`, 470, 390);
  g.strokeStyle = 'rgba(90,82,74,.6)'; g.lineWidth = 3; const X0 = 40, X1 = 170, top = 640, bot = 1430, ch = (bot - top) / 10; g.beginPath(); g.moveTo(X0 - 8, top); g.lineTo((X0 + X1) / 2, 330); g.lineTo(X1 + 8, top); g.closePath(); g.moveTo(X0, top); g.lineTo(X0, bot); g.lineTo(X1, bot); g.lineTo(X1, top); g.stroke();
  FLOOR_NAMES.forEach(([k, name], i) => { const y = top + i * ch, on = k === n; g.fillStyle = on ? 'rgba(196,72,58,.85)' : 'rgba(90,82,74,.10)'; g.fillRect(X0 + 3, y + 3, X1 - X0 - 6, ch - 6); g.strokeStyle = 'rgba(90,82,74,.4)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X1, y + ch); g.lineTo(470, y + ch); g.stroke();
    g.fillStyle = on ? '#b23f33' : '#6a635b'; g.font = '700 25px Georgia, serif'; g.fillText(`${k}. KAT`, 470, y + ch - 40); g.font = '23px Georgia, serif'; g.fillText(name.toLocaleUpperCase('tr'), 470, y + ch - 13); });
});
/** 2. kat video duvarı: kule tepesinden kanatlarıyla atlamaya hazırlanan Hezârfen (temsilî canlandırma) */
const hezarfen = () => composed(1480, 860, ['manzara.jpg'], (g, [m]) => {
  g.drawImage(m, 1000, 0, 1000, 581, 0, 0, 1480, 860); const sky = g.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, 'rgba(120,178,226,.75)'); sky.addColorStop(1, 'rgba(200,224,240,0)'); g.fillStyle = sky; g.fillRect(0, 0, 1480, 320);
  // sağda kule tepesi: kurşun külah, kemerli kat, korkuluk
  g.fillStyle = '#cdbfa6'; g.fillRect(960, 420, 520, 440); g.fillStyle = '#7f9a92'; g.beginPath(); g.moveTo(980, 430); g.lineTo(1290, -160); g.lineTo(1600, 430); g.fill(); g.strokeStyle = 'rgba(40,60,58,.35)'; g.lineWidth = 3; for (let k = -6; k < 8; k++) { g.beginPath(); g.moveTo(1290, -160); g.lineTo(1290 + k * 52, 430); g.stroke(); }
  g.fillStyle = '#e2d6c0'; g.fillRect(940, 420, 540, 26); for (let k = 0; k < 4; k++) { const x = 1010 + k * 135; g.fillStyle = '#3b4148'; g.beginPath(); g.moveTo(x, 700); g.lineTo(x, 540); g.arc(x + 40, 540, 40, Math.PI, 0); g.lineTo(x + 80, 700); g.fill(); g.strokeStyle = '#efe6d4'; g.lineWidth = 9; g.stroke(); }
  g.fillStyle = '#d8ccb4'; g.fillRect(800, 720, 680, 30); g.fillStyle = '#b9ab92'; g.fillRect(830, 750, 650, 110); g.fillStyle = '#efe6d4'; for (let x = 860; x < 1480; x += 34) g.fillRect(x, 640, 12, 82); g.fillRect(850, 628, 630, 14);
  g.fillStyle = '#6b4a2c'; g.save(); g.translate(560, 700); g.rotate(0.02); g.fillRect(0, 0, 330, 16); g.restore();
  // kanatlar: gergili bez, kaburgalı
  const wing = (s: number) => { g.save(); g.translate(640, 520); g.scale(s, 1); g.beginPath(); g.moveTo(8, -6); g.bezierCurveTo(90, -150, 230, -190, 350, -175); g.bezierCurveTo(330, -110, 300, -60, 262, -44); g.bezierCurveTo(230, -70, 205, -40, 185, -8); g.bezierCurveTo(150, -40, 120, -10, 104, 24); g.bezierCurveTo(70, 0, 40, 20, 8, 40); g.closePath(); const c = g.createLinearGradient(0, -180, 0, 40); c.addColorStop(0, '#f4ecd8'); c.addColorStop(1, '#cdbb98'); g.fillStyle = c; g.fill(); g.strokeStyle = '#6b4a2c'; g.lineWidth = 5; g.stroke(); g.lineWidth = 3; for (const [x, y] of [[262, -44], [185, -8], [104, 24]]) { g.beginPath(); g.moveTo(10, 0); g.quadraticCurveTo(x * 0.6, y - 90, x, y); g.stroke(); } g.restore(); };
  wing(1); wing(-1);
  g.fillStyle = '#3a2c22'; g.fillRect(622, 610, 16, 92); g.fillRect(644, 610, 16, 92); g.fillStyle = '#7b2b25'; g.fillRect(616, 500, 50, 118); g.fillStyle = '#caa24a'; g.fillRect(616, 566, 50, 9); g.fillStyle = '#d8b08c'; g.beginPath(); g.arc(641, 478, 20, 0, 7); g.fill(); g.fillStyle = '#f1ede2'; g.beginPath(); g.ellipse(641, 460, 26, 14, 0, 0, 7); g.fill();
});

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

/** Kamu malı eserler (kaynaklar README'de). Burada olmayan çerçevelere, oyundaki kulenin gravür / eski fotoğraf görünümü konur. */
const ART: Record<string, string> = { flandin: 'flandin.jpg' };
const RESIM = 'kule-resim.jpg';
type Crop = [number, number, number, number];
const FRAMES: Record<string, [Crop, number, number]> = {   // kule-resim.jpg bölgesi, tuval boyutu
  comidas: [[20, 0, 408, 718], 512, 900], lemaitre: [[512, 0, 468, 718], 512, 787], spry: [[80, 60, 300, 560], 384, 716], isaac: [[1560, 30, 330, 684], 384, 796], amicis: [[2060, 10, 1000, 694], 900, 624], dunn: [[2400, 160, 660, 424], 700, 450],
  foto1: [[1024, 0, 463, 720], 720, 1120], foto2: [[2230, 0, 528, 720], 660, 900], foto3: [[1536, 40, 512, 623], 740, 900], foto4: [[532, 0, 446, 720], 620, 1000],
};
/** Eski siyah-beyaz fotoğraf görünümü */
const photo = (w: number, h: number, src: string, [sx, sy, sw, sh]: Crop) => composed(w, h, [src], (g, [m]) => {
  g.drawImage(m, sx, sy, sw, sh, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), d = im.data; let s = 7;
  for (let i = 0; i < d.length; i += 4) { s = (s * 16807) % 2147483647; const x = (i / 4) % w, y = Math.floor(i / 4 / w), v = 1 - 0.38 * Math.pow(Math.hypot(x / w - 0.5, y / h - 0.5) * 1.35, 2), l = Math.pow((d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255, 1.15) * v * 215 + 18 + (s % 19) - 9; d[i] = l * 1.02 + 6; d[i + 1] = l * 0.96 + 3; d[i + 2] = l * 0.86; }
  g.putImageData(im, 0, 0);
});
const art = (k: string) => { if (ART[k]) return fileTexture('eser/' + ART[k]); const [c, w, h] = FRAMES[k]; return (k.startsWith('foto') ? photo : etched)(w, h, RESIM, c); };
const text = (id: string) => { for (const n of [-1, 0, 1, 2, 3, 4, 5, 6, 7]) { const it = floorDef(n).items.find((x) => x.id === id); if (it) return it; } return null; };

/** Malzeme adından (img:… / txt:…) doku */
export function imageTexture(name: string, floor: number): THREE.Texture {
  const key = name === 'img:kattotemi' ? `${name}:${floor}` : name; const hit = cache.get(key); if (hit) return hit;
  const k = name.slice(4); let t: THREE.Texture;
  if (name.startsWith('txt:')) {
    if (k === 'k2-rasat') t = panel('Galata Kulesi rasathane dönemi', '16. yüzyılda gökbilimci Takiyüddin, III. Murad döneminde İstanbul’da bir rasathane kurdu. Rasathane 1580’de yıkıldı. Galata Kulesi’nin de bu yıllarda gözlem için kullanıldığı anlatılır; bu bilgi kesin değildir.', 1024, 1113);
    else if (k === 'k2-rasat2') t = panel('Gözlem aletleri', 'Usturlap: gök cisimlerinin yüksekliğini ölçer. Rubu tahtası: açı ve vakit hesabında kullanılır. Pusula: yönü gösterir.', 1024, 1230);
    else if (k === 'k4-amfora') t = drawn(830, 220, (g) => { g.fillStyle = '#5a4c50'; g.fillRect(0, 0, 830, 220); g.fillStyle = '#f1e9dc'; g.font = '700 38px Georgia, serif'; g.fillText('Amforalar', 30, 56); g.font = '25px Georgia, serif'; wrap(g, 'Zeytinyağı ve şarap taşımak için kullanılan iki kulplu toprak kaplar. Sivri dipleri gemi ambarında kuma saplanıp dik durmalarını sağlardı.', 30, 98, 770, 34); });
    else { const it = text(k); t = panel(it?.name ?? '', it?.text ?? ''); }
  } else switch (k) {
    case 'kattotemi': t = totem(floor); break;
    case 'gravur': t = etched(2048, 1230, 'manzara.jpg', [930, 70, 1190, 715]); break;
    case 'meydan': t = fileTexture('meydan.jpg'); break;
    case 'liman': t = etched(640, 1000, 'manzara.jpg', [1290, 90, 330, 516]); break;
    case 'sepya': t = etched(1024, 764, 'manzara.jpg', [180, 130, 600, 448]); break;
    case 'rasathane': t = ART.rasathane ? art('rasathane') : miniature(); break;
    case 'foto1': case 'foto2': case 'foto3': case 'foto4': case 'comidas': case 'flandin': case 'lemaitre': case 'spry': case 'isaac': case 'amicis': case 'dunn': t = art(k); break;
    case 'kilim0': case 'kilim1': case 'kilim2': t = flip(kilimTexture(Number(k[5]))); break;
    case 'kilimyesil': t = drawn(512, 336, (g, w, h) => { g.fillStyle = '#5d7440'; g.fillRect(0, 0, w, h); let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 260; i++) { g.fillStyle = ['#8fa25a', '#c98a4e', '#3f5a34', '#d9c98a', '#a8503a'][Math.floor(r() * 5)]; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 14, 3 + r() * 7, r() * 3, 0, 7); g.fill(); } g.strokeStyle = '#d9c98a'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); }); break;
    case 'cini': t = drawn(512, 512, (g) => { g.fillStyle = '#f3efe6'; g.fillRect(0, 0, 512, 512); g.translate(256, 256); const ring = (r: number, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }; ring(244, '#1f4f86', 16); ring(186, '#1f4f86', 5);
      for (let k = 0; k < 14; k++) { g.save(); g.rotate((k / 14) * Math.PI * 2); g.fillStyle = k % 2 ? '#2f8a93' : '#1f4f86'; g.beginPath(); g.ellipse(0, -215, 15, 22, 0, 0, 7); g.fill(); g.restore(); }
      for (let k = 0; k < 6; k++) { g.save(); g.rotate((k / 6) * Math.PI * 2); g.fillStyle = '#b3402e'; g.beginPath(); g.ellipse(0, -118, 26, 44, 0, 0, 7); g.fill(); g.fillStyle = '#1f4f86'; g.beginPath(); g.ellipse(52, -70, 12, 46, 0.6, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#2f8a93'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); }); break;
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
    case 'hezarfen': t = hezarfen(); break;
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
