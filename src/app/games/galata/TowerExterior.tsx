/**
 * Kulenin dış görünüşü. Asıl görüntü Sketchfab'daki CC-BY 4.0 modelden gelir (public/galata-kulesi/galata-kulesi.glb;
 * yazar: mikaillbayramm18, https://sketchfab.com/3d-models/f8cf2b1df2764cabb1ae0f4a744515fc). Model yüklenemezse aşağıdaki
 * prosedürel kule gösterilir (ProceduralTower; teras yüksekliği eski 51,65 m'de kalır).
 *
 * Prosedürel kule (yedek). Fotoğraflara göre aşağıdan yukarıya:
 *   taş kaide ve kemerli giriş → kaba yonu taş gövde (merdiven boyunca kayan, çerçeveli küçük pencereler)
 *   → gövde tepesinde küçük kemerli pencere sırası ve silme → krem kesme taş kat: plasterler arasında kayıtlı, camlı büyük kemerler
 *   → balkonu taşıyan konsol sırası → demir korkuluklu balkon (teras, ~51,65 m) → balkon seviyesinde kemerli camlı üst kat
 *   → saçak → dikişli kurşun külah ve yaldızlı tepe süsü.
 * Gövde yarıçapı 8,2 m (dış çap ~16,45 m) ve teras yüksekliği kaynaktan; pencere sayıları, kat yükseklikleri ve külahın oranı
 * fotoğraflardan kestirildi (ölçülmedi). Külah fotoğraf oranında dik çizildi; bu yüzden tepe süsü ucu kaynaklardaki 66,9 m'yi aşar.
 */
import { Component, Suspense, useMemo, type ReactNode } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { facadeTextures, stoneTextures } from './textures';
import { TOWER } from './dungeon';

/** Modelde balkon korkuluğunun yarıçapı ve teras arkasındaki kemerli duvarın en dış yüzü (GLB'den okundu) */
export const BALCONY_R = 8.8;
export const TERRACE_INNER_R = 7.2;
const PROC_BALCONY_R = TOWER.outerR + 1.4;
export const TOWER_MODEL_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-kulesi.glb`;

function scaledUV(geo: THREE.BufferGeometry, sx: number, sy: number) {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
  return geo;
}
export function useStoneMaterial(color = '#ffffff', sx = 1, sy = 1) {
  return useMemo(() => {
    const { map, normal } = stoneTextures();
    const m = new THREE.MeshStandardMaterial({ map, normalMap: normal, color, roughness: 0.95, normalScale: new THREE.Vector2(0.9, 0.9) });
    m.userData.uv = [sx, sy];
    return m;
  }, [color, sx, sy]);
}

/** Kat yükseklikleri (m) ve yarıçaplar. Teras ve gövde yarıçapı kaynaktan, ötekiler fotoğraflardan kestirildi. */
const Y = { plinth: 1.3, bodyTop: 44.45, band: 40.9, cream0: 45.05, cream1: 50.55, terrace: 51.65, upperTop: 55.7, cone0: 56.35, coneTip: 70.0 };
const R = { base: 8.3, bodyTop: 8.05, cream: 8.12, upper: TOWER.outerR - 0.5, eave: 8.75 };
const bodyR = (y: number) => R.base + (R.bodyTop - R.base) * ((y - Y.plinth) / (Y.bodyTop - Y.plinth));

const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!;
/** Düzlemde (+z'ye bakan) çizilmiş parçayı silindirin a açısına, r yarıçapına, y yüksekliğine yerleştirir */
const onRing = (g: THREE.BufferGeometry, a: number, r: number, y: number) => { g.rotateY(Math.PI / 2 - a); g.translate(Math.cos(a) * r, y, Math.sin(a) * r); return g; };
const box = (w: number, h: number, d: number) => { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv as THREE.BufferAttribute, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); } return g; };
/** Metre ölçekli UV'li silindir (taş dokusu her yüzde aynı ölçekte) */
const cyl = (rt: number, rb: number, h: number, seg: number, open = true) => scaledUV(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), Math.PI * (rt + rb), h);
function archShape(w: number, h: number) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath(); return s; }
function archPath(w: number, h: number) { const s = new THREE.Path(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath(); return s; }
/** Kemerli pencere çerçevesi: açıklığın çevresinde t kalınlığında, d derinliğinde taş */
function archFrame(w: number, h: number, t: number, d: number) { const s = archShape(w + 2 * t, h + t); s.holes.push(archPath(w, h)); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }); }
const archFill = (w: number, h: number) => new THREE.ShapeGeometry(archShape(w, h), 10);

function ProceduralTower({ shadows = false, segments = 64 }: { shadows?: boolean; segments?: number }) {
  const mats = useMemo(() => {
    const t = facadeTextures();
    return {
      rubble: heightTint(new THREE.MeshStandardMaterial({ map: t.rubble, normalMap: t.rubbleN, roughness: 0.95, normalScale: new THREE.Vector2(1.1, 1.1) })),
      ashlar: new THREE.MeshStandardMaterial({ map: t.ashlar, normalMap: t.ashlarN, roughness: 0.85, normalScale: new THREE.Vector2(0.7, 0.7) }),
      lead: new THREE.MeshStandardMaterial({ color: '#a3adb2', roughness: 0.5, metalness: 0.25 }),
      glass: new THREE.MeshStandardMaterial({ color: '#46535d', roughness: 0.18, metalness: 0.15 }),
      frame: new THREE.MeshStandardMaterial({ color: '#2b2723', roughness: 0.6 }),
      dark: new THREE.MeshStandardMaterial({ color: '#1d1a17', roughness: 1 }),
      iron: new THREE.MeshStandardMaterial({ color: '#1b1a19', roughness: 0.5, metalness: 0.5 }),
      gold: new THREE.MeshStandardMaterial({ color: '#e0b84c', roughness: 0.3, metalness: 0.55 }),
      wood: new THREE.MeshStandardMaterial({ color: '#3e2b1d', roughness: 0.75 }),
      marble: new THREE.MeshStandardMaterial({ color: '#efece4', roughness: 0.5 }),
    };
  }, []);
  const g = useMemo(() => {
    const P: Record<keyof typeof mats, THREE.BufferGeometry[]> = { rubble: [], ashlar: [], lead: [], glass: [], frame: [], dark: [], iron: [], gold: [], wood: [], marble: [] };
    const seg = segments;
    // --- kaide ve gövde ---
    P.ashlar.push(at(cyl(8.42, 8.5, Y.plinth, seg, false), 0, Y.plinth / 2, 0), at(cyl(R.base, 8.42, 0.22, seg), 0, Y.plinth + 0.11, 0));
    P.rubble.push(at(cyl(R.bodyTop, R.base, Y.bodyTop - Y.plinth, seg), 0, (Y.plinth + Y.bodyTop) / 2, 0));
    // giriş: kemerli kapı, taş çerçeve, üstünde kitabe levhası (yönü ve kitabe temsilî)
    const door = Math.PI / 2, rd = bodyR(1.6) + 0.02;
    P.wood.push(onRing(archFill(1.8, 3.3), door, rd, Y.plinth)); P.ashlar.push(onRing(archFrame(1.8, 3.3, 0.5, 0.3), door, rd - 0.05, Y.plinth));
    P.marble.push(onRing(box(1.5, 0.7, 0.08), door, rd + 0.04, Y.plinth + 4.35));
    // gövde pencereleri: merdiven boyunca kayan beş sıra, açık renk taş çerçeveli küçük kemerli açıklıklar
    for (let k = 0; k < 10; k++) for (const a0 of [0.3, 1.9, 3.5, 5.0]) { const a = a0 + k * 0.4, y = 5.4 + k * 3.55;
      if (Math.abs(((a - door + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.5 && y < 7) continue; const r = bodyR(y);
      P.dark.push(onRing(archFill(0.45, 1.1), a, r + 0.01, y)); P.ashlar.push(onRing(archFrame(0.45, 1.1, 0.18, 0.12), a, r - 0.02, y - 0.02)); P.ashlar.push(onRing(box(0.8, 0.1, 0.2), a, r + 0.06, y - 0.05)); }
    // gövdenin tepesindeki küçük kemerli pencere sırası
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + Math.PI / 12, r = bodyR(Y.band);
      P.glass.push(onRing(archFill(0.95, 2.2), a, r + 0.01, Y.band)); P.frame.push(onRing(box(0.06, 2.0, 0.04), a, r + 0.03, Y.band + 1.0));
      P.ashlar.push(onRing(archFrame(0.95, 2.2, 0.32, 0.18), a, r - 0.02, Y.band - 0.02), onRing(box(1.5, 0.16, 0.28), a, r + 0.08, Y.band - 0.08)); }
    // gövdeyi bölen iki soluk yatay taş bandı (fotoğraflarda gövdenin ~1/3 ve ~2/3'ünde; yükseklik tahmin)
    for (const y of [15.6, 29.8]) P.ashlar.push(at(cyl(bodyR(y) + 0.04, bodyR(y) + 0.04, 0.2, seg, false), 0, y, 0));
    // küçük kare mazgallar (fotoğraflardaki dar açıklıklar; yerleri temsilî)
    for (let k = 0; k < 14; k++) { const a = k * 2.39 + 0.7, y = 9 + ((k * 5.3) % 30); if (Math.abs(((a - door + Math.PI * 9) % (Math.PI * 2)) - Math.PI) < 0.3) continue; P.dark.push(onRing(box(0.32, 0.42, 0.05), a, bodyR(y) + 0.005, y)); }
    // silme
    P.ashlar.push(at(cyl(8.36, R.bodyTop, 0.45, seg, false), 0, Y.bodyTop + 0.22, 0), at(cyl(8.4, 8.4, 0.16, seg, false), 0, Y.bodyTop + 0.5, 0));
    // krem kesme taş kat: plasterler arasında büyük, kayıtlı camlı kemerler
    P.ashlar.push(at(cyl(R.cream, R.cream, Y.cream1 - Y.cream0, seg), 0, (Y.cream0 + Y.cream1) / 2, 0));
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, y0 = Y.cream0 + 0.55, r = R.cream;
      P.glass.push(onRing(archFill(1.5, 3.7), a, r + 0.01, y0));
      P.frame.push(onRing(box(0.07, 3.6, 0.05), a, r + 0.03, y0 + 1.8), onRing(box(1.5, 0.07, 0.05), a, r + 0.03, y0 + 2.45), onRing(box(1.5, 0.07, 0.05), a, r + 0.03, y0 + 1.1));
      P.ashlar.push(onRing(archFrame(1.5, 3.7, 0.28, 0.2), a, r - 0.02, y0), onRing(box(1.95, 0.16, 0.32), a, r + 0.1, y0 - 0.08));
      const b = a + Math.PI / 16; P.ashlar.push(onRing(box(0.5, Y.cream1 - Y.cream0, 0.2), b, r + 0.08, (Y.cream0 + Y.cream1) / 2), onRing(box(0.72, 0.26, 0.32), b, r + 0.14, Y.cream1 - 0.2)); }
    // balkonu taşıyan konsollar ve aralarındaki küçük kemerler
    const NC = 48;
    for (let i = 0; i < NC; i++) { const a = (i / NC) * Math.PI * 2;
      for (let s = 0; s < 3; s++) { const d = 0.5 + s * 0.45; P.ashlar.push(onRing(box(0.34 + s * 0.04, 0.27, d), a, R.cream + d / 2, Y.cream1 + 0.14 + s * 0.27)); }
      const b = a + Math.PI / NC, rr = Math.PI * (R.cream + 1.25) / NC - 0.2; const arc = new THREE.TorusGeometry(rr, 0.06, 5, 10, Math.PI); P.ashlar.push(onRing(arc, b, R.cream + 1.28, Y.cream1 + 0.42)); }
    P.ashlar.push(at(cyl(PROC_BALCONY_R - 0.12, R.cream + 1.25, 0.2, seg, false), 0, Y.terrace - 0.38, 0));
    // balkon döşemesi ve korkuluk
    P.ashlar.push(at(cyl(PROC_BALCONY_R, PROC_BALCONY_R - 0.1, 0.3, seg, false), 0, Y.terrace - 0.15, 0));
    { const rr = PROC_BALCONY_R - 0.12;
      for (const [y, t] of [[Y.terrace + 1.1, 0.045], [Y.terrace + 0.14, 0.03], [Y.terrace + 0.95, 0.018]] as const) { const tor = new THREE.TorusGeometry(rr, t, 5, seg * 2); tor.rotateX(Math.PI / 2); P.iron.push(at(tor, 0, y, 0)); }
      for (let i = 0; i < 200; i++) { const a = (i / 200) * Math.PI * 2, post = i % 10 === 0; P.iron.push(onRing(box(post ? 0.07 : 0.03, 1.1, post ? 0.07 : 0.03), a, rr, Y.terrace + 0.55)); } }
    // balkon seviyesindeki üst kat: kemerli camlı açıklıklar
    P.ashlar.push(at(cyl(R.upper, R.upper, Y.upperTop - Y.terrace, seg), 0, (Y.terrace + Y.upperTop) / 2, 0));
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + Math.PI / 16, r = R.upper, y0 = Y.terrace + 0.12;
      P.glass.push(onRing(archFill(1.3, 2.8), a, r + 0.01, y0)); P.frame.push(onRing(box(0.06, 2.7, 0.05), a, r + 0.03, y0 + 1.35), onRing(box(1.3, 0.06, 0.05), a, r + 0.03, y0 + 2.0));
      P.ashlar.push(onRing(archFrame(1.3, 2.8, 0.22, 0.14), a, r - 0.02, y0));
      P.ashlar.push(onRing(box(0.36, Y.upperTop - Y.terrace, 0.14), a + Math.PI / 16, r + 0.06, (Y.terrace + Y.upperTop) / 2)); }
    // saçak: silme, modilyonlar, alt yüzü
    P.ashlar.push(at(cyl(8.0, R.upper, 0.35, seg, false), 0, Y.upperTop + 0.17, 0), at(cyl(R.eave, 8.05, 0.3, seg, false), 0, Y.cone0 - 0.15, 0));
    for (let i = 0; i < 64; i++) P.ashlar.push(onRing(box(0.14, 0.2, 0.55), (i / 64) * Math.PI * 2, 8.2, Y.upperTop + 0.42));
    { const ring = new THREE.RingGeometry(R.upper, R.eave, seg); ring.rotateX(Math.PI / 2); P.ashlar.push(at(ring, 0, Y.cone0 - 0.3, 0)); }
    // kurşun külah ve levha dikişleri (48 ince fitil)
    { const h = Y.coneTip - Y.cone0, rb = R.eave - 0.05, L = Math.hypot(h, rb), tilt = Math.atan2(rb, h); P.lead.push(at(new THREE.ConeGeometry(rb, h, seg * 2, 1, true), 0, Y.cone0 + h / 2, 0));
      for (let i = 0; i < 48; i++) { const rib = new THREE.BoxGeometry(0.06, L, 0.06); rib.rotateX(-tilt); P.lead.push(onRing(rib, (i / 48) * Math.PI * 2, rb / 2 + 0.03, Y.cone0 + h / 2)); } }
    // yaldızlı tepe süsü
    P.gold.push(at(new THREE.CylinderGeometry(0.22, 0.42, 0.6, 16), 0, Y.coneTip + 0.2, 0), at(new THREE.SphereGeometry(0.5, 20, 14), 0, Y.coneTip + 0.95, 0),
      at(new THREE.CylinderGeometry(0.06, 0.1, 1.7, 10), 0, Y.coneTip + 2.2, 0), at(new THREE.SphereGeometry(0.22, 16, 10), 0, Y.coneTip + 2.95, 0), at(new THREE.ConeGeometry(0.08, 0.8, 10), 0, Y.coneTip + 3.5, 0));
    const out = {} as Record<keyof typeof mats, THREE.BufferGeometry>; for (const k of Object.keys(P) as (keyof typeof mats)[]) out[k] = merge(P[k]); return out;
  }, [segments]);
  return (
    <group>
      {(Object.keys(g) as (keyof typeof mats)[]).map((k) => <mesh key={k} geometry={g[k]} material={mats[k]} castShadow={shadows && k !== 'glass'} receiveShadow={shadows} />)}
    </group>
  );
}
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };
/**
 * Gövde rengi yüksekliğe göre: fotoğraflarda alt 5–8 m daha koyu ve gri, yukarısı sıcak bej (ton oranları tahmin).
 * Doku aynı kalır; yalnızca nesne yüksekliğine göre renk çarpanı uygulanır (ek doku/çizim çağrısı yok).
 */
function heightTint(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTY = transformed.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTY;').replace('#include <map_fragment>',
      '#include <map_fragment>\ndiffuseColor.rgb *= mix(vec3(0.80, 0.80, 0.81), vec3(1.08, 1.0, 0.88), smoothstep(3.0, 14.0, vTY)) * mix(1.0, 1.05, smoothstep(30.0, 42.0, vTY));');
  };
  m.customProgramCacheKey = () => 'galata-rubble-tint';
  return m;
}

export { scaledUV };

function GltfTower({ shadows }: { shadows: boolean }) {
  const { scene } = useGLTF(TOWER_MODEL_URL, false);
  useMemo(() => scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = shadows; o.receiveShadow = shadows; } }), [scene, shadows]);
  return <primitive object={scene} />;
}

class ModelFallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** GLB kule; yüklenirken boş, yüklenemezse prosedürel kule */
export function TowerExterior({ shadows = false, segments = 64 }: { shadows?: boolean; segments?: number }) {
  return (
    <ModelFallback fallback={<ProceduralTower shadows={shadows} segments={segments} />}>
      <Suspense fallback={null}><GltfTower shadows={shadows} /></Suspense>
    </ModelFallback>
  );
}

useGLTF.preload(TOWER_MODEL_URL, false);
