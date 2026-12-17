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
/** pişirmede ışık haritası 1/ölçek ile sıkıştırıldı (hol-lightmap.json) */
export const HOL_LM_SCALE = 0.2041;

function Model({ night, onReady }: { night: boolean; onReady: () => void }) {
  const { scene } = useGLTF(MODEL_URL, false, true);
  const lm = useTexture(LM_URL);
  const root = useMemo(() => {
    lm.flipY = false; lm.colorSpace = THREE.SRGBColorSpace; lm.channel = 1; lm.needsUpdate = true;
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
        } else mats.add(m);
      }
    });
    return { scene, mats };
  }, [scene, lm]);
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
