/**
 * Blender'da kurulan dokulu Anıtkabir modeli (scripts/blender/anitkabir_build.py → public/anitkabir/anitkabir.glb).
 * Mozole, merdiven, Şeref Holü kabuğu, geçitler, meydan, revaklı binalar, kuleler ve Aslanlı Yol tek GLB'dedir (meshopt + WebP).
 * Hareketli/etkileşimli parçalar (aslanlar, bayrak, alevler, yazıtlar, kafesler, görev) kodda kalır.
 * Model yüklenene ya da yüklenemezse kodla çizilen eski sahne görünür (onReady ile haber verilir).
 */
import { Component, Suspense, useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { useGLTF, useTexture } from '@react-three/drei';

const BASE = import.meta.env.BASE_URL;
export const MODEL_URL = `${BASE}anitkabir/anitkabir.glb`;
const LM_URL = `${BASE}anitkabir/hol-lightmap.jpg`;
/** dış parçaların Blender'da pişirilmiş ortam kapanması (AO=1 ile anitkabir_build.py), ikinci UV'de */
const AO_URL = `${BASE}anitkabir/dis-ao.webp`;
/** pişirmede ışık haritası 1/ölçek ile sıkıştırıldı (hol-lightmap.json) */
export const HOL_LM_SCALE = 0.2041;

function Model({ night, onReady }: { night: boolean; onReady: () => void }) {
  const { scene } = useGLTF(MODEL_URL, false, true);
  const [lm, ao] = useTexture([LM_URL, AO_URL]);
  const root = useMemo(() => {
    lm.flipY = false; lm.colorSpace = THREE.SRGBColorSpace; lm.channel = 1; lm.needsUpdate = true;
    ao.flipY = false; ao.colorSpace = THREE.NoColorSpace; ao.channel = 1; ao.anisotropy = 4; ao.needsUpdate = true;
    const mats = new Set<THREE.MeshStandardMaterial>();
    scene.traverse((o) => {
      const me = o as THREE.Mesh; if (!me.isMesh) return;
      const isHall = me.name.startsWith('hol') || me.parent?.name === 'hol';
      me.castShadow = !isHall && !/meydan|yol/.test(me.name + (me.parent?.name ?? ''));
      me.receiveShadow = true;
      for (const m of (Array.isArray(me.material) ? me.material : [me.material]) as THREE.MeshStandardMaterial[]) {
        for (const t of [m.map, m.normalMap]) if (t) t.anisotropy = 8;
        if (isHall && me.geometry.attributes.uv1) {
          // holün ışığı pişirildi: iç mekânda güneş/gölge yok, ışık haritası verir
          const c = m.clone(); c.lightMap = lm; c.userData.hall = true; me.material = c; mats.add(c);
        } else {
          // dış cepheler: Blender AO'su köşe/oyuk gölgesini verir, güneş ve gölgesi dinamik kalır
          if (me.geometry.attributes.uv1) { m.aoMap = ao; m.aoMapIntensity = 0.6; m.needsUpdate = true; }   // 1 iken revak içi duvarlar simsiyah kalıyordu (bazı yüzlerde AO 0)
          mats.add(m);
        }
      }
    });
    return { scene, mats };
  }, [scene, lm, ao]);
  useEffect(() => {
    for (const m of root.mats) {
      if (m.userData.hall) m.lightMapIntensity = (night ? 0.4 : 1) * Math.PI / HOL_LM_SCALE;
      if (m.name === 'isik') m.emissiveIntensity = night ? 0.25 : 1;
      if (m.name === 'pencere') { m.emissive.set(night ? '#ffc56e' : '#000000'); m.emissiveIntensity = night ? 0.5 : 0; }
    }
  }, [root, night]);
  useEffect(() => { onReady(); }, [onReady]);
  return <primitive object={root.scene} />;
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.warn('Anıtkabir modeli yüklenemedi; kod sahnesi kullanılıyor', e); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Blender modeli: yüklenince onReady çağrılır, kod sahnesi kendi sabit parçalarını gizler */
export function BlenderAnitkabir({ night, onReady }: { night: boolean; onReady: () => void }) {
  return <Boundary><Suspense fallback={null}><Model night={night} onReady={onReady} /></Suspense></Boundary>;
}

/* Aslanlı Yol aslanı: Blender'da yontulmuş tek parça yatan aslan (scripts/blender/lion_build.py), köşe renginde pişmiş ortam kapanması */
const LION_URL = `${BASE}anitkabir/aslan.glb`;
function LionModel({ onGeo }: { onGeo: (g: THREE.BufferGeometry) => void }) {
  const { scene } = useGLTF(LION_URL, false, true);
  useEffect(() => {
    // meshopt nicemlemesi ölçek ve kaydırmayı düğüme yazar: ağı float'a açıp düğüm matrisini uygula
    let mesh: THREE.Mesh | null = null;
    scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh; });
    if (!mesh) return;
    const src = (mesh as THREE.Mesh).geometry, g = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'color'] as const) {
      const a = src.getAttribute(name); if (!a) continue;
      const out = new Float32Array(a.count * a.itemSize);
      for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
      g.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
    }
    if (src.index) g.setIndex(src.index.clone());
    g.applyMatrix4((mesh as THREE.Mesh).matrixWorld);
    g.computeBoundingSphere();
    onGeo(g);
  }, [scene, onGeo]);
  return null;
}
/** Yüklenince onGeo ile ağı verir; yüklenemezse hiçbir şey yapmaz (kod aslanı kalır) */
export function BlenderLion({ onGeo }: { onGeo: (g: THREE.BufferGeometry) => void }) {
  return <Boundary><Suspense fallback={null}><LionModel onGeo={onGeo} /></Suspense></Boundary>;
}
