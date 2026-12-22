/** Diyarbakır — malzemeler. Bazalt dokuları ve cepheler gerçek fotoğraflardan (scripts/diyarbakir/tas.py, kabartma.py; Dosseman, CC BY-SA 4.0) */
import { useMemo } from 'react';
import * as THREE from 'three';
import { useLoader } from '@react-three/fiber';
export const URL_D = `${import.meta.env.BASE_URL}diyarbakir/`;
export function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, srgb = true, seed = 5) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, rng(seed)); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const NAMES = ['sur', 'sur-n', 'ince', 'ince-n', 'cim', 'toprak', 'kaya', 'tugla', 'asfalt', 'uydu', 'uydu-genis', 'yaprak', 'ot', 'mk-serit', 'yk-cephe', 'yk-cephe-n', 'ub-cephe', 'ub-cephe-n', 'nur-cephe', 'nur-cephe-n', 'yk-kusak', 'ub-kusak', 'mk-kitabe', 'mk-hayvan', 'kapi-demir'];
const TILE = /^(sur|ince|cim|toprak|kaya|tugla|asfalt)/;
export type Mats = ReturnType<typeof useMats>;
/** Uzaktan bakınca doku tekrarı görünmesin: geniş lekeler ve dipte kir */
function patina(m: THREE.MeshStandardMaterial, k = 0.3, sicak = false) {   // sicak: Mardin Kapı çevresinde pembemsi açık taş, uzakta koyu boz
  m.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; float ph(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float pn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <map_fragment>', `#include <map_fragment>
float pa = pn(vW*vec3(.16,.22,.16))*.6 + pn(vW*vec3(.7,.35,.7))*.4; diffuseColor.rgb *= ${(1 - k * 0.5).toFixed(3)} + ${k.toFixed(3)}*pa; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.04,1.0,.95), smoothstep(.45,.75,pn(vW*vec3(.09,.12,.09)+7.)));${sicak ? 'float mk = smoothstep(150., 55., distance(vW.xz, vec2(392., 522.))); diffuseColor.rgb = mix(mix(vec3(dot(diffuseColor.rgb, vec3(.34))), diffuseColor.rgb, .3)*vec3(.80,.79,.77), diffuseColor.rgb*vec3(1.1,1.04,1.0), mk);' : ''}`); }; return m; }
export function useMats() {
  const T = useLoader(THREE.TextureLoader, NAMES.map((n) => `${URL_D}${n}.webp`));
  return useMemo(() => {
    const t = Object.fromEntries(NAMES.map((n, i) => { const x = T[i]; x.wrapS = /^(uydu|yaprak|ot)/.test(n) ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; x.wrapT = TILE.test(n) ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; x.anisotropy = 8; if (!n.endsWith('-n')) x.colorSpace = THREE.SRGBColorSpace; if (n.startsWith('sur')) x.repeat.set(5 / 6, 5 / 6); if (n.startsWith('ince')) x.repeat.set(4.4 / 7.4, 4.4 / 3); x.needsUpdate = true; return [n, x]; })) as Record<string, THREE.Texture>;
    const S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...o }), nn = (k: number) => new THREE.Vector2(k, k);
    // büyük düz taş döşeme (Keçi Burcu'nun terası ve salonu)
    const slab = canvasTex(1024, 1024, (g, r) => { g.fillStyle = '#6f6b66'; g.fillRect(0, 0, 1024, 1024); for (let y = 0; y < 10; y++) { let x = -r() * 120; while (x < 1024) { const w = 130 + r() * 150, v = 0.93 + r() * 0.13; g.fillStyle = `rgb(${158 * v | 0},${154 * v | 0},${148 * v | 0})`; for (const o of [0, 1024]) g.fillRect(x + o + 1, y * 102.4 + 1, w - 2, 100.4); x += w; } } for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${r() < 0.55 ? '70,66,62' : '205,200,192'},${0.05 + r() * 0.13})`; g.fillRect(r() * 1024, r() * 1024, 1 + r() * 3, 1 + r() * 3); } });
    const brick = canvasTex(256, 256, (g, r) => { g.fillStyle = '#9a8a76'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 16; y++) for (let x = -1; x < 6; x++) { const v = 0.8 + r() * 0.35; g.fillStyle = `rgb(${146 * v | 0},${108 * v | 0},${84 * v | 0})`; g.fillRect(x * 51.2 + (y % 2) * 25.6 + 1.5, y * 16 + 1.5, 48, 13); } });
    const stripe = canvasTex(256, 256, (g, r) => { for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const v = 0.88 + r() * 0.2, c = y % 2 ? [70, 68, 65] : [196, 188, 172]; g.fillStyle = `rgb(${c[0] * v | 0},${c[1] * v | 0},${c[2] * v | 0})`; g.fillRect(x * 64 + (y % 2) * 32, y * 32, 63, 31); } });
    const win = canvasTex(64, 128, (g) => { g.fillStyle = '#23211f'; g.fillRect(0, 0, 64, 128); g.strokeStyle = '#6b5138'; g.lineWidth = 5; g.strokeRect(3, 3, 58, 122); g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 128); g.moveTo(0, 44); g.lineTo(64, 44); g.moveTo(0, 86); g.lineTo(64, 86); g.stroke(); });
    const kitabe = (n: string) => S({ map: t[n], bumpMap: t[n], bumpScale: 2.5, color: '#c9b8a8' });
    return { t,
      wall: patina(S({ map: t.sur, normalMap: t['sur-n'], normalScale: nn(0.9), color: '#ffffff' }), 0.3, true),
      cut: patina(S({ map: t.ince, normalMap: t['ince-n'], normalScale: nn(0.7), color: '#d6d0c8' })), rock: S({ map: t.kaya, color: '#d8d6d2' }), plaster: S({ map: t.kaya, color: '#c8a685', side: THREE.DoubleSide }), floor: S({ map: slab, color: '#d3cfc8' }), slab, pane: S({ color: '#7f97a3', roughness: 0.25, metalness: 0.2 }), serit: S({ map: t['mk-serit'], bumpMap: t['mk-serit'], bumpScale: 2 }),
      dark: new THREE.MeshStandardMaterial({ color: '#0f0e0d', roughness: 1 }), wood: S({ color: '#5a4330', roughness: 0.85 }), glass: S({ map: win, roughness: 0.5 }), lead: S({ color: '#8a939b', roughness: 0.55, metalness: 0.35 }), white: S({ color: '#cfc7b6' }), stripe: S({ map: stripe }), pale: patina(S({ map: t.ince, normalMap: t['ince-n'], normalScale: nn(0.4), color: '#f6efe0', emissive: '#6a6252', emissiveIntensity: 0.32 })),
      iron: S({ map: t['kapi-demir'], bumpMap: t['kapi-demir'], bumpScale: 3, roughness: 0.7, metalness: 0.15, color: '#e6dcd2' }), post: S({ color: '#2f3436', roughness: 0.5, metalness: 0.5 }), slat: S({ color: '#7a5534' }), lamp: S({ color: '#f3f0e6', roughness: 0.4 }), kitabe: kitabe('mk-kitabe'), hayvan: kitabe('mk-hayvan'), brick,
      band: { yedikardes: S({ map: t['yk-kusak'], bumpMap: t['yk-kusak'], bumpScale: 2, color: '#d3d5d8' }), ulubeden: S({ map: t['ub-kusak'], bumpMap: t['ub-kusak'], bumpScale: 2, color: '#d3d5d8' }) },
      cephe: { nur: S({ map: t['nur-cephe'], normalMap: t['nur-cephe-n'], normalScale: nn(0.25), transparent: true, color: '#cdd0d4' }), yedikardes: S({ map: t['yk-cephe'], normalMap: t['yk-cephe-n'], normalScale: nn(0.7), transparent: true, color: '#cdd0d4' }), ulubeden: S({ map: t['ub-cephe'], normalMap: t['ub-cephe-n'], normalScale: nn(0.7), transparent: true, color: '#cdd0d4' }) },
    };
  }, [T]);
}
