/**
 * Müze 1. bölüm vitrinlerindeki küçük eşyalar (temsilî): bastonlar, sofra ve yazı takımı, kişisel eşyalar, hediyeler.
 * Hepsi tornalanmış/boru geometrilerdir; vitrin başına iki çizim çağrısında birleşir (mat + metal), renk köşede durur.
 * Eksen: y = 0 vitrin kumaşının üstü, +z izleyici.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { V3 } from './layout';

export const PROP_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide });
export const PROP_METAL = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.55, side: THREE.DoubleSide });

export type PropKind = 'baston' | 'sofra' | 'esya' | 'hediye';
const v2 = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));

class Tray {
  mat: THREE.BufferGeometry[] = []; metal: THREE.BufferGeometry[] = [];
  add(g: THREE.BufferGeometry, c: string, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], metal = false) {
    const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv');
    q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1)));
    const col = new THREE.Color(c), n = q.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.toArray(a, i * 3);
    q.setAttribute('color', new THREE.BufferAttribute(a, 3)); (metal ? this.metal : this.mat).push(q); return this;
  }
  lathe(pts: [number, number][], c: string, p?: V3, r?: V3, metal = false, seg = 28) { return this.add(new THREE.LatheGeometry(v2(pts), seg), c, p, r, metal); }
  tube(pts: V3[], rad: number, c: string, metal = false, closed = false, seg = 36) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed), seg, rad, 8, closed), c, undefined, undefined, metal); }
  box(s: V3, c: string, p: V3, r?: V3, metal = false) { return this.add(new THREE.BoxGeometry(...s), c, p, r, metal); }
  ball(rad: number, c: string, p: V3, metal = false) { return this.add(new THREE.SphereGeometry(rad, 14, 10), c, p, undefined, metal); }
}
const GOLD = '#c79a3e', SILVER = '#cfd0d2', EBONY = '#1c1512', WALNUT = '#5a3520', IVORY = '#efe6d0', CHINA = '#f7f4ec';

function baston(t: Tray) {
  // iki askılı ahşap sehpa; her bastonun sapı farklı
  for (const [y, z] of [[0.3, -0.12], [0.82, -0.2]] as const) t.box([2.5, 0.035, 0.05], WALNUT, [0, y, z]);
  for (const x of [-1.22, 1.22]) { t.box([0.05, 0.98, 0.05], WALNUT, [x, 0.49, -0.2], [-0.04, 0, 0]); t.box([0.07, 0.03, 0.44], WALNUT, [x, 0.015, -0.04]); }
  const lean = (y: number) => 0.02 - 0.17 * y;   // alt uç önde, üst uç sehpaya yaslı
  const wood = ['#6b3d1f', EBONY, '#8a5a2c', '#3b2114', '#a87a43'];
  [-0.9, -0.45, 0, 0.45, 0.9].forEach((x, i) => {
    const z = (y: number) => lean(y) + 0.02, c = wood[i];
    const stick: V3[] = [[x, 0.05, z(0.05)], [x, 0.35, z(0.35)], [x, 0.65, z(0.65)], [x, 0.9, z(0.9)]];
    if (i % 2 === 0) { const R = 0.062; for (let a = 1; a <= 8; a++) { const k = (a / 8) * Math.PI * 1.08; stick.push([x + R - R * Math.cos(k), 0.93 + R * Math.sin(k), z(0.93)]); } }   // çengel sap
    t.tube(stick, 0.0125, c, false, false, 60);
    t.lathe([[0.001, 0], [0.012, 0.002], [0.014, 0.05], [0.013, 0.055]], SILVER, [x, 0.0, z(0)], [-0.17, 0, 0], true, 14);
    t.lathe([[0.0145, 0], [0.016, 0.008], [0.016, 0.03], [0.0145, 0.038]], i === 3 ? GOLD : SILVER, [x, 0.84, z(0.84)], [-0.17, 0, 0], true, 14);
    if (i === 1) t.lathe([[0.012, 0], [0.018, 0.012], [0.032, 0.035], [0.034, 0.055], [0.024, 0.078], [0.001, 0.086]], SILVER, [x, 0.9, z(0.9)], [-0.17, 0, 0], true);   // topuz
    if (i === 3) t.tube([[x - 0.05, 0.915, z(0.9)], [x - 0.01, 0.93, z(0.9)], [x + 0.045, 0.926, z(0.9)], [x + 0.085, 0.9, z(0.9)]], 0.017, IVORY);   // fildişi sap
  });
}
function sofra(t: Tray) {
  const plate = (r: number): [number, number][] => [[0.001, 0.006], [r * 0.6, 0.006], [r * 0.68, 0.012], [r, 0.024], [r, 0.028], [r * 0.67, 0.017], [r * 0.58, 0.011], [0.001, 0.011]];
  for (const x of [-0.95, -0.2]) {
    t.lathe(plate(0.17), CHINA, [x, 0, 0.12], undefined, false, 40).lathe(plate(0.12), CHINA, [x, 0.014, 0.12], undefined, false, 36);
    for (const [r, y] of [[0.166, 0.028], [0.116, 0.0415]]) t.add(new THREE.TorusGeometry(r, 0.0022, 6, 48), GOLD, [x, y, 0.12], [Math.PI / 2, 0, 0], true);
    // çatal, bıçak, kaşık
    const fx = x - 0.235, kx = x + 0.23, sx = x + 0.29;
    t.tube([[fx, 0.008, 0.24], [fx, 0.012, 0.14], [fx, 0.008, 0.07]], 0.0052, SILVER, true, false, 12).box([0.03, 0.004, 0.03], SILVER, [fx, 0.009, 0.052], undefined, true);
    for (const k of [-1.5, -0.5, 0.5, 1.5]) t.box([0.0042, 0.004, 0.055], SILVER, [fx + k * 0.0086, 0.01, 0.012], [0.08, 0, 0], true);
    t.tube([[kx, 0.008, 0.24], [kx, 0.009, 0.13]], 0.0062, SILVER, true, false, 6).box([0.017, 0.003, 0.14], SILVER, [kx, 0.009, 0.06], undefined, true);
    t.tube([[sx, 0.008, 0.24], [sx, 0.012, 0.12], [sx, 0.008, 0.06]], 0.0052, SILVER, true, false, 12).add(new THREE.SphereGeometry(0.02, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.45, 1.5), SILVER, [sx, 0.014, 0.035], undefined, true);
    // ayaklı kadeh
    t.lathe([[0.001, 0.002], [0.036, 0.003], [0.034, 0.007], [0.006, 0.014], [0.005, 0.085], [0.02, 0.1], [0.037, 0.13], [0.036, 0.185], [0.034, 0.185], [0.035, 0.13], [0.001, 0.104]], '#dfe9ec', [x + 0.2, 0, -0.14]);
  }
  // kahve takımı
  t.lathe([[0.001, 0], [0.06, 0.002], [0.072, 0.03], [0.078, 0.075], [0.06, 0.12], [0.04, 0.155], [0.044, 0.18], [0.046, 0.184], [0.03, 0.2], [0.008, 0.21], [0.012, 0.222], [0.001, 0.232]], SILVER, [0.3, 0, -0.14], undefined, true);
  t.tube([[0.37, 0.05, -0.14], [0.42, 0.075, -0.14], [0.44, 0.13, -0.14], [0.47, 0.165, -0.14]], 0.011, SILVER, true).tube([[0.235, 0.15, -0.14], [0.18, 0.15, -0.14], [0.17, 0.09, -0.14], [0.225, 0.055, -0.14]], 0.007, WALNUT);
  for (const x of [0.42, 0.6]) {
    t.lathe([[0.001, 0.003], [0.03, 0.004], [0.055, 0.014], [0.055, 0.017], [0.001, 0.008]], CHINA, [x, 0, 0.12]).lathe([[0.001, 0.008], [0.018, 0.009], [0.03, 0.03], [0.033, 0.055], [0.031, 0.055], [0.027, 0.03], [0.001, 0.014]], CHINA, [x, 0, 0.12]);
    t.add(new THREE.CircleGeometry(0.03, 20), '#2a160c', [x, 0.047, 0.12], [-Math.PI / 2, 0, 0]).add(new THREE.TorusGeometry(0.014, 0.0032, 6, 16), CHINA, [x + 0.042, 0.034, 0.12]);
  }
  // yazı takımı: mermer altlık, iki hokka, kalem
  t.box([0.4, 0.025, 0.2], '#2f3b34', [1.02, 0.0125, 0.06]).box([0.38, 0.006, 0.02], GOLD, [1.02, 0.028, 0.13], undefined, true);
  for (const x of [0.92, 1.12]) t.lathe([[0.001, 0], [0.036, 0], [0.038, 0.035], [0.024, 0.045], [0.024, 0.05]], '#3a4f63', [x, 0.025, 0.02]).lathe([[0.027, 0], [0.027, 0.008], [0.016, 0.022], [0.005, 0.026], [0.006, 0.036], [0.001, 0.04]], GOLD, [x, 0.073, 0.02], undefined, true);
  t.tube([[0.9, 0.04, 0.125], [1.1, 0.04, 0.118]], 0.0055, EBONY, false, false, 6).tube([[1.1, 0.04, 0.118], [1.135, 0.038, 0.117]], 0.003, GOLD, true, false, 4);
}
function esya(t: Tray) {
  const stand = (x: number, w: number) => t.box([w, 0.02, 0.3], WALNUT, [x, 0.07, 0.02], [0.42, 0, 0]);
  // köstekli saat
  stand(-0.95, 0.42);
  const tilt: V3 = [Math.PI / 2 + 0.42 - Math.PI, 0, 0];
  t.lathe([[0.001, -0.012], [0.06, -0.012], [0.072, 0], [0.06, 0.012], [0.056, 0.012], [0.001, 0.01]], GOLD, [-0.95, 0.1, 0.03], [0.42, 0, 0], true, 36);
  t.add(new THREE.CircleGeometry(0.056, 32), IVORY, [-0.95, 0.114, 0.037], tilt);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, g = new THREE.BoxGeometry(0.003, i % 3 ? 0.007 : 0.012, 0.001).translate(0, 0.046, 0).rotateZ(a); t.add(g, EBONY, [-0.95, 0.1155, 0.0377], tilt); }
  for (const [l, a] of [[0.028, 1.1], [0.04, -0.75]]) t.add(new THREE.BoxGeometry(0.003, l, 0.001).translate(0, l / 2, 0).rotateZ(a), EBONY, [-0.95, 0.1165, 0.038], tilt);
  t.add(new THREE.TorusGeometry(0.013, 0.003, 6, 18), GOLD, [-0.95, 0.135, -0.048], tilt, true);
  t.tube([[-0.95, 0.14, -0.06], [-0.88, 0.12, -0.05], [-0.8, 0.08, 0.05], [-0.72, 0.012, 0.18], [-0.6, 0.008, 0.2], [-0.56, 0.008, 0.12]], 0.0035, GOLD, true, false, 50);
  // dürbün
  for (const s of [-1, 1]) {
    t.lathe([[0.001, 0], [0.026, 0], [0.028, 0.012], [0.022, 0.02], [0.024, 0.075], [0.036, 0.1], [0.04, 0.17], [0.037, 0.17], [0.036, 0.16], [0.001, 0.158]], EBONY, [-0.3 + s * 0.046, 0.045, -0.06], [Math.PI / 2, 0, 0]);
    t.add(new THREE.TorusGeometry(0.038, 0.004, 6, 28), GOLD, [-0.3 + s * 0.046, 0.045, 0.11], undefined, true).add(new THREE.CircleGeometry(0.034, 24), '#3d5a78', [-0.3 + s * 0.046, 0.045, 0.1005], undefined, true);
  }
  t.lathe([[0.009, 0], [0.009, 0.1]], GOLD, [-0.3, 0.05, -0.03], [Math.PI / 2, 0, 0], true, 14).box([0.1, 0.012, 0.018], EBONY, [-0.3, 0.05, 0.04]).box([0.08, 0.012, 0.018], EBONY, [-0.3, 0.05, -0.03]);
  // dolma kalem ve defter
  t.box([0.24, 0.022, 0.32], '#4a1518', [0.22, 0.011, 0.02], [0, 0.18, 0]).box([0.225, 0.016, 0.31], IVORY, [0.226, 0.012, 0.021], [0, 0.18, 0]).box([0.03, 0.024, 0.322], GOLD, [0.118, 0.011, 0.0], [0, 0.18, 0], true);
  t.lathe([[0.001, 0], [0.0075, 0.004], [0.0085, 0.09], [0.0085, 0.15], [0.006, 0.162], [0.001, 0.164]], EBONY, [0.16, 0.032, 0.1], [0, 0.35, -Math.PI / 2], false, 14).lathe([[0.0092, 0], [0.0092, 0.006]], GOLD, [0.244, 0.032, 0.07], [0, 0.35, -Math.PI / 2], true, 14);
  // sigara tabakası (açık) ve ağızlık
  t.box([0.17, 0.012, 0.11], SILVER, [0.62, 0.008, 0.08], undefined, true).box([0.17, 0.11, 0.008], SILVER, [0.62, 0.065, 0.02], [-0.25, 0, 0], true).box([0.15, 0.004, 0.09], GOLD, [0.62, 0.0155, 0.08], undefined, true);
  for (let i = 0; i < 7; i++) t.add(new THREE.CylinderGeometry(0.0055, 0.0055, 0.08, 8), IVORY, [0.56 + i * 0.02, 0.022, 0.08], [Math.PI / 2, 0, 0]);
  t.tube([[0.56, 0.01, 0.19], [0.66, 0.012, 0.185], [0.7, 0.012, 0.183]], 0.006, '#c98a2e', false, false, 8);
  // gözlük
  for (const s of [-1, 1]) { t.add(new THREE.TorusGeometry(0.032, 0.0025, 6, 30), GOLD, [1.02 + s * 0.043, 0.036, 0.1], [-0.12, 0, 0], true); t.tube([[1.02 + s * 0.076, 0.045, 0.1], [1.02 + s * 0.078, 0.04, 0.0], [1.02 + s * 0.076, 0.012, -0.05]], 0.0022, GOLD, true, false, 12); }
  t.tube([[1.01, 0.042, 0.1], [1.02, 0.048, 0.102], [1.03, 0.042, 0.1]], 0.0022, GOLD, true, false, 8);
}
function hediye(t: Tray) {
  // çerçeveli gümüş levha (sehpada)
  t.box([0.62, 0.46, 0.025], WALNUT, [-0.85, 0.27, -0.1], [-0.2, 0, 0]).box([0.54, 0.38, 0.012], '#d8d3c4', [-0.85, 0.273, -0.084], [-0.2, 0, 0], true);
  for (const [w, h, x, y] of [[0.56, 0.012, 0, 0.19], [0.56, 0.012, 0, -0.19], [0.012, 0.38, 0.274, 0], [0.012, 0.38, -0.274, 0]]) t.add(new THREE.BoxGeometry(w, h, 0.014).translate(x, y, 0.02), GOLD, [-0.85, 0.271, -0.094], [-0.2, 0, 0], true);
  for (let i = 0; i < 6; i++) t.add(new THREE.BoxGeometry(i === 0 ? 0.24 : 0.4 - (i % 3) * 0.05, i === 0 ? 0.03 : 0.012, 0.004).translate(0, 0.13 - i * 0.05, 0.012), '#5d5644', [-0.85, 0.273, -0.082], [-0.2, 0, 0]);
  t.box([0.03, 0.4, 0.025], WALNUT, [-0.85, 0.2, -0.24], [0.28, 0, 0]);
  // çini vazo
  const vase: [number, number][] = [[0.001, 0], [0.07, 0], [0.066, 0.015], [0.1, 0.09], [0.128, 0.18], [0.118, 0.27], [0.07, 0.35], [0.045, 0.41], [0.05, 0.46], [0.076, 0.49], [0.072, 0.49], [0.044, 0.455], [0.038, 0.41]];
  t.lathe(vase, '#f2efe4', [-0.15, 0, -0.05], undefined, false, 40);
  for (const [r, y, c] of [[0.0735, 0.03, '#1d4f8a'], [0.119, 0.13, '#1d4f8a'], [0.0975, 0.31, '#1f7a78'], [0.049, 0.42, '#1d4f8a'], [0.075, 0.488, '#1d4f8a']] as const) t.add(new THREE.TorusGeometry(r, 0.005, 6, 40), c, [-0.15, y, -0.05], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; for (const [dy, c, s] of [[0, '#b3322b', 0.017], [0.035, '#1d4f8a', 0.012], [-0.03, '#1f7a78', 0.012]] as const) t.add(new THREE.SphereGeometry(s, 10, 6).scale(1, 1.4, 0.2), c, [-0.15 + Math.sin(a) * 0.1265, 0.2 + dy, -0.05 + Math.cos(a) * 0.1265], [0, a, 0]); }
  // kakmalı kutu
  t.box([0.34, 0.12, 0.22], '#4b2a18', [0.4, 0.07, 0.02]).box([0.36, 0.03, 0.24], '#5c3520', [0.4, 0.145, 0.02]).box([0.36, 0.014, 0.24], '#2b170d', [0.4, 0.007, 0.02]);
  for (let i = 0; i < 7; i++) t.add(new THREE.OctahedronGeometry(0.017).scale(1, 1, 0.18), i % 2 ? IVORY : GOLD, [0.28 + i * 0.04, 0.075, 0.131]);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) t.add(new THREE.OctahedronGeometry(0.022).scale(1, 0.15, 1), (i + j) % 2 ? IVORY : GOLD, [0.28 + i * 0.06, 0.161, -0.04 + j * 0.06]);
  t.box([0.03, 0.04, 0.008], GOLD, [0.4, 0.13, 0.142], undefined, true);
  // kabzası işli kılıç (iki ayaklı altlıkta)
  for (const x of [0.78, 1.3]) t.box([0.03, 0.11, 0.1], WALNUT, [x, 0.055, 0.12]);
  const S: V3[] = [[0.76, 0.125, 0.12], [0.95, 0.132, 0.12], [1.15, 0.128, 0.12], [1.36, 0.108, 0.12]];
  t.tube(S, 0.015, EBONY).tube([[1.3, 0.116, 0.12], [1.38, 0.105, 0.12]], 0.018, GOLD, true, false, 6).tube([[0.76, 0.125, 0.12], [0.8, 0.127, 0.12]], 0.018, GOLD, true, false, 6);
  t.tube([[0.75, 0.125, 0.12], [0.68, 0.13, 0.12], [0.63, 0.145, 0.12]], 0.013, IVORY, false, false, 12).tube([[0.755, 0.165, 0.12], [0.755, 0.085, 0.12]], 0.007, GOLD, true, false, 6).ball(0.018, GOLD, [0.625, 0.15, 0.12], true);
}
const BUILD: Record<PropKind, (t: Tray) => void> = { baston, sofra, esya, hediye };
const cache = new Map<PropKind, { mat: THREE.BufferGeometry; metal: THREE.BufferGeometry }>();
export function showcaseGeo(kind: PropKind) {
  let g = cache.get(kind);
  if (!g) { const t = new Tray(); BUILD[kind](t); g = { mat: mergeGeometries(t.mat)!, metal: mergeGeometries(t.metal)! }; cache.set(kind, g); }
  return g;
}
