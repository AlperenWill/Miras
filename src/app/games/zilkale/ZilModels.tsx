/**
 * Zil Kale — 3B modeller: vadi zemini (patika boyalı), Fırtına Deresi, tek kemerli taş köprü, kayalık burunda yıkık halka sur ve ana
 * burç, serender, ahşap köy evi, ladin ormanı (tek InstancedMesh), uzak sırtlar. Ölçüler TEMSİLÎDİR.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bx, gable, groundTex, mountainGeo, stoneTex, weather } from '../shared/scenery';
import { rng, type Tier } from '../shared/walkKit';
import { BOUNDS, BRIDGE, CASTLE, GATE_A, GATE_HALF, HOUSE, RIVER_HALF, SERENDER, TOWER, WALL, WATER_Y, bridgeDeck, bridgeX, pathDist, riverX, terrain } from './site';

const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!;
const angDiff = (a: number, b: number) => Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI);

export interface Mats { stone: THREE.MeshStandardMaterial; rock: THREE.MeshStandardMaterial; wood: THREE.MeshStandardMaterial; roof: THREE.MeshStandardMaterial; dark: THREE.MeshStandardMaterial }
export function useMats(): Mats {
  return useMemo(() => {
    const st = stoneTex('zil-moloz', ['#9a978c', '#8c8a80', '#a5a397', '#7f7e76'], [18, 16], [26, 34]);
    const rk = stoneTex('zil-kaya', ['#6f726a', '#7b7d72', '#666a60'], [60, 50], [100, 120]);
    return {
      stone: weather(new THREE.MeshStandardMaterial({ map: st.map, bumpMap: st.bump, bumpScale: 0.7, roughness: 0.95 })),
      rock: new THREE.MeshStandardMaterial({ map: rk.map, bumpMap: rk.bump, bumpScale: 1, roughness: 0.97 }),
      wood: new THREE.MeshStandardMaterial({ color: '#6b4a31', roughness: 0.85 }),
      roof: new THREE.MeshStandardMaterial({ color: '#5d5f5c', roughness: 0.7, metalness: 0.2 }),
      dark: new THREE.MeshStandardMaterial({ color: '#1f1c18', roughness: 1 }),
    };
  }, []);
}

/** Zemin: arazi ızgarası; yamaç yeşili, patika toprak rengi, dere yatağı çakıl */
export function Ground({ tier }: { tier: Tier }) {
  const geo = useMemo(() => {
    const W = BOUNDS.x1 - BOUNDS.x0 + 160, D = BOUNDS.z1 - BOUNDS.z0 + 160, n = tier === 'low' ? 140 : 220;
    const g = new THREE.PlaneGeometry(W, D, n, n); g.rotateX(-Math.PI / 2); g.translate((BOUNDS.x0 + BOUNDS.x1) / 2, 0, (BOUNDS.z0 + BOUNDS.z1) / 2);
    const p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), c = new THREE.Color();
    const grass = new THREE.Color('#5f7a3c'), moss = new THREE.Color('#47602f'), dirt = new THREE.Color('#8a7356'), bed = new THREE.Color('#7d7b72');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = terrain(x, z); p.setY(i, y);
      c.copy(grass).lerp(moss, Math.sin(x * 0.13) * Math.sin(z * 0.11) * 0.5 + 0.5);
      const pd = pathDist(x, z); if (pd < 1.6) c.lerp(dirt, 1 - Math.max(0, pd - 0.8) / 0.8);
      if (Math.abs(x - riverX(z)) < RIVER_HALF + 1.2) c.copy(bed);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }, [tier]);
  const tex = useMemo(() => groundTex(), []);
  return <mesh geometry={geo} receiveShadow userData={{ noCast: true }}><meshStandardMaterial vertexColors map={tex.map} bumpMap={tex.bump} bumpScale={0.3} roughness={1} /></mesh>;
}

/** Dere: akışa göre kayan köpüklü doku */
export function River() {
  const { geo, tex } = useMemo(() => {
    const g = new THREE.PlaneGeometry(RIVER_HALF * 2 + 1.4, BOUNDS.z1 - BOUNDS.z0 + 160, 8, 120); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + (BOUNDS.z0 + BOUNDS.z1) / 2; p.setX(i, p.getX(i) + riverX(z)); p.setZ(i, z); p.setY(i, WATER_Y); }
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d')!, r = rng(7); x.fillStyle = '#5f7f7c'; x.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(235,245,240,${0.15 + r() * 0.35})`; x.fillRect(r() * 64, r() * 256, 1 + r() * 4, 3 + r() * 16); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 40);
    return { geo: g, tex: t };
  }, []);
  useFrame((_, dt) => { tex.offset.y -= dt * 0.25; });
  return <mesh geometry={geo} userData={{ noCast: true }}><meshStandardMaterial map={tex} roughness={0.18} metalness={0.1} transparent opacity={0.92} /></mesh>;
}

/** Tek kemerli taş köprü: güverte kambur, alttan yarım daire kemer, iki yanda alçak korkuluk */
export function Bridge({ m }: { m: Mats }) {
  const { body, rails } = useMemo(() => {
    const H = BRIDGE.half, span = RIVER_HALF + 0.6, top = (x: number) => bridgeDeck(x + bridgeX()) - 0.02, s = new THREE.Shape();
    s.moveTo(-H - 0.6, -2.4); for (let i = 0; i <= 30; i++) { const x = -H + (2 * H * i) / 30; s.lineTo(x, top(x)); } s.lineTo(H + 0.6, -2.4);
    const crown = top(0) - 0.75; for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI; s.lineTo(Math.cos(t) * span, WATER_Y - 0.6 + (crown - WATER_Y + 0.6) * Math.sin(t)); }
    s.closePath();
    const b = new THREE.ExtrudeGeometry(s, { depth: BRIDGE.width, bevelEnabled: false }); b.translate(0, 0, -BRIDGE.width / 2);
    const uv = b.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.5, uv.getY(i) / 2.5);
    const parts: THREE.BufferGeometry[] = [];
    for (const side of [-1, 1]) for (let i = 0; i < 16; i++) { const x0 = -H + (2 * H * i) / 16, x1 = x0 + (2 * H) / 16, xm = (x0 + x1) / 2, y = top(xm), seg = bx(x1 - x0 + 0.05, 0.55, 0.28, 1.5);
      seg.rotateZ(Math.atan2(top(x1) - top(x0), x1 - x0)); seg.translate(xm, y + 0.27, side * (BRIDGE.width / 2 - 0.14)); parts.push(seg); }
    return { body: b, rails: merge(parts) };
  }, []);
  return <group position={[bridgeX(), 0, BRIDGE.z]}>
    <mesh geometry={body} material={m.stone} castShadow receiveShadow />
    <mesh geometry={rails} material={m.stone} castShadow />
  </group>;
}

/** Kale: kayalık taban, yer yer yıkık halka sur (kapı patikaya bakar), köşe burçları, mazgallı ana burç */
export function Castle({ m }: { m: Mats }) {
  const { walls, tower, slits, rock } = useMemo(() => {
    const r = rng(31), p: THREE.BufferGeometry[] = [], R = WALL.r, T = WALL.t, Y = CASTLE.top, n = 64;
    for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2; if (angDiff(am, GATE_A) < GATE_HALF) continue;
      const ruin = Math.sin(am * 3 + 1) > 0.55 ? 0.45 + r() * 0.2 : 0.9 + r() * 0.1, h = WALL.h * ruin + 2, len = R * (a1 - a0) + 0.06, b = bx(T, h, len, 2.5);
      b.rotateY(-am); b.translate(CASTLE.x + Math.cos(am) * (R + T / 2), Y + h / 2 - 2, CASTLE.z + Math.sin(am) * (R + T / 2)); p.push(b);
      if (ruin > 0.8 && i % 2 === 0) { const c = bx(T * 0.6, 0.9, len * 0.55, 1.5); c.rotateY(-am); c.translate(CASTLE.x + Math.cos(am) * (R + T * 0.7), Y + h - 2 + 0.45, CASTLE.z + Math.sin(am) * (R + T * 0.7)); p.push(c); } }
    for (const s of [-1, 1]) { const a = GATE_A + s * (GATE_HALF + 0.12), t = new THREE.CylinderGeometry(2, 2.3, WALL.h + 4, 14); t.translate(CASTLE.x + Math.cos(a) * (R + T), Y + (WALL.h + 4) / 2 - 2, CASTLE.z + Math.sin(a) * (R + T)); p.push(t); }
    const tw = TOWER.w, tp: THREE.BufferGeometry[] = [bx(tw, TOWER.h + 2, tw, 2.5).translate(TOWER.x, Y + TOWER.h / 2 - 1, TOWER.z)];
    for (let k = 0; k < 4; k++) for (let j = -1; j <= 1; j++) { const c = bx(1, 1, 1, 1), a = (k * Math.PI) / 2; c.translate(Math.cos(a) * (tw / 2 - 0.5) + (k % 2 ? j * 2 : 0), 0, Math.sin(a) * (tw / 2 - 0.5) + (k % 2 ? 0 : j * 2)); c.translate(TOWER.x, Y + TOWER.h + 0.5, TOWER.z); tp.push(c); }
    const sl: THREE.BufferGeometry[] = []; for (const hy of [5, 9.5]) for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, w = new THREE.PlaneGeometry(0.35, 1.3); w.rotateY(Math.PI / 2 - a); w.translate(TOWER.x + Math.cos(a) * (tw / 2 + 0.02), Y + hy, TOWER.z + Math.sin(a) * (tw / 2 + 0.02)); sl.push(w); }
    const rk: THREE.BufferGeometry[] = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.4, d = CASTLE.plat + 1 + r() * 4, s = new THREE.DodecahedronGeometry(3 + r() * 3, 0); s.scale(1.2, 0.8, 1); s.translate(CASTLE.x + Math.cos(a) * d, terrain(CASTLE.x + Math.cos(a) * d, CASTLE.z + Math.sin(a) * d) + 0.5, CASTLE.z + Math.sin(a) * d); if (angDiff(a, GATE_A) > 0.5) rk.push(s); }
    return { walls: merge(p), tower: merge(tp), slits: merge(sl), rock: merge(rk) };
  }, []);
  return <group>
    <mesh geometry={walls} material={m.stone} castShadow receiveShadow />
    <mesh geometry={tower} material={m.stone} castShadow receiveShadow />
    <mesh geometry={slits} material={m.dark} />
    <mesh geometry={rock} material={m.rock} castShadow receiveShadow />
  </group>;
}

/** Serender (ayaklı ahşap ambar) ve taş zeminli ahşap köy evi */
export function Village({ m }: { m: Mats }) {
  const sy = terrain(SERENDER[0], SERENDER[1]), hy = terrain(HOUSE[0], HOUSE[1]);
  const legs = useMemo(() => merge([-1, 1].flatMap((a) => [-1, 1].map((b) => new THREE.CylinderGeometry(0.12, 0.14, 1.6, 6).translate(a * 1.1, 0.8, b * 0.9)))), []);
  const caps = useMemo(() => merge([-1, 1].flatMap((a) => [-1, 1].map((b) => new THREE.CylinderGeometry(0.35, 0.35, 0.08, 10).translate(a * 1.1, 1.62, b * 0.9)))), []);
  return <group>
    <group position={[SERENDER[0], sy, SERENDER[1]]} rotation-y={0.3}>
      <mesh geometry={legs} material={m.wood} castShadow />
      <mesh geometry={caps} material={m.stone} castShadow />
      <mesh position={[0, 2.5, 0]} material={m.wood} castShadow><boxGeometry args={[2.8, 1.7, 2.3]} /></mesh>
      <mesh position={[0, 3.35, 0]} rotation-y={Math.PI / 2} material={m.roof} castShadow><primitive object={gable(3.2, 1.1, 3.4)} attach="geometry" /></mesh>
    </group>
    <group position={[HOUSE[0], hy, HOUSE[1]]} rotation-y={-0.15}>
      <mesh position={[0, 1.4, 0]} material={m.stone} castShadow receiveShadow><boxGeometry args={[8, 2.8, 6]} /></mesh>
      <mesh position={[0, 4.2, 0]} material={m.wood} castShadow><boxGeometry args={[8.4, 2.8, 6.4]} /></mesh>
      {[-2.5, 0, 2.5].map((x) => <mesh key={x} position={[x, 4.3, 3.22]} material={m.dark}><planeGeometry args={[0.9, 1.1]} /></mesh>)}
      <mesh position={[0, 5.6, 0]} rotation-y={Math.PI / 2} material={m.roof} castShadow><primitive object={gable(7.6, 2, 9.6)} attach="geometry" /></mesh>
    </group>
  </group>;
}

/** Ladin ormanı: tek InstancedMesh (gövde + üç kat koni, köşe renkli); dereden, patikadan ve kaleden uzak */
export function Forest({ tier }: { tier: Tier }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { geo, list } = useMemo(() => {
    const parts = [new THREE.CylinderGeometry(0.18, 0.25, 2, 5).translate(0, 1, 0), ...[0, 1, 2].map((k) => new THREE.ConeGeometry(1.9 - k * 0.5, 3.2 - k * 0.5, 7).translate(0, 2.6 + k * 2, 0))];
    const g = merge(parts), col = new Float32Array(g.attributes.position.count * 3), c = new THREE.Color(), trunk = new THREE.Color('#4a3424'), leaf = new THREE.Color('#25412a');
    const nTrunk = parts[0].toNonIndexed().attributes.position.count; for (let i = 0; i < col.length / 3; i++) { c.copy(i < nTrunk ? trunk : leaf).offsetHSL(0, 0, (g.attributes.position.getY(i) - 4) * 0.012); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const r = rng(17), out: [number, number, number, number][] = [], want = tier === 'high' ? 900 : tier === 'medium' ? 600 : 340;
    for (let i = 0; out.length < want && i < want * 8; i++) {
      const x = BOUNDS.x0 - 60 + r() * (BOUNDS.x1 - BOUNDS.x0 + 120), z = BOUNDS.z0 - 60 + r() * (BOUNDS.z1 - BOUNDS.z0 + 120);
      if (Math.abs(x - riverX(z)) < RIVER_HALF + 3 || pathDist(x, z) < 3.2 || Math.hypot(x - CASTLE.x, z - CASTLE.z) < CASTLE.plat + 6) continue;
      if (Math.hypot(x - SERENDER[0], z - SERENDER[1]) < 6 || Math.hypot(x - HOUSE[0], z - HOUSE[1]) < 9) continue;
      if (x > riverX(z) && x - riverX(z) < 30 && z > 0 && r() < 0.8) continue;   // köy çayırı seyrek
      out.push([x, terrain(x, z) - 0.2, z, 0.7 + r() * 0.8]);
    }
    return { geo: g, list: out };
  }, [tier]);
  useEffect(() => { const msh = ref.current; if (!msh) return; const o = new THREE.Object3D(); list.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.scale.set(s, s * (0.9 + (i % 5) * 0.06), s); o.rotation.y = i; o.updateMatrix(); msh.setMatrixAt(i, o.matrix); }); msh.instanceMatrix.needsUpdate = true; msh.computeBoundingSphere(); }, [list]);
  return <instancedMesh key={tier} ref={ref} args={[geo, undefined, list.length]} castShadow={tier === 'high'} receiveShadow><meshStandardMaterial vertexColors roughness={0.9} /></instancedMesh>;
}

/** Uzak sırtlar: sis açılınca görünür (Kaçkar eteği temsilî) */
export function Mountains() {
  const geo = useMemo(() => { const r = rng(5), parts: THREE.BufferGeometry[] = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + r() * 0.2, d = 380 + r() * 160, g = mountainGeo(120 + r() * 80, 110 + r() * 110, 40 + i, 0.78, '#4c5e45'); g.translate(Math.cos(a) * d, -10, Math.sin(a) * d); parts.push(g); } return merge(parts); }, []);
  return <mesh geometry={geo} userData={{ noCast: true }}><meshStandardMaterial vertexColors roughness={1} /></mesh>;
}
