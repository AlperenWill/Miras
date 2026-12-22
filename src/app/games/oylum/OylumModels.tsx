/** Oylum Höyük — malzemeler ve sahne: gerçek araziden ova, kodla kurulan höyük, Kuzeybatı Alan, köy ve zeytinlikler. Kütleler yapi.ts'te. */
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { n2, rng, sample, sm } from '../shared/grid';
import { Inst, axis, gridMesh, pebble, tri } from '../shared/stonekit';
import { leafMat, makeTree, type TreeSpec } from '../shared/trees';
import { ScanModel } from '../shared/ScanModel';
import type { P3 } from '../shared/archgeo';
import { ALAN, CUTS, EVLER, ORTA, PATIKA, SONDAJ, TABAN, UZAK, YOLLAR, groundY, kazi, kenar, natural, nearestOn, type Tur, type V2 } from './site';
import { BAZ, bazilika, gerecler, giris, kovalar, koy, ortuler, saray, taslar, type Kova, type Kovalar, type Yer } from './yapi';
const { PI, abs, cos, hypot, max, min, sin } = Math;
export const SUN_DIR = new THREE.Vector3(-0.62, 0.6, -0.42).normalize();
const FILES = ['diyarbakir/toprak', 'mardin/dos', 'oylum/uydu-genis', 'oylum/uydu-yakin'] as const;
const UT: P3 = [0.5, 0.58, 0.58];

/** Kerpiç örgü: 4 sıra uzunluk, 12 sıra yükseklik = 1,6 m (kerpiçler yaklaşık 40 × 40 × 12 cm) */
function kerpicDoku() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d')!, r = rng(8); g.fillStyle = '#a58b70'; g.fillRect(0, 0, 1024, 1024); const h = 1024 / 12;
  for (let j = 0; j < 12; j++) for (let i = -1; i < 5; i++) { const v = 0.88 + r() * 0.17, x = i * 256 + (j % 2) * 128 + r() * 8, y = j * h; g.fillStyle = `rgb(${(172 * v) | 0},${(136 * v) | 0},${(106 * v) | 0})`; g.beginPath(); g.roundRect(x + 5, y + 4, 244 - r() * 8, h - 8, 16); g.fill(); }
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, R = 30 + r() * 110, q = g.createRadialGradient(x, y, 0, x, y, R), k = r() < 0.6 ? '172,142,112' : '96,72,54'; q.addColorStop(0, `rgba(${k},${k[0] === '9' ? 0.04 + r() * 0.1 : 0.1 + r() * 0.3})`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  for (let i = 0; i < 16000; i++) { g.fillStyle = r() < 0.5 ? `rgba(60,40,25,${r() * 0.16})` : `rgba(235,215,185,${r() * 0.16})`; const s = 1 + r() * 5; g.fillRect(r() * 1024, r() * 1024, s * (1 + r() * 2), s); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
/** Kazı kesiti: dik yüzlerde kat kat toprak bantları */
function kesitli(m: THREE.MeshStandardMaterial) {
  const o = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { o.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 gn = normalize(cross(dFdx(vW), dFdy(vW))); float dik = smoothstep(.75,.35,abs(gn.y)); float yy = vW.y + pn(vec3(vW.xz*.35,1.))*.5 + pn(vW*1.6)*.12;
float k1 = pn(vec3(yy*2.6,3.,7.)), k2 = pn(vec3(yy*9.,11.,2.)), kul = smoothstep(.72,.8,pn(vec3(yy*1.7,vW.x*.12,vW.z*.12)));
vec3 bant = mix(vec3(.78,.74,.7), vec3(1.2,1.12,1.02), k1)*(.86+.28*k2); bant = mix(bant, vec3(.5,.5,.52), kul*.6); diffuseColor.rgb *= mix(vec3(1.), bant, dik); }`); };
  const k = m.customProgramCacheKey(); m.customProgramCacheKey = () => k + 'kesit'; return m;
}
export function useMats() {
  const T = useLoader(THREE.TextureLoader, FILES.map((n) => `/${n}.webp`));
  return useMemo(() => {
    const [toprak, dos, genis, yakin] = T.map((x, i) => { x.wrapS = x.wrapT = i > 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; x.anisotropy = 8; x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; return x; });
    const C = (r: number, g: number, b: number) => new THREE.Color(r, g, b), S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...o }), kp = kerpicDoku();
    const kz = kesitli(tri({ vertexColors: true, roughness: 1, color: C(5, 9.6, 17) }, toprak, 1.7, 0.3)), c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(yakin.image as CanvasImageSource, 0, 0, 1024, 1024);
    return { uydu: g.getImageData(0, 0, 1024, 1024).data,
      k: { kerpic: S({ map: kp, bumpMap: kp, bumpScale: 3, vertexColors: true, roughness: 1 }), ust: kz, demir: S({ color: '#1d1e20', roughness: 0.5, metalness: 0.4 }), beyaz: S({ color: '#e4e3de', roughness: 0.6 }), ev: S({ vertexColors: true }), ortu: S({ vertexColors: true, color: '#e9e6dd', side: THREE.DoubleSide, roughness: 1 }), celik: S({ color: '#aeb3b6', roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }), cam: S({ color: '#26323b', roughness: 0.12, metalness: 0.3 }), panel: S({ color: '#1b2029', roughness: 0.3, metalness: 0.2 }), ahsap: S({ color: '#a58055' }), dosem: tri({ color: C(1.1, 1.05, 1) }, dos, 3, 0.35) } satisfies Record<Kova, THREE.Material>,
      arazi: tri({ vertexColors: true, roughness: 1, color: C(5, 9.6, 17) }, toprak, 2.6, 0.4), kazi: kz, genis: S({ map: genis, roughness: 1, color: C(...UT) }), yakin: S({ map: yakin, roughness: 1, color: C(...UT) }), yol: tri({ color: C(1.7, 2.7, 3.9), roughness: 1 }, toprak, 2.4, 0.4), asfalt: S({ color: '#6d6a66', roughness: 0.95 }), tas: tri({ color: C(0.5, 0.52, 0.55) }, dos, 1.4, 0.5), torba: S({ color: '#d5d1c5', roughness: 1 }) };
  }, [T]);
}
export type Mats = ReturnType<typeof useMats>;
const ciz = (b: Kovalar) => (Object.keys(b) as Kova[]).filter((k) => !b[k].empty).map((k) => ({ k, g: b[k].geo() }));

/* ===================== zemin ===================== */
const SAMAN: P3 = [0.36, 0.275, 0.15], ACIK: P3 = [0.43, 0.32, 0.215];
const RENK: Record<Tur, P3> = { dogal: SAMAN, taban: [0.43, 0.29, 0.195], duvar: [0.45, 0.33, 0.24], yanik: [0.42, 0.185, 0.105], kul: [0.23, 0.2, 0.18], siva: [0.6, 0.53, 0.44], cukur: [0.31, 0.21, 0.14] };
const mix = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Höyük yüzeyinin rengi: kuru ot, açık toprak ve patika */
function yuzey(x: number, z: number, ny: number): P3 { const t = sm(-0.15, 0.55, n2(x / 9, z / 9) + 0.5 * n2(x / 2.7, z / 2.7)), dik = sm(0.9, 0.72, ny), yol = nearestOn(PATIKA, x, z).d, v = 0.9 + 0.2 * n2(x / 5, z / 5); let c = mix(SAMAN, ACIK, max(t * 0.75, dik)); c = mix(c, [0.3, 0.255, 0.13], sm(0.1, 0.7, n2(x / 3.1 + 40, z / 3.1)) * 0.55 * sm(1.5, 3.5, yol)); c = mix(c, [0.56, 0.45, 0.33], sm(2.6, 1.7, yol) * (0.75 + 0.25 * sm(0.35, 0.1, abs(yol - 0.8)))); c = mix(c, [0.45, 0.33, 0.22], sm(9, 2, hypot(max(ALAN.x0 - x, 0, x - ALAN.x1), max(ALAN.z0 - z, 0, z - ALAN.z1))) * 0.7); return [c[0] * v, c[1] * v, c[2] * v]; }
const YAMA = [{ x0: ALAN.x0 - 4, x1: ALAN.x1 + 4, z0: ALAN.z0 - 4, z1: ALAN.z1 + 4 }, { x0: SONDAJ.x0 - 3, x1: SONDAJ.x1 + 2, z0: SONDAJ.z0 - 2, z1: SONDAJ.z1 + 3 }];
const aralik = (a: number, b: number, d: number) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d);
export function Arazi({ m, low }: { m: Mats; low: boolean }) {
  const G = useMemo(() => {
    const V = (x: number, z: number): [number, number] => [x / 3600 + 0.5, 0.5 - z / 3600], A = { x0: -240, x1: 240, z0: -260, z1: 260 }, ic = (r: typeof A, x: number, z: number, p = 0) => x > r.x0 + p && x < r.x1 - p && z > r.z0 + p && z < r.z1 - p;
    const far = gridMesh(axis(UZAK, UZAK.x0), axis(UZAK, UZAK.z0), (x, z) => sample(UZAK, x, z) - (abs(x) < 2100 && abs(z) < 2100 ? 14 : 0), (x, z) => abs(x) < 1440 && abs(z) < 1440, (x, z) => [x / 40000 + 0.5, 0.5 - z / 40000]), mid = gridMesh(axis(ORTA, ORTA.x0), axis(ORTA, ORTA.z0), natural, (x, z) => ic(A, x, z, 10), V);
    const st = low ? 4 : 2, near = gridMesh(aralik(A.x0, A.x1, st), aralik(A.z0, A.z1, st), natural, (x, z) => YAMA.some((r) => ic(r, x, z)), () => [0, 0]), c = new THREE.Color();
    { const p = near.attributes.position, n = near.attributes.normal, k = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), u = ((x / 3600 + 0.5) * 1024) | 0, v = ((z / 3600 + 0.5) * 1024) | 0, o = (v * 1024 + u) * 4, d = m.uydu; c.setRGB(d[o] / 255, d[o + 1] / 255, d[o + 2] / 255, THREE.SRGBColorSpace); const f = sm(-26, 4, kenar(x, z)), s = 0.9 + 0.2 * n2(x / 6, z / 6), q = mix([c.r * UT[0] * s, c.g * UT[1] * s, c.b * UT[2] * s], yuzey(x, z, n.getY(i)), f); k.set(q, i * 3); } near.setAttribute('color', new THREE.BufferAttribute(k, 3)); }
    const yama = YAMA.map((r) => { const d = low ? 0.4 : 0.25, nx = Math.round((r.x1 - r.x0) / d), nz = Math.round((r.z1 - r.z0) / d), X = Array.from({ length: nx + 1 }, (_, i) => r.x0 + ((r.x1 - r.x0) * i) / nx), Z = Array.from({ length: nz + 1 }, (_, i) => r.z0 + ((r.z1 - r.z0) * i) / nz), tur: Tur[] = [];
      // kenarda kaba ağla aynı yükseklik: çatlak kalmasın
      const lerp = (v: number, f: (q: number) => number) => { const a = Math.floor(v / st) * st, t = (v - a) / st; return f(a) * (1 - t) + f(a + st) * t; };
      const g = gridMesh(X, Z, (x, z) => { const ex = abs(x - r.x0) < 1e-6 || abs(x - r.x1) < 1e-6, ez = abs(z - r.z0) < 1e-6 || abs(z - r.z1) < 1e-6; if (ex || ez) { tur.push('dogal'); return ex ? lerp(z, (q) => natural(x, q)) : lerp(x, (q) => natural(q, z)); } const q = kazi(x, z, true); tur.push(q.t); return q.y; }, () => false, () => [0, 0]), p = g.attributes.position, n = g.attributes.normal, k = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = tur[i], v = 0.9 + 0.22 * n2(x / 1.9, z / 1.9); let q: P3 = t === 'dogal' ? yuzey(x, z, 1) : [RENK[t][0] * v, RENK[t][1] * v, RENK[t][2] * v]; if (t === 'dogal' && n.getY(i) < 0.8) q = RENK.taban; k.set(q, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(k, 3)); return g; });
    const yol = YOLLAR.map(([w, L]) => { const p: number[] = [], ix: number[] = [], S: number[][] = []; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.ceil(l / 5); for (let k = 0; k <= n; k++) S.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); }
      S.forEach(([x, z, ux, uz], i) => { for (let j = 0; j <= 4; j++) { const q = ((j - 2) / 4) * w * (1 + 0.06 * n2(i * 0.4, j)), X = x - uz * q, Z = z + ux * q; p.push(X, natural(X, Z) + (j === 0 || j === 4 ? -0.1 : 0.22), Z); if (i && j) { const a = i * 5 + j; ix.push(a, a - 5, a - 1, a - 1, a - 5, a - 6); } } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY(7) < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); } return { g, w }; });
    return { far, mid, near, yama, yol };
  }, [low, m]);
  return <group userData={{ noCast: true }}><mesh geometry={G.near} material={m.arazi} />{G.yol.map((y, i) => <mesh key={i} geometry={y.g} material={y.w > 5.5 ? m.asfalt : m.yol} />)}<mesh geometry={G.mid} material={m.yakin} /><mesh geometry={G.far} material={m.genis} /><group userData={{ kendiGolge: true }}>{G.yama.map((g, i) => <mesh key={i} geometry={g} material={m.kazi} />)}</group></group>;
}

/* ===================== yapılar ===================== */
export function Yapilar({ m, low }: { m: Mats; low: boolean }) {
  const G = useMemo(() => { const b = kovalar(), u = kovalar(); saray(b); ortuler(b); giris(b); gerecler(b); koy(u, low); bazilika(u); return { b: ciz(b), u: ciz(u), t: taslar(low), tas: [pebble(1), pebble(2), pebble(4)], torba: pebble(7) }; }, [low]);
  const T = useMemo(() => [0, 1, 2].map((k) => G.t.tas.filter((_, i) => i % 3 === k)), [G]);
  return <><group>{G.b.map(({ k, g }) => <mesh key={k} geometry={g} material={m.k[k]} />)}</group><group userData={{ noCast: true }}>{G.u.map(({ k, g }) => <mesh key={k} geometry={g} material={m.k[k]} />)}</group>{T.map((L, i) => <Inst key={i} geo={G.tas[i]} mat={m.tas} list={L} />)}<Inst geo={G.torba} mat={m.torba} list={G.t.torba} /></>;
}

/* ===================== kazılan katmanlar ===================== */
const KAP: [number, number][] = [[0, 0], [0.1, 0], [0.13, 0.03], [0.26, 0.2], [0.33, 0.4], [0.31, 0.58], [0.2, 0.72], [0.15, 0.78], [0.19, 0.86], [0.16, 0.86], [0.12, 0.78]];
/** Toprak yığınları kazdıkça alçalır; altından buluntu çıkar */
export function Katmanlar({ m, dug, ilerleme }: { m: Mats; dug: number[]; ilerleme: { dig: number; k: number } }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const G = useMemo(() => {
    const yigin = CUTS.map((c, k) => { const y0 = TABAN[c.k], N = 40, R = c.r, p: number[] = [], ix: number[] = [], col: number[] = [], M = 14; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * 2 * PI, f = j / M, r = R * f * (1 + 0.12 * n2(cos(a) * 1.4 + k * 7, sin(a) * 1.4)), x = cos(a) * r, z = sin(a) * r, h = (c.k === 1 ? 0.35 : 0.62) * (1 - f * f) + (1 - f) * (0.12 * n2(x * 2.6 + k, z * 2.6) + 0.06 * n2(x * 7, z * 7)); p.push(x, h - 0.03, z); const v = 0.9 + 0.2 * n2(x * 3, z * 3), t = RENK[k === 0 ? 'yanik' : k === 2 ? 'kul' : 'taban']; col.push(t[0] * v * 1.1, t[1] * v * 1.15, t[2] * v * 1.15); if (i && j) { const q = j * (N + 1) + i; ix.push(q, q - 1, q - N - 1, q - 1, q - N - 2, q - N - 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY(50) < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); } return { g, at: [c.heap[0], y0, c.heap[1]] as P3 }; });
    const kap = new THREE.LatheGeometry(KAP.map(([r, y]) => new THREE.Vector2(r, y)), 28), kase = new THREE.LatheGeometry([[0, 0.02], [0.05, 0], [0.12, 0.05], [0.15, 0.1], [0.14, 0.1], [0.1, 0.05], [0, 0.03]].map(([r, y]) => new THREE.Vector2(r, y)), 24), S = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide });
    return { yigin, kap, kase, p1: S('#a9754c'), p2: S('#8d5a3a'), ocak: S('#2c2520'), sehpa: S('#c9b38f') };
  }, []);
  useFrame(() => { refs.current.forEach((q, k) => { if (!q) return; const f = dug.includes(k) ? 1 : ilerleme.k === k ? min(1, ilerleme.dig) : 0; q.visible = f < 1; q.scale.set(1 - 0.25 * f, max(0.02, 1 - f), 1 - 0.25 * f); }); });
  const [h0, , h2, h3] = CUTS.map((c) => [c.heap[0], TABAN[c.k], c.heap[1]] as P3);
  return <group>
    {G.yigin.map((y, k) => <mesh key={k} ref={(q) => { refs.current[k] = q; }} geometry={y.g} material={m.kazi} position={y.at} />)}
    <group position={h0} visible={dug.includes(0)}><mesh geometry={G.kap} material={G.p2} position={[-0.7, 0.12, -0.5]} rotation-z={1.35} /><mesh geometry={G.kase} material={G.p1} position={[0.4, 0.04, 0.3]} /><mesh geometry={G.kase} material={G.p2} position={[0.75, 0.08, -0.1]} rotation-x={2.6} /></group>
    <group position={h2} visible={dug.includes(2)}><mesh material={G.sehpa} position={[0.5, 0.2, 0.1]} castShadow><boxGeometry args={[0.9, 0.4, 0.6]} /></mesh>
      <ScanModel name="kadin" tint="#b98a62">{(q) => <mesh geometry={q.geo} material={q.mat} position={[0.3, 0.4, 0.1]} rotation-y={1.2} scale={1.5} castShadow receiveShadow />}</ScanModel>
      <ScanModel name="boga" tint="#a87b57">{(q) => <mesh geometry={q.geo} material={q.mat} position={[0.72, 0.4, 0.12]} rotation-y={1.9} scale={1.35} castShadow receiveShadow />}</ScanModel>
      {[[-0.6, 0.5], [-0.9, -0.3], [-0.2, -0.9]].map(([x, z], i) => <mesh key={i} geometry={G.kase} material={i % 2 ? G.p1 : G.p2} position={[x, 0.02, z]} rotation-x={i * 1.3} />)}</group>
    <group position={h3} visible={dug.includes(3)}>{([[-0.8, -0.5, 1.15], [-0.15, -0.85, 1.3], [0.5, -0.75, 1]] as const).map(([x, z, s], i) => <mesh key={i} geometry={G.kap} material={i % 2 ? G.p1 : G.p2} position={[x, -0.12, z]} scale={s} rotation-z={(i - 1) * 0.08} />)}
      <mesh geometry={G.kap} material={G.p2} position={[0.85, 0.2, 0.1]} rotation-z={1.4} scale={0.8} /><mesh material={G.ocak} position={[-0.5, 0.02, 0.5]}><cylinderGeometry args={[0.42, 0.46, 0.1, 24]} /></mesh><mesh material={G.p2} position={[-0.5, 0.05, 0.5]} rotation-x={PI / 2}><torusGeometry args={[0.45, 0.08, 8, 28, 5]} /></mesh></group>
  </group>;
}

/* ===================== bitki ===================== */
const ZEYTIN: TreeSpec = { h: 1.1, r: 0.17, card: 0.95, bark: '#7a6a55', cols: ['#99a07c', '#a8ac8a', '#878e6a', '#b3b698'], blobs: [[0, 2.5, 0, 1.45, 1.1], [0.9, 2.2, 0.4, 0.95, 0.8], [-0.8, 2.3, -0.4, 1, 0.8]] };
const CALI: TreeSpec = { h: 0.2, r: 0.04, card: 0.34, cols: ['#7f8c4a', '#97995a', '#6f7f42'], blobs: [[0, 0.4, 0, 0.5, 0.35]] };
/** Zeytinlikler: havadan fotoğraftaki kuzey, batı ve doğu bahçeleri (dikdörtgenler, yaklaşık yer) */
const BAHCE: [number, number, number, number, number][] = [[-20, -285, 95, 62, 0.35], [-260, 30, 75, 100, 0.1], [-215, 175, 45, 40, 0.2], [270, -190, 85, 90, 0.05], [330, 190, 80, 90, 0.4], [-330, -210, 80, 70, 0], [80, 420, 130, 90, 0.2], [-120, 430, 90, 100, 0.1], [480, 0, 90, 130, 0], [-480, 150, 110, 120, 0.3], [150, -470, 120, 80, 0.1], [-420, 420, 120, 110, 0.2]];
export function Bitki({ low }: { low: boolean }) {
  const G = useMemo(() => { const r = rng(61), Z: Yer[] = [], U: Yer[] = [], C: Yer[] = [], O: Yer[] = [], yakinEv = (x: number, z: number, p: number) => EVLER.some(([a, b, c]) => abs(a - x) < c + p && abs(b - z) < c + p), yakinYol = (x: number, z: number, p: number) => YOLLAR.some(([w, L]) => nearestOn(L as V2[], x, z).d < w / 2 + p), put = (L: Yer[], x: number, z: number, s: number, y = natural(x, z)) => L.push({ p: [x, y - 0.05, z], s: [s, s * (0.85 + r() * 0.3), s], r: [0, r() * 6.3, 0] });
    for (const [cx, cz, a, b, t] of BAHCE) { const uzak = hypot(cx, cz) > 420, d = low ? 11 : uzak ? 9.5 : 7.5; for (let u = -a; u <= a; u += d) for (let v = -b; v <= b; v += d) { const x = cx + u * cos(t) - v * sin(t) + (r() - 0.5), z = cz + u * sin(t) + v * cos(t) + (r() - 0.5); if (r() < 0.07 || kenar(x, z) > -14 || hypot(x - BAZ.x, z - BAZ.z) < 48 || yakinEv(x, z, 4) || yakinYol(x, z, 2)) continue; put(uzak ? U : Z, x, z, 0.8 + r() * 0.45); } }
    for (const [x, z, a] of EVLER) if (hypot(x, z) < 420 && r() < (low ? 0.25 : 0.5)) { const X = x + (r() - 0.5) * 6 + (a + 3) * (r() < 0.5 ? -1 : 1), Q = z + (r() - 0.5) * 10; if (kenar(X, Q) < 0 && !yakinEv(X, Q, 1.5) && !yakinYol(X, Q, 1)) put(U, X, Q, 0.9 + r() * 0.8); }
    const bos = (x: number, z: number) => nearestOn(PATIKA, x, z).d > 1.8 && kenar(x, z) > -14 && kazi(x, z).t === 'dogal' && !(x > ALAN.x0 && x < ALAN.x1 && z > ALAN.z0 && z < ALAN.z1 && natural(x, z) > TABAN[3] + 0.3);
    for (let i = 0; i < 700 && C.length < (low ? 130 : 330); i++) { const x = -125 + r() * 255, z = -195 + r() * 340; if (n2(x / 24, z / 24) > -0.1 && bos(x, z)) put(C, x, z, 0.4 + r() * 0.8, groundY(x, z)); }
    for (let i = 0; i < 45000 && O.length < (low ? 2500 : 9000); i++) { const q = r(), w = PATIKA[(r() * PATIKA.length) | 0], [x, z] = q < 0.6 ? [w[0] + (r() - 0.5) * 40, w[1] + (r() - 0.5) * 40] : q < 0.8 ? [-64 + (r() - 0.5) * 80, -14 + (r() - 0.5) * 78] : [47 + (r() - 0.5) * 60, -10 + (r() - 0.5) * 60]; if (n2(x / 6, z / 6) + r() * 0.7 < 0.1 || !bos(x, z)) continue; put(O, x, z, 0.9 + r() * 0.9, groundY(x, z)); }
    const p: number[] = [], n: number[] = [], c: number[] = []; for (let i = 0; i < 40; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 0.7, x = cos(a) * d, z = sin(a) * d, h = 0.06 + r() * 0.2, w = 0.009, e = cos(a) * h * 0.7, f = sin(a) * h * 0.7, t = r() * PI, wx = cos(t) * w, wz = sin(t) * w; { const s = i % 2 ? 1 : -1; p.push(x - wx * s, 0, z - wz * s, x + wx * s, 0, z + wz * s, x + e, h, z + f); for (let k = 0; k < 3; k++) { n.push(0, 1, 0); c.push(...(k < 2 ? [0.24, 0.18, 0.085] : [0.52, 0.42, 0.22])); } } }
    const ot = new THREE.BufferGeometry(); ot.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ot.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); ot.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    return { Z, U, C, O, ot, mat: leafMat(), otM: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), g: [makeTree(ZEYTIN, low ? 26 : 48, 3), makeTree(ZEYTIN, low ? 14 : 20, 5), makeTree(CALI, 12, 5)] as const }; }, [low]);
  return <><Inst geo={G.g[0]} mat={G.mat} list={G.Z} noCast /><Inst geo={G.g[1]} mat={G.mat} list={G.U} noCast /><Inst geo={G.g[2]} mat={G.mat} list={G.C} noCast /><Inst geo={G.ot} mat={G.otM} list={G.O} noCast /></>;
}
