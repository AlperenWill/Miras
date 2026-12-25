/** Balıklıgöl — zemin, göller, balıklar, ağaçlar ve bahçe donanımı */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { Buf, type P3 } from '../shared/archgeo';
import { CAM, CINAR, SERVI, growTree, leafMaterial, type Detail } from './agac';
import { useGrassCards } from '../shared/scenery';
import { ScanModel } from '../shared/ScanModel';
import { rng, type Tier } from '../shared/walkKit';
import { useXr } from '../shared/xr/GameVR';
import { BOXES, CORE, COURT, COURTYARD, COURT_POLY, FT, GARDEN_STEPS, LAKE, LIMIT, PATHS, PAVILION, PERGOLA, STAND, TREES, WATER_Y, ZELIHA, at, blocked, boxDist, edgeDist, floorAt, inPoly, pathDist, toShore, type V2 } from './site';
import { canvasTex, type Mats } from './mats';
import { Kit, framed } from './Buildings';

const { min, max, hypot, sin, cos, PI, floor } = Math;
export const SUN_DIR = new THREE.Vector3(-0.5, 0.72, 0.62).normalize();   // öğleden sonra: güneş güneybatıda, göle bakan cephe aydınlık

/* ===================== zemin ===================== */
const K = 9, MW = (CORE.x1 - CORE.x0) * K, MH = (CORE.z1 - CORE.z0) * K;
/** Çimen/döşeme haritası: beyaz = döşeme, siyah = çimen, gri = toprak. Yollar OpenStreetMap izlerinden */
function maskCanvas() {
  const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d')!, P = (p: V2[], close = true) => { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo((x - CORE.x0) * K, (z - CORE.z0) * K) : g.moveTo((x - CORE.x0) * K, (z - CORE.z0) * K))); if (close) g.closePath(); }, W = '#fff', G = '#000';
  g.fillStyle = G; g.fillRect(0, 0, MW, MH); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = g.fillStyle = W;
  for (const p of PATHS) { P(p, false); g.lineWidth = 3.4 * K; g.stroke(); }
  // göllerin çevresi, batı meydanı, doğu meydanı
  P(LAKE); g.lineWidth = 12.5 * K; g.stroke(); P(ZELIHA); g.lineWidth = 8 * K; g.stroke(); P([[-80, -40], [-44, -40], [-44, 16], [-20, 12], [-20, 33], [-72, 33], [-80, 30]]); g.fill(); P([[96, 40], [103, -40], [140, -40], [140, 40]]); g.fill(); g.fillRect((25 - CORE.x0) * K, (132 - CORE.z0) * K, 28 * K, 11 * K);
  // avlu: çimenler ve yürüme yolları
  g.save(); P(COURT_POLY); g.clip(); g.fillStyle = G; g.fillRect(0, 0, MW, MH); g.fillStyle = W; const C = COURTYARD, R = (x0: number, x1: number, z0: number, z1: number) => g.fillRect((x0 - CORE.x0) * K, (z0 - CORE.z0) * K, (x1 - x0) * K, (z1 - z0) * K);
  R(37, 103, -30, C.north.porch + 1.6); R(C.east.porch - 1.6, 104, -30, 12); R(37, C.west.porch + 1.5, -30, 0); R(C.pool.x - 5, C.pool.x + 5, -22, 6); R(44, 97, -11.2, -8.6); R(-50, -29.5, -30, 4); R(-31, 37, -26.4, -23.6); g.strokeStyle = W; g.lineWidth = 7.2 * K; P([at(-12, -2.8), at(141, -2.8)], false); g.stroke(); P([at(92, -9), at(113, -9)], false); g.lineWidth = 9 * K; g.stroke(); P([[-10, -24], [-7, -4]], false); g.lineWidth = 2.4 * K; g.stroke(); P([[20, -24], [22, 0]], false); g.stroke(); g.restore(); return c;
}
let maskC: HTMLCanvasElement | null = null, maskD: ImageData | null = null;
const mask = () => (maskC ??= maskCanvas());
/** 0 çimen … 1 döşeme */
export const paved = (x: number, z: number) => { maskD ??= mask().getContext('2d')!.getImageData(0, 0, MW, MH); const i = floor((x - CORE.x0) * K), j = floor((z - CORE.z0) * K); return i < 0 || j < 0 || i >= MW || j >= MH ? 1 : maskD.data[(j * MW + i) * 4] / 255; };

/** Çim dokusu: gezilen alan ve arkasındaki arazi aynı dokuyu kullanır */
let grassT: THREE.CanvasTexture | null = null;
export const grassTex = () => (grassT ??= canvasTex(512, 512, (g, r) => { g.fillStyle = '#6b8343'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '60,84,34' : '142,146,78'},.16)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 14 + r() * 40, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 15000; i++) { const v = r(); g.strokeStyle = v < 0.45 ? 'rgba(44,66,22,.42)' : v < 0.9 ? 'rgba(146,170,84,.4)' : 'rgba(190,176,112,.4)'; const x = r() * 512, y = r() * 512, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * 7, y + sin(a) * 7); g.stroke(); } }, true, 31));
export function Ground({ m }: { m: Mats }) {
  const o = useMemo(() => {
    const mk = new THREE.CanvasTexture(mask()); mk.flipY = false; mk.anisotropy = 8; mk.wrapS = mk.wrapT = THREE.ClampToEdgeWrapping;
    const grass = grassTex();
    const mat = m.paving.clone(); mat.vertexColors = false; const inner = m.paving.onBeforeCompile; mat.onBeforeCompile = (sh, gl) => { inner.call(m.paving, sh, gl); sh.uniforms.uMask = { value: mk }; sh.uniforms.uGrass = { value: grass };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uMask, uGrass; float gMix;').replace('#include <map_fragment>', `#include <map_fragment>
vec2 mu = (vW.xz - vec2(${CORE.x0}., ${CORE.z0}.)) / vec2(${CORE.x1 - CORE.x0}., ${CORE.z1 - CORE.z0}.); gMix = 1. - smoothstep(.35,.65,texture2D(uMask, mu).r + (pn(vW*2.1)-.5)*.12);
vec3 gc = texture2D(uGrass, vW.xz*.31).rgb * (.62 + .75*texture2D(uGrass, vW.xz*.043).g); gc = mix(gc, gc*vec3(1.28,1.08,.72), smoothstep(.45,.8,pn(vW*.13))*.6);
float kerb = smoothstep(.12,.5,gMix) * (1.-smoothstep(.5,.92,gMix)); diffuseColor.rgb = mix(diffuseColor.rgb, gc, gMix); diffuseColor.rgb *= 1. - .35*kerb;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 1., gMix);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, normalize(vNormal), gMix));'); }; mat.customProgramCacheKey = () => 'urfa-zemin';
    // düz çekirdek: göl ve avlu oyulmuş
    const sh = (p: V2[]) => p.map(([x, z]) => new THREE.Vector2(x, z)), core = [[CORE.x0, CORE.z0], [CORE.x1, CORE.z0], [CORE.x1, CORE.z1], [CORE.x0, CORE.z1]] as V2[], gs = GARDEN_STEPS;
    const court: V2[] = [[-31.4, -28.9], [103.2, -28.9], [103.2, 9.5], at(139.9, FT), at(-9.8, FT), [gs.x1, -12], [gs.x1, -19.7], [-31.4, -19.7]];
    const flat = (outer: V2[], holes: V2[][], y: number) => { const all = [outer, ...holes].map(sh), pts = all.flat(), pos: number[] = [], nor: number[] = [], uv: number[] = []; for (const t of THREE.ShapeUtils.triangulateShape(all[0], all.slice(1))) { const [a, b, c] = t.map((i) => pts[i]), cr = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); for (const q of cr > 0 ? [a, c, b] : [a, b, c]) { pos.push(q.x, y, q.y); nor.push(0, 1, 0); uv.push(q.x / 4, q.y / 4); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
    const lakeHole: V2[] = [...LAKE.slice(0, 4), at(-9.8, FT + 0.95), at(133.8, FT + 0.95), ...LAKE.slice(7)], y: V2[] = LAKE; void y;
    const ground = flat(core, [lakeHole, ZELIHA], 0), up = flat(court, [], COURT);
    // rıhtım duvarları, göl dibi, bahçe basamakları, avlunun batı duvarı
    const b = new Buf(true), rim = (p: V2[], skip: (a: V2, c: V2) => boolean) => p.forEach((a, i) => { const c = p[(i + 1) % p.length]; if (skip(a, c)) return; const l = hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l; b.tint = [0.95, 0.92, 0.86]; b.box((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, -2, 2.02, l / 2, 0.3, ux, uz, 4); b.tint = [1.08, 1.05, 0.98]; b.box((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0.0, 0.1, l / 2 + 0.05, 0.36, ux, uz, 4); });
    rim(LAKE, (a, c) => toShore(...a)[1] < 1.5 && toShore(...c)[1] < 1.5 && toShore(...a)[0] > -2 && toShore(...c)[0] > -2); rim(ZELIHA, () => false);
    b.tint = [0.2, 0.24, 0.13]; b.flat(LAKE, -1.75, 4); b.flat(ZELIHA, -1.75, 4); b.tint = [1, 0.98, 0.93]; for (let i = 0; i < 7; i++) b.box(gs.x0 + ((i + 0.5) * (gs.x1 - gs.x0)) / 7, (gs.z0 + gs.z1) / 2, -0.1, 0.1 + (COURT * (i + 1)) / 7, (gs.x1 - gs.x0) / 14, (gs.z1 - gs.z0) / 2, 1, 0, 4); b.tint = [0.95, 0.88, 0.74]; for (const [z0, z1] of [[-19.7, gs.z0], [gs.z1, -11.7]]) b.box(gs.x1 + 0.2, (z0 + z1) / 2, -0.2, COURT + 0.2, 0.2, (z1 - z0) / 2, 1, 0, 4); for (const z of [gs.z0 - 0.2, gs.z1 + 0.2]) b.box((gs.x0 + gs.x1) / 2, z, -0.2, COURT + 0.55, (gs.x1 - gs.x0) / 2, 0.2, 1, 0, 4);
    return { mat, ground, up, walls: b.geo() };
  }, [m]);
  return <group><mesh geometry={o.ground} material={o.mat} receiveShadow /><mesh geometry={o.up} material={o.mat} receiveShadow /><mesh geometry={o.walls} material={m.stone} receiveShadow castShadow /></group>;
}

/* ===================== su ===================== */
const VERT = `uniform mat4 textureMatrix; varying vec4 vUv4; varying vec3 vP; varying vec3 vV;
#include <common>
#include <fog_pars_vertex>
void main(){ vUv4 = textureMatrix * vec4(position,1.); vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; vV = cameraPosition - w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;
const FRAG = `uniform vec3 color; uniform sampler2D tDiffuse; uniform sampler2D uN; uniform float uT; uniform float uR; uniform vec3 uSun; uniform vec3 uDeep; varying vec4 vUv4; varying vec3 vP; varying vec3 vV;
#include <common>
#include <fog_pars_fragment>
void main(){ vec2 p = vP.xz; vec3 V = normalize(vV); float dist = length(vV);
vec2 n = texture2D(uN, p*.11 + uT*vec2(.011,.007)).xy + texture2D(uN, p*.31 - uT*vec2(.017,.012)).xy + .6*texture2D(uN, p*.83 + uT*vec2(-.02,.028)).xy - 1.3;
float calm = .5 + .5*texture2D(uN, p*.013 + uT*.002).x; n *= .85*(.45+.75*calm); vec3 N = normalize(vec3(n.x*.42, 1., n.y*.42));
float F = .035 + .965*pow(1.-max(dot(N,V),0.),5.); F = clamp(F*1.1+.04, 0., .55);
vec3 R = reflect(-V,N); vec3 sky = mix(vec3(.70,.78,.84), vec3(.30,.47,.68), clamp(R.y*1.4,0.,1.));
vec4 uv = vUv4; uv.xy += n*uv.w*vec2(.028,.075)*(.5+1./(1.+dist*.06)); vec3 rf = mix(sky, texture2DProj(tDiffuse, uv).rgb, uR);
vec3 body = mix(uDeep, color, .5+.5*calm*.6 + n.x*.12); vec3 c = mix(body, mix(vec3(dot(rf,vec3(.3,.6,.1))),rf,.6)*vec3(.86,.9,.68), F); vec3 H = normalize(V+uSun); c += vec3(1.,.93,.8)*pow(max(dot(N,H),0.),420.)*2.4;
gl_FragColor = vec4(c, clamp(.66 + F*.6 + smoothstep(4.,20.,dist)*.34, 0., 1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;
/** Göl yüzü: düzlemsel yansıma (düşük kademede ve VR'da yalnız gök rengi), dalga, güneş parıltısı */
export function Water({ tier }: { tier: Tier }) {
  const xr = useXr((x) => x.on), n = useMemo(() => canvasTex(256, 256, (g, r) => { const im = g.createImageData(256, 256), h = new Float32Array(65536), w = Array.from({ length: 26 }, () => { const a = r() * 6.283, k = 1 + floor(r() * 9); return [Math.round(cos(a) * k), Math.round(sin(a) * k), r() * 6.283, 1 / (1 + k * 0.6)]; }); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let v = 0; for (const [a, b, c, d] of w) v += sin(((x * a + y * b) / 256) * 2 * PI + c) * d; h[y * 256 + x] = v; } for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = y * 256 + x, dx = h[y * 256 + ((x + 1) & 255)] - h[y * 256 + ((x + 255) & 255)], dz = h[((y + 1) & 255) * 256 + x] - h[((y + 255) & 255) * 256 + x]; im.data[i * 4] = 128 + dx * 105; im.data[i * 4 + 1] = 128 + dz * 105; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }, false, 12), []);
  const list = useMemo(() => [LAKE, ZELIHA].map((p) => { const s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z))), size = tier === 'high' ? 1024 : 512;
    const r = new Reflector(new THREE.ShapeGeometry(s), { textureWidth: size, textureHeight: size, clipBias: 0.02, multisample: 0, shader: { name: 'UrfaSu', uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uN: { value: null }, uT: { value: 0 }, uR: { value: 1 }, uSun: { value: new THREE.Vector3() }, uDeep: { value: new THREE.Color() } }, vertexShader: VERT, fragmentShader: FRAG } });
    const mt = r.material as THREE.ShaderMaterial; mt.uniforms.color.value = new THREE.Color('#74824a'); mt.uniforms.uDeep.value = new THREE.Color('#4b5a31'); mt.uniforms.uN.value = n; mt.uniforms.uSun.value = SUN_DIR; mt.fog = true; mt.transparent = true; mt.depthWrite = false; r.rotation.x = -PI / 2; r.position.y = WATER_Y; return { r, mt, full: r.onBeforeRender }; }), [n, tier]);
  useEffect(() => { const flat = xr || tier === 'low'; for (const q of list) { q.r.onBeforeRender = flat ? () => undefined : q.full; q.mt.uniforms.uR.value = flat ? 0 : 1; } }, [list, xr, tier]);
  useEffect(() => () => list.forEach((q) => { q.r.geometry.dispose(); (q.r as unknown as { dispose: () => void }).dispose(); }), [list]);
  // uzaktaki göl için yansıma çizilmez
  useFrame(({ clock, camera }) => { for (const [i, q] of list.entries()) { q.mt.uniforms.uT.value = clock.elapsedTime; if (xr || tier === 'low') continue; const near = i ? edgeDist(ZELIHA, camera.position.x, camera.position.z) < 45 : edgeDist(LAKE, camera.position.x, camera.position.z) < 60; q.r.onBeforeRender = near ? q.full : () => undefined; q.mt.uniforms.uR.value = near ? 1 : 0; } });
  return <group>{list.map((q, i) => <primitive key={i} object={q.r} />)}</group>;
}

/* ===================== sazanlar ===================== */
export const feed = { at: null as V2 | null, y: 0, until: 0, pellets: [] as { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number }[] };
interface Fish { p: V2; a: number; v: number; home: V2; lake: V2[]; s: number; ph: number; y: number }
export function Carp({ tier }: { tier: Tier }) {
  return <><ScanModel name="sazan" fallback={null}>{(s) => <Shoal geo={s.geo} src={s.mat} n={tier === 'low' ? 170 : 460} />}</ScanModel><Pellets /></>;
}
function Shoal({ geo, src, n }: { geo: THREE.BufferGeometry; src: THREE.MeshStandardMaterial; n: number }) {
  const o = useMemo(() => { const r = rng(17), T = { value: 0 }, mat = src.clone(); mat.roughness = 0.45; mat.onBeforeCompile = (sh) => { sh.uniforms.uT = T; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; attribute float aP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat bk = .5 - transformed.x; transformed.z += sin(uT*(5.+aP) + aP*9. - bk*4.2) * .085 * bk*bk*1.5;'); };
    const homes: { p: V2; l: V2[]; w: number }[] = [...[[36, 19.2], [30, 18], [60, 22], [80, 23.4], [6, 13.6], [-24, 5.5], [-44, 0.5], [92, 19], [52, 13], [15, 5.5]].map((p) => ({ p: p as V2, l: LAKE, w: 1 })), ...[[32, 117], [45, 124], [66, 126]].map((p) => ({ p: p as V2, l: ZELIHA, w: 0.8 }))];
    const fish: Fish[] = []; for (let i = 0; i < n; i++) { const h = homes[i % 5 < 2 ? 0 : i % 5 === 2 ? 2 + (i % 2) : i % homes.length]; let p: V2 = h.p; for (let k = 0; k < 20; k++) { const q: V2 = [h.p[0] + (r() - 0.5) * 9, h.p[1] + (r() - 0.5) * 6]; if (inPoly(h.l, ...q) && edgeDist(h.l, ...q) > 0.9) { p = q; break; } } fish.push({ p: [...p], a: r() * 6.28, v: 0.25 + r() * 0.35, home: h.p, lake: h.l, s: 0.36 + r() * 0.34, ph: r() * 6.28, y: WATER_Y - 0.07 - r() * r() * 0.36 }); }
    const im = new THREE.InstancedMesh(geo.clone(), mat, n); im.geometry.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(fish.map((f) => f.ph)), 1)); im.frustumCulled = false; const c = new THREE.Color(); fish.forEach((_, i) => { const d = r(); im.setColorAt(i, c.set(d < 0.72 ? '#8b8a72' : d < 0.92 ? '#b5a87c' : '#e0924e')); }); return { im, fish, T }; }, [geo, src, n]);
  useEffect(() => () => { o.im.geometry.dispose(); o.im.dispose(); }, [o]);
  const D = useMemo(() => new THREE.Object3D(), []), acc = useRef(0);
  useFrame(({ clock, camera }, raw) => { const t = clock.elapsedTime, dt = min(raw, 0.06); o.T.value = t; const eat = feed.at && t < feed.until ? feed.at : null; acc.current += dt;
    o.fish.forEach((f, i) => { if (hypot(f.p[0] - camera.position.x, f.p[1] - camera.position.z) > 70 && acc.current > 1 && i % 4) return;
      const go = eat && hypot(eat[0] - f.p[0], eat[1] - f.p[1]) < 16 && inPoly(f.lake, ...eat) ? eat : null, [tx, tz] = go ? [go[0] + sin(f.ph * 7 + t * 0.7) * 0.75, go[1] + cos(f.ph * 5 + t * 0.6) * 0.65] : [f.home[0] + sin(t * 0.11 + f.ph) * 4.2 + sin(t * 0.31 + f.ph * 3) * 1.4, f.home[1] + cos(t * 0.13 + f.ph * 2) * 2.6];
      const want = Math.atan2(tz - f.p[1], tx - f.p[0]), d = Math.atan2(sin(want - f.a), cos(want - f.a)), far = hypot(tx - f.p[0], tz - f.p[1]); f.a += max(-1, min(1, d)) * dt * (go ? 4.5 : 1.3); const v = go ? min(2.2, 0.35 + far * 0.9) : f.v * (0.7 + 0.3 * sin(t * 0.4 + f.ph)); const nx = f.p[0] + cos(f.a) * v * dt, nz = f.p[1] + sin(f.a) * v * dt;
      if (inPoly(f.lake, nx, nz) && edgeDist(f.lake, nx, nz) > 0.75 && !(f.lake === LAKE && toShore(nx, nz)[1] < 1)) f.p = [nx, nz]; else f.a += dt * 2.6;
      const up = go && far < 1.6 ? WATER_Y - 0.05 + sin(t * 3 + f.ph * 4) * 0.035 : f.y + sin(t * 0.5 + f.ph) * 0.05; D.position.set(f.p[0], up, f.p[1]); D.rotation.set(0, -f.a, go && far < 1.6 ? 0.22 : 0); D.scale.setScalar(f.s); D.updateMatrix(); o.im.setMatrixAt(i, D.matrix); }); o.im.instanceMatrix.needsUpdate = true; });
  return <primitive object={o.im} />;
}
/** Atılan yem taneleri */
function Pellets() {
  const ref = useRef<THREE.InstancedMesh>(null), D = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, raw) => { const im = ref.current; if (!im) return; const dt = min(raw, 0.05); let k = 0; feed.pellets = feed.pellets.filter((p) => (p.t -= dt) > 0); for (const p of feed.pellets) { if (p.y > WATER_Y + 0.015) { p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y = max(WATER_Y + 0.012, p.y + p.vy * dt); p.z += p.vz * dt; } D.position.set(p.x, p.y, p.z); D.scale.setScalar(min(1, p.t)); D.updateMatrix(); if (k < 60) im.setMatrixAt(k++, D.matrix); } im.count = k; im.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[undefined, undefined, 60]} frustumCulled={false}><sphereGeometry args={[0.028, 6, 4]} /><meshStandardMaterial color="#d8b45c" roughness={0.9} /></instancedMesh>;
}
export function throwFeed(from: P3, to: V2, now: number) { feed.at = to; feed.until = now + 12; for (let i = 0; i < 26; i++) { const T = 0.75 + Math.random() * 0.2, x = to[0] + (Math.random() - 0.5) * 1.5, z = to[1] + (Math.random() - 0.5) * 1.3; feed.pellets.push({ x: from[0], y: from[1], z: from[2], vx: (x - from[0]) / T, vz: (z - from[2]) / T, vy: (WATER_Y - from[1] + 4.9 * T * T) / T, t: 4 + Math.random() * 7 }); } }

/* ===================== ağaçlar ve ot ===================== */
/** Gezilen alanın dışındaki fon ağaçları (yalnız uzak biçim) */
/** Aynzeliha kıyısından kaledeki sütunlara bakış açık kalsın */
const clearView = (x: number, z: number) => { const t = (z - 118) / 145; return x > 81.5 - 78 * t - 9 && x < 81.5 - 55 * t + 9; };
export function Trees({ tier, terrain }: { tier: Tier; terrain: (x: number, z: number) => number }) {
  const o = useMemo(() => { const low = tier === 'low', mat = leafMaterial(), set = (d: Detail) => [CINAR, SERVI, CAM].map((s, i) => growTree(s, i ? { ...d, n: Math.round(d.n * 0.8) } : d, 5 + i)), near = set({ n: low ? 230 : tier === 'medium' ? 480 : 640, core: 1 }), far = set({ n: low ? 90 : 230, core: low ? 0 : 1, grow: low ? 1.5 : 1.25 }), bgs = set({ n: low ? 60 : 110, core: 0, grow: 1.6 }), O = new THREE.Object3D(), c = new THREE.Color(), r = rng(91);
    const all = TREES.map((t) => ({ ...t, y: (floorAt(t.x, t.z) ?? 0) - 0.05, bg: false })); const add = (x: number, z: number, s: number, k: 0 | 1 | 2) => all.push({ x, z, s, k, rot: r() * 6.28, y: terrain(x, z) - 0.2, bg: true });
    for (let i = 0; i < (low ? 160 : 420); i++) { const x = -260 + r() * 560, z = 142 + r() * 75, u = r(); if (z > 178 + 20 * sin(x * 0.02) || clearView(x, z)) continue; add(x, z, 0.7 + r() * 0.5, u < 0.55 ? 0 : u < 0.8 ? 2 : 1); }
    for (let i = 0; i < (low ? 60 : 150); i++) { const q = r(), x = q < 0.5 ? 134 + r() * 60 : -180 + r() * 98, z = 20 + r() * 125, u = r(); if (inPoly(LIMIT, x, z)) continue; add(x, z, 0.7 + r() * 0.5, u < 0.6 ? 0 : u < 0.8 ? 1 : 2); } for (const [x, z] of [[134, -24], [134, -8], [134, 8], [-88, -18], [-86, 2], [-90, 14]] as V2[]) add(x, z, 0.8, 0);
    // yakın ağaçlar 40 m'lik hücrelerde
    const cells = new Map<string, typeof all>(); for (const t of all) { const k = t.k + (t.bg ? ',bg,' + floor(t.x / 160) : ',' + floor(t.x / 44) + ',' + floor(t.z / 44)); (cells.get(k) ?? cells.set(k, []).get(k)!).push(t); }
    const list = [...cells.values()].map((a) => { const mk = (g: THREE.BufferGeometry, cast: boolean) => { const im = new THREE.InstancedMesh(g, mat, a.length); a.forEach((t, i) => { O.position.set(t.x, t.y, t.z); O.rotation.y = t.rot; O.scale.set(t.s, t.s * (0.94 + (i % 5) * 0.03), t.s); O.updateMatrix(); im.setMatrixAt(i, O.matrix); const v = 0.86 + ((i * 37) % 13) * 0.022; im.setColorAt(i, c.setRGB(v * 1.02, v, v * 0.95)); }); im.computeBoundingSphere(); im.castShadow = cast; im.receiveShadow = cast; return im; }; const x = a.reduce((s, t) => s + t.x, 0) / a.length, z = a.reduce((s, t) => s + t.z, 0) / a.length; return { x, z, bg: a[0].bg, near: a[0].bg ? null : mk(near[a[0].k], true), far: mk((a[0].bg ? bgs : far)[a[0].k], !a[0].bg) }; });
    return { list, mat, geos: [...near, ...far, ...bgs] }; }, [tier, terrain]);
  useEffect(() => () => { o.geos.forEach((g) => g.dispose()); o.mat.dispose(); }, [o]);
  const tick = useRef(0), R = tier === 'low' ? 34 : tier === 'medium' ? 46 : 64; useFrame(({ camera }) => { if (tick.current++ % 12) return; for (const c of o.list) if (c.near) { const k = hypot(c.x - camera.position.x, c.z - camera.position.z) < R; c.near.visible = k; c.far.visible = !k; } });
  return <group>{o.list.map((c, i) => <group key={i}>{c.near && <primitive object={c.near} />}<primitive object={c.far} /></group>)}</group>;
}
export function Grass({ tier, live }: { tier: Tier; live: { x: number; z: number } }) {
  const n = tier === 'low' ? 900 : 4200, R = tier === 'low' ? 16 : 26, ref = useRef<THREE.InstancedMesh>(null), last = useRef<V2>([1e9, 0]), { geo, mat } = useGrassCards(), seed = useMemo(() => { const r = rng(9); return Array.from({ length: n }, () => [r() * 2 * R, r() * 2 * R, r(), r()]); }, [n, R]);
  useFrame(() => { const im = ref.current; if (!im || hypot(live.x - last.current[0], live.z - last.current[1]) < 3) return; last.current = [live.x, live.z]; const o = new THREE.Object3D(), c = new THREE.Color(), w = 2 * R; let k = 0;
    for (const [a, b, u, v] of seed) { const x = live.x - R + ((((a - live.x) % w) + w) % w), z = live.z - R + ((((b - live.z) % w) + w) % w); if (paved(x, z) > 0.12) continue; const y = floorAt(x, z); if (y === null || BOXES.some((q) => boxDist(q, x, z) < 0.12)) continue; const s = (0.13 + v * 0.17) * min(1, (R - hypot(x - live.x, z - live.z)) / 6); if (s < 0.05) continue; o.position.set(x, y - 0.03, z); o.rotation.y = u * 9; o.scale.set(s * 1.5, s, s * 1.5); o.updateMatrix(); im.setMatrixAt(k, o.matrix); c.setRGB(0.42 + u * 0.12, 0.74 + v * 0.14, 0.38); im.setColorAt(k++, c); }
    im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} receiveShadow />;
}

/* ===================== bahçe donanımı ===================== */
export const BENCHES: [number, number, number][] = [[20, 29.4, 0], [44, 31.6, 0], [76, 35.2, 0], [88, 36.2, 0], [-2, 25, 0], [113, 38, PI], [122, 20, -PI / 2], [122, 8, -PI / 2], [122, -6, -PI / 2], [56, -12.6, PI / 2], [87, -12.6, -PI / 2], [26, 102.4, 0], [84, 112, -PI / 2]].filter(([x, z]) => !blocked(x, z, 0.1)) as [number, number, number][];
const LAMPS: V2[] = [[-7.4, 24.4], [10, 27.6], [40, 31.8], [70, 34.4], [95, 36.8], [108, -10], [108, 12], [126, 30], [100, 62], [98, 88], [80, 104], [22, 102], [22, 128], [-60, 24], [-56, -12]];
/** Taramanın dokusunda kenarlarda kalan siyah boşlukları taş rengiyle doldurur; göz çukurları koyu kalır */
function statueMat(m: THREE.MeshStandardMaterial) {
  if (m.userData.dolu) return m; m.userData.dolu = true;
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat sl = dot(diffuseColor.rgb, vec3(.3,.5,.2)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.225,.15), 1. - smoothstep(.02,.2,sl));'); };
  m.customProgramCacheKey = () => 'urfa-heykel'; return m;
}
export function Furniture({ m }: { m: Mats }) {
  const list = useMemo(() => { const k = new Kit(), st = k.stone, pl = k.plain; st.tint = [0.98, 0.94, 0.86]; pl.tint = [0.84, 0.78, 0.67];
    for (const [x, z, r] of BENCHES) { const u: V2 = [cos(r), -sin(r)]; for (const e of [-0.7, 0.7]) pl.box(x + u[0] * e, z + u[1] * e, 0, 0.42, 0.09, 0.22, u[0], u[1], 4); for (let i = -2; i <= 2; i++) k.wood.box(x - u[1] * i * 0.095, z + u[0] * i * 0.095, 0.42, 0.045, 0.95, 0.04, u[0], u[1], 2, true); }
    for (const [x, z] of LAMPS) { if (blocked(x, z, 0.05)) continue; k.metal.lathe(x, z, [[0.16, 0], [0.16, 0.12], [0.09, 0.2], [0.075, 0.8], [0.05, 0.95], [0.042, 3.3], [0.09, 3.36], [0.05, 3.44]], 10, 4); k.light.lathe(x, z, [[0.0001, 3.42], [0.12, 3.46], [0.17, 3.62], [0.17, 3.74], [0.0001, 3.9]], 12, 4); k.metal.lathe(x, z, [[0.21, 3.74], [0.12, 3.9], [0.0001, 4.0]], 12, 4); }
    // Aynzeliha korkuluğu: ince babalar ve küpeşte (tea bahçesi yönünde ve doğuda açıklık bırakılır)
    ZELIHA.forEach((a, i) => { const c = ZELIHA[(i + 1) % ZELIHA.length], l = hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l, n = max(1, Math.round(l / 0.42)); for (let j = 0; j < n; j++) { const s = ((j + 0.5) / n) * l; pl.lathe(a[0] + ux * s, a[1] + uz * s, [[0.07, 0.1], [0.05, 0.18], [0.095, 0.38], [0.04, 0.62], [0.07, 0.74]], 7, 4); } st.box((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0.74, 0.12, l / 2, 0.15, ux, uz, 4, true); st.box(a[0], a[1], 0, 0.98, 0.2, 0.2, ux, uz, 4); });
    // Aynzeliha'nın ortasındaki taş fıskiye
    pl.lathe(51, 117.5, [[1.5, -1.7], [1.5, -0.1], [1.7, 0], [1.7, 0.18], [1.35, 0.2], [0.35, 0.22], [0.25, 0.9], [0.95, 1.2], [1.05, 1.32], [0.2, 1.3], [0.15, 1.8], [0.5, 2.0], [0.55, 2.08], [0.0001, 2.05]], 24, 4);
    // çay bahçesi: asmalı çardak, masalar
    const P = PERGOLA; for (let x = P.x0; x <= P.x1 + 0.1; x += 5) for (const z of [P.z0, (P.z0 + P.z1) / 2, P.z1]) k.wood.box(x, z, 0, 2.9, 0.09, 0.09, 1, 0, 2); for (const z of [P.z0, (P.z0 + P.z1) / 2, P.z1]) k.wood.box((P.x0 + P.x1) / 2, z, 2.85, 0.16, (P.x1 - P.x0) / 2 + 0.4, 0.07, 1, 0, 2, true); for (let x = P.x0 - 0.2; x <= P.x1 + 0.3; x += 0.85) k.wood.box(x, (P.z0 + P.z1) / 2, 3.0, 0.1, 0.045, (P.z1 - P.z0) / 2 + 0.5, 1, 0, 2, true);
    // yem tezgâhı: tahta sehpa, tepsiler, şemsiye
    const [sx, sz] = STAND; k.wood.box(sx, sz, 0.72, 0.08, 1.05, 0.45, 0.99, 0.13, 2, true); for (const [a, b] of [[-0.95, -0.36], [0.95, -0.36], [0.95, 0.36], [-0.95, 0.36]]) k.wood.box(sx + a, sz + b, 0, 0.72, 0.04, 0.04, 1, 0, 2); for (let i = -2; i <= 2; i++) k.metal.lathe(sx + i * 0.38, sz + i * 0.05, [[0.0001, 0.81], [0.15, 0.81], [0.17, 0.87], [0.155, 0.87], [0.14, 0.83], [0.0001, 0.83]], 14, 2); k.metal.lathe(sx, sz + 0.6, [[0.03, 0], [0.03, 2.5]], 8, 2);
    // Halilürrahman kıyısındaki küçük kubbeli taş oda ve güney yapısı
    const V = PAVILION; st.tint = [1.02, 1, 0.97]; st.box(V.x, V.z, -0.3, 3.4, V.hu, V.hv, V.ux, V.uz, 4); pl.box(V.x, V.z, 3.1, 0.2, V.hu + 0.12, V.hv + 0.12, V.ux, V.uz, 4, true); for (const e of [-1, 1]) { const x = V.x + V.ux * e * 2.1, z = V.z + V.uz * e * 2.1; st.lathe(x, z, [[1.72, 3.3], [1.72, 3.6], [1.6, 4.1], [1.2, 4.75], [0.6, 5.1], [0.0001, 5.2]], 20, 4); } for (const c of [1.4, 3.2, 5.6, 7.4]) framed(k, { o: [V.x - V.ux * V.hu + V.uz * V.hv, V.z - V.uz * V.hu - V.ux * V.hv], u: [V.ux, V.uz], n: [V.uz, -V.ux] }, c, 0.9, 0.9, 1.5);
    st.box(-14.1, 27.2, -0.2, 3.7, 5.6, 2.5, 1, 0, 4); pl.box(-14.1, 27.2, 3.5, 0.2, 5.75, 2.65, 1, 0, 4, true); for (const c of [2.2, 5.6, 9]) framed(k, { o: [-19.7, 24.7], u: [1, 0], n: [0, -1] }, c, 0.9, 1, 1.6);
    // çay evi
    st.box(39.4, 149.6, -0.2, 4.1, 10.7, 6, 1, 0.05, 4); pl.box(39.4, 149.6, 3.9, 0.25, 10.95, 6.25, 1, 0.05, 4, true);
    // Urfa Adamı'nın durduğu kaide ve taş levha
    pl.tint = [0.72, 0.68, 0.6]; pl.box(113, 22.16, 0, 0.18, 0.95, 0.8, 1, 0, 4); pl.box(113, 22.16, 0.18, 0.17, 0.7, 0.56, 1, 0, 4);
    // gezinti sınırı: alçak taş babalar ve zincir
    pl.tint = [0.86, 0.82, 0.74]; LIMIT.forEach((a, i) => { const c = LIMIT[(i + 1) % LIMIT.length], l = hypot(c[0] - a[0], c[1] - a[1]), n = max(1, Math.round(l / 2.6)); if (a[1] < -18 && c[1] < -18 && a[0] < 100) return; for (let j = 0; j < n; j++) { const x = a[0] + ((c[0] - a[0]) * j) / n, z = a[1] + ((c[1] - a[1]) * j) / n, x2 = a[0] + ((c[0] - a[0]) * (j + 1)) / n, z2 = a[1] + ((c[1] - a[1]) * (j + 1)) / n; if (BOXES.some((b) => boxDist(b, x, z) < 0.3)) continue; pl.lathe(x, z, [[0.15, -0.05], [0.13, 0.66], [0.16, 0.7], [0.12, 0.82], [0.0001, 0.88]], 8, 4); const d = l / n; for (let q = 0; q < 6; q++) { const s = (q + 0.5) / 6, yy = 0.62 - 0.2 * 4 * s * (1 - s); k.metal.box(x + (x2 - x) * s, z + (z2 - z) * s, yy, 0.025, d / 13, 0.012, (c[0] - a[0]) / l, (c[1] - a[1]) / l, 2, true); } } });
    // doğu meydanındaki çiçeklik
    st.tint = [1, 0.97, 0.9]; for (const [x, z, a, b] of [[113, 33.6, 5, 0.18], [113, 31.4, 5, 0.18], [108.2, 32.5, 0.18, 1], [117.8, 32.5, 0.18, 1]]) st.box(x, z, 0, 0.55, a, b, 1, 0, 4);
    void pathDist;
    return (Object.entries(k) as [keyof Mats, Buf][]).filter(([, b]) => b instanceof Buf && !b.empty).map(([n, b]) => [n, b.geo()] as const); }, []);
  // asma yaprakları, çiçekler, masa-sandalye, şemsiye
  const inst = useMemo(() => { const r = rng(5), leaf = leafMaterial(); const vine = growTree({ h: 0.01, r: 0.0001, card: 0.95, bark: '#6b5a40', cols: ['#64823c', '#70903f', '#567536'], blobs: Array.from({ length: 24 }, (_, i): [number, number, number, number, number] => [PERGOLA.x0 + 1 + (i % 8) * 3.3, 3.2, PERGOLA.z0 + 0.8 + floor(i / 8) * 2.6, 2, 0.26]) }, { n: 900, core: -1 }, 3); const bed = growTree({ h: 0.01, r: 0.0001, card: 0.34, bark: '#6b5a40', cols: ['#c43f4c', '#e8b23a', '#5d8038', '#6b8d3e', '#e9e4da', '#c95a8c'], blobs: Array.from({ length: 12 }, (_, i): [number, number, number, number, number] => [108.9 + (i % 6) * 1.65, 0.6, 32 + floor(i / 6) * 1, 0.8, 0.2]) }, { n: 520, core: -1 }, 8);
    const tb = new Buf(true); for (let i = 0; i < 9; i++) { const x = PERGOLA.x0 + 3 + (i % 5) * 4.7, z = PERGOLA.z0 + 1.7 + floor(i / 5) * 3.4; tb.tint = [0.42, 0.24, 0.13]; tb.box(x, z, 0.68, 0.05, 0.42, 0.42, 1, 0, 2, true); tb.box(x, z, 0, 0.68, 0.05, 0.05, 1, 0, 2); tb.tint = [0.75, 0.16, 0.13]; tb.box(x, z, 0.731, 0.004, 0.36, 0.36, 0.707, 0.707, 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cx = x + a * 0.75, cz = z + b * 0.75; tb.tint = [0.5, 0.31, 0.17]; tb.box(cx, cz, 0.4, 0.04, 0.19, 0.19, 1, 0, 2, true); for (const [q, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) tb.box(cx + q * 0.16, cz + w * 0.16, 0, 0.4, 0.02, 0.02, 1, 0, 2); if (r() < 0.8) tb.box(cx + a * 0.17, cz + b * 0.17, 0.44, 0.42, a ? 0.02 : 0.19, a ? 0.19 : 0.02, 1, 0, 2, true); } }
    const [sx, sz] = STAND, um = new Buf(true); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI, b = ((i + 1) / 8) * 2 * PI; um.tint = i % 2 ? [0.86, 0.82, 0.74] : [0.62, 0.13, 0.11]; um.v3([sx + sin(a) * 1.35, 2.15, sz + 0.6 + cos(a) * 1.35], [sx + sin(b) * 1.35, 2.15, sz + 0.6 + cos(b) * 1.35], [sx, 2.62, sz + 0.6], [sin((a + b) / 2) * 0.4, 1, cos((a + b) / 2) * 0.4], 2); } um.tint = [0.82, 0.62, 0.28]; for (let i = -2; i <= 2; i++) um.lathe(sx + i * 0.38, sz + i * 0.05, [[0.14, 0.835], [0.1, 0.87], [0.0001, 0.9]], 10, 2);
    return { leaf, vine, bed, tb: tb.geo(), um: um.geo(), paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }) }; }, []);
  return <group>{list.map(([n, g]) => <mesh key={n} geometry={g} material={m[n]} castShadow={n !== 'light'} receiveShadow />)}<mesh geometry={inst.vine} material={inst.leaf} castShadow /><mesh geometry={inst.bed} material={inst.leaf} /><mesh geometry={inst.tb} material={inst.paint} castShadow receiveShadow /><mesh geometry={inst.um} material={inst.paint} castShadow />
    <ScanModel name="urfa-adami">{(s) => <mesh geometry={s.geo} material={statueMat(s.mat)} position={[113, 0.35, 22.16]} castShadow receiveShadow />}</ScanModel></group>;
}
/** Gölün ortasındaki küçük havalandırma fıskiyeleri ve Aynzeliha fıskiyesi */
export function Jets() {
  const pos: [number, number, number, number][] = [[8, 6, 0.9, 0.5], [44, 13, 0.9, 0.5], [72, 17.5, 0.9, 0.5], [51, 117.5, 1.6, 0.9]], N = 60, ref = useRef<THREE.InstancedMesh>(null), D = useMemo(() => new THREE.Object3D(), []), seed = useMemo(() => { const r = rng(4); return Array.from({ length: N * pos.length }, () => [r(), r() * 6.28, 0.5 + r() * 0.5]); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ clock }) => { const im = ref.current; if (!im) return; pos.forEach(([x, z, h, w], j) => { const y0 = j === 3 ? 2.05 : WATER_Y; for (let i = 0; i < N; i++) { const [a, b, c] = seed[j * N + i], t = (a + clock.elapsedTime * 0.9) % 1; D.position.set(x + cos(b) * w * c * t, y0 + 4 * h * t * (1 - t) * (0.7 + c * 0.3) + (j === 3 ? -2.4 * t * t : 0), z + sin(b) * w * c * t); D.scale.setScalar(0.6 + t * 0.7); D.updateMatrix(); im.setMatrixAt(j * N + i, D.matrix); } }); im.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[undefined, undefined, N * pos.length]} frustumCulled={false}><sphereGeometry args={[0.022, 5, 4]} /><meshStandardMaterial color="#f4fbff" transparent opacity={0.7} roughness={0.2} /></instancedMesh>;
}
