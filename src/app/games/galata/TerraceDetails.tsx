/**
 * Galata Kulesi — teras ayrıntıları (kule modelinin balkonuna eklenir). Ziyaretçi fotoğraflarına göre:
 *   taş döşeme plakaları · demir korkuluğun üstünde koyu ahşap küpeşte · aralıklı taş babalar ve top başlıklar
 *   · küpeştenin üstünde kıvrık direkli ince siyah güvenlik demiri · 8. kata açılan kapılar (kemer ortalarında).
 * Ölçüler GLB'den: korkuluk r 8,8 m, y 45,03–46,17; teras zemini y 45,0; kemerli duvarın dış yüzü r 7,2; camlar r 7,0, y 45,5–47,8.
 * Babaların sayısı, güvenlik demirinin yüksekliği ve kapı genişliği fotoğraflardan kestirildi (ölçülmedi).
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { BALCONY_R, TERRACE_INNER_R } from './TowerExterior';
import { TOWER } from './dungeon';
import { TERRACE_DOORS } from './floors';
import { ARCHES } from './hall';
import { merge, slabMaterial } from './interiorTextures';
import { stoneTextures } from './textures';

const Y0 = TOWER.terraceY, RAIL_TOP = Y0 + 1.2, TAU = Math.PI * 2;
/** Kapı açıklığı: modeldeki kemerli camın yeri (r 7,0; genişlik ~0,98 m; y 45,5–47,8). Eşik 0,5 m yüksekte; önüne iki basamak. */
/** Blender'da kurulan teras parçaları: baba, demir, kupeste, kasa, basamak */
export const TERRACE_PARTS_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-teras.glb`;
const DOOR = { sill: 0.5, r: 7.0 };

export default function TerraceDetails() {
  const { scene: parts } = useGLTF(TERRACE_PARTS_URL);
  const built = useMemo(() => {
    // taş döşeme: halka, UV metre cinsinden (yay boyu × yarıçap); 48 m'de bir tekrar → dikişsiz
    const r0 = TERRACE_INNER_R + 0.02, r1 = BALCONY_R - 0.04, seg = 192, ring = new THREE.RingGeometry(r0, r1, seg, 2);
    const uv = ring.attributes.uv as THREE.BufferAttribute;
    for (let k = 0; k < uv.count; k++) { const i = k % (seg + 1), j = Math.floor(k / (seg + 1)); uv.setXY(k, (i / seg) * 48, r0 + (j / 2) * (r1 - r0)); }
    ring.rotateX(-Math.PI / 2).translate(0, Y0 + 0.012, 0);

    // Blender parçaları (scripts/blender/galata_teras_build.py): her biri bir örnek, halka boyunca çoğaltılır.
    // Parçanın yerel ekseni: x teğet, +z dışarı, y yukarı → açı a'da yerleşim: rotateY(π/2 − a), sonra (cos a·r, y, sin a·r).
    parts.updateMatrixWorld(true);   // meshopt nicemlemesi ölçeği düğüme taşır → geometriye uygula
    const part = (name: string) => {
      const m = parts.getObjectByName(name) as THREE.Mesh, g = new THREE.BufferGeometry();
      for (const k of ['position', 'normal', 'uv']) {          // nicemlenmiş (int16) öznitelikleri float'a aç
        const a = m.geometry.getAttribute(k); if (!a) continue;
        const f = new Float32Array(a.count * a.itemSize);
        for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = a.getComponent(i, j);
        g.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize));
      }
      if (m.geometry.index) g.setIndex(Array.from(m.geometry.index.array));
      return g.applyMatrix4(m.matrixWorld);
    };
    const put = (name: string, a: number, r: number, y: number) => part(name).clone().rotateY(Math.PI / 2 - a).translate(Math.cos(a) * r, y, Math.sin(a) * r);
    const rail = part('kupeste').clone().translate(0, RAIL_TOP, 0);
    // taş babalar: kemer ayaklarının hizasında 16 adet
    const posts = Array.from({ length: 16 }, (_, k) => put('baba', (k / 16) * TAU, BALCONY_R, Y0));
    // güvenlik demiri: küpeşteden kalkan 32 kıvrık direk (babaların yanından) + üstte halka
    const bar: THREE.BufferGeometry[] = [new THREE.TorusGeometry(BALCONY_R - 0.2, 0.016, 5, 256).rotateX(Math.PI / 2).translate(0, RAIL_TOP + 0.92, 0)];
    for (let k = 0; k < 32; k++) bar.push(put('demir', (k / 32) * TAU + (k % 2 ? 0 : 0.035), BALCONY_R, RAIL_TOP + 0.1));
    // bütün kemerlere koyu ahşap kasa, kapıların önüne taş basamaklar (iç mekân: TerraceHall)
    const frame: THREE.BufferGeometry[] = [], sill: THREE.BufferGeometry[] = [];
    for (const a of ARCHES) frame.push(put('kasa', a, DOOR.r + 0.04, Y0 + DOOR.sill));
    for (const a of TERRACE_DOORS) sill.push(put('basamak', a, TERRACE_INNER_R, Y0));
    const st = stoneTextures();
    return {
      geo: { floor: ring, rail, posts: merge(posts), bar: merge(bar), frame: merge(frame), sill: merge(sill) },
      mat: {
        floor: slabMaterial('#d6d0c6'),
        wood: new THREE.MeshStandardMaterial({ color: '#3b2a1e', roughness: 0.55 }),
        stone: new THREE.MeshStandardMaterial({ map: st.map, normalMap: st.normal, color: '#efe8dc', roughness: 0.9 }),
        iron: new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.45, metalness: 0.6 }),
        sill: new THREE.MeshStandardMaterial({ map: st.map, normalMap: st.normal, color: '#d8cfbe', roughness: 0.85 }),
      },
    };
  }, [parts]);
  useEffect(() => () => { Object.values(built.geo).forEach((g) => g.dispose()); Object.values(built.mat).forEach((m) => m.dispose()); }, [built]);
  const { geo: G, mat: M } = built;
  return (
    <group>
      <mesh geometry={G.floor} material={M.floor} receiveShadow />
      <mesh geometry={G.rail} material={M.wood} />
      <mesh geometry={G.posts} material={M.stone} />
      <mesh geometry={G.bar} material={M.iron} />
      <mesh geometry={G.frame} material={M.wood} />
      <mesh geometry={G.sill} material={M.sill} />
    </group>
  );
}
