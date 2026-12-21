/**
 * Kule içi bir kat (floors.ts). Fotoğraflardaki ortak dil: moloz taş duvar (üst katlarda beyaz sıva), tuğla kemerli derin
 * pencere nişleri, açık meşe parke, duvar dibinde beyaz çakıl, beyaz tavanda spot rayı, altın renkli iki asansör kapısı.
 * Oda yuvarlak çizilir ve eşyalar temsilîdir (bkz. floors.ts).
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ELEVATOR_ANGLE, ROOM_H, ROOM_R, STAIR_ANGLE, STAIR_LEN, STAIR_R, WALL_ITEM_R, floorDef, itemPos, type FloorDef, type FloorItem } from './floors';
import { cityMapTexture } from './cityMap';
import { darkPanelTexture, engravingTexture, halicMapTexture, iznikTexture, kilimTexture, tshirtTexture } from './exhibitTextures';
import { VIEWPOINTS, isWater, toLocal } from './panorama';
import { brickMaterial, embrasure, infoPanelTexture, merge, meterUV, plaqueTexture, radialFrame, rubbleMaterial, windowViewTexture, withHoles, type Hole, type Opening } from './interiorTextures';

const TAU = Math.PI * 2;
let parquetCache: THREE.CanvasTexture | null = null;
function parquet() {
  if (parquetCache) return parquetCache;
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d')!;
  let seed = 3; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < 10; row++) {
    let x = -r() * 200;
    while (x < 512) { const w = 160 + r() * 260, v = r() * 22;
      g.fillStyle = `rgb(${206 + v},${170 + v * 0.8},${122 + v * 0.6})`; g.fillRect(x, row * 51.2, w, 51.2);
      for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(120,80,40,${0.08 + r() * 0.1})`; g.lineWidth = 1; g.beginPath(); const yy = row * 51.2 + r() * 51.2; g.moveTo(x, yy); g.bezierCurveTo(x + w * 0.3, yy + (r() - 0.5) * 10, x + w * 0.6, yy + (r() - 0.5) * 10, x + w, yy); g.stroke(); }
      g.fillStyle = 'rgba(70,45,20,.28)'; g.fillRect(x, row * 51.2, 2, 51.2); x += w; }
    g.fillStyle = 'rgba(70,45,20,.22)'; g.fillRect(0, row * 51.2, 512, 1.5);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 1.6, 1 / 1.6); t.anisotropy = 8;
  return (parquetCache = t);
}
function totemTexture(n: number) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 768; const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(240,240,238,0.92)'; g.fillRect(0, 0, 256, 768);
  g.fillStyle = '#3d3a36'; g.font = '700 44px Georgia, serif'; g.textAlign = 'right'; g.fillText(`${n}. KAT`, 236, 140); g.font = '600 26px Georgia, serif'; g.fillText(`${n === 1 ? '1ST' : n === 2 ? '2ND' : n === 3 ? '3RD' : n + 'TH'} FLOOR`, 236, 176);
  g.strokeStyle = 'rgba(80,70,60,.6)'; g.lineWidth = 2; g.strokeRect(24, 260, 60, 440); g.beginPath(); g.moveTo(24, 260); g.lineTo(54, 200); g.lineTo(84, 260); g.stroke();
  for (let k = -1; k <= 8; k++) { const y = 690 - (k + 1) * 44; g.fillStyle = k === n ? '#c2453a' : 'rgba(80,70,60,.18)'; g.fillRect(26, y - 30, 56, 40); g.fillStyle = 'rgba(60,55,50,.55)'; g.font = '16px system-ui'; g.fillText(`${k}. KAT`, 236, y); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** Duvara a açısında, r yarıçapında, içe bakan yerleşim */
function Wall({ a, r = WALL_ITEM_R, y = 0, children }: { a: number; r?: number; y?: number; children: React.ReactNode }) {
  return <group position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[0, -a - Math.PI / 2, 0]}>{children}</group>;
}

/** Pencere nişi ölçüleri. Alt katlar: kalın duvara gömülü, içe doğru daralan tuğla tonozlu derin niş (fotoğraflardaki gibi).
 *  Üst katlar (sıvalı): daha sığ, geniş kemerli pencere. 8. kat: terasa açılan kemerli kapılar. Ölçüler temsilî. */
const NICHE = {
  stone: { mouth: { w: 1.7, sill: 0.35, spring: 2.25 } as Opening, end: { w: 0.85, sill: 0.95, spring: 2.05 } as Opening, depth: 2.3 },
  plaster: { mouth: { w: 1.35, sill: 0.5, spring: 2.35 } as Opening, end: { w: 1.15, sill: 0.55, spring: 2.3 } as Opening, depth: 0.85 },
  door: { mouth: { w: 1.3, sill: 0, spring: 2.45 } as Opening, end: { w: 1.2, sill: 0, spring: 2.4 } as Opening, depth: 1.0 },
};
const angDist = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export function FloorScene({ floor, near }: { floor: number; near: string | null }) {
  const f = floorDef(floor);
  const { scene } = useThree();
  useEffect(() => { scene.background = new THREE.Color('#f2eee7'); scene.fog = null; return () => { scene.background = null; }; }, [scene]);

  // pencere / kapı açıları: asansör, merdiven ve duvar eşyalarından uzak; 8. katta terasa açılan kapılar
  const openings = useMemo(() => {
    const busy = [ELEVATOR_ANGLE, ELEVATOR_ANGLE + 0.55, STAIR_ANGLE - 0.3, STAIR_ANGLE + 0.3, ...f.items.filter((i) => i.angle !== undefined && i.kind !== 'kapi').map((i) => i.angle!)];
    const free = (a: number, gap: number) => busy.every((b) => angDist(a, b) > gap);
    const out: { a: number; kind: 'stone' | 'plaster' | 'door' }[] = [];
    for (const it of f.items) if (it.kind === 'kapi') out.push({ a: it.angle!, kind: 'door' });
    if (f.n === 8) { for (let k = 0; k < 8 && out.length < 6; k++) { const a = Math.PI / 2 + k * (TAU / 8); if (free(a, 0.5) && out.every((o) => angDist(o.a, a) > 0.5)) out.push({ a, kind: 'door' }); } return out; }
    for (let k = 0; k < 40 && out.length < f.windows + (f.items.some((i) => i.kind === 'kapi') ? 1 : 0); k++) {
      const a = (0.95 + k * 0.61) % TAU;
      if (free(a, 0.5) && out.every((o) => angDist(o.a, a) > (f.plaster ? 0.6 : 0.9))) out.push({ a, kind: f.plaster ? 'plaster' : 'stone' });
    }
    return out;
  }, [f]);

  const built = useMemo(() => {
    const holes: Hole[] = openings.map(({ a, kind }) => { const m = NICHE[kind].mouth; return { a, hw: m.w / 2, sill: m.sill, spring: m.spring }; });
    const wallBase = f.plaster ? new THREE.MeshStandardMaterial({ color: '#f3efe8', roughness: 0.95, side: THREE.BackSide }) : rubbleMaterial('#ffffff', THREE.BackSide, true);
    const wall = withHoles(wallBase, holes);
    const jamb = f.plaster ? new THREE.MeshStandardMaterial({ color: '#f3efe8', roughness: 0.95, side: THREE.DoubleSide }) : rubbleMaterial('#ffffff', THREE.DoubleSide, true);
    const vault = f.plaster ? jamb : brickMaterial('#f4e6dc', THREE.DoubleSide);
    const sill = new THREE.MeshStandardMaterial({ color: '#d9cdb8', roughness: 0.8, side: THREE.DoubleSide });
    const walls = meterUV(new THREE.CylinderGeometry(ROOM_R, ROOM_R, ROOM_H, 72, 1, true), TAU * ROOM_R, ROOM_H).translate(0, ROOM_H / 2, 0);
    const J: THREE.BufferGeometry[] = [], V: THREE.BufferGeometry[] = [], S: THREE.BufferGeometry[] = [], C: THREE.BufferGeometry[] = [];
    for (const { a, kind } of openings) {
      const n = NICHE[kind], e = embrasure(radialFrame(a, ROOM_R), n.mouth, n.end, n.depth, -0.04);
      J.push(e.jambs); V.push(e.arch); S.push(e.sill); C.push(e.cap);
    }
    // tavandaki spot rayı: ince siyah halka, askılar ve spot gövdeleri (spotların ışığı noktasal ışıklarla taklit edilir)
    const T: THREE.BufferGeometry[] = [new THREE.TorusGeometry(3.1, 0.018, 5, 96).rotateX(Math.PI / 2).translate(0, ROOM_H - 0.32, 0)];
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.2; T.push(new THREE.CylinderGeometry(0.006, 0.006, 0.32, 4).translate(Math.cos(a) * 3.1, ROOM_H - 0.16, Math.sin(a) * 3.1)); }
    const heads: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU + 0.1, dir = new THREE.Vector3(Math.cos(a) * 1.4, -2.2, Math.sin(a) * 1.4).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      T.push(new THREE.CylinderGeometry(0.045, 0.055, 0.17, 10).applyQuaternion(q).translate(Math.cos(a) * 3.1, ROOM_H - 0.42, Math.sin(a) * 3.1));
      heads.push(new THREE.CircleGeometry(0.04, 10).rotateX(Math.PI / 2).applyQuaternion(q).translate(Math.cos(a) * 3.1 + dir.x * 0.09, ROOM_H - 0.42 + dir.y * 0.09, Math.sin(a) * 3.1 + dir.z * 0.09));
    }
    return {
      mats: { wall, jamb, vault, sill },
      geo: { walls, jambs: J.length ? merge(J) : null, vaults: V.length ? merge(V) : null, sills: S.length ? merge(S) : null, caps: C.length ? merge(C) : null, track: merge(T), heads: merge(heads) },
    };
  }, [f, openings]);
  useEffect(() => () => { Object.values(built.geo).forEach((g) => g?.dispose()); Object.values(built.mats).forEach((m) => m.dispose()); }, [built]);

  const M = useMemo(() => ({
    front: new THREE.MeshStandardMaterial({ color: '#f1ede6', roughness: 0.9 }),
    brick: brickMaterial('#f4e6dc', THREE.DoubleSide), floor: new THREE.MeshStandardMaterial({ map: parquet(), roughness: 0.5 }),
    ceil: new THREE.MeshStandardMaterial({ color: '#f7f5f0', roughness: 1, side: THREE.BackSide }),
    gold: new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.28, metalness: 0.85 }),
    steel: new THREE.MeshStandardMaterial({ color: '#232427', roughness: 0.45, metalness: 0.6 }),
    white: new THREE.MeshStandardMaterial({ color: '#efece6', roughness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#e8f2f4', roughness: 0.05, transmission: 0.9, transparent: true, opacity: 0.25, depthWrite: false }),
    wood: new THREE.MeshStandardMaterial({ color: '#c99a62', roughness: 0.6 }),
    gravel: new THREE.MeshStandardMaterial({ color: '#ebe8e1', roughness: 1 }),
    view: new THREE.MeshBasicMaterial({ map: windowViewTexture(), toneMapped: false, side: THREE.DoubleSide }),
    frame: new THREE.MeshStandardMaterial({ color: '#2f4a3c', roughness: 0.5 }),
    clay: new THREE.MeshStandardMaterial({ color: '#b9774a', roughness: 0.9 }),
    iron: new THREE.MeshStandardMaterial({ color: '#4b3a2e', roughness: 0.7, metalness: 0.5 }),
    red: new THREE.MeshStandardMaterial({ color: '#c2312b', roughness: 0.8 }),
    hl: new THREE.MeshBasicMaterial({ color: '#f2b84b', transparent: true, opacity: 0.85 }),
    led: new THREE.MeshBasicMaterial({ color: '#fff3d6', toneMapped: false }),
    gravure: new THREE.MeshStandardMaterial({ map: engravingTexture(11, 'panorama', 1024, 1056), roughness: 0.9 }),
  }), []);
  const { mats: W, geo: G } = built;

  return (
    <group>
      <hemisphereLight args={['#fff8ec', '#9c8466', 0.75]} />
      <ambientLight intensity={0.18} />
      {[0, 1, 2].map((k) => { const a = (k / 3) * TAU + 0.6; return <pointLight key={k} position={[Math.cos(a) * 2.6, ROOM_H - 0.6, Math.sin(a) * 2.6]} intensity={7} distance={9} decay={1.5} color="#ffe2b8" />; })}
      <pointLight position={[0, 1.6, 0]} intensity={2.5} distance={7} decay={1.2} color="#fff4e2" />
      {/* zemin, duvar dibi, duvar ve nişler, tavan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor}><circleGeometry args={[ROOM_R, 72]} /></mesh>
      {!f.plaster && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={M.gravel}><ringGeometry args={[ROOM_R - 0.24, ROOM_R, 72]} /></mesh>}
      {f.plaster && <mesh position={[0, 0.07, 0]} material={M.wood}><cylinderGeometry args={[ROOM_R - 0.02, ROOM_R - 0.02, 0.14, 72, 1, true]} /></mesh>}
      <mesh geometry={G.walls} material={W.wall} />
      {G.jambs && <mesh geometry={G.jambs} material={W.jamb} />}
      {G.vaults && <mesh geometry={G.vaults} material={W.vault} />}
      {G.sills && <mesh geometry={G.sills} material={W.sill} />}
      {G.caps && <mesh geometry={G.caps} material={M.view} />}
      {openings.map(({ a, kind }) => <Wall key={a} a={a} r={ROOM_R + NICHE[kind].depth - 0.03}><Mullion o={NICHE[kind].end} M={M} door={kind === 'door'} /></Wall>)}
      {f.n === 8
        ? <mesh position={[0, ROOM_H, 0]} material={M.ceil}><sphereGeometry args={[ROOM_R, 48, 16, 0, TAU, 0, Math.PI / 2]} /></mesh>
        : <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_H, 0]} material={M.ceil}><circleGeometry args={[ROOM_R, 72]} /></mesh>}
      <mesh geometry={G.track} material={M.steel} />
      <mesh geometry={G.heads} material={M.led} />
      {f.n === 8 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><circleGeometry args={[1.2, 32]} /><meshStandardMaterial color="#8a7a66" roughness={0.6} /></mesh>}
      {f.n === 8 && Array.from({ length: 16 }, (_, k) => <mesh key={k} rotation={[-Math.PI / 2, 0, (k / 16) * TAU]} position={[0, 0.014, 0]}><circleGeometry args={[k % 2 ? 0.7 : 1.15, 3, -0.08, 0.16]} /><meshStandardMaterial color={k % 2 ? '#c9b48e' : '#4a3a2c'} /></mesh>)}
      <Elevator M={M} />
      <Stair M={M} top={f.n === 8} />
      <Wall a={ELEVATOR_ANGLE + 0.62} r={ROOM_R - 0.45}><Totem n={f.n} M={M} /></Wall>
      {f.items.map((it) => <Item key={it.id} it={it} f={f} M={M} hot={near === it.id} />)}
    </group>
  );
}
type Mats = Record<'front' | 'brick' | 'floor' | 'ceil' | 'gold' | 'steel' | 'white' | 'glass' | 'wood' | 'gravel' | 'view' | 'frame' | 'clay' | 'iron' | 'red' | 'hl' | 'led' | 'gravure', THREE.Material>;

/** Nişin dış ucundaki yeşil çerçeveli pencere (kemerli, ortada kayıt) ya da kapı kasası */
function Mullion({ o, M, door }: { o: Opening; M: Mats; door: boolean }) {
  const h = o.spring - o.sill, t = 0.05;
  return (
    <group>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (o.w / 2 - t / 2), o.sill + h / 2, 0]} material={M.frame}><boxGeometry args={[t, h, t]} /></mesh>)}
      <mesh position={[0, o.spring, 0]} material={M.frame}><torusGeometry args={[o.w / 2 - t / 2, t / 2, 5, 18, Math.PI]} /></mesh>
      {!door && <><mesh position={[0, o.sill + h * 0.55, 0]} material={M.frame}><boxGeometry args={[o.w, t * 0.8, t]} /></mesh>
        <mesh position={[0, o.sill + (h + o.w / 2) / 2, 0]} material={M.frame}><boxGeometry args={[t * 0.6, h + o.w / 2, t * 0.6]} /></mesh>
        <mesh position={[0, o.spring, 0]} material={M.frame}><boxGeometry args={[o.w, t * 0.8, t]} /></mesh></>}
      {door && <mesh position={[0, 1.0, 0.02]} material={M.steel}><boxGeometry args={[o.w, 0.04, 0.04]} /></mesh>}
    </group>
  );
}
/** İki altın asansör kapısı; çevresindeki duvar eski İstanbul gravürüyle kaplı (fotoğraflardaki gibi) */
function Elevator({ M }: { M: Mats }) {
  return (
    <Wall a={ELEVATOR_ANGLE} r={ROOM_R - 0.2}>
      <mesh position={[0, ROOM_H / 2, -0.06]} material={M.front}><boxGeometry args={[3.6, ROOM_H, 0.24]} /></mesh>
      <mesh position={[0, ROOM_H / 2, 0.065]} material={M.gravure}><planeGeometry args={[3.5, ROOM_H]} /></mesh>
      {[-0.75, 0.75].map((x) => <group key={x} position={[x, 0, 0.07]}>
        <mesh position={[0, 1.12, 0]} material={M.steel}><boxGeometry args={[1.08, 2.3, 0.03]} /></mesh>
        <mesh position={[0, 1.1, 0.02]} material={M.gold}><boxGeometry args={[0.98, 2.2, 0.03]} /></mesh>
        <mesh position={[0, 1.1, 0.037]} material={M.steel}><boxGeometry args={[0.01, 2.2, 0.005]} /></mesh>
        <mesh position={[0, 2.42, 0.02]} material={M.led}><boxGeometry args={[0.16, 0.07, 0.01]} /></mesh>
      </group>)}
      <mesh position={[0, 1.15, 0.1]} material={M.steel}><boxGeometry args={[0.09, 0.2, 0.03]} /></mesh>
    </Wall>
  );
}
/** Siyah çelik, düz kollu merdiven: ince basamaklar, iki yan kiriş, ince dikmeli korkuluk; tavandaki boşluktan üst kata geçer */
function Stair({ M, top }: { M: Mats; top: boolean }) {
  const steps = 13, rise = ROOM_H / steps, run = STAIR_LEN / steps, w = 0.95, slope = Math.atan2(ROOM_H, STAIR_LEN), len = Math.hypot(ROOM_H, STAIR_LEN);
  return (
    <Wall a={STAIR_ANGLE} r={STAIR_R}>
      {!top && Array.from({ length: steps }, (_, k) => <mesh key={k} position={[-STAIR_LEN / 2 + (k + 0.5) * run, (k + 1) * rise - 0.02, 0]} material={M.steel}><boxGeometry args={[run + 0.03, 0.04, w]} /></mesh>)}
      {!top && [-1, 1].map((s) => <mesh key={s} position={[0, ROOM_H / 2 - 0.08, s * w / 2]} rotation={[0, 0, slope]} material={M.steel}><boxGeometry args={[len, 0.22, 0.03]} /></mesh>)}
      {!top && <mesh position={[0, ROOM_H / 2 + 0.85, w / 2]} rotation={[0, 0, slope]} material={M.steel}><boxGeometry args={[len, 0.035, 0.035]} /></mesh>}
      {!top && Array.from({ length: 10 }, (_, k) => { const x = -STAIR_LEN / 2 + (k + 0.5) * STAIR_LEN / 10, y = (x + STAIR_LEN / 2) * ROOM_H / STAIR_LEN; return <mesh key={k} position={[x, y + 0.45, w / 2]} material={M.steel}><boxGeometry args={[0.015, 0.9, 0.015]} /></mesh>; })}
      {/* üst kattan gelen merdivenin tavandaki boşluğu ve korkuluğu (her katta görünür) */}
      <mesh position={[0, ROOM_H - 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[STAIR_LEN * 0.55, w + 0.1]} /><meshBasicMaterial color="#d9d3c8" /></mesh>
      {top && <mesh position={[0, 0.5, w / 2 + 0.05]} material={M.steel}><boxGeometry args={[STAIR_LEN, 1.0, 0.02]} /></mesh>}
    </Wall>
  );
}
function Totem({ n, M }: { n: number; M: Mats }) {
  const tex = useMemo(() => totemTexture(n), [n]);
  useEffect(() => () => tex.dispose(), [tex]);
  return <group rotation={[-0.08, 0, 0]}><mesh position={[0, 0.95, 0]}><planeGeometry args={[0.6, 1.8]} /><meshStandardMaterial map={tex} transparent roughness={0.3} side={THREE.DoubleSide} /></mesh><mesh position={[0, 0.03, 0.1]} material={M.glass}><boxGeometry args={[0.62, 0.06, 0.3]} /></mesh></group>;
}

const PARTITION_W: Partial<Record<FloorItem['kind'], number>> = { pano: 1.9, zincir: 2.3, ekran: 3.7, gravur: 2.6, vitrin: 1.5, raf: 2.2, aski: 1.7, kilim: 1.9, masa: 2.4, gise: 2.3 };
function Item({ it, f, M, hot }: { it: FloorItem; f: FloorDef; M: Mats; hot: boolean }) {
  const [px, pz] = itemPos(it);
  const body = <ItemBody it={it} f={f} M={M} />;
  const ring = hot && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, it.at ? 0 : 0.6]} material={M.hl}><ringGeometry args={[0.7, 0.78, 40]} /></mesh>;
  if (it.at) return <group position={[px, 0, pz]}>{body}{ring}</group>;
  // fotoğraflardaki gibi: sergi, taş duvarın önüne konmuş beyaz bölme duvarın önünde durur (kitabe, amfora nişi ve kapı hariç)
  const pw = PARTITION_W[it.kind];
  return <Wall a={it.angle!} r={it.kind === 'kapi' ? ROOM_R - 0.05 : WALL_ITEM_R}>
    {pw && <group position={[0, 0, -0.37]}>
      <mesh position={[0, 1.4, 0]} material={M.white}><boxGeometry args={[pw, 2.8, 0.1]} /></mesh>
      <mesh position={[0, 0.05, 0.055]} material={M.wood}><boxGeometry args={[pw, 0.1, 0.012]} /></mesh>
    </group>}
    {body}{ring}
  </Wall>;
}
function ItemBody({ it, f, M }: { it: FloorItem; f: FloorDef; M: Mats }) {
  const panel = useMemo(() => {
    if (!((it.kind === 'pano' || it.kind === 'masa' || it.kind === 'gise') && it.text)) return null;
    return f.n === 4 && it.kind === 'pano' ? darkPanelTexture(it.name, it.text.slice(0, 220)) : infoPanelTexture(it.name, `Galata Kulesi · ${f.n}. kat`, it.text.slice(0, 220));
  }, [it, f.n]);
  const plaque = useMemo(() => (it.kind === 'kitabe' ? plaqueTexture(it.id.length * 7) : null), [it]);
  switch (it.kind) {
    case 'pano': return it.at ? <Cylinder M={M} panel={panel!} /> : <group>
      <mesh position={[0, 1.5, 0.02]}><planeGeometry args={[1.1, 1.5]} /><meshStandardMaterial map={panel!} roughness={0.8} /></mesh>
      <mesh position={[0, 1.5, 0]} material={M.steel}><boxGeometry args={[1.16, 1.56, 0.02]} /></mesh>
      {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.37, 0.02]} material={M.steel}><boxGeometry args={[0.03, 0.75, 0.03]} /></mesh>)}
    </group>;
    case 'kitabe': return <group>
      <mesh position={[0, 1.15, 0]} material={M.white}><boxGeometry args={[1.3, 2.3, 0.25]} /></mesh>
      <mesh position={[0, 1.65, 0.16]}><boxGeometry args={[1.1, 0.8, 0.08]} /><meshStandardMaterial map={plaque!} roughness={0.7} /></mesh>
      {[-0.45, 0.45].map((x) => <mesh key={x} position={[x, 2.08, 0.18]} material={M.steel}><cylinderGeometry args={[0.012, 0.012, 0.06, 6]} /></mesh>)}
      <mesh position={[0, 1.05, 0.2]} rotation={[-0.5, 0, 0]} material={M.steel}><boxGeometry args={[0.55, 0.18, 0.02]} /></mesh>
    </group>;
    case 'amfora': return <group>
      <mesh position={[0, 1.2, -0.2]} material={M.brick}><torusGeometry args={[0.85, 0.16, 6, 18, Math.PI]} /></mesh>
      <mesh position={[0, 1.0, -0.1]} material={M.steel}><boxGeometry args={[0.05, 2.0, 0.05]} /></mesh>
      <mesh position={[0, 1.15, -0.1]} material={M.steel}><boxGeometry args={[1.2, 0.04, 0.04]} /></mesh>
      {[[-0.45, 1.5], [0.45, 1.5], [0, 1.4], [-0.45, 0.8], [0.45, 0.8]].map(([x, y], k) => <Amphora key={k} x={x} y={y} M={M} />)}
    </group>;
    case 'zincir': return <group>
      <mesh position={[0, 1.8, 0.035]}><planeGeometry args={[1.6, 0.9]} /><meshBasicMaterial map={halicMapTexture()} toneMapped={false} /></mesh>
      <mesh position={[0, 1.8, 0]} material={M.steel}><boxGeometry args={[1.66, 0.96, 0.04]} /></mesh>
      <mesh position={[0, 0.012, 0.55]} rotation={[-Math.PI / 2, 0, 0]} material={M.red}><planeGeometry args={[3.0, 0.9]} /></mesh>
      {Array.from({ length: 13 }, (_, k) => <mesh key={k} position={[-1.3 + k * 0.215, 0.07, 0.55 + Math.sin(k * 0.7) * 0.12]} rotation={[k % 2 ? Math.PI / 2 : 0, 0.2 * Math.sin(k), k % 2 ? 0 : Math.PI / 2]} material={M.iron}><torusGeometry args={[0.12, 0.034, 8, 16]} /></mesh>)}
    </group>;
    case 'ekran': return <VideoWall M={M} />;
    case 'masa': return it.at ? <group>
      <mesh position={[0, 0.45, 0]} material={M.white}><boxGeometry args={[1.4, 0.9, 0.7]} /></mesh>
      <mesh position={[0, 0.91, 0]} material={M.wood}><boxGeometry args={[1.42, 0.03, 0.72]} /></mesh>
      {[-0.4, 0, 0.4].map((x, k) => <mesh key={x} position={[x, 0.94, 0.05 * k]} rotation={[-Math.PI / 2, 0, 0.2 * k]}><planeGeometry args={[0.28, 0.2]} /><meshStandardMaterial map={kilimTexture(k + 4)} /></mesh>)}
    </group> : <group>
      <mesh position={[0, 0.45, 0.3]} material={M.white}><cylinderGeometry args={[1.25, 1.25, 0.9, 32, 1, false, -0.9, 1.8]} /></mesh>
      <mesh position={[-0.45, 1.65, -0.05]}><planeGeometry args={[1.0, 1.3]} /><meshStandardMaterial map={panel!} /></mesh>
      <mesh position={[0.6, 1.7, -0.05]}><planeGeometry args={[0.8, 0.82]} /><meshStandardMaterial map={engravingTexture(21, 'kule', 256, 264)} /></mesh>
      <mesh position={[0.6, 1.7, -0.07]} material={M.gold}><boxGeometry args={[0.88, 0.9, 0.02]} /></mesh>
      <group position={[0.25, 0.9, 0.95]}>
        <mesh position={[0, 0.2, 0]} material={M.glass}><sphereGeometry args={[0.22, 20, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, 0.14, 0]} rotation={[0.2, 0.4, 0]} material={M.gold}><torusGeometry args={[0.12, 0.012, 8, 32]} /></mesh>
        <mesh position={[0, 0.14, 0]} rotation={[0.2, 0.4, 0]} material={M.gold}><cylinderGeometry args={[0.1, 0.1, 0.006, 24]} /></mesh>
        <mesh position={[0, 0.02, 0]} material={M.steel}><cylinderGeometry args={[0.23, 0.23, 0.04, 24]} /></mesh>
      </group>
      <group position={[-0.5, 0.9, 1.05]}>
        <mesh position={[0, 0.015, 0]} material={M.wood}><cylinderGeometry args={[0.1, 0.1, 0.03, 24]} /></mesh>
        <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.085, 24]} /><meshStandardMaterial color="#efe6d0" /></mesh>
        <mesh position={[0, 0.036, 0]} rotation={[0, 0.6, 0]} material={M.red}><boxGeometry args={[0.012, 0.004, 0.14]} /></mesh>
      </group>
    </group>;
    case 'vitrin': return <group>
      <mesh position={[0, 0.45, 0]} material={M.white}><boxGeometry args={[0.8, 0.9, 0.6]} /></mesh>
      <mesh position={[0, 1.4, 0]} material={M.glass}><boxGeometry args={[0.78, 1.0, 0.58]} /></mesh>
      <mesh position={[0, 0.905, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.76, 0.56]} /><meshStandardMaterial color="#2c2a2b" roughness={0.9} /></mesh>
      <Bowl x={-0.16} y={0.92} s={1} seed={it.id.length} />
      <mesh position={[0.18, 1.08, -0.12]} rotation={[1.25, 0, 0]}><cylinderGeometry args={[0.15, 0.11, 0.025, 32]} /><meshStandardMaterial map={iznikTexture(it.id.length + 2)} roughness={0.25} /></mesh>
      <mesh position={[0.18, 0.93, -0.12]} material={M.steel}><boxGeometry args={[0.04, 0.05, 0.08]} /></mesh>
      <mesh position={[0.0, 0.93, 0.2]} rotation={[-0.4, 0, 0]} material={M.white}><boxGeometry args={[0.2, 0.08, 0.01]} /></mesh>
    </group>;
    case 'maket': return <Maket M={M} />;
    case 'gravur': return <group>
      <mesh position={[0, 1.55, -0.05]} material={M.wood}><boxGeometry args={[2.3, 2.0, 0.06]} /></mesh>
      <mesh position={[0, 1.55, -0.015]} material={M.white}><boxGeometry args={[2.1, 1.8, 0.01]} /></mesh>
      {Array.from({ length: 12 }, (_, k) => <mesh key={`v${k}`} position={[-1.0 + k * (2 / 11), 1.55, -0.005]} material={M.steel}><boxGeometry args={[0.004, 1.8, 0.004]} /></mesh>)}
      {Array.from({ length: 10 }, (_, k) => <mesh key={`h${k}`} position={[0, 0.7 + k * 0.19, -0.005]} material={M.steel}><boxGeometry args={[2.1, 0.004, 0.004]} /></mesh>)}
      {([[-0.6, 1.95, 'liman'], [0.05, 2.0, 'kule'], [0.68, 1.9, 'panorama'], [-0.35, 1.18, 'kule'], [0.45, 1.2, 'liman']] as const).map(([x, y, kind], k) => <group key={k} position={[x, y, 0.01]}>
        <mesh material={M.frame}><boxGeometry args={[0.5, 0.52, 0.025]} /></mesh>
        <mesh position={[0, 0, 0.014]}><planeGeometry args={[0.42, 0.44]} /><meshStandardMaterial map={engravingTexture(30 + k, kind, 256, 264)} roughness={0.85} /></mesh>
      </group>)}
    </group>;
    case 'raf': return <group>
      {[0.1, 0.6, 1.1, 1.6].map((y) => <mesh key={y} position={[0, y, 0]} material={M.wood}><boxGeometry args={[1.8, 0.04, 0.4]} /></mesh>)}
      {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 0.85, 0]} material={M.steel}><boxGeometry args={[0.04, 1.7, 0.4]} /></mesh>)}
      {[-0.6, -0.2, 0.25, 0.62].map((x, k) => <Bowl key={x} x={x} y={0.62} s={0.7} seed={k} vase={k % 2 === 1} />)}
      {[-0.55, -0.05, 0.5].map((x, k) => <Bowl key={x} x={x} y={1.12} s={0.65} seed={k + 5} vase={k !== 1} />)}
      {Array.from({ length: 9 }, (_, k) => <mesh key={k} position={[-0.75 + k * 0.08, 1.75, 0]} material={k % 3 ? M.red : M.frame}><boxGeometry args={[0.06, 0.26 - (k % 3) * 0.03, 0.2]} /></mesh>)}
      {[0, 1].map((k) => <mesh key={k} position={[0.3 + k * 0.32, 0.2, 0]}><boxGeometry args={[0.28, 0.16, 0.3]} /><meshStandardMaterial map={kilimTexture(k + 1)} /></mesh>)}
    </group>;
    case 'aski': return <group>
      {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.85, 0]} material={M.steel}><boxGeometry args={[0.03, 1.7, 0.03]} /></mesh>)}
      <mesh position={[0, 1.68, 0]} material={M.steel}><boxGeometry args={[1.1, 0.025, 0.025]} /></mesh>
      {[-0.32, 0, 0.32].map((x, k) => <group key={x} position={[x, 1.3, 0.03 + k * 0.04]} rotation={[0, (k - 1) * 0.5, 0]}>
        <mesh position={[0, 0.37, 0]} material={M.steel}><torusGeometry args={[0.05, 0.005, 4, 12, Math.PI]} /></mesh>
        <mesh><planeGeometry args={[0.5, 0.56]} /><meshStandardMaterial map={tshirtTexture()} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.95} /></mesh>
      </group>)}
      <mesh position={[0, 0.05, 0]} material={M.steel}><boxGeometry args={[1.1, 0.04, 0.4]} /></mesh>
    </group>;
    case 'kilim': return <group>
      <mesh position={[0, 0.95, -0.05]} material={M.wood}><boxGeometry args={[1.4, 1.9, 0.45]} /></mesh>
      {[0.35, 0.8, 1.25].map((y, j) => [-0.32, 0.32].map((x, k) => <mesh key={`${j}${k}`} position={[x, y, 0.18]}><boxGeometry args={[0.56, 0.32, 0.03]} /><meshStandardMaterial map={kilimTexture(j * 2 + k)} roughness={1} /></mesh>))}
      <mesh position={[0, 1.95, 0.25]} rotation={[0, 0, 0]}><planeGeometry args={[1.3, 0.02]} /><meshStandardMaterial color="#5a3a24" /></mesh>
      <mesh position={[0, 1.62, 0.2]}><planeGeometry args={[1.2, 0.6]} /><meshStandardMaterial map={kilimTexture(7)} side={THREE.DoubleSide} roughness={1} /></mesh>
    </group>;
    case 'gise': return <group>
      <mesh position={[0, 0.55, 0.3]} material={M.wood}><boxGeometry args={[1.8, 1.1, 0.6]} /></mesh>
      <mesh position={[0, 1.11, 0.3]} material={M.white}><boxGeometry args={[1.84, 0.03, 0.64]} /></mesh>
      <mesh position={[0.5, 1.25, 0.3]} rotation={[-0.3, 0, 0]} material={M.steel}><boxGeometry args={[0.3, 0.22, 0.02]} /></mesh>
      <mesh position={[0, 1.8, -0.02]}><planeGeometry args={[1.1, 1.5]} /><meshStandardMaterial map={panel!} /></mesh>
    </group>;
    case 'kapi': return <mesh position={[0, 0.015, 0.45]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, 0.9]} /><meshStandardMaterial color={it.to === 'teras' ? '#e9c46a' : '#cfc6b6'} roughness={0.9} /></mesh>;
  }
}
/** 3. kat ortasındaki silindir totem: üstte kule gravürü kavisli sarılı, altta pano */
function Cylinder({ M, panel }: { M: Mats; panel: THREE.Texture }) {
  return <group>
    <mesh position={[0, 1.3, 0]} material={M.white}><cylinderGeometry args={[0.55, 0.55, 2.6, 40]} /></mesh>
    {[0, Math.PI].map((r) => <group key={r} rotation={[0, r, 0]}>
      <mesh position={[0, 1.85, 0]}><cylinderGeometry args={[0.56, 0.56, 1.4, 40, 1, true, -0.75, 1.5]} /><meshStandardMaterial map={engravingTexture(12, 'kule', 512, 528)} roughness={0.85} /></mesh>
      <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.56, 0.56, 0.75, 40, 1, true, -0.55, 1.1]} /><meshStandardMaterial map={panel} roughness={0.8} /></mesh>
    </group>)}
  </group>;
}
/** 2. kat: 4×4 ekrandan video duvarı (Hezârfen, kule tepesinde kanatlarıyla); ekranlar arası ince çerçeve */
function VideoWall({ M }: { M: Mats }) {
  const tex = useMemo(() => { const t = engravingTexture(5, 'hezarfen', 1024, 1056).clone(); t.repeat.set(1, 0.6); t.offset.set(0, 0.32); t.needsUpdate = true; return t; }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return <group>
    <mesh position={[0, 1.6, 0]} material={M.steel}><boxGeometry args={[3.3, 1.9, 0.08]} /></mesh>
    <mesh position={[0, 1.6, 0.045]}><planeGeometry args={[3.2, 1.8]} /><meshBasicMaterial map={tex} color="#fff1dc" toneMapped={false} /></mesh>
    {[1, 2, 3].map((k) => <mesh key={`v${k}`} position={[-1.6 + k * 0.8, 1.6, 0.05]} material={M.steel}><boxGeometry args={[0.012, 1.8, 0.004]} /></mesh>)}
    {[1, 2, 3].map((k) => <mesh key={`h${k}`} position={[0, 0.7 + k * 0.45, 0.05]} material={M.steel}><boxGeometry args={[3.2, 0.012, 0.004]} /></mesh>)}
  </group>;
}
/** Çini kâse ya da vazo (İznik tarzı doku) */
function Bowl({ x, y, s, seed, vase = false }: { x: number; y: number; s: number; seed: number; vase?: boolean }) {
  const geo = useMemo(() => new THREE.LatheGeometry((vase
    ? [[0, 0], [0.06, 0], [0.09, 0.06], [0.1, 0.14], [0.06, 0.24], [0.045, 0.3], [0.06, 0.33]]
    : [[0, 0], [0.05, 0], [0.06, 0.015], [0.13, 0.07], [0.16, 0.1], [0.155, 0.105]]).map(([a, b]) => new THREE.Vector2(a, b)), 28), [vase]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} position={[x, y, 0]} scale={s}><meshStandardMaterial map={iznikTexture(seed)} roughness={0.22} side={THREE.DoubleSide} /></mesh>;
}
/** 7. kat İstanbul maketi: tablada şehir haritası (gerçek kıyı çizgisine göre), küçük binalar, camiler, ortada Galata Kulesi.
 *  Ölçek ~1:970 (3 km çaplı alan 3,1 m tablaya); bina yükseklikleri okunsun diye 2 kat abartılı. */
const MAKET_E = 3000, MAKET_R = 1.55, MK = (2 * MAKET_R) / MAKET_E;
function Maket({ M }: { M: Mats }) {
  const { inst, domes } = useMemo(() => {
    let s = 17; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const geo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
    const inst = new THREE.InstancedMesh(geo, mat, 900), m4 = new THREE.Matrix4(), col = new THREE.Color();
    const tones = ['#f1ebe1', '#e8dccb', '#d9c3a8', '#c98a6c', '#bfb6aa'];
    let k = 0;
    for (let g = 0; g < 6000 && k < 900; g++) {
      const a = r() * TAU, d = Math.sqrt(r()) * (MAKET_R - 0.06), lx = Math.cos(a) * d, lz = Math.sin(a) * d, wx = lx / MK, wz = lz / MK;
      if (d < 0.05 || isWater(wx, wz) || isWater(wx + 20, wz) || isWater(wx, wz + 20)) continue;
      const w = (12 + r() * 14) * MK, dd = (10 + r() * 12) * MK, h = (14 + r() * 18) * MK * 2;
      m4.compose(new THREE.Vector3(lx, 0, lz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 0.6), new THREE.Vector3(w, h, dd));
      inst.setMatrixAt(k, m4); inst.setColorAt(k, col.set(tones[Math.floor(r() * tones.length)])); k++;
    }
    inst.count = k; inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true; inst.computeBoundingSphere();
    const domes = VIEWPOINTS.map((v) => toLocal(v.coord)).map(([x, z]) => [x * MK, z * MK] as const).filter(([x, z]) => Math.hypot(x, z) < MAKET_R - 0.05);
    return { inst, domes };
  }, []);
  useEffect(() => () => { inst.geometry.dispose(); (inst.material as THREE.Material).dispose(); }, [inst]);
  const map = useMemo(() => cityMapTexture(MAKET_E, 1024), []);
  return <group>
    <mesh position={[0, 0.45, 0]} material={M.white}><cylinderGeometry args={[1.6, 1.6, 0.9, 48]} /></mesh>
    <mesh position={[0, 0.04, 0]} material={M.steel}><cylinderGeometry args={[1.56, 1.56, 0.08, 48]} /></mesh>
    <mesh position={[0, 0.905, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[MAKET_R, 64]} /><meshStandardMaterial map={map} roughness={0.7} /></mesh>
    <group position={[0, 0.91, 0]}>
      <primitive object={inst} />
      {domes.map(([x, z], i) => <group key={i} position={[x, 0, z]}>
        <mesh position={[0, 0.03, 0]} material={M.white}><boxGeometry args={[0.07, 0.06, 0.07]} /></mesh>
        <mesh position={[0, 0.06, 0]}><sphereGeometry args={[0.035, 16, 8, 0, TAU, 0, Math.PI / 2]} /><meshStandardMaterial color="#9aa3a8" metalness={0.4} roughness={0.4} /></mesh>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <mesh key={`${a}${b}`} position={[a * 0.05, 0.07, b * 0.05]} material={M.white}><cylinderGeometry args={[0.004, 0.005, 0.14, 6]} /></mesh>)}
      </group>)}
      <mesh position={[0, 0.05, 0]} material={M.white}><cylinderGeometry args={[0.022, 0.024, 0.1, 16]} /></mesh>
      <mesh position={[0, 0.12, 0]}><coneGeometry args={[0.026, 0.05, 16]} /><meshStandardMaterial color="#7f8b90" /></mesh>
    </group>
    <mesh position={[0, 1.25, 0]} material={M.glass}><cylinderGeometry args={[1.62, 1.62, 0.7, 48, 1, true]} /></mesh>
    <mesh position={[0, 1.6, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.steel}><torusGeometry args={[1.62, 0.012, 4, 64]} /></mesh>
    {/* dokunmatik ekranlı beyaz kürsüler */}
    {[0, 2.1, 4.2].map((a) => <group key={a} position={[Math.cos(a) * 1.82, 0, Math.sin(a) * 1.82]} rotation={[0, -a + Math.PI / 2, 0]}>
      <mesh position={[0, 0.5, 0]} material={M.white}><boxGeometry args={[0.36, 1.0, 0.22]} /></mesh>
      <mesh position={[0, 1.04, 0.02]} rotation={[-0.6, 0, 0]} material={M.steel}><boxGeometry args={[0.4, 0.28, 0.03]} /></mesh>
      <mesh position={[0, 1.05, 0.04]} rotation={[-0.6, 0, 0]}><planeGeometry args={[0.34, 0.22]} /><meshBasicMaterial color="#5f8fb0" toneMapped={false} /></mesh>
    </group>)}
  </group>;
}
function Amphora({ x, y, M }: { x: number; y: number; M: Mats }) {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, -0.32], [0.05, -0.3], [0.17, -0.1], [0.19, 0.05], [0.14, 0.2], [0.06, 0.28], [0.07, 0.34], [0, 0.34]].map(([a, b]) => new THREE.Vector2(a, b)), 16), []);
  return <mesh geometry={geo} position={[x, y, 0]} material={M.clay} />;
}
