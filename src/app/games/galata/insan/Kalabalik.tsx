/**
 * Galata meydanındaki insanlar. 12 gövde (MakeHuman CC0 verisinden, scripts/blender/galata_insan.py) × kişiye özel renk, eşya ve hareket.
 * Gövde ve ayrıntı düzeyi başına tek çizim çağrısı; iskelet köşe gölgelendiricisinde, kemik matrisleri dokusundan hesaplanır (hareket.ts).
 * Yakındakiler ~7000, ortadakiler ~1100, uzaktakiler ~340 üçgen; görüş dışındakiler hiç çizilmez.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { dunya } from '../dunya';
import { KARE, KEMIK_SAYISI, KLIPLER, adimBoyu, kemikDokusu, yuruyus, type Klip } from './hareket';
import { OLCEK, parseInsan } from './model';
import { TIPLER, kalabalik, konum, type Kisi } from './plan';

const URL_I = `${import.meta.env.BASE_URL}galata-kulesi/insan/`;
const GLSL = (d: number) => `
attribute vec4 aKem, aAgr; attribute float aPar; attribute vec4 aAnim; attribute vec3 aR0, aR1;
uniform highp sampler2D uKem; varying vec3 vTon; varying float vPur;
vec3 iAc(float c) { return pow(vec3(floor(c / 65536.0), mod(floor(c / 256.0), 256.0), mod(c, 256.0)) / 255.0, vec3(2.2)); }
void iskelet(inout vec3 p, inout vec3 n) {
  float f = aAnim.z * ${KARE}.0, f0 = floor(f); int r0 = int(aAnim.x + mod(f0, ${KARE}.0)), r1 = int(aAnim.x + mod(f0 + 1.0, ${KARE}.0)); float u = f - f0;
  vec4 A = vec4(0.0), B = vec4(0.0), C = vec4(0.0);
  for (int i = 0; i < ${d === 0 ? 4 : 2}; i++) { float w = aAgr[i]; if (w < 0.004) continue; int x = int(aKem[i] + 0.5) * 3;
    ${d === 2 ? 'A += w * texelFetch(uKem, ivec2(x, r0), 0); B += w * texelFetch(uKem, ivec2(x + 1, r0), 0); C += w * texelFetch(uKem, ivec2(x + 2, r0), 0);'
    : 'A += w * mix(texelFetch(uKem, ivec2(x, r0), 0), texelFetch(uKem, ivec2(x, r1), 0), u); B += w * mix(texelFetch(uKem, ivec2(x + 1, r0), 0), texelFetch(uKem, ivec2(x + 1, r1), 0), u); C += w * mix(texelFetch(uKem, ivec2(x + 2, r0), 0), texelFetch(uKem, ivec2(x + 2, r1), 0), u);'} }
  float s = ${d === 0 ? '1.0' : 'max(aAgr.x + aAgr.y, 0.01)'}; vec4 q = vec4(p * ${(32767 * OLCEK).toFixed(6)}, 1.0); p = vec3(dot(A, q), dot(B, q), dot(C, q)) / s; n = vec3(dot(A.xyz, n), dot(B.xyz, n), dot(C.xyz, n));
  if ((aPar > 6.5 && aPar < 7.5 && mod(aAnim.w, 2.0) < 0.5) || (aPar > 7.5 && aAnim.w < 1.5)) p = vec3(0.0, -5.0, 0.0);
}`;
const TON = `{ float k = aPar; vTon = k < 0.5 ? iAc(aR0.x) : k < 1.5 ? iAc(aR0.y) : k < 2.5 ? iAc(aR0.z) : k < 3.5 ? iAc(aR1.x) : k < 4.5 ? iAc(aR1.y) : k < 5.5 ? vec3(1.0) : k < 6.5 ? iAc(aR1.z) : k < 7.5 ? vec3(1.0) : mix(iAc(aR1.z), vec3(0.05), 0.45);
  vPur = k < 0.5 ? 0.62 : k < 1.5 ? 0.6 : k > 4.5 && k < 5.5 ? 0.12 : k > 6.5 && k < 7.5 ? 0.2 : k > 3.5 && k < 4.5 ? 0.55 : 0.92; }`;

function malzeme(d: number, kem: THREE.Texture, map: THREE.Texture) {
  const yama = (golge: boolean) => (s: THREE.WebGLProgramParametersWithUniforms) => {
    s.uniforms.uKem = { value: kem }; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GLSL(d)}`);
    if (golge) { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position, gN = vec3(0.0, 1.0, 0.0); iskelet(transformed, gN);'); return; }
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `vec3 gP = position, objectNormal = normal; iskelet(gP, objectNormal);\n${TON}`).replace('#include <begin_vertex>', 'vec3 transformed = gP;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTon; varying float vPur;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vTon * 3.0;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vPur;');
  };
  const m = new THREE.MeshStandardMaterial(d === 0 ? { map, side: THREE.DoubleSide } : { vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = yama(false); m.customProgramCacheKey = () => `insan${d}`;
  const g = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); g.onBeforeCompile = yama(true); g.customProgramCacheKey = () => `insang${d}`;
  return { m, g };
}

interface Cizim { mesh: THREE.InstancedMesh; anim: THREE.InstancedBufferAttribute; r0: THREE.InstancedBufferAttribute; r1: THREE.InstancedBufferAttribute }
interface Govde { duzey: Cizim[]; adim: Partial<Record<Klip, number>>; kem: THREE.DataTexture; map: THREE.Texture }

/** Uzak düzeylerde doku yerine köşe rengi: dokudan bir kez okunur */
function koseRengi(img: CanvasImageSource & { width: number; height: number }, uv: Uint16Array) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0, 256, 256); const d = g.getImageData(0, 0, 256, 256).data, out = new Float32Array((uv.length / 2) * 3);
  for (let i = 0; i < uv.length / 2; i++) { const o = (Math.min(255, Math.round((1 - uv[i * 2 + 1] / 65535) * 255)) * 256 + Math.min(255, Math.round((uv[i * 2] / 65535) * 255))) * 4; for (let k = 0; k < 3; k++) out[i * 3 + k] = Math.pow(d[o + k] / 255, 2.2); }
  return out;
}

async function yukle(tip: number, adet: number, shadows: boolean): Promise<Govde> {
  const [buf, map] = await Promise.all([fetch(`${URL_I}k${tip}.bin`).then((r) => { if (!r.ok) throw new Error('insan'); return r.arrayBuffer(); }), new THREE.TextureLoader().loadAsync(`${URL_I}k${tip}.webp`)]);
  const I = parseInsan(buf); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const W = KEMIK_SAYISI * 3, H = KLIPLER.length * KARE, veri = new Uint16Array(W * H * 4); kemikDokusu(I.kemik, (i, v) => { veri[i] = THREE.DataUtils.toHalfFloat(v); }, I.tel);
  const kem = new THREE.DataTexture(veri, W, H, THREE.RGBAFormat, THREE.HalfFloatType); kem.needsUpdate = true;
  const adim: Govde['adim'] = {}; for (const k of KLIPLER) if (yuruyus(k)) adim[k] = adimBoyu(I.kemik, k);
  const duzey = I.duzey.map((L, d) => {
    const g = new THREE.BufferGeometry(), n = L.pos.length / 4, par = new Float32Array(n); for (let i = 0; i < n; i++) par[i] = L.nor[i * 4 + 3];
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(L.pos, 4), 3, 0, true)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(L.nor, 4), 3, 0, true));
    g.setAttribute('aPar', new THREE.BufferAttribute(par, 1)); g.setAttribute('aKem', new THREE.BufferAttribute(L.kemik, 4)); g.setAttribute('aAgr', new THREE.BufferAttribute(L.agirlik, 4, true)); g.setIndex(new THREE.BufferAttribute(L.index, 1));
    if (d === 0) g.setAttribute('uv', new THREE.BufferAttribute(L.uv, 2, true)); else g.setAttribute('color', new THREE.BufferAttribute(koseRengi(map.image as HTMLImageElement, L.uv), 3));
    const anim = new THREE.InstancedBufferAttribute(new Float32Array(adet * 4), 4), r0 = new THREE.InstancedBufferAttribute(new Float32Array(adet * 3), 3), r1 = new THREE.InstancedBufferAttribute(new Float32Array(adet * 3), 3); for (const a of [anim, r0, r1]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aAnim', anim); g.setAttribute('aR0', r0); g.setAttribute('aR1', r1);
    const { m, g: gm } = malzeme(d, kem, map), mesh = new THREE.InstancedMesh(g, m, adet); mesh.customDepthMaterial = gm; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.castShadow = shadows && d < 2; mesh.receiveShadow = shadows; return { mesh, anim, r0, r1 };
  });
  return { duzey, adim, kem, map };
}
const birak = (G: Govde) => { for (const c of G.duzey) { c.mesh.geometry.dispose(); (c.mesh.material as THREE.Material).dispose(); c.mesh.customDepthMaterial?.dispose(); c.mesh.dispose(); } G.kem.dispose(); G.map.dispose(); };

export default function Kalabalik({ shadows }: { shadows: boolean }) { const kisiler = useMemo(() => kalabalik(), []); return <Insanlar kisiler={kisiler} shadows={shadows} acik={disarida} />; }
const disarida = () => dunya.disariAcik, duz = () => 0;
/** Verilen kişileri çizer (başka oyunlar da kullanır); `yer` kişinin bastığı yükseklik */
export function Insanlar({ kisiler, shadows, acik, yer = duz }: { kisiler: Kisi[]; shadows: boolean; acik?: () => boolean; yer?: (k: Kisi, x: number, z: number) => number }) {
  const grup = useRef<THREE.Group>(null), gov = useRef<(Govde | null)[]>(TIPLER.map(() => null)), { gl } = useThree();
  const golge = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.CircleGeometry(0.34, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.2, depthWrite: false }), kisiler.length); m.frustumCulled = false; m.count = 0; return m; }, [kisiler]);
  useEffect(() => {
    let bitti = false; const g = gov.current;
    TIPLER.forEach((_t, i) => { const adet = kisiler.filter((k) => k.tip === i).length; if (adet) yukle(i, adet, shadows).then((G) => { if (bitti) { birak(G); return; } g[i] = G; for (const c of G.duzey) grup.current?.add(c.mesh); }).catch(() => {}); });
    return () => { bitti = true; g.forEach((G, i) => { if (G) { for (const c of G.duzey) c.mesh.removeFromParent(); birak(G); } g[i] = null; }); };
  }, [kisiler, shadows]);
  useEffect(() => () => { golge.geometry.dispose(); (golge.material as THREE.Material).dispose(); }, [golge]);
  const T = useMemo(() => ({ fr: new THREE.Frustum(), pm: new THREE.Matrix4(), s: new THREE.Sphere(new THREE.Vector3(), 1.3), m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), o: new THREE.Vector3(), k: { x: 0, z: 0, yaw: 0, yol: 0 } }), []);
  useFrame(({ clock, camera }) => {
    if (acik && !acik()) return;
    if (gl.xr.isPresenting) camera.updateMatrixWorld();
    const t = clock.elapsedTime, G = gov.current, c = camera.position, y1 = shadows ? 11 : 7, y2 = shadows ? 38 : 24; let gn = 0;
    T.fr.setFromProjectionMatrix(T.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); for (const g of G) if (g) for (const d of g.duzey) d.mesh.count = 0;
    for (const k of kisiler) {
      const g = G[k.tip]; if (!g) continue; konum(k, t, T.k); let { x, z } = T.k; const { yaw, yol } = T.k;
      const dx = x - c.x, dz = z - c.z, du = Math.hypot(dx, dz);
      const y = yer(k, x, z); if (du < 1.3 && Math.abs(c.y - y) < 3 && yuruyus(k.klip)) { const it = (1.3 - du) * 0.9, sx = Math.cos(yaw), sz = -Math.sin(yaw), yn = dx * sx + dz * sz >= 0 ? 1 : -1; x += sx * it * yn; z += sz * it * yn; }   // yürüyen, oyuncunun yanından geçer
      T.s.center.set(x, y + 0.9, z); const ds = Math.hypot(du, c.y - y - 1), gorunur = T.fr.intersectsSphere(T.s); if (!gorunur && !(shadows && ds < 16)) continue;
      const d = gorunur ? (ds < y1 ? 0 : ds < y2 ? 1 : 2) : 1, C = g.duzey[d], i = C.mesh.count++, ad = g.adim[k.klip];
      T.q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, yaw); T.m.compose(T.v.set(x, y + 0.02, z), T.q, T.o.setScalar(k.olcek)); C.mesh.setMatrixAt(i, T.m);
      const f = ad ? yol / (ad * k.olcek) : t / (5.5 + k.faz * 2) + k.faz;
      C.anim.setXYZW(i, KLIPLER.indexOf(k.klip) * KARE, 0, ((f % 1) + 1) % 1, (k.telefon ? 1 : 0) + (k.canta ? 2 : 0)); C.r0.setXYZ(i, k.renk[0], k.renk[1], k.renk[2]); C.r1.setXYZ(i, k.renk[3], k.renk[4], k.renk[5]);
      if (ds < 45) golge.setMatrixAt(gn++, T.m.makeScale(k.olcek, 1, k.olcek).setPosition(x, y + 0.03, z));
    }
    golge.count = gn; golge.instanceMatrix.needsUpdate = true;
    for (const g of G) if (g) for (const d of g.duzey) if (d.mesh.count) { d.mesh.instanceMatrix.needsUpdate = true; for (const a of [d.anim, d.r0, d.r1]) a.needsUpdate = true; }
  });
  return <group ref={grup}><primitive object={golge} /></group>;
}
