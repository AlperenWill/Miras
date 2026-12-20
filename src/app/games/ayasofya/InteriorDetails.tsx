/**
 * Ayasofya — iç mimari ayrıntılar (v17). Tümü prosedürel (dosya yok); dokular ornament.ts'de canvas ile çizilir.
 * Mermer kaplamalar (kitap açılımlı levhalar), apsis mozaiği (Theotokos), pandantiflerde serafim, kubbe madalyonu ve kaburgalar,
 * Bergama küpleri, hünkâr mahfili, terleyen sütun, I. Mahmud kütüphanesi, İmparator Kapısı çerçevesi, cam kandilli avizeler.
 * Çizim çağrıları: kaplama 4, avize 3 (halka+zincir birleşik, cam, alev), diğer nesneler birkaç küçük mesh.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { AISLE_Z, APSE, ARCH_Y, CHANDELIERS, DOME_MEDALLION_R, DOME_RISE, GALLERY_Y, LIBRARY, LODGE, NUR_35, PEND_R, PIERS, R, RING_Y, SERAPH, URNS, WEEPING, type V3 } from './hagia';
import { goldMosaic, marble } from './materials';
import { bronzeDoorTexture, domeRibTexture, latticeTexture, medallionTexture, mosaicTextures, revetmentTexture, type MosaicArt } from './ornament';
import type { Tier } from './HagiaScene';

const UP = new THREE.Vector3(0, 1, 0);
/** Düzlem parçası: w×h, UV levha sayısına göre ölçekli, y ekseni etrafında döndürülüp konumlanır */
function quad(w: number, h: number, pos: V3, rotY: number, panelW: number, panelH = h) {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / panelW), uv.getY(i) * (h / panelH));
  return g.rotateY(rotY).translate(...pos);
}
/** Silindir yayı (eğri duvarlar): merkez (cx, cz), yarıçap r, θ aralığı, y aralığı */
function arc(cx: number, cz: number, r: number, t0: number, t1: number, y0: number, y1: number, panelW: number) {
  const len = r * (t1 - t0), g = new THREE.CylinderGeometry(r, r, y1 - y0, Math.max(6, Math.round(len / 1.2)), 1, true, t0, t1 - t0), uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len / panelW));
  return g.translate(cx, (y0 + y1) / 2, cz);
}
/** İki nokta arasında ince çubuk (zincir, askı) */
function rod(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 4, 1, true);
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new THREE.Vector3(1, 1, 1)));
  return g;
}
const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list.map((x) => (x.index ? x.toNonIndexed() : x))); list.forEach((x) => x.dispose()); return g; };

/* ---------- mermer kaplamalar ---------- */
function Revetments() {
  const parts = useMemo(() => {
    const dado: THREE.BufferGeometry[] = [], big: THREE.BufferGeometry[] = [], strip: THREE.BufferGeometry[] = [], pier: THREE.BufferGeometry[] = [];
    const DADO: [number, number] = [0.2, 2.3], BIG: [number, number] = [2.55, 11.55];
    for (const s of [-1, 1]) {
      const z = s * (AISLE_Z - 0.06), rot = s > 0 ? Math.PI : 0, step = 60 / 14;
      dado.push(quad(60, DADO[1] - DADO[0], [0, (DADO[0] + DADO[1]) / 2, z], rot, step / 2));
      big.push(quad(60, 5.3, [0, 6.3 + 2.65, z], rot, step));                                   // pencerelerin üstü
      for (let k = 0; k <= 14; k++) strip.push(quad(2.4, 3.7, [-30 + k * step, 2.45 + 1.85, z], rot, 2.4));   // pencere araları
      dado.push(quad(60, 1.5, [0, GALLERY_Y + 0.8, z], rot, step / 2));                         // galeri duvarı eteği
    }
    // dört büyük ayak: dört yüz, etek + büyük levha
    for (const p of PIERS) {
      const sx = Math.sign(p[0]), sz = Math.sign(p[2]);
      const faces: [V3, number, number][] = [
        [[p[0], 0, p[2] - sz * 3.04], sz > 0 ? Math.PI : 0, 7], [[p[0], 0, p[2] + sz * 3.04], sz > 0 ? 0 : Math.PI, 7],
        [[p[0] - sx * 3.54, 0, p[2]], -sx * Math.PI / 2, 6], [[p[0] + sx * 3.54, 0, p[2]], sx * Math.PI / 2, 6],
      ];
      for (const [c, rot, w] of faces) { dado.push(quad(w, DADO[1] - DADO[0], [c[0], (DADO[0] + DADO[1]) / 2, c[2]], rot, w / 3)); pier.push(quad(w, BIG[1] - BIG[0], [c[0], (BIG[0] + BIG[1]) / 2, c[2]], rot, w / 2)); }
    }
    // doğu ve batı eksedra duvarları (kapı ve apsis açıklıkları boş), apsis
    const g = APSE.half, dg = 0.13, rr = R - 0.06;
    for (const [t0, t1] of [[0, Math.PI / 2 - g], [Math.PI / 2 + g, Math.PI]]) { dado.push(arc(R, 0, rr, t0, t1, ...DADO, 2.2)); big.push(arc(R, 0, rr, t0, t1, ...BIG, 4.3)); }
    for (const [t0, t1] of [[Math.PI, 1.5 * Math.PI - dg], [1.5 * Math.PI + dg, 2 * Math.PI]]) { dado.push(arc(-R, 0, rr, t0, t1, ...DADO, 2.2)); big.push(arc(-R, 0, rr, t0, t1, ...BIG, 4.3)); }
    dado.push(arc(APSE.cx, 0, APSE.r - 0.06, 0, Math.PI, ...DADO, 2.2)); big.push(arc(APSE.cx, 0, APSE.r - 0.06, 0, Math.PI, 2.55, 9.5, 4.3));
    const mk = (geos: THREE.BufferGeometry[], kind: Parameters<typeof revetmentTexture>[0], w: number, h: number) => {
      const map = revetmentTexture(kind, w, h);
      return { geo: merged(geos), mat: new THREE.MeshStandardMaterial({ map, color: map ? '#ffffff' : '#d8d4cc', roughness: 0.24, metalness: 0, envMapIntensity: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }) };
    };
    return [mk(dado, 'prokonnesos', 512, 512), mk(big, 'gri', 512, 640), mk(strip, 'krem', 256, 384), mk(pier, 'prokonnesos', 384, 896)];
  }, []);
  const molding = useMemo(() => marble('white', [20, 1], 0.3), []);
  return (
    <group>
      {parts.map((p, i) => <mesh key={i} geometry={p.geo} material={p.mat} receiveShadow />)}
      {/* yan nef duvarlarında silmeler */}
      {[-1, 1].map((s) => [2.42, 6.2, 11.65].map((y) => <mesh key={`${s}${y}`} material={molding} position={[0, y, s * (AISLE_Z - 0.1)]}><boxGeometry args={[60, 0.14, 0.12]} /></mesh>))}
    </group>
  );
}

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
/** Apsis yarım kubbesinde Meryem ve Çocuk İsa; pandantiflerin üst kısmında altı kanatlı serafim */
function MosaicFigures({ detail, res }: { detail: boolean; res: number }) {
  const seraphs = useMemo(() => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => {
    const phi = Math.atan2(sz, -sx), half = 0.19, t = Math.asin(SERAPH.d / PEND_R);
    const open = sx === SERAPH.open[0] && sz === SERAPH.open[1];
    return { key: `${sx}${sz}`, phi: [phi - half, phi + half] as [number, number], theta: [t - 0.12, t + 0.1] as [number, number], art: (open ? 'seraphOpen' : 'seraphCovered') as MosaicArt };
  }), []);
  return (
    <group>
      <ArtPatch art="theotokos" center={[APSE.cx, APSE.springY, 0]} radius={APSE.r - 0.06} phi={[Math.PI - 0.65, Math.PI + 0.65]} theta={[0.5, 1.52]} detail={detail} res={res} />
      {seraphs.map((s) => <ArtPatch key={s.key} art={s.art} center={[0, ARCH_Y, 0]} radius={PEND_R - 0.1} phi={s.phi} theta={s.theta} detail={detail} res={Math.min(res, 768)} />)}
    </group>
  );
}

/* ---------- kubbe: Nur ayeti madalyonu + okra kaburgalar ---------- */
const domeY = (rho: number) => RING_Y + DOME_RISE * Math.sqrt(Math.max(0, 1 - (rho / R) ** 2));
function DomeDecor({ res }: { res: number }) {
  const medal = useMemo(() => {
    const g = new THREE.RingGeometry(0.01, DOME_MEDALLION_R, 72, 10).rotateX(Math.PI / 2), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, domeY(Math.hypot(p.getX(i), p.getZ(i))) - 0.16);
    g.computeVertexNormals();
    const map = medallionTexture(NUR_35, res);
    return { g, m: new THREE.MeshStandardMaterial({ map, color: map ? '#ffffff' : '#16301f', emissiveMap: map, emissive: map ? '#ffffff' : '#000000', emissiveIntensity: 0.18, roughness: 0.55, metalness: 0.25 }) };
  }, [res]);
  const ribs = useMemo(() => {
    const t0 = Math.asin(DOME_MEDALLION_R / R) - 0.01, t1 = 1.3, k = (R - 0.12) / R;
    const g = new THREE.SphereGeometry(R, 80, 18, 0, Math.PI * 2, t0, t1 - t0).scale(k, (DOME_RISE - 0.12) / R, k).translate(0, RING_Y, 0);
    const map = domeRibTexture();
    return { g, m: new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, transparent: false, side: THREE.BackSide, roughness: 0.75, metalness: 0, visible: !!map }) };
  }, []);
  return <group><mesh geometry={medal.g} material={medal.m} /><mesh geometry={ribs.g} material={ribs.m} /></group>;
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

/* ---------- avizeler: alçakta asılı halkalar, cam kandiller ---------- */
function Chandeliers({ low }: { low: boolean }) {
  const { frame, cups, flames } = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [], lamps: THREE.Vector3[] = [];
    for (const c of CHANDELIERS) {
      const [x, y, z] = c.pos, hubY = y + (c.rings.length > 1 ? 3.4 : 2.4), hub = new THREE.Vector3(x, hubY, z);
      geos.push(rod(hub, new THREE.Vector3(x, c.top, z), 0.025));                                         // ana zincir
      geos.push(new THREE.TorusGeometry(0.35, 0.04, 6, 16).rotateX(Math.PI / 2).translate(x, hubY, z));   // tepe halkası
      c.rings.forEach(([rad, dy, n0], k) => {
        const n = low ? Math.ceil(n0 / 2) : n0, ry = y + dy;
        geos.push(new THREE.TorusGeometry(rad, rad > 4 ? 0.06 : 0.045, 6, Math.max(32, n * 2)).rotateX(Math.PI / 2).translate(x, ry, z));
        const hang = rad > 4 ? 8 : 6;
        for (let j = 0; j < hang; j++) { const a = (j / hang) * Math.PI * 2 + k * 0.4; geos.push(rod(new THREE.Vector3(x + Math.cos(a) * rad, ry, z + Math.sin(a) * rad), hub, 0.012)); }
        for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + k * 0.2; lamps.push(new THREE.Vector3(x + Math.cos(a) * rad, ry + 0.06, z + Math.sin(a) * rad)); }
      });
    }
    const frame = new THREE.Mesh(merged(geos), new THREE.MeshStandardMaterial({ color: '#5e4a2c', metalness: 0.85, roughness: 0.42 }));
    const cups = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.085, 0.045, 0.2, 10).translate(0, 0.1, 0),
      new THREE.MeshStandardMaterial({ color: '#d8ece2', transparent: true, opacity: 0.5, roughness: 0.08, metalness: 0, emissive: '#ffcf86', emissiveIntensity: 0.55, depthWrite: false }), lamps.length);
    const flames = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 1.55, 0.75), toneMapped: false }), lamps.length);
    const m = new THREE.Matrix4();
    lamps.forEach((p, i) => { cups.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)); flames.setMatrixAt(i, m.makeTranslation(p.x, p.y + 0.09, p.z)); });
    cups.frustumCulled = flames.frustumCulled = false;   // tek nesne bütün nefe yayılır; sınır kutusu hesaplanmadığı için
    return { frame, cups, flames };
  }, [low]);
  return <group><primitive object={frame} />{!low && <primitive object={cups} />}<primitive object={flames} /></group>;
}

/* ---------- hepsi ---------- */
export function InteriorDetails({ tier, detail }: { tier: Tier; detail: boolean }) {
  const low = tier === 'low', res = low ? 512 : 1024;
  return (
    <group>
      <Revetments />
      <MosaicFigures detail={detail} res={res} />
      <DomeDecor res={res} />
      <Urns seg={low ? 16 : 32} />
      <SultanLodge />
      <WeepingColumn />
      <Library />
      <ImperialGateFrame />
      <Chandeliers low={low} />
    </group>
  );
}
