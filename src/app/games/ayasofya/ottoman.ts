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

/** Malzemeye göre birleşik geometriler. lattice: delikli yıldız desenli mermer (UV metre), band: yeşil zeminli altın kuşak (UV boyuna tekrar) */
export interface OttomanGeo { white: THREE.BufferGeometry; gold: THREE.BufferGeometry; dark: THREE.BufferGeometry; lattice: THREE.BufferGeometry; band: THREE.BufferGeometry }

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
/** Kemer köşeliği: genişlik w, y = spring..yt arası dikdörtgenden ortadaki sivri kemer (yarı açıklık o, tepe spring + 1,4·o) çıkarılmış tek parça */
function spandrelShape(w: number, spring: number, yt: number, o: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, spring); s.lineTo(-o, spring); s.quadraticCurveTo(-o * 0.95, spring + o, 0, Math.min(spring + 1.4 * o, yt - 0.02)); s.quadraticCurveTo(o * 0.95, spring + o, o, spring);
  s.lineTo(w / 2, spring); s.lineTo(w / 2, yt); s.lineTo(-w / 2, yt); s.lineTo(-w / 2, spring);
  return s;
}
/** Kuşak şeridi: boyu len, eni h; dokusu boyuna her `tile` metrede bir tekrar eder (+z'ye bakar) */
function bandPlane(len: number, h: number, tile = 0.6) {
  const g = new THREE.PlaneGeometry(len, h), uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len / tile));
  return g;
}
/** Palmet (lale biçimli taç yaprağı), ince kalınlıkta; tabanı y=0, +z'ye bakar */
function palmette(w: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.18, 0); s.quadraticCurveTo(-w * 0.75, h * 0.35, -w * 0.3, h * 0.62); s.quadraticCurveTo(-w * 0.12, h * 0.8, 0, h);
  s.quadraticCurveTo(w * 0.12, h * 0.8, w * 0.3, h * 0.62); s.quadraticCurveTo(w * 0.75, h * 0.35, w * 0.18, 0); s.lineTo(-w * 0.18, 0);
  return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.02);
}
/** a'dan b'ye ince silindir (yiv, çubuk) */
function rod(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  return new THREE.CylinderGeometry(r, r, L, 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}

/* ---------------- desen dokuları (canvas; bir kez üretilir) ---------------- */
let _tex: { lattice: THREE.Texture; band: THREE.Texture } | null = null;
/** lattice: beyaz mermerde altın kenarlı delikli sekiz köşeli yıldızlar ve baklavalar (Osmanlı geçmesi, 0,5 m'lik karo).
 *  band: yeşil zeminde altın çerçeveli kartuşlar ve rozetler (kitabe kuşağı yerine; yazı uydurulmadı, 0,6 m'lik karo). */
export function ottomanTextures() {
  if (_tex || typeof document === 'undefined') return _tex;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!;
  g.fillStyle = '#efe9dc'; g.fillRect(0, 0, S, S);
  const star = (cx: number, cy: number, r: number) => { g.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 + Math.PI / 16, rr = k % 2 ? r * 0.66 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); };
  const diamond = (cx: number, cy: number, r: number) => { g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r, cy); g.closePath(); };
  const shapes: (() => void)[] = [];
  for (const [x, y] of [[0, 0], [S, 0], [0, S], [S, S], [S / 2, S / 2]]) shapes.push(() => star(x, y, S * 0.27));
  for (const [x, y] of [[S / 2, 0], [0, S / 2], [S, S / 2], [S / 2, S]]) shapes.push(() => diamond(x, y, S * 0.1));
  for (const f of shapes) { f(); g.fillStyle = '#2b2118'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#c99a3c'; g.stroke(); }
  for (const [x, y] of [[0, 0], [S, 0], [0, S], [S, S], [S / 2, S / 2]]) { g.beginPath(); g.arc(x, y, S * 0.05, 0, Math.PI * 2); g.fillStyle = '#d8ad55'; g.fill(); }
  g.strokeStyle = 'rgba(120,105,80,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, S - 2, S - 2);
  const lattice = new THREE.CanvasTexture(c); lattice.colorSpace = THREE.SRGBColorSpace; lattice.wrapS = lattice.wrapT = THREE.RepeatWrapping; lattice.repeat.set(2, 2); lattice.anisotropy = 8;
  const B = document.createElement('canvas'); B.width = 384; B.height = 128; const h = B.getContext('2d')!;
  h.fillStyle = '#123827'; h.fillRect(0, 0, 384, 128);
  h.fillStyle = '#d2a448'; h.fillRect(0, 6, 384, 7); h.fillRect(0, 115, 384, 7);
  h.strokeStyle = '#d2a448'; h.lineWidth = 5;
  h.beginPath(); h.ellipse(130, 64, 105, 36, 0, 0, Math.PI * 2); h.stroke();               // kartuş
  h.lineWidth = 2; h.beginPath(); h.ellipse(130, 64, 92, 27, 0, 0, Math.PI * 2); h.stroke();
  for (let k = -2; k <= 2; k++) { h.beginPath(); h.arc(130 + k * 30, 64 + (k % 2 ? 6 : -6), 6, 0, Math.PI * 2); h.fillStyle = '#d2a448'; h.fill(); }   // yazı yerine nokta süsü
  const rose = (cx: number) => { h.fillStyle = '#d2a448'; for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; h.beginPath(); h.ellipse(cx + Math.cos(a) * 18, 64 + Math.sin(a) * 18, 12, 6, a, 0, Math.PI * 2); h.fill(); } h.beginPath(); h.arc(cx, 64, 9, 0, Math.PI * 2); h.fillStyle = '#123827'; h.fill(); h.beginPath(); h.arc(cx, 64, 5, 0, Math.PI * 2); h.fillStyle = '#d2a448'; h.fill(); };
  rose(312);
  const band = new THREE.CanvasTexture(B); band.colorSpace = THREE.SRGBColorSpace; band.wrapS = THREE.RepeatWrapping; band.anisotropy = 8;
  return (_tex = { lattice, band });
}

/* ---------------- minber ---------------- */
export const MINBAR_LEN = { front: 4.1, back: 3.9 } as const;
export function minberGeometry(): OttomanGeo {
  const W = 1.5, T = 0.14, half = W / 2, FL = 5.0;   // dış genişlik, yan pano kalınlığı, köşk döşemesi
  const zF = 3.3, zT = -2.3, zB = -MINBAR_LEN.back;   // merdiven başı (kapı arkası), merdiven sonu, arka yüz
  const white: THREE.BufferGeometry[] = [], gold: THREE.BufferGeometry[] = [], dark: THREE.BufferGeometry[] = [], lattice: THREE.BufferGeometry[] = [], band: THREE.BufferGeometry[] = [];
  // yan panolar: alt kenar zeminde; üst kenar basamakların 0,95 m üstünden köşke eğimli (pano aynı zamanda korkuluktur), köşk yanında düz
  const PH = 0.95, y0 = 0.25 + PH, y1 = FL + PH;   // korkuluk üst kenarı: kapıda / köşkte
  const side = new THREE.Shape();
  side.moveTo(zF + 0.3, 0); side.lineTo(zB, 0); side.lineTo(zB, y1); side.lineTo(zT, y1); side.lineTo(zF, y0); side.lineTo(zF + 0.3, y0); side.lineTo(zF + 0.3, 0);
  const slope = Math.atan2(y1 - y0, zF - zT), L = Math.hypot(y1 - y0, zF - zT);
  const topAt = (z: number) => y0 + ((y1 - y0) * (zF - z)) / (zF - zT);
  /** yan yüze yapışık düz parça: şekil koordinatı (z, y) → dünya; sx yüzün yönü */
  const onSide = (shape: THREE.Shape, sx: number, off: number) => {
    const pts = shape.extractPoints(6), flip = (v: THREE.Vector2) => new THREE.Vector2(-sx * v.x, v.y);
    const sh = new THREE.Shape(pts.shape.map(flip)); for (const hole of pts.holes) sh.holes.push(new THREE.Path(hole.map(flip)));
    return new THREE.ShapeGeometry(sh).rotateY(sx * Math.PI / 2).translate(sx * (half + off), 0, 0);
  };
  for (const sx of [-1, 1]) {
    const g = new THREE.ExtrudeGeometry(side, { depth: T, bevelEnabled: false });   // şekil (x=z, y=y), derinlik +z → döndür
    g.rotateY(-Math.PI / 2); g.translate(sx * half + (sx < 0 ? 0 : -T) + T, 0, 0);
    white.push(g);
    white.push(box(T + 0.1, 0.16, zF + 0.3 - zB + 0.1, sx * (half - T / 2), 0.08, (zF + 0.3 + zB) / 2));   // kaide silmesi
    // altta kemerli açıklıklar sırası: altın kenarlı koyu nişler
    const n = 6;
    for (let i = 0; i < n; i++) {
      const z = zB + 0.45 + (i * (zF - 0.45 - zB - 0.45)) / (n - 1);
      gold.push(archMark(0.5, 0.98).rotateY(sx * Math.PI / 2).translate(sx * (half + 0.004), 0.17, z));
      dark.push(archMark(0.4, 0.9).rotateY(sx * Math.PI / 2).translate(sx * (half + 0.007), 0.18, z));
    }
    // altın çerçeveli üçgen ayna: içi delikli yıldız geçmesi; ortada madalyon
    const px = sx * (half + 0.02), yH = 1.3, inset = 0.85, zS = zF - ((yH - (y0 - inset)) * (zF - zT)) / (y1 - y0);
    const tri = new THREE.Shape(); tri.moveTo(zS, yH); tri.lineTo(zT, yH); tri.lineTo(zT, topAt(zT) - inset); tri.lineTo(zS, yH);
    lattice.push(onSide(tri, sx, 0.006));
    const sl = (len: number, cz: number, cy: number) => box(0.04, 0.09, len, px, 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationX(slope)).translate(0, cy, cz);
    gold.push(box(0.04, 0.09, zF - 0.5 - zB, px, yH, (zF - 0.5 + zB) / 2));
    gold.push(sl(Math.hypot(zS - zT, topAt(zT) - topAt(zS)), (zS + zT) / 2, (topAt(zS) + topAt(zT)) / 2 - inset));
    gold.push(box(0.04, y1 - inset - yH, 0.09, px, (y1 - inset + yH) / 2, zT));
    const cz = (zS + 2 * zT) / 3, cy = (yH * 2 + y1 - inset) / 3, mx = sx * (half + 0.012);
    white.push(new THREE.CircleGeometry(0.46, 32).rotateY(sx * Math.PI / 2).translate(mx, cy, cz));
    gold.push(new THREE.TorusGeometry(0.46, 0.035, 6, 36).rotateY(Math.PI / 2).translate(px, cy, cz), new THREE.TorusGeometry(0.3, 0.02, 6, 28).rotateY(Math.PI / 2).translate(px, cy, cz), new THREE.CylinderGeometry(0.1, 0.1, 0.04, 14).rotateZ(Math.PI / 2).translate(px, cy, cz));
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; gold.push(archMark(0.12, 0.26).rotateZ(a - Math.PI / 2).rotateY(sx * Math.PI / 2).translate(sx * (half + 0.016), cy + Math.sin(a) * 0.12, cz + Math.cos(a) * 0.12 * -sx)); }
    // ayna dışında kalan köşk altı yüzü: dikdörtgen yıldız geçmesi panosu, altın çerçeveli
    const back = new THREE.Shape(); back.moveTo(zT - 0.15, yH + 0.15); back.lineTo(zB + 0.15, yH + 0.15); back.lineTo(zB + 0.15, FL - 0.2); back.lineTo(zT - 0.15, FL - 0.2); back.lineTo(zT - 0.15, yH + 0.15);
    lattice.push(onSide(back, sx, 0.006));
    for (const [w, hh, zz, yy] of [[zT - zB - 0.3, 0.06, (zT + zB) / 2, yH + 0.15], [zT - zB - 0.3, 0.06, (zT + zB) / 2, FL - 0.2], [0.06, FL - 0.35 - yH, zT - 0.15, (FL - 0.05 + yH) / 2], [0.06, FL - 0.35 - yH, zB + 0.15, (FL - 0.05 + yH) / 2]]) gold.push(box(0.04, hh, w, px, yy, zz));
    // korkuluk şeridi: üst kenar boyunca delikli küçük rozetler ve altın küpeşte
    const nH = Math.round(L / 0.3);
    for (let k = 1; k < nH; k++) { const t = k / nH, z = zF + (zT - zF) * t; gold.push(new THREE.CircleGeometry(0.12, 12).rotateY(sx * Math.PI / 2).translate(sx * (half + 0.004), topAt(z) - 0.36, z)); dark.push(new THREE.CircleGeometry(0.085, 12).rotateY(sx * Math.PI / 2).translate(sx * (half + 0.007), topAt(z) - 0.36, z)); }
    for (let k = 1; k < 5; k++) { const z = zT + ((zB - zT) * k) / 5; gold.push(new THREE.CircleGeometry(0.12, 12).rotateY(sx * Math.PI / 2).translate(sx * (half + 0.004), y1 - 0.36, z)); dark.push(new THREE.CircleGeometry(0.085, 12).rotateY(sx * Math.PI / 2).translate(sx * (half + 0.007), y1 - 0.36, z)); }
    gold.push(sl(L, (zF + zT) / 2, (y0 + y1) / 2 - 0.62));                                                                 // rozet şeridinin alt çizgisi
    gold.push(box(T + 0.1, 0.09, L + 0.05, sx * (half - T / 2), 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationX(slope)).translate(0, (y0 + y1) / 2 + 0.045, (zF + zT) / 2));
    gold.push(box(T + 0.1, 0.09, zT - zB, sx * (half - T / 2), y1 + 0.045, (zT + zB) / 2));
    gold.push(new THREE.SphereGeometry(0.09, 10, 8).translate(sx * (half - T / 2), y1 + 0.16, zB + 0.05), new THREE.SphereGeometry(0.09, 10, 8).translate(sx * (half - T / 2), y0 + 0.16, zF + 0.1));   // küpeşte başlıkları
  }
  // basamaklar (her basamakta öne çıkık burun)
  const steps = 11;
  for (let i = 0; i < steps; i++) { const t = (i + 1) / steps, z = zF + (zT - zF) * (i + 0.5) / steps, y = 0.25 + (FL - 0.25) * t, d = (zF - zT) / steps; white.push(box(W - 2 * T, y, d + 0.02, 0, y / 2, z), box(W - 2 * T, 0.04, 0.05, 0, y - 0.02, z + d / 2 + 0.02)); }
  // köşk: döşeme, dört ince sütun (kaide + başlık), her yüzde sivri kemerli açıklık, desenli friz, saçak, külah
  white.push(box(W + 0.1, 0.18, zT - zB + 0.1, 0, FL + 0.09, (zT + zB) / 2));
  const kz = (zT + zB) / 2, kh = 2.3, cxs = half - 0.12, czF = zT - 0.08, czB = zB + 0.12;
  for (const [x, z] of [[-cxs, czF], [cxs, czF], [-cxs, czB], [cxs, czB]] as const) {
    white.push(new THREE.CylinderGeometry(0.07, 0.08, kh, 12).translate(x, FL + 0.18 + kh / 2, z));
    gold.push(box(0.2, 0.1, 0.2, x, FL + 0.18 + kh - 0.05, z), new THREE.CylinderGeometry(0.13, 0.08, 0.16, 8).translate(x, FL + 0.18 + kh - 0.18, z), box(0.18, 0.08, 0.18, x, FL + 0.22, z), new THREE.TorusGeometry(0.08, 0.015, 5, 14).rotateX(Math.PI / 2).translate(x, FL + 0.18 + kh * 0.45, z));
  }
  const ky = FL + 0.18 + kh, spr = ky - 0.85;
  const arcade = (span: number) => new THREE.ExtrudeGeometry(spandrelShape(span + 0.1, spr, ky, Math.min(span / 2 - 0.12, 0.52)), { depth: 0.1, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.05);
  for (const z of [czF, czB]) white.push(arcade(2 * cxs).translate(0, 0, z));
  for (const x of [-cxs, cxs]) white.push(arcade(czF - czB).rotateY(Math.PI / 2).translate(x, 0, kz));
  white.push(box(W + 0.2, 0.5, zT - zB + 0.3, 0, ky + 0.25, kz));                  // friz gövdesi
  const fw = W + 0.2, fd = zT - zB + 0.3;
  band.push(bandPlane(fw, 0.36, 0.5).translate(0, ky + 0.25, kz + fd / 2 + 0.004), bandPlane(fw, 0.36, 0.5).rotateY(Math.PI).translate(0, ky + 0.25, kz - fd / 2 - 0.004));
  for (const sx of [-1, 1]) band.push(bandPlane(fd, 0.36, 0.5).rotateY(sx * Math.PI / 2).translate(sx * (fw / 2 + 0.004), ky + 0.25, kz));
  gold.push(box(W + 0.36, 0.08, zT - zB + 0.46, 0, ky + 0.54, kz), box(W + 0.26, 0.05, zT - zB + 0.36, 0, ky + 0.02, kz));   // saçak ve alt silme
  // ince uzun sekizgen külah: kenarlarında altın yivler, üç altın bilezik, tepede alem (top + hilal)
  const KB = ky + 0.58, KH = 4.4, KR = 0.82;
  white.push(new THREE.ConeGeometry(KR, KH, 8, 1).rotateY(Math.PI / 8).translate(0, KB + KH / 2, kz));
  const apex = new THREE.Vector3(0, KB + KH, kz);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; gold.push(rod(new THREE.Vector3(Math.sin(a) * KR * 1.01, KB, kz + Math.cos(a) * KR * 1.01), apex, 0.022)); }
  for (const f of [0.12, 0.35, 0.6]) { const r = KR * (1 - f) + 0.02; gold.push(new THREE.CylinderGeometry(r, r + 0.01, 0.06, 8).rotateY(Math.PI / 8).translate(0, KB + KH * f, kz)); }
  gold.push(new THREE.CylinderGeometry(KR + 0.05, KR + 0.05, 0.08, 8).rotateY(Math.PI / 8).translate(0, KB + 0.02, kz));
  gold.push(new THREE.CylinderGeometry(0.03, 0.04, 0.6, 6).translate(0, KB + KH + 0.25, kz), new THREE.SphereGeometry(0.1, 12, 8).translate(0, KB + KH + 0.25, kz), new THREE.SphereGeometry(0.075, 12, 8).translate(0, KB + KH + 0.5, kz));
  gold.push(new THREE.TorusGeometry(0.16, 0.03, 6, 20, Math.PI * 1.4).rotateZ(Math.PI * 0.8).translate(0, KB + KH + 0.8, kz));   // hilal
  // köşk altı: arka gövde
  white.push(box(W, FL, 0.12, 0, FL / 2, zB + 0.06));
  // giriş kapısı: sivri kemerli açıklıklı mermer kütle, açıklık kenarında altın sütunçeler, köşeliklerde geçme, üstte kitabe kuşağı ve palmet taç
  const gz = zF + 0.55, gh = 3.0, gw = W + 0.4, ow = gw - 0.56, oo = ow / 2, gs = gh - 0.1 - 1.4 * oo, GT = gh + 0.9;
  const gate = new THREE.Shape();
  gate.moveTo(-gw / 2, 0); gate.lineTo(-oo, 0); gate.lineTo(-oo, gs); gate.quadraticCurveTo(-oo * 0.95, gs + oo, 0, gs + 1.4 * oo); gate.quadraticCurveTo(oo * 0.95, gs + oo, oo, gs);
  gate.lineTo(oo, 0); gate.lineTo(gw / 2, 0); gate.lineTo(gw / 2, GT); gate.lineTo(-gw / 2, GT); gate.lineTo(-gw / 2, 0);
  white.push(new THREE.ExtrudeGeometry(gate, { depth: 0.5, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, gz - 0.25));
  white.push(box(gw + 0.12, 0.14, 0.62, 0, GT + 0.07, gz), box(gw + 0.08, 0.2, 0.58, 0, 0.1, gz));                // üst silme, kaide
  const fz = gz + 0.252;
  gold.push(new THREE.ShapeGeometry(spandrelShape(gw - 0.16, gs, gh - 0.05, oo), 8).translate(0, 0, fz));               // kemer kenarında altın şerit (arkadaki geçmenin kemeri daha geniş)
  lattice.push(new THREE.ShapeGeometry(spandrelShape(gw - 0.16, gs, gh - 0.05, oo + 0.08), 8).translate(0, 0, fz + 0.002));
  for (const [ww, hh, x, y] of [[gw - 0.12, 0.05, 0, gh - 0.02], [0.05, gh - 0.1, -(gw / 2 - 0.08), (gh - 0.1) / 2 + 0.05], [0.05, gh - 0.1, gw / 2 - 0.08, (gh - 0.1) / 2 + 0.05]] as const) gold.push(box(ww, hh, 0.03, x, y, fz + 0.01));
  for (const sx of [-1, 1]) { const x = sx * (oo + 0.06); gold.push(new THREE.CylinderGeometry(0.05, 0.05, gs - 0.2, 10).translate(x, 0.2 + (gs - 0.2) / 2, fz + 0.04), box(0.14, 0.12, 0.1, x, 0.26, fz + 0.04), new THREE.CylinderGeometry(0.09, 0.05, 0.14, 8).translate(x, gs - 0.05, fz + 0.04)); }
  band.push(bandPlane(gw - 0.2, 0.6, 0.6).translate(0, gh + 0.45, fz + 0.002));
  gold.push(box(gw - 0.1, 0.05, 0.03, 0, gh + 0.12, fz + 0.01), box(gw - 0.1, 0.05, 0.03, 0, gh + 0.78, fz + 0.01));
  for (const sx of [-1, 1]) band.push(bandPlane(1.6, 0.36, 0.5).rotateZ(Math.PI / 2).rotateY(sx * Math.PI / 2).translate(sx * (gw / 2 + 0.003), gh - 0.9, gz));   // kapı yan yüzlerinde dikey kuşak
  // taç: palmet dizisi, ortadaki büyük
  for (let i = 0; i < 7; i++) { const x = -gw / 2 + 0.15 + (i * (gw - 0.3)) / 6, big = i === 3; gold.push(palmette(big ? 0.34 : 0.22, big ? 0.62 : 0.36).translate(x, GT + 0.14, gz)); }
  gold.push(new THREE.SphereGeometry(0.05, 8, 6).translate(0, GT + 0.14 + 0.66, gz));
  return { white: merge(white), gold: merge(gold), dark: merge(dark), lattice: merge(lattice), band: merge(band) };
}

/* ---------------- mihrap ---------------- */
export function mihrabGeometry(): OttomanGeo & { green: THREE.BufferGeometry } {
  const white: THREE.BufferGeometry[] = [], gold: THREE.BufferGeometry[] = [], dark: THREE.BufferGeometry[] = [], green: THREE.BufferGeometry[] = [], lattice: THREE.BufferGeometry[] = [], band: THREE.BufferGeometry[] = [];
  const W = 3.8, H = 7.6, D = 0.7, nw = 1.9, nh = 4.6, z = D / 2;
  white.push(box(W, H, D, 0, H / 2, 0));
  white.push(box(W + 0.3, 0.35, D + 0.2, 0, 0.175, 0.05), box(W + 0.18, 0.08, D + 0.12, 0, 0.39, 0.03));   // kaide ve silme
  white.push(box(W + 0.24, 0.22, D + 0.16, 0, H + 0.11, 0.02));                                            // üst silme
  // yan bordürler: yeşil zeminli altın kuşak, altın kenar çizgileri
  for (const sx of [-1, 1]) {
    const x = sx * 1.62; band.push(bandPlane(4.75, 0.3, 0.55).rotateZ(Math.PI / 2).translate(x, 0.45 + 4.75 / 2, z + 0.006));
    for (const dx of [-0.17, 0.17]) gold.push(box(0.03, 4.8, 0.03, x + dx, 0.45 + 4.75 / 2, z + 0.012));
  }
  gold.push(box(3.6, 0.04, 0.03, 0, 5.22, z + 0.012));
  // köşelikler: kemer ile bordürler arası geçme deseni
  lattice.push(new THREE.ShapeGeometry(spandrelShape(2.9, 0.3 + nh + 0.25 - 1.4 * ((nw + 0.36) / 2), 5.2, (nw + 0.36) / 2), 10).translate(0, 0, z + 0.001));
  // niş: sivri kemer içinde koyu yüzey; üst kısmı mukarnaslı kavsara: sıra sıra küçük sivri kemerli altın hücreler ve sarkıtlar
  dark.push(archMark(nw, nh).translate(0, 0.35, z + 0.004));
  const sp = 0.35 + nh - (nw / 2) * 1.4, top = 0.35 + nh, ch = 0.34;
  for (let i = 0; ; i++) {
    const y = sp - 0.9 + i * ch * 0.92, u = Math.max(0, (y + ch - sp) / (top - sp)), wRow = nw * 0.94 * (1 - Math.pow(u, 1.6));   // kemerin o yükseklikteki genişliği (yaklaşık)
    if (wRow < 0.16 || i > 9) break;
    const n = Math.max(1, Math.round(wRow / 0.3)), cw = wRow / n;
    for (let k = 0; k < n; k++) {
      const x = -wRow / 2 + cw * (k + 0.5);
      gold.push(archMark(cw * 0.96, ch).translate(x, y, z + 0.008 + i * 0.002));
      dark.push(archMark(cw * 0.62, ch * 0.72).translate(x, y + 0.02, z + 0.01 + i * 0.002));
      gold.push(new THREE.ConeGeometry(0.035, 0.12, 4).rotateX(Math.PI).translate(x, y - 0.03, z + 0.03 + i * 0.002));
    }
  }
  // nişin alt kısmı: dikey yivler (ince altın çizgiler) ve yarı yükseklikte altın kuşak
  for (let k = -3; k <= 3; k++) gold.push(box(0.015, sp - 1.3, 0.01, k * 0.24, 0.35 + (sp - 1.3) / 2 + 0.1, z + 0.006));
  gold.push(box(nw * 0.9, 0.05, 0.02, 0, sp - 0.95, z + 0.007));
  // kemer çevresinde altın şerit (iki kat), iki yanda kaideli ve başlıklı sütunçeler
  gold.push(new THREE.ShapeGeometry(pointedShape(nw + 0.36, nh + 0.25), 8).translate(0, 0.3, z + 0.002));
  white.push(new THREE.ShapeGeometry(pointedShape(nw + 0.2, nh + 0.15), 8).translate(0, 0.32, z + 0.0025));
  gold.push(new THREE.ShapeGeometry(pointedShape(nw + 0.1, nh + 0.07), 8).translate(0, 0.34, z + 0.003));
  white.push(new THREE.ShapeGeometry(pointedShape(nw + 0.04, nh + 0.02), 8).translate(0, 0.345, z + 0.0035));
  for (const sx of [-1, 1]) {
    const x = sx * (nw / 2 + 0.32), h0 = 0.45, hc = nh - 1.1;
    gold.push(new THREE.CylinderGeometry(0.07, 0.07, hc, 12).translate(x, h0 + hc / 2, z + 0.06));
    gold.push(box(0.2, 0.16, 0.2, x, h0 + 0.08, z + 0.06), new THREE.CylinderGeometry(0.13, 0.07, 0.18, 10).translate(x, h0 + hc + 0.02, z + 0.06), box(0.22, 0.06, 0.22, x, h0 + hc + 0.14, z + 0.06));
    for (const f of [0.33, 0.66]) gold.push(new THREE.TorusGeometry(0.075, 0.015, 5, 14).rotateX(Math.PI / 2).translate(x, h0 + hc * f, z + 0.06));
  }
  // alınlık: altın çerçeve içinde yeşil zemin ve altın rozet (fotoğraflarda burada yaldızlı hat var; yazı uydurulmadı)
  green.push(new THREE.PlaneGeometry(W - 0.42, H - nh - 1.07).translate(0, (H - 0.25 + nh + 0.7) / 2, z + 0.015));
  { const cy = (H - 0.25 + nh + 0.7) / 2; gold.push(new THREE.TorusGeometry(0.62, 0.04, 6, 40).translate(0, cy, z + 0.03), new THREE.TorusGeometry(0.5, 0.015, 6, 40).translate(0, cy, z + 0.03), new THREE.CircleGeometry(0.22, 20).translate(0, cy, z + 0.03));
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; gold.push(archMark(0.14, 0.3).rotateZ(a - Math.PI / 2).translate(Math.cos(a) * 0.3, cy + Math.sin(a) * 0.3, z + 0.03)); }
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) gold.push(palmette(0.16, 0.3).rotateZ(sx * Math.PI / 2).translate(sx * (0.9 + k * 0.28), cy, z + 0.03)); }
  for (const [w, h, x, y] of [[W - 0.3, 0.08, 0, H - 0.25], [W - 0.3, 0.08, 0, nh + 0.7], [0.08, H - nh - 0.95, -(W - 0.3) / 2, (H - 0.25 + nh + 0.7) / 2], [0.08, H - nh - 0.95, (W - 0.3) / 2, (H - 0.25 + nh + 0.7) / 2]] as const) gold.push(box(w, h, 0.04, x, y, z + 0.02));
  // taç: üst kenarda palmet dizisi, ortadaki büyük
  for (let i = 0; i < 11; i++) { const x = -W / 2 + 0.2 + (i * (W - 0.4)) / 10, big = i === 5; gold.push(palmette(big ? 0.4 : 0.26, big ? 0.85 : 0.42).translate(x, H + 0.22, 0.05)); }
  return { white: merge(white), gold: merge(gold), dark: merge(dark), green: merge(green), lattice: merge(lattice), band: merge(band) };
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
