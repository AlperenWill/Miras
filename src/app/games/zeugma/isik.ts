/**
 * Müze içi aydınlatma: gerçek ışık yerine kuşbakışı pişirilmiş ışık haritası (kat başına bir şerit). Duvar, zemin ve eser aynı haritadan
 * okur; ışık havuzları ve temas gölgeleri telefonda da ek maliyet getirmez.
 */
import * as THREE from 'three';
import { NOISE, WORLD } from '../shared/stonekit';
import { ALT, BLOKLAR, CAMYOL, DUVARLAR, KOLON, PANO, SUTUN, UST, ZEMIN, type Rect } from './site';
const K = 8, W = 120 * K, H = 34 * K;
let doku: THREE.CanvasTexture | null = null;
export function isikHaritasi() {
  if (doku) return doku;
  const c = document.createElement('canvas'); c.width = W; c.height = H * 3; const g = c.getContext('2d')!, katlar = [ALT, 0, UST];
  katlar.forEach((y, k) => { g.save(); g.beginPath(); g.rect(0, H * k, W, H); g.clip(); g.translate(60 * K, H * k + 17 * K); g.scale(K, K); const yakin = (v: number) => Math.abs(v - y) < 2.6;
    g.fillStyle = ['#5c5b5a', '#666563', '#5e5e60'][k]; g.fillRect(-60, -17, 120, 34);
    if (k === 2) { g.fillStyle = '#1d1c1e'; g.fillRect(50, -6.6, 10, 4.8); g.fillStyle = '#19181a'; g.fillRect(52.2, -17, 8, 10.4); }
    const isik = (x: number, z: number, r: number, renk: string, a: number) => { const q = g.createRadialGradient(x, z, 0, x, z, r); q.addColorStop(0, `rgba(${renk},${a})`); q.addColorStop(0.55, `rgba(${renk},${a * 0.45})`); q.addColorStop(1, `rgba(${renk},0)`); g.fillStyle = q; g.fillRect(x - r, z - r, 2 * r, 2 * r); };
    g.globalCompositeOperation = 'lighter';
    for (const m of ZEMIN) if (yakin(m.y)) for (const s of [-0.26, 0.26]) isik(m.x + s * m.w, m.z, Math.max(m.w, m.d) * 0.72, '255,240,214', 0.3);
    for (const p of PANO) if (yakin(p.y - 1.5) && p.r !== 'cingene') isik(p.x + Math.sin(p.ry) * 0.9, p.z + Math.cos(p.ry) * 0.9, p.w * 0.85, '255,238,208', 0.42);
    if (k === 1) { for (const s of SUTUN) isik(s.x, s.z, 1.7, '255,190,96', 0.34); for (let x = -28; x < -18; x += 4.5) for (let z = -13; z < 16; z += 5) isik(x, z, 4, '255,248,236', 0.22); for (let x = -14; x < 57; x += 6) isik(x, 2, 3.6, '255,244,226', 0.2); isik(51.7, -7.2, 3, '255,240,214', 0.45); isik(35.3, -3, 2.6, '255,236,206', 0.4); isik(-22, 16, 7, '232,242,255', 0.4); }
    if (k === 0) { isik(-5, 10.4, 4, '255,226,180', 0.3); for (let x = -13; x < 30; x += 7) isik(x, 14.5, 3.6, '255,236,208', 0.2); }
    if (k === 2) { for (let x = -38; x < 50; x += 6) isik(x, 2, 3.6, '255,244,226', 0.2); isik(30.5, -9.8, 4, '255,240,214', 0.35); isik(55, -15.6, 2.6, '255,226,190', 0.62); }
    for (const w of CAMYOL) if (yakin(w.y)) { g.fillStyle = 'rgba(70,130,84,.35)'; g.fillRect(w.x0 - 0.3, w.z0 - 0.3, w.x1 - w.x0 + 0.6, w.z1 - w.z0 + 0.6); }
    g.globalCompositeOperation = 'source-over';   // temas gölgeleri
    const golge = (r: Rect, q = 0.55) => { for (let i = 5; i >= 0; i--) { const d = (i / 5) * q; g.fillStyle = `rgba(14,12,12,${0.1})`; g.fillRect(r.x0 - d, r.z0 - d, r.x1 - r.x0 + 2 * d, r.z1 - r.z0 + 2 * d); } };
    for (const w of DUVARLAR) if (w.k !== 'yok' && w.y0 < y + 1 && w.y1 > y + 0.3) golge({ x0: Math.min(w.x0, w.x1) - w.t / 2, x1: Math.max(w.x0, w.x1) + w.t / 2, z0: Math.min(w.z0, w.z1) - w.t / 2, z1: Math.max(w.z0, w.z1) + w.t / 2 });
    for (const b of BLOKLAR) if (k > 0) golge(b); for (const [x, z] of KOLON) golge({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 }, 0.4); for (const s of SUTUN) if (k === 1) golge({ x0: s.x - 0.3, x1: s.x + 0.3, z0: s.z - 0.3, z1: s.z + 0.3 }, 0.3);
    g.restore(); });
  doku = new THREE.CanvasTexture(c); doku.flipY = false; doku.generateMipmaps = false; doku.minFilter = THREE.LinearFilter; return doku;
}
const ISIK = `uniform sampler2D tL; varying vec3 vW; varying vec3 vN;
vec3 isikKat(vec2 p, float k){ vec2 u = vec2(clamp((p.x+60.)/120.,.002,.998), clamp((p.y+17.)/34.,.01,.99)); return texture2D(tL, vec2(u.x,(u.y+k)/3.)).rgb; }
vec3 isik(vec3 p, vec3 n){ vec2 q = p.xz + n.xz*.45; vec3 L = mix(mix(isikKat(q,0.), isikKat(q,1.), smoothstep(-.6,-.03,p.y)), isikKat(q,2.), smoothstep(4.55,4.97,p.y));
 L *= 2.35; float d = dot(n, normalize(vec3(.35,.8,.5))); L *= .8 + .28*d; if (n.y < -.5) L = min(L, vec3(.62)); return L; }`;
export interface Ek { guc?: number; uc?: THREE.Texture; olcek?: number; leke?: number; yerel?: boolean }
/** İç mekân malzemesi. uc: üç yönlü doku; leke: iri renk dalgalanması */
export function ic(o: THREE.MeshBasicMaterialParameters, e: Ek = {}) {
  const m = new THREE.MeshBasicMaterial(o), { guc = 1, uc, olcek = 2, leke = 0 } = e;
  m.onBeforeCompile = (sh) => { sh.uniforms.tL = { value: isikHaritasi() }; if (uc) sh.uniforms.tU = { value: uc };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN;').replace('#include <project_vertex>', `${WORLD}
vec3 nq = normal;
#ifdef USE_INSTANCING
nq = mat3(instanceMatrix) * nq;
#endif
vN = mat3(modelMatrix) * nq;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${ISIK}\n${uc ? 'uniform sampler2D tU;' : ''}\n${leke ? NOISE : ''}`).replace('#include <map_fragment>', `#include <map_fragment>
vec3 nn = normalize(vN); if (!gl_FrontFacing) nn = -nn;
${uc ? `vec3 fn = pow(abs(nn), vec3(4.)); fn /= fn.x+fn.y+fn.z; vec3 qq = vW/${olcek.toFixed(2)}; diffuseColor.rgb *= texture2D(tU, qq.zy).rgb*fn.x + texture2D(tU, qq.xz).rgb*fn.y + texture2D(tU, qq.xy).rgb*fn.z;` : ''}
${leke ? `diffuseColor.rgb *= ${(1 - leke * 0.5).toFixed(3)} + ${leke.toFixed(3)}*(pn(vW*1.3)*.6+pn(vW*4.)*.4);` : ''}
diffuseColor.rgb *= isik(vW, nn) * ${guc.toFixed(3)};`); };
  m.customProgramCacheKey = () => `ic${guc}_${uc ? olcek : 0}_${leke}`; return m;
}
