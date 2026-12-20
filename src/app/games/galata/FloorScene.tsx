/**
 * Kule içi bir kat (floors.ts). Fotoğraflardaki ortak dil: moloz taş duvar (üst katlarda beyaz sıva), tuğla kemerli derin
 * pencere nişleri, açık meşe parke, duvar dibinde beyaz çakıl, beyaz tavanda spot rayı, altın renkli iki asansör kapısı.
 * Oda yuvarlak çizilir ve eşyalar temsilîdir (bkz. floors.ts).
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ELEVATOR_ANGLE, ROOM_H, ROOM_R, WALL_ITEM_R, floorDef, itemPos, type FloorDef, type FloorItem } from './floors';
import { brickMaterial, infoPanelTexture, plaqueTexture, rubbleMaterial, windowViewTexture } from './interiorTextures';

const TAU = Math.PI * 2;
let parquetCache: THREE.CanvasTexture | null = null;
function parquet() {
  if (parquetCache) return parquetCache;
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d')!;
  let seed = 3; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < 8; row++) {
    let x = -r() * 200;
    while (x < 512) { const w = 160 + r() * 260, v = r() * 22;
      g.fillStyle = `rgb(${196 + v},${150 + v * 0.8},${98 + v * 0.5})`; g.fillRect(x, row * 64, w, 64);
      for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(120,80,40,${0.08 + r() * 0.1})`; g.lineWidth = 1; g.beginPath(); const yy = row * 64 + r() * 64; g.moveTo(x, yy); g.bezierCurveTo(x + w * 0.3, yy + (r() - 0.5) * 10, x + w * 0.6, yy + (r() - 0.5) * 10, x + w, yy); g.stroke(); }
      g.fillStyle = 'rgba(70,45,20,.35)'; g.fillRect(x, row * 64, 2, 64); x += w; }
    g.fillStyle = 'rgba(70,45,20,.3)'; g.fillRect(0, row * 64, 512, 2);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 1.6, 1 / 1.6); t.anisotropy = 8;
  return (parquetCache = t);
}
function screenTexture(kind: 'hezarfen' | 'harita' | 'kule') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 288; const g = c.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, 288); sky.addColorStop(0, '#9cc4e4'); sky.addColorStop(1, '#e6eef2'); g.fillStyle = sky; g.fillRect(0, 0, 512, 288);
  if (kind === 'hezarfen') {
    g.fillStyle = '#7f9aa3'; g.fillRect(0, 210, 512, 78); g.fillStyle = '#5d8a4d'; g.fillRect(0, 196, 512, 18);
    g.fillStyle = '#c9d3d0'; g.beginPath(); g.ellipse(380, 120, 120, 80, 0, Math.PI, 0); g.fill(); g.fillRect(260, 120, 240, 110);
    g.fillStyle = '#e7e2d6'; g.beginPath(); g.moveTo(150, 140); g.lineTo(40, 70); g.lineTo(60, 160); g.closePath(); g.fill(); g.beginPath(); g.moveTo(170, 140); g.lineTo(290, 60); g.lineTo(270, 160); g.closePath(); g.fill();
    g.fillStyle = '#3c3a36'; g.fillRect(152, 120, 18, 62); g.beginPath(); g.arc(161, 112, 9, 0, TAU); g.fill(); g.fillStyle = '#6b4a2a'; g.fillRect(120, 182, 110, 8);
  } else if (kind === 'harita') {
    g.fillStyle = '#d8cfb8'; g.fillRect(0, 0, 512, 288); g.strokeStyle = '#6e9bbf'; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 210); g.bezierCurveTo(180, 160, 260, 120, 512, 40); g.stroke();
    g.strokeStyle = '#c2453a'; g.lineWidth = 5; g.beginPath(); g.moveTo(320, 250); g.bezierCurveTo(240, 230, 230, 170, 270, 140); g.stroke();
  } else {
    g.fillStyle = '#c8b89c'; g.fillRect(200, 60, 110, 228); g.fillStyle = '#7f8b90'; g.beginPath(); g.moveTo(190, 64); g.lineTo(255, 0); g.lineTo(320, 64); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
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

export function FloorScene({ floor, near }: { floor: number; near: string | null }) {
  const f = floorDef(floor);
  const { scene } = useThree();
  useEffect(() => { scene.background = new THREE.Color('#f2eee7'); scene.fog = null; return () => { scene.background = null; }; }, [scene]);
  const M = useMemo(() => {
    const plaster = new THREE.MeshStandardMaterial({ color: '#f1ede6', roughness: 0.95, side: THREE.BackSide });
    const wall = f.plaster ? plaster : rubbleMaterial('#ffffff', THREE.BackSide);
    return {
      wall, plaster, front: new THREE.MeshStandardMaterial({ color: '#f1ede6', roughness: 0.9 }),
      brick: brickMaterial('#ffffff', THREE.DoubleSide), floor: new THREE.MeshStandardMaterial({ map: parquet(), roughness: 0.55 }),
      ceil: new THREE.MeshStandardMaterial({ color: '#f7f5f0', roughness: 1, side: THREE.BackSide }),
      gold: new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.28, metalness: 0.85 }),
      steel: new THREE.MeshStandardMaterial({ color: '#2a2b2d', roughness: 0.45, metalness: 0.6 }),
      white: new THREE.MeshStandardMaterial({ color: '#efece6', roughness: 0.6 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#e8f2f4', roughness: 0.05, transmission: 0.9, transparent: true, opacity: 0.25, depthWrite: false }),
      wood: new THREE.MeshStandardMaterial({ color: '#c99a62', roughness: 0.6 }),
      gravel: new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: 1 }),
      view: new THREE.MeshBasicMaterial({ map: windowViewTexture(), toneMapped: false }),
      frame: new THREE.MeshStandardMaterial({ color: '#2f4a3c', roughness: 0.5 }),
      clay: new THREE.MeshStandardMaterial({ color: '#b9774a', roughness: 0.9 }),
      iron: new THREE.MeshStandardMaterial({ color: '#4b3a2e', roughness: 0.7, metalness: 0.5 }),
      red: new THREE.MeshStandardMaterial({ color: '#c2312b', roughness: 0.8 }),
      hl: new THREE.MeshBasicMaterial({ color: '#f2b84b', transparent: true, opacity: 0.85 }),
    };
  }, [f.plaster]);
  const walls = useMemo(() => {
    const g = new THREE.CylinderGeometry(ROOM_R, ROOM_R, ROOM_H, 64, 1, true), uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * TAU * ROOM_R, uv.getY(i) * ROOM_H);
    return g;
  }, []);
  const winAngles = useMemo(() => {
    const out: number[] = []; const free = (a: number) => [ELEVATOR_ANGLE, ...f.items.filter((i) => i.angle !== undefined).map((i) => i.angle!)].every((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) > 0.55);
    if (f.n === 8) { for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU + 0.31; if (free(a) || f.items.some((i) => i.kind === 'kapi' && Math.abs(i.angle! - a) < 0.2)) out.push(a); } return out; }
    for (let k = 0; k < 24 && out.length < f.windows; k++) { const a = 0.95 + k * 1.37; if (free(a)) out.push(a % TAU); }
    return out;
  }, [f]);

  return (
    <group>
      <hemisphereLight args={['#fffaf0', '#b89670', 0.9]} />
      <ambientLight intensity={0.25} />
      {[[-1.8, -1.2], [1.8, 1.4]].map(([x, z], i) => <pointLight key={i} position={[x, ROOM_H - 0.4, z]} intensity={9} distance={12} decay={1.6} color="#ffe6c4" />)}
      {/* zemin, çakıl şeridi, duvar, tavan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor}><circleGeometry args={[ROOM_R, 64]} /></mesh>
      {!f.plaster && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={M.gravel}><ringGeometry args={[ROOM_R - 0.22, ROOM_R, 64]} /></mesh>}
      {f.plaster && <mesh position={[0, 0.09, 0]} material={M.wood}><cylinderGeometry args={[ROOM_R - 0.02, ROOM_R - 0.02, 0.18, 64, 1, true]} /></mesh>}
      <mesh geometry={walls} material={M.wall} position={[0, ROOM_H / 2, 0]} />
      {f.n === 8
        ? <mesh position={[0, ROOM_H, 0]} material={M.ceil}><sphereGeometry args={[ROOM_R, 48, 16, 0, TAU, 0, Math.PI / 2]} /></mesh>
        : <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_H, 0]} material={M.ceil}><circleGeometry args={[ROOM_R, 64]} /></mesh>}
      {/* spot rayı */}
      <mesh position={[0, ROOM_H - 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.steel}><torusGeometry args={[ROOM_R - 1.6, 0.025, 6, 64]} /></mesh>
      {f.n === 8 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><circleGeometry args={[1.2, 32]} /><meshStandardMaterial color="#8a7a66" roughness={0.6} /></mesh>}
      {f.n === 8 && Array.from({ length: 16 }, (_, k) => <mesh key={k} rotation={[-Math.PI / 2, 0, (k / 16) * TAU]} position={[0, 0.014, 0]}><circleGeometry args={[k % 2 ? 0.7 : 1.15, 3, -0.08, 0.16]} /><meshStandardMaterial color={k % 2 ? '#c9b48e' : '#4a3a2c'} /></mesh>)}
      {winAngles.map((a) => <Window key={a} a={a} M={M} big={f.plaster} door={f.n === 8} />)}
      <Elevator M={M} />
      <Wall a={ELEVATOR_ANGLE + 0.55} r={ROOM_R - 0.45}><Totem n={f.n} M={M} /></Wall>
      {f.items.map((it) => <Item key={it.id} it={it} f={f} M={M} hot={near === it.id} />)}
      <Bench M={M} a={ELEVATOR_ANGLE + Math.PI + 0.8} />
    </group>
  );
}
type Mats = Record<'plaster' | 'front' | 'brick' | 'floor' | 'ceil' | 'gold' | 'steel' | 'white' | 'glass' | 'wood' | 'gravel' | 'view' | 'frame' | 'clay' | 'iron' | 'red' | 'hl' | 'wall', THREE.Material>;

/** Derin, tuğla kemerli pencere nişi (alt katlar) ya da beyaz sıvalı büyük kemer pencere / balkon kapısı (üst katlar) */
function Window({ a, M, big, door }: { a: number; M: Mats; big: boolean; door: boolean }) {
  const w = door ? 1.2 : big ? 1.15 : 0.9, sill = door ? 0 : big ? 0.55 : 0.9, h = door ? 2.7 : big ? 2.5 : 1.6;
  return (
    <Wall a={a} r={ROOM_R - 0.02}>
      <mesh position={[0, sill + h / 2, -0.01]} material={M.view}><planeGeometry args={[w, h]} /></mesh>
      <mesh position={[0, sill + h, -0.01]} material={M.view}><circleGeometry args={[w / 2, 20, 0, Math.PI]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 + 0.03), sill + h / 2, 0]} material={M.frame}><boxGeometry args={[0.06, h, 0.06]} /></mesh>)}
      <mesh position={[0, sill + h, 0]} material={M.frame}><torusGeometry args={[w / 2 + 0.03, 0.03, 6, 20, Math.PI]} /></mesh>
      {!door && <mesh position={[0, sill + h * 0.55, 0.005]} material={M.frame}><boxGeometry args={[w, 0.04, 0.03]} /></mesh>}
      {!big && <mesh position={[0, sill + h, 0.04]} material={M.brick}><torusGeometry args={[w / 2 + 0.22, 0.16, 6, 18, Math.PI]} /></mesh>}
      {door && <group position={[0, 0, -0.25]}>
        {Array.from({ length: 7 }, (_, k) => <mesh key={k} position={[-0.6 + k * 0.2, 0.5, 0]} material={M.steel}><torusGeometry args={[0.09, 0.012, 5, 10]} /></mesh>)}
        <mesh position={[0, 1.0, 0]} material={M.steel}><boxGeometry args={[1.3, 0.04, 0.04]} /></mesh>
      </group>}
    </Wall>
  );
}
function Elevator({ M }: { M: Mats }) {
  return (
    <Wall a={ELEVATOR_ANGLE} r={ROOM_R - 0.25}>
      <mesh position={[0, 1.6, -0.02]} material={M.front}><boxGeometry args={[3.4, 3.2, 0.3]} /></mesh>
      {[-0.8, 0.8].map((x) => <group key={x} position={[x, 0, 0.16]}>
        <mesh position={[0, 1.1, 0]} material={M.gold}><boxGeometry args={[1.0, 2.2, 0.04]} /></mesh>
        <mesh position={[0, 1.1, 0.025]} material={M.steel}><boxGeometry args={[0.012, 2.2, 0.01]} /></mesh>
        <mesh position={[0, 2.38, 0.02]} material={M.steel}><boxGeometry args={[0.18, 0.12, 0.02]} /></mesh>
      </group>)}
      <mesh position={[0, 1.2, 0.18]} material={M.steel}><boxGeometry args={[0.1, 0.22, 0.03]} /></mesh>
    </Wall>
  );
}
function Totem({ n, M }: { n: number; M: Mats }) {
  const tex = useMemo(() => totemTexture(n), [n]);
  return <group rotation={[-0.08, 0, 0]}><mesh position={[0, 0.95, 0]}><planeGeometry args={[0.6, 1.8]} /><meshStandardMaterial map={tex} transparent roughness={0.3} side={THREE.DoubleSide} /></mesh><mesh position={[0, 0.03, 0.1]} material={M.glass}><boxGeometry args={[0.62, 0.06, 0.3]} /></mesh></group>;
}
function Bench({ M, a }: { M: Mats; a: number }) {
  return <Wall a={a} r={ROOM_R - 1.1}><mesh position={[0, 0.42, 0]} material={M.wood}><boxGeometry args={[1.5, 0.06, 0.42]} /></mesh>{[-0.7, 0, 0.7].map((x) => <mesh key={x} position={[x, 0.2, 0]} material={M.wood}><boxGeometry args={[0.05, 0.4, 0.42]} /></mesh>)}</Wall>;
}

function Item({ it, f, M, hot }: { it: FloorItem; f: FloorDef; M: Mats; hot: boolean }) {
  const [px, pz] = itemPos(it);
  const body = <ItemBody it={it} f={f} M={M} />;
  const ring = hot && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, it.at ? 0 : 0.6]} material={M.hl}><ringGeometry args={[0.7, 0.78, 40]} /></mesh>;
  if (it.at) return <group position={[px, 0, pz]}>{body}{ring}</group>;
  return <Wall a={it.angle!} r={it.kind === 'kapi' ? ROOM_R - 0.05 : WALL_ITEM_R}>{body}{ring}</Wall>;
}
function ItemBody({ it, f, M }: { it: FloorItem; f: FloorDef; M: Mats }) {
  const panel = useMemo(() => (it.kind === 'pano' || it.kind === 'masa' || it.kind === 'gise') && it.text ? infoPanelTexture(it.name, `Galata Kulesi · ${f.n}. kat`, it.text.slice(0, 220)) : null, [it, f.n]);
  const plaque = useMemo(() => (it.kind === 'kitabe' ? plaqueTexture(it.id.length * 7) : null), [it]);
  const screen = useMemo(() => (it.kind === 'ekran' ? screenTexture('hezarfen') : it.kind === 'zincir' ? screenTexture('harita') : null), [it]);
  switch (it.kind) {
    case 'pano': return it.at
      ? <group><mesh position={[0, 1.3, 0]} material={M.white}><cylinderGeometry args={[0.55, 0.55, 2.6, 32]} /></mesh><mesh position={[0, 1.4, 0.56]}><planeGeometry args={[0.8, 1.1]} /><meshStandardMaterial map={panel!} /></mesh></group>
      : <group><mesh position={[0, 1.5, 0.02]}><planeGeometry args={[1.1, 1.5]} /><meshStandardMaterial map={panel!} roughness={0.8} /></mesh><mesh position={[0, 1.5, 0]} material={M.steel}><boxGeometry args={[1.16, 1.56, 0.02]} /></mesh></group>;
    case 'kitabe': return <group><mesh position={[0, 1.15, 0]} material={M.white}><boxGeometry args={[1.3, 2.3, 0.25]} /></mesh><mesh position={[0, 1.65, 0.16]}><boxGeometry args={[1.1, 0.8, 0.08]} /><meshStandardMaterial map={plaque!} roughness={0.85} /></mesh><mesh position={[0, 1.05, 0.2]} rotation={[-0.5, 0, 0]} material={M.steel}><boxGeometry args={[0.55, 0.18, 0.02]} /></mesh></group>;
    case 'amfora': return <group>
      <mesh position={[0, 1.2, -0.2]} material={M.brick}><torusGeometry args={[0.85, 0.16, 6, 18, Math.PI]} /></mesh>
      <mesh position={[0, 1.0, -0.1]} material={M.steel}><boxGeometry args={[0.05, 2.0, 0.05]} /></mesh>
      <mesh position={[0, 1.15, -0.1]} material={M.steel}><boxGeometry args={[1.2, 0.04, 0.04]} /></mesh>
      {[[-0.45, 1.5], [0.45, 1.5], [0, 1.4], [-0.45, 0.8], [0.45, 0.8]].map(([x, y], k) => <Amphora key={k} x={x} y={y} M={M} />)}
    </group>;
    case 'zincir': return <group>
      <mesh position={[0, 1.8, 0.02]}><planeGeometry args={[1.6, 0.9]} /><meshBasicMaterial map={screen!} toneMapped={false} /></mesh>
      {Array.from({ length: 11 }, (_, k) => <mesh key={k} position={[-1.2 + k * 0.24, 0.06, 0.6 + Math.sin(k) * 0.15]} rotation={[k % 2 ? Math.PI / 2 : 0, 0, k % 2 ? 0 : Math.PI / 2]} material={M.iron}><torusGeometry args={[0.13, 0.035, 6, 14]} /></mesh>)}
    </group>;
    case 'ekran': return <group><mesh position={[0, 1.6, 0.05]}><planeGeometry args={[3.2, 1.8]} /><meshBasicMaterial map={screen!} toneMapped={false} /></mesh>
      {[1, 2, 3].map((k) => <mesh key={k} position={[-1.6 + k * 0.8, 1.6, 0.06]} material={M.steel}><boxGeometry args={[0.01, 1.8, 0.005]} /></mesh>)}
      <mesh position={[0, 1.6, 0]} material={M.steel}><boxGeometry args={[3.3, 1.9, 0.08]} /></mesh></group>;
    case 'masa': return <group>
      <mesh position={[0, 0.45, it.at ? 0 : 0.3]} material={M.white}><boxGeometry args={[it.at ? 1.4 : 2.4, 0.9, 0.7]} /></mesh>
      {it.at ? <mesh position={[0, 0.91, 0]} material={M.red}><boxGeometry args={[1.0, 0.02, 0.5]} /></mesh>
        : <><mesh position={[0, 1.6, -0.05]}><planeGeometry args={[1.4, 1.3]} /><meshStandardMaterial map={panel!} /></mesh>
          <mesh position={[0.3, 1.1, 0.3]} material={M.glass}><boxGeometry args={[0.6, 0.4, 0.4]} /></mesh>
          <mesh position={[0.3, 1.0, 0.3]} rotation={[0, 0, 0.3]} material={M.gold}><torusGeometry args={[0.12, 0.015, 6, 20]} /></mesh>
          <mesh position={[-0.6, 0.98, 0.35]} rotation={[-0.4, 0, 0]} material={M.wood}><cylinderGeometry args={[0.12, 0.12, 0.03, 20]} /></mesh></>}
    </group>;
    case 'vitrin': return <group>
      <mesh position={[0, 0.45, 0]} material={M.white}><boxGeometry args={[0.8, 0.9, 0.6]} /></mesh>
      <mesh position={[0, 1.4, 0]} material={M.glass}><boxGeometry args={[0.78, 1.0, 0.58]} /></mesh>
      <mesh position={[0, 1.92, 0]} material={M.white}><boxGeometry args={[0.82, 0.06, 0.62]} /></mesh>
      <mesh position={[-0.15, 1.0, 0]} material={M.clay}><sphereGeometry args={[0.13, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2]} /></mesh>
      <mesh position={[0.18, 1.12, -0.1]} rotation={[1.2, 0, 0]} material={M.clay}><cylinderGeometry args={[0.16, 0.12, 0.03, 20]} /></mesh>
    </group>;
    case 'maket': return <group>
      <mesh position={[0, 0.45, 0]} material={M.steel}><cylinderGeometry args={[1.6, 1.6, 0.9, 40]} /></mesh>
      <mesh position={[0, 0.91, 0]}><cylinderGeometry args={[1.58, 1.58, 0.02, 40]} /><meshStandardMaterial color="#cdbb9a" /></mesh>
      <mesh position={[0.2, 0.925, 0.3]} rotation={[-Math.PI / 2, 0, 0.4]}><planeGeometry args={[2.4, 0.18]} /><meshStandardMaterial color="#7aa4c2" /></mesh>
      {Array.from({ length: 70 }, (_, k) => { const a = k * 2.4, r = 0.25 + ((k * 37) % 100) / 100 * 1.2, h = 0.03 + ((k * 13) % 7) * 0.012; return <mesh key={k} position={[Math.cos(a) * r, 0.92 + h / 2, Math.sin(a) * r]} material={M.white}><boxGeometry args={[0.07, h, 0.07]} /></mesh>; })}
      <mesh position={[0, 1.25, 0]} material={M.glass}><cylinderGeometry args={[1.62, 1.62, 0.7, 40, 1, true]} /></mesh>
      {[0, 2.1, 4.2].map((a) => <mesh key={a} position={[Math.cos(a) * 1.75, 0.9, Math.sin(a) * 1.75]} rotation={[0, -a + Math.PI / 2, 0]} material={M.red}><boxGeometry args={[0.3, 0.4, 0.06]} /></mesh>)}
    </group>;
    case 'gravur': return <group>
      <mesh position={[0, 1.55, -0.05]} material={M.wood}><boxGeometry args={[2.2, 1.9, 0.06]} /></mesh>
      {[[-0.6, 1.9], [0, 1.95], [0.6, 1.85], [-0.4, 1.2], [0.4, 1.2]].map(([x, y], k) => <group key={k} position={[x, y, 0]}><mesh material={M.frame}><boxGeometry args={[0.46, 0.56, 0.03]} /></mesh><mesh position={[0, 0, 0.02]}><planeGeometry args={[0.38, 0.48]} /><meshStandardMaterial color={k % 2 ? '#d8cdb5' : '#cfc5ad'} /></mesh><mesh position={[0, -0.02, 0.025]}><planeGeometry args={[0.14, 0.34]} /><meshStandardMaterial color="#6b5f50" /></mesh></group>)}
    </group>;
    case 'raf': return <group>
      {[0.1, 0.6, 1.1, 1.6].map((y) => <mesh key={y} position={[0, y, 0]} material={M.wood}><boxGeometry args={[1.8, 0.04, 0.4]} /></mesh>)}
      {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 0.85, 0]} material={M.steel}><boxGeometry args={[0.04, 1.7, 0.4]} /></mesh>)}
      {Array.from({ length: 10 }, (_, k) => <mesh key={k} position={[-0.7 + (k % 5) * 0.35, 0.72 + Math.floor(k / 5) * 0.5, 0]} material={k % 3 ? M.clay : M.white}><cylinderGeometry args={[0.08, 0.07, 0.2, 12]} /></mesh>)}
    </group>;
    case 'aski': return <group>
      <mesh position={[0, 0.9, 0]} material={M.steel}><boxGeometry args={[0.04, 1.8, 0.04]} /></mesh>
      <mesh position={[0, 1.75, 0]} material={M.steel}><boxGeometry args={[0.9, 0.03, 0.03]} /></mesh>
      {[-0.25, 0, 0.25].map((x) => <mesh key={x} position={[x, 1.38, 0.02]} material={M.red}><boxGeometry args={[0.5, 0.65, 0.03]} /></mesh>)}
      <mesh position={[0, 0.35, 0]} material={M.red}><boxGeometry args={[0.5, 0.5, 0.4]} /></mesh>
    </group>;
    case 'kilim': return <group>
      <mesh position={[0, 0.95, 0]} material={M.wood}><boxGeometry args={[1.3, 1.9, 0.5]} /></mesh>
      {[-0.3, 0.3].map((x, k) => <mesh key={x} position={[x, 1.2, 0.27]}><planeGeometry args={[0.5, 1.0]} /><meshStandardMaterial color={k ? '#b23a2e' : '#2f5f7a'} roughness={1} /></mesh>)}
    </group>;
    case 'gise': return <group><mesh position={[0, 0.55, 0.3]} material={M.wood}><boxGeometry args={[1.8, 1.1, 0.6]} /></mesh><mesh position={[0, 1.7, -0.02]}><planeGeometry args={[1.1, 1.5]} /><meshStandardMaterial map={panel!} /></mesh></group>;
    case 'kapi': return <group>
      <mesh position={[0, 1.3, -0.02]} material={M.view}><planeGeometry args={[1.3, 2.6]} /></mesh>
      <mesh position={[0, 2.6, -0.02]} material={M.view}><circleGeometry args={[0.65, 20, 0, Math.PI]} /></mesh>
      <mesh position={[0, 2.6, 0.02]} material={M.frame}><torusGeometry args={[0.68, 0.04, 6, 20, Math.PI]} /></mesh>
      {[-0.68, 0.68].map((x) => <mesh key={x} position={[x, 1.3, 0.02]} material={M.frame}><boxGeometry args={[0.07, 2.6, 0.07]} /></mesh>)}
      <mesh position={[0, 0.02, 0.3]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.3, 0.6]} /><meshStandardMaterial color={it.to === 'teras' ? '#e9c46a' : '#cfc6b6'} /></mesh>
    </group>;
  }
}
function Amphora({ x, y, M }: { x: number; y: number; M: Mats }) {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, -0.32], [0.05, -0.3], [0.17, -0.1], [0.19, 0.05], [0.14, 0.2], [0.06, 0.28], [0.07, 0.34], [0, 0.34]].map(([a, b]) => new THREE.Vector2(a, b)), 16), []);
  return <mesh geometry={geo} position={[x, y, 0]} material={M.clay} />;
}
