/**
 * 8. kat — seyir terası salonu. Terasla aynı sahnede, kule modelinin tepesindeki boşluğun içinde durur (ölçüler: hall.ts):
 * beş kemerin kanatları içeri açıktır, ötekiler camlıdır; hepsinden gerçek şehir görünür.
 * Sahneye ışık eklenmez (bütün şehrin gölgelendiricisini ağırlaştırırdı): iç malzemeler güneşi almaz, lamba sıcaklığını ve
 * kemerlerden giren gün ışığını kendi gölgelendiricisinde taklit eder.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { Elevator, parquet, type Mats } from './FloorScene';
import { ARCHES, ARCH_END, ARCH_MOUTH, CLOSED, HALL_H, HALL_R, HALL_Y, isDoor } from './hall';
import { archRing, embrasure, merge, meterUV, radialFrame } from './interiorTextures';
import { engravingTexture } from './exhibitTextures';
import { TOWER_MODEL_URL } from './TowerExterior';

const TAU = Math.PI * 2, f1 = (n: number) => n.toFixed(4);
const VERT = (s: string) => s.replace('#include <common>', '#include <common>\nvarying vec3 vHall;').replace('#include <project_vertex>', '#include <project_vertex>\nvHall = (modelMatrix * vec4(transformed, 1.0)).xyz;');
/** 16 kemerin açıklığını keser (asansörün arkasındakiler hariç) */
const cutGlsl = (hw: number, spring: number, when: string) => `
  { float th = atan(vHall.z, abs(vHall.x) < 1e-3 ? 1e-3 : vHall.x), rr = length(vHall.xz), yy = vHall.y - ${f1(HALL_Y)};
    if (${when} && (th < ${f1(CLOSED[0])} || th > ${f1(CLOSED[1])})) {
      float d = (mod(th, PI / 8.0) - PI / 16.0) * rr;
      if (abs(d) < ${f1(hw)} && yy > 0.0 && (yy < ${f1(spring)} || length(vec2(d, yy - ${f1(spring)})) < ${f1(hw)})) discard; } }`;

/** İç mekân malzemesi: güneş yok; lamba (warm) + kemerlerin önünde yelpaze gibi yayılan gün ışığı (day) */
function inside<M extends THREE.MeshStandardMaterial>(m: M, warm: number, day = 0, cut = false): M {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = VERT(sh.vertexShader);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHall;')
      .replace('void main() {', `void main() {${cut ? cutGlsl(ARCH_MOUTH.w / 2, ARCH_MOUTH.spring, 'true') : ''}`)
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('NUM_DIR_LIGHTS > 0', '0 > 0'))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float r = length(vHall.xz), c = vHall.x / max(r, 1e-3); for (int k = 0; k < 4; k++) c = 2.0 * c * c - 1.0;   // cos(16θ); atan x = 0'da çizgi bırakabiliyor
          float fan = 0.5 - 0.5 * c;
          totalEmissiveRadiance += diffuseColor.rgb * (vec3(1.0, 0.86, 0.68) * ${f1(warm)} + vec3(0.92, 0.97, 1.0) * ${f1(day)} * smoothstep(2.6, 6.9, r) * mix(0.35, 1.0, fan)); }`);
  };
  m.customProgramCacheKey = () => `hall:${warm}:${day}:${cut}`;
  return m;
}

/** Kule modelinde kemerlerin arkasını kapatan yüzeyi ve camı keser. Yalnızca salon varken açık (meydandan kule değişmez). */
const uOpen = { value: 0 };
function useOpenArches() {
  const { scene } = useGLTF(TOWER_MODEL_URL, false);
  useMemo(() => {
    if (scene.userData.archesCut) return; scene.userData.archesCut = true;
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (!m || (m.name !== 'frame' && m.name !== 'glass') || m.userData.archCut) return;
      m.userData.archCut = true;
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uOpen = uOpen; sh.vertexShader = VERT(sh.vertexShader);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHall;\nuniform float uOpen;')
          .replace('void main() {', `void main() {${cutGlsl(ARCH_END.w / 2, ARCH_END.spring, 'uOpen > 0.5 && rr < 7.1')}
            ${cutGlsl(0.64, ARCH_MOUTH.spring, 'uOpen > 0.5 && rr < 6.835')}`);
      };
      m.customProgramCacheKey = () => 'tower-arch-cut'; m.needsUpdate = true;
    });
  }, [scene]);
  useEffect(() => { uOpen.value = 1; return () => { uOpen.value = 0; }; }, []);
}

/** Kemerli kapı kanadının yarısı: menteşe x = 0'da, kanat +x yönünde uzar ve kemerle birlikte yükselir. */
const LEAF_W = ARCH_END.w / 2 - 0.015, LEAF_T = 0.045;
function leafPath<P extends THREE.Path>(p: P, inset: number, y0: number): P {
  const R = LEAF_W, x0 = inset, x1 = R - inset, rad = R - inset, sp = ARCH_END.spring;
  const top = (x: number) => sp + Math.sqrt(Math.max(0, rad * rad - (R - x) * (R - x)));
  p.moveTo(x0, y0); p.lineTo(x1, y0); p.lineTo(x1, top(x1));
  for (let k = 1; k <= 10; k++) { const x = x1 + (x0 - x1) * (k / 10); p.lineTo(x, top(x)); }
  p.closePath(); return p;
}
function leaves() {
  const s = leafPath(new THREE.Shape(), 0, 0.01); s.holes.push(leafPath(new THREE.Path(), 0.065, 0.42));
  const wood0 = merge([new THREE.ExtrudeGeometry(s, { depth: LEAF_T, bevelEnabled: false }).translate(0, 0, -LEAF_T / 2),
    new THREE.BoxGeometry(LEAF_W - 0.1, 0.03, 0.03).translate(LEAF_W / 2, 1.25, 0), new THREE.BoxGeometry(LEAF_W - 0.1, 0.03, 0.03).translate(LEAF_W / 2, 1.81, 0),
    new THREE.BoxGeometry(LEAF_W - 0.17, 0.26, LEAF_T + 0.02).translate(LEAF_W / 2, 0.22, 0)]);
  const glass0 = new THREE.ShapeGeometry(leafPath(new THREE.Shape(), 0.06, 0.4));
  const handle0 = merge([new THREE.CylinderGeometry(0.011, 0.011, 0.16, 8).translate(LEAF_W - 0.035, 1.02, 0.05), new THREE.CylinderGeometry(0.011, 0.011, 0.16, 8).translate(LEAF_W - 0.035, 1.02, -0.05)]);
  const out = { wood: [] as THREE.BufferGeometry[], glass: [] as THREE.BufferGeometry[], brass: [] as THREE.BufferGeometry[] };
  for (const a of ARCHES) for (const side of [-1, 1]) {
    // çerçeve: x teğet, z dışarı. Kanat menteşesi teğette ±w/2; içeri (−z) açılır
    const open = isDoor(a) ? 1.36 : 0;
    const put = (g: THREE.BufferGeometry) => { const c = g.clone(); if (side > 0) c.rotateY(Math.PI); return c.rotateY(side < 0 ? open : -open).translate((side * ARCH_END.w) / 2, 0, 0).rotateY(Math.PI / 2 - a).translate(Math.cos(a) * 6.92, HALL_Y, Math.sin(a) * 6.92); };
    out.wood.push(put(wood0)); out.glass.push(put(glass0)); out.brass.push(put(handle0));
  }
  return { wood: merge(out.wood), glass: merge(out.glass), brass: merge(out.brass) };
}

/** Zemindeki pusula gülü: 16 ışınlı, ibreleri gerçek yönlerde (kuzey −z) */
function compassTexture() {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!; g.translate(N / 2, N / 2);
  const disc = (r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); };
  disc(510, '#5a3d27'); disc(492, '#d9c19a'); disc(400, '#5a3d27'); disc(390, '#e6d3b0');
  for (const [n, off, R, col] of [[8, Math.PI / 8, 250, '#a98658'], [4, Math.PI / 4, 320, '#7a5534'], [4, 0, 385, '#4a2f1d']] as [number, number, number, string][])
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) { g.save(); g.rotate(off + (k / n) * TAU); g.fillStyle = s < 0 ? col : '#c9a874'; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * R * 0.14, -R * 0.24); g.lineTo(0, -R); g.fill(); g.restore(); }
  disc(34, '#b8924a'); g.fillStyle = '#3a2416'; g.font = '700 64px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['K', 'D', 'G', 'B'].forEach((t, k) => { g.save(); g.rotate((k * Math.PI) / 2); g.fillText(t, 0, -446); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export default function TerraceHall() {
  useOpenArches();
  const { G, M, E } = useMemo(() => {
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
    const floorMap = parquet(), planks = floorMap.clone(); planks.repeat.set(0.5, 0.5); planks.needsUpdate = true;
    const M = {
      wall: inside(std({ color: '#eee8dd', roughness: 0.95, side: THREE.BackSide }), 0.2, 0.1, true),
      jamb: inside(std({ color: '#f1ece2', roughness: 0.95, side: THREE.DoubleSide }), 0.12, 0.45),
      trim: inside(std({ color: '#cbb99a', roughness: 0.85 }), 0.2, 0.12),
      floor: inside(std({ map: floorMap, color: '#d8c2a4', roughness: 0.42 }), 0.12, 0.42),
      sill: inside(std({ color: '#cfc4b0', roughness: 0.8, side: THREE.DoubleSide }), 0.1, 0.45),
      ceil: inside(std({ map: planks, color: '#b7a88f', roughness: 0.8 }), 0.2, 0.12),
      beam: inside(std({ color: '#5b3d27', roughness: 0.7 }), 0.22, 0.1),
      compass: inside(std({ map: compassTexture(), roughness: 0.4 }), 0.2, 0.2),
      wood: inside(std({ color: '#4b3020', roughness: 0.55 }), 0.15, 0.25),
      brass: inside(std({ color: '#c9a24a', roughness: 0.35, metalness: 0.5 }), 0.35, 0.15),
      steel: inside(std({ color: '#232427', roughness: 0.45, metalness: 0.4 }), 0.15, 0.1),
      glass: new THREE.MeshBasicMaterial({ color: '#cfe2ea', transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide }),
      lamp: new THREE.MeshBasicMaterial({ color: '#ffe9c4', toneMapped: false }),
    };
    // Asansör, öteki katlarla aynı parça; malzemeleri salonun ışığına göre
    const E = { front: M.jamb, steel: M.steel, led: M.lamp, gold: inside(std({ color: '#c9a24a', roughness: 0.28, metalness: 0.5 }), 0.4), gravure: inside(std({ map: engravingTexture(11, 'panorama', 1024, 1056), roughness: 0.9 }), 0.3) } as unknown as Mats;
    const J: THREE.BufferGeometry[] = [], S: THREE.BufferGeometry[] = [], R: THREE.BufferGeometry[] = [];
    for (const a of ARCHES) {
      const e = embrasure(radialFrame(a, HALL_R, HALL_Y), ARCH_MOUTH, ARCH_END, 0.5, -0.02, 14);
      J.push(e.jambs, e.arch); S.push(e.sill); e.cap.dispose();
      const h = ARCH_MOUTH.spring, w = ARCH_MOUTH.w / 2;
      R.push(...[archRing(ARCH_MOUTH, 0.13, 0.06), ...[-1, 1].map((s) => new THREE.BoxGeometry(0.13, h, 0.06).translate(s * (w + 0.065), h / 2, 0.03))]
        .map((g) => g.rotateY(-a - Math.PI / 2).translate(Math.cos(a) * (HALL_R - 0.03), HALL_Y, Math.sin(a) * (HALL_R - 0.03))));
    }
    R.push(new THREE.TorusGeometry(HALL_R - 0.02, 0.07, 6, 96).rotateX(Math.PI / 2).translate(0, HALL_Y + 2.85, 0));
    // tavan kirişleri: kemer aralarına oturan 16 kiriş, ortada göbek
    const B: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.75, 0.75, 0.2, 32).translate(0, HALL_Y + HALL_H - 0.1, 0)];
    for (let k = 0; k < 16; k++) B.push(new THREE.BoxGeometry(HALL_R - 0.6, 0.2, 0.15).translate((HALL_R + 0.6) / 2, HALL_Y + HALL_H - 0.1, 0).rotateY(-(k * Math.PI) / 8));
    // süpürgelik yalnızca kemer aralarında
    for (let k = 0; k < 16; k++) B.push(new THREE.CylinderGeometry(HALL_R - 0.015, HALL_R - 0.015, 0.12, 8, 1, true, Math.PI / 2 - (k * Math.PI) / 8 - 0.078, 0.156).translate(0, HALL_Y + 0.06, 0));
    // halka avize: göbekten üç askı
    const L = new THREE.TorusGeometry(1.5, 0.028, 8, 96).rotateX(Math.PI / 2).translate(0, HALL_Y + 2.78, 0), T: THREE.BufferGeometry[] = [new THREE.TorusGeometry(1.5, 0.045, 8, 96).rotateX(Math.PI / 2).translate(0, HALL_Y + 2.83, 0)];
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; T.push(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 5).translate(Math.cos(a) * 1.5, HALL_Y + 3.13, Math.sin(a) * 1.5)); }
    const lv = leaves();
    const G = {
      wall: meterUV(new THREE.CylinderGeometry(HALL_R, HALL_R, HALL_H, 96, 1, true), TAU * HALL_R, HALL_H).translate(0, HALL_Y + HALL_H / 2, 0),
      floor: meterUV(new THREE.CircleGeometry(HALL_R, 96), HALL_R * 2, HALL_R * 2).rotateX(-Math.PI / 2).translate(0, HALL_Y, 0),
      compass: new THREE.CircleGeometry(1.45, 64).rotateX(-Math.PI / 2).translate(0, HALL_Y + 0.006, 0),
      ceil: meterUV(new THREE.CircleGeometry(HALL_R, 96), HALL_R * 2, HALL_R * 2).rotateX(Math.PI / 2).translate(0, HALL_Y + HALL_H, 0),
      jamb: merge(J), sill: merge(S), trim: merge(R), beam: merge(B), lamp: L, steel: merge(T), wood: lv.wood, glass: lv.glass, brass: lv.brass,
    };
    return { G, M, E };
  }, []);
  useEffect(() => () => {
    Object.values(G).forEach((g) => g.dispose()); M.ceil.map?.dispose(); M.compass.map?.dispose();
    Object.values(M).forEach((m) => m.dispose()); E.gold.dispose(); (E.gravure as THREE.MeshStandardMaterial).map?.dispose(); E.gravure.dispose();
  }, [G, M, E]);
  return (
    <group>
      {(Object.keys(G) as (keyof typeof G)[]).map((k) => <mesh key={k} geometry={G[k]} material={M[k]} />)}
      <group position={[0, HALL_Y, 0]}><Elevator M={E} r={HALL_R} h={HALL_H - 0.02} /></group>
    </group>
  );
}
