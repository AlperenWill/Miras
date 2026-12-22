/**
 * Kule katları (-1 … 8), pencere dışı görüntüsü ve bakılan eşyanın halkası. Katları katlar.ts yükler, dunya.ts yerine koyar;
 * burada yalnızca yükleyici başlatılır. 8. kat (salon) terasla aynı dünyadadır.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { floorDef, itemPos } from './floors';
import { fileTexture } from './katTextures';
import { MaketCity } from './MaketCity';
import { dunya } from './dunya';
import { katOdakla, katlariBaslat } from './katlar';

/** Pencere dışı: kulenin çevresindeki şehir (gövde hizası, y 27 m) silindire sarılı; ufuk göz hizasında (oyuncuyla yükselir) */
const PANO_R = 40, PANO_TOP = 0.4, PANO_BOTTOM = -0.812;
function Backdrop() {
  const geo = useMemo(() => {
    const seg = 96, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= seg; i++) { const u = i / seg, a = u * Math.PI * 2; for (const [t, v] of [[PANO_BOTTOM, 1], [PANO_TOP, 0]]) { pos.push(Math.cos(a) * PANO_R, 1.6 + t * PANO_R, Math.sin(a) * PANO_R); uv.push(u, v); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: fileTexture('manzara.jpg'), side: THREE.DoubleSide, toneMapped: false, fog: false }), []);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  return <mesh ref={(m) => { dunya.fon = m; }} visible={false} geometry={geo} material={mat} />;
}

/** Katın grubuyla birlikte görünen ve yükselen ek parça */
function KatEki({ n, children }: { n: number; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => { const k = dunya.katlar.get(n), g = ref.current; if (!g) return; g.visible = !!k?.visible; if (k) g.position.y = k.position.y; });
  return <group ref={ref} visible={false}>{children}</group>;
}

export function Katlar({ floor, near, enCok }: { floor: number; near: string | null; enCok: number }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => katlariBaslat(gl, scene, camera, enCok), [gl, scene, camera, enCok]);
  useEffect(() => { katOdakla(floor); }, [floor]);
  const f = floorDef(floor), hot = f.items.find((i) => i.id === near && !i.decor);
  return (
    <>
      <Backdrop />
      <KatEki n={7}><MaketCity at={itemPos(floorDef(7).items[0])} /></KatEki>
      {hot && <KatEki n={floor}><Ring at={itemPos(hot)} r={hot.kind === 'maket' ? 2.15 : hot.at || hot.solid ? (hot.solid ?? 0.7) + 0.1 : 0.62} inward={!hot.at && !hot.solid} /></KatEki>}
    </>
  );
}

/** Bakılan eşyanın zemindeki ince halkası */
function Ring({ at: [x, z], r, inward }: { at: [number, number]; r: number; inward: boolean }) {
  const d = Math.hypot(x, z) || 1, k = inward ? (d - 0.7) / d : 1;
  return <mesh position={[x * k, 0.03, z * k]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.05, 56]} /><meshBasicMaterial color="#f2b84b" transparent opacity={0.85} depthWrite={false} fog={false} /></mesh>;
}
