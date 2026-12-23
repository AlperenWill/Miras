/**
 * Hasankeyf — malzemeler ve sahne: gerçek araziden zemin (uydu renkli), Dicle ve göl, kale kayalığı, kent, köprü, türbe ve taşıyıcı,
 * Kültür Park. Kütleler yapi.ts'te; ölçü ve kaynaklar docs/HASANKEYF.md.
 */
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { n2, rng, sample, sm } from '../shared/grid';
import { Inst, NOISE, axis, gridMesh, tri } from '../shared/stonekit';
import { PLANE, leafMat, makeTree, type TreeSpec } from '../shared/trees';
import type { P3 } from '../shared/archgeo';
import { GEZI, HAMAM0, KAYA, KEMER_UCU, MEYDAN, ORTA, PAD, RIVER, ROADS, ROAD_W, TOMB0, UZAK, YENI, ZAVIYE0, icinde, nearestOn, nehir, terrainY } from './site';
import { asagiKent, eskiKopru, eskiYapilar, kaleUstu, kayalik, kovalar, kulturPark, magaralar, meydan, tasiyici, tekerler, turbe, yeniKopru, type Kova, type Kovalar } from './yapi';

const { PI, abs, hypot, min } = Math;
/** Yaz ikindisi: güneş batı-kuzeybatıda; kayalığın ırmağa bakan yüzü aydınlık */
export const SUN_DIR = new THREE.Vector3(-0.66, 0.56, -0.36).normalize();
const FILES = ['mardin/kesme', 'mardin/dos', 'diyarbakir/kaya', 'diyarbakir/toprak', 'hasankeyf/uydu-genis', 'hasankeyf/uydu-yakin'] as const;

/* ===================== çizilen dokular ===================== */
function tuval(w: number, h: number, f: (g: CanvasRenderingContext2D) => void) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
/** Tuğla örgü: hücre hücre renk (null = harç rengi) */
function orgu(N: number, K: number, seed: number, renk: (i: number, j: number, r: () => number) => string) { const r = rng(seed), q = N / K; return tuval(N, N, (g) => { g.fillStyle = '#a98a66'; g.fillRect(0, 0, N, N); for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { g.fillStyle = renk(i, j, r); g.fillRect(i * q + 0.6, N - (j + 1) * q + 0.8, q - 1.2, q - 1.6); if (r() < 0.5) { g.fillStyle = `rgba(40,20,10,${r() * 0.14})`; g.fillRect(i * q, N - (j + 1) * q, q, q); } } }); }
const TUGLA = ['#b5733f', '#bd7d49', '#a96a3a', '#c48b58', '#b27745', '#a06233'];
/** Ma'kılî baklava: iç içe eşkenar dörtgenler, aralarında kırık çizgiler */
const desen = () => orgu(1024, 48, 5, (i, j, r) => { const m = (v: number) => abs((((v % 24) + 24) % 24) - 12), d = m(i) + m(j), e = m(i + 12) + m(j + 12), k = min(d, e), s = d < e ? k : k + 0; if (s % 4 === 0 && r() > 0.07) return (s === 0 || s === 8) ? (r() < 0.8 ? '#2f7f86' : '#3c8f92') : r() < 0.85 ? '#2a2a33' : '#3a3438'; return TUGLA[(r() * 6) | 0]; });
const tugla = () => tuval(512, 512, (g) => { const r = rng(9); g.fillStyle = '#b1946f'; g.fillRect(0, 0, 512, 512); for (let j = 0; j < 20; j++) for (let i = -1; i < 6; i++) { g.fillStyle = TUGLA[(r() * 6) | 0]; g.fillRect(i * 102.4 + (j % 2) * 51.2 + 2, j * 25.6 + 2, 98, 21); g.fillStyle = `rgba(30,15,5,${r() * 0.18})`; g.fillRect(i * 102.4 + (j % 2) * 51.2 + 2, j * 25.6 + 2, 98, 21); } });
const cini = () => tuval(256, 256, (g) => { const r = rng(4); g.fillStyle = '#b98a5e'; g.fillRect(0, 0, 256, 256); const q = 32; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const a = (i + j) % 4, c = a === 0 ? '#1f6f7d' : a === 2 ? '#262b3c' : (i - j + 8) % 4 === 1 ? '#2f909a' : '#b5764b'; g.fillStyle = c; g.fillRect(i * q + 1.5, j * q + 1.5, q - 3, q - 3); if (r() < 0.12) { g.fillStyle = '#a5744c'; g.fillRect(i * q + 1.5, j * q + 1.5, q - 3, q - 3); } } });
const oyma = () => tuval(512, 512, (g) => { g.fillStyle = '#8a6d47'; g.fillRect(0, 0, 512, 512); for (const [o, w, c] of [[5, 26, '#594427'], [0, 23, '#dcc294']] as const) { g.save(); g.translate(o, o); g.lineWidth = w; g.strokeStyle = c; for (const X of [-512, 0, 512]) for (const Y of [-512, 0, 512]) for (let k = 0; k < 8; k++) { const a = (k * PI) / 4, b = a + (3 * PI) / 4; g.beginPath(); g.moveTo(X + 256 + Math.cos(a) * 256, Y + 256 + Math.sin(a) * 256); g.lineTo(X + 256 + Math.cos(b) * 256, Y + 256 + Math.sin(b) * 256); g.stroke(); } g.restore(); } });

export function useMats() {
  const T = useLoader(THREE.TextureLoader, FILES.map((n) => `/${n}.webp`));
  return useMemo(() => {
    const [kesme, dos, kaya, toprak, genis, yakin] = T.map((x, i) => { x.wrapS = x.wrapT = i > 3 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; x.anisotropy = 8; x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; return x; });
    const C = (r: number, g: number, b: number) => new THREE.Color(r, g, b), S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...o }), doku = (map: THREE.Texture, k: number, r = 0.88) => S({ map, bumpMap: map, bumpScale: k, roughness: r });
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(yakin.image as CanvasImageSource, 0, 0, 1024, 1024);
    return { uydu: g.getImageData(0, 0, 1024, 1024).data,
      k: { tas: tri({ color: C(0.98, 0.93, 0.92) }, kesme, 3.2, 0.35), moloz: tri({ vertexColors: true, color: C(6.6, 7.1, 7.8) }, kaya, 3.4, 0.4), ev: tri({ vertexColors: true, color: C(1.75, 2.35, 4.1) }, kesme, 3.6, 0.35), dos: tri({ color: C(1.5, 1.45, 1.4) }, dos, 3, 0.35), koyu: S({ color: '#1d1712', roughness: 0.7 }), beton: S({ color: '#b9b2a4' }), oyma: doku(oyma(), 3), desen: doku(desen(), 1.2, 0.72), tugla: doku(tugla(), 1.5), cini: doku(cini(), 0.8, 0.4), demir: S({ color: '#3a3733', roughness: 0.5, metalness: 0.5 }), celik: S({ color: '#3b4046', roughness: 0.55, metalness: 0.45 }), sari: S({ color: '#c8921e', roughness: 0.5, metalness: 0.15 }) } satisfies Record<Kova, THREE.Material>,
      tasY: tri({ color: C(0.98, 0.93, 0.92) }, kesme, 3.2, 0.3, 0, true), betonY: tri({ color: C(1.7, 1.65, 1.6) }, dos, 3, 0.2, 0.5, true),
      kayalik: tri({ vertexColors: true, color: C(6.7, 6.9, 7) }, kaya, 9, 0.4), arazi: tri({ vertexColors: true, roughness: 1, color: C(5.0, 9.6, 17) }, toprak, 2.6, 0.4), yol: tri({ color: C(1.35, 2.1, 2.9), roughness: 1 }, toprak, 2.2, 0.4), genis: S({ map: genis, roughness: 1, color: C(0.62, 0.62, 0.58) }), yakin: S({ map: yakin, roughness: 1, color: C(...UT) }) };
  }, [T]);
}
/** Uydu renginin parlaklık ayarı (orta ve yakın ağ aynı) */
const UT: P3 = [0.5, 0.5, 0.45];
export type Mats = ReturnType<typeof useMats>;
const ciz = (b: Kovalar) => (Object.keys(b) as Kova[]).filter((k) => !b[k].empty).map((k) => ({ k, g: b[k].geo() }));
type Parca = ReturnType<typeof ciz>;
const Kutle = ({ L, m, y }: { L: Parca; m: Mats; y?: boolean }) => <>{L.map(({ k, g }) => <mesh key={k} geometry={g} material={y && k === 'tas' ? m.tasY : y && k === 'beton' ? m.betonY : m.k[k]} />)}</>;

/* ===================== arazi ===================== */
export function Arazi({ m, low }: { m: Mats; low: boolean }) {
  const G = useMemo(() => {
    const U = (x: number, z: number): [number, number] => [x / 40000 + 0.5, 0.5 - z / 40000], V = (x: number, z: number): [number, number] => [x / 3600 + 0.5, 0.5 - z / 3600], A = { x0: -480, x1: 480, z0: -480, z1: 500 }, B = { x0: 920, x1: 1780, z0: -1780, z1: -940 }, ic = (r: typeof A, x: number, z: number, p: number) => x > r.x0 + p && x < r.x1 - p && z > r.z0 + p && z < r.z1 - p;
    const far = gridMesh(axis(UZAK, UZAK.x0), axis(UZAK, UZAK.z0), (x, z) => sample(UZAK, x, z) - (abs(x) < 2100 && abs(z) < 2100 ? 16 : 0), (x, z) => abs(x) < 1440 && abs(z) < 1440, U), mid = gridMesh(axis(ORTA, ORTA.x0), axis(ORTA, ORTA.z0), terrainY, (x, z) => ic(A, x, z, 24) || ic(B, x, z, 24), V);
    const c = new THREE.Color(), yakin = (r: typeof A, st: number) => { const q = (a: number, b: number) => Array.from({ length: Math.round((b - a) / st) + 1 }, (_, i) => a + i * st), g = gridMesh(q(r.x0, r.x1), q(r.z0, r.z1), terrainY, () => false, () => [0, 0]), p = g.attributes.position, n = g.attributes.normal, k = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), u = min(1023, Math.max(0, ((x / 3600 + 0.5) * 1024) | 0)), v = min(1023, Math.max(0, ((z / 3600 + 0.5) * 1024) | 0)), o = (v * 1024 + u) * 4, d = m.uydu; c.setRGB(d[o] / 255, d[o + 1] / 255, d[o + 2] / 255, THREE.SRGBColorSpace); let R = c.r * UT[0], Y = c.g * UT[1], M = c.b * UT[2];
        const ny = n.getY(i), dik = sm(0.84, 0.62, ny), dere = nehir(x, z), kiyi = sm(RIVER.half + 16, RIVER.half + 2, dere.d), kum: P3 = dere.yan > 0 ? [0.4, 0.33, 0.22] : [0.3, 0.26, 0.16], ot = sm(0.1, 0.6, n2(x / 31, z / 27)) * sm(230, 60, dere.d) * 0.42 * (1 - dik) * (dere.yan > 0 ? 1 : 0.5), t = 0.9 + 0.2 * n2(x / 7, z / 7); const mix = (a: number, b: number, f: number) => a + (b - a) * f;
        R = mix(mix(mix(R, 0.13, ot), 0.46, dik), kum[0], kiyi); Y = mix(mix(mix(Y, 0.17, ot), 0.38, dik), kum[1], kiyi); M = mix(mix(mix(M, 0.05, ot), 0.27, dik), kum[2], kiyi); k[i * 3] = R * t; k[i * 3 + 1] = Y * t; k[i * 3 + 2] = M * t; }
      g.setAttribute('color', new THREE.BufferAttribute(k, 3)); return g; };
    const yol = ROADS.map((L) => { const p: number[] = [], ix: number[] = [], S: [number, number, number, number][] = []; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 3); for (let k = 0; k <= n; k++) S.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); }
      S.forEach(([x, z, ux, uz], i) => { for (let j = 0; j <= 6; j++) { const w = ((j - 3) / 3) * (ROAD_W / 2) * (1 + 0.05 * n2(i * 0.4, j)), X = x - uz * w, Z = z + ux * w; p.push(X, terrainY(X, Z) + (j === 0 || j === 6 ? -0.25 : 0.3), Z); if (i && j) { const a = i * 7 + j; ix.push(a, a - 1, a - 7, a - 1, a - 8, a - 7); } } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY(10) < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); } return g; });
    return { far, mid, a: yakin(A, low ? 8 : 5), b: yakin(B, low ? 14 : 10), yol };
  }, [low, m]);
  return <group userData={{ noCast: true }}><mesh geometry={G.a} material={m.arazi} /><mesh geometry={G.b} material={m.arazi} />{G.yol.map((g, i) => <mesh key={i} geometry={g} material={m.yol} />)}<mesh geometry={G.mid} material={m.yakin} /><mesh geometry={G.far} material={m.genis} /></group>;
}
/** Mesafe sisi: uzaklığı bakış yüksekliğine göre değişir */
export function Haze({ far }: { far: (y: number) => number }) {
  const ref = useRef<THREE.Fog>(null);
  useFrame(({ camera }) => { const f = ref.current; if (!f) return; f.far += (far(camera.position.y) - f.far) * 0.05; f.near = f.far * 0.04; });
  return <fog ref={ref} attach="fog" args={['#dcdcd2', 100, 9000]} />;
}
/** Dicle ve yükselen göl: tek yüzey, arazi keser */
export function Su({ level }: { level: { y: number } }) {
  const ref = useRef<THREE.Mesh>(null);
  const { mat, u } = useMemo(() => { const u = { t: { value: 0 } }, mat = new THREE.MeshStandardMaterial({ color: '#47695a', roughness: 0.12, metalness: 0.05 });
    mat.onBeforeCompile = (sh) => { sh.uniforms.uT = u.t; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uT;\n${NOISE}\nfloat dalga(vec2 p){return pn(vec3(p*.35-vec2(uT*.5,uT*.2),uT*.2))*.65+pn(vec3(p*1.3-vec2(uT*.9,0.),uT*.4+7.))*.35;}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float uz = length(vW-cameraPosition), sd = .16/(1.+uz*.012); vec2 e = vec2(.25,0.); float a0 = dalga(vW.xz); vec3 wn = normalize(vec3((a0-dalga(vW.xz+e))*sd*4.,1.,(a0-dalga(vW.xz+e.yx))*sd*4.)); normal = normalize((viewMatrix*vec4(wn,0.)).xyz);`); }; return { mat, u }; }, []);
  const A = useMemo(() => [new THREE.Color('#4d6b55'), new THREE.Color('#2f7f8c')] as const, []);
  useFrame((_, dt) => { u.t.value += min(dt, 0.05); if (ref.current) ref.current.position.y = level.y; mat.color.lerpColors(A[0], A[1], sm(5, 50, level.y)); });
  return <mesh ref={ref} rotation-x={-PI / 2} material={mat} userData={{ noCast: true }}><planeGeometry args={[40000, 40000]} /></mesh>;
}

/* ===================== yapılar ===================== */
export function Yapilar({ m, low, tasindi, yeni }: { m: Mats; low: boolean; tasindi: boolean; yeni: boolean }) {
  const G = useMemo(() => { const s = kovalar(), e = kovalar(), y = kovalar(), K = kayalik(low); eskiKopru(s); yeniKopru(s); kaleUstu(s); magaralar(s, K); const agac = asagiKent(s, low); eskiYapilar(e); kulturPark(y); meydan(y); return { s: ciz(s), e: ciz(e), y: ciz(y), kaya: K.g, agac }; }, [low]);
  return <group><mesh geometry={G.kaya} material={m.kayalik} /><Kutle L={G.s} m={m} /><group visible={!tasindi}><Kutle L={G.e} m={m} /></group><group visible={yeni}><Kutle L={G.y} m={m} /></group><Agaclar low={low} kent={G.agac} /></group>;
}
export function Turbe({ m }: { m: Mats }) { const L = useMemo(() => { const b = kovalar(); turbe(b); return ciz(b); }, []); return <Kutle L={L} m={m} y />; }
export function Tasiyici({ m }: { m: Mats }) {
  const G = useMemo(() => { const b = kovalar(); tasiyici(b); const t = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 14); t.rotateZ(PI / 2); return { L: ciz(b), t, w: tekerler().map((p) => ({ p, s: [1, 1, 1] as P3, r: [0, 0, 0] as P3 })), mat: new THREE.MeshStandardMaterial({ color: '#1c1c1d', roughness: 0.85 }) }; }, []);
  return <><Kutle L={G.L} m={m} y /><Inst geo={G.t} mat={G.mat} list={G.w} /></>;
}

/* ===================== bitki ===================== */
const KAVAK: TreeSpec = { h: 2.2, r: 0.14, card: 0.72, bark: '#8a8070', cols: ['#6c8a42', '#789650', '#5f7d3a'], blobs: [[0, 5, 0, 1.05, 3], [0, 8.6, 0, 0.75, 2.6]] };
const CALI: TreeSpec = { h: 0.3, r: 0.05, card: 0.42, cols: ['#7d8a4a', '#8a9455', '#6d7c40'], blobs: [[0, 0.6, 0, 0.7, 0.5]] };
type Yer = { p: P3; s: P3; r: P3 };
function Agaclar({ low, kent }: { low: boolean; kent: [number, number][] }) {
  const G = useMemo(() => { const r = rng(61), T: Yer[] = [], K: Yer[] = [], C: Yer[] = [], O: Yer[] = [], put = (L: Yer[], x: number, z: number, s: number) => L.push({ p: [x, terrainY(x, z) - 0.08, z], s: [s, s * (0.85 + r() * 0.35), s], r: [0, r() * 6.3, 0] });
    const bos = (x: number, z: number, p: number) => ROADS.every((L) => nearestOn(L, x, z).d > ROAD_W / 2 + p) && hypot(x - TOMB0[0], z - TOMB0[1]) > 24 + p && hypot(x - PAD[0], z - PAD[1]) > MEYDAN.r + p && hypot(x - HAMAM0[0], z - HAMAM0[1]) > 14 && hypot(x - ZAVIYE0[0], z - ZAVIYE0[1]) > 19 && hypot(x - KEMER_UCU[0] - 8, z - KEMER_UCU[1]) > 32;
    for (const [x, z] of kent) put(r() < 0.6 ? T : K, x, z, 0.55 + r() * 0.45);
    for (let i = 0; i < 2400; i++) { const x = -470 + r() * 940, z = -470 + r() * 500, q = nehir(x, z); if (q.yan < 0 || q.d < RIVER.half + 9 || !bos(x, z, 4)) continue; const bahce = sm(0.05, 0.45, n2(x / 70 + 3, z / 60)) * sm(-250, -40, x) + sm(28, 9, q.d - RIVER.half) * 0.35, yol = nearestOn(GEZI, x, z).d; if (r() < bahce * (yol < 16 ? 0.1 : 0.45) && T.length + K.length < (low ? 260 : 520)) put(r() < 0.55 ? T : K, x, z, 0.5 + r() * 0.5); else if (C.length < 420) put(C, x, z, 0.35 + r() * 0.65); }
    for (let i = 0; i < 260; i++) { const x = 1040 + r() * 260, z = -1390 + r() * 260; if (bos(x, z, 2)) put(C, x, z, 0.5 + r() * 0.8); }
    for (let i = 0; i < 90; i++) { const x = 1380 + r() * 340, z = -1680 + r() * 300; if (Object.values(YENI).every((p) => hypot(x - p[0], z - p[1]) > 34)) put(T, x, z, 0.25 + r() * 0.2); }
    for (let i = 0; i < 9000 && O.length < (low ? 1800 : 5200); i++) { const park = r() < 0.35, w = GEZI[(r() * GEZI.length) | 0], x = park ? PAD[0] + (r() - 0.5) * 200 : w[0] + (r() - 0.5) * 190, z = park ? PAD[1] + 20 + (r() - 0.5) * 180 : w[1] + (r() - 0.5) * 150; if (!bos(x, z, 0) || nehir(x, z).d < RIVER.half + 10 || (!park && nehir(x, z).yan < 0) || icinde(KAYA, x, z)) continue; put(O, x, z, 0.7 + r() * 0.8); }
    const p: number[] = [], n: number[] = [], c: number[] = []; for (let i = 0; i < 34; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 0.75, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.12 + r() * 0.2, e = Math.cos(a) * h * 0.45, f = Math.sin(a) * h * 0.45, w = 0.012; p.push(x - w, 0, z, x + w, 0, z, x + e, h, z + f); for (let k = 0; k < 3; k++) { n.push(0, 1, 0); c.push(...(k < 2 ? [0.2, 0.17, 0.07] : [0.52, 0.42, 0.2])); } }
    const ot = new THREE.BufferGeometry(); ot.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ot.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); ot.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const k = low ? 34 : 70;
    return { T, K, C, O, ot, mat: leafMat(), otM: new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 }), g: [makeTree(PLANE, k, 3), makeTree(KAVAK, k, 4), makeTree(CALI, 12, 5)] as const }; }, [low, kent]);
  return <><Inst geo={G.g[0]} mat={G.mat} list={G.T} /><Inst geo={G.g[1]} mat={G.mat} list={G.K} /><Inst geo={G.g[2]} mat={G.mat} list={G.C} noCast /><Inst geo={G.ot} mat={G.otM} list={G.O} noCast /></>;
}
