/**
 * Blender'da kurulan dokulu Anıtkabir modeli (scripts/blender/anitkabir_build.py → public/anitkabir/anitkabir.glb).
 * Mozole, merdiven, Şeref Holü kabuğu, geçitler, meydan, revaklı binalar, kuleler ve Aslanlı Yol tek GLB'dedir (meshopt + WebP).
 * Hareketli/etkileşimli parçalar (aslanlar, bayrak, alevler, yazıtlar, kafesler, görev) kodda kalır.
 * Model yüklenene ya da yüklenemezse kodla çizilen eski sahne görünür (onReady ile haber verilir).
 */
import { Component, Suspense, useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, useGLTF, useTexture } from '@react-three/drei';
import { HALL } from './interior';

const BASE = import.meta.env.BASE_URL;
export const MODEL_URL = `${BASE}anitkabir/anitkabir.glb`;
const LM_URL = `${BASE}anitkabir/hol-lightmap.jpg`;
/** pişirmede ışık haritası 1/ölçek ile sıkıştırıldı (hol-lightmap.json) */
export const HOL_LM_SCALE = 0.4094;

/** meydan döşemesi yansıtıcı düzleme çevrilir: ağ float'a açılır (meshopt nicemlemesi düğüm matrisinde) ve yerel +z normale döndürülür */
function floorGeo(me: THREE.Mesh) {
  const src = me.geometry, pos = src.getAttribute('position'), uv = src.getAttribute('uv'), v = new THREE.Vector3();
  me.updateWorldMatrix(true, false);
  const P = new Float32Array(pos.count * 3), U = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(me.matrixWorld); P.set([v.x, -v.z, v.y], i * 3); if (uv) U.set([uv.getX(i), uv.getY(i)], i * 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  if (src.index) g.setIndex(Array.from(src.index.array)); g.computeVertexNormals(); return g;
}

/** göz karanlığa alışır: koyu duvar ve tavan, pişmiş ışıktan biraz daha açık gösterilir (fotoğrafların pozlaması) */
const LM_BOOST: Record<string, number> = { hol_duvar: 1.9, hol_tavan: 1.5, hol_kiris: 1.5 };
const _cam = new THREE.Vector3();
/** Hol ağlarının zemine göre ayna kopyası (aynı geometri ve malzeme, eksi ölçek) + pencerenin ardındaki parlak gök */
function hallMirror(meshes: THREE.Mesh[]) {
  const group = new THREE.Group(), flip = new THREE.Matrix4().makeScale(1, -1, 1).setPosition(0, 2 * (HALL.floorY + 0.02), 0), floors: THREE.MeshStandardMaterial[] = [];
  for (const me of meshes) {
    const m = me.material as THREE.MeshStandardMaterial; me.updateWorldMatrix(true, false);
    if (m.name === 'hol_zemin') { m.transparent = true; m.opacity = 1; m.roughness = 0.25; floors.push(m); continue; }
    if (m.name === 'galeri_zemin' || m.name === 'galeri_tonoz') continue;
    const c = new THREE.Mesh(me.geometry, m); c.matrixAutoUpdate = false; c.matrix.multiplyMatrices(flip, me.matrixWorld); group.add(c);
  }
  const w = HALL.window, sky = new THREE.Mesh(new THREE.PlaneGeometry(w.halfW * 2, w.y1 - w.y0), new THREE.MeshBasicMaterial({ toneMapped: false }));
  sky.position.set(HALL.x1 + 0.2, HALL.floorY - (w.y0 + w.y1) / 2, 0); sky.rotation.y = -Math.PI / 2; group.add(sky);
  group.visible = false; return { group, floors, sky };
}

function Model({ night, reflect, mirror, onReady }: { night: boolean; reflect: boolean; mirror: boolean; onReady: () => void }) {
  const { scene } = useGLTF(MODEL_URL, false, true);
  const lm = useTexture(LM_URL);
  const root = useMemo(() => {
    lm.flipY = false; lm.colorSpace = THREE.SRGBColorSpace; lm.channel = 1; lm.needsUpdate = true;
    const mats = new Set<THREE.MeshStandardMaterial>(), hall: THREE.Mesh[] = [];
    let floor: { geo: THREE.BufferGeometry; map: THREE.Texture | null; mesh: THREE.Mesh } | null = null;
    scene.traverse((o) => {
      const me = o as THREE.Mesh; if (!me.isMesh) return;
      const isHall = me.name.startsWith('hol') || me.parent?.name === 'hol';
      // yapılarda gölge ve ortam kapanması yok: revak ve kule içleri kapkara oluyordu
      me.castShadow = false; me.receiveShadow = false;
      const m0 = me.material as THREE.MeshStandardMaterial;
      if (!floor && !Array.isArray(me.material) && m0.name === 'meydan') floor = { geo: floorGeo(me), map: m0.map, mesh: me };
      for (const m of (Array.isArray(me.material) ? me.material : [me.material]) as THREE.MeshStandardMaterial[]) {
        for (const t of [m.map, m.normalMap]) if (t) t.anisotropy = 8;
        if (isHall && me.geometry.attributes.uv1) {
          // holün ışığı pişirildi: iç mekânda güneş/gölge yok, ışık haritası verir
          const c = m.clone(); c.lightMap = lm; c.userData.hall = true; me.material = c; mats.add(c); hall.push(me);
        } else if (me.name.startsWith('mozole') || me.parent?.name === 'mozole' || me.name.startsWith('gecitler') || me.parent?.name === 'gecitler') {
          // gece yalnız mozole ışıklandırılır: malzemesi öteki yapılardan ayrılır
          const c = m.clone(); c.userData.flood = true; me.material = c; mats.add(c);
        } else {
          mats.add(m);
        }
      }
    });
    return { scene, mats, mirror: hallMirror(hall), floor: floor as { geo: THREE.BufferGeometry; map: THREE.Texture | null; mesh: THREE.Mesh } | null };
  }, [scene, lm]);
  // yansıma açıkken özgün meydan ağı gizlenir, yerine aynı dokulu yansıtıcı düzlem çizilir
  useEffect(() => { const f = root.floor; if (f) f.mesh.visible = !reflect; }, [root, reflect]);
  useEffect(() => () => root.floor?.geo.dispose(), [root]);
  useEffect(() => {
    for (const m of root.mats) {
      if (m.userData.hall) m.lightMapIntensity = ((night ? 0.4 : 1) * Math.PI / HOL_LM_SCALE) * (LM_BOOST[m.name] ?? 1);
      if (m.userData.flood) {   // fotoğraf: gövde turuncu projektör ışığında, sütunların arkası beyaz
        const inner = m.name === 'tas_golge' || m.name === 'fresk' || m.name === 'beyaz_mermer'; m.emissiveMap = m.map; m.needsUpdate = m.emissiveMap !== null && !m.userData.floodSet; m.userData.floodSet = true;
        m.emissive.set(!night ? '#000000' : inner ? '#fff0d6' : '#ff9a3c'); m.emissiveIntensity = !night || !m.map ? 0 : inner ? 0.75 : 0.6;
      }
      if (m.name === 'pencere') { m.emissive.set(night ? '#ffc56e' : '#000000'); m.emissiveIntensity = night ? 0.5 : 0; }
    }
  }, [root, night]);
  useEffect(() => { onReady(); }, [onReady]);
  // cilalı zemin yansıması: hol içindeyken zeminin altındaki ayna kopyası görünür, zemin yarı saydamlaşır (ek çizim yalnız holde)
  useEffect(() => { const s = root.mirror.sky.material as THREE.MeshBasicMaterial; s.color.set(night ? '#0d1220' : '#dfe9f4'); }, [root, night]);
  useFrame(({ camera }) => {
    const p = camera.getWorldPosition(_cam), on = mirror && p.x > HALL.x0 - 6 && p.x < HALL.x1 && Math.abs(p.z) < HALL.nave + 1 && p.y > HALL.floorY && p.y < HALL.ceilY;
    if (root.mirror.group.visible !== on) { root.mirror.group.visible = on; for (const x of root.mirror.floors) x.opacity = on ? 0.8 : 1; }
  });
  const f = root.floor;
  return <>
    <primitive object={root.scene} />
    <primitive object={root.mirror.group} />
    {reflect && f && <mesh geometry={f.geo} rotation-x={-Math.PI / 2}>
      <MeshReflectorMaterial map={f.map} color={night ? '#9a9a9a' : '#ffffff'} roughness={0.7} metalness={0} mirror={0.5} mixStrength={night ? 0.6 : 1.1} mixBlur={1} blur={[400, 120]} resolution={512} depthScale={0} />
    </mesh>}
  </>;
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.warn('Anıtkabir modeli yüklenemedi; kod sahnesi kullanılıyor', e); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Blender modeli: yüklenince onReady çağrılır, kod sahnesi kendi sabit parçalarını gizler */
export function BlenderAnitkabir({ night, reflect = false, mirror = false, onReady }: { night: boolean; reflect?: boolean; mirror?: boolean; onReady: () => void }) {
  return <Boundary><Suspense fallback={null}><Model night={night} reflect={reflect} mirror={mirror} onReady={onReady} /></Suspense></Boundary>;
}

/* Aslanlı Yol aslanı ve kule önlerindeki heykel grupları: scripts/blender/heykeller_build.py (UV'li ağ, pişmiş renk + normal dokusu) */
export interface Sculpt { geo: THREE.BufferGeometry; mat: THREE.MeshStandardMaterial }
function SculptModel({ url, onLoad }: { url: string; onLoad: (s: Sculpt) => void }) {
  const { scene } = useGLTF(url, false, true);
  useEffect(() => {
    // meshopt nicemlemesi ölçek ve kaydırmayı düğüme yazar: ağı float'a açıp düğüm matrisini uygula
    let mesh: THREE.Mesh | null = null;
    scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh; });
    if (!mesh) return;
    const src = (mesh as THREE.Mesh).geometry, geo = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'uv'] as const) {
      const a = src.getAttribute(name); if (!a) continue;
      const out = new Float32Array(a.count * a.itemSize);
      for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
      geo.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
    }
    if (src.index) geo.setIndex(src.index.clone());
    geo.applyMatrix4((mesh as THREE.Mesh).matrixWorld);
    geo.computeBoundingSphere();
    const mat = (mesh as THREE.Mesh).material as THREE.MeshStandardMaterial;
    for (const t of [mat.map, mat.normalMap]) if (t) t.anisotropy = 4;
    onLoad({ geo, mat });
    return () => geo.dispose();
  }, [scene, onLoad]);
  return null;
}
/** Yüklenince onLoad ile ağı ve malzemeyi verir; yüklenemezse hiçbir şey yapmaz (aslanda kod aslanı kalır) */
export function BlenderSculpt({ name, onLoad }: { name: 'aslan' | 'heykel-kadinlar' | 'heykel-erkekler' | 'foks' | 'kiyafet'; onLoad: (s: Sculpt) => void }) {
  return <Boundary><Suspense fallback={null}><SculptModel url={`${BASE}anitkabir/${name}.glb`} onLoad={onLoad} /></Suspense></Boundary>;
}
