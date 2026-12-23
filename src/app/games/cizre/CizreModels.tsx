/** Kırmızı Medrese — malzemeler ve sahne: gerçek arazi, yapı, şehir ve bitkiler. Kütleler yapi.ts'te. */
import { useMemo } from 'react';
import * as THREE from 'three';
import { useLoader } from '@react-three/fiber';
import { n2, rng, sample, sm } from '../shared/grid';
import { Inst, axis, gridMesh, tri } from '../shared/stonekit';
import { leafMat, makeTree, type TreeSpec } from '../shared/trees';
import type { P3 } from '../shared/archgeo';
import { AVLU, GENIS, INIS, ORTA, UZAK, YATAK, YOLLAR, kutle, natural } from './site';
import { KALDIRIM, SAKSI, kovalar, medrese, sehir, yolda, type Kova, type Kovalar, type Yer } from './yapi';
const { PI, abs, cos, hypot, max, min, sin } = Math;
/** Güneş: yapı ekseninde güneydoğu (gerçek kuzeye göre yaklaşık 150°), öğleden önce */
export const SUN_DIR = new THREE.Vector3(0.62, 0.72, 0.5).normalize();
const FILES = ['cizre/tugla', 'cizre/bazalt', 'cizre/doseme', 'diyarbakir/toprak', 'mardin/kesme', 'cizre/uydu-genis', 'cizre/uydu-yakin'] as const;
const UT: P3 = [0.62, 0.66, 0.64];
function tuval(w: number, h: number, ciz: (g: CanvasRenderingContext2D) => void) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
/** Mescit halısı: kiremit rengi, koyu yeşil çizgili saf düzeni */
const haliDoku = () => tuval(512, 512, (g) => { const r = rng(3); g.fillStyle = '#a63a22'; g.fillRect(0, 0, 512, 512); for (const y of [0, 256]) { g.fillStyle = '#1f3f42'; g.fillRect(0, y + 8, 512, 26); g.fillStyle = '#c98a4a'; g.fillRect(0, y + 38, 512, 5); g.fillRect(0, y - 1, 512, 5); for (let i = 0; i < 16; i++) { g.save(); g.translate(16 + i * 32, y + 21); g.rotate(PI / 4); g.fillRect(-5, -5, 10, 10); g.restore(); } } for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,0,0' : '255,190,150'},${r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2, 3); } });
/** Oda halısı: kırmızı, göbekli */
const haliKDoku = () => tuval(512, 512, (g) => { const r = rng(5); g.fillStyle = '#7a1a1e'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#c59a58'; g.lineWidth = 5; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(64 + i * 128, 64 + j * 128); g.rotate(PI / 4); g.strokeRect(-34, -34, 68, 68); g.fillStyle = (i + j) % 2 ? '#27343f' : '#a5432e'; g.fillRect(-22, -22, 44, 44); g.fillStyle = '#d9b67a'; g.fillRect(-7, -7, 14, 14); g.restore(); } for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '20,0,0' : '255,200,160'},${r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2, 3); } });

export function useMats() {
  const T = useLoader(THREE.TextureLoader, FILES.map((n) => `/${n}.webp`));
  return useMemo(() => {
    const [tugla, bazalt, doseme, toprak, kesme, genis, yakin] = T.map((x, i) => { x.wrapS = x.wrapT = i > 4 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; x.anisotropy = 8; x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; return x; });
    const C = (r: number, g: number, b: number) => new THREE.Color(r, g, b), S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...o }), c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(yakin.image as CanvasImageSource, 0, 0, 1024, 1024);
    return { uydu: g.getImageData(0, 0, 1024, 1024).data,
      k: { tugla: tri({ color: C(0.95, 1.02, 1.0), side: THREE.DoubleSide }, tugla, 1.9, 0.3), bazalt: tri({ color: C(0.9, 0.9, 0.92), roughness: 0.85 }, bazalt, 2.8, 0.3), doseme: tri({ color: C(0.85, 0.86, 0.9), roughness: 0.8 }, doseme, 3.6, 0.3), acik: tri({ color: C(0.62, 0.59, 0.54) }, doseme, 3.2, 0.25, 0.55), siva: S({ color: '#d3cab9', side: THREE.DoubleSide }), dam: tri({ color: C(0.72, 0.92, 1.12) }, toprak, 4, 0.35, 0.5), tas: tri({ color: C(0.66, 0.6, 0.5), side: THREE.DoubleSide }, kesme, 5, 0.3, 0.75), ahsap: S({ color: '#5b3623', roughness: 0.6 }), hali: S({ map: haliDoku(), roughness: 1 }), haliK: S({ map: haliKDoku(), roughness: 1 }), demir: S({ color: '#1c1d1f', roughness: 0.55, metalness: 0.35 }), isik: new THREE.MeshBasicMaterial({ color: '#dfe8ea' }), yesil: S({ color: '#1f6a45', roughness: 0.75, side: THREE.DoubleSide }), altin: S({ color: '#b8923f', roughness: 0.35, metalness: 0.7 }), cim: tri({ color: C(1.2, 3.2, 2.0), roughness: 1 }, toprak, 2.6, 0.5), toprak: tri({ color: C(1.3, 1.7, 2.1), roughness: 1 }, toprak, 1.6, 0.4), su: S({ color: '#35565c', roughness: 0.08, metalness: 0.25 }), ev: S({ vertexColors: true }) } satisfies Record<Kova, THREE.Material>,
      arazi: tri({ vertexColors: true, roughness: 1, color: C(5, 9.6, 17) }, toprak, 2.6, 0.4), genis: S({ map: genis, roughness: 1, color: C(...UT) }), yakin: S({ map: yakin, roughness: 1, color: C(...UT) }), yol: S({ color: '#8d8880', roughness: 0.95 }) };
  }, [T]);
}
export type Mats = ReturnType<typeof useMats>;
const ciz = (b: Kovalar) => (Object.keys(b) as Kova[]).filter((k) => !b[k].empty).map((k) => ({ k, g: b[k].geo() }));
const mix = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const OT: P3 = [0.13, 0.2, 0.06], KURU: P3 = [0.32, 0.29, 0.14], TOP: P3 = [0.4, 0.33, 0.23];
const Y0 = sample(ORTA, 0, 0) - natural(0, 0);

export function Arazi({ m }: { m: Mats }) {
  const G = useMemo(() => {
    const R = 100, V = (x: number, z: number): [number, number] => [x / 12000 + 0.5, 0.5 - z / 12000];
    const far = gridMesh(axis(UZAK, UZAK.x0), axis(UZAK, UZAK.z0), (x, z) => sample(UZAK, x, z) - Y0 - (abs(x) < 6100 && abs(z) < 6100 ? 40 : 0), (x, z) => abs(x) < 5400 && abs(z) < 5400, (x, z) => [x / 40000 + 0.5, 0.5 - z / 40000]);
    const wide = gridMesh(axis(GENIS, GENIS.x0), axis(GENIS, GENIS.z0), (x, z) => sample(GENIS, x, z) - Y0 - (abs(x) < 1650 && abs(z) < 1650 ? 9 : 0), (x, z) => abs(x) < 1500 && abs(z) < 1500, V);
    const mid = gridMesh(axis(ORTA, ORTA.x0), axis(ORTA, ORTA.z0), (x, z) => natural(max(-1589, min(1589, x)), max(-1589, min(1589, z))) - (abs(x) < 90 && abs(z) < 90 ? 0.5 : 0), (x, z) => abs(x) < R - 25 && abs(z) < R - 25, V);
    const uydu = (x: number, z: number): P3 => { const u = ((x / 12000 + 0.5) * 1024) | 0, v = ((z / 12000 + 0.5) * 1024) | 0, o = (v * 1024 + u) * 4, d = m.uydu, c = new THREE.Color().setRGB(d[o] / 255, d[o + 1] / 255, d[o + 2] / 255, THREE.SRGBColorSpace); return [c.r * UT[0], c.g * UT[1], c.b * UT[2]]; };
    // yakın zemin: yapının ve mezar odası merdiveninin altı açık bırakılır
    const ek = (o: number[], e: number[]) => [...new Set([...o, ...e])].sort((a, b) => a - b), dizi = Array.from({ length: R + 1 }, (_, i) => -R + i * 2), xs = ek(dizi, [-14.3, 14.3, INIS.x0 - 0.1, INIS.x1 + 0.2, -4, 4, -2.6, 2.7]), zs = ek(dizi, [-18.6, 18.6, INIS.z - 0.6, INIS.z + 0.6, 22.8, 24.2, -10.3]);
    const near = gridMesh(xs, zs, natural, (x, z) => (x > -14.3 && x < 14.3 && z > -18.6 && z < 18.6) || (z > 18 && ((abs(x) < 4 && z < 22.8) || (abs(x) < 2.6 && z < 24.2))) || (x > INIS.x0 - 0.1 && x < INIS.x1 + 0.2 && abs(z - INIS.z) < 0.6), () => [0, 0]);
    { const p = near.attributes.position, k = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = hypot(x, z), t = sm(0, 0.7, n2(x / 7, z / 7) + 0.4 * n2(x / 2, z / 2)); let c = mix(OT, KURU, t * 0.6); c = mix(c, TOP, sm(36, 52, d) * 0.8); const v = 0.86 + 0.28 * n2(x / 3, z / 3); c = mix([c[0] * v, c[1] * v, c[2] * v], uydu(x, z), sm(60, 95, d)); k.set(c, i * 3); } near.setAttribute('color', new THREE.BufferAttribute(k, 3)); }
    const [kx0, kx1, kz0, kz1] = KALDIRIM, kald = gridMesh(ek(dizi.filter((v) => v > kx0 && v < kx1), [kx0, kx1]), ek(dizi.filter((v) => v > kz0 && v < kz1), [kz0, kz1]), (x, z) => natural(x, z) + 0.04, () => false, () => [0, 0]);
    const yol = YOLLAR.map(([w, L]) => { const p: number[] = [], ix: number[] = [], S: number[][] = []; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.ceil(l / 5); for (let k = 0; k <= n; k++) S.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); }
      S.forEach(([x, z, ux, uz], i) => { for (let j = 0; j <= 4; j++) { const q = ((j - 2) / 4) * w, X = x - uz * q, Z = z + ux * q, ust = X > kx0 && X < kx1 && Z > kz0 && Z < kz1; p.push(X, natural(X, Z) + (ust ? -0.3 : j === 0 || j === 4 ? 0.02 : 0.09), Z); if (i && j) { const a = i * 5 + j; ix.push(a, a - 1, a - 5, a - 1, a - 6, a - 5); } } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY(7) < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); } return g; });
    return { far, wide, mid, near, yol, kald };
  }, [m]);
  return <group userData={{ noCast: true }}><mesh geometry={G.near} material={m.arazi} /><mesh geometry={G.kald} material={m.k.acik} />{G.yol.map((g, i) => <mesh key={i} geometry={g} material={m.yol} />)}<mesh geometry={G.mid} material={m.yakin} /><mesh geometry={G.wide} material={m.yakin} /><mesh geometry={G.far} material={m.genis} /></group>;
}
export function Yapilar({ m, low }: { m: Mats; low: boolean }) {
  const G = useMemo(() => { const b = kovalar(), u = kovalar(); medrese(b); sehir(u, low); return { b: ciz(b), u: ciz(u) }; }, [low]);
  return <><group>{G.b.map(({ k, g }) => <mesh key={k} geometry={g} material={m.k[k]} />)}</group><group userData={{ noCast: true }}>{G.u.map(({ k, g }) => <mesh key={k} geometry={g} material={m.k[k]} />)}</group>
    {([[-5, 2.7, 15.4, 9, 7], [0, 2.7, 15.4, 9, 7], [5, 2.7, 15.4, 9, 7], [0.14, 2.9, 21.4, 7, 6], [0.9, -1.1, 21.4, 5, 5], [-11, 2.6, 13.6, 6, 6], [10.85, 2.5, 13, 5, 7], [-11.3, 2.6, -0.75, 4, 6]] as const).map(([x, y, z, I, d], i) => (!low || i < 7) && <pointLight key={i} position={[x, y, z]} color="#ffd9a6" intensity={I} distance={d} decay={1.6} />)}</>;
}

const AKASYA: TreeSpec = { h: 2.4, r: 0.14, card: 0.8, bark: '#6d604c', cols: ['#5b7a3a', '#668645', '#4f6c33'], blobs: [[0, 4.2, 0, 1.6, 1.3], [0.9, 3.6, 0.3, 1.1, 0.9], [-0.9, 3.7, -0.4, 1.1, 0.95]] };
const YUVARLAK: TreeSpec = { h: 0.15, r: 0.03, card: 0.26, cols: ['#3f6632', '#4b7439', '#375a2c'], blobs: [[0, 0.42, 0, 0.36, 0.36]] };
const CALI: TreeSpec = { h: 0.2, r: 0.04, card: 0.34, cols: ['#5f7f3a', '#7a8f46', '#4e6d33'], blobs: [[0, 0.42, 0, 0.5, 0.38]] };
export function Bitki({ low }: { low: boolean }) {
  const G = useMemo(() => { const r = rng(61), Z: Yer[] = [], K: Yer[] = [], C: Yer[] = [], O: Yer[] = [], put = (L: Yer[], x: number, z: number, s: number, y: number) => L.push({ p: [x, y - 0.04, z], s: [s, s * (0.88 + r() * 0.24), s], r: [0, r() * 6.3, 0] });
    for (const [x, z, s] of [[-24, -14, 1.1], [-26, 3, 1.25], [-23, 17, 1.05], [-12, 31, 1.2], [6, 33, 1], [-6, -25.5, 1.1], [9, -26, 1.2], [25, -20, 1.15], [27.5, 27, 1.1]] as const) put(Z, x, z, s, natural(x, z));
    for (let i = 0; i < 900 && Z.length < (low ? 50 : 150); i++) { const x = (r() - 0.5) * 640, z = (r() - 0.5) * 640; if (hypot(x, z) < 45 || n2(x / 50, z / 50) < 0.05 || yolda(x, z, 2)) continue; put(Z, x, z, 0.9 + r() * 0.8, natural(x, z)); }
    for (const [x, z] of SAKSI) put(K, x, z, 0.95, 0.38); for (let i = 0; i < 16; i++) { const x = YATAK.x0 + 0.3 + r() * (YATAK.x1 - YATAK.x0 - 0.6), z = r() < 0.5 ? YATAK.z0 + 0.35 : YATAK.z1 - 0.35; put(C, x, z, 0.4 + r() * 0.3, 0.06); }
    for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = 21 + r() * 16, x = cos(a) * d * 0.8, z = sin(a) * d; if (kutle(x, z, 1.5) || x > 13) continue; put(C, x, z, 0.6 + r() * 0.7, natural(x, z)); }
    const ici = (x: number, z: number) => x > AVLU.x0 + 0.3 && x < 13.4 && z > -17.8 && z < -10.5;
    for (let i = 0; i < 30000 && O.length < (low ? 1500 : 6500); i++) { const ic = r() < 0.22, x = ic ? -7.4 + r() * 20.6 : -30 + r() * 44, z = ic ? -17.7 + r() * 7.1 : -32 + r() * 68; if (ic ? !ici(x, z) : kutle(x, z, 0.25) || (abs(z - INIS.z) < 1 && x > 3 && x < 8)) continue; if (!ic && n2(x / 4, z / 4) + r() < 0.35) continue; put(O, x, z, 0.8 + r() * 0.7, ic ? -0.06 : natural(x, z)); }
    const p: number[] = [], n: number[] = [], c: number[] = []; for (let i = 0; i < 40; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 0.7, x = cos(a) * d, z = sin(a) * d, h = 0.05 + r() * 0.15, w = 0.009, e = cos(a) * h * 0.7, f = sin(a) * h * 0.7, t = r() * PI, wx = cos(t) * w, wz = sin(t) * w, s = i % 2 ? 1 : -1; p.push(x - wx * s, 0, z - wz * s, x + wx * s, 0, z + wz * s, x + e, h, z + f); for (let k = 0; k < 3; k++) { n.push(0, 1, 0); c.push(...(k < 2 ? [0.07, 0.15, 0.03] : [0.2, 0.34, 0.09])); } }
    const ot = new THREE.BufferGeometry(); ot.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ot.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); ot.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    return { Z, K, C, O, ot, mat: leafMat(), otM: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), g: [makeTree(AKASYA, low ? 26 : 46, 3), makeTree(YUVARLAK, 34, 5), makeTree(CALI, 14, 5)] as const }; }, [low]);
  return <><Inst geo={G.g[0]} mat={G.mat} list={G.Z} /><Inst geo={G.g[1]} mat={G.mat} list={G.K} /><Inst geo={G.g[2]} mat={G.mat} list={G.C} noCast /><Inst geo={G.ot} mat={G.otM} list={G.O} noCast /></>;
}
