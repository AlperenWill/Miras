/** Balıklıgöl — malzemeler. Taş dokuları üretilmiştir (scripts/balikligol/doku.py); fotoğraf içermez. */
import { useMemo } from 'react';
import * as THREE from 'three';
import { useLoader } from '@react-three/fiber';
import { rng } from '../shared/walkKit';

/** Urfa kireçtaşının sıcak bal-bej tonu (gündüz fotoğraflarındaki cephe rengine göre) */
const STONE = '#f2dcc4';
const URL_B = `${import.meta.env.BASE_URL}balikligol/`;
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, srgb = true, seed = 5) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, rng(seed)); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
/** Yaşlanma: geniş ton dalgası, üst taşlarda kararma ve aşağı akan yağmur izleri (envanterdeki "üst sıra taşlarında kararma") */
function patina<M extends THREE.MeshStandardMaterial>(m: M, k: number, streak = 0, grain = 0, even = 0): M {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying float vUp;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz; vUp = normalize(mat3(modelMatrix) * objectNormal).y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; varying float vUp;
float ph(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float pn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>${even ? `
// taşlar arasındaki renk sıçramasını yumuşat: ton bir, yalnız açıklık değişir
float tl = dot(sampledDiffuseColor.rgb, vec3(.36,.44,.2)) / .43; diffuseColor.rgb = diffuse * mix(sampledDiffuseColor.rgb, vec3(.60,.445,.29) * mix(1., tl, .72), ${even.toFixed(2)});` : ''}
float pa = pn(vW*vec3(.17,.24,.17))*.55 + pn(vW*vec3(.8,.4,.8))*.45;
diffuseColor.rgb *= ${(1 - k * 0.55).toFixed(3)} + ${k.toFixed(3)}*pa;
float iz = smoothstep(.52,.86,pn(vec3(vW.x*2.3,vW.y*.22,vW.z*2.3))) * ${streak.toFixed(2)};
iz *= 1. - smoothstep(.2,.6,abs(vUp)); iz += smoothstep(.5,.95,vUp) * ${(streak * 0.3).toFixed(2)} * (.6 + .5*pa);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(.52,.5,.47), clamp(iz,0.,.75));
diffuseColor.rgb *= mix(.78, 1., smoothstep(-.5,.5,vW.y));${grain ? `
float gr = pn(vW*3.1)*.4 + pn(vW*13.)*.35 + pn(vW*47.)*.25; diffuseColor.rgb *= ${(1 - grain * 0.52).toFixed(3)} + ${grain.toFixed(3)}*gr; diffuseColor.rgb *= 1. - ${(grain * 0.2).toFixed(3)}*smoothstep(.66,.84,pn(vW*21.)*.6+pn(vW*6.)*.4);` : ''}`);
  };
  m.customProgramCacheKey = () => `urfa${k}-${streak}-${grain}-${even}`; return m;
}
export type Mats = ReturnType<typeof useMats>;
export function useMats() {
  const T = useLoader(THREE.TextureLoader, ['tas', 'tas-n', 'doseme', 'doseme-n'].map((n) => `${URL_B}${n}.webp`));
  return useMemo(() => {
    T.forEach((t, i) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (!(i % 2)) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; });
    const S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...o }), nn = (k: number) => new THREE.Vector2(k, k);
    // demir parmaklıklı ahşap pencere
    const win = canvasTex(128, 192, (g) => { g.fillStyle = '#17191b'; g.fillRect(0, 0, 128, 192); g.fillStyle = 'rgba(120,150,165,.16)'; g.fillRect(12, 12, 48, 80); g.fillRect(68, 12, 48, 80); g.strokeStyle = '#5b3f28'; g.lineWidth = 10; g.strokeRect(4, 4, 120, 184); g.lineWidth = 6; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 192); g.moveTo(0, 98); g.lineTo(128, 98); g.stroke();
      g.strokeStyle = '#0c0c0c'; g.lineWidth = 4; g.beginPath(); for (let x = 16; x < 128; x += 24) { g.moveTo(x, 0); g.lineTo(x, 192); } for (let y = 16; y < 192; y += 26) { g.moveTo(0, y); g.lineTo(128, y); } g.stroke(); });
    const door = canvasTex(128, 256, (g, r) => { g.fillStyle = '#6e3a1e'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,12,5' : '190,120,70'},.10)`; g.fillRect(r() * 128, 0, 1 + r() * 2, 256); } g.strokeStyle = 'rgba(30,12,4,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 256); g.stroke(); for (const x of [10, 74]) for (const [y, h] of [[12, 66], [90, 66], [168, 74]]) { g.strokeStyle = 'rgba(25,10,4,.7)'; g.strokeRect(x, y, 44, h); g.strokeStyle = 'rgba(230,170,110,.25)'; g.strokeRect(x + 4, y + 4, 36, h - 8); } g.fillStyle = '#c9a44a'; g.fillRect(56, 128, 5, 10); });
    // cami halısı: turkuaz zeminde saf çizgileri
    const carpet = canvasTex(256, 256, (g, r) => { g.fillStyle = '#2a5a62'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 128) { g.fillStyle = '#b9a58c'; g.fillRect(0, y, 256, 22); g.fillStyle = '#d9c9a4'; g.fillRect(0, y + 22, 256, 3); g.fillRect(0, y - 3 + 256 * +(y === 0), 256, 3); for (let x = 0; x < 256; x += 16) { g.fillStyle = '#23474e'; g.beginPath(); g.moveTo(x + 8, y + 4); g.lineTo(x + 13, y + 11); g.lineTo(x + 8, y + 18); g.lineTo(x + 3, y + 11); g.fill(); } } for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.05)`; g.fillRect(r() * 256, r() * 256, 2, 2); } });
    // şerefe korkuluğu: geçme oyma
    const lattice = canvasTex(128, 128, (g) => { g.fillStyle = '#c9a581'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#4a3b28'; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const a = x * 64 + 32, b = y * 64 + 32; for (let k = 0; k < 6; k++) { const t = (k / 6) * 6.283; g.beginPath(); g.ellipse(a + Math.cos(t) * 17, b + Math.sin(t) * 17, 8, 4, t, 0, 7); g.fill(); } g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); } g.strokeStyle = '#a98f66'; g.lineWidth = 4; g.strokeRect(0, 0, 128, 128); });
    return {
      stone: patina(S({ map: T[0], normalMap: T[1], normalScale: nn(0.8), vertexColors: true, color: STONE }), 0.14, 0.24, 0, 0.78),
      sur: patina(S({ map: T[0], normalMap: T[1], normalScale: nn(1), vertexColors: true, color: '#f0dcc2' }), 0.2, 0.15, 0, 0.85),
      inner: patina(S({ map: T[0], normalMap: T[1], normalScale: nn(0.35), color: '#fff0e0', vertexColors: true, side: THREE.DoubleSide }), 0.12, 0, 0, 0.8),
      plain: patina(S({ vertexColors: true, roughness: 0.9, color: '#d6bda2' }), 0.2, 0.32, 0.3),
      paving: patina(S({ color: '#f6e6d4', map: T[2], normalMap: T[3], normalScale: nn(0.6), vertexColors: true, roughness: 0.82 }), 0.28, 0),
      lead: S({ color: '#7f8b95', roughness: 0.5, metalness: 0.45 }), metal: S({ color: '#4c4438', roughness: 0.45, metalness: 0.7 }), wood: S({ color: '#6b4426', roughness: 0.8 }),
      win: S({ map: win, roughness: 0.55 }), door: S({ map: door, roughness: 0.7 }), carpet: S({ map: carpet, roughness: 1 }), lattice: S({ map: lattice, bumpMap: lattice, bumpScale: 3 }), water: S({ color: '#43512f', roughness: 0.07, metalness: 0.1 }), light: new THREE.MeshBasicMaterial({ color: '#f6f1e2' }), dark: S({ color: '#1a1613', roughness: 1 }),
    };
  }, [T]);
}
