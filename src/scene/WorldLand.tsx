import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { MultiPolygon } from 'geojson';
import { onGlobe } from '../geo/globe';
import { PALETTE, shade } from './theme';

/**
 * Dünya ülkeleri (yalnızca görsel): public/data/neighbors.json (koordinatlar düz düzlemde, dünya biriminde;
 * bkz. scripts/build-neighbors.mjs) küreye sarılır. Tıklama/üzerine gelme yok (ışın atışına katılmaz).
 *
 * Büyük ülkelerin iç üçgenleri kürenin içinden geçmesin diye çokgenler önce küçük karelere bölünür,
 * sonra her köşe küre yüzeyine taşınır.
 */
const HEIGHT = 0.22;
const CELL = 12;   // kare kenarı (dünya birimi): üçgen sarkması < 0,1 birim

type Pt = [number, number];
type Ring = Pt[];

/** Halkayı eksene dik yarım düzleme kırp (Sutherland–Hodgman). axis 0: x, 1: z; keep 1: ≥ m, -1: ≤ m */
function clipHalf(ring: Ring, axis: 0 | 1, m: number, keep: 1 | -1): Ring {
  const out: Ring = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const ia = (a[axis] - m) * keep >= 0, ib = (b[axis] - m) * keep >= 0;
    if (ia) out.push(a);
    if (ia !== ib) {
      const t = (m - a[axis]) / (b[axis] - a[axis]);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  }
  return out;
}
function bounds(r: Ring): [number, number, number, number] {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of r) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  return [x0, z0, x1, z1];
}
/** Çokgeni (dış halka + delikler) kenarı ≤ CELL olan parçalara böl */
function split(rings: Ring[], out: Ring[][]) {
  const [x0, z0, x1, z1] = bounds(rings[0]);
  if (x1 - x0 <= CELL && z1 - z0 <= CELL) { out.push(rings); return; }
  const axis: 0 | 1 = x1 - x0 >= z1 - z0 ? 0 : 1;
  const m = axis === 0 ? (x0 + x1) / 2 : (z0 + z1) / 2;
  for (const keep of [-1, 1] as const) {
    const part = rings.map((r) => clipHalf(r, axis, m, keep));
    if (part[0].length < 3) continue;
    split([part[0], ...part.slice(1).filter((r) => r.length >= 3)], out);
  }
}

function build(geom: MultiPolygon) {
  const top: number[] = [], topN: number[] = [], wall: number[] = [], line: number[] = [];
  const p: number[] = [], q: number[] = [];
  const v2 = (r: Ring) => r.map(([x, z]) => new THREE.Vector2(x, z));
  for (const poly of geom.coordinates) {
    const rings = poly.map((r) => (r.length > 1 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1] ? r.slice(0, -1) : r) as Ring);
    // üst yüz: küçük parçalar, her üçgen dışa (yukarı) baksın
    const pieces: Ring[][] = [];
    split(rings, pieces);
    for (const pc of pieces) {
      const all = pc.flat();
      const tris = THREE.ShapeUtils.triangulateShape(v2(pc[0]), pc.slice(1).map(v2));
      for (const [i, j, k] of tris) {
        const a = all[i], b = all[j], c = all[k];
        const cross = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
        for (const v of cross >= 0 ? [a, b, c] : [a, c, b]) {
          onGlobe(v[0], v[1], HEIGHT, p);
          top.push(p[0], p[1], p[2]); topN.push(p[3], p[4], p[5]);
        }
      }
    }
    // kenar duvarları ve beyaz sınır çizgisi: yalnızca gerçek sınırlardan
    for (const r of rings)
      for (let i = 0; i < r.length; i++) {
        const a = r[i], b = r[(i + 1) % r.length];
        const a0 = onGlobe(a[0], a[1], 0, []), b0 = onGlobe(b[0], b[1], 0, []);
        onGlobe(a[0], a[1], HEIGHT, p); onGlobe(b[0], b[1], HEIGHT, q);
        wall.push(a0[0], a0[1], a0[2], b0[0], b0[1], b0[2], q[0], q[1], q[2], a0[0], a0[1], a0[2], q[0], q[1], q[2], p[0], p[1], p[2]);
        onGlobe(a[0], a[1], HEIGHT + 0.004, p); onGlobe(b[0], b[1], HEIGHT + 0.004, q);
        line.push(p[0], p[1], p[2], q[0], q[1], q[2]);
      }
  }
  const g = (pos: number[], nor?: number[]) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (nor) geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    else geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  };
  return { top: g(top, topN), wall: g(wall), line: g(line) };
}

let dataP: Promise<MultiPolygon> | null = null;
export function WorldLand() {
  const [geom, setGeom] = useState<MultiPolygon | null>(null);
  useEffect(() => {
    dataP ??= fetch(`${import.meta.env.BASE_URL}data/neighbors.json`).then((r) => r.json()).then((f) => f.geometry as MultiPolygon);
    dataP.then(setGeom).catch(() => {});
  }, []);
  if (!geom) return null;
  return <LandMesh geom={geom} />;
}

function LandMesh({ geom }: { geom: MultiPolygon }) {
  const g = useMemo(() => build(geom), [geom]);
  useEffect(() => () => { g.top.dispose(); g.wall.dispose(); g.line.dispose(); }, [g]);
  return (
    <group>
      <mesh geometry={g.top} raycast={() => null}>
        <meshStandardMaterial color={PALETTE.neighbor} roughness={1} />
      </mesh>
      <mesh geometry={g.wall} raycast={() => null}>
        <meshStandardMaterial color={shade(PALETTE.neighbor, 0.8)} roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <lineSegments geometry={g.line} raycast={() => null}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.7} />
      </lineSegments>
    </group>
  );
}
