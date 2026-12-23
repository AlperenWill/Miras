/**
 * 7. kat maketinin şehri: terastaki gerçek binaların (galata-binalar.bin, Overture/OSM) 1:960 küçültülmüşü, ortada kule.
 * Verinin başlamadığı en yakın çevre (262 m) temsilî bloklarla doldurulur. Yükseklik okunsun diye 1,8 kat abartılı; ışığı köşe renginde.
 */
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { OSM_CITY_URL, parseFootprints } from './OsmCity';
import { isWater } from './panorama';
import { kuleBekle } from './acilis';

const TOP_Y = 0.845, R_M = 1500, K = 1.54 / R_M, RAISE = 1.8;
const TONES = ['#e9e1d2', '#ded3c0', '#cfc3b0', '#e4d8c6', '#d8cdbd'].map((c) => new THREE.Color(c)), ROOFS = ['#b8785c', '#a96a52', '#c38a6c', '#cdc4b6', '#b9b1a5'].map((c) => new THREE.Color(c));
function build(buf: ArrayBuffer, max: number) {
  const pos: number[] = [], col: number[] = [], c = new THREE.Color(); let s = 17; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const add = (pts: [number, number][], h: number) => {
    const y = h * K * RAISE, wall = TONES[(rnd() * TONES.length) | 0], roof = ROOFS[(rnd() * ROOFS.length) | 0], P = pts.map(([x, z]) => new THREE.Vector2(x * K, z * K)); if (P.length < 3) return;
    if (THREE.ShapeUtils.isClockWise(P)) P.reverse();
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.atan2(b.x - a.x, b.y - a.y), sh = 0.62 + 0.25 * Math.cos(n - 0.7); c.copy(wall).multiplyScalar(sh);
      for (const [q, yy] of [[a, 0], [a, y], [b, y], [a, 0], [b, y], [b, 0]] as const) { pos.push(q.x, yy, q.y); const k = yy ? 1 : 0.7; col.push(c.r * k, c.g * k, c.b * k); } });
    for (const t of THREE.ShapeUtils.triangulateShape(P, [])) for (const i of [t[2], t[1], t[0]]) { pos.push(P[i].x, y, P[i].y); col.push(roof.r, roof.g, roof.b); }
  };
  for (let i = 0, k = 0; i < 1500 && k < 260; i++) { const a = rnd() * 6.283, d = 22 + Math.sqrt(rnd()) * 245, x = Math.cos(a) * d, z = Math.sin(a) * d, w = 6 + rnd() * 6, l = 6 + rnd() * 7, q = rnd() * 0.5, C = Math.cos(q), S = Math.sin(q); if (isWater(x, z)) continue; k++; add(([[-w, -l], [w, -l], [w, l], [-w, l]] as const).map(([u, v]) => [x + u * C - v * S, z + u * S + v * C] as [number, number]), 13 + rnd() * 9); }
  for (const f of parseFootprints(buf, max)) if (f.pts.every(([x, z]) => Math.hypot(x, z) < R_M - 10)) add(f.pts, f.h);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeBoundingSphere(); return g;
}
export function MaketCity({ at: [x, z], max = 5000 }: { at: [number, number]; max?: number }) {
  const [geo, setGeo] = useState<THREE.BufferGeometry | null>(null);
  useEffect(() => { let dead = false, made: THREE.BufferGeometry | null = null; kuleBekle().then(() => fetch(OSM_CITY_URL)).then((r) => r.arrayBuffer()).then((b) => { if (dead) return; made = build(b, max); setGeo(made); }).catch(() => {}); return () => { dead = true; made?.dispose(); }; }, [max]);
  return (
    <group position={[x, TOP_Y, z]}>
      {geo && <mesh geometry={geo}><meshBasicMaterial vertexColors side={THREE.DoubleSide} fog={false} /></mesh>}
      <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.012, 0.013, 0.09, 16]} /><meshBasicMaterial color="#d9c49c" fog={false} /></mesh>
      <mesh position={[0, 0.112, 0]}><coneGeometry args={[0.0135, 0.045, 16]} /><meshBasicMaterial color="#8d979c" fog={false} /></mesh>
    </group>
  );
}
