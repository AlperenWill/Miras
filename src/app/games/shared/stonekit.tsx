/** Gerçek arazili oyunların ortak 3B yardımcıları: kırık taş, çakıl, örneklenmiş ağ, ızgara ağı ve gölgelendirici parçaları */
import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import type { P3 } from './archgeo';
import { n2, type Grid } from './grid';
const { abs, max } = Math;
export const NOISE = `float ph(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float pn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export const WORLD = `#include <project_vertex>
vec4 wq = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wq = instanceMatrix * wq;
#endif
vW = (modelMatrix * wq).xyz;`;
/** Kırık kenarlı taş blok (1×1×1) */
export function chipped(seed: number, k = 0.09) { const g = new THREE.BoxGeometry(1, 1, 1, 6, 5, 6).toNonIndexed(), p = g.attributes.position, s = seed * 7.3; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const c = max(0, abs(x) + abs(y) + abs(z) - 1.02), n = n2(x * 2.1 + s, z * 2.1 + y * 1.7), m = n2(y * 2.6 + s, x * 1.9 - z * 2.2); const f = 1 - c * (0.35 + 0.35 * n); x = x * f + n * k * 0.6; y = y * f + m * k * 0.7; z = z * f + n2(x * 3 + s, y * 3) * k * 0.6; p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; }
export function pebble(seed: number) { const g = new THREE.IcosahedronGeometry(0.5, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 0.82 + 0.34 * n2(x * 2.4 + seed * 5, y * 2.4 + z * 2.9); p.setXYZ(i, x * f, y * f * 0.8, z * f); } g.computeVertexNormals(); return g; }
export function Inst({ geo, mat, list, noCast, colors }: { geo: THREE.BufferGeometry; mat: THREE.Material; list: { p: P3; s: P3; r: P3 }[]; noCast?: boolean; colors?: (i: number) => THREE.Color }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const m = ref.current, o = new THREE.Object3D(); if (!m) return; list.forEach((l, i) => { o.position.set(...l.p); o.rotation.set(...l.r); o.scale.set(...l.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (colors) m.setColorAt(i, colors(i)); }); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); }, [list, colors, geo]);
  return list.length ? <instancedMesh ref={ref} args={[geo, mat, list.length]} userData={{ noCast }} /> : null;
}
export const seq = (a: number, b: number, d: number) => Array.from({ length: Math.round((b - a) / d) }, (_, i) => a + i * d);
export function gridMesh(xs: number[], zs: number[], y: (x: number, z: number) => number, skip: (x: number, z: number) => boolean, uv: (x: number, z: number) => [number, number]) {
  const p: number[] = [], t: number[] = [], ix: number[] = [], n = xs.length; for (const z of zs) for (const x of xs) { p.push(x, y(x, z), z); t.push(...uv(x, z)); }
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) { if (skip((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2)) continue; const a = j * n + i, c = a + n; ix.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export const axis = (g: Grid, o: number) => Array.from({ length: g.k }, (_, i) => o + i * g.d);
/** Dünya konumundan üç yönlü doku: eğri ve kırık yüzeylerde doku çekilmez; büyük lekeler tekrarı gizler. yerel: nesnenin kendi ekseni (hareket eden parçalar) */
export function tri(o: THREE.MeshStandardMaterialParameters, map: THREE.Texture, size: number, stain = 0.35, soft = 0, yerel = false) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  m.onBeforeCompile = (sh) => { sh.uniforms.tT = { value: map };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', yerel ? '#include <project_vertex>\nvW = transformed;' : WORLD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform sampler2D tT;\n${NOISE}`).replace('#include <map_fragment>', `
vec3 fn = normalize(abs(cross(dFdx(vW), dFdy(vW))) + 1e-12); fn = pow(fn, vec3(4.)); fn /= fn.x+fn.y+fn.z; vec3 q = vW/${size.toFixed(2)};
diffuseColor.rgb *= mix(texture2D(tT, q.zy).rgb*fn.x + texture2D(tT, q.xz).rgb*fn.y + texture2D(tT, q.xy).rgb*fn.z, vec3(.86,.85,.82), ${soft.toFixed(2)});
diffuseColor.rgb *= ${(1.05 - stain * 0.5).toFixed(3)} + ${stain.toFixed(3)}*(pn(vW*.7)*.6 + pn(vW*2.3)*.4);`); };
  m.customProgramCacheKey = () => 'tri' + size + '_' + stain + '_' + soft + yerel; return m;
}
export function patina(m: THREE.MeshStandardMaterial, k = 0.4) {
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', WORLD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${NOISE}`).replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb *= ${(1.05 - k * 0.5).toFixed(3)} + ${k.toFixed(3)}*(pn(vW*vec3(.5,.8,.5))*.6+pn(vW*1.9)*.4);`); };
  m.customProgramCacheKey = () => 'pat' + k; return m;
}
