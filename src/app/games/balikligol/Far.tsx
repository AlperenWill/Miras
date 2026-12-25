/**
 * Balıklıgöl — uzak görünüm (gezilemez): arazi (SRTM), kentin gerçek yapı izleri, kale ve iki sütun, Mevlid-i Halil Camii.
 * Yapı yükseklikleri temsilîdir; kale duvarı gerçek çevre izindedir, sütunların ve Mevlid-i Halil Camii'nin yeri yaklaşıktır.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useLoader } from '@react-three/fiber';
import { NOISE, WORLD } from '../shared/stonekit';
import { Buf, noise, type P3 } from '../shared/archgeo';
import { rng, type Tier } from '../shared/walkKit';
import { CASTLE, COLUMNS, CORE, FAR_BUILDINGS, GRID, ROADS, inPoly, segDist, terrain, type V2 } from './site';
import { canvasTex, type Mats } from './mats';
import { grassTex } from './Nature';
import { domeProf, prism } from './Buildings';

const { min, max, hypot, floor, abs, PI, sin, cos } = Math;
const HILL = { x0: -300, x1: 200, z0: 160, z1: 360 };
const inHill = (x: number, z: number) => x > HILL.x0 && x < HILL.x1 && z > HILL.z0 && z < HILL.z1;
const n2 = (x: number, z: number) => noise(x * 0.9 + noise(z * 0.7) * 3) * 0.5 + noise(z * 0.8 + noise(x * 0.6 + 9) * 3 + 40) * 0.5;
/** Kale yamacı: surun dibine doğru dikleşen, yarıklı kaya */
export function rock(x: number, z: number) { const h = terrain(x, z), e = min(1, max(0, (x - HILL.x0) / 60), max(0, (HILL.x1 - x) / 60)) * min(1, max(0, (z - HILL.z0) / 25), max(0, (HILL.z1 - z) / 30)); let d = Infinity; if (!inPoly(CASTLE, x, z)) for (let i = 0; i < CASTLE.length; i++) d = min(d, segDist(CASTLE[i], CASTLE[(i + 1) % CASTLE.length], x, z)); else d = 0; const c = max(0, 1 - d / 42), k = max(0, 1 - d / 17); return h + e * (c * c * 5 + k * k * (3 - 2 * k) * 6 + (n2(x * 0.12, z * 0.12) - 0.5) * 6 * min(1, c + 0.25) + (n2(x * 0.45, z * 0.45) - 0.5) * 2.2 * c); }

/** Yamaç: dik yüzlerde sıcak gri-turuncu kireçtaşı, yatık yerlerde bahar otu ve sarı çiçek lekeleri */
const GRASS = `vec3 gc = texture2D(uGrass, vW.xz*.31).rgb * (.62 + .75*texture2D(uGrass, vW.xz*.043).g); gc = mix(gc, gc*vec3(1.28,1.08,.72), smoothstep(.45,.8,pn(vW*.13))*.6);`;
function hillMat(t: THREE.Texture) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  m.onBeforeCompile = (sh) => { sh.uniforms.tT = { value: t }; sh.uniforms.uGrass = { value: grassTex() }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', WORLD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform sampler2D tT, uGrass;\n${NOISE}`).replace('#include <map_fragment>', `
vec3 gn = normalize(cross(dFdx(vW), dFdy(vW))), fn = pow(abs(gn), vec3(4.)); fn /= fn.x+fn.y+fn.z; vec3 q = vW/11.;
vec3 tx = texture2D(tT, q.zy).rgb*fn.x + texture2D(tT, q.xz).rgb*fn.y + texture2D(tT, q.xy).rgb*fn.z; float l = dot(tx, vec3(.33)) * 7.5;
vec3 kaya = mix(vec3(.50,.40,.29), vec3(.56,.36,.21), smoothstep(.4,.75,pn(vW*.09))) * clamp(l, .35, 1.7); kaya *= .72 + .5*pn(vW*vec3(.35,.9,.35));
vec3 ot = mix(vec3(.17,.20,.075), vec3(.30,.27,.12), pn(vW*.16)) * (.6 + .7*pn(vW*1.3)); ot = mix(ot, vec3(.62,.50,.10), smoothstep(.72,.86,pn(vW*.9))*.5);
${GRASS} ot = mix(gc, ot, smoothstep(162., 200., vW.z + (pn(vW*.06)-.5)*26.));
float g = smoothstep(.70,.90, abs(gn.y) + (pn(vW*.22)-.5)*.34); diffuseColor.rgb *= mix(kaya, ot, g);`); };
  m.customProgramCacheKey = () => 'urfa-yamac'; return m;
}
/** Düz arazi: haritadaki yeşil yerlerde gezilen alandaki çimin aynısı sürer */
function landMat(map: THREE.Texture) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 1 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uGrass = { value: grassTex() }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', WORLD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform sampler2D uGrass;\n${NOISE}`).replace('#include <map_fragment>', `#include <map_fragment>
${GRASS} diffuseColor.rgb = mix(diffuseColor.rgb * (.8 + .4*pn(vW*.35)), gc, smoothstep(0., .03, diffuseColor.g - diffuseColor.r));`); };
  m.customProgramCacheKey = () => 'urfa-arazi'; return m;
}
function Land({ tier }: { tier: Tier }) {
  const kaya = useLoader(THREE.TextureLoader, `${import.meta.env.BASE_URL}diyarbakir/kaya.webp`);
  const o = useMemo(() => { const G = GRID, W = 2048, H = Math.round((W * (G.nz - 1)) / (G.nx - 1)), k = W / ((G.nx - 1) * G.s);
    const map = canvasTex(W, H, (g, r) => { g.fillStyle = '#a5946e'; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '126,124,80' : '184,166,130'},.25)`; g.beginPath(); g.ellipse(r() * W, r() * H, 8 + r() * 40, 6 + r() * 26, r() * 3, 0, 7); g.fill(); }
      const X = (x: number) => (x - G.x0) * k, Z = (z: number) => (z - G.z0) * k; g.fillStyle = 'rgba(84,104,50,.95)'; g.beginPath(); g.ellipse(X(20), Z(110), 230 * k, 78 * k, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(196,180,150,.9)'; g.beginPath(); g.ellipse(X(-40), Z(250), 210 * k, 62 * k, 0, 0, 7); g.fill();
      g.lineCap = g.lineJoin = 'round'; for (const q of ROADS) { g.beginPath(); q.p.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.strokeStyle = q.w > 6 ? '#8d8a85' : '#a39b8c'; g.lineWidth = q.w * k; g.stroke(); } }, true, 61); map.flipY = false; map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
    const mk = (x0: number, x1: number, z0: number, z1: number, s: number, f: (x: number, z: number) => number, skip: (x: number, z: number) => boolean, rocky: boolean) => { const nx = Math.round((x1 - x0) / s), nz = Math.round((z1 - z0) / s), pos: number[] = [], uv: number[] = [], col: number[] = [], id: number[] = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * s, z = z0 + j * s; pos.push(x, f(x, z), z); uv.push((x - G.x0) / ((G.nx - 1) * G.s), (z - G.z0) / ((G.nz - 1) * G.s)); const v = rocky ? 0.78 + 0.45 * n2(x * 0.3, z * 0.3) : 1; col.push(v, v * 0.99, v * 0.97); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (skip(x0 + (i + 0.5) * s, z0 + (j + 0.5) * s)) continue; const a = j * (nx + 1) + i; id.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(id); g.computeVertexNormals(); return g; };
    const land = mk(G.x0, G.x0 + (G.nx - 1) * G.s, G.z0, G.z0 + (G.nz - 1) * G.s, G.s, terrain, (x, z) => (x > CORE.x0 && x < CORE.x1 && z > CORE.z0 && z < CORE.z1) || inHill(x, z), false), hill = mk(HILL.x0, HILL.x1, HILL.z0, HILL.z1, tier === 'low' ? 10 : 4, rock, () => false, true);
    return { land, hill, mat: landMat(map), flat: hillMat(kaya) }; }, [tier, kaya]);
  useEffect(() => () => { o.land.dispose(); o.hill.dispose(); o.mat.map?.dispose(); o.mat.dispose(); o.flat.dispose(); }, [o]);
  return <group><mesh geometry={o.land} material={o.mat} /><mesh geometry={o.hill} material={o.flat} /></group>;
}
/** Kent: gerçek izlerden yükseltilmiş yapılar, 560 m'nin ötesinde temsilî bloklar */
function City({ tier }: { tier: Tier }) {
  const o = useMemo(() => { const r = rng(23), b = new Buf(true), rf = new Buf(true), cols: P3[] = [[0.93, 0.87, 0.75], [0.88, 0.8, 0.66], [0.95, 0.92, 0.86], [0.84, 0.76, 0.64], [0.9, 0.82, 0.74], [0.8, 0.78, 0.74]], low = tier === 'low';
    const block = (p: V2[], h: number, base: number, top: number) => { b.tint = cols[floor(r() * cols.length)]; const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length; p.forEach((a, i) => { const c = p[(i + 1) % p.length], l = hypot(c[0] - a[0], c[1] - a[1]); if (l < 0.5) return; let n: P3 = [-(c[1] - a[1]) / l, 0, (c[0] - a[0]) / l]; const m: V2 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; if (inPoly(p, m[0] + n[0] * 0.4, m[1] + n[2] * 0.4)) n = [-n[0], 0, -n[2]]; const w = max(1, Math.round(l / 3.4)) / 4, u = floor(r() * 4) / 4, y1 = top + h, v = floor((y1 - base) / 3.1 + 0.5) / 4; b.quad([a[0], base, a[1]], [c[0], base, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]], n, [u, 1 - v, u + w, 1 - v, u + w, 1, u, 1]); });
      const q = 0.82 + r() * 0.25; rf.tint = r() < 0.12 ? [0.5, 0.3, 0.22] : [0.56 * q, 0.5 * q, 0.42 * q]; rf.flat(p, top + h, 8); if (!low && r() < 0.6 && h > 5) { rf.tint = [0.62, 0.58, 0.52]; rf.box(cx + (r() - 0.5) * 3, cz + (r() - 0.5) * 3, top + h, 1.2 + r(), 0.8 + r() * 0.8, 0.8 + r() * 0.5, 1, 0, 8); } };
    for (const p of FAR_BUILDINGS) { const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length; if (inPoly(CASTLE, cx, cz) || hypot(cx - MH[0], cz - MH[1]) < 42 || (cz > 150 && cz < 235 && cx > -230 && cx < 150)) continue; const hs = p.map((q) => terrain(...q)), lo = min(...hs), hi = max(...hs), old = hypot(cx, cz) < 330; block(p, old ? 5.5 + r() * 4 : 7 + r() * 9, lo - 1, (lo + hi) / 2); }
    const far = low ? 700 : 1900; for (let i = 0; i < far; i++) { const x = -1050 + r() * 2150, z = -860 + r() * 1900; if (max(abs(x), abs(z)) < 575 || ROADS.some(() => false)) continue; const a = r() * 0.6, w = 5 + r() * 7, d = 5 + r() * 6, c = cos(a), s = sin(a), y = terrain(x, z); block([[-w, -d], [w, -d], [w, d], [-w, d]].map(([p, q]) => [x + p * c - q * s, z + p * s + q * c] as V2), 7 + r() * 13, y - 4, y); }
    const win = canvasTex(256, 256, (g, q) => { g.fillStyle = '#e6d3b4'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64, y = j * 64; g.fillStyle = `rgba(0,0,0,${0.02 + q() * 0.05})`; g.fillRect(x, y, 64, 64); g.fillStyle = 'rgba(90,80,66,.35)'; g.fillRect(x, y + 61, 64, 3); if (q() < 0.86) { const w = q() < 0.3 ? 32 : 20; g.fillStyle = '#5a6066'; g.fillRect(x + 32 - w / 2, y + 16, w, 28); g.fillStyle = 'rgba(180,200,212,.35)'; g.fillRect(x + 32 - w / 2, y + 16, w, 10); g.fillStyle = '#d9d0be'; g.fillRect(x + 29 - w / 2, y + 44, w + 6, 4); } } }, true, 77);
    return { walls: b.geo(), roofs: rf.geo(), wm: new THREE.MeshStandardMaterial({ map: win, vertexColors: true, roughness: 0.95 }), rm: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }) }; }, [tier]);
  useEffect(() => () => { o.walls.dispose(); o.roofs.dispose(); o.wm.map?.dispose(); o.wm.dispose(); o.rm.dispose(); }, [o]);
  return <group><mesh geometry={o.walls} material={o.wm} /><mesh geometry={o.roofs} material={o.rm} /></group>;
}
const MH: V2 = [200, 168];
/** Kale duvarları, kuleler, bayrak ve iki sütun */
function Castle({ m }: { m: Mats }) {
  const o = useMemo(() => { const b = new Buf(true), p = new Buf(true), P = CASTLE, r = rng(19), S = 6, T = 1.6;
    const edges = P.map((a, i) => { const c = P[(i + 1) % P.length], l = hypot(c[0] - a[0], c[1] - a[1]); return { a, l, u: [(c[0] - a[0]) / (l || 1), (c[1] - a[1]) / (l || 1)] as V2 }; }).filter((e) => e.l > 0.4), total = edges.reduce((s, e) => s + e.l, 0);
    // sur 20-28 m'lik düz üstlü bölümlere ayrılır; bölüm değişiminde kule durur
    const at = (s: number): V2 => { let q = ((s % total) + total) % total; for (const e of edges) { if (q <= e.l) return [e.a[0] + e.u[0] * q, e.a[1] + e.u[1] * q]; q -= e.l; } return edges[0].a; };
    const cut = [0]; while (cut[cut.length - 1] < total - 34) cut.push(cut[cut.length - 1] + 20 + r() * 8); const tops = cut.map((s, i) => { const e = cut[i + 1] ?? total; let m = 0; for (let k = 0; k <= 6; k++) m += rock(...at(s + ((e - s) * k) / 6)) / 7; return Math.round((m + 8.6 + r() * 1.6) / 0.6) * 0.6; }), sec = (s: number) => { let i = 0; while (i < cut.length - 1 && cut[i + 1] <= s) i++; return i; };
    let acc = 0; for (const { a, l, u } of edges) { const n = max(1, Math.ceil(l / 2.2)); let nx = -u[1], nz = u[0]; if (inPoly(P, a[0] + u[0] * l / 2 + nx, a[1] + u[1] * l / 2 + nz)) { nx = -nx; nz = -nz; }
      for (let j = 0; j < n; j++) { const s0 = (j * l) / n, s1 = ((j + 1) * l) / n, A: V2 = [a[0] + u[0] * s0, a[1] + u[1] * s0], B: V2 = [a[0] + u[0] * s1, a[1] + u[1] * s1], g = min(rock(...A), rock(...B)) - 5, y = max(g + 8, tops[sec(acc + (s0 + s1) / 2)] - (r() < 0.16 ? 0.5 + r() * 0.8 : 0)), v = 0.9 + r() * 0.1; b.tint = [v, v * 0.985, v * 0.96]; const u0 = (acc + s0) / S, u1 = (acc + s1) / S, I = (q: V2): V2 => [q[0] - nx * T, q[1] - nz * T], [Ai, Bi] = [I(A), I(B)];
        for (const [p0, p1, e] of [[A, B, 1], [Ai, Bi, -1]] as [V2, V2, number][]) b.quad([p0[0], g, p0[1]], [p1[0], g, p1[1]], [p1[0], y, p1[1]], [p0[0], y, p0[1]], [nx * e, 0, nz * e], [u0, g / S, u1, g / S, u1, y / S, u0, y / S]);
        b.quad([A[0], y, A[1]], [B[0], y, B[1]], [Bi[0], y, Bi[1]], [Ai[0], y, Ai[1]], [0, 1, 0], [u0, 0, u1, 0, u1, T / S, u0, T / S]); for (const [p0, p1, e] of [[A, Ai, -1], [B, Bi, 1]] as [V2, V2, number][]) b.quad([p0[0], y - 6, p0[1]], [p1[0], y - 6, p1[1]], [p1[0], y, p1[1]], [p0[0], y, p0[1]], [u[0] * e, 0, u[1] * e], [0, (y - 6) / S, T / S, (y - 6) / S, T / S, y / S, 0, y / S]); } acc += l; }
    // kare burçlar: komşu duvardan biraz yüksek, dışa taşkın
    cut.forEach((s, i) => { const [x, z] = at(s), q = at(s + 1), d = hypot(q[0] - x, q[1] - z) || 1, u: V2 = [(q[0] - x) / d, (q[1] - z) / d], g = rock(x, z) - 6, y = max(tops[i], tops[(i + cut.length - 1) % cut.length]) + 1.2 + r() * 1.2, v = 0.93 + r() * 0.1, h = 2.9 + r() * 0.8; b.tint = [v, v * 0.985, v * 0.96]; b.box(x, z, g, y - g, h, 2.9, u[0], u[1], S); });
    // iki sütun: sur üstü düzeyindeki taş kaide, tamburlar, Korint başlık (17,25 m)
    p.tint = [0.96, 0.9, 0.79]; for (const [x, z] of COLUMNS) { const g0 = rock(x, z) - 3, g = max(rock(x, z), wallNear(x, z)); b.tint = [0.98, 0.965, 0.94]; b.box(x, z, g0, g - g0, 2.1, 2.1, 1, 0, S); p.box(x, z, g, 1.3, 1.25, 1.25, 1, 0, 4); const prof: [number, number][] = [[1.05, g + 1.3], [1.08, g + 1.5], [0.86, g + 1.7]]; for (let i = 0; i <= 13; i++) { const y = g + 1.7 + i; prof.push([0.82 - i * 0.008, y], [0.82 - i * 0.008, y + 0.96], [0.78 - i * 0.008, y + 0.98]); } prof.push([0.76, g + 15.6], [0.86, g + 15.8], [0.8, g + 16], [0.95, g + 16.6], [1.15, g + 17]); p.lathe(x, z, prof, 16, 4); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; p.box(x + sin(a) * 0.95, z + cos(a) * 0.95, g + 16 + (i % 2) * 0.35, 0.5, 0.14, 0.12, cos(a), -sin(a), 4, true); } p.box(x, z, g + 17, 0.25, 1.15, 1.15, 1, 0, 4, true); }
    function wallNear(x: number, z: number) { let d = Infinity, y = 0; for (let s = 0; s < total; s += 2) { const q = at(s), e = hypot(q[0] - x, q[1] - z); if (e < d) { d = e; y = tops[sec(s)]; } } return y - 0.6; }
    return { b: b.geo(), p: p.geo() }; }, []);
  const [fx, fz] = [58, 246], fy = rock(fx, fz);
  return <group><mesh geometry={o.b} material={m.sur} /><mesh geometry={o.p} material={m.plain} /><Flag at={[fx, fy, fz]} /></group>;
}
/** Kaledeki bayrak direği */
function Flag({ at: [x, y, z] }: { at: P3 }) {
  const t = useMemo(() => canvasTex(192, 128, (g) => { g.fillStyle = '#e30a17'; g.fillRect(0, 0, 192, 128); g.fillStyle = '#fff'; g.beginPath(); g.arc(68, 64, 32, 0, 7); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(76, 64, 25.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = PI + (i * 4 * PI) / 5; g.lineTo(112 + cos(a) * 16, 64 + sin(a) * 16); } g.closePath(); g.fill(); }), []), geo = useMemo(() => { const g = new THREE.PlaneGeometry(9, 6, 12, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const u = (a.getX(i) + 4.5) / 9; a.setZ(i, sin(u * 7) * 0.5 * u); a.setY(i, a.getY(i) - u * 0.5); } g.computeVertexNormals(); g.translate(4.6, 0, 0); return g; }, []);
  return <group position={[x, y, z]}><mesh position-y={9}><cylinderGeometry args={[0.12, 0.2, 18, 8]} /><meshStandardMaterial color="#dcdcdc" /></mesh><mesh geometry={geo} position-y={14.8} rotation-y={PI + 0.3} scale-x={1}><meshStandardMaterial map={t} side={THREE.DoubleSide} roughness={0.8} /></mesh></group>;
}
/** Mevlid-i Halil Camii: uzaktan görülen büyük kubbeli cami (yeri ve ölçüsü yaklaşık) */
function MevlidiHalil({ m }: { m: Mats }) {
  const o = useMemo(() => { const s = new Buf(true), l = new Buf(), p = new Buf(true), [x, z] = MH, g = terrain(x, z) - 3, A: V2 = [0.98, 0.2], at = (a: number, b: number): V2 => [x + A[0] * a - A[1] * b, z + A[1] * a + A[0] * b]; s.tint = [1.02, 0.98, 0.9]; p.tint = [0.86, 0.8, 0.68];
    s.box(x, z, g, 13, 16, 14, ...A, 4); p.box(x, z, g + 13, 0.4, 16.3, 14.3, ...A, 4, true); s.box(x, z, g + 13, 4.4, 10.5, 10.5, ...A, 4); prism(s, x, z, 8, 9.4, 9.2, g + 17.4, g + 21, 0.2); p.lathe(x, z, [[9.6, g + 21], [9.6, g + 21.4], [8.8, g + 21.5]], 32, 4); l.lathe(x, z, domeProf(8.8, 7.4, g + 21.5), 32, 4); l.lathe(x, z, [[0.16, g + 28.8], [0.4, g + 29.5], [0.1, g + 30], [0.0001, g + 31.4]], 8, 4);
    for (const [a, b] of [[-11.6, -9.6], [11.6, -9.6], [11.6, 9.6], [-11.6, 9.6]]) { const [q, w] = at(a, b); prism(s, q, w, 8, 3.7, 3.7, g + 13, g + 14.6, 0.2); l.lathe(q, w, domeProf(3.6, 3, g + 14.6), 20, 4); } const [cx, cz] = at(0, -23); s.box(cx, cz, g, 8, 16, 9, ...A, 4); for (let i = -3; i <= 3; i++) { const [q, w] = at(i * 4.5, -29.4); l.lathe(q, w, domeProf(2, 1.6, g + 8), 14, 4); }
    for (const e of [-1, 1]) { const [q, w] = at(e * 18, -15); s.box(q, w, g, 12, 1.9, 1.9, ...A, 4); s.lathe(q, w, [[1.6, g + 12], [1.35, g + 14], [1.25, g + 30], [1.5, g + 30.8], [2.2, g + 32], [2.2, g + 33.2], [1.05, g + 33.3], [1.0, g + 40]], 16, 4); l.lathe(q, w, [[1.25, g + 40], [0.6, g + 44], [0.0001, g + 48]], 16, 4); }
    const w = new Buf(); for (const [n, t, hw, d] of [[[-A[0], -A[1]], [A[1], -A[0]], 14, 16], [[A[1], -A[0]], [A[0], A[1]], 16, 14], [[-A[1], A[0]], [A[0], A[1]], 16, 14]] as [V2, V2, number, number][]) for (let i = -2; i <= 2; i++) for (const y of [2.5, 7.6]) { const c = i * (hw / 2.8), Q = (e: number, yy: number): P3 => [x + n[0] * (d + 0.05) + t[0] * (c + e), g + yy, z + n[1] * (d + 0.05) + t[1] * (c + e)]; w.quad(Q(-0.8, y), Q(0.8, y), Q(0.8, y + 3.2), Q(-0.8, y + 3.2), [n[0], 0, n[1]], [0, 0, 1, 0, 1, 1, 0, 1]); }
    return { s: s.geo(), l: l.geo(), p: p.geo(), w: w.geo() }; }, []);
  return <group><mesh geometry={o.s} material={m.stone} /><mesh geometry={o.l} material={m.lead} /><mesh geometry={o.p} material={m.plain} /><mesh geometry={o.w} material={m.win} /></group>;
}
export function Far({ m, tier }: { m: Mats; tier: Tier }) { return <group><Land tier={tier} /><City tier={tier} /><Castle m={m} /><MevlidiHalil m={m} /></group>; }
