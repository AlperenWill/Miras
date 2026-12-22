/**
 * Gerçek nesnelerin 3B taramaları (public/taramalar/*.glb; kaynaklar ve lisanslar: docs/TARAMALAR.md).
 * GLB'ler meshopt + WebP ile sıkıştırılmıştır; nicemleme düğüm matrisine yazıldığından ağ float'a açılıp matris uygulanır.
 * Tarama yüklenene kadar ya da yüklenemezse `fallback` (kodla çizilen biçim) görünür.
 */
import { Component, Suspense, useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';

export type ScanName = 'herakles' | 'boga' | 'kadin' | 'kapi' | 'mardin-kent' | 'mardin-kent-mobil' | 'sazan' | 'urfa-adami';
const url = (n: ScanName) => `${import.meta.env.BASE_URL}taramalar/${n}.glb`;

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.warn('Tarama yüklenemedi; kod modeli kullanılıyor', e); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
export interface Scan { geo: THREE.BufferGeometry; mat: THREE.MeshStandardMaterial }
function Loaded({ name, tint, children }: { name: ScanName; tint?: string; children: (s: Scan) => ReactNode }) {
  const { scene } = useGLTF(url(name), false, true);
  const scan = useMemo<Scan>(() => {
    let mesh: THREE.Mesh | null = null; scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh; });
    if (!mesh) throw new Error(`${name}: ağ yok`);
    const me = mesh as THREE.Mesh, src = me.geometry, geo = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv'] as const) { const a = src.getAttribute(k); if (!a) continue;
      const out = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) out[i * a.itemSize + j] = a.getComponent(i, j);
      geo.setAttribute(k, new THREE.BufferAttribute(out, a.itemSize)); }
    if (src.index) geo.setIndex(src.index.clone());
    geo.applyMatrix4(me.matrixWorld); if (!geo.getAttribute('normal')) geo.computeVertexNormals(); geo.computeBoundingSphere();
    // taramaların bir kısmı "ışıksız" malzemeyle gelir: sahnenin güneşini alması için standart malzemeye çevrilir
    const from = me.material as THREE.MeshStandardMaterial, map = from.map ?? null; if (map) map.anisotropy = 8;
    return { geo, mat: new THREE.MeshStandardMaterial({ map, color: tint ?? (map ? '#ffffff' : from.color), roughness: 0.95, metalness: 0, side: from.side }) };
  }, [scene, name, tint]);
  useEffect(() => () => { scan.geo.dispose(); scan.mat.dispose(); }, [scan]);
  return <>{children(scan)}</>;
}
export function ScanModel({ name, tint, fallback = null, children }: { name: ScanName; tint?: string; fallback?: ReactNode; children: (s: Scan) => ReactNode }) {
  return <Boundary fallback={fallback}><Suspense fallback={fallback}><Loaded name={name} tint={tint}>{children}</Loaded></Suspense></Boundary>;
}
