/**
 * Galata Kulesi — 1. bölüm: Zindan (Ceneviz armaları).
 *
 * Neden: Karanlık ve tek bir el feneri, oyuncuyu yavaş bakmaya ve mekânı "okumaya" zorlar. Armalar duvara
 * neredeyse görünmez biçimde işlenmiştir; yalnızca fenerin konisi içinde ortaya çıkar (özel fener shader'ı).
 * Kamera: birinci şahıs, serbest bakış (Player.tsx). Fener oyuncunun elindedir ve baktığı yönü, hafif bir
 * gecikmeyle izler. Gölgeler kapalı: tek spot ışığı ve çok düşük ortam ışığı.
 *
 * Mimari (kullanıcının iç mekân fotoğrafına göre, kulenin alt katlarının malzemesi): kalın moloz taş duvar
 * (iri koyu taş, kalın açık kireç harcı), kırmızı tuğla beşik tonoz, tonozu taşıyan tuğla kuşak kemerler ve
 * taş ayaklar, duvarda tuğla kemerli derin nişler. Zindanın biçimi ve ölçüleri kurgusaldır (dungeon.ts).
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CRESTS, DUNGEON, BEAM_HALF_ANGLE, DOOR, aimedCrest, type V3 } from './dungeon';
import { crestTexture } from './textures';
import { type Frame, type Opening, archHole, brickMaterial, embrasure, merge, meterBox, rubbleMaterial, slabMaterial } from './interiorTextures';

const W = DUNGEON.wid / 2, L = DUNGEON.len / 2;
const SPRING = 3.1, VAULT_RISE = 2.0;              // tonoz: duvar üstünden başlayan basık (eliptik) beşik
const RIBS = [-3.5, 0, 3.5];                       // kuşak kemerlerin z konumları (armalardan uzak)
const NICHE_Z = { left: [-1.75, -5.2], right: [1.75, 5.2] };
const NICHE: Opening = { w: 1.1, sill: 0.45, spring: 1.75 };
const DOOR_O: Opening = { w: 1.2, sill: 0, spring: 1.7 };
const ENTRY_O: Opening = { w: 1.4, sill: 0, spring: 1.9 };
const vaultY = (x: number, inset = 0) => SPRING + (VAULT_RISE - inset) * Math.sqrt(Math.max(0, 1 - (x / (W - inset)) ** 2));

/** Fener shader'ı: arma boyası yalnızca koninin içinde görünür; dışında saydamdır, alttaki taş duvar görünür */
function useRevealMaterial(id: string, beam: { pos: THREE.Vector3; dir: THREE.Vector3 }) {
  return useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ map: crestTexture(id), roughness: 0.85, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const uniforms = {
      uBeamPos: { value: beam.pos }, uBeamDir: { value: beam.dir },
      uCosIn: { value: Math.cos(BEAM_HALF_ANGLE * 0.8) }, uCosOut: { value: Math.cos(BEAM_HALF_ANGLE * 1.9) },
      uBg: { value: new THREE.Color('#6f6556') },   // arma dokusunun zemin rengi (maske için)
    };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nuniform vec3 uBeamPos;\nuniform vec3 uBeamDir;\nuniform float uCosIn;\nuniform float uCosOut;\nuniform vec3 uBg;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float reveal = smoothstep(uCosOut, uCosIn, dot(normalize(vWPos - uBeamPos), uBeamDir));
          float paint = smoothstep(0.03, 0.09, distance(diffuseColor.rgb, uBg));
          diffuseColor.a = paint * (0.06 + 0.94 * reveal);`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * reveal * 0.18;');
    };
    return mat;
  }, [id, beam]);
}

function Crest({ id, pos, normal, found, beam }: { id: string; pos: V3; normal: V3; found: boolean; beam: { pos: THREE.Vector3; dir: THREE.Vector3 } }) {
  const mat = useRevealMaterial(id, beam);
  const ring = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => { if (ring.current) ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.04); });
  const rotY = normal[0] > 0 ? Math.PI / 2 : normal[0] < 0 ? -Math.PI / 2 : 0;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh material={mat} renderOrder={2}><planeGeometry args={[0.95, 0.95]} /></mesh>
      {found && <mesh ref={ring} position={[0, 0, 0.01]}><ringGeometry args={[0.62, 0.68, 40]} /><meshBasicMaterial color="#f2c46b" toneMapped={false} /></mesh>}
    </group>
  );
}

/** Düz duvar + üstte tonoz alnı (uç duvarlar) ya da yalnız dikdörtgen (yan duvarlar); UV metre */
function wallShape(w: number, h: number, holes: THREE.Path[], lunette: boolean) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h);
  if (lunette) for (let k = 1; k <= 24; k++) { const x = w / 2 - (k / 24) * w; s.lineTo(x, vaultY(x) + 0.02); }
  else s.lineTo(-w / 2, h);
  s.closePath(); s.holes.push(...holes); return new THREE.ShapeGeometry(s, 12);
}
/** Düz beşik tonoz parçası (x: -w..w, z0..z1), iç yüzeyden `inset` kadar içeride; UV: u = kesit boyunca m, v = z */
function barrel(z0: number, z1: number, inset = 0, seg = 28) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], wi = W - inset;
  let u = 0, px = -wi, py = vaultY(-wi, inset);
  for (let j = 0; j <= seg; j++) {
    const x = -wi + (2 * wi * j) / seg, y = vaultY(x, inset);
    if (j) u += Math.hypot(x - px, y - py); px = x; py = y;
    pos.push(x, y, z0, x, y, z1); uv.push(u, z0, u, z1);
    if (j) { const k = j * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Kuşak kemerin alt yüzü (tonozdan sarkan tuğla kemer) + iki yan yüzü */
function rib(z: number, depth = 0.28, half = 0.24) {
  const parts = [barrel(z - half, z + half, depth)];
  for (const zz of [z - half, z + half]) {
    const s = new THREE.Shape(); const n = 24;
    for (let k = 0; k <= n; k++) { const x = -W + (2 * W * k) / n; k ? s.lineTo(x, vaultY(x)) : s.moveTo(x, vaultY(x)); }
    for (let k = n; k >= 0; k--) { const x = -(W - depth) + (2 * (W - depth) * k) / n; s.lineTo(x, vaultY(x, depth)); }
    s.closePath(); parts.push(new THREE.ShapeGeometry(s, 4).translate(0, 0, zz));
  }
  return merge(parts);
}

export default function DungeonScene({ found, open, onAim }: {
  found: string[]; open: boolean;
  /** fenerin aydınlattığı arma (yoksa null); bulma oyuncunun E'sine bağlı */
  onAim: (id: string | null) => void;
}) {
  const { camera, scene } = useThree();
  const beam = useMemo(() => ({ pos: new THREE.Vector3(), dir: new THREE.Vector3(0, 0, -1) }), []);
  const spot = useRef<THREE.SpotLight>(null!);
  const aimed = useRef<string | null>(null);
  const foundRef = useRef(found); foundRef.current = found;

  const built = useMemo(() => {
    const rubble = rubbleMaterial('#cfc8bc', THREE.DoubleSide);
    const brick = brickMaterial('#e6d6cc', THREE.DoubleSide);
    const floor = slabMaterial('#8a8174'); floor.roughness = 0.9; floor.normalScale.set(1, 1);
    const iron = new THREE.MeshStandardMaterial({ color: '#2f2c2a', metalness: 0.7, roughness: 0.6 });
    const dark = new THREE.MeshBasicMaterial({ color: '#030202', side: THREE.DoubleSide });
    const glow = new THREE.MeshBasicMaterial({ color: '#f0c27a', toneMapped: false, side: THREE.DoubleSide });

    const rub: THREE.BufferGeometry[] = [], bri: THREE.BufferGeometry[] = [], stone: THREE.BufferGeometry[] = [];
    // yan duvarlar (x = ∓W), nişli; çerçeve: o = duvar dibinde niş ortası, fwd = duvarın içine
    for (const side of [-1, 1] as const) {
      const zs = side < 0 ? NICHE_Z.left : NICHE_Z.right;
      // ShapeGeometry'nin x ekseni duvar boyunca: sol duvarda +z, sağ duvarda -z yönü
      const g = wallShape(DUNGEON.len, SPRING + 0.02, zs.map((z) => archHole(side < 0 ? -z : z, NICHE)), false);
      g.rotateY(side < 0 ? Math.PI / 2 : -Math.PI / 2).translate(side * W, 0, 0);
      rub.push(g);
      for (const z of zs) {
        const f: Frame = { o: new THREE.Vector3(side * W, 0, z), right: new THREE.Vector3(0, 0, 1), up: new THREE.Vector3(0, 1, 0), fwd: new THREE.Vector3(side, 0, 0) };
        const e = embrasure(f, NICHE, { w: 0.9, sill: NICHE.sill + 0.05, spring: NICHE.spring - 0.05 }, 0.8, -0.01);
        rub.push(e.jambs, e.cap); bri.push(e.arch); stone.push(e.sill);
      }
      // kuşak kemerleri taşıyan taş ayaklar
      for (const z of RIBS) rub.push(meterBox(0.28, SPRING, 0.5).translate(side * (W - 0.14), SPRING / 2, z));
    }
    // uç duvarlar: önde merdivene açılan kapı (DOOR), arkada kuleden inilen giriş
    const front = wallShape(DUNGEON.wid, SPRING, [archHole(DOOR[0], DOOR_O)], true).translate(0, 0, -L);
    const back = wallShape(DUNGEON.wid, SPRING, [archHole(-0.6, ENTRY_O)], true).rotateY(Math.PI).translate(0, 0, L);
    rub.push(front, back);
    const fDoor: Frame = { o: new THREE.Vector3(DOOR[0], 0, -L), right: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0), fwd: new THREE.Vector3(0, 0, -1) };
    const door = embrasure(fDoor, DOOR_O, { ...DOOR_O, w: 1.1 }, 1.3, -0.01);
    const fEntry: Frame = { o: new THREE.Vector3(0.6, 0, L), right: new THREE.Vector3(-1, 0, 0), up: new THREE.Vector3(0, 1, 0), fwd: new THREE.Vector3(0, 0, 1) };
    const entry = embrasure(fEntry, ENTRY_O, { w: 1.2, sill: 0.9, spring: 2.6 }, 2.2, -0.01);
    rub.push(door.jambs, entry.jambs); bri.push(door.arch, entry.arch); stone.push(door.sill, entry.sill);
    // tonoz ve kuşak kemerler
    bri.push(barrel(-L, L), ...RIBS.map((z) => rib(z)));
    // zemin: kaba taş döşeme
    const fl = new THREE.PlaneGeometry(DUNGEON.wid, DUNGEON.len).rotateX(-Math.PI / 2);
    { const uv = fl.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * DUNGEON.wid, uv.getY(i) * DUNGEON.len); }
    // duvara çakılı demir halkalar ve zincirler (temsilî)
    const ironParts: THREE.BufferGeometry[] = [];
    for (const [x, z, s] of [[W - 0.06, -4.6, -1], [-W + 0.06, 5.6, 1], [W - 0.06, 3.1, -1]] as [number, number, number][]) {
      ironParts.push(new THREE.TorusGeometry(0.09, 0.018, 6, 14).rotateY(Math.PI / 2).translate(x, 1.95, z));
      for (let k = 0; k < 6; k++) ironParts.push(new THREE.TorusGeometry(0.05, 0.012, 5, 10).rotateY(k % 2 ? 0 : Math.PI / 2).translate(x + s * 0.02, 1.8 - k * 0.085, z));
    }
    return {
      mats: { rubble, brick, floor, iron, dark, glow },
      geo: { rubble: merge(rub), brick: merge(bri), stone: merge([...stone, fl]), iron: merge(ironParts), doorCap: door.cap, entryCap: entry.cap },
    };
  }, []);
  useEffect(() => () => { Object.values(built.geo).forEach((g) => g.dispose()); Object.values(built.mats).forEach((m) => m.dispose()); }, [built]);

  useEffect(() => {
    scene.background = new THREE.Color('#050404'); scene.fog = new THREE.Fog('#050404', 4, 16);
    (camera as THREE.PerspectiveCamera).fov = 62; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
    return () => { scene.fog = null; };
  }, [camera, scene]);

  const ray = useMemo(() => new THREE.Vector3(), []), side = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    // fener: kameranın baktığı yönü hafif gecikmeyle izler; elde, sağ altta tutulur
    camera.getWorldDirection(ray);
    beam.dir.lerp(ray, 1 - Math.exp(-dt * 12)).normalize();
    side.set(-ray.z, 0, ray.x).normalize();
    beam.pos.copy(camera.position).addScaledVector(side, 0.2).add(new THREE.Vector3(0, -0.25, 0));
    spot.current.position.copy(beam.pos);
    spot.current.target.position.copy(beam.pos).add(beam.dir);
    spot.current.target.updateMatrixWorld();
    const a = aimedCrest(foundRef.current, beam.pos.toArray() as V3, beam.dir.toArray() as V3);
    if (a !== aimed.current) { aimed.current = a; onAim(a); }
  });

  const { mats: m, geo: g } = built;
  return (
    <group>
      <ambientLight intensity={0.04} color="#8fa3c0" />
      <spotLight ref={spot} intensity={55} distance={18} decay={2} angle={BEAM_HALF_ANGLE * 2.1} penumbra={0.55} color="#ffe2b0" castShadow={false} />
      <mesh geometry={g.rubble} material={m.rubble} />
      <mesh geometry={g.brick} material={m.brick} />
      <mesh geometry={g.stone} material={m.floor} />
      <mesh geometry={g.iron} material={m.iron} />
      <mesh geometry={g.entryCap} material={m.dark} />
      {/* merdivene açılan kapı: açıkken tünelin ucu aydınlık */}
      <mesh geometry={g.doorCap} material={open ? m.glow : m.dark} />
      {open && <pointLight position={[DOOR[0], 1.3, -L + 0.5]} intensity={6} distance={6} color="#ffcf8a" />}
      {CRESTS.map((c) => <Crest key={c.id} id={c.id} pos={c.pos} normal={c.normal} found={found.includes(c.id)} beam={beam} />)}
    </group>
  );
}
