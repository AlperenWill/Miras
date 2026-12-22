/**
 * Diyarbakır — şehir ve doğa: SRTM arazi, sokaklar, yapılar, camiler, Hevsel, Dicle, On Gözlü Köprü.
 * Sokak, sur ve anıt yerleri OpenStreetMap'ten (ODbL). OSM'de tek tek çizilmemiş ada içleri üretilmiş evlerle dolduruldu (kind 1);
 * cephe renkleri, kat sayıları ve sur dışındaki uzak mahalleler TEMSİLÎDİR (docs/DIYARBAKIR-SUR.md).
 */
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { leafMat } from '../shared/trees';
import { useFrame } from '@react-three/fiber';
import { mountainGeo, useGrassCards } from '../shared/scenery';
import { BRIDGE, BUILDINGS, CHAINS, FIELDS, GRID, HEIGHTS, NUR, RIVER_PTS, RIVER_W, ROADS, SUR_POLY, UB, WALLS, YK, bridgeY, inPoly, inSur, riverAt, riverYs, solid, terrain, type V2 } from './site';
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
  for (const w of WALLS) { P(w.st.map((s): V2 => [s.ox, s.oz])); g.strokeStyle = '#0000d0'; g.lineWidth = 26 * k; g.globalAlpha = 0.55; g.stroke(); g.globalAlpha = 1; }   // sur dibindeki yeşil kuşak
  P(SUR_POLY); g.fillStyle = '#dd0000'; g.fill();
  for (const f of FIELDS) { P(f.p); g.closePath(); g.fillStyle = f.k === 1 ? '#ff00ff' : '#0000ff'; g.fill(); }
  for (const r of ROADS) { P(r.p); const q = r.p[floor(r.p.length / 2)], old = inSur(...q); g.strokeStyle = old ? '#ff0000' : r.w < 2.4 ? '#770000' : '#00ff00'; g.lineWidth = max(1.2, r.w * 2 * k); g.stroke(); }
  g.fillStyle = '#ff0000'; for (const [x0, x1, z0, z1] of [[380, 399, 503, 562]]) g.fillRect((x0 - a.x) * k, (z0 - a.z) * k, (x1 - x0) * k, (z1 - z0) * k);
  return c;
}
let fineData: ImageData | null = null;
/** Çimenlik payı (ot kartları için) */
const green = (x: number, z: number) => { if (!fineData) return 0; const i = floor(((x - FINE.x) / FINE.w) * fineData.width), j = floor(((z - FINE.z) / FINE.h) * fineData.height); if (i < 0 || j < 0 || i >= fineData.width || j >= fineData.height) return z > 900 || x > 1300 ? 0.7 : 0; const k = (j * fineData.width + i) * 4, d = fineData.data; return d[k + 1] > 60 || (d[k] > 60 && d[k + 2] < 60) ? 0 : terrain(x, z) < -30 ? 0.95 : d[k + 2] / 255 * 0.8 + 0.2; };
export function Ground({ tier }: { tier: Tier }) {
  const geo = useMemo(() => { const { x0, z0, s, nx, nz } = GRID, pos: number[] = [], ix: number[] = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) pos.push(x0 + i * s, HEIGHTS[j * nx + i], z0 + j * s);
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; ix.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); }
    // kenar halkası: ufka kadar aynı yükseklikte sürer
    const ring: number[] = []; for (let i = 0; i < nx; i++) ring.push(i); for (let j = 1; j < nz; j++) ring.push(j * nx + nx - 1); for (let i = nx - 2; i >= 0; i--) ring.push((nz - 1) * nx + i); for (let j = nz - 2; j > 0; j--) ring.push(j * nx);
    const cx = x0 + ((nx - 1) * s) / 2, cz = z0 + ((nz - 1) * s) / 2, b = pos.length / 3; for (const k of ring) pos.push(cx + (pos[k * 3] - cx) * 2.8, pos[k * 3 + 1] + 6, cz + (pos[k * 3 + 2] - cz) * 2.8);
    ring.forEach((k, i) => { const j = (i + 1) % ring.length; ix.push(k, ring[j], b + i, ring[j], b + j, b + i); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }, []);
  const mat = useMemo(() => { const tx = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }, f = mask(FINE, tier === 'low' ? 1024 : 2048), w = mask(WIDE, 1024); fineData = f.getContext('2d')!.getImageData(0, 0, f.width, f.height);
    const pave = canvasTex(512, 512, (g, r) => { g.fillStyle = '#35322f'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 16; y++) { let x = -r() * 40; while (x < 512) { const wd = 34 + r() * 40, v = 0.75 + r() * 0.5, t = r() < 0.12 ? 18 : 0; g.fillStyle = `rgb(${(104 + t) * v | 0},${(100 + t * 0.7) * v | 0},${(95 + t * 0.4) * v | 0})`; for (const o of [0, 512]) g.fillRect(x + o + 1.5, y * 32 + 1.5, wd - 3, 29); x += wd; } } for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '20,18,16' : '170,165,155'},${0.08 + r() * 0.14})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); } });
    const grain = canvasTex(512, 512, (g, r) => { g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '130,130,130' : '250,250,250'},.16)`; g.beginPath(); g.ellipse(80 + r() * 350, 80 + r() * 350, 20 + r() * 50, 10 + r() * 40, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 9000; i++) { const v = r(), x = r() * 512, y = r() * 512, a = r() * 6.3, l = 2 + r() * 7; g.strokeStyle = v < 0.5 ? `rgba(60,60,60,${0.15 + r() * 0.25})` : `rgba(255,255,255,${0.15 + r() * 0.25})`; g.lineWidth = 0.8 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); } });
    const m = new THREE.MeshStandardMaterial({ roughness: 0.97 }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { mF: { value: tx(f) }, mW: { value: tx(w) }, tP: { value: pave }, tG: { value: grain } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = transformed;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D mF, mW, tP, tG;\nfloat h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}').replace('#include <map_fragment>', `
vec2 p = vW.xz; float g1 = texture2D(tG, p/5.3).r, g2 = texture2D(tG, p/41.).r, g3 = texture2D(tG, p/230.).r; vec2 q = p + (vec2(g1, texture2D(tG, p.yx/6.1).r) - .75)*2.2;
vec2 uf = (q - vec2(${FINE.x}.,${FINE.z}.))/vec2(${FINE.w}.,${FINE.h}.), uw = (q - vec2(${WIDE.x}.,${WIDE.z}.))/vec2(${WIDE.w}.,${WIDE.h}.); vec4 k1 = texture2D(mF, vec2(uf.x,1.-uf.y)), k2 = texture2D(mW, vec2(uw.x,1.-uw.y));
vec3 k = (uf.x>.002&&uf.x<.998&&uf.y>.002&&uf.y<.998) ? k1.rgb : (uw.x>0.&&uw.x<1.&&uw.y>0.&&uw.y<1.) ? k2.rgb : vec3(0.,0.,.25);
float low = smoothstep(-20., -42., vW.y), pv = k.r*(1.-k.b), gr = max(k.b*(1.-k.r), max(low*.92, .62*smoothstep(.62,.86,g3+.25*g2))*(1.-k.g)*(1.-k.r)), fm = k.r*k.b;
vec3 dirt = mix(vec3(.42,.33,.21), vec3(.50,.42,.28), g2)*(.55+.6*g1), grass = mix(vec3(.17,.23,.075), vec3(.31,.33,.13), g2*1.15-.15)*(.5+.75*g1)*(.75+.35*g3);
vec2 cell = floor(vec2(dot(p,vec2(.83,.55))/46., dot(p,vec2(-.55,.83))/70.)); float hh = h2(cell), row = .5+.5*sin(dot(p, hh>.5?vec2(.83,.55):vec2(-.55,.83))*3.6);
fm = max(fm, low*smoothstep(.36,.37,1.-hh)*(1.-k.g)*(1.-k.r)*.9); vec3 farm = mix(mix(vec3(.13,.24,.06), vec3(.27,.33,.10), hh), vec3(.33,.25,.15), hh>.72?.75:.18)*(.62+.45*row)*(.6+.55*g1);
vec3 col = mix(dirt, grass, clamp(gr,0.,1.)); col = mix(col, farm, fm);
col = mix(col, vec3(.115,.112,.108)*(.75+.4*g1)*(.8+.3*g2), clamp(k.g,0.,1.)); vec3 pave = texture2D(tP, p/3.4).rgb*(.72+.42*g2); col = mix(col, pave, clamp(pv*1.15,0.,1.));
float wet = 1.; diffuseColor.rgb = col*wet;`); }; return m; }, [tier]);
  return <mesh geometry={geo} material={mat} receiveShadow />;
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
    return { g: b.geo(), bump, m: new THREE.MeshStandardMaterial({ color: '#46645c', roughness: 0.16, metalness: 0.15, transparent: true, opacity: 0.94, bumpMap: bump, bumpScale: 1.6 }) }; }, []);
  useFrame(({ clock }) => { o.bump.offset.y = -clock.elapsedTime * 0.035; });
  return <mesh geometry={o.g} material={o.m} receiveShadow />;
}
export function Bridge({ m }: { m: Mats }) {
  const geo = useMemo(() => { const g = new Buf(), [ax, z] = BRIDGE.a, bx = BRIDGE.b[0], L = ax - bx, n = BRIDGE.arches, hw = BRIDGE.w / 2, lo = BRIDGE.water - 4, sp = L / n, D = (s: number) => bridgeY(ax - s);
    const holes = Array.from({ length: n }, (_, i): Hole => { const c = (i + 0.5) * sp, e = abs(i - 4.5) / 4.5, w = sp * (0.74 - e * 0.14); return { c, w, h: D(c) - 1.25 - e * 0.5 - lo, kind: 'sivri' }; });
    for (const k of [-1, 1]) { const F: Frame = { o: [ax, z + k * hw], u: [-1, 0], n: [0, k] }; face(g, F, -7, L + 7, lo, (s) => D(s) + 0.95, holes, k > 0 ? BRIDGE.w : 0, undefined, S2); holes.forEach((h) => archFrame(g, F, h, lo, 0.5, 0.12, S2)); }
    const N = 60; for (let i = 0; i < N; i++) { const s0 = -7 + ((L + 14) * i) / N, s1 = -7 + ((L + 14) * (i + 1)) / N, Q = (s: number, q: number, e = 0): P3 => [ax - s, D(s) + e, z + q]; g.quad(Q(s0, -hw), Q(s1, -hw), Q(s1, hw), Q(s0, hw), [0, 1, 0], [s0 / S2, 0, s1 / S2, 0, s1 / S2, 1.4, s0 / S2, 1.4]); for (const k of [-1, 1]) { g.quad(Q(s0, k * (hw - 0.42)), Q(s1, k * (hw - 0.42)), Q(s1, k * (hw - 0.42), 0.95), Q(s0, k * (hw - 0.42), 0.95), [0, 0, -k], [s0 / S2, 0, s1 / S2, 0, s1 / S2, 0.2, s0 / S2, 0.2]); g.quad(Q(s0, k * hw, 0.95), Q(s1, k * hw, 0.95), Q(s1, k * (hw - 0.42), 0.95), Q(s0, k * (hw - 0.42), 0.95), [0, 1, 0], [s0 / S2, 0, s1 / S2, 0, s1 / S2, 0.1, s0 / S2, 0.1]); } }
    // selyaranlar: akıntı yönünde üçgen, ters yönde yarım yuvarlak
    for (let i = 1; i < n; i++) { const x = ax - i * sp, t = BRIDGE.water + 3.1, r = sp * 0.12; for (const [a, b] of [[-1, 0], [0, 1]]) { const A: V2 = [x + a * r, a ? z - hw : z - hw - 3.2], B: V2 = [x + b * r, b ? z - hw : z - hw - 3.2]; g.quad([A[0], lo, A[1]], [B[0], lo, B[1]], [B[0], t, B[1]], [A[0], t, A[1]], [a + b, 0, -0.6], [0, 0, 0.8, 0, 0.8, 1.6, 0, 1.6]); g.v3([A[0], t, A[1]], [B[0], t, B[1]], [x, t + 1.7, z - hw], [a + b, 1, -0.5], S2); } g.lathe(x, z + hw, [[r, lo], [r, t], [0.001, t + 1.2]], 10, S2, -PI / 2, PI / 2); }
    return g.geo(); }, []);
  return <mesh geometry={geo} material={m.cut} castShadow receiveShadow />;
}

/* ===================== ağaçlar, ot, uzak dağlar ===================== */
/** Ağaçsız bırakılan yerler: kapı önü, burç cephelerinin görüşü, duraklar */
const OPEN: [number, number, number][] = [[390, 552, 34], [388, 512, 16], [YK.x + YK.nx * 34, YK.z + YK.nz * 34, 36], [UB.x + UB.nx * 32, UB.z + UB.nz * 32, 34], [NUR.x + NUR.nx * 20, NUR.z + NUR.nz * 20, 18], [352, 542, 18], [1000, 780, 24], [530, 610, 34], [-186, 2645, 14]];
/** Ağaç: gövde ve taç yüzeyine dağılmış yaprak kartları; normaller taçtan dışarı bakar */
function tree(poplar: boolean, n: number, r: () => number) {
  const p: number[] = [], nn: number[] = [], uv: number[] = [], col: number[] = [], c = new THREE.Color(), V = (x: number, y: number, z: number, N: P3, u: number, v: number, h: string, l: number) => { p.push(x, y, z); nn.push(...N); uv.push(u, v); c.set(h).multiplyScalar(l); col.push(c.r, c.g, c.b); };
  const H = poplar ? 2.6 : 2.3, w = 0.2; for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI, b = ((i + 1) / 6) * 2 * PI, q = (t: number, y: number, k: number) => V(sin(t) * w * k, y, cos(t) * w * k, [sin(t), 0, cos(t)], 0.04, 0.04, '#6a5642', 0.75); for (const [t, y, k] of [[a, 0, 1.2], [b, 0, 1.2], [b, H, 0.6], [a, 0, 1.2], [b, H, 0.6], [a, H, 0.6]]) q(t, y, k); }
  const cy = poplar ? 7 : 3.5, ry = poplar ? 5.4 : 1.65, rx = poplar ? 1.05 : 1.95, sz = (poplar ? 1.05 : 1.25) * (n < 20 ? 1.75 : 1), O = new THREE.Object3D(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + r(), q = Math.sqrt(1 - y * y) * (poplar ? (y > 0 ? 1 - y * 0.35 : 1) : 1), k = 0.62 + r() * 0.38, N: P3 = [cos(a) * q, y * 0.7 + 0.35, sin(a) * q]; O.position.set(cos(a) * q * rx * k, cy + y * ry * k, sin(a) * q * rx * k); O.rotation.set(r() * 3, r() * 6.3, r() * 3); O.scale.setScalar(sz * (0.8 + r() * 0.5)); O.updateMatrix(); const l = 0.55 + 0.3 * k + 0.22 * y + r() * 0.16, h = poplar ? '#6d8a45' : r() < 0.3 ? '#738a44' : '#5c7a3a';
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(s, t, 0).multiplyScalar(0.75).applyMatrix4(O.matrix); V(v.x, v.y, v.z, N, 0.54 + s * 0.43, 0.53 + t * 0.43, h, l); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
export function Trees({ tier }: { tier: Tier }) {
  const root = useRef<THREE.Group>(null), o = useMemo(() => {
    const r = rng(3), geos = [[tree(false, 46, r), tree(false, 13, r)], [tree(true, 52, r), tree(true, 14, r)]];
    const cells = new Map<string, [number[], number[]]>(), O = new THREE.Object3D(), put = (t: 0 | 1, x: number, z: number, s: number) => { if (solid(x, z, 1.6)) return; const rv = riverAt(x, z); if (rv.d < RIVER_W / 2 + 12 || abs(z - 2645) < 9) return; const k = floor(x / 240) + ',' + floor(z / 240); let c = cells.get(k); if (!c) cells.set(k, (c = [[], []])); O.position.set(x, terrain(x, z) - 0.12, z); O.rotation.y = r() * 6.3; O.scale.setScalar(s); O.updateMatrix(); c[t].push(...O.matrix.elements); };
    const road = new Set<string>(); for (const q of ROADS) for (let i = 1; i < q.p.length; i++) { const [a, b] = [q.p[i - 1], q.p[i]], l = hypot(b[0] - a[0], b[1] - a[1]), w = q.w + 1; for (let s = 0; s <= l; s += 2) for (let e = -w; e <= w; e += 2) road.add(floor((a[0] + ((b[0] - a[0]) * s) / l - ((b[1] - a[1]) / l) * e) / 3) + ',' + floor((a[1] + ((b[1] - a[1]) * s) / l + ((b[0] - a[0]) / l) * e) / 3)); } const free = (x: number, z: number) => !road.has(floor(x / 3) + ',' + floor(z / 3)) && !OPEN.some(([a, b, q]) => hypot(x - a, z - b) < q);
    const dens = tier === 'low' ? 0.45 : 1; for (const f of FIELDS) { const xs = f.p.map((q) => q[0]), zs = f.p.map((q) => q[1]), st = f.k === 1 ? 26 : f.k === 0 ? 13 : 8.5; for (let x = min(...xs); x < max(...xs); x += st) for (let z = min(...zs); z < max(...zs); z += st) { const a = x + (r() - 0.5) * st * 0.7, b = z + (r() - 0.5) * st * 0.7; if (r() < dens * (f.k === 1 ? 0.4 : 0.8) && inPoly(f.p, a, b) && free(a, b)) put(r() < 0.25 ? 1 : 0, a, b, 0.75 + r() * 0.6); } }
    // Hevsel: sıra sıra meyve ağaçları, tarla sınırlarında kavak dizileri; nehir boyu
    for (let x = 640; x < 2080; x += 13) for (let z = 480; z < 2300; z += 13) { const h = terrain(x, z); if (h > -34 || r() > dens * 0.9) continue; const cx = floor((x * 0.83 + z * 0.55) / 46), cz = floor((-x * 0.55 + z * 0.83) / 70), q = sin(cx * 127.1 + cz * 311.7) * 43758.5453, hh = q - floor(q), edge = ((((x * 0.83 + z * 0.55) / 46) % 1) + 1) % 1 < 0.22; if (edge ? r() < 0.8 : hh > 0.36 && r() < 0.9) { const a = x + (r() - 0.5) * 5, b = z + (r() - 0.5) * 5; if (free(a, b)) put(edge ? 1 : 0, a, b, 0.8 + r() * 0.5); } }
    for (let i = 1; i < RIVER_PTS.length; i++) { const [a, b] = [RIVER_PTS[i - 1], RIVER_PTS[i]], l = hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l; s += 11 / dens) for (const k of [-1, 1]) { const e = k * (RIVER_W / 2 + 15 + r() * 14), x = a[0] + ((b[0] - a[0]) * s) / l - ((b[1] - a[1]) / l) * e, z = a[1] + ((b[1] - a[1]) * s) / l + ((b[0] - a[0]) / l) * e; put(r() < 0.6 ? 1 : 0, x, z, 0.7 + r() * 0.6); } }
    for (let i = 0; i < 700 * dens; i++) { const x = -500 + r() * 1800, z = -720 + r() * 1500; if (free(x, z)) put(r() < 0.3 ? 1 : 0, x, z, 0.7 + r() * 0.5); }
    const mat = leafMat(), list: { x: number; z: number; near: THREE.InstancedMesh; far: THREE.InstancedMesh }[] = []; let n = 0;
    for (const [k, c] of cells) { const [i, j] = k.split(',').map(Number); c.forEach((a, t) => { if (!a.length) return; const im = new THREE.InstancedBufferAttribute(new Float32Array(a), 16), mk = (g: THREE.BufferGeometry, cast: boolean) => { const q = new THREE.InstancedMesh(g, mat, a.length / 16); q.instanceMatrix = im; q.computeBoundingSphere(); q.castShadow = cast; q.receiveShadow = cast; return q; }; n += a.length / 16; list.push({ x: (i + 0.5) * 240, z: (j + 0.5) * 240, near: mk(geos[t][0], true), far: mk(geos[t][1], false) }); }); }
    return { list, n }; }, [tier]);
  const tick = useRef(0); useFrame(({ camera }) => { if (tick.current++ % 15) return; for (const c of o.list) { const d = hypot(c.x - camera.position.x, c.z - camera.position.z), k = d < (tier === 'low' ? 150 : 270); c.near.visible = k; c.far.visible = !k && d < 2600; } });
  return <group ref={root} userData={{ keep: true }}>{o.list.map((c, i) => <group key={i}><primitive object={c.near} /><primitive object={c.far} /></group>)}</group>;
}
/** Ot kartları oyuncunun çevresinde tutulur (40 m); yalnız çim, bahçe ve boş toprakta */
export function Grass({ tier, live }: { tier: Tier; live: { x: number; z: number; y: number } }) {
  const n = tier === 'low' ? 1500 : 5200, R = 42, ref = useRef<THREE.InstancedMesh>(null), at = useRef<V2>([1e9, 0]), { geo, mat } = useGrassCards(), seed = useMemo(() => { const r = rng(9); return Array.from({ length: n }, () => [r() * 2 * R, r() * 2 * R, r(), r()]); }, [n]);
  useFrame(() => { const im = ref.current; if (!im || !fineData || hypot(live.x - at.current[0], live.z - at.current[1]) < 5) return; at.current = [live.x, live.z]; const o = new THREE.Object3D(), c = new THREE.Color(), w = 2 * R; let k = 0;
    for (const [a, b, u, v] of seed) { const x = live.x - R + ((((a - live.x) % w) + w) % w), z = live.z - R + ((((b - live.z) % w) + w) % w), g = green(x, z); if (u > g || solid(x, z, 0.35)) continue; const low = terrain(x, z) < -34, s = (0.32 + v * 0.45) * min(1, (R - hypot(x - live.x, z - live.z)) / 8 + 0.01); if (s < 0.05) continue; o.position.set(x, terrain(x, z) - 0.04, z); o.rotation.y = u * 9; o.scale.set(s * 1.3, s, s * 1.3); o.updateMatrix(); im.setMatrixAt(k, o.matrix); c.setHSL(low ? 0.24 + u * 0.03 : 0.14 + v * 0.06, 0.4, low ? 0.36 : 0.44 + u * 0.08); im.setColorAt(k++, c); }
    im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} receiveShadow />;
}
export function Hills() {
  const list = useMemo(() => { const r = rng(41); return Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * PI * 2 + r() * 0.3, d = 3300 + r() * 500, k = a > 2.2 && a < 4.2; return { p: [cos(a) * d + 500, k ? -20 : -70, sin(a) * d + 700] as P3, g: mountainGeo(900 + r() * 500, (k ? 190 : 110) + r() * 60, 60 + i, 2, '#8f8468') }; }); }, []);
  return <group>{list.map((q, i) => <mesh key={i} geometry={q.g} position={q.p}><meshStandardMaterial vertexColors roughness={1} /></mesh>)}</group>;
}
