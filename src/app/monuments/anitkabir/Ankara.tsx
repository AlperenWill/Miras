/** Anıtkabir'in çevresindeki kent: tepelerin üstünde apartmanlar, uzakta sırtlar ve doğuda (holün penceresinin baktığı yön) Ankara Kalesi.
 *  Binaların yeri ve sayısı temsilîdir. Beş çizim çağrısı: arazi, gövdeler, çatılar, ağaçlar, kale. */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Quality } from '../types';

const CX = 20, CZ = -60, KALE: [number, number] = [1500, 180];
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const dalga = (x: number, z: number) => Math.sin(x * 0.0041 + 1.3) * Math.cos(z * 0.0036 - 0.4) * 0.6 + Math.sin(x * 0.0093 - z * 0.0071) * 0.28 + Math.sin(z * 0.017 + x * 0.006) * 0.12;
/** Park sınırına kadar düz; sonra çanak biçiminde yükselen kent, ufukta çıplak sırtlar */
export function kentYukseklik(x: number, z: number) {
  const r = Math.hypot(x - CX, z - CZ), k = Math.hypot(x - KALE[0], z - KALE[1]);
  return -0.5 - 26 * smooth(480, 760, r) + smooth(760, 2100, r) * (95 + 55 * dalga(x, z)) + 14 * dalga(x * 2, z * 2) * smooth(620, 900, r) + smooth(2100, 3100, r) * (120 + 90 * dalga(x * 0.8 + 400, z * 0.8)) + 70 * (1 - smooth(60, 330, k));
}
function rasgele(s: number) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Pencere ızgarası: dünya ölçüsüne göre (3 m kat, 3,2 m aks) kat ve aks çizer; gece bir bölümü yanar */
function apartman(gece: boolean) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; varying vec3 vN2; varying float vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 olc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vK = position * olc; vN2 = normal; vR = fract(instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.071);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; varying vec3 vN2; varying float vR; float rs(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float u = abs(vN2.x) > 0.5 ? vK.z : vK.x; vec2 g = vec2(u / 3.2, vK.y / 3.0), f = fract(g), h = floor(g); float yan = step(abs(vN2.y), 0.5) * step(0.4, vK.y);
        vec2 kn = fwidth(g) * 0.75; float p = smoothstep(0.24 - kn.x, 0.24 + kn.x, f.x) * smoothstep(0.76 + kn.x, 0.76 - kn.x, f.x) * smoothstep(0.3 - kn.y, 0.3 + kn.y, f.y) * smoothstep(0.82 + kn.y, 0.82 - kn.y, f.y);
        p = mix(p, 0.27, clamp(max(kn.x, kn.y) * 1.6 - 0.3, 0.0, 1.0)) * yan; float bant = smoothstep(0.06 + kn.y, 0.06, f.y) * yan * (1.0 - clamp(kn.y * 2.0, 0.0, 1.0));
        diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.16 * bant), vec3(0.12, 0.14, 0.17), p * 0.7); diffuseColor.rgb *= 0.82 + 0.18 * smoothstep(0.0, 9.0, vK.y);`)
      .replace('#include <emissivemap_fragment>', gece ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.72, 0.36) * p * step(0.62, rs(h + vR * 91.0)) * 0.85;' : '#include <emissivemap_fragment>');
  };
  m.customProgramCacheKey = () => `ankara-${gece}`;
  return m;
}
const govde = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
/** Kırma çatı: taban 1×1, yükseklik 1 */
const cati = (() => {
  const P = [[-0.54, 0, -0.54], [0.54, 0, -0.54], [0.54, 0, 0.54], [-0.54, 0, 0.54], [-0.2, 1, 0], [0.2, 1, 0]], F = [[3, 2, 5], [3, 5, 4], [1, 0, 4], [1, 4, 5], [2, 1, 5], [0, 3, 4]], t: number[] = [];
  for (const f of F) for (const i of f) t.push(...P[i]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(t, 3)); g.computeVertexNormals(); return g;
})();
const tac = new THREE.IcosahedronGeometry(1, 1);
function kaleAgi() {
  const L: THREE.BufferGeometry[] = [], y = (x: number, z: number) => kentYukseklik(x, z), kutu = (x: number, z: number, w: number, d: number, h: number, a: number) => { const g = new THREE.BoxGeometry(w, h + 14, d); g.rotateY(a); g.translate(x, y(x, z) + (h + 14) / 2 - 14, z); L.push(g); };
  const n = 11, Q = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, r = 92 + 16 * Math.sin(a * 3); return [KALE[0] + Math.cos(a) * r * 0.75, KALE[1] + Math.sin(a) * r * 1.15] as const; });
  Q.forEach(([x, z], i) => { const [u, v] = Q[(i + 1) % n], l = Math.hypot(u - x, v - z), a = Math.atan2(-(v - z), u - x); kutu(x, z, 11, 11, 21, a); for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4; kutu(x + (u - x) * t, z + (v - z) * t, l / 4 + 1, 4, 14, a); } });
  kutu(KALE[0] + 10, KALE[1] - 20, 26, 22, 26, 0.3); return mergeGeometries(L)!;
}

export function Ankara({ quality, night }: { quality: Quality; night: boolean }) {
  const N = quality === 'high' ? 5200 : quality === 'medium' ? 3000 : 1400, duvar = useRef<THREE.InstancedMesh>(null!), ust = useRef<THREE.InstancedMesh>(null!), agac = useRef<THREE.InstancedMesh>(null!), A = quality === 'high' ? 4200 : quality === 'medium' ? 2200 : 700;
  const zemin = useMemo(() => {
    const g = new THREE.RingGeometry(520, 3400, 120, 34).rotateX(-Math.PI / 2).translate(CX, 0, CZ), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color('#7f8a5c'), b = new THREE.Color('#a59a80'), k = new THREE.Color('#9a9368'), o = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x - CX, z - CZ); p.setY(i, kentYukseklik(x, z)); o.copy(a).lerp(b, smooth(640, 860, r) * (0.35 + 0.45 * Math.abs(dalga(x * 5.3, z * 4.7)))).lerp(k, smooth(2000, 2400, r)); c.set([o.r, o.g, o.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
  }, []);
  const kale = useMemo(kaleAgi, []), mat = useMemo(() => apartman(night), [night]);
  useEffect(() => () => mat.dispose(), [mat]); useEffect(() => () => { zemin.dispose(); kale.dispose(); }, [zemin, kale]);
  useLayoutEffect(() => {
    const R = rasgele(1923), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
    const DUV = ['#e9dfcb', '#e3d2b0', '#d9c3a0', '#e8e4da', '#cfd3cf', '#d8b99a', '#c9c2b4', '#e6cdb4'], CAT = ['#a4553c', '#b0644a', '#94503c', '#8d8f90', '#a96a50']; let i = 0, guard = 0;
    while (i < N && guard++ < N * 12) {
      // sokak ızgarası: her mahallenin kendi yönü; içeri doğru sıklaşır
      const a = R() * Math.PI * 2, r = 700 + 1700 * Math.pow(R(), 1.25), mh = Math.floor(a / 0.45) * 1.9 + Math.floor(r / 420) * 0.7, C = Math.cos(mh), Sn = Math.sin(mh), px = CX + Math.cos(a) * r, pz = CZ + Math.sin(a) * r;
      let u = px * C + pz * Sn, w = -px * Sn + pz * C; u = Math.round(u / 25) * 25 + (R() - 0.5) * 3; w = Math.round(w / 31) * 31 + (R() - 0.5) * 3; const x = u * C - w * Sn, z = u * Sn + w * C;
      if (Math.hypot(x - KALE[0], z - KALE[1]) < 190 || dalga(x * 3.1, z * 2.7) < -0.42) continue;
      const kule = R() > 0.975 && r > 1000, W = kule ? 20 : 15 + R() * 7, D = kule ? 20 : 12 + R() * 6, kat = kule ? 14 + Math.floor(R() * 10) : 4 + Math.floor(R() * 5), h = kat * 3 + 1, y = kentYukseklik(x, z) - 3;
      q.setFromAxisAngle(Y, -mh); duvar.current.setMatrixAt(i, M.compose(v.set(x, y, z), q, s.set(W, h + 3, D))); duvar.current.setColorAt(i, c.set(DUV[Math.floor(R() * DUV.length)]).multiplyScalar(0.9 + R() * 0.14));
      ust.current.setMatrixAt(i, M.compose(v.set(x, y + h + 3, z), q, s.set(W, kule ? 0.6 : 2.6 + R(), D))); ust.current.setColorAt(i, c.set(kule ? '#8d8f90' : CAT[Math.floor(R() * CAT.length)]).multiplyScalar(0.8 + R() * 0.2)); i++;
    }
    // sokak ağaçları: binaların arasında, uzaktan yeşil benek
    for (let j = 0; j < A; j++) {
      const a = R() * Math.PI * 2, r = 600 + 1500 * Math.pow(R(), 1.3), x = CX + Math.cos(a) * r, z = CZ + Math.sin(a) * r, h = 6 + R() * 7;
      agac.current.setMatrixAt(j, M.compose(v.set(x, kentYukseklik(x, z) + h * 0.35, z), q.setFromAxisAngle(Y, R() * 6), s.set(h * 0.42, h * 0.55, h * 0.42))); agac.current.setColorAt(j, c.setRGB(0.10 + R() * 0.07, 0.17 + R() * 0.08, 0.07));
    }
    agac.current.instanceMatrix.needsUpdate = true; if (agac.current.instanceColor) agac.current.instanceColor.needsUpdate = true; agac.current.computeBoundingSphere();
    for (const m of [duvar.current, ust.current]) { m.count = i; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); }
  }, [N, A]);
  return (
    <group>
      <mesh geometry={zemin}><meshStandardMaterial vertexColors roughness={1} /></mesh>
      <instancedMesh key={`d${N}`} ref={duvar} args={[govde, undefined, N]} material={mat} />
      <instancedMesh key={`c${N}`} ref={ust} args={[cati, undefined, N]}><meshStandardMaterial roughness={0.95} /></instancedMesh>
      <instancedMesh key={`a${A}`} ref={agac} args={[tac, undefined, A]}><meshStandardMaterial roughness={1} /></instancedMesh>
      <mesh geometry={kale}><meshStandardMaterial color="#a89a84" roughness={1} emissive={night ? '#ff9a3c' : '#000000'} emissiveIntensity={night ? 0.25 : 0} /></mesh>
    </group>
  );
}
