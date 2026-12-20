/**
 * Ayasofya — iç mimari ayrıntılar (v17). Tümü prosedürel (dosya yok); dokular interiorArt.ts'de canvas ile çizilir.
 * Apsis mozaiği (Theotokos, eğri yüzeyde), Bergama küpleri, hünkâr mahfili, terleyen sütun, I. Mahmud kütüphanesi,
 * İmparator Kapısı çerçevesi. Kabuk (kaplama, kubbe madalyonu, serafimler) Interior.tsx'te; levhalar/avizeler HagiaScene.tsx'te.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { APSE, GALLERY_Y, LIBRARY, LODGE, URNS, WEEPING, type V3 } from './hagia';
import { goldMosaic, marble } from './materials';
import { bronzeDoorTexture, latticeTexture, mosaicTextures, type MosaicArt } from './interiorArt';
import type { Tier } from './HagiaScene';

/* ---------- eğri mozaik yaması: kürenin bir parçası (apsis yarım kubbesi, pandantifler) ---------- */
function ArtPatch({ art, center, radius, phi, theta, detail, res }: { art: MosaicArt; center: V3; radius: number; phi: [number, number]; theta: [number, number]; detail: boolean; res: number }) {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(radius, 28, 16, phi[0], phi[1] - phi[0], theta[0], theta[1] - theta[0]), uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));   // içeriden bakılınca ayna görüntüsü olmasın
    return g;
  }, [radius, phi, theta]);
  const mat = useMemo(() => { const w = radius * (phi[1] - phi[0]), h = radius * (theta[1] - theta[0]); return goldMosaic({ tess: [w * 60, h * 60], tilt: 0.42, lod: [6, 30], detail, side: THREE.DoubleSide }); }, [radius, phi, theta, detail]);
  useEffect(() => {
    const t = mosaicTextures(art, res); if (!t) return;
    // yüksekteki boyalı cam taşlar loşta kaybolmasın: haritadan hafif öz ışıma (altın zemin metalik kalır)
    mat.map = t.map; mat.metalnessMap = t.metal; mat.color.set('#ffffff'); mat.emissiveMap = t.map; mat.emissive.set('#ffffff'); mat.emissiveIntensity = 0.32; mat.needsUpdate = true;
    return () => { t.map.dispose(); t.metal.dispose(); };
  }, [art, res, mat]);
  return <mesh geometry={geo} material={mat} position={center} />;
}
/** Apsis yarım kubbesinde Meryem ve Çocuk İsa (867): konkun içine oturan küre parçası */
function MosaicFigures({ detail, res }: { detail: boolean; res: number }) {
  return <ArtPatch art="theotokos" center={[APSE.cx, APSE.springY, 0]} radius={APSE.r - 0.06} phi={[Math.PI - 0.65, Math.PI + 0.65]} theta={[0.5, 1.52]} detail={detail} res={res} />;
}

/* ---------- Bergama küpleri ---------- */
function Urns({ seg }: { seg: number }) {
  const { body, mat, bronze } = useMemo(() => {
    const prof: [number, number][] = [[0, 0], [0.5, 0], [0.56, 0.1], [0.42, 0.22], [0.55, 0.4], [0.8, 0.85], [0.9, 1.25], [0.84, 1.62], [0.66, 1.9], [0.52, 2.0], [0.58, 2.08], [0.56, 2.16], [0.3, 2.2], [0, 2.22]];
    const body = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), seg);
    return { body, mat: marble('white', [3, 2], 0.34), bronze: new THREE.MeshStandardMaterial({ color: '#8a6a3a', metalness: 0.85, roughness: 0.4 }) };
  }, [seg]);
  return (
    <group>
      {URNS.map((u, i) => {
        const toNave = Math.atan2(-u[0], -u[2]);   // musluk nefin ortasına dönük
        return (
          <group key={i} position={[u[0], 0, u[2]]}>
            <mesh material={mat} position={[0, 0.09, 0]} castShadow receiveShadow><cylinderGeometry args={[1.0, 1.05, 0.18, 8]} /></mesh>
            <mesh geometry={body} material={mat} position={[0, 0.18, 0]} castShadow />
            {/* çelenk kabartma kuşağı */}
            <mesh material={mat} position={[0, 1.55, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.87, 0.05, 6, seg]} /></mesh>
            <group rotation={[0, toNave, 0]}><mesh material={bronze} position={[0, 0.62, 0.56]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.05, 0.3, 8]} /></mesh></group>
          </group>
        );
      })}
    </group>
  );
}

/* ---------- hünkâr mahfili: sütunlar üstünde yaldızlı kafesli bölme ---------- */
function SultanLodge() {
  const M = useMemo(() => {
    const lt = latticeTexture('#d9ad4a'); if (lt) lt.repeat.set(1, 1);
    const lattice = (w: number, h: number) => { const t = lt?.clone(); if (t) { t.repeat.set(w / 0.45, h / 0.45); t.needsUpdate = true; } return new THREE.MeshStandardMaterial({ map: t ?? null, color: t ? '#ffffff' : '#d9ad4a', alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.85, roughness: 0.32 }); };
    return { white: marble('white', [2, 1], 0.28), gold: new THREE.MeshStandardMaterial({ color: '#d4a640', metalness: 1, roughness: 0.3 }), red: new THREE.MeshStandardMaterial({ color: '#6a1e22', roughness: 0.8 }), front: lattice(LODGE.w, 2), side: lattice(LODGE.d, 2) };
  }, []);
  const W = LODGE.w, D = LODGE.d, Y = 2.8;
  return (
    <group position={[LODGE.x, 0, LODGE.z]} rotation={[0, LODGE.rot, 0]}>
      {[-1, 0, 1].flatMap((i) => [-1, 1].map((k) => <mesh key={`${i}${k}`} material={M.white} position={[i * (W / 2 - 0.3), Y / 2, k * (D / 2 - 0.3)]} castShadow><cylinderGeometry args={[0.16, 0.18, Y, 10]} /></mesh>))}
      <mesh material={M.white} position={[0, Y + 0.18, 0]} castShadow><boxGeometry args={[W + 0.2, 0.36, D + 0.2]} /></mesh>
      <mesh material={M.gold} position={[0, Y - 0.02, D / 2 + 0.11]}><boxGeometry args={[W + 0.2, 0.1, 0.04]} /></mesh>
      {/* kafesler: ön ve iki yan; arkası kırmızı perdeli */}
      <mesh material={M.front} position={[0, Y + 1.4, D / 2]}><planeGeometry args={[W, 2]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={M.side} position={[s * W / 2, Y + 1.4, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[D, 2]} /></mesh>)}
      <mesh material={M.red} position={[0, Y + 1.4, -D / 2 + 0.05]}><planeGeometry args={[W, 2]} /></mesh>
      {/* yaldızlı çerçeve, köşe dikmeleri ve taç (cresting) */}
      {[Y + 0.4, Y + 2.42].map((y) => <mesh key={y} material={M.gold} position={[0, y, 0]}><boxGeometry args={[W + 0.12, 0.12, D + 0.12]} /></mesh>)}
      {[-1, 1].flatMap((i) => [-1, 1].map((k) => <mesh key={`p${i}${k}`} material={M.gold} position={[i * W / 2, Y + 1.4, k * D / 2]}><boxGeometry args={[0.14, 2.1, 0.14]} /></mesh>))}
      {Array.from({ length: 9 }, (_, i) => { const x = -W / 2 + (i / 8) * W, big = i === 4; return <mesh key={`c${i}`} material={M.gold} position={[x, Y + 2.48 + (big ? 0.45 : 0.22), D / 2]}><coneGeometry args={[big ? 0.28 : 0.12, big ? 0.9 : 0.45, 6]} /></mesh>; })}
      <mesh material={M.gold} position={[0, Y + 3.5, D / 2]}><sphereGeometry args={[0.13, 10, 8]} /></mesh>
    </group>
  );
}

/* ---------- terleyen sütun ---------- */
function WeepingColumn() {
  const M = useMemo(() => ({ shaft: marble('white', [1, 3], 0.3), bronze: new THREE.MeshStandardMaterial({ color: '#6a5034', metalness: 0.85, roughness: 0.5 }), worn: new THREE.MeshStandardMaterial({ color: '#c9a067', metalness: 1, roughness: 0.22 }), hole: new THREE.MeshBasicMaterial({ color: '#0a0806' }) }), []);
  const H = GALLERY_Y - 0.4, dir = Math.atan2(0.7, 0.7);   // delik nefe (güneydoğuya) bakar
  return (
    <group position={WEEPING}>
      <mesh material={M.shaft} position={[0, H / 2, 0]} castShadow><cylinderGeometry args={[0.6, 0.64, H, 16]} /></mesh>
      <mesh material={M.bronze} position={[0, 1.45, 0]} castShadow><cylinderGeometry args={[0.67, 0.69, 2.6, 18]} /></mesh>
      {[0.2, 2.7].map((y) => <mesh key={y} material={M.bronze} position={[0, y, 0]}><cylinderGeometry args={[0.72, 0.72, 0.12, 18]} /></mesh>)}
      <group rotation={[0, dir, 0]}>
        {/* ellerle parlamış bronz ve başparmak deliği */}
        <mesh material={M.worn} position={[0, 1.4, 0.676]}><circleGeometry args={[0.16, 16]} /></mesh>
        <mesh material={M.hole} position={[0, 1.4, 0.679]}><circleGeometry args={[0.04, 12]} /></mesh>
      </group>
    </group>
  );
}

/* ---------- I. Mahmud kütüphanesi: bronz şebekeli bölüm ---------- */
function Library() {
  const L = LIBRARY, w = L.x1 - L.x0, d = L.z1 - L.z0, cx = (L.x0 + L.x1) / 2, cz = (L.z0 + L.z1) / 2;
  const M = useMemo(() => {
    const lt = latticeTexture('#8a6a3a');
    const lat = (len: number) => { const t = lt?.clone(); if (t) { t.repeat.set(len / 0.5, (L.h - 0.6) / 0.5); t.needsUpdate = true; } return new THREE.MeshStandardMaterial({ map: t ?? null, color: t ? '#ffffff' : '#8a6a3a', alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.8, roughness: 0.45 }); };
    return { white: marble('white', [4, 1], 0.3), front: lat(w), side: lat(d), wood: new THREE.MeshStandardMaterial({ color: '#4a2f1c', roughness: 0.7 }), books: new THREE.MeshStandardMaterial({ color: '#6a3a2a', roughness: 0.9 }), tile: new THREE.MeshStandardMaterial({ color: '#2f6f86', roughness: 0.5 }) };
  }, [w, d, L.h]);
  return (
    <group>
      {/* mermer kaide ve ön kuşak */}
      <mesh material={M.white} position={[cx, 0.3, L.z0]} castShadow receiveShadow><boxGeometry args={[w + 0.3, 0.6, 0.35]} /></mesh>
      {[L.x0, L.x1].map((x) => <mesh key={x} material={M.white} position={[x, 0.3, cz]}><boxGeometry args={[0.35, 0.6, d]} /></mesh>)}
      <mesh material={M.front} position={[cx, 0.6 + (L.h - 0.6) / 2, L.z0]}><planeGeometry args={[w, L.h - 0.6]} /></mesh>
      {[L.x0, L.x1].map((x) => <mesh key={`s${x}`} material={M.side} position={[x, 0.6 + (L.h - 0.6) / 2, cz]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[d, L.h - 0.6]} /></mesh>)}
      <mesh material={M.white} position={[cx, L.h + 0.12, L.z0]}><boxGeometry args={[w + 0.4, 0.24, 0.4]} /></mesh>
      {Array.from({ length: 5 }, (_, i) => <mesh key={`p${i}`} material={M.white} position={[L.x0 + (i / 4) * w, L.h / 2, L.z0]}><boxGeometry args={[0.22, L.h, 0.3]} /></mesh>)}
      {/* içeride: çinili duvar, kitap dolapları, okuma rahlesi */}
      <mesh material={M.tile} position={[cx, 2.2, L.z1 - 0.02]} rotation={[0, Math.PI, 0]}><planeGeometry args={[w - 0.4, 3.6]} /></mesh>
      {[-1, 1].map((s) => <group key={s} position={[cx + s * w * 0.27, 0, L.z1 - 0.5]}>
        <mesh material={M.wood} position={[0, 1.4, 0]}><boxGeometry args={[3, 2.8, 0.6]} /></mesh>
        {[0.7, 1.4, 2.1].map((y) => <mesh key={y} material={M.books} position={[0, y, -0.31]}><planeGeometry args={[2.7, 0.5]} /></mesh>)}
      </group>)}
      <mesh material={M.wood} position={[cx, 0.45, cz]}><boxGeometry args={[1.2, 0.9, 0.7]} /></mesh>
    </group>
  );
}

/* ---------- İmparator Kapısı: mermer söve ve lento (bronz kanatlar Furnishings'te) ---------- */
function ImperialGateFrame() {
  const m = useMemo(() => marble('white', [1, 3], 0.28), []);
  return (
    <group>
      {[-1, 1].map((s) => <mesh key={s} material={m} position={[-32, 3.6, s * 2.08]} castShadow><boxGeometry args={[2.6, 7.2, 0.5]} /></mesh>)}
      <mesh material={m} position={[-32, 7.42, 0]}><boxGeometry args={[2.7, 0.45, 4.8]} /></mesh>
    </group>
  );
}
export const bronzeDoorMaterial = () => { const t = bronzeDoorTexture(); return new THREE.MeshStandardMaterial({ map: t, color: t ? '#ffffff' : '#5a4630', metalness: 0.8, roughness: 0.45 }); };

/* ---------- hepsi ---------- */
export function InteriorDetails({ tier, detail }: { tier: Tier; detail: boolean }) {
  const low = tier === 'low', res = low ? 512 : 1024;
  return (
    <group>
      <MosaicFigures detail={detail} res={res} />
      <Urns seg={low ? 16 : 32} />
      <SultanLodge />
      <WeepingColumn />
      <Library />
      <ImperialGateFrame />
    </group>
  );
}
