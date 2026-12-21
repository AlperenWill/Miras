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
/** Blender'da kurulan teras parçaları: baba, demir, kupeste, kasa, basamak */
export const TERRACE_PARTS_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-teras.glb`;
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
/** Ziyaretçi grafitileri: 3×2 hücreli atlas; keçeli kalemle isim, tarih, kalp (uydurma adlar, gerçek yazıların kopyası değil) */
const TAGS = ['ELİF + CAN', 'İST 2019', 'MERT', 'S ♥ B', 'DENİZ', 'ZEYNEP 07', 'ARDA', 'BURAK', 'E.K. 2023', 'ECE', 'KAAN', 'TOLGA ♥'];
function graffitiTexture() {
  const c = document.createElement('canvas'); c.width = 768; c.height = 512; const g = c.getContext('2d')!;
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const inks = ['#18181a', '#23408f', '#a3221b', '#18181a', '#2f5d2a', '#18181a'];
  let t = 0;
  for (let i = 0; i < 6; i++) {
    const ox = (i % 3) * 256, oy = Math.floor(i / 3) * 256;
    g.save(); g.beginPath(); g.rect(ox + 6, oy + 6, 244, 244); g.clip();
    for (let w = 0; w < 2 + (r() * 2 | 0); w++) {
      const sz = 30 + r() * 26;
      g.save(); g.translate(ox + 18 + r() * 60, oy + 50 + w * 70 + r() * 20); g.rotate((r() - 0.5) * 0.35);
      g.font = `${r() > 0.5 ? 'italic ' : ''}bold ${sz | 0}px "Comic Sans MS", "Segoe Print", cursive`;
      g.fillStyle = inks[(i + w) % inks.length]; g.globalAlpha = 0.6 + r() * 0.3;
      const txt = TAGS[t++ % TAGS.length]; g.fillText(txt, 0, 0);
      if (r() > 0.55) { g.strokeStyle = g.fillStyle; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(g.measureText(txt).width / 2, 16, g.measureText(txt).width, 6); g.stroke(); }
      g.restore();
    }
    g.restore();
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return tex;
}
function archShape(w: number, h: number) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath(); return s; }

export default function TerraceDetails() {
  useCutDoorGlass();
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
    // kapılar: ışıklı iç, koyu ahşap kasa, taş basamaklar
    const shape = archShape(DOOR.w, DOOR.h), inner: THREE.BufferGeometry[] = [], frame: THREE.BufferGeometry[] = [], sill: THREE.BufferGeometry[] = [];
    for (const a of TERRACE_DOORS) {
      inner.push(new THREE.ShapeGeometry(shape, 12).rotateY(Math.PI / 2 - a).translate(Math.cos(a) * (DOOR.r + 0.005), Y0 + DOOR.sill, Math.sin(a) * (DOOR.r + 0.005)));
      frame.push(put('kasa', a, DOOR.r + 0.04, Y0 + DOOR.sill));
      sill.push(put('basamak', a, TERRACE_INNER_R, Y0));
    }
    // grafiti: kapı olmayan bazı kemer ayaklarında (fotoğraflardaki gibi)
    const graf: THREE.BufferGeometry[] = [];
    [1, 3, 6, 9, 12, 14].forEach((k, i) => {
      const a = (k / 16) * TAU, w = 0.9, h = 0.6, g = new THREE.PlaneGeometry(w, h);
      const uvs = g.attributes.uv as THREE.BufferAttribute;
      for (let j = 0; j < uvs.count; j++) uvs.setXY(j, (i % 3) / 3 + uvs.getX(j) / 3, (i < 3 ? 0.5 : 0) + uvs.getY(j) / 2);
      graf.push(g.rotateY(Math.PI / 2 - a).translate(Math.cos(a) * (TERRACE_INNER_R + 0.012), Y0 + 0.75 + (i % 2) * 0.35, Math.sin(a) * (TERRACE_INNER_R + 0.012)));
    });
    const st = stoneTextures();
    return {
      geo: { floor: ring, rail, posts: merge(posts), bar: merge(bar), inner: merge(inner), frame: merge(frame), sill: merge(sill), graf: merge(graf) },
      mat: {
        floor: slabMaterial('#d6d0c6'),
        wood: new THREE.MeshStandardMaterial({ color: '#3b2a1e', roughness: 0.55 }),
        stone: new THREE.MeshStandardMaterial({ map: st.map, normalMap: st.normal, color: '#efe8dc', roughness: 0.9 }),
        iron: new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.45, metalness: 0.6 }),
        inner: new THREE.MeshBasicMaterial({ map: interiorTexture() }),
        sill: new THREE.MeshStandardMaterial({ map: st.map, normalMap: st.normal, color: '#d8cfbe', roughness: 0.85 }),
        graf: new THREE.MeshStandardMaterial({ map: graffitiTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.8 }),
      },
    };
  }, [parts]);
  useEffect(() => () => { Object.values(built.geo).forEach((g) => g.dispose()); Object.values(built.mat).forEach((m) => m.dispose()); built.mat.inner.map?.dispose(); built.mat.graf.map?.dispose(); }, [built]);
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
      <mesh geometry={G.graf} material={M.graf} />
    </group>
  );
}
