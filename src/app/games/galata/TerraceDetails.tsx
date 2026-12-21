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
import { BALCONY_R, TERRACE_INNER_R, TOWER_MODEL_URL } from './TowerExterior';
import { TOWER } from './dungeon';
import { TERRACE_DOORS } from './floors';
import { merge, slabMaterial } from './interiorTextures';
import { stoneTextures } from './textures';

const Y0 = TOWER.terraceY, RAIL_TOP = Y0 + 1.2, TAU = Math.PI * 2;
/** Kapı açıklığı: modeldeki kemerli camın yeri (r 7,0; genişlik ~0,98 m; y 45,5–47,8). Eşik 0,5 m yüksekte; önüne iki basamak. */
const DOOR = { w: 0.98, sill: 0.5, h: 2.3, r: 7.0 };
const angDist = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** Kapı olan kemerlerin camını modelden çıkarır (bir kez; model önbellekte paylaşıldığı için meydanda da kapı açık görünür) */
function useCutDoorGlass() {
  const { scene } = useGLTF(TOWER_MODEL_URL, false);
  useMemo(() => {
    if (scene.userData.doorsCut) return;
    scene.userData.doorsCut = true;
    scene.updateMatrixWorld(true);
    const v = new THREE.Vector3();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || (m.material as THREE.Material).name !== 'glass') return;
      const g = m.geometry, pos = g.attributes.position, idx = g.index;
      const tri = (k: number) => (idx ? idx.getX(k) : k);
      const keep: number[] = [], n = idx ? idx.count : pos.count;
      for (let k = 0; k < n; k += 3) {
        let cx = 0, cy = 0, cz = 0;
        for (let j = 0; j < 3; j++) { v.fromBufferAttribute(pos, tri(k + j)).applyMatrix4(m.matrixWorld); cx += v.x; cy += v.y; cz += v.z; }
        const a = Math.atan2(cz, cx), y = cy / 3;
        if (y > Y0 && y < Y0 + 3.2 && TERRACE_DOORS.some((d) => angDist(a, d) < 0.09)) continue;
        keep.push(tri(k), tri(k + 1), tri(k + 2));
      }
      g.setIndex(keep);
    });
  }, [scene]);
}

/** Kapının ardında görünen ışıklı iç mekân (açık sıva duvar, parke) */
function interiorTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#d9cfbf'); gr.addColorStop(0.55, '#f1eadf'); gr.addColorStop(0.78, '#e6dccb'); gr.addColorStop(0.8, '#8d6a44'); gr.addColorStop(1, '#6e5034');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  const side = g.createLinearGradient(0, 0, 128, 0); side.addColorStop(0, 'rgba(40,30,20,.45)'); side.addColorStop(0.2, 'rgba(40,30,20,0)'); side.addColorStop(0.8, 'rgba(40,30,20,0)'); side.addColorStop(1, 'rgba(40,30,20,.45)');
  g.fillStyle = side; g.fillRect(0, 0, 128, 256);
  g.fillStyle = 'rgba(255,244,220,.9)'; g.fillRect(40, 28, 48, 3);   // tavan spotu
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function archShape(w: number, h: number) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath(); return s; }

export default function TerraceDetails() {
  useCutDoorGlass();
  const built = useMemo(() => {
    // taş döşeme: halka, UV metre cinsinden (yay boyu × yarıçap); 48 m'de bir tekrar → dikişsiz
    const r0 = TERRACE_INNER_R + 0.02, r1 = BALCONY_R - 0.04, seg = 192, ring = new THREE.RingGeometry(r0, r1, seg, 2);
    const uv = ring.attributes.uv as THREE.BufferAttribute;
    for (let k = 0; k < uv.count; k++) { const i = k % (seg + 1), j = Math.floor(k / (seg + 1)); uv.setXY(k, (i / seg) * 48, r0 + (j / 2) * (r1 - r0)); }
    ring.rotateX(-Math.PI / 2).translate(0, Y0 + 0.012, 0);

    // ahşap küpeşte (demir korkuluğun üstü)
    const rail = new THREE.TorusGeometry(BALCONY_R, 0.05, 8, 256).rotateX(Math.PI / 2).scale(1, 1.25, 1).translate(0, RAIL_TOP + 0.05, 0);

    // taş babalar: kemer ayaklarının hizasında 16 adet; başlık, boyun, top
    const posts: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU, x = Math.cos(a) * BALCONY_R, z = Math.sin(a) * BALCONY_R, rot = Math.PI / 2 - a;
      const at = (g: THREE.BufferGeometry, y: number) => g.rotateY(rot).translate(x, y, z);
      posts.push(at(new THREE.BoxGeometry(0.26, 1.22, 0.3), Y0 + 0.61));
      posts.push(at(new THREE.BoxGeometry(0.34, 0.07, 0.38), RAIL_TOP + 0.08));
      posts.push(at(new THREE.CylinderGeometry(0.05, 0.07, 0.08, 10), RAIL_TOP + 0.15));
      posts.push(at(new THREE.SphereGeometry(0.1, 14, 10), RAIL_TOP + 0.27));
    }

    // güvenlik demiri: babalardan ve aralarından kalkan kıvrık direkler + üstte halka
    const bar: THREE.BufferGeometry[] = [new THREE.TorusGeometry(BALCONY_R - 0.2, 0.016, 5, 256).rotateX(Math.PI / 2).translate(0, RAIL_TOP + 0.92, 0)];
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * TAU + (k % 2 ? 0 : 0.035), c = Math.cos(a), s = Math.sin(a), y0 = RAIL_TOP + (k % 2 ? 0.1 : 0.34);
      const p = (r: number, y: number) => new THREE.Vector3(c * r, y, s * r);
      const curve = new THREE.QuadraticBezierCurve3(p(BALCONY_R, y0), p(BALCONY_R + 0.03, RAIL_TOP + 0.86), p(BALCONY_R - 0.2, RAIL_TOP + 0.92));
      bar.push(new THREE.TubeGeometry(curve, 10, 0.014, 5, false));
    }

    // kapılar: ışıklı iç, koyu ahşap kasa, taş eşik
    const shape = archShape(DOOR.w, DOOR.h), inner: THREE.BufferGeometry[] = [], frame: THREE.BufferGeometry[] = [], sill: THREE.BufferGeometry[] = [];
    for (const a of TERRACE_DOORS) {
      const place = (g: THREE.BufferGeometry, r: number, y: number = Y0) => g.rotateY(Math.PI / 2 - a).translate(Math.cos(a) * r, y, Math.sin(a) * r);
      inner.push(place(new THREE.ShapeGeometry(shape, 12), DOOR.r + 0.005, Y0 + DOOR.sill));
      for (const sx of [-1, 1]) frame.push(place(new THREE.BoxGeometry(0.06, DOOR.h - DOOR.w / 2, 0.06).translate(sx * (DOOR.w / 2 - 0.03), (DOOR.h - DOOR.w / 2) / 2, 0), DOOR.r + 0.04, Y0 + DOOR.sill));
      frame.push(place(new THREE.TorusGeometry(DOOR.w / 2 - 0.03, 0.03, 6, 16, Math.PI).translate(0, DOOR.h - DOOR.w / 2, 0), DOOR.r + 0.04, Y0 + DOOR.sill));
      // basamaklar: duvar dibinden eşiğe
      sill.push(place(new THREE.BoxGeometry(DOOR.w + 0.24, DOOR.sill * 0.66, 0.32).translate(0, DOOR.sill * 0.33, 0), TERRACE_INNER_R + 0.36));
      sill.push(place(new THREE.BoxGeometry(DOOR.w + 0.36, DOOR.sill * 0.33, 0.3).translate(0, DOOR.sill * 0.165, 0), TERRACE_INNER_R + 0.66));
    }
    const st = stoneTextures();
    return {
      geo: { floor: ring, rail, posts: merge(posts), bar: merge(bar), inner: merge(inner), frame: merge(frame), sill: merge(sill) },
      mat: {
        floor: slabMaterial('#d6d0c6'),
        wood: new THREE.MeshStandardMaterial({ color: '#3b2a1e', roughness: 0.55 }),
        stone: new THREE.MeshStandardMaterial({ map: st.map, normalMap: st.normal, color: '#efe8dc', roughness: 0.9 }),
        iron: new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.45, metalness: 0.6 }),
        inner: new THREE.MeshBasicMaterial({ map: interiorTexture() }),
        sill: new THREE.MeshStandardMaterial({ color: '#c8bfae', roughness: 0.8 }),
      },
    };
  }, []);
  useEffect(() => () => { Object.values(built.geo).forEach((g) => g.dispose()); Object.values(built.mat).forEach((m) => m.dispose()); built.mat.inner.map?.dispose(); }, [built]);
  const { geo: G, mat: M } = built;
  return (
    <group>
      <mesh geometry={G.floor} material={M.floor} receiveShadow />
      <mesh geometry={G.rail} material={M.wood} />
      <mesh geometry={G.posts} material={M.stone} />
      <mesh geometry={G.bar} material={M.iron} />
      <mesh geometry={G.inner} material={M.inner} />
      <mesh geometry={G.frame} material={M.wood} />
      <mesh geometry={G.sill} material={M.sill} />
    </group>
  );
}
