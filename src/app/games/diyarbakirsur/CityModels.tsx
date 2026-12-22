/**
 * Diyarbakır — şehir ve doğa: SRTM arazi, sokaklar, yapılar, camiler, Hevsel, Dicle, On Gözlü Köprü.
 * Sokak, sur ve anıt yerleri OpenStreetMap'ten (ODbL). OSM'de tek tek çizilmemiş ada içleri üretilmiş evlerle dolduruldu (kind 1);
 * cephe renkleri, kat sayıları ve sur dışındaki uzak mahalleler TEMSİLÎDİR (docs/DIYARBAKIR-SUR.md).
 */
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CYPRESS, PINE, PLANE, makeTree, type TreeSpec } from '../shared/trees';
import ufuk from './ufuk.json';
import { useFrame } from '@react-three/fiber';
import { BENCHES, BRIDGE, BUILDINGS, CHAINS, FIELDS, GRID, HEIGHTS, KECI_C, KECI_HALL, KECI_IN, LAMPS, NUR, PARK, RIVER_PTS, RIVER_W, ROADS, SUR_POLY, UB, WALLS, YK, bridgeY, inPoly, inSur, riverAt, riverYs, solid, terrain, type V2 } from './site';
import { Buf, Chunks, archFrame, face, type Frame, type Hole, type P3 } from '../shared/archgeo';
import { canvasTex, rng, type Mats } from './mats';
import { Parts } from './WallModels';

type Tier = 'low' | 'medium' | 'high';
export const SUN_DIR = new THREE.Vector3(-0.5, 0.62, 0.6).normalize();
const S2 = 4.4, { hypot, abs, max, min, floor, PI, sin, cos } = Math;

/* ===================== zemin ===================== */
const FINE = { x: -520, z: -740, w: 1840, h: 1680 }, WIDE = { x: GRID.x0, z: GRID.z0, w: (GRID.nx - 1) * GRID.s, h: (GRID.nz - 1) * GRID.s };
/** Zemin maskesi: R bazalt parke, G asfalt, B çim/bahçe, R+B tarla */
function mask(a: typeof FINE, W: number) {
  const c = document.createElement('canvas'), k = W / a.w; c.width = W; c.height = Math.round(a.h * k); const g = c.getContext('2d', { willReadFrequently: true })!, P = (p: V2[]) => { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo : g.moveTo).call(g, (x - a.x) * k, (z - a.z) * k)); };
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.lineJoin = g.lineCap = 'round';
  for (const w of WALLS) { P(w.st.map((s): V2 => [s.ox, s.oz])); g.strokeStyle = '#00006a'; g.lineWidth = 26 * k; g.stroke(); }   // sur dibinde seyrek yeşil
  P(SUR_POLY); g.fillStyle = '#dd0000'; g.fill();
  for (const f of FIELDS) { P(f.p); g.closePath(); g.fillStyle = f.k === 1 ? '#ff00ff' : '#0000c0'; g.fill(); }
  for (const f of PARK.grass) { P(f); g.closePath(); g.fillStyle = '#0000ff'; g.fill(); }
  for (const r of ROADS) { P(r.p); const q = r.p[floor(r.p.length / 2)], old = inSur(...q); if (!old && r.w >= 2.4) { g.strokeStyle = '#900000'; g.lineWidth = max(1.6, (r.w * 2 + 3) * k); g.stroke(); } }   // kaldırım
  for (const r of ROADS) { P(r.p); const q = r.p[floor(r.p.length / 2)], old = inSur(...q); g.strokeStyle = old ? '#ff0000' : r.w < 2.4 ? '#900000' : '#00ff00'; g.lineWidth = max(1.2, r.w * 2 * k); g.stroke(); }
  PARK.way.forEach((p, i) => { P(p); g.strokeStyle = '#ff0000'; g.lineWidth = (i ? 2.8 : 5.4) * k; g.stroke(); });
  return c;
}
let fineData: ImageData | null = null, wideData: ImageData | null = null;
/** Ot türü ve payı: artı biçilmiş çimen, eksi kuru ot; 0 yok */
const green = (x: number, z: number) => { const f = x > FINE.x && x < FINE.x + FINE.w && z > FINE.z && z < FINE.z + FINE.h, A = f ? FINE : WIDE, D = f ? fineData : wideData; if (!D) return 0; const i = floor(((x - A.x) / A.w) * D.width), j = floor(((z - A.z) / A.h) * D.height); if (i < 0 || j < 0 || i >= D.width || j >= D.height) return 0; const k = (j * D.width + i) * 4, d = D.data; if (d[k + 1] > 50 || (d[k] > 50 && d[k + 2] < 60)) return 0; const h = terrain(x, z); if (h < -30) { const v = riverAt(x, z); return v.d < RIVER_W / 2 + 30 && h < v.y + 0.25 ? 0 : 0.7; } const n = sin(x * 0.21 + sin(z * 0.13) * 2) * sin(z * 0.19 + 1.3) * 0.5 + 0.5; return d[k + 2] > 225 ? 1 : d[k + 2] > 60 ? -(0.12 + n * n * 0.4) : -(n * n * 0.42 + 0.05); };
/** Uydu görüntülerinin dünya karşılığı: [x0, z0, en, boy] (EOxCloudless 2016, CC BY 4.0) */
const KX = 111320 * cos((37.911 * PI) / 180), KZ = 110950, sat = (w: number, s: number, e: number, n: number) => [(w - 40.231) * KX, (37.911 - n) * KZ, (e - w) * KX, (n - s) * KZ], SAT = sat(40.215, 37.879, 40.26, 37.924), SATG = sat(40.06, 37.76, 40.402, 38.062), v4 = (q: number[]) => `vec4(${q.map((v) => v.toFixed(1)).join(',')})`;
const SAT_GLSL = `vec3 uyduR(vec2 p){ vec4 a=${v4(SAT)}, b=${v4(SATG)}; vec2 u=(p-a.xy)/a.zw, v=(p-b.xy)/b.zw; vec3 n=texture2D(sA,vec2(u.x,1.-u.y)).rgb, g=texture2D(sB,vec2(v.x,1.-v.y)).rgb*vec3(.86,1.02,1.06); float e=min(min(u.x,1.-u.x),min(u.y,1.-u.y)), e2=min(min(v.x,1.-v.x),min(v.y,1.-v.y)); return mix(mix(vec3(.24,.19,.125),g,smoothstep(0.,.06,e2)),n,smoothstep(0.,.05,e)); }`;
export function Ground({ tier, m: M }: { tier: Tier; m: Mats }) {
  const geo = useMemo(() => { const { x0, z0, s, nx, nz } = GRID, pos: number[] = [], ix: number[] = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) pos.push(x0 + i * s, HEIGHTS[j * nx + i], z0 + j * s);
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; ix.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }, []);
  const mat = useMemo(() => { const tx = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }, f = mask(FINE, tier === 'low' ? 1024 : 2048), w = mask(WIDE, 1024); fineData = f.getContext('2d')!.getImageData(0, 0, f.width, f.height); wideData = w.getContext('2d')!.getImageData(0, 0, w.width, w.height);
    const pave = canvasTex(512, 512, (g, r) => { g.fillStyle = '#3a3734'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 16; y++) { let x = -r() * 40; while (x < 512) { const wd = 34 + r() * 40, v = 0.85 + r() * 0.3, t = r() < 0.12 ? 12 : 0; g.fillStyle = `rgb(${(108 + t) * v | 0},${(104 + t * 0.7) * v | 0},${(99 + t * 0.4) * v | 0})`; for (const o of [0, 512]) g.fillRect(x + o + 1.5, y * 32 + 1.5, wd - 3, 29); x += wd; } } for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '20,18,16' : '170,165,155'},${0.08 + r() * 0.14})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); } });
    const grain = canvasTex(512, 512, (g, r) => { g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '130,130,130' : '250,250,250'},.16)`; g.beginPath(); g.ellipse(80 + r() * 350, 80 + r() * 350, 20 + r() * 50, 10 + r() * 40, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 9000; i++) { const v = r(), x = r() * 512, y = r() * 512, a = r() * 6.3, l = 2 + r() * 7; g.strokeStyle = v < 0.5 ? `rgba(60,60,60,${0.15 + r() * 0.25})` : `rgba(255,255,255,${0.15 + r() * 0.25})`; g.lineWidth = 0.8 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); } });
    const m = new THREE.MeshStandardMaterial({ roughness: 0.97 }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { mF: { value: tx(f) }, mW: { value: tx(w) }, tP: { value: pave }, tG: { value: grain }, sA: { value: M.t.uydu }, sB: { value: M.t['uydu-genis'] }, tC: { value: M.t.cim }, tT: { value: M.t.toprak }, tA: { value: M.t.asfalt } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = transformed;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform sampler2D mF, mW, tP, tG, sA, sB, tC, tT, tA;\n${SAT_GLSL}`).replace('#include <map_fragment>', `
// Keçi Burcu'nun salonuna taşan toprak çizilmez
if (vW.y > ${KECI_IN.y.toFixed(2)} && distance(vW.xz, vec2(520., 606.)) < 45.) { bool ic = false; ${KECI_HALL.map((a, i) => { const b = KECI_HALL[(i + 1) % KECI_HALL.length], n = (v: number) => v.toFixed(3); return Math.abs(b[1] - a[1]) < 1e-3 ? '' : `if ((vW.z < ${n(a[1])}) != (vW.z < ${n(b[1])}) && vW.x < ${n(a[0])} + (vW.z - ${n(a[1])}) * (${n((b[0] - a[0]) / (b[1] - a[1]))})) ic = !ic;`; }).join(' ')} if (ic) discard; }
vec2 p = vW.xz; float g1 = texture2D(tG, p/5.3).r, g2 = texture2D(tG, p/41.).r, g3 = texture2D(tG, p/230.).r, far = smoothstep(180., 1300., distance(cameraPosition, vW)); vec2 q = p + (vec2(g1, texture2D(tG, p.yx/6.1).r) - .75)*1.1;
vec2 uf = (q - vec2(${FINE.x}.,${FINE.z}.))/vec2(${FINE.w}.,${FINE.h}.), uw = (q - vec2(${WIDE.x}.,${WIDE.z}.))/vec2(${WIDE.w}.,${WIDE.h}.); vec4 k1 = texture2D(mF, vec2(uf.x,1.-uf.y)), k2 = texture2D(mW, vec2(uw.x,1.-uw.y));
vec3 k = (uf.x>.002&&uf.x<.998&&uf.y>.002&&uf.y<.998) ? k1.rgb : (uw.x>0.&&uw.x<1.&&uw.y>0.&&uw.y<1.) ? k2.rgb : vec3(0.);
vec3 st = uyduR(p); float sg = smoothstep(-.12, .12, (st.g-st.r)/(st.g+st.r+.02)), low = smoothstep(-20., -42., vW.y);
float lawn = smoothstep(.75,.95,k.b)*(1.-k.r), weed = clamp(max(k.b*.75, sg*.8)*(1.-k.r) + .25 + (g3-.72)*2.2 + (g2-.75)*2.4, 0., 1.);
vec3 cim = mix(texture2D(tC, p/2.6).rgb, texture2D(tC, p.yx/7.3).rgb, .4), top = mix(texture2D(tT, p/3.1).rgb, texture2D(tT, p.yx/8.7+.3).rgb, .45); float cl = dot(cim, vec3(.34)), tl = dot(top, vec3(.34));
vec3 dirt = mix(vec3(tl)*vec3(1.72,1.4,1.05), top*vec3(1.3,1.5,1.55), .4)*(.72+.45*g2), dry = cl*vec3(3.5,2.75,1.45)*(.65+.5*g2), grs = mix(vec3(cl), cim, .45)*vec3(1.75,1.85,1.35)*(.75+.4*g2);
vec3 yer = mix(dirt, dry, weed*.85); yer = mix(yer, grs, max(max(lawn, sg*weed*.8), smoothstep(-4.,-22.,vW.y)*.75)); yer = mix(yer, yer*st/max(dot(st,vec3(.34)),.02)*1.02, .35);
float row = .5+.5*sin(dot(p, vec2(.83,.55))*3.6); vec3 tarla = st*mix(vec3(1.), vec3(mix(1., .9+.2*row, 1.-smoothstep(40.,170.,distance(cameraPosition, vW))))*(.65+2.6*mix(tl,cl,sg)), 1.-far)*1.25; yer = mix(yer, tarla, max(k.r*k.b, low*(1.-lawn)*sg));
vec3 col = mix(yer, st*1.2, far*.85);
col = mix(col, mix(texture2D(tA, p/6.3).rgb, texture2D(tA, p.yx/9.7+.37).rgb, .5)*(.55+.28*g2), clamp(k.g*1.2,0.,1.)*(1.-far*.4)); float pv = k.r*(1.-k.b); col = mix(col, texture2D(tP, p/3.4).rgb*(.95+.42*g2)*mix(vec3(1.25,1.18,1.06), vec3(1.), smoothstep(.6,.95,k.r)), smoothstep(.25,.55,pv)*(1.-far*.4));
diffuseColor.rgb = col;`); }; return m; }, [tier, M]);
  return <mesh geometry={geo} material={mat} receiveShadow />;
}
/** Ufuk: 75 km'ye kadar gerçek yükseklikler (Karacadağ ve Dicle vadisi), uydu rengiyle; yalnız manzara */
export function Horizon({ m: M }: { m: Mats }) {
  const o = useMemo(() => { const { cx, cz, na, r } = ufuk, raw = atob(ufuk.h), h = new Int16Array(Uint8Array.from(raw, (c) => c.charCodeAt(0)).buffer), nr = r.length, pos: number[] = [], ix: number[] = [], x1 = GRID.x0 + (GRID.nx - 1) * GRID.s, z1 = GRID.z0 + (GRID.nz - 1) * GRID.s, ins = (x: number, z: number, e: number) => x > GRID.x0 + e && x < x1 - e && z > GRID.z0 + e && z < z1 - e, dip: boolean[] = [];
    for (let i = 0; i < na; i++) for (let j = 0; j < nr; j++) { const a = (i / na) * 2 * PI, x = cx + cos(a) * r[j], z = cz + sin(a) * r[j]; pos.push(x, ins(x, z, 0) ? terrain(x, z) - 5 : h[i * nr + j] / 10, z); dip.push(ins(x, z, 0)); }
    for (let i = 0; i < na; i++) for (let j = 0; j < nr - 1; j++) { const a = i * nr + j, b = ((i + 1) % na) * nr + j; if (dip[a] && dip[b] && dip[a + 1] && dip[b + 1]) continue; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ roughness: 1 }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { sA: { value: M.t.uydu }, sB: { value: M.t['uydu-genis'] } }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = transformed;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform sampler2D sA, sB;\n${SAT_GLSL}`).replace('#include <map_fragment>', 'diffuseColor.rgb = uyduR(vW.xz)*1.15;'); }; return { g, m }; }, [M]);
  return <mesh geometry={o.g} material={o.m} frustumCulled={false} />;
}

/* ===================== yapılar ===================== */
const TINT: P3[] = [[1, 0.97, 0.9], [0.95, 0.86, 0.72], [0.9, 0.9, 0.88], [0.98, 0.88, 0.8], [0.86, 0.84, 0.78], [0.93, 0.9, 0.76]], ROOF: P3[] = [[0.62, 0.6, 0.57], [0.7, 0.67, 0.62], [0.54, 0.52, 0.5], [0.66, 0.5, 0.42]];
/** Cephe karosu: bir pencere aksı (3,2 m) × bir kat (3,3 m) */
function facadeTex(old: boolean) { return canvasTex(256, 256, (g, r) => { if (old) { g.fillStyle = '#8b857a'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 11; y++) { let x = 0; while (x < 256) { const w = 20 + r() * 26, v = 0.75 + r() * 0.45; g.fillStyle = `rgb(${82 * v | 0},${79 * v | 0},${75 * v | 0})`; g.fillRect(x + 1.5, y * 23.3 + 1.5, min(w, 256 - x) - 2.5, 20.5); x += w; } } } else { g.fillStyle = '#d6d0c4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.6 ? '120,108,92' : '255,255,255'},${r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 4 + r() * 22, 6 + r() * 60); } g.fillStyle = 'rgba(90,82,72,.5)'; g.fillRect(0, 0, 256, 5); }
    const x = 88, y = 62, w = 82, h = 116; g.fillStyle = old ? '#b9b1a0' : '#efebe2'; g.fillRect(x - 9, y - 9, w + 18, h + 20); g.fillStyle = '#2b2f33'; g.fillRect(x, y, w, h); const q = g.createLinearGradient(x, y, x + w, y + h); q.addColorStop(0, 'rgba(150,175,195,.55)'); q.addColorStop(0.5, 'rgba(60,70,80,.15)'); g.fillStyle = q; g.fillRect(x, y, w, h); g.strokeStyle = old ? '#6a4f35' : '#e8e4da'; g.lineWidth = 6; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + 36); g.lineTo(x + w, y + 36); g.stroke(); if (old) { g.fillStyle = 'rgba(20,18,16,.45)'; for (let i = 1; i < 6; i++) g.fillRect(x + i * 14 - 1, y, 2.5, h); } }, true, old ? 5 : 11); }
function buildCity() {
  const old = new Chunks(true, 300), neu = new Chunks(true, 300), roof = new Chunks(true, 300), stone = new Chunks(false, 300), lead = new Chunks(false, 300), stripe = new Chunks(false, 300), r = rng(77), far: { h: number; p: V2[]; y: number; kind: number }[] = [];
  // uzak mahalleler: kuzey ve batıda haritanın ötesi (temsilî)
  for (let i = 0; i < 900; i++) { const n = i < 520, x = n ? -1500 + r() * 2700 : -900 - r() * 900, z = n ? -900 - r() * 900 : -900 + r() * 1700, w = 7 + r() * 9, d = 6 + r() * 6, a = floor(r() * 3) * 0.6, P = (u: number, v: number): V2 => [x + cos(a) * u - sin(a) * v, z + sin(a) * u + cos(a) * v]; far.push({ h: 13 + floor(r() * 6) * 3.3, p: [P(-w, -d), P(w, -d), P(w, d), P(-w, d)], y: terrain(x, z), kind: 3 }); }
  for (const b of [...BUILDINGS, ...far]) { const p = b.p, cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length, R = r(), sur = b.kind !== 3 && inSur(cx, cz), basalt = b.kind !== 2 && sur && R < 0.42, top = b.y + b.h, y0 = b.y - 1.2; let A = 0; p.forEach((q, i) => { const n = p[(i + 1) % p.length]; A += q[0] * n[1] - n[0] * q[1]; }); const sg = A > 0 ? 1 : -1;
    if (b.kind === 2) { // cami: siyah-beyaz ya da bazalt gövde, kubbe, minare
      const g = stone.at(cx, cz), L = lead.at(cx, cz), xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), [ox, oz, fit] = innerCircle(p), rad = min(min(max(...xs) - min(...xs), max(...zs) - min(...zs)) * 0.36, fit - 0.75), H = b.y + max(6.5, b.h), sq = hypot(cx - 981, cz + 433) < 45, k = p.reduce((m, q) => (q[1] - q[0] * 0.4 > m[1] - m[0] * 0.4 ? q : m), p[0]); p.forEach((q, i) => { const n = p[(i + 1) % p.length], l = hypot(n[0] - q[0], n[1] - q[1]); if (l < 0.05) return; const o: V2 = [((n[1] - q[1]) / l) * sg, (-(n[0] - q[0]) / l) * sg], c = max(1, floor(l / 4)); face(g, { o: q, u: [(n[0] - q[0]) / l, (n[1] - q[1]) / l], n: o }, 0, l, y0, H, l > 3.5 ? Array.from({ length: c }, (_, j): Hole => ({ c: ((j + 0.5) * l) / c, w: 1.1, y0: b.y + 1.7, h: 2.3, kind: 'yuvarlak' })) : [], 0.35, stripeDark(old, cx, cz), S2); }); g.flat(p, H, S2);
      if (rad > 1.6) { g.lathe(ox, oz, [[rad + 0.5, H - 0.1], [rad + 0.5, H + 1.7], [rad + 0.2, H + 1.8], [rad * 0.9, H + 1.85]], 24, S2); L.lathe(ox, oz, Array.from({ length: 9 }, (_, i): [number, number] => [cos((i / 8) * PI / 2) * (rad + 0.2) + 0.001, H + 1.8 + sin((i / 8) * PI / 2) * rad * 0.85]), 24, S2); L.lathe(ox, oz, [[0.12, H + 1.7 + rad * 0.85], [0.05, H + 3 + rad * 0.85], [0, H + 3.4 + rad * 0.85]], 6, S2); }
      const mx = k[0], mz = k[1], yb = terrain(mx, mz) - 1; if (sq) { g.box(mx, mz, yb, 21, 2.2, 2.2, 1, 0, S2); for (const h of [8, 14, 20]) g.box(mx, mz, yb + h, 0.4, 2.4, 2.4, 1, 0, S2, true); stripe.at(mx, mz).box(mx, mz, yb + 15, 4.5, 2.23, 2.23, 1, 0, S2); L.lathe(mx, mz, [[1.2, yb + 21], [1.2, yb + 25], [0.01, yb + 30]], 12, S2); }
      else { g.box(mx, mz, yb, 6.5, 1.35, 1.35, 1, 0, S2); g.lathe(mx, mz, [[1.35, yb + 6.4], [1.05, yb + 7.6], [1.0, yb + 18.6], [1.7, yb + 19.5], [1.7, yb + 20.4], [0.85, yb + 20.4], [0.82, yb + 23.6]], 14, S2); L.lathe(mx, mz, [[1.0, yb + 23.5], [0.01, yb + 28.5]], 12, S2); } continue; }
    const W = (basalt ? old : neu).at(cx, cz), T = roof.at(cx, cz); W.tint = basalt ? [0.95 + R * 0.4, 0.95 + R * 0.38, 0.93 + R * 0.34] : (TINT[floor(r() * TINT.length)].map((v) => v * (sur ? 0.86 : 0.95)) as P3); T.tint = ROOF[floor(r() * ROOF.length)];
    p.forEach((q, i) => { const n = p[(i + 1) % p.length], l = hypot(n[0] - q[0], n[1] - q[1]); if (l < 0.05) return; const o: P3 = [((n[1] - q[1]) / l) * sg, 0, (-(n[0] - q[0]) / l) * sg], c = l < 2.2 ? 0 : max(1, Math.round(l / 3.2)), u0 = c ? 0 : 0.02, u1 = c || 0.02 + l / 12, v0 = -1.2 / 3.3, v1 = Math.round(b.h / 3.3) + 0.16; W.quad([q[0], y0, q[1]], [n[0], y0, n[1]], [n[0], top, n[1]], [q[0], top, q[1]], o, [u0, v0, u1, v0, u1, v1, u0, v1]); });
    T.flat(p, top - 0.55, 6); if (R > 0.55 && b.kind !== 3) { T.box(cx, cz, top - 0.6, 2.2, 1.3, 1.1, cos(R * 20), sin(R * 20), 6); if (R > 0.75) { T.tint = [0.85, 0.86, 0.88]; T.lathe(cx + 1.6, cz + 0.4, [[0.45, top - 0.6], [0.45, top + 1.1], [0, top + 1.2]], 8, 4); } } }
  return { old: old.geos(), neu: neu.geos(), roof: roof.geos(), stone: stone.geos(), lead: lead.geos(), stripe: stripe.geos() };
}
/** Planın içine sığan en büyük daire: kubbe duvardan taşmasın */
function innerCircle(p: V2[]): [number, number, number] {
  const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), x0 = min(...xs), z0 = min(...zs), w = max(...xs) - x0, d = max(...zs) - z0; let best: [number, number, number] = [x0 + w / 2, z0 + d / 2, 0];
  for (let i = 1; i < 24; i++) for (let j = 1; j < 24; j++) { const x = x0 + (w * i) / 24, z = z0 + (d * j) / 24; if (!inPoly(p, x, z)) continue; let m = 1e9; p.forEach((a, k) => { const b = p[(k + 1) % p.length], ex = b[0] - a[0], ez = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); m = min(m, hypot(a[0] + ex * t - x, a[1] + ez * t - z)); }); if (m > best[2]) best = [x, z, m]; }
  return best;
}
const stripeDark = (c: Chunks, x: number, z: number) => { const b = c.at(x, z); b.tint = [0.16, 0.17, 0.19]; return b; };
export function City({ m }: { m: Mats }) {
  const o = useMemo(buildCity, []), mt = useMemo(() => { const f = (t: THREE.Texture, k = 0.95) => new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: k, side: THREE.DoubleSide }); return { old: f(facadeTex(true)), neu: f(facadeTex(false)), roof: f(canvasTex(256, 256, (g, r) => { g.fillStyle = '#cfcac2'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < 0.6 ? '80,74,66' : '250,248,240'},${r() * 0.12})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 26, 3 + r() * 16, r() * 3, 0, 7); g.fill(); } })) }; }, []);
  return <group><Parts geos={o.old} mat={mt.old} /><Parts geos={o.neu} mat={mt.neu} /><Parts geos={o.roof} mat={mt.roof} /><Parts geos={o.stone} mat={m.cut} /><Parts geos={o.lead} mat={m.lead} /><Parts geos={o.stripe} mat={m.stripe} /></group>;
}

/* ===================== Dicle ve On Gözlü Köprü ===================== */
/** Gezinti sınırı: bazalt babalar ve sarkan zincir; ardındaki kent yalnız manzara */
export function Chain({ m }: { m: Mats }) {
  const { posts, link } = useMemo(() => {
    const stone = new Buf(), iron = new Buf(); for (const r of CHAINS) r.forEach((p, i) => { const y = terrain(...p); stone.lathe(p[0], p[1], [[0.15, y - 0.3], [0.13, y + 0.52], [0.17, y + 0.56], [0.17, y + 0.66], [0.1, y + 0.76], [0.0001, y + 0.79]], 8, S2);
      const q = r[i + 1]; if (!q) return; const yq = terrain(...q), L = hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, at = (t: number): P3 => [p[0] + ux * L * t, y + (yq - y) * t + 0.5 - 0.62 * t * (1 - t), p[1] + uz * L * t];
      for (let k = 0; k < 4; k++) { const a = at(k / 4), b = at((k + 1) / 4), h = 0.02; for (const e of [-1, 1]) iron.quad([a[0] - uz * h * e, a[1] - h, a[2] + ux * h * e], [b[0] - uz * h * e, b[1] - h, b[2] + ux * h * e], [b[0] - uz * h * e, b[1] + h, b[2] + ux * h * e], [a[0] - uz * h * e, a[1] + h, a[2] + ux * h * e], [-uz * e, 0, ux * e], [0, 0, 1, 0, 1, 1, 0, 1]); } });
    return { posts: stone.geo(), link: iron.geo() }; }, []);
  return <><mesh geometry={posts} material={m.cut} castShadow /><mesh geometry={link} material={m.dark} /></>;
}
export function River() {
  const o = useMemo(() => { const b = new Buf(), W = RIVER_W / 2 + 26, N = RIVER_PTS.map((_, i) => { const a = RIVER_PTS[max(0, i - 1)], c = RIVER_PTS[min(RIVER_PTS.length - 1, i + 1)], l = hypot(c[0] - a[0], c[1] - a[1]) || 1; return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l]; }), P = (i: number, s: number): P3 => [RIVER_PTS[i][0] + N[i][0] * W * s, riverYs[i], RIVER_PTS[i][1] + N[i][1] * W * s]; let s = 0;
    for (let i = 1; i < RIVER_PTS.length; i++) { const l = hypot(RIVER_PTS[i][0] - RIVER_PTS[i - 1][0], RIVER_PTS[i][1] - RIVER_PTS[i - 1][1]) / 40; b.quad(P(i - 1, -1), P(i - 1, 1), P(i, 1), P(i, -1), [0, 1, 0], [-1.8, s, 1.8, s, 1.8, s + l, -1.8, s + l], [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]]); s += l; }
    const bump = canvasTex(256, 256, (g, r) => { g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { const x = r() * 256, y = r() * 256, w = 10 + r() * 40, v = r() < 0.5 ? '255,255,255' : '0,0,0'; for (const dx of [0, -256]) for (const dy of [0, -256]) { g.fillStyle = `rgba(${v},.10)`; g.beginPath(); g.ellipse(x + dx, y + dy, w, 2 + r() * 4, 0.2, 0, 7); g.fill(); } } }, false); bump.repeat.set(3, 3);
    return { g: b.geo(), bump, m: new THREE.MeshStandardMaterial({ color: '#5f5f3f', roughness: 0.14, metalness: 0, envMapIntensity: 0.32, transparent: true, opacity: 0.97, bumpMap: bump, bumpScale: 0.7 }) }; }, []);
  useFrame(({ clock }) => { o.bump.offset.y = -clock.elapsedTime * 0.035; });
  return <mesh geometry={o.g} material={o.m} receiveShadow />;
}
/** On Gözlü Köprü: ortaya doğru büyüyen on sivri kemer, akıntı yönünde üçgen selyaranlar, iki yana inen yol. Kemer açıklıkları fotoğraftan oranlandı */
export function Bridge({ m }: { m: Mats }) {
  const o = useMemo(() => { const g = new Buf(), c = new Buf(), S = 5, [ax, z] = BRIDGE.a, L = ax - BRIDGE.b[0], n = BRIDGE.arches, hw = BRIDGE.w / 2, lo = BRIDGE.water - 4, wt = BRIDGE.water, D = (s: number) => bridgeY(ax - s), W = Array.from({ length: n }, (_, i) => 14.4 - abs(i - 4.5) ** 1.35 * 1.28), sum = W.reduce((a, b) => a + b, 0), pier = (L - 9 - sum) / (n - 1); let at = 4.5;
    const holes = W.map((w): Hole => { const k = at + w / 2; at += w + pier; return { c: k, w, h: min(D(k) - 1.5, wt + 1.2 + w * 0.78) - lo, kind: 'sivri' }; }), par = 0.62;
    for (const k of [-1, 1]) { const F: Frame = { o: [ax, z + k * hw], u: [-1, 0], n: [0, k] }; face(g, F, -9, L + 9, lo, (s) => D(s) + par, holes, k > 0 ? BRIDGE.w : 0, undefined, S); holes.forEach((h) => archFrame(c, F, h, lo, 0.62, 0.05, S2)); }
    const N = 90, s0 = -9, len = L + 18; for (let i = 0; i < N; i++) { const a = s0 + (len * i) / N, b = s0 + (len * (i + 1)) / N, Q = (s: number, q: number, e = 0): P3 => [ax - s, D(s) + e, z + q]; g.quad(Q(a, -hw), Q(b, -hw), Q(b, hw), Q(a, hw), [0, 1, 0], [a / S, 0, b / S, 0, b / S, 1.3, a / S, 1.3]);
      for (const k of [-1, 1]) { const u0 = a / S2, u1 = b / S2, top = 0.8; g.quad(Q(a, k * (hw - 0.45)), Q(b, k * (hw - 0.45)), Q(b, k * (hw - 0.45), par), Q(a, k * (hw - 0.45), par), [0, 0, -k], [a / S, 0, b / S, 0, b / S, 0.13, a / S, 0.13]); c.quad(Q(a, k * (hw - 0.52), top), Q(b, k * (hw - 0.52), top), Q(b, k * (hw + 0.07), top), Q(a, k * (hw + 0.07), top), [0, 1, 0], [u0, 0, u1, 0, u1, 0.13, u0, 0.13]); for (const [e, d] of [[hw + 0.07, k], [hw - 0.52, -k]]) c.quad(Q(a, k * e, par), Q(b, k * e, par), Q(b, k * e, top), Q(a, k * e, top), [0, 0, d], [u0, 0, u1, 0, u1, 0.05, u0, 0.05]); } }
    // selyaranlar: her ayakta tam genişlikte üçgen kule ve sivri külah; mansapta alçak payanda
    for (let i = 1; i < n; i++) { const x = ax - (holes[i - 1].c + W[i - 1] / 2 + pier / 2), r = pier / 2, y = min(D(ax - x) - 1.4, wt + 2.6 + (W[i] + W[i - 1]) * 0.17), d = r * 1.15;
      for (const [k, dd, yy] of [[-1, d, y], [1, d * 0.6, y - 1]] as number[][]) { const f = z + k * hw, T: P3 = [x, yy, f + k * dd], P: P3 = [x, yy + r * 1.25, f]; for (const e of [-1, 1]) { const B: P3 = [x + e * r, yy, f], l = hypot(r, dd), N3: P3 = [e * dd / l, 0, (k * r) / l]; g.quad([B[0], lo, f], [x, lo, T[2]], T, B, N3, [0, lo / S, l / S, lo / S, l / S, yy / S, 0, yy / S]); c.v3(B, T, P, [e * 0.7, 0.8, k * 0.6], S2); const h0 = 0.22, G: P3 = [x + e * (r + 0.1), yy - h0, f], H: P3 = [x, yy - h0, T[2] + k * 0.14]; c.quad(G, H, [H[0], yy, H[2]], [G[0], yy, G[2]], N3, [0, 0, l / S2, 0, l / S2, 0.06, 0, 0.06]); } } }
    // rıhtım: karada kalan uçlarda istinat kanatları
    for (const s of [-9, L + 9]) g.quad([ax - s, lo, z - hw], [ax - s, lo, z + hw], [ax - s, D(s) + par, z + hw], [ax - s, D(s) + par, z - hw], [s < 0 ? 1 : -1, 0, 0], [0, 0, 1.2, 0, 1.2, 1, 0, 1]);
    return { g: g.geo(), c: c.geo() }; }, []);
  return <><mesh geometry={o.g} material={m.wall} castShadow receiveShadow /><mesh geometry={o.c} material={m.cut} castShadow receiveShadow /></>;
}

/* ===================== ağaçlar, ot, uzak dağlar ===================== */
/** Ağaçsız bırakılan yerler: kapı önü, burç cephelerinin görüşü, duraklar */
const OPEN: [number, number, number][] = [[398, 535, 17], [391, 556, 13], [386, 520, 14], [YK.x + YK.nx * 34, YK.z + YK.nz * 34, 36], [UB.x + UB.nx * 32, UB.z + UB.nz * 32, 34], [NUR.x + NUR.nx * 20, NUR.z + NUR.nz * 20, 18], [352, 542, 18], [1000, 780, 24], [530, 610, 24], [KECI_C.x, KECI_C.z, 22], [-186, 2645, 14]];
/** Hevsel'in alçak meyve ağaçları ve sınır kavakları */
const MEYVE: TreeSpec = { h: 1.7, r: 0.15, card: 0.72, bark: '#7a6a56', cols: ['#5f7d3a', '#6a8740', '#567539'], blobs: [[0, 3.6, 0, 1.5, 1.2], [1.2, 3.0, 0.4, 1.15, 0.95], [-1.1, 3.1, 0.6, 1.2, 0.95], [0.2, 2.9, -1.2, 1.2, 0.9], [-0.2, 4.6, 0.1, 1.0, 0.8]] }, KAVAK: TreeSpec = { h: 2.6, r: 0.18, card: 0.7, bark: '#8a8270', cols: ['#6d8a45', '#7a9450', '#61803e'], blobs: [[0, 4.6, 0, 0.85, 1.9], [0.15, 7.4, 0.1, 0.95, 2.1], [-0.1, 10.2, 0, 0.75, 1.9], [0, 12.4, 0, 0.4, 1.2]] };
/** Gerçek yaprak fotoğraflarından kurulan küme dokusu (ambientCG, CC0) */
function leafOf(M: Mats) { const m = new THREE.MeshStandardMaterial({ map: M.t.yaprak, vertexColors: true, color: '#b9b792', roughness: 0.9, alphaTest: 0.4, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(normalize(vNormal)*.6 + (viewMatrix*vec4(0.,1.,0.,0.)).xyz*.55);'); }; return m; }
export function Trees({ tier, m: M }: { tier: Tier; m: Mats }) {
  const root = useRef<THREE.Group>(null), o = useMemo(() => {
    const r = rng(3), geos = [[makeTree({ ...MEYVE, card: 0.6 }, 125, 3), makeTree(MEYVE, 18, 3)], [makeTree({ ...KAVAK, card: 0.58 }, 125, 4), makeTree(KAVAK, 18, 4)], [makeTree({ ...PLANE, card: 0.95 }, 130, 5), makeTree(PLANE, 18, 5)], [makeTree(PINE, 74, 6), makeTree(PINE, 16, 6)], [makeTree(CYPRESS, 62, 7), makeTree(CYPRESS, 14, 7)]];
    const cells = new Map<string, number[][]>(), O = new THREE.Object3D(), put = (t: number, x: number, z: number, s: number) => { if (solid(x, z, 1.6)) return; const rv = riverAt(x, z); if (rv.d < RIVER_W / 2 + 12 || abs(z - 2645) < 9) return; const k = floor(x / 240) + ',' + floor(z / 240); let c = cells.get(k); if (!c) cells.set(k, (c = [[], [], [], [], []])); O.position.set(x, terrain(x, z) - 0.12, z); O.rotation.y = r() * 6.3; O.scale.setScalar(s); O.updateMatrix(); c[t].push(...O.matrix.elements); };
    const road = new Set<string>(); for (const q of ROADS) for (let i = 1; i < q.p.length; i++) { const [a, b] = [q.p[i - 1], q.p[i]], l = hypot(b[0] - a[0], b[1] - a[1]), w = q.w + 1; for (let s = 0; s <= l; s += 2) for (let e = -w; e <= w; e += 2) road.add(floor((a[0] + ((b[0] - a[0]) * s) / l - ((b[1] - a[1]) / l) * e) / 3) + ',' + floor((a[1] + ((b[1] - a[1]) * s) / l + ((b[0] - a[0]) / l) * e) / 3)); } const free = (x: number, z: number) => !road.has(floor(x / 3) + ',' + floor(z / 3)) && !OPEN.some(([a, b, q]) => hypot(x - a, z - b) < q);
    const near = tier === 'low' ? 14 : 9.5; for (const f of PARK.grass) { const xs = f.map((q) => q[0]), zs = f.map((q) => q[1]); for (let x = min(...xs); x < max(...xs); x += near) for (let z = min(...zs); z < max(...zs); z += near) { const a = x + (r() - 0.5) * 6, b = z + (r() - 0.5) * 6, k = r(); if (inPoly(f, a, b) && free(a, b) && r() < 0.62) put(k < 0.4 ? 2 : k < 0.72 ? 3 : 4, a, b, 0.7 + r() * 0.4); } }
    const dens = tier === 'low' ? 0.45 : 1; for (const f of FIELDS) { const xs = f.p.map((q) => q[0]), zs = f.p.map((q) => q[1]), st = f.k === 1 ? 26 : f.k === 0 ? 13 : 8.5; for (let x = min(...xs); x < max(...xs); x += st) for (let z = min(...zs); z < max(...zs); z += st) { const a = x + (r() - 0.5) * st * 0.7, b = z + (r() - 0.5) * st * 0.7; if (r() < dens * (f.k === 1 ? 0.4 : 0.8) && inPoly(f.p, a, b) && free(a, b)) put(r() < 0.25 ? 1 : 0, a, b, 0.75 + r() * 0.6); } }
    // Hevsel: sıra sıra meyve ağaçları, tarla sınırlarında kavak dizileri; nehir boyu
    for (let x = 640; x < 2080; x += 13) for (let z = 480; z < 2300; z += 13) { const h = terrain(x, z); if (h > -34 || r() > dens * 0.9) continue; const cx = floor((x * 0.83 + z * 0.55) / 46), cz = floor((-x * 0.55 + z * 0.83) / 70), q = sin(cx * 127.1 + cz * 311.7) * 43758.5453, hh = q - floor(q), edge = ((((x * 0.83 + z * 0.55) / 46) % 1) + 1) % 1 < 0.22; if (edge ? r() < 0.8 : hh > 0.36 && r() < 0.9) { const a = x + (r() - 0.5) * 5, b = z + (r() - 0.5) * 5; if (free(a, b)) put(edge ? 1 : 0, a, b, 0.8 + r() * 0.5); } }
    for (let i = 1; i < RIVER_PTS.length; i++) { const [a, b] = [RIVER_PTS[i - 1], RIVER_PTS[i]], l = hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l; s += 11 / dens) for (const k of [-1, 1]) { const e = k * (RIVER_W / 2 + 15 + r() * 14), x = a[0] + ((b[0] - a[0]) * s) / l - ((b[1] - a[1]) / l) * e, z = a[1] + ((b[1] - a[1]) * s) / l + ((b[0] - a[0]) / l) * e; put(r() < 0.6 ? 1 : 0, x, z, 0.7 + r() * 0.6); } }
    for (let i = 0; i < 700 * dens; i++) { const x = -500 + r() * 1800, z = -720 + r() * 1500; if (free(x, z)) put([0, 0, 1, 2, 3][floor(r() * 5)], x, z, 0.65 + r() * 0.45); }
    const mat = leafOf(M), list: { x: number; z: number; near: THREE.InstancedMesh; far: THREE.InstancedMesh }[] = []; let n = 0;
    for (const [k, c] of cells) { const [i, j] = k.split(',').map(Number); c.forEach((a, t) => { if (!a.length) return; const im = new THREE.InstancedBufferAttribute(new Float32Array(a), 16), mk = (g: THREE.BufferGeometry, cast: boolean) => { const q = new THREE.InstancedMesh(g, mat, a.length / 16); q.instanceMatrix = im; q.computeBoundingSphere(); q.castShadow = cast; q.receiveShadow = cast; return q; }; n += a.length / 16; list.push({ x: (i + 0.5) * 240, z: (j + 0.5) * 240, near: mk(geos[t][0], true), far: mk(geos[t][1], false) }); }); }
    return { list, n }; }, [tier, M]);
  const tick = useRef(0); useFrame(({ camera }) => { if (tick.current++ % 15) return; for (const c of o.list) { const d = hypot(c.x - camera.position.x, c.z - camera.position.z), k = d < (tier === 'low' ? 140 : 230); c.near.visible = k; c.far.visible = !k && d < 2600; } });
  return <group ref={root} userData={{ keep: true }}>{o.list.map((c, i) => <group key={i}><primitive object={c.near} /><primitive object={c.far} /></group>)}</group>;
}
/** Ot kartları oyuncunun çevresinde tutulur: parkta kısa çim, boş toprakta seyrek kuru ot */
export function Grass({ tier, live, m: M }: { tier: Tier; live: { x: number; z: number; y: number }; m: Mats }) {
  const n = tier === 'low' ? 2200 : 14000, R = tier === 'low' ? 20 : 28, ref = useRef<THREE.InstancedMesh>(null), at = useRef<V2>([1e9, 0]), seed = useMemo(() => { const r = rng(9); return Array.from({ length: n }, () => [r() * 2 * R, r() * 2 * R, r(), r()]); }, [n, R]);
  const { geo, mat } = useMemo(() => { const p: number[] = [], uv: number[] = [], nn: number[] = []; for (const a of [0, 2.1, 4.2]) { const x = cos(a) * 0.5, z = sin(a) * 0.5, u = a / 7; for (const [s, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { p.push(x * s, y, z * s); uv.push(u + (s + 1) * 0.2, y); nn.push(0, 1, 0); } } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
    const mat = new THREE.MeshStandardMaterial({ map: M.t.ot, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 1 }); mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); }; return { geo, mat }; }, [M]);
  useFrame(() => { const im = ref.current; if (!im || !fineData || hypot(live.x - at.current[0], live.z - at.current[1]) < 4) return; at.current = [live.x, live.z]; const o = new THREE.Object3D(), c = new THREE.Color(), w = 2 * R; let k = 0;
    for (const [a, b, u, v] of seed) { const x = live.x - R + ((((a - live.x) % w) + w) % w), z = live.z - R + ((((b - live.z) % w) + w) % w), g = green(x, z); if (u > abs(g) || solid(x, z, 0.2)) continue; const lawn = g > 0.9, wild = g > 0 && !lawn, f = min(1, (R - hypot(x - live.x, z - live.z)) / 7); if (f < 0.05) continue; const h = (lawn ? 0.06 + v * 0.05 : wild ? 0.12 + v * v * 0.26 : 0.07 + v * v * 0.24) * f, s = lawn ? 0.24 : wild ? 0.22 + v * 0.2 : 0.24 + v * 0.26; o.position.set(x, terrain(x, z) - 0.02, z); o.rotation.y = v * 40; o.scale.set(s, h, s); o.updateMatrix(); im.setMatrixAt(k, o.matrix); if (lawn) c.setRGB(0.2 + v * 0.08, 0.32 + v * 0.08, 0.09); else if (wild) c.setRGB(0.15 + v * 0.13, 0.22 + v * 0.09, 0.07); else c.setRGB(0.62 + v * 0.14, 0.5 + v * 0.1, 0.27); im.setColorAt(k++, c); }
    im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} receiveShadow />;
}
/** Sokak lambaları ve banklar (yerleri temsilî) */
export function Furniture({ m }: { m: Mats }) {
  const o = useMemo(() => { const post = new Buf(), lamp = new Buf(), slat = new Buf(); for (const [x, z, a] of LAMPS) { const y = terrain(x, z), ux = cos(a), uz = sin(a); post.lathe(x, z, [[0.13, y - 0.2], [0.13, y + 0.5], [0.075, y + 0.62], [0.05, y + 4.6], [0.09, y + 4.65], [0.0001, y + 4.7]], 8, 3); post.box(x + ux * 0.4, z + uz * 0.4, y + 4.5, 0.06, 0.42, 0.03, ux, uz, 3, true); post.box(x + ux * 0.8, z + uz * 0.8, y + 4.42, 0.1, 0.26, 0.12, ux, uz, 3, true); lamp.box(x + ux * 0.8, z + uz * 0.8, y + 4.4, 0.02, 0.22, 0.09, ux, uz, 3, true); }
    for (const [x, z, a] of BENCHES) { const y = terrain(x, z), nx = cos(a), nz = sin(a), ux = -nz, uz = nx; for (const e of [-0.14, 0, 0.14]) slat.box(x + nx * e, z + nz * e, y + 0.42, 0.04, 0.8, 0.055, ux, uz, 3, true); for (const h of [0.58, 0.74]) slat.box(x - nx * 0.24, z - nz * 0.24, y + h, 0.11, 0.8, 0.02, ux, uz, 3, true); for (const e of [-0.6, 0.6]) { post.box(x + ux * e, z + uz * e, y - 0.1, 0.52, 0.03, 0.2, ux, uz, 3); post.box(x + ux * e - nx * 0.22, z + uz * e - nz * 0.22, y + 0.4, 0.46, 0.03, 0.02, ux, uz, 3); } }
    return { post: post.geo(), lamp: lamp.geo(), slat: slat.geo() }; }, []);
  return <><mesh geometry={o.post} material={m.post} castShadow /><mesh geometry={o.lamp} material={m.lamp} /><mesh geometry={o.slat} material={m.slat} castShadow receiveShadow /></>;
}
