/**
 * Kat modellerinin malzemeleri. Geometri ve ışık Blender'da hazırlanır (scripts/blender/galata_katlar.py, plan: floors.ts):
 *   kat-N.glb          → `kat` (ışık haritalı), `cam` (saydam), `parlak` (ekran, lamba)
 *   kat-N-isik.webp    → önceden hesaplanan ışık: gün ışığı, spotlar ve duvardan seken sıcak ışık
 *   kat-N-yansima.webp → odanın ortasından 360° görüntü: parke ve metalin yansıması
 * Sahnede ışık yoktur: her yüzey ışıksız çizilir (MeshBasic), parlak olanlara yansıma eklenir. Çalışırken küp görüntü alınmaz.
 */
import * as THREE from 'three';
import { fileTexture, goldTexture, imageTexture } from './katTextures';
import { ROOM_R, floorDef } from './floors';
import { HALL_R } from './hall';

/** Işık haritası ve yansıma kodlaması: scripts/galata_kat_isik.py SCALE ile aynı */
export const LIGHT_SCALE = 2.5;
const TILED: Record<string, string> = { tas: 'tas.jpg', tugla: 'tugla.jpg', parke: 'parke.jpg', balik: 'balik.jpg', cakil: 'cakil.jpg', ahsap: 'parke.jpg' };
/** Yansıma: [taban, eğik bakışta artış, metal mi] */
const PARLAK: Record<string, [number, number, number]> = { krom: [0.75, 0.2, 1], gri: [0.3, 0.3, 1], celik: [0.12, 0.3, 0], altin: [0.45, 0.3, 1], parke: [0.05, 0.42, 0], balik: [0.05, 0.42, 0], mermer: [0.03, 0.3, 0], lake: [0.03, 0.32, 0], pirinc: [0.3, 0.35, 1] };

function yansit(m: THREE.MeshBasicMaterial, [f0, f1, metal]: [number, number, number], yans: THREE.Texture, R: number, H: number) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uYans: { value: yans }, uOda: { value: new THREE.Vector2(R, H) }, uF: { value: new THREE.Vector3(f0, f1, metal) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vY; varying vec3 vYn; varying vec3 vYc;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvY = transformed; vYn = normal; vYc = cameraPosition - modelMatrix[3].xyz;');
    // yansıyan ışın odanın silindirine (duvar, zemin, tavan) kadar izlenir; görüntü odanın ortasından çekildi
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vY; varying vec3 vYn; varying vec3 vYc; uniform sampler2D uYans; uniform vec2 uOda; uniform vec3 uF;')
      .replace('#include <opaque_fragment>', `
        { vec3 N = normalize(vYn), V = normalize(vY - vYc); if (dot(N, V) > 0.0) N = -N; vec3 d = reflect(V, N);
          float a = max(dot(d.xz, d.xz), 1e-5), b = dot(vY.xz, d.xz), c = dot(vY.xz, vY.xz) - uOda.x * uOda.x, t = (-b + sqrt(max(b * b - a * c, 0.0))) / a;
          t = min(max(t, 0.0), d.y > 0.0 ? (uOda.y - vY.y) / max(d.y, 1e-4) : vY.y / max(-d.y, 1e-4));
          vec3 q = normalize(vY + d * max(t, 0.05) - vec3(0.2, 1.5, 0.6));
          vec3 r = texture2D(uYans, vec2(0.5 + atan(q.x, -q.z) / 6.2831853, 0.5 - asin(clamp(q.y, -1.0, 1.0)) / 3.1415927)).rgb * ${LIGHT_SCALE.toFixed(2)};
          float k = uF.x + uF.y * pow(1.0 - max(dot(-V, N), 0.0), 3.0);
          outgoingLight = mix(outgoingLight, r * mix(vec3(1.0), diffuseColor.rgb, uF.z), clamp(k, 0.0, 1.0)); }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'kat-yansima';
}

/** GLB'deki adlandırılmış malzemeleri oyunun malzemeleriyle değiştirir */
export function giydir(scene: THREE.Object3D, n: number, light: THREE.Texture, yans: THREE.Texture) {
  const mats = new Map<string, THREE.Material>(), R = n === 8 ? HALL_R : ROOM_R, H = floorDef(n).h;
  const make = (src: THREE.MeshStandardMaterial, node: string) => {
    const name = src.name, img = name.startsWith('img:') || name.startsWith('txt:'), tile = TILED[name];
    const map = img ? imageTexture(name, n) : tile ? fileTexture(tile, true) : null, color = map ? new THREE.Color(name === 'ahsap' ? '#ffe9cf' : '#ffffff') : src.color.clone();
    if (node === 'cam') return new THREE.MeshBasicMaterial({ color: '#e9f3f5', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, fog: false });
    if (node === 'parlak') return new THREE.MeshBasicMaterial({ map, color, toneMapped: name !== 'isik', side: THREE.DoubleSide, fog: false });
    const m = new THREE.MeshBasicMaterial({ map, color, lightMap: light, lightMapIntensity: Math.PI * LIGHT_SCALE, fog: false });
    if (name === 'altin') { m.map = goldTexture(); m.color.set('#ffffff'); }
    if (PARLAK[name]) yansit(m, PARLAK[name], yans, R, H);
    return m;
  };
  scene.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    let node: THREE.Object3D = m; while (node.parent && node.parent !== scene && !['kat', 'cam', 'parlak'].includes(node.name)) node = node.parent;
    const src = m.material as THREE.MeshStandardMaterial, key = `${node.name}|${src.name}`;
    if (!mats.has(key)) mats.set(key, make(src, node.name));
    m.material = mats.get(key)!; m.castShadow = m.receiveShadow = false; if (node.name === 'cam') m.renderOrder = 2;
  });
  return [...mats.values()];
}
