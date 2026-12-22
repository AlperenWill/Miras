/** Kyzikos modelleri: gerçek arazi, tapınak höyüğü ve galeriler, mermer parçalar, amfiteatr vadisi, zaman merceği (docs/KYZIKOS.md) */
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { Buf, archFrame, face, noise, type Frame, type P3 } from '../shared/archgeo';
import { leafMat, makeTree, type TreeSpec } from '../shared/trees';
import { useGrassCards } from '../shared/scenery';
import { AMFI, BLOCKS, CAPITAL, CREST, CROWN, DRUM, GAL, KILN, LINK, LION, ORTA, PATCH, PIERS, POD, RC, SEA, SPOIL, SPRING, STEP, TREES, UZAK, VENTS, WEST, ell, inR, lensY, mound, n2, reconColumns, rng, roadZ, sample, sm, spoilY, stream, terrainY, yerOf, type Grid, type Pier, type Rect, type Yer } from './site';

const { sin, cos, PI, abs, min, max, hypot, sqrt, exp } = Math;
export const SUN_DIR = new THREE.Vector3(0.42, 0.72, 0.56).normalize();
export const lens = { v: 0 };
const U_LENS = { value: 0 };

/* ===================== malzemeler ===================== */
const NOISE = `float ph(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float pn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const WORLD = `#include <project_vertex>
vec4 wq = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wq = instanceMatrix * wq;
#endif
vW = (modelMatrix * wq).xyz;`;
/** Dünya konumundan üç yönlü doku: eğri ve kırık yüzeylerde doku çekilmez; büyük lekeler tekrarı gizler */
function tri(o: THREE.MeshStandardMaterialParameters, map: THREE.Texture, size: number, stain = 0.35, soft = 0) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  m.onBeforeCompile = (sh) => { sh.uniforms.tT = { value: map };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', WORLD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform sampler2D tT;\n${NOISE}`).replace('#include <map_fragment>', `
vec3 fn = abs(normalize(cross(dFdx(vW), dFdy(vW)))); fn = pow(fn, vec3(4.)); fn /= fn.x+fn.y+fn.z; vec3 q = vW/${size.toFixed(2)};
diffuseColor.rgb *= mix(texture2D(tT, q.zy).rgb*fn.x + texture2D(tT, q.xz).rgb*fn.y + texture2D(tT, q.xy).rgb*fn.z, vec3(.86,.85,.82), ${soft.toFixed(2)});
diffuseColor.rgb *= ${(1.05 - stain * 0.5).toFixed(3)} + ${stain.toFixed(3)}*(pn(vW*.7)*.6 + pn(vW*2.3)*.4);`); };
  m.customProgramCacheKey = () => 'tri' + size + '_' + stain + '_' + soft; return m;
}
function patina(m: THREE.MeshStandardMaterial, k = 0.4) {
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', WORLD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${NOISE}`).replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb *= ${(1.05 - k * 0.5).toFixed(3)} + ${k.toFixed(3)}*(pn(vW*vec3(.5,.8,.5))*.6+pn(vW*1.9)*.4);`); };
  m.customProgramCacheKey = () => 'pat' + k; return m;
}
const K = '/kyzikos/', D = '/diyarbakir/';
const FILES = { mermer: K, 'mermer-n': K, moloz: K, 'moloz-n': K, yonu: K, 'yonu-n': K, silme: K, 'silme-n': K, dere: K, 'uydu-genis': K, 'uydu-yakin': K, cim: D, toprak: D, asfalt: D } as Record<string, string>;
export function useMats() {
  const names = Object.keys(FILES), T = useLoader(THREE.TextureLoader, names.map((n) => `${FILES[n]}${n}.webp`));
  return useMemo(() => {
    const t = Object.fromEntries(names.map((n, i) => { const x = T[i], u = n.startsWith('uydu'); x.wrapS = x.wrapT = u ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; x.anisotropy = 8; if (!n.endsWith('-n')) x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; return [n, x]; })) as Record<string, THREE.Texture>;
    const S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...o }), nn = (k: number) => new THREE.Vector2(k, k);
    /** Zemin: çim + toprak + dere çakılı, kenarda uydu görüntüsüne geçer; mercekte aL yüksekliğine iner */
    const zemin = S({ roughness: 1 }); zemin.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uL: U_LENS, tC: { value: t.cim }, tP: { value: t.toprak }, tD: { value: t.dere }, tU: { value: t['uydu-yakin'] } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aL; attribute vec3 aM; uniform float uL; varying vec3 vW; varying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y = mix(transformed.y, aL, uL); vM = aM;').replace('#include <project_vertex>', WORLD);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vM; uniform sampler2D tC, tP, tD, tU;\n${NOISE}`).replace('#include <map_fragment>', `
vec2 g = vW.xz; float b1 = pn(vec3(g*.045,1.)), b2 = pn(vec3(g*.35,5.));
vec3 c = mix(texture2D(tC, g/3.1).rgb, texture2D(tC, g.yx/7.7).rgb, .45); float dry = b1*.55+b2*.45; c = mix(c*vec3(1.05,.92,.78), dot(c,vec3(.3,.6,.1))*vec3(1.75,1.5,.92), .25+.6*smoothstep(.3,.7,dry));
vec3 p = mix(texture2D(tP, g/3.7).rgb, texture2D(tP, g.yx/9.1).rgb, .4)*vec3(1.08,1.0,.88);
c = mix(c, p, smoothstep(.35,.75, vM.x + (b2-.5)*.55)); c = mix(c, texture2D(tD, g/2.6).rgb, smoothstep(.3,.7, vM.y + (b2-.5)*.4));
vec3 u = texture2D(tU, vec2((g.x-600.)/2400.+.5, .5-(g.y+600.)/2400.)).rgb*1.1; diffuseColor.rgb = mix(c, u*(.85+.3*b2), vM.z);`); };
    const uydu = (map: THREE.Texture, key: string) => { const m = S({ map, roughness: 1, color: '#ffffff' }); patina(m, 0.22); m.customProgramCacheKey = () => 'uydu' + key; return m; };
    const cloth = { map: t.mermer, normalMap: t['mermer-n'] };
    return { t, zemin, uzak: uydu(t['uydu-genis'], 'g'), orta: uydu(t['uydu-yakin'], 'y'),
      moloz: patina(S({ map: t.moloz, normalMap: t['moloz-n'], normalScale: nn(1.1), color: '#fbf4ea' }), 0.5), yonu: patina(S({ map: t.yonu, normalMap: t['yonu-n'], normalScale: nn(1), color: '#f4ede4' }), 0.4),
      mermer: tri({ color: '#fbf8f1', roughness: 0.72 }, t.mermer, 2.2), mermerCift: tri({ color: '#fbf8f1', roughness: 0.72, side: THREE.DoubleSide }, t.mermer, 2.2), doseme: S({ ...cloth, normalScale: nn(0.5), color: '#d6d0c4', roughness: 0.8, vertexColors: true }),
      silme: S({ map: t.silme, normalMap: t['silme-n'], normalScale: nn(1.1), color: '#f3efe7', roughness: 0.75 }), tas: tri({ color: '#cdbfab' }, t.mermer, 1.3, 0.5), ayak: tri({ color: '#efe4d4', vertexColors: true }, t.moloz, 2.7, 0.6), kule: tri({ color: '#fff6ea' }, t.yonu, 3.2, 0.5), yigin: tri({ color: '#d9cdb9' }, t.dere, 2.2, 0.4),
      ic: new THREE.MeshBasicMaterial({ map: t.moloz, vertexColors: true }), icYer: new THREE.MeshBasicMaterial({ map: t.toprak, vertexColors: true }), asfalt: S({ map: t.asfalt, color: '#b9b6b0' }), kara: new THREE.MeshBasicMaterial({ color: '#0d0b09' }), ahsap: S({ color: '#6d5a44' }), isik: new THREE.MeshBasicMaterial({ color: '#fff3d8' }),
      su: S({ color: '#5a7f8e', roughness: 0.12, metalness: 0.1 }), dereSu: S({ color: '#55685a', roughness: 0.08, transparent: true, opacity: 0.72 }) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [T]);
}
export type Mats = ReturnType<typeof useMats>;

/* ===================== geometri yardımcıları ===================== */
/** Eğri yüzey yamalarını (pürüzsüz normalli) tek ağda toplar */
class Skin { p: number[] = []; i: number[] = [];
  patch(f: (u: number, v: number) => P3, nu: number, nv: number) { const o = this.p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) this.p.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1; this.i.push(a, b, c + 1, a, c + 1, c); } return this; }
  add(g: THREE.BufferGeometry) { const o = this.p.length / 3; this.p.push(...(g.attributes.position.array as Float32Array)); for (const k of g.index!.array) this.i.push(o + k); return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setIndex(this.i); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((this.p.length / 3) * 2), 2)); return g; } }
/** Kırık kenarlı taş blok (1×1×1) */
function chipped(seed: number, k = 0.09) { const g = new THREE.BoxGeometry(1, 1, 1, 6, 5, 6).toNonIndexed(), p = g.attributes.position, s = seed * 7.3; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const c = max(0, abs(x) + abs(y) + abs(z) - 1.02), n = n2(x * 2.1 + s, z * 2.1 + y * 1.7), m = n2(y * 2.6 + s, x * 1.9 - z * 2.2); const f = 1 - c * (0.35 + 0.35 * n); x = x * f + n * k * 0.6; y = y * f + m * k * 0.7; z = z * f + n2(x * 3 + s, y * 3) * k * 0.6; p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; }
function pebble(seed: number) { const g = new THREE.IcosahedronGeometry(0.5, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 0.82 + 0.34 * n2(x * 2.4 + seed * 5, y * 2.4 + z * 2.9); p.setXYZ(i, x * f, y * f * 0.8, z * f); } g.computeVertexNormals(); return g; }
/** Yivli sütun gövdesi: r1 alt, r2 üst yarıçap, 24 yiv */
function fluted(r1: number, r2: number, h: number, per = 4, caps = true) { const s = new Skin(), R = (a: number, r: number) => r * (1 - 0.055 * abs(sin(a * 12)) ** 0.7); s.patch((u, v) => { const a = -u * 2 * PI, r = R(a, r1 + (r2 - r1) * v); return [sin(a) * r, h * v, cos(a) * r]; }, 24 * per, 3); if (caps) for (const [y, r, d] of [[0, r1, 1], [h, r2, -1]]) s.patch((u, v) => { const a = d * u * 2 * PI, q = R(a, r) * v; return [sin(a) * q, y, cos(a) * q]; }, 48, 1); return s.geo(); }
function Inst({ geo, mat, list, noCast, colors }: { geo: THREE.BufferGeometry; mat: THREE.Material; list: { p: P3; s: P3; r: P3 }[]; noCast?: boolean; colors?: (i: number) => THREE.Color }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const m = ref.current, o = new THREE.Object3D(); if (!m) return; list.forEach((l, i) => { o.position.set(...l.p); o.rotation.set(...l.r); o.scale.set(...l.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (colors) m.setColorAt(i, colors(i)); }); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); }, [list, colors, geo]);
  return list.length ? <instancedMesh ref={ref} args={[geo, mat, list.length]} userData={{ noCast }} /> : null;
}

/* ===================== arazi ===================== */
const seq = (a: number, b: number, d: number) => Array.from({ length: Math.round((b - a) / d) }, (_, i) => a + i * d);
function gridMesh(xs: number[], zs: number[], y: (x: number, z: number) => number, skip: (x: number, z: number) => boolean, uv: (x: number, z: number) => [number, number]) {
  const p: number[] = [], t: number[] = [], ix: number[] = [], n = xs.length; for (const z of zs) for (const x of xs) { p.push(x, y(x, z), z); t.push(...uv(x, z)); }
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) { if (skip((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2)) continue; const a = j * n + i, c = a + n; ix.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const axis = (g: Grid, o: number) => Array.from({ length: g.k }, (_, i) => o + i * g.d), OR: Rect = { x0: ORTA.x0, x1: ORTA.x0 + (ORTA.k - 1) * ORTA.d, z0: ORTA.z0, z1: ORTA.z0 + (ORTA.k - 1) * ORTA.d };
const uvs = (L: number) => (x: number, z: number): [number, number] => [(x - 600) / L + 0.5, 0.5 - (z + 600) / L];
function nearGeo(yer: Yer) {
  const r = PATCH[yer], T = yer === 'tapinak', xs = T ? [...seq(r.x0, -90, 5), ...seq(-90, 105, 1), ...seq(105, r.x1, 5), r.x1] : [...seq(r.x0, r.x1, 2.5), r.x1], zs = T ? [...seq(r.z0, -90, 5), ...seq(-90, 70, 1), ...seq(70, r.z1, 5), r.z1] : [...seq(r.z0, r.z1, 2.5), r.z1];
  const g = gridMesh(xs, zs, terrainY, T ? (x, z) => (x > 57 && x < 58 && z > -77 && z < 0) || (abs(x - KILN.c[0]) < 2 && abs(z - KILN.c[1]) < 2) : () => false, () => [0, 0]), L: number[] = [], M: number[] = [];
  for (const z of zs) for (const x of xs) { const y = terrainY(x, z), e = 1 - sm(4, 30, min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z));
    if (T) { const m = mound(x, z); L.push(m > 0 ? y - m - 0.04 : y); const on = sm(-1, 1, z) * sm(26, 20, z) * sm(-52, -42, x) * sm(66, 58, x), dogu = sm(57, 59, x) * sm(69, 62, x) * sm(-66, -58, z) * sm(12, 2, z), yol = sm(8, 4.5, abs(z - roadZ(x))), dik = m > 0.2 && z > -7 ? 0.55 : 0, iz = 0.75 * exp(-(((hypot(x - 76, z - 24) - 4) / 9) ** 2)); M.push(max(on * 0.62, dogu * 0.8, yol, dik, iz), 0, e); }
    else { const q = ell(x, z), dz = z - AMFI.c[1], d = abs(x - AMFI.c[0] - stream(dz)[0]); L.push(q < 1 ? min(y, lensY(x, z) - (abs(x - AMFI.c[0]) > 5 ? 1.4 : 0)) : y); M.push(0.42 * sm(0.5, 0.75, q) * (1 - sm(1.3, 1.6, q)), sm(3.6, 1.2, d), e); } }
  g.setAttribute('aL', new THREE.Float32BufferAttribute(L, 1)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); return g;
}
const HOUSES = (() => { const r = rng(5), out: [number, number, number, number, number, number][] = []; for (const [cx, cz, R, n] of [[-285, -350, 120, 44], [600, -1480, 120, 70], [-430, 40, 110, 26], [330, 40, 70, 9]]) for (let i = 0; i < n; i++) { const a = r() * 6.3, d = sqrt(r()) * R, x = cx + cos(a) * d, z = cz + sin(a) * d; if (inR(PATCH.tapinak, x, z, -12) || out.some((o) => hypot(o[0] - x, o[1] - z) < 13)) continue; out.push([x, z, 7 + r() * 5, 7 + r() * 3, 3 + r() * 3.4, r() * 3]); } return out; })();
export function Terrain({ m }: { m: Mats }) {
  const g = useMemo(() => { const far = gridMesh(axis(UZAK, UZAK.x0), axis(UZAK, UZAK.z0), (x, z) => sample(UZAK, x, z), (x, z) => inR(OR, x, z), uvs(14000)), mid = gridMesh(axis(ORTA, ORTA.x0), axis(ORTA, ORTA.z0), (x, z) => sample(ORTA, x, z), (x, z) => inR(PATCH.tapinak, x, z) || inR(PATCH.amfi, x, z), uvs(2400));
    // orta ızgaranın çevresinde aşağı inen etek: iki çözünürlük arasındaki aralığı kapatır
    const b = new Buf(), uv = uvs(2400), S = (ax: number, az: number, bx: number, bz: number, n: P3) => { const k = ORTA.k - 1; for (let i = 0; i < k; i++) { const p = (t: number): [number, number] => [ax + (bx - ax) * t, az + (bz - az) * t], [x0, z0] = p(i / k), [x1, z1] = p((i + 1) / k), y0 = sample(ORTA, x0, z0), y1 = sample(ORTA, x1, z1), u0 = uv(x0, z0), u1 = uv(x1, z1); b.quad([x0, y0, z0], [x1, y1, z1], [x1, y1 - 25, z1], [x0, y0 - 25, z0], n, [...u0, ...u1, ...u1, ...u0]); } }; S(OR.x0, OR.z0, OR.x1, OR.z0, [0, 0, -1]); S(OR.x0, OR.z1, OR.x1, OR.z1, [0, 0, 1]); S(OR.x0, OR.z0, OR.x0, OR.z1, [-1, 0, 0]); S(OR.x1, OR.z0, OR.x1, OR.z1, [1, 0, 0]);
    const road = new Buf(); for (let x = -200; x < 200; x += 5) { const q = (a: number, d: number): P3 => [a, max(terrainY(a, roadZ(a) + d), terrainY(a, roadZ(a))) + 0.07, roadZ(a) + d]; road.quad(q(x, -3.6), q(x + 5, -3.6), q(x + 5, 3.6), q(x, 3.6), [0, 1, 0], [x / 5, 0, x / 5 + 1, 0, x / 5 + 1, 1.4, x / 5, 1.4]); }
    const ev = new Buf(true), dam = new Buf(true), r = rng(3); for (const [x, z, w, d, h, a] of HOUSES) { const y = sample(ORTA, x, z) - 0.5, ux = cos(a), uz = sin(a), v = 0.78 + r() * 0.2; ev.tint = [v, v * 0.97, v * 0.9]; ev.box(x, z, y, h + 0.5, w / 2, d / 2, ux, uz); dam.tint = [0.62 + r() * 0.12, 0.3 + r() * 0.06, 0.2]; const P = (s: number, t: number, q: number): P3 => [x + ux * s - uz * t, y + h + 0.45 + q, z + uz * s + ux * t], H = 1.5, W = w / 2 + 0.4, E = d / 2 + 0.4; dam.quad(P(-W, -E, 0), P(W, -E, 0), P(W, 0, H), P(-W, 0, H), [uz, 1, -ux], [0, 0, 1, 0, 1, 1, 0, 1]); dam.quad(P(-W, E, 0), P(W, E, 0), P(W, 0, H), P(-W, 0, H), [-uz, 1, ux], [0, 0, 1, 0, 1, 1, 0, 1]); for (const s of [-W + 0.4, W - 0.4]) dam.v3(P(s, -E, 0), P(s, E, 0), P(s, 0, H), [ux * s, 0, uz * s]); }
    return { far, mid, skirt: b.geo(), near: { tapinak: nearGeo('tapinak'), amfi: nearGeo('amfi') }, road: road.geo(), ev: ev.geo(), dam: dam.geo() }; }, []);
  const boya = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), []);
  const wind = useMemo(() => { const r = rng(12), all = Array.from({ length: 500 }, () => { const x = -5000 + r() * 10500, z = 2300 + r() * 3900; return { x, z, y: sample(UZAK, x, z) }; }).sort((a, b) => b.y - a.y), out: typeof all = []; for (const a of all) if (out.length < 9 && out.every((o) => hypot(o.x - a.x, o.z - a.z) > 420)) out.push(a); return out; }, []);
  const tur = useMemo(() => { const b = new Buf(); b.lathe(0, 0, [[2.2, 0], [1.2, 80]], 8); b.box(0, 0, 79, 3, 1.5, 3); for (let k = 0; k < 3; k++) { const a = (k * 2 * PI) / 3 + 0.4, P = (l: number, w: number): P3 => [sin(a) * l + cos(a) * w, 80.5 + cos(a) * l - sin(a) * w, 3.4]; b.quad(P(1, -1.3), P(1, 1.3), P(42, 0.3), P(42, -0.3), [0, 0, 1], [0, 0, 1, 0, 1, 1, 0, 1]); } return b.geo(); }, []);
  const beyaz = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f1f3f4', side: THREE.DoubleSide }), []);
  return <group userData={{ noCast: true }}>
    <mesh geometry={g.far} material={m.uzak} /><mesh geometry={g.mid} material={m.orta} /><mesh geometry={g.skirt} material={m.orta} /><mesh geometry={g.near.tapinak} material={m.zemin} /><mesh geometry={g.near.amfi} material={m.zemin} />
    <mesh position={[600, SEA, -600]} rotation-x={-PI / 2} material={m.su}><planeGeometry args={[60000, 60000]} /></mesh><mesh geometry={g.road} material={m.asfalt} /><mesh geometry={g.ev} material={boya} /><mesh geometry={g.dam} material={boya} />
    {wind.map((w, i) => <mesh key={i} geometry={tur} material={beyaz} position={[w.x, w.y - 1, w.z]} rotation-y={2.6 + (i % 3) * 0.1} />)}
  </group>;
}
/** Elektrik direkleri ve teller */
export function Poles({ m }: { m: Mats }) {
  const g = useMemo(() => { const b = new Buf(), w: number[] = [], at = Array.from({ length: 9 }, (_, i) => { const x = -190 + i * 47, z = roadZ(x) - 7.5; return [x, terrainY(x, z), z] as P3; }); at.forEach(([x, y, z], i) => { b.lathe(x, z, [[0.15, y - 0.3], [0.1, y + 8.6]], 8); b.box(x, z, y + 8, 0.12, 0.06, 0.9); if (i) for (const d of [-0.8, 0, 0.8]) { const a = at[i - 1]; for (let k = 0; k < 8; k++) for (const t of [k / 8, (k + 1) / 8]) w.push(a[0] + (x - a[0]) * t, a[1] + (y - a[1]) * t + 8.2 - 1.1 * 4 * t * (1 - t), a[2] + (z - a[2]) * t + d); } }); const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); return { b: b.geo(), l }; }, []);
  return <group><mesh geometry={g.b} material={m.ahsap} /><lineSegments geometry={g.l}><lineBasicMaterial color="#3a3a3a" transparent opacity={0.7} /></lineSegments></group>;
}

/* ===================== tapınak höyüğü ===================== */
/** Galerinin içi: ışık, girişten ve havalandırma boşluklarından gelir (köşe renklerine işlenir) */
function interior() {
  const b = new Buf(true), f = new Buf(true), L = (x: number, y: number, z: number, g: number) => { let l = 0.05 + 0.72 * exp(-max(0, 58.6 - x) / 6.5); if (g === 0) for (const v of VENTS) l += 0.4 * exp(-((x - v) ** 2 / 2.6 + (y - 1.1) ** 2 / 6 + (z + 8.6) ** 2 / 5)); return l; };
  const q = (B: Buf, a: P3, c: P3, d: P3, e: P3, n: P3, uv: number[], g: number, k = 1) => { const o = B.p.length / 3; B.tint = [1, 1, 1]; B.quad(a, c, d, e, n, uv); for (let i = o; i < B.p.length / 3; i++) { const l = 1.45 * k * L(B.p[i * 3], B.p[i * 3 + 1], B.p[i * 3 + 2], g); B.c!.splice(i * 3, 3, l, l * 0.96, l * 0.88); } };
  GAL.forEach((g, i) => { const zc = (g.z0 + g.z1) / 2, r = (g.z1 - g.z0) / 2, x1 = 58.6;
    const xs = [...seq(g.x0, x1, 0.8).filter((x) => abs(x - LINK.x0) > 0.05 && abs(x - LINK.x1) > 0.05), LINK.x0, LINK.x1, x1].filter((x) => x >= g.x0).sort((a, c) => a - c);
    for (let j = 0; j < xs.length - 1; j++) { const x = xs[j], X = xs[j + 1], u0 = x / 3, u1 = X / 3, link = X > LINK.x0 + 0.01 && x < LINK.x1 - 0.01;
      for (let k = 0; k < 4; k++) { const za = g.z0 + (k / 4) * 2 * r, zb = za + r / 2; q(f, [x, 0.02, za], [X, 0.02, za], [X, 0.02, zb], [x, 0.02, zb], [0, 1, 0], [x / 2.4, za / 2.4, X / 2.4, za / 2.4, X / 2.4, zb / 2.4, x / 2.4, zb / 2.4], i, 1.25); }
      for (const s of [1, -1]) { const z = zc + s * r, open = link && ((i === 0 && s < 0) || (i === 1 && s > 0)); for (const [y0, y1] of [[0, 1.0], [1.0, 2.0], [2.0, SPRING]]) if (!open || y0 >= 2) q(b, [x, y0, z], [X, y0, z], [X, y1, z], [x, y1, z], [0, 0, -s], [u0, y0 / 3, u1, y0 / 3, u1, y1 / 3, u0, y1 / 3], i, s < 0 ? 1.1 : 0.85); }
      for (let k = 0; k < 10; k++) { const a = (k / 10) * PI, c = ((k + 1) / 10) * PI, P = (X0: number, t: number): P3 => [X0, SPRING + sin(t) * (CROWN - SPRING), zc + cos(t) * r]; q(b, P(x, a), P(X, a), P(X, c), P(x, c), [0, -sin((a + c) / 2), -cos((a + c) / 2)], [u0, 0.8 + a * 0.55, u1, 0.8 + a * 0.55, u1, 0.8 + c * 0.55, u0, 0.8 + c * 0.55], i, 0.8); } }
    q(b, [g.x0, 0, g.z0], [g.x0, 0, g.z1], [g.x0, CROWN, g.z1], [g.x0, CROWN, g.z0], [1, 0, 0], [0, 0, 1, 0, 1, 1.3, 0, 1.3], i, 0.6); });
  const { x0, x1, z0, z1 } = LINK; q(f, [x0, 0.02, z0], [x1, 0.02, z0], [x1, 0.02, z1], [x0, 0.02, z1], [0, 1, 0], [0, 0, 1, 0, 1, 1.4, 0, 1.4], 0); q(b, [x0, 2, z0], [x1, 2, z0], [x1, 2, z1], [x0, 2, z1], [0, -1, 0], [0, 0, 0.7, 0, 0.7, 1, 0, 1], 0, 0.8); for (const [x, n] of [[x0, 1], [x1, -1]]) q(b, [x, 0, z0], [x, 0, z1], [x, 2, z1], [x, 2, z0], [n, 0, 0], [0, 0, 1, 0, 1, 0.7, 0, 0.7], 0);
  return { b: b.geo(), f: f.geo() };
}
export function Mound({ m }: { m: Mats }) {
  const g = useMemo(() => {
    const r = rng(23), t = new Buf(), pave = new Buf(true), kara = new Buf(), ahsap = new Buf(), isik = new Buf(), silme = new Buf();
    // güney yüzü: basamakların moloz taş dolgusu (mermer kaplama sökülmüş); x < WEST kazılmamış
    for (let i = 0; i < STEP.n; i++) { const w0 = WEST - 1 + i * 0.5; for (let x = w0; x < 57.4;) { const w = min(57.4 - x, 1.1 + r() * 2.2), lost = i > 5 && r() < 0.25 ? 0.22 : 0, top = (i + 1) * STEP.h - lost + (r() - 0.5) * 0.09, front = -i * STEP.t - 0.02 - r() * 0.14, back = -(i + 1) * STEP.t - 0.5; t.box(x + w / 2, (front + back) / 2, i * STEP.h - 0.35, top - i * STEP.h + 0.35, w / 2 + 0.01, (front - back) / 2, 1, 0, 3); x += w; } }
    // on beş havalandırma boşluğu: moloz kemerli küçük ağızlar
    const S: Frame = { o: [0, -1.42], u: [1, 0], n: [0, 1] }; for (const v of VENTS) if (v > WEST + 2) { const h = { c: v, w: 0.72, y0: 1.42, h: 0.92, kind: 'yuvarlak' as const }; face(t, S, v - 0.95, v + 0.95, 0.9, (s) => 2.68 + 0.12 * noise(s * 3), [h], 1.1, kara, 3); for (const s of [-0.95, 0.95]) t.quad([v + s, 0.9, -1.42], [v + s, 0.9, -3.4], [v + s, 2.7, -3.4], [v + s, 2.7, -1.42], [s, 0, 0], [0, 0, 0.6, 0, 0.6, 0.6, 0, 0.6]); t.quad([v - 0.95, 2.72, -1.42], [v + 0.95, 2.72, -1.42], [v + 0.95, 2.78, -3.5], [v - 0.95, 2.78, -3.5], [0, 1, 0], [0, 0, 0.6, 0, 0.6, 0.6, 0, 0.6]); archFrame(t, S, h, 1.42, 0.24, 0.05, 1.3); }
    // galeriden görünen aydınlık boşluklar
    for (const v of VENTS) if (v > GAL[0].x0 + 1) { const P = (a: number, k: number): P3 => [v + cos(a) * 0.36 * k, 2.02 + sin(a) * 0.36 * k, -6.215]; for (let k = 0; k < 14; k++) isik.quad(P((k / 14) * 2 * PI, 0), P((k / 14) * 2 * PI, 1), P(((k + 1) / 14) * 2 * PI, 1), P(((k + 1) / 14) * 2 * PI, 0.001), [0, 0, -1], [0, 0, 1, 0, 1, 1, 0, 1]); }
    // doğu cephesi: üç açık, dört gömülü galeri ağzı
    const E: Frame = { o: [58.6, 0], u: [0, -1], n: [1, 0] }, top = (s: number) => mound(57, -s) + 0.18 + 0.35 * noise(s * 0.9) * sm(0, 4, s), H = GAL.map((q) => ({ c: -(q.z0 + q.z1) / 2, w: q.z1 - q.z0, h: CROWN, kind: 'yuvarlak' as const })), bur = [25.8, 31.8, 37.8, 43.8].map((c, i) => ({ c, w: 3.2, h: 1.7 + (i % 2) * 0.5, kind: 'yuvarlak' as const }));
    face(t, E, 0, 22.8, -0.2, top, H, 0, undefined, 3); face(t, E, 22.8, 76, -0.2, top, bur, 0.45, t, 3); for (const h of [...H, ...bur]) archFrame(t, E, h, 0, 0.42, 0.06, 1.6);
    for (let s = 0; s < 76; s += 1) t.quad([58.6, top(s), -s], [58.6, top(s + 1), -s - 1], [56.7, top(s + 1), -s - 1], [56.7, top(s), -s], [0, 1, 0], [0, s / 3, 0, (s + 1) / 3, 0.6, (s + 1) / 3, 0.6, s / 3]);
    t.quad([56.7, -0.2, 0.01], [58.6, -0.2, 0.01], [58.6, top(0), 0.01], [56.7, top(0), 0.01], [0, 0, 1], [0, 0, 0.6, 0, 0.6, 0.4, 0, 0.4]);
    // üçüncü galerinin ağzındaki ahşap destekler
    for (const z of [-18.7, -19.8, -20.9]) ahsap.lathe(57.6, z, [[0.11, 0], [0.1, 2.9]], 8); ahsap.box(57.6, -19.8, 2.9, 0.18, 0.1, 1.35);
    // basamak önündeki mermer döşeme
    for (let z = 0.05, row = 0; z < 5.4; row++) { const d = 0.75 + r() * 0.5; for (let x = WEST - 1; x < 58; ) { const w = 0.9 + r() * 1.5; if (r() < 0.93 - (z > 4 ? 0.25 : 0)) { const v = 0.86 + r() * 0.2; pave.tint = [v, v * 0.985, v * 0.95]; pave.box(x + w / 2, z + d / 2, -0.12, 0.16 + r() * 0.045, w / 2 - 0.012, d / 2 - 0.012, 1, 0, 2.4); } x += w; } z += d; }
    // aslanlı çörtenin bloğundaki silme
    const lx = LION.c[0], lz = LION.c[1] - 0.52; silme.quad([lx - 1.05, 0.55, lz], [lx + 1.05, 0.55, lz], [lx + 1.05, 1.2, lz], [lx - 1.05, 1.2, lz], [0, 0, -1], [0, 0, 1.6, 0, 1.6, 1, 0, 1]);
    const sp = gridMesh(seq(SPOIL.x0 - 2, SPOIL.x1 + 3, 0.8), seq(24, 31.2, 0.45), (x, z) => terrainY(x, z) - 0.08 + spoilY(x, z) + (spoilY(x, z) > 0 ? n2(x * 1.7, z * 1.7) * 0.12 : 0), () => false, () => [0, 0]);
    return { t: t.geo(), pave: pave.geo(), kara: kara.geo(), ahsap: ahsap.geo(), isik: isik.geo(), silme: silme.geo(), sp, ic: interior() };
  }, []);
  const s = useMemo(() => { const r = rng(77), one = (x: number, y: number, z: number, k: number) => ({ p: [x, y, z] as P3, s: [k * (0.8 + r() * 0.7), k * (0.6 + r() * 0.5), k * (0.8 + r() * 0.6)] as P3, r: [r() * 6, r() * 6, r() * 6] as P3 }), A: ReturnType<typeof one>[] = [], M: ReturnType<typeof one>[] = [];
    for (let i = 0; i < 620; i++) { const x = WEST + r() * 97, k = Math.floor(r() * 9); A.push(one(x, (k + 1) * STEP.h + 0.03, -(k + 0.35 + r() * 0.6) * STEP.t, 0.16 + r() * 0.3)); }
    for (let i = 0; i < 620; i++) { const x = SPOIL.x0 - 2 + r() * (SPOIL.x1 - SPOIL.x0 + 4), z = 24.4 + r() * 6.2; A.push(one(x, terrainY(x, z) + spoilY(x, z), z, 0.18 + r() * r() * 0.7)); }
    for (let i = 0; i < 260; i++) { const x = 59 + r() * 5, z = -r() * 70; if (r() < exp(-(x - 58.6) / 1.4) && !GAL.some((g) => z > g.z0 - 0.3 && z < g.z1 + 0.3)) A.push(one(x, 0.04, z, 0.2 + r() * 0.45)); }
    for (const g of GAL) for (let i = 0; i < 95; i++) { const d = r() * r() * 5, h = max(0, 3.1 - d * 0.75); A.push(one(g.x0 + d, r() * h, g.z0 + 0.3 + r() * (g.z1 - g.z0 - 0.6), 0.3 + r() * 0.55)); }
    for (let i = 0; i < 330; i++) { const x = -44 + r() * 101, z = 6 + r() * 18; M.push(one(x, terrainY(x, z) + 0.02, z, 0.12 + r() * 0.32)); }
    return { A: [A.filter((_, i) => i % 2), A.filter((_, i) => i % 2 === 0)], M }; }, []);
  const rocks = useMemo(() => [pebble(1), pebble(2)], []), dim = useMemo(() => { const c = new THREE.Color(), r = rng(6); const f = (L: { p: P3 }[]) => { const a = L.map((l) => { const inside = GAL.some((q) => l.p[0] < q.x1 && l.p[2] > q.z0 && l.p[2] < q.z1 && l.p[1] < 3.6), v = (0.75 + r() * 0.4) * (inside ? 0.16 : 1); return c.setRGB(v, v * (0.93 + r() * 0.06), v * (0.82 + r() * 0.12)).clone(); }); return (i: number) => a[i]; }; return s.A.map(f); }, [s]);
  return <group><mesh geometry={g.t} material={m.moloz} /><mesh geometry={g.pave} material={m.doseme} /><mesh geometry={g.kara} material={m.kara} /><mesh geometry={g.ahsap} material={m.ahsap} /><mesh geometry={g.silme} material={m.silme} /><mesh geometry={g.sp} material={m.yigin} />
    <group userData={{ noCast: true }}><mesh geometry={g.isik} material={m.isik} /><mesh geometry={g.ic.b} material={m.ic} /><mesh geometry={g.ic.f} material={m.icYer} /></group>
    {rocks.map((q, i) => <Inst key={i} geo={q} mat={m.tas} list={s.A[i]} colors={dim[i]} />)}<Inst geo={rocks[0]} mat={m.mermer} list={s.M} />
  </group>;
}
export function Kiln({ m }: { m: Mats }) {
  const g = useMemo(() => { const [kx, kz] = KILN.c, R = KILN.r, w = new Buf(), rim = new Buf(true); for (let k = 0; k < 32; k++) { const a = (k / 32) * 2 * PI, c = ((k + 1) / 32) * 2 * PI, sq = (q: number): [number, number] => { const s = 2 / max(abs(sin(q)), abs(cos(q))); return [kx + sin(q) * s, kz + cos(q) * s]; }, P = (q: number, d: number, y: number): P3 => [kx + sin(q) * d, y, kz + cos(q) * d], h = (a + c) / 2, n: P3 = [-sin(h), 0, -cos(h)], [ax, az] = sq(a), [cx, cz] = sq(c), p1 = P(c, R + 0.3, 0), p0 = P(a, R + 0.3, 0); rim.tint = [0.95, 0.9, 0.8]; rim.quad([ax, 0, az], [cx, 0, cz], p1, p0, [0, 1, 0], [ax / 2.4, az / 2.4, cx / 2.4, cz / 2.4, p1[0] / 2.4, p1[2] / 2.4, p0[0] / 2.4, p0[2] / 2.4]); const y = 0.2 + 0.12 * n2(k * 0.7, 2); w.quad(P(a, R + 0.42, -0.05), P(c, R + 0.42, -0.05), P(c, R + 0.34, 0.24), P(a, R + 0.34, 0.24), [-n[0], 0, -n[2]], [a, 0, c, 0, c, 0.1, a, 0.1]); w.quad(P(a, R + 0.34, 0.24), P(c, R + 0.34, 0.24), P(c, R, y), P(a, R, y), [0, 1, 0], [a, 0.1, c, 0.1, c, 0.25, a, 0.25]); w.quad(P(a, R, -KILN.depth), P(c, R, -KILN.depth), P(c, R, y), P(a, R, y), n, [a / 1.8, 0, c / 1.8, 0, c / 1.8, 0.9, a / 1.8, 0.9]); } const R2 = rim.geo(), q = R2.attributes.position, L: number[] = [], M: number[] = []; for (let i = 0; i < q.count; i++) { const e = max(abs(q.getX(i) - kx), abs(q.getZ(i) - kz)); L.push(q.getY(i)); M.push(e > 1.99 ? 0 : 0.95, 0, 0); } R2.setAttribute('aL', new THREE.Float32BufferAttribute(L, 1)); R2.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); return { w: w.geo(), rim: R2 }; }, []);
  return <group><mesh geometry={g.w} material={m.moloz} /><mesh geometry={g.rim} material={m.zemin} /><mesh position={[KILN.c[0], -KILN.depth, KILN.c[1]]} rotation-x={-PI / 2}><circleGeometry args={[KILN.r, 28]} /><meshStandardMaterial color="#b9b2a4" roughness={1} /></mesh></group>;
}

/* ===================== mermer parçalar ===================== */
/** Korinth başlığı (dik durur; H yükseklik, R alt yarıçap): iki sıra akantus, köşe volütleri, yumurta dizisi, içbükey abaküs */
export function capitalGeo(H = 2.5, R = 0.95, q = 1) {
  const s = new Skin(), bell = (y: number) => R * (0.93 + 0.36 * sm(0.55, 0.88, y / H) ** 1.4), n = (k: number) => max(2, Math.round(k * q));
  s.patch((u, v) => { const a = -u * 2 * PI, y = v * 0.87 * H, r = bell(y); return [sin(a) * r, y, cos(a) * r]; }, n(32), n(10)); s.patch((u, v) => { const a = u * 2 * PI; return [sin(a) * R * 0.93 * v, 0, cos(a) * R * 0.93 * v]; }, n(32), 1);
  const leaf = (a0: number, y0: number, h: number, w: number, out: number) => s.patch((uu, v) => { const u = uu * 2 - 1, t = max(0, (v - 0.7) / 0.3), y = y0 + h * (v < 0.7 ? (v / 0.7) * 0.92 : 0.92 + 0.1 * sin(t * PI * 0.9) - 0.2 * t * t), W = w * (0.82 + 0.25 * sin(v * PI)) * (1 - 0.78 * v ** 4) * (1 - 0.2 * abs(sin(v * PI * 4.5)) * abs(u)), r = bell(min(y, H * 0.86)) + 0.03 * R + 0.1 * R * sin(v * 2.2) + out * R * sin(t * 1.35) + R * (0.035 * cos(u * PI * 4) + 0.07 * exp(-((u / 0.14) ** 2))) * (1 - 0.4 * v) - 0.07 * R * u * u, a = a0 + (u * W) / r; return [sin(a) * r, y, cos(a) * r]; }, n(16), n(16));
  for (let k = 0; k < 8; k++) leaf((k / 8) * 2 * PI + PI / 8, H * 0.02, H * 0.36, R * 0.36, 0.3); for (let k = 0; k < 8; k++) leaf((k / 8) * 2 * PI, H * 0.06, H * 0.62, R * 0.37, 0.36);
  const tube = (P: THREE.Vector3[], r: number) => s.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n(26), r, n(6)));
  for (let k = 0; k < 4; k++) for (const e of [-1, 1]) { const A = PI / 4 + (k * PI) / 2, P: THREE.Vector3[] = [], at = (a: number, r: number, y: number) => new THREE.Vector3(sin(a) * r, y, cos(a) * r);
    P.push(at(A + e * 0.36, R * 0.98, H * 0.5), at(A + e * 0.26, R * 1.12, H * 0.66)); for (let i = 0; i <= 12; i++) { const t = i / 12, th = 2.3 - t * 7.6, q2 = R * 0.24 * (1 - 0.78 * t); P.push(at(A + e * 0.07, R * 1.46 + cos(th) * q2, H * 0.745 + sin(th) * q2)); } tube(P, R * 0.065);
    const Q: THREE.Vector3[] = [], B = (k * PI) / 2; Q.push(at(B + e * 0.3, R * 1.0, H * 0.52), at(B + e * 0.2, R * 1.1, H * 0.68)); for (let i = 0; i <= 9; i++) { const t = i / 9, th = 2.4 - t * 6.4, q2 = R * 0.13 * (1 - 0.75 * t); Q.push(at(B + e * (0.11 - (cos(th) * q2) / R / 1.2), R * 1.24, H * 0.79 + sin(th) * q2)); } tube(Q, R * 0.042); }
  for (let k = 0; k < 24; k++) { const a = ((k + 0.5) / 24) * 2 * PI, r = R * 1.27; s.patch((u, v) => { const p = u * 2 * PI, t = v * PI, w = sin(t) * R * 0.105; return [sin(a) * (r + sin(p) * w) + cos(a) * cos(p) * w, H * 0.855 + cos(t) * R * 0.13, cos(a) * (r + sin(p) * w) - sin(a) * cos(p) * w]; }, n(8), n(6)); }
  // abaküs: içbükey kenarlı, köşeleri kesik
  const ab = (u: number): [number, number] => { const f = (u * 4) % 4, k = Math.floor(f) % 4, t = (f - Math.floor(f)) * 2 - 1, d = R * (1.32 + 0.2 * t * t), w = t * R * 1.5, a = (k * PI) / 2; return [sin(a) * d + cos(a) * w, cos(a) * d - sin(a) * w]; };
  const pr: [number, number][] = [[0.9, 0.87], [1, 0.9], [1, 0.935], [1.06, 0.955], [1.06, 1]]; s.patch((u, v) => { const k = v * 4, i = min(3, Math.floor(k)), t = k - i, f = pr[i][0] + (pr[i + 1][0] - pr[i][0]) * t, y = pr[i][1] + (pr[i + 1][1] - pr[i][1]) * t, [x, z] = ab(1 - u); return [x * f, y * H, z * f]; }, n(48), 4); for (const [y, f, d] of [[1, 1.06, 0], [0.87, 0.9, 1]]) s.patch((u, v) => { const [x, z] = ab(d ? u : 1 - u); return [x * f * (1 - v), y * H, z * f * (1 - v)]; }, n(48), 1);
  for (let k = 0; k < 4; k++) { const a = (k * PI) / 2; s.patch((u, v) => { const p = u * 2 * PI, t = v * PI, w = sin(t) * R * 0.17 * (1 + 0.18 * cos(p * 6)); return [sin(a) * (R * 1.36 + cos(t) * R * 0.12) + cos(a) * cos(p) * w, H * 0.94 + sin(p) * w, cos(a) * (R * 1.36 + cos(t) * R * 0.12) - sin(a) * cos(p) * w]; }, n(24), n(5)); }
  return s.geo();
}
/** Aslan başı (yüzü −z'ye bakar, yarıçap ~1) */
function lionGeo() {
  const s = new Skin(), G = (x: number, y: number, cx: number, cy: number, w: number, h: number) => exp(-(((x - cx) / w) ** 2 + ((y - cy) / h) ** 2));
  s.patch((u, v) => { const a = u * 2 * PI, t = v * PI * 0.62, x = sin(t) * cos(a), y = sin(t) * sin(a), z = cos(t), f = sm(1.05, 0.72, t); let r = 0.78 + 0.05 * f;
    r += f * (0.34 * G(x, y, 0, -0.2, 0.3, 0.24) + 0.16 * G(x, y, 0, 0.12, 0.11, 0.34) + 0.13 * (G(x, y, 0.3, 0.36, 0.17, 0.08) + G(x, y, -0.3, 0.36, 0.17, 0.08)) - 0.12 * (G(x, y, 0.29, 0.2, 0.1, 0.06) + G(x, y, -0.29, 0.2, 0.1, 0.06)) + 0.05 * (G(x, y, 0.29, 0.2, 0.05, 0.035) + G(x, y, -0.29, 0.2, 0.05, 0.035)) + 0.1 * (G(x, y, 0.45, 0, 0.14, 0.2) + G(x, y, -0.45, 0, 0.14, 0.2)) - 0.42 * G(x, y, 0, -0.43, 0.2, 0.09) + 0.16 * G(x, y, 0, -0.62, 0.2, 0.09));
    const mane = 1 - f, lock = abs(sin(a * 9 + 2.2 * sin(t * 7))) ** 0.6; r += mane * (0.2 + 0.17 * lock * (0.6 + 0.4 * sin(t * 9 + a * 3))); for (const e of [1, -1]) r += 0.18 * G(x, y, e * 0.62, 0.55, 0.13, 0.13); return [x * r, y * r * 1.06, -z * r]; }, 110, 46);
  return s.geo();
}
export function Marbles({ m }: { m: Mats }) {
  const g = useMemo(() => { const pan = (d: number) => { const b = new Buf(); b.quad([-0.47, -0.46, 0.485], [0.47, -0.46, 0.485], [0.47, 0.42, 0.485], [-0.47, 0.42, 0.485], [0, 0, 1], [0, 0, d, 0, d, 1, 0, 1]); return b.geo(); }; return { cap: capitalGeo(), lion: lionGeo(), blok: [chipped(1), chipped(2), chipped(3)], drum: fluted(0.5, 0.48, 1, 3), big: fluted(1.08, 1.04, 2.3, 5), pan: pan(1.5), kaide: chipped(5, 0.03) }; }, []);
  const L = useMemo(() => { const f = (k: (b: (typeof BLOCKS)[number], i: number) => boolean, drum = false) => BLOCKS.filter(k).map((b) => ({ p: [b.x, terrainY(b.x, b.z) + b.h * (drum ? 0 : 0.42) - (drum ? 0.08 : 0), b.z] as P3, s: [b.w, b.h, drum ? b.w : b.d] as P3, r: [b.rx * (drum ? 0.3 : 1), b.ry, b.rz * (drum ? 0.3 : 1)] as P3 })); return { a: f((b, i) => b.kind !== 1 && i % 3 === 0), b: f((b, i) => b.kind !== 1 && i % 3 === 1), c: f((b, i) => b.kind !== 1 && i % 3 === 2), drum: f((b) => b.kind === 1, true), pan: f((b) => b.kind === 2) }; }, []);
  const [cx, cz] = CAPITAL.c, [dx, dz] = DRUM.c, [lx, lz] = LION.c, y = terrainY(cx, cz);
  return <group>
    {[L.a, L.b, L.c].map((l, i) => <Inst key={i} geo={g.blok[i]} mat={m.mermer} list={l} />)}<Inst geo={g.drum} mat={m.mermer} list={L.drum} /><Inst geo={g.pan} mat={m.silme} list={L.pan} />
    <mesh geometry={g.cap} material={m.mermerCift} position={[cx - 0.15, y + 2.34, cz]} rotation={[PI + 0.13, 0.5, 0.17]} />
    <mesh position={[cx, y - 0.42, cz]} material={m.yigin}><sphereGeometry args={[2.3, 24, 10, 0, PI * 2, 0, 0.75]} /></mesh>
    <group position={[dx, terrainY(dx, dz), dz]} rotation-y={0.35}><mesh geometry={g.big} material={m.mermer} position={[-1.15, 0.98, 0]} rotation={[0, 0, -PI / 2]} /></group>
    <mesh geometry={g.kaide} material={m.mermer} position={[lx, terrainY(lx, lz) + 0.72, lz]} scale={[2.3, 1.5, 1.05]} /><mesh geometry={g.lion} material={m.mermerCift} position={[lx, terrainY(lx, lz) + 0.92, lz - 0.62]} scale={0.44} /><mesh material={m.kara} position={[lx, terrainY(lx, lz) + 0.73, lz - 0.92]} scale={[0.09, 0.045, 0.06]}><sphereGeometry args={[1, 12, 8]} /></mesh>
  </group>;
}

/* ===================== amfiteatr ===================== */
/** Moloz ayak: aşınmış dikdörtgen gövde, tepede kopmuş tonozun dışa taşan üzengisi */
function pierGeo(p: Pier) {
  const s = new Skin(), N = 44, base = min(...[[-1, -1], [1, 1], [-1, 1], [1, -1]].map(([a, b]) => terrainY(p.x + a * 3, p.z + b * 3))) - 0.6, y0 = terrainY(p.x, p.z), H = p.h, col: number[] = [];
  const at = (u: number, y: number): P3 => { const a = u * 2 * PI, k = y / H, c = cos(a), d = sin(a), q = 1 / max(abs(c), abs(d)), rnd = 0.93 + 0.07 * min(1.2, q); let x = (c * q * p.w) / 2 * rnd, z = (d * q * p.d) / 2 * rnd; const n = n2(x * 0.7 + p.seed * 9, y * 0.55 + z * 0.8) * 0.42 + n2(x * 2 + p.seed, y * 1.8 + z * 2.1) * 0.16, er = 1 - 0.1 * sm(0.3, 1, k) - 0.16 * sm(0.86, 1, k); x = x * er + c * n; z = z * er + d * n;
    const t = max(0, (k - 0.62) / 0.38), ov = p.lean * 1.9 * (1 - sqrt(max(0, 1 - t * t * 0.92))) * sm(1.02, 0.9, k); x += (x > p.w * 0.36 ? 1 : x < -p.w * 0.36 ? -0.75 : 0) * ov; return [x, y0 + y, z]; };
  const low = base - y0; s.patch((u, v) => { const y = low + (H - low) * v; return at(1 - u, y); }, N, 40); s.patch((u, v) => { const q = at(1 - u, H), f = 1 - v; return [q[0] * f, q[1] + v * 0.7 + n2(q[0] * f * 1.3 + p.seed, q[2] * f * 1.3) * 0.6 * sin(v * PI), q[2] * f]; }, N, 5);
  const g = s.geo(), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = (P.getY(i) - y0) / H, v = 0.82 + 0.2 * k + n2(P.getX(i), P.getY(i) * 0.5) * 0.08; col.push(v, v * 0.985, v * 0.95); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
export function Amphi({ m }: { m: Mats }) {
  const g = useMemo(() => { const su = new Buf(), kule = new Buf(), r = rng(8); for (let d = -186; d < 186; d += 4) { const q = (z: number, s: number): P3 => { const [x, y] = stream(z); return [AMFI.c[0] + x + s * (0.75 + 0.3 * sin(z * 0.3)), y + 0.1, AMFI.c[1] + z]; }; su.quad(q(d, -1), q(d, 1), q(d + 4, 1), q(d + 4, -1), [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); }
    // ayakların alt kısmında korunan kesme taş kaplama
    for (const p of PIERS) { const c = cos(p.ry), s = -sin(p.ry), y = terrainY(p.x, p.z); for (const e of [-1, 1]) { const h = p.h * (0.2 + r() * 0.2), o = p.w / 2 - 0.12; kule.box(p.x + c * o * e, p.z + s * o * e, y - 1.2, h + 1.2, 0.42, p.d * 0.44, c, s, 3); kule.box(p.x + c * o * e - s * p.d * 0.12, p.z + s * o * e + c * p.d * 0.12, y + h, 0.9 + r(), 0.34, p.d * 0.24, c, s, 3); } }
    return { su: su.geo(), kule: kule.geo(), P: PIERS.map(pierGeo), blok: chipped(8), cak: pebble(4) }; }, []);
  const L = useMemo(() => { const r = rng(41), A: { p: P3; s: P3; r: P3 }[] = [], C: typeof A = []; for (const p of PIERS) for (let i = 0; i < 16; i++) { const a = r() * 6.3, d = p.w * 0.5 + 1 + r() * 5, x = p.x + cos(a) * d, z = p.z + sin(a) * d, k = 0.4 + r() * 0.9; A.push({ p: [x, terrainY(x, z) + k * 0.15, z], s: [k * 1.3, k * 0.8, k], r: [r() * 0.5, r() * 6, r() * 0.5] }); }
    for (let i = 0; i < 40; i++) { const a = r() * 6.3, e = 0.5 + r() * 0.5, x = AMFI.c[0] + cos(a) * AMFI.a * e, z = AMFI.c[1] + sin(a) * AMFI.b * e, k = 0.4 + r() * 0.7; A.push({ p: [x, terrainY(x, z) + 0.1, z], s: [k * 1.4, k * 0.7, k], r: [r() * 0.4, r() * 6, r() * 0.4] }); }
    for (let i = 0; i < 900; i++) { const dz = -170 + r() * 330, [sx] = stream(dz), x = AMFI.c[0] + sx + (r() + r() - 1) * 4.2, z = AMFI.c[1] + dz, k = 0.12 + r() * r() * 0.6; C.push({ p: [x, terrainY(x, z), z], s: [k, k * 0.7, k], r: [r(), r() * 6, r()] }); } return { A, C }; }, []);
  return <group><group userData={{ noCast: true }}><mesh geometry={g.su} material={m.dereSu} /></group><mesh geometry={g.kule} material={m.kule} />{PIERS.map((p, i) => <mesh key={i} geometry={g.P[i]} material={m.ayak} position={[p.x, 0, p.z]} rotation-y={p.ry} />)}<Inst geo={g.blok} mat={m.kule} list={L.A} /><Inst geo={g.cak} mat={m.tas} list={L.C} noCast /></group>;
}
/** Dere boyundaki kamışlar */
export function Reeds({ n }: { n: number }) {
  const { geo, mat, list } = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, r = rng(9); for (let i = 0; i < 15; i++) { const x = 12 + r() * 104, l = (r() - 0.5) * 22, h = 70 + r() * 54, v = 0.7 + r() * 0.45; g.strokeStyle = `rgb(${132 * v | 0},${142 * v | 0},${78 * v | 0})`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, 128); g.lineTo(x + l, 128 - h); g.stroke(); for (let k = 0; k < 4; k++) { const t = 0.3 + k * 0.17; g.beginPath(); g.moveTo(x + l * t, 128 - h * t); g.quadraticCurveTo(x + l * t + 8 * (k % 2 ? 1 : -1), 118 - h * t, x + l * t + 17 * (k % 2 ? 1 : -1), 122 - h * t); g.stroke(); } g.fillStyle = '#b5a27c'; g.beginPath(); g.ellipse(x + l, 128 - h + 7, 2.6, 9, l * 0.015, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const b = new Buf(); for (const a of [0.2, 1.8]) { const x = cos(a) * 0.6, z = sin(a) * 0.6; b.quad([-x, 0, -z], [x, 0, z], [x, 2.3, z], [-x, 2.3, -z], [0, 1, 0.2], [0, 0, 1, 0, 1, 1, 0, 1], [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]]); }
    const M = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 }); M.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); }; const L: { p: P3; s: P3; r: P3 }[] = []; for (let i = 0; i < n * 3 && L.length < n; i++) { const dz = -175 + r() * 340; if (n2(dz * 0.06, 4) < -0.05 || abs(dz - 2) < 14) continue; const s = r() < 0.5 ? -1 : 1, x = AMFI.c[0] + stream(dz)[0] + s * (2 + r() * 2.6), z = AMFI.c[1] + dz, k = 0.7 + r() * 0.55; L.push({ p: [x, terrainY(x, z) - 0.05, z], s: [k, k, k], r: [0, r() * 6, 0] }); } return { geo: b.geo(), mat: M, list: L }; }, [n]);
  return <Inst geo={geo} mat={mat} list={list} noCast />;
}

/* ===================== bitki ===================== */
const OLIVE: TreeSpec = { h: 1.6, r: 0.24, card: 0.72, bark: '#7d7362', cols: ['#7f8f6c', '#8a9977', '#728461', '#96a384'], blobs: [[0, 3.6, 0, 1.6, 1.15], [1.2, 2.9, 0.5, 1.2, 0.9], [-1.1, 3.0, 0.4, 1.25, 0.95], [0.1, 2.8, -1.2, 1.2, 0.9]] };
const LAUREL: TreeSpec = { h: 0.4, r: 0.09, card: 0.5, bark: '#5d5140', cols: ['#4f6b35', '#5b783c', '#466130', '#6b8446'], blobs: [[0, 1.2, 0, 1.0, 0.95], [0.7, 0.8, 0.3, 0.75, 0.7], [-0.6, 0.85, -0.3, 0.8, 0.7]] };
const POPLAR: TreeSpec = { h: 2.2, r: 0.2, card: 0.7, bark: '#a59d8c', cols: ['#6f8b45', '#7c9850', '#63803e'], blobs: [[0, 6, 0, 1.1, 3.6], [0.1, 11, 0, 0.85, 3.8]] };
export function Plants({ yer, low, lensOn }: { yer: Yer; low: boolean; lensOn: boolean }) {
  const mat = useMemo(leafMat, []), g = useMemo(() => { const k = low ? 0.45 : 1; return { zeytin: [1, 2].map((s) => makeTree(OLIVE, 150 * k, s)), defne: [1, 2].map((s) => makeTree(LAUREL, 85 * k, s)), kavak: [1, 2].map((s) => makeTree(POPLAR, 190 * k, s)), uzak: makeTree({ ...LAUREL, card: 0.9 }, 16, 3) }; }, [low]);
  const L = useMemo(() => { const T = TREES.filter((t) => yerOf(t.x) === yer && !(lensOn && (yer === 'amfi' ? ell(t.x, t.z) < 1.06 : inR(POD, t.x, t.z, -1)))); return (['zeytin', 'defne', 'kavak'] as const).flatMap((k) => [0, 1].map((v) => ({ k, v, l: T.filter((t, i) => t.kind === k && i % 2 === v).map((t) => ({ p: [t.x, terrainY(t.x, t.z) - 0.08, t.z] as P3, s: [t.s, t.s, t.s] as P3, r: [0, t.ry, 0] as P3 })) }))); }, [yer, lensOn]);
  const far = useMemo(() => { const r = rng(61), A: { p: P3; s: P3; r: P3 }[] = []; for (let i = 0; i < 30000 && A.length < (low ? 900 : 2600); i++) { const a = r() * 6.3, d = 120 + r() * r() * 900, c = yer === 'amfi' ? AMFI.c : [0, -30], x = c[0] + cos(a) * d, z = c[1] + sin(a) * d; if (!inR(OR, x, z, 20) || inR(PATCH[yer], x, z, -2) || n2(x * 0.012, z * 0.012) + n2(x * 0.05, z * 0.05) * 0.5 < 0.12 || abs(z - roadZ(x)) < 9 || HOUSES.some((h) => hypot(h[0] - x, h[1] - z) < 8)) continue; const y = sample(ORTA, x, z); if (y < SEA + 1) continue; const s = 1.6 + r() * 1.8; A.push({ p: [x, y - 0.2, z], s: [s, s * (0.9 + r() * 0.5), s], r: [0, r() * 6, 0] }); } return A; }, [yer, low]);
  return <group>{L.map(({ k, v, l }) => <Inst key={`${yer}${k}${v}${l.length}`} geo={g[k][v]} mat={mat} list={l} />)}<Inst key={'u' + yer} geo={g.uzak} mat={mat} list={far} noCast /></group>;
}
export function Grass({ yer, n }: { yer: Yer; n: number }) {
  const { geo } = useGrassCards();
  const mat = useMemo(() => {   // ince, kuru otlar: 256 px kart, dipte koyu uçta saman rengi
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!, r = rng(23); for (let i = 0; i < 150; i++) { const x = 20 + r() * 216, e = 1 - abs(x - 128) / 150, h = (70 + r() * 175) * e, l = (r() - 0.5) * 70, v = 0.75 + r() * 0.4, q = g.createLinearGradient(0, 256, 0, 256 - h), dry = r() < 0.7; q.addColorStop(0, `rgb(${84 * v | 0},${88 * v | 0},${46 * v | 0})`); q.addColorStop(1, dry ? `rgb(${188 * v | 0},${168 * v | 0},${112 * v | 0})` : `rgb(${122 * v | 0},${136 * v | 0},${68 * v | 0})`); g.strokeStyle = q; g.lineWidth = 1.6 + r() * 1.8; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + l * 0.25, 256 - h * 0.6, x + l, 256 - h); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const M = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 1 }); M.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); }; return M;
  }, []);
  const L = useMemo(() => { const r = rng(yer === 'amfi' ? 31 : 32), A: { p: P3; s: P3; r: P3 }[] = []; for (let i = 0; i < n * 5 && A.length < n; i++) { const x = yer === 'amfi' ? AMFI.c[0] - 95 + r() * 190 : -84 + r() * 186, z = yer === 'amfi' ? AMFI.c[1] - 105 + r() * 230 : -80 + r() * 146; if (yer === 'amfi' ? abs(x - AMFI.c[0] - stream(z - AMFI.c[1])[0]) < 2.6 : (z > -6 && z < 6.2 && x > WEST - 3 && x < 59) || (x > 56 && x < 64 && z < 4) || hypot(x - KILN.c[0], z - KILN.c[1]) < 2.6 || inR(SPOIL, x, z, -1.5)) continue; const k = 0.45 + r() * 0.65, b = yer === 'tapinak' && z > 0 && z < 24 ? 0.6 : 1; A.push({ p: [x, terrainY(x, z) - 0.03, z], s: [k * 1.1, k * b, k * 1.1], r: [0, r() * 6, 0] }); } return A; }, [yer, n]);
  const C = useMemo(() => { const r = rng(4), c = new THREE.Color(), a = Array.from({ length: n }, () => { const k = r(); return c.setRGB(0.72 + 0.3 * k, 0.72 + 0.26 * k, 0.66 + 0.2 * k).clone(); }); return (i: number) => a[i]; }, [n]);
  return <Inst key={yer + n} geo={geo} mat={mat} list={L} colors={C} noCast />;
}

/* ===================== zaman merceği (temsilî) ===================== */
export function Reconstruction({ m }: { m: Mats }) {
  const ref = useRef<THREE.Group>(null);
  const R = useMemo(() => {
    const mk = (c: string, size = 3.2) => { const q = tri({ color: c, roughness: 0.6, alphaHash: true }, m.t.mermer, size, 0.12, 0.62); return q; }, mer = mk('#fffdf6'), koyu = mk('#cfc5b0', 4), S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.75, alphaHash: true, ...o });
    const silme = S({ map: m.t.silme, normalMap: m.t['silme-n'], color: '#fffaf0' }), kiremit = S({ color: '#b9704c', side: THREE.DoubleSide }), tunc = S({ color: '#6b5636', metalness: 0.5, roughness: 0.45 }), kum = S({ map: m.t.toprak, color: '#f0dcb4' }), golge = S({ color: '#5a5145' }), mats = [mer, koyu, silme, kiremit, tunc, kum, golge];
    /* --- tapınak --- */
    const b = new Buf(), k = new Buf(), sl = new Buf(), dam = new Buf(), br = new Buf(), zc = (POD.z0 + POD.z1) / 2; for (let i = 0; i < STEP.n; i++) b.box(0, zc, i * STEP.h - (i ? 0 : 0.2), STEP.h + (i ? 0 : 0.2), 58 - i * STEP.t, 31 - i * STEP.t);
    const T = CREST + 21.3, W = RC.hx + 1.15, Z = RC.hz + 1.15; // saçaklık: iki sıra sütunun üstünde
    for (const [y, h, o] of [[0, 0.5, 0], [0.5, 0.55, 0.08], [1.05, 0.6, 0.16], [1.65, 1.15, 0.05], [3.4, 0.5, 0.95]]) for (const s of [1, -1]) { b.box(0, zc + s * (Z - 1.15), T + y, h, W + o, 1.15 + o, 1, 0, 4, true); b.box(s * (W - 1.15), zc, T + y, h, Z - 1.1, 1.15 + o, 0, 1, 4, true); }
    const band = (y0: number, y1: number, o0: number, o1: number) => { const X = (o: number) => W + o, Q = (o: number) => Z + o, c = (sx: number, sz: number, o: number, y: number): P3 => [sx * X(o), y, zc + sz * Q(o)], e = (a: [number, number], d: [number, number], n: P3, L: number) => sl.quad(c(...a, o0, y0), c(...d, o0, y0), c(...d, o1, y1), c(...a, o1, y1), n, [0, 0, L, 0, L, 1, 0, 1]); const p = 1 / ((y1 - y0) * 2); e([-1, 1], [1, 1], [0, 0, 1], Math.round(2 * W * p)); e([1, -1], [-1, -1], [0, 0, -1], Math.round(2 * W * p)); e([1, 1], [1, -1], [1, 0, 0], Math.round(2 * Z * p)); e([-1, -1], [-1, 1], [-1, 0, 0], Math.round(2 * Z * p)); }; band(T + 2.8, T + 3.4, 0.1, 0.9);
    const E = T + 3.9, HR = Z * 0.44; for (const s of [1, -1]) { dam.quad([-W - 1, E, zc + s * (Z + 1)], [W + 1, E, zc + s * (Z + 1)], [W + 1, E + HR, zc], [-W - 1, E + HR, zc], [0, 1, s * 0.4], [0, 0, 1, 0, 1, 1, 0, 1]); b.v3([s * (W - 0.4), E, zc - Z], [s * (W - 0.4), E, zc + Z], [s * (W - 0.4), E + HR - 0.6, zc], [s, 0, 0], 4); for (const q of [1, -1]) for (let i = 0; i < 14; i++) { const p = (t: number, y: number, x: number): P3 => [s * x, E + HR * t + y, zc + q * (Z + 1) * (1 - t)]; const a = i / 14, c = (i + 1) / 14; b.quad(p(a, -0.1, W + 1), p(c, -0.1, W + 1), p(c, 0.7, W + 1), p(a, 0.7, W + 1), [s, 0, 0], [0, 0, 1, 0, 1, 0.3, 0, 0.3]); b.quad(p(a, 0.7, W + 1), p(c, 0.7, W + 1), p(c, 0.7, W - 0.5), p(a, 0.7, W - 0.5), [0, 1, 0], [0, 0, 1, 0, 1, 0.3, 0, 0.3]); b.quad(p(a, -0.1, W + 1), p(c, -0.1, W + 1), p(c, -0.1, W - 0.5), p(a, -0.1, W - 0.5), [0, -1, 0], [0, 0, 1, 0, 1, 0.3, 0, 0.3]); } }
    k.box((RC.nx0 + RC.nx1) / 2, zc, CREST, 21.4, (RC.nx1 - RC.nx0) / 2, RC.nz, 1, 0, 4); b.box((RC.nx0 + RC.nx1) / 2, zc, CREST, 1.3, (RC.nx1 - RC.nx0) / 2 + 0.25, RC.nz + 0.25); for (let x = RC.nx0 + 0.6; x < RC.nx1; x += 6.93) for (const s of [1, -1]) b.box(x, zc + s * RC.nz, CREST, 21.4, 0.8, 0.25); b.box(RC.nx1 + 0.1, zc, CREST, 12.6, 0.35, 4.3); br.box(RC.nx1 + 0.35, zc, CREST, 11.4, 0.2, 3.2); b.flat([[-W, zc - Z], [W, zc - Z], [W, zc + Z], [-W, zc + Z]], T + 0.02, 5, true);
    const C = new Skin(); C.patch((u, v) => { const a = -u * 2 * PI, pr: [number, number][] = [[1.5, 0], [1.5, 0.32], [1.38, 0.34], [1.45, 0.45], [1.38, 0.58], [1.2, 0.64], [1.24, 0.78], [1.12, 0.9], [1.07, 0.95]], i = min(7, Math.floor(v * 8)), t = v * 8 - i, r = pr[i][0] + (pr[i + 1][0] - pr[i][0]) * t, y = pr[i][1] + (pr[i + 1][1] - pr[i][1]) * t; return [sin(a) * r, y, cos(a) * r]; }, 28, 8); const col = new Skin().add(C.geo()); { const f = fluted(1.07, 0.93, 17.85, 2, false); f.translate(0, 0.95, 0); col.add(f); const c = capitalGeo(2.5, 0.95, 0.5); c.translate(0, 18.8, 0); col.add(c); }
    const cols = reconColumns().map(([x, z], i) => ({ p: [x, CREST, z] as P3, s: [1, 1, 1] as P3, r: [0, (i % 4) * (PI / 2), 0] as P3 }));
    /* --- amfiteatr --- */
    const a = new Buf(), ak = new Buf(), ag = new Buf(), sand = new Buf(), [ax, az] = AMFI.c, N = 128, G = 5, P = (t: number, e: number, y: number, side: number): P3 => { let x = cos(t) * AMFI.a * e; const z = sin(t) * AMFI.b * e; if (abs(x) < G) x = side * G; return [ax + x, y, az + z]; }, rise = AMFI.rise / 34;
    for (let i = 0; i < N; i++) { const t0 = (i / N) * 2 * PI, t1 = ((i + 1) / N) * 2 * PI, tm = (t0 + t1) / 2, side = Math.sign(cos(tm)) || 1; if (abs(cos(tm) * AMFI.a * 0.98) < G && abs(cos(t0) * AMFI.a) < G && abs(cos(t1) * AMFI.a) < G) continue; const inn: P3 = [-cos(tm), 0, -sin(tm)];
      const Q = (B: Buf, e0: number, y0: number, e1: number, y1: number, n: P3) => { const L = (t1 - t0) * 80 * e0; B.quad(P(t0, e0, y0, side), P(t1, e0, y0, side), P(t1, e1, y1, side), P(t0, e1, y1, side), n, [0, 0, L / 4, 0, L / 4, 0.3, 0, 0.3]); };
      Q(a, AMFI.arena, AMFI.y - 0.3, AMFI.arena, AMFI.y + 2.6, inn); for (let s = 0; s < 34; s++) { const e0 = AMFI.arena + ((1 - AMFI.arena) * s) / 34, e1 = AMFI.arena + ((1 - AMFI.arena) * (s + 1)) / 34, y = AMFI.y + rise * s, ara = s === 16 || s === 17, yol = i % 11 === 0; if (s) { const B = yol && !ara ? a : ak, eL = e0 + 0.0016; Q(B, eL, y, eL, y + rise * 0.72, inn); Q(a, e0, y + rise * 0.72, e0, y + rise, inn); if (yol && !ara) Q(a, e0 - 0.0045, y, e0 - 0.0045, y + rise * 0.5, inn), Q(a, e0 - 0.0045, y + rise * 0.5, e0 + 0.001, y + rise * 0.5, [0, 1, 0]); } Q(ara ? ak : a, e0, y + rise, e1, y + rise, [0, 1, 0]); } }
    // dış cephe: iki kat kemer sırası (yamaçta toprağa gömülür)
    const yt = AMFI.y + AMFI.rise; for (let i = 0; i < 64; i++) { const t0 = ((i - 0.5) / 64) * 2 * PI, t1 = ((i + 0.5) / 64) * 2 * PI, p0: [number, number] = [ax + cos(t0) * AMFI.a, az + sin(t0) * AMFI.b], p1: [number, number] = [ax + cos(t1) * AMFI.a, az + sin(t1) * AMFI.b], L = hypot(p1[0] - p0[0], p1[1] - p0[1]), u: [number, number] = [(p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L], n: [number, number] = [u[1], -u[0]], F: Frame = { o: p0, u, n }, mid = i % 64 === 16 || i % 64 === 48; for (const [y0, y1, h] of [[AMFI.y - 7, yt - 9.6, 6.6 + 7], [yt - 9.6, yt + 0.9, 7.6]]) { const low = y0 < AMFI.y; face(a, F, 0, L, y0, y1, [{ c: L / 2, w: L * 0.6, y0: low ? y0 : y0 + 0.6, h: low ? h : h - 0.4, kind: 'yuvarlak' }], 1.6, mid && low ? undefined : ag, 4); a.box(p0[0] + n[0] * 0.25, p0[1] + n[1] * 0.25, y0, y1 - y0, 0.55, 0.4, u[0], u[1], 4); a.box((p0[0] + p1[0]) / 2 + n[0] * 0.3, (p0[1] + p1[1]) / 2 + n[1] * 0.3, y1 - 0.75, 0.75, L / 2 + 0.1, 0.65, u[0], u[1], 4, true); } }
    for (const s of [-1, 1]) for (const q of [-1, 1]) for (let i = 0; i < 24; i++) { const f = (j: number): [number, number] => { const e = AMFI.arena + ((0.985 - AMFI.arena) * j) / 24; return [az + q * AMFI.b * sqrt(max(0, e * e - (G / AMFI.a) ** 2)), AMFI.y + (AMFI.rise * j) / 24]; }, [z0, y0] = f(i), [z1, y1] = f(i + 1); a.quad([ax + s * G, AMFI.y - 7, z0], [ax + s * G, AMFI.y - 7, z1], [ax + s * G, y1 + 0.9, z1], [ax + s * G, y0 + 0.9, z0], [-s, 0, 0], [0, 0, 1, 0, 1, 3, 0, 3]); }
    sand.flat(Array.from({ length: 64 }, (_, i): [number, number] => { const t = (i / 64) * 2 * PI; return [ax + cos(t) * AMFI.a * AMFI.arena, az + sin(t) * AMFI.b * AMFI.arena]; }), AMFI.y + 0.08, 4);
    return { mats, mer, tapinak: [[b.geo(), mer], [k.geo(), koyu], [sl.geo(), silme], [dam.geo(), kiremit], [br.geo(), tunc]] as [THREE.BufferGeometry, THREE.Material][], col: col.geo(), cols, amfi: [[a.geo(), mer], [ak.geo(), koyu], [ag.geo(), golge], [sand.geo(), kum]] as [THREE.BufferGeometry, THREE.Material][] };
  }, [m]);
  useFrame(() => { const v = lens.v; U_LENS.value = v; if (ref.current) ref.current.visible = v > 0.02; for (const q of R.mats) q.opacity = v > 0.985 ? 1 : v; });
  return <group ref={ref} visible={false}>{[...R.tapinak, ...R.amfi].map(([g, q], i) => <mesh key={i} geometry={g} material={q} />)}<Inst geo={R.col} mat={R.mer} list={R.cols} /></group>;
}
