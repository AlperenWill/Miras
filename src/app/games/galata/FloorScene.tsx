/**
 * Kule içi bir kat. Geometri ve ışık Blender'da hazırlanır (scripts/blender/galata_katlar.py, plan: floors.ts):
 *   kat-N.glb  → `kat` (ışık haritalı), `cam` (saydam), `parlak` (ekran, lamba)
 *   kat-N-isik.webp → önceden hesaplanan ışık: gün ışığı, spotlar ve duvardan seken sıcak ışık
 * Sahnede hiç ışık yoktur: mat yüzeyler MeshBasic + ışık haritası, parke/metal ek olarak odanın kendi yansımasını alır.
 * Pencerelerden, oyundaki şehrin kulenin gövde hizasından çekilmiş 360° görüntüsü görünür.
 */
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { floorDef, itemPos } from './floors';
import { KAT_URL, fileTexture, goldTexture, imageTexture } from './katTextures';
import { MaketCity } from './MaketCity';

/** Işık haritası kodlaması (scripts/galata_kat_isik.py SCALE ile aynı) × pozlama */
export const LIGHT_SCALE = 2.5, EXPOSURE = 1.0;
const TILED: Record<string, string> = { tas: 'tas.jpg', tugla: 'tugla.jpg', parke: 'parke.jpg', balik: 'balik.jpg', cakil: 'cakil.jpg', ahsap: 'parke.jpg' };
/** Yansıması olan malzemeler: [yansıma gücü] */
const GLOSSY: Record<string, number> = { krom: 1, gri: 0.75, celik: 0.5, parke: 0.32, balik: 0.32, mermer: 0.15 };
export const floorUrl = (n: number) => `${KAT_URL}kat-${n}.glb`;

/** GLB'deki adlandırılmış malzemeleri oyunun malzemeleriyle değiştirir. gloss kapalıysa (teras sahnesi) her yüzey ışıksız çizilir. */
export function dressFloor(scene: THREE.Object3D, n: number, light: THREE.Texture, gloss: boolean) {
  const mats = new Map<string, THREE.Material>(), shiny: THREE.MeshStandardMaterial[] = [];
  const make = (src: THREE.MeshStandardMaterial, node: string) => {
    const name = src.name, img = name.startsWith('img:') || name.startsWith('txt:'), tile = TILED[name];
    const map = img ? imageTexture(name, n) : tile ? fileTexture(tile, true) : null, color = map ? new THREE.Color(name === 'ahsap' ? '#ffe9cf' : '#ffffff') : src.color.clone();
    if (node === 'cam') return name === 'cam' ? new THREE.MeshBasicMaterial({ color: '#e9f3f5', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0.95 });
    if (node === 'parlak') return new THREE.MeshBasicMaterial({ map, color, toneMapped: name !== 'isik', side: THREE.DoubleSide });
    const lm = { map, color, lightMap: light, lightMapIntensity: Math.PI * LIGHT_SCALE * EXPOSURE };
    const g = GLOSSY[name];
    if (g && gloss && name !== 'altin') { const m = new THREE.MeshStandardMaterial({ ...lm, roughness: src.roughness, metalness: src.metalness, envMapIntensity: g }); shiny.push(m); return m; }
    if (name === 'altin') { lm.map = goldTexture(); lm.color = new THREE.Color('#ffffff'); }
    return new THREE.MeshBasicMaterial(lm);
  };
  scene.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    let node: THREE.Object3D = m; while (node.parent && node.parent !== scene && !['kat', 'cam', 'parlak'].includes(node.name)) node = node.parent;
    const src = (m.userData.src ??= m.material) as THREE.MeshStandardMaterial, key = `${node.name}|${src.name}`;
    if (!mats.has(key)) mats.set(key, make(src, node.name));
    m.material = mats.get(key)!; m.castShadow = m.receiveShadow = false; if (node.name === 'cam') m.renderOrder = 2;
  });
  return { mats, shiny };
}
export function useLightmap(n: number) {
  const [tex, setTex] = useState<{ n: number; t: THREE.Texture } | null>(null);
  useEffect(() => {
    let dead = false, made: THREE.Texture | null = null;
    new THREE.TextureLoader().load(`${KAT_URL}kat-${n}-isik.webp`, (t) => { made = t; t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.channel = 1; if (dead) t.dispose(); else setTex({ n, t }); });
    return () => { dead = true; made?.dispose(); };
  }, [n]);
  return tex?.n === n ? tex.t : null;
}

/** Pencere dışı: kulenin çevresindeki şehir (gövde hizası, y 27 m) silindire sarılı; ufuk göz hizasında */
const PANO_R = 40, PANO_TOP = 0.4, PANO_BOTTOM = -0.812;
function Backdrop() {
  const geo = useMemo(() => {
    const seg = 96, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= seg; i++) { const u = i / seg, a = u * Math.PI * 2; for (const [t, v] of [[PANO_BOTTOM, 1], [PANO_TOP, 0]]) { pos.push(Math.cos(a) * PANO_R, 1.6 + t * PANO_R, Math.sin(a) * PANO_R); uv.push(u, v); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: fileTexture('manzara.jpg'), side: THREE.DoubleSide, toneMapped: false }), []);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  return <mesh geometry={geo} material={mat} />;
}

export function FloorScene({ floor, near }: { floor: number; near: string | null }) {
  const f = floorDef(floor), { scene: root, gl } = useThree();
  const { scene } = useGLTF(floorUrl(floor)), light = useLightmap(floor);
  const model = useMemo(() => scene.clone(true), [scene]);
  const [env, setEnv] = useState<THREE.Texture | null>(null);
  const dressed = useMemo(() => (light ? dressFloor(model, floor, light, true) : null), [model, light, floor]);
  useEffect(() => () => { dressed?.mats.forEach((m) => m.dispose()); }, [dressed]);

  useEffect(() => { root.background = new THREE.Color(dressed ? '#d9e6ef' : '#1b1712'); root.fog = null; return () => { root.background = null; }; }, [root, dressed]);   // yüklenirken karanlık

  // odanın kendi yansıması: ışık haritası gelince bir kez küp görüntü alınır (parke, altın kapı, çelik)
  const probe = useMemo(() => ({ frames: 0 }), [dressed]);
  useFrame(({ scene: s }) => {
    if (!dressed || probe.frames < 0 || ++probe.frames < 12) return;   // birkaç kare: dokular yüklensin
    probe.frames = -1;
    const rt = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }), cam = new THREE.CubeCamera(0.1, 100, rt), pm = new THREE.PMREMGenerator(gl);
    cam.position.set(0.2, 1.5, 0.6); dressed.shiny.forEach((m) => { m.envMapIntensity = 0; }); cam.update(gl, s);
    const e = pm.fromCubemap(rt.texture).texture; rt.dispose(); pm.dispose();
    dressed.shiny.forEach((m) => { m.envMap = e; m.envMapIntensity = GLOSSY[nameOf(dressed.mats, m)] ?? 0.5; m.needsUpdate = true; }); setEnv(e);
  });
  useEffect(() => () => { env?.dispose(); }, [env]);

  const hot = f.items.find((i) => i.id === near && !i.decor);
  return (
    <group>
      <Backdrop />
      {dressed && <primitive object={model} />}
      {floor === 7 && <MaketCity at={itemPos(f.items[0])} />}
      {hot && <Ring at={itemPos(hot)} r={hot.kind === 'maket' ? 2.15 : hot.at || hot.solid ? (hot.solid ?? 0.7) + 0.1 : 0.62} inward={!hot.at && !hot.solid} />}
    </group>
  );
}
useGLTF.preload(floorUrl(0));   // kapıdan girince ilk açılan kat
const nameOf = (mats: Map<string, THREE.Material>, m: THREE.Material) => { for (const [k, v] of mats) if (v === m) return k.split('|')[1]; return ''; };

/** Bakılan eşyanın zemindeki ince halkası */
function Ring({ at: [x, z], r, inward }: { at: [number, number]; r: number; inward: boolean }) {
  const d = Math.hypot(x, z) || 1, k = inward ? (d - 0.7) / d : 1;
  return <mesh position={[x * k, 0.03, z * k]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.05, 56]} /><meshBasicMaterial color="#f2b84b" transparent opacity={0.85} depthWrite={false} /></mesh>;
}
