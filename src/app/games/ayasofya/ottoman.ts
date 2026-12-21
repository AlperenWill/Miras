/**
 * Ayasofya — Osmanlı iç donanımı: minber, mihrap ve şamdanlar. Geometriler malzemeye göre birleştirilir (az çizim çağrısı).
 * Biçimler kullanıcının paylaştığı iç mekân fotoğraflarından kestirildi (ölçüler yaklaşık, ölçülmedi):
 *  - Minber (III. Murad dönemi): önde taçlı kapı, kapının arkasında yükselen merdiven, iki yanda üçgen mermer yan pano
 *    (altta kemerli açıklıklar sırası), merdivenin üstünde eğimli korkuluk, en üstte dört sütunlu köşk ve ince uzun sivri külah.
 *  - Mihrap: mermer çerçeve, sivri kemerli niş, nişin üstünde kademeli (mukarnas benzeri) kavsara, üst kenarda taç sırası.
 *  - Şamdanlar: mihrabın iki yanında boy boyu tornalanmış bronz gövde, kalın mum.
 * Yerel eksenler: +z nefe (kapı yönü), y yukarı. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface OttomanGeo { white: THREE.BufferGeometry; gold: THREE.BufferGeometry; dark: THREE.BufferGeometry }

const prep = (g: THREE.BufferGeometry) => {
  const y = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(y.attributes)) if (k !== 'position' && k !== 'uv') y.deleteAttribute(k);
  if (!y.attributes.uv) y.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((y.attributes.position.count) * 2), 2));
  y.computeVertexNormals(); return y;
};
const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map(prep))!;
const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

/** Sivri kemer biçimi (alt kenarı y=0) */
function pointedShape(w: number, h: number) {
  const s = new THREE.Shape(), o = w / 2, sp = h - o * 1.4;
  s.moveTo(-o, 0); s.lineTo(-o, sp); s.quadraticCurveTo(-o * 0.95, sp + o, 0, h); s.quadraticCurveTo(o * 0.95, sp + o, o, sp); s.lineTo(o, 0); s.lineTo(-o, 0);
  return s;
}
/** Düz pano üzerinde sivri kemerli açıklık izi: koyu yüzey (+z'ye bakar) */
const archMark = (w: number, h: number) => new THREE.ShapeGeometry(pointedShape(w, h), 6);

/* ---------------- minber ---------------- */
export const MINBAR_LEN = { front: 4.1, back: 3.9 } as const;
export function minberGeometry(): OttomanGeo {
  const W = 1.5, T = 0.14, half = W / 2, FL = 5.0;   // dış genişlik, yan pano kalınlığı, köşk döşemesi
  const zF = 3.3, zT = -2.3, zB = -MINBAR_LEN.back;   // merdiven başı (kapı arkası), merdiven sonu, arka yüz
  const white: THREE.BufferGeometry[] = [], gold: THREE.BufferGeometry[] = [], dark: THREE.BufferGeometry[] = [];
  // yan panolar: alt kenar zeminde; üst kenar kapıdan köşke eğimli, köşk altında dik
  const side = new THREE.Shape();
  side.moveTo(zF + 0.3, 0); side.lineTo(zB, 0); side.lineTo(zB, FL); side.lineTo(zT, FL); side.lineTo(zF, 0.9); side.lineTo(zF + 0.3, 0.9); side.lineTo(zF + 0.3, 0);
  for (const sx of [-1, 1]) {
    const g = new THREE.ExtrudeGeometry(side, { depth: T, bevelEnabled: false });   // şekil (x=z, y=y), derinlik +z → döndür
    g.rotateY(-Math.PI / 2); g.translate(sx * half + (sx < 0 ? 0 : -T) + T, 0, 0);
    white.push(g);
    // altta kemerli açıklıklar sırası (koyu iç)
    const n = 5;
    for (let i = 0; i < n; i++) {
      const z = zB + 0.5 + (i * (zF - 0.4 - zB - 0.5)) / (n - 1);
      dark.push(archMark(0.5, 0.95).rotateY(sx * Math.PI / 2).translate(sx * (half + 0.005), 0.15, z));
    }
    const slope = Math.atan2(FL - 0.9, zF - zT), L = Math.hypot(FL - 0.9, zF - zT);
    gold.push(box(0.04, 0.08, zF - 0.6 - zB, sx * (half + 0.02), 1.25, (zF - 0.6 + zB) / 2));
    // eğimli korkuluk (küpeşte) ve dikmeler
    const rail = new THREE.BoxGeometry(0.1, 0.1, L + 0.3).applyMatrix4(new THREE.Matrix4().makeRotationX(slope)).translate(sx * (half - 0.05), (FL + 0.9) / 2 + 0.85, (zF + zT) / 2);
    gold.push(rail);
    for (let i = 0; i <= 6; i++) { const t = i / 6, z = zF + (zT - zF) * t, y = 0.9 + (FL - 0.9) * t; gold.push(box(0.05, 0.85, 0.05, sx * (half - 0.05), y + 0.42, z)); }
  }
  // basamaklar
  const steps = 11;
  for (let i = 0; i < steps; i++) { const t = (i + 1) / steps, z = zF + (zT - zF) * (i + 0.5) / steps, y = 0.25 + (FL - 0.25) * t; white.push(box(W - 2 * T, y, (zF - zT) / steps + 0.02, 0, y / 2, z)); }
  // köşk: döşeme, dört ince sütun, sivri kemerli alınlıklar, saçak, külah
  white.push(box(W + 0.1, 0.18, zT - zB + 0.1, 0, FL + 0.09, (zT + zB) / 2));
  const kz = (zT + zB) / 2, kh = 2.3, cols: [number, number][] = [[-half + 0.12, zT - 0.08], [half - 0.12, zT - 0.08], [-half + 0.12, zB + 0.12], [half - 0.12, zB + 0.12]];
  for (const [x, z] of cols) { white.push(new THREE.CylinderGeometry(0.07, 0.08, kh, 10).translate(x, FL + 0.18 + kh / 2, z)); gold.push(box(0.2, 0.1, 0.2, x, FL + 0.18 + kh - 0.05, z)); }
  const ky = FL + 0.18 + kh;
  white.push(box(W + 0.2, 0.5, zT - zB + 0.3, 0, ky + 0.25, kz));                 // kemer kuşağı (dolu)
  gold.push(box(W + 0.36, 0.08, zT - zB + 0.46, 0, ky + 0.54, kz));               // saçak
  // ince uzun sekizgen külah (fotoğraflarda köşkün iki katından uzun)
  const cone = new THREE.ConeGeometry(0.82, 4.4, 8, 1).rotateY(Math.PI / 8).translate(0, ky + 0.58 + 2.2, kz);
  white.push(cone);
  for (let i = 0; i < 3; i++) gold.push(new THREE.CylinderGeometry(0.62 - i * 0.18, 0.64 - i * 0.18, 0.05, 8).rotateY(Math.PI / 8).translate(0, ky + 1.4 + i * 1.0, kz));
  gold.push(new THREE.CylinderGeometry(0.03, 0.04, 0.7, 6).translate(0, ky + 0.58 + 4.4 + 0.3, kz), new THREE.SphereGeometry(0.11, 10, 8).translate(0, ky + 5.45, kz), new THREE.SphereGeometry(0.08, 10, 8).translate(0, ky + 5.7, kz));
  // köşk altı: arka gövde
  white.push(box(W, FL, 0.12, 0, FL / 2, zB + 0.06));
  // giriş kapısı: iki yan payanda, kemerli açıklık, üstte yazı kuşağı ve taç
  const gz = zF + 0.55, gh = 3.0, gw = W + 0.4;
  for (const sx of [-1, 1]) white.push(box(0.28, gh, 0.5, sx * (gw / 2 - 0.14), gh / 2, gz));
  white.push(box(gw, 0.9, 0.5, 0, gh + 0.45, gz));
  gold.push(box(gw - 0.2, 0.32, 0.04, 0, gh + 0.48, gz + 0.27));
  // taç: altın sivri dilimler sırası
  for (let i = 0; i < 7; i++) { const x = -gw / 2 + 0.15 + (i * (gw - 0.3)) / 6; gold.push(new THREE.ConeGeometry(i === 3 ? 0.16 : 0.1, i === 3 ? 0.7 : 0.4, 4).rotateY(Math.PI / 4).translate(x, gh + 0.9 + (i === 3 ? 0.35 : 0.2), gz)); }
  return { white: merge(white), gold: merge(gold), dark: merge(dark) };
}

/* ---------------- mihrap ---------------- */
export function mihrabGeometry(): OttomanGeo {
  const white: THREE.BufferGeometry[] = [], gold: THREE.BufferGeometry[] = [], dark: THREE.BufferGeometry[] = [];
  const W = 3.8, H = 7.6, D = 0.7, nw = 1.9, nh = 4.6, z = D / 2;
  // çerçeve pano (nişin yeri boş bırakılmaz; niş ayrı, derin bir oyuk gibi koyu yüzey ve kavsara ile verilir)
  white.push(box(W, H, D, 0, H / 2, 0));
  white.push(box(W + 0.3, 0.35, D + 0.2, 0, 0.175, 0.05));                       // kaide
  white.push(box(W + 0.24, 0.22, D + 0.16, 0, H + 0.11, 0.02));                  // üst silme
  // niş: sivri kemer içinde koyu yüzey + üstte kademeli kavsara (her kademe biraz daha dar ve öne çıkmış)
  dark.push(archMark(nw, nh).translate(0, 0.35, z + 0.004));
  const sp = 0.35 + nh - (nw / 2) * 1.4;
  for (let i = 0; i < 5; i++) {
    const w = nw * (0.95 - i * 0.16), y = sp - 0.55 + i * 0.32;
    gold.push(box(w, 0.06, 0.05 + i * 0.03, 0, y, z + 0.02 + i * 0.015));
    for (let k = 0; k < 6 - i; k++) { const x = -w / 2 + (w * (k + 0.5)) / (6 - i); gold.push(new THREE.ConeGeometry(0.06, 0.22, 4).rotateX(Math.PI).translate(x, y - 0.12, z + 0.03 + i * 0.015)); }
  }
  // kemer çevresinde altın şerit, iki yanda ince sütunçeler
  gold.push(new THREE.ShapeGeometry(pointedShape(nw + 0.36, nh + 0.25), 8).translate(0, 0.3, z + 0.002));
  white.push(new THREE.ShapeGeometry(pointedShape(nw + 0.12, nh + 0.08), 8).translate(0, 0.34, z + 0.003));
  for (const sx of [-1, 1]) { gold.push(new THREE.CylinderGeometry(0.07, 0.07, nh - 1.1, 10).translate(sx * (nw / 2 + 0.32), 0.35 + (nh - 1.1) / 2, z + 0.05)); }
  // dikdörtgen altın çerçeve (alınlık) ve yazı kuşağı yeri
  for (const [w, h, x, y] of [[W - 0.3, 0.08, 0, H - 0.25], [W - 0.3, 0.08, 0, nh + 0.7], [0.08, H - nh - 0.95, -(W - 0.3) / 2, (H - 0.25 + nh + 0.7) / 2], [0.08, H - nh - 0.95, (W - 0.3) / 2, (H - 0.25 + nh + 0.7) / 2]] as const) gold.push(box(w, h, 0.04, x, y, z + 0.02));
  // taç: üst kenarda altın sivri dilimler
  for (let i = 0; i < 9; i++) { const x = -W / 2 + 0.25 + (i * (W - 0.5)) / 8, big = i === 4; gold.push(new THREE.ConeGeometry(big ? 0.17 : 0.11, big ? 0.85 : 0.45, 4).rotateY(Math.PI / 4).translate(x, H + 0.22 + (big ? 0.42 : 0.22), 0)); }
  return { white: merge(white), gold: merge(gold), dark: merge(dark) };
}

/* ---------------- şamdan ---------------- */
export function samdanGeometry(): { bronze: THREE.BufferGeometry; candle: THREE.BufferGeometry } {
  // tornalanmış profil (yarıçap, yükseklik): geniş ayak, boğumlu gövde, tepsi
  const prof: [number, number][] = [[0, 0], [0.42, 0], [0.44, 0.06], [0.3, 0.18], [0.16, 0.34], [0.12, 0.6], [0.2, 0.72], [0.1, 0.86], [0.08, 1.3], [0.16, 1.4], [0.08, 1.52], [0.07, 2.0], [0.14, 2.08], [0.07, 2.16], [0.07, 2.4], [0.3, 2.46], [0.32, 2.52], [0.12, 2.55], [0, 2.55]];
  const bronze = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 20);
  const candle = new THREE.CylinderGeometry(0.11, 0.12, 1.1, 14).translate(0, 2.55 + 0.55, 0);
  return { bronze: prep(bronze), candle: prep(candle) };
}

/** Kandil camı: yuvarlak dipli, ağzı geniş küçük kâse (avizelerde) */
export function kandilGeometry() {
  const prof: [number, number][] = [[0.0, -0.05], [0.035, -0.045], [0.055, -0.02], [0.06, 0.02], [0.055, 0.06], [0.065, 0.085]];
  return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 10);
}
