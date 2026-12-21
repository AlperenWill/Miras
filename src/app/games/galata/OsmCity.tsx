/**
 * Teras manzarası: kulenin 262–2300 m çevresindeki gerçek binalar (taban çizgisi gerçek, yükseklik çoğunlukla temsilî).
 * Veri: Overture Maps binaları (OpenStreetMap + Microsoft ML Buildings, ODbL) → scripts/galata_binalar.py → galata-binalar.bin.
 * Her bina tabanından yükseltilir: dört üsluptan biriyle cephe (pencere sıraları, dünya ölçüsünde) + kırma kiremit çatı ya da düz dam. 5 çizim çağrısı.
 */
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { landHeight } from './Skyline';

/** Gerçek binaların ulaştığı yarıçap (m); scripts/galata_binalar.py R_MAX ile aynı */
export const OSM_R = 2300;
export const OSM_CITY_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-binalar.bin`;

export interface Footprint { pts: [number, number][]; h: number }
/** .bin çözümü (biçim: scripts/galata_binalar.py) */
export function parseFootprints(buf: ArrayBuffer, max = Infinity): Footprint[] {
  const v = new DataView(buf), n = Math.min(v.getUint32(0, true), max), out: Footprint[] = [];
  let o = 4;
  for (let i = 0; i < n; i++) {
    const k = v.getUint8(o), h = v.getUint8(o + 1) / 2; o += 2;
    const pts: [number, number][] = [];
    for (let j = 0; j < k; j++, o += 4) pts.push([v.getInt16(o, true) / 10, v.getInt16(o + 2, true) / 10]);
    out.push({ pts, h });
  }
  return out;
}

/**
 * Cephe dokuları: 4 bölme (3,5 m) × 5 kat (3,2 m); beyaz zemin, köşe rengiyle çarpılır. Dört üslup, binaya göre seçilir:
 * 0 Beyoğlu apartmanı (uzun pencere, taş söve, kat kornişi) · 1 panjurlu eski ev · 2 balkonlu beton apartman · 3 sade.
 */
const STYLES = 4;
function facadeTexture(style: number) {
  const W = 256, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d')!;
  const bay = W / 4, fl = W / 5;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, W);
  const glass = (x: number, y: number, w: number, h: number) => {
    const gr = g.createLinearGradient(x, y, x + w * 0.4, y + h); gr.addColorStop(0, '#6f7f8e'); gr.addColorStop(0.55, '#3b4652'); gr.addColorStop(1, '#2a323b');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + w / 2 - 0.75, y, 1.5, h);   // kayıt
  };
  for (let f = 0; f < 5; f++) {
    const y0 = f * fl;
    if (style === 0) {
      g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, y0 + fl - 5, W, 2); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, y0 + fl - 3, W, 3);   // korniş
      for (let k = 0; k < 4; k++) { const x = k * bay + bay * 0.32, w = bay * 0.36, y = y0 + fl * 0.16, h = fl * 0.62;
        g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x - 3, y - 4, w + 6, h + 7); g.fillStyle = '#f7f3ea'; g.fillRect(x - 2, y - 3, w + 4, h + 5); glass(x, y, w, h);
        g.fillStyle = '#f7f3ea'; g.fillRect(x - 4, y - 7, w + 8, 4); }
    } else if (style === 1) {
      g.fillStyle = 'rgba(0,0,0,.07)'; for (let yy = y0 + 4; yy < y0 + fl; yy += 4) g.fillRect(0, yy, W, 1);   // ahşap kaplama
      for (let k = 0; k < 4; k++) { const x = k * bay + bay * 0.3, w = bay * 0.4, y = y0 + fl * 0.2, h = fl * 0.55;
        glass(x, y, w, h); const open = (k + f) % 3 !== 0;
        g.fillStyle = '#5b4632'; if (open) { g.fillRect(x - w * 0.5 - 1, y, w * 0.5, h); g.fillRect(x + w + 1, y, w * 0.5, h); } else g.fillRect(x, y, w, h);
        g.fillStyle = 'rgba(255,255,255,.18)'; for (let yy = y + 2; yy < y + h; yy += 4) { if (open) { g.fillRect(x - w * 0.5 - 1, yy, w * 0.5, 1); g.fillRect(x + w + 1, yy, w * 0.5, 1); } else g.fillRect(x, yy, w, 1); } }
    } else if (style === 2) {
      for (let k = 0; k < 4; k++) glass(k * bay + bay * 0.12, y0 + fl * 0.2, bay * 0.76, fl * 0.5);
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y0 + fl * 0.74, W, 3);
      g.fillStyle = '#ecebe6'; g.fillRect(0, y0 + fl * 0.76, W, fl * 0.12);              // balkon döşemesi
      g.fillStyle = 'rgba(40,40,44,.55)'; for (let x = 2; x < W; x += 6) g.fillRect(x, y0 + fl * 0.62, 1.5, fl * 0.14);   // korkuluk
      g.fillRect(0, y0 + fl * 0.62, W, 1.5);
    } else {
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y0 + fl - 3, W, 2);
      for (let k = 0; k < 4; k++) { const x = k * bay + bay * 0.25, y = y0 + fl * 0.22, w = bay * 0.5, h = fl * 0.5; glass(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 2, y + h, w + 4, 3); }
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

const TONES = ['#f1e7d6', '#e9d6b8', '#e3c7a1', '#d9b28e', '#efe3cf', '#cfc3b3', '#e8c9b0', '#dcd6cc', '#e6dccb', '#d8c2a8'];
const TILES = ['#a8563f', '#b5644a', '#9a4f3c', '#ba6c50', '#93503f', '#a86048'];
const FLATS = ['#8f8a84', '#a39d95', '#b9b2a8', '#9c948a', '#c4bcb0'];

type Arr = number[];
interface Part { p: Arr; n: Arr; u: Arr; c: Arr; i: Arr }
const part = (): Part => ({ p: [], n: [], u: [], c: [], i: [] });
function geom({ p, n, u, c, i }: Part, uv: boolean) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (i.length) g.setIndex(i);
  g.computeBoundingSphere(); return g;
}
const hash = (b: number) => { let h = (b * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ (h >>> 13)) >>> 0; };

/**
 * Tabanları yükseltir: duvarlar (üslup başına bir geometri; uv + renk) ve damlar. Dışbükey, 14 köşeden az ve 1500 m²'den küçük
 * tabanların çoğuna kırma kiremit çatı (mahya uzun eksende), ötekilere düz dam.
 */
export function buildCity(list: Footprint[], skip: (x: number, z: number) => boolean) {
  const walls = Array.from({ length: STYLES }, part), roofs = part();
  const col = new THREE.Color(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), nn = new THREE.Vector3();
  const tri = (a: number[], b: number[], c: number[]) => {   // dam üçgeni (yukarı bakacak şekilde, düz gölgeli)
    v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); v2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); nn.crossVectors(v1, v2);
    if (nn.y < 0) { nn.negate(); [b, c] = [c, b]; } nn.normalize();
    for (const q of [a, b, c]) { roofs.p.push(q[0], q[1], q[2]); roofs.n.push(nn.x, nn.y, nn.z); roofs.c.push(col.r, col.g, col.b); }
  };
  list.forEach(({ pts, h }, b) => {
    let cx = 0, cz = 0, A = 0;
    for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; cx += x0; cz += z0; A += x0 * z1 - x1 * z0; }
    cx /= pts.length; cz /= pts.length; A /= 2;
    if (skip(cx, cz)) return;
    const hb = hash(b), top = Math.max(landHeight(cx, cz), ...pts.map(([x, z]) => landHeight(x, z))) - 1 + h, s = A > 0 ? 1 : -1;
    const W = walls[h > 19 ? 2 + (hb & 1) : hb % STYLES];   // yüksek binalar beton/sade
    col.set(TONES[hb % TONES.length]);
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length], dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz);
      if (L < 0.3) continue;
      const nx = (s * dz) / L, nz = (-s * dx) / L, y0 = landHeight(x0, z0) - 2, y1 = landHeight(x1, z1) - 2;
      const u1 = Math.max(1, Math.round(L / 3.5)) / 4, base = W.p.length / 3;
      for (const [x, y, z, u] of [[x0, y0, z0, 0], [x1, y1, z1, u1], [x1, top, z1, u1], [x0, top, z0, 0]]) {
        W.p.push(x, y, z); W.n.push(nx, 0, nz); W.u.push(u, (y - top) / 16 + 1); W.c.push(col.r, col.g, col.b);
      }
      if (-dz * nx + dx * nz > 0) W.i.push(base, base + 1, base + 2, base, base + 2, base + 3); else W.i.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }
    // dam: dışbükey mi? (tüm köşelerde dönüş yönü aynı)
    const absA = Math.abs(A);
    let convex = pts.length <= 14;
    for (let i = 0; convex && i < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], [qx, qz] = pts[(i + 2) % pts.length];
      if (((bx - ax) * (qz - bz) - (bz - az) * (qx - bx)) * s < -1e-3) convex = false;
    }
    if (convex && absA < 1500 && absA > 20 && hb % 10 < 8) {
      // uzun eksen: en uzun kenarın yönü; mahya uzunluğu = boy − en
      let ux = 1, uz = 0, best = 0;
      for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length], L = Math.hypot(x1 - x0, z1 - z0); if (L > best) { best = L; ux = (x1 - x0) / L; uz = (z1 - z0) / L; } }
      let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
      for (const [x, z] of pts) { const u = (x - cx) * ux + (z - cz) * uz, w = -(x - cx) * uz + (z - cz) * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); w0 = Math.min(w0, w); w1 = Math.max(w1, w); }
      const half = (w1 - w0) / 2, rl = Math.max(0, (u1 - u0) / 2 - half), um = (u0 + u1) / 2, wm = (w0 + w1) / 2;
      const mx = cx + um * ux - wm * uz, mz = cz + um * uz + wm * ux, ry = top + Math.min(5, half * 0.55);
      const R = [[mx - ux * rl, ry, mz - uz * rl], [mx + ux * rl, ry, mz + uz * rl]];
      col.set(TILES[hb % TILES.length]);
      const near = (x: number, z: number) => (((x - mx) * ux + (z - mz) * uz) < 0 ? 0 : 1);
      for (let i = 0; i < pts.length; i++) {
        const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length], P0 = [x0, top, z0], P1 = [x1, top, z1];
        const a = near(x0, z0), c2 = near(x1, z1);
        if (a === c2 || rl === 0) tri(P0, P1, R[a]); else { tri(P0, P1, R[c2]); tri(P0, R[c2], R[a]); }
      }
    } else {
      col.set(FLATS[hb % FLATS.length]);
      const t = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []);
      for (const [a, b2, c] of t) tri([pts[a][0], top, pts[a][1]], [pts[b2][0], top, pts[b2][1]], [pts[c][0], top, pts[c][1]]);
    }
  });
  return { walls: walls.map((w) => geom(w, true)), roofs: geom(roofs, false) };
}

let cache: Promise<ArrayBuffer> | null = null;
/** Gerçek binalar; `max` yakından uzağa en çok kaç bina (cihaz gücü), `skip` anıt çevresi gibi boş kalacak yerler */
export default function OsmCity({ max, skip }: { max: number; skip: (x: number, z: number) => boolean }) {
  const [obj, setObj] = useState<THREE.Mesh[] | null>(null);
  useEffect(() => {
    let dead = false, made: THREE.Mesh[] | null = null;
    (cache ??= fetch(OSM_CITY_URL).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })).then((buf) => {
      if (dead) return;
      const { walls, roofs } = buildCity(parseFootprints(buf, max), skip);
      made = [
        ...walls.map((g, k) => new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: facadeTexture(k), vertexColors: true, roughness: 0.85 }))),
        new THREE.Mesh(roofs, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })),
      ];
      setObj(made);
    }).catch(() => { cache = null; });
    return () => { dead = true; if (made) for (const m of made) { m.geometry.dispose(); const mt = m.material as THREE.MeshStandardMaterial; mt.map?.dispose(); mt.dispose(); } };
  }, [max, skip]);
  return obj ? <>{obj.map((m, i) => <primitive key={i} object={m} />)}</> : null;
}

export const OSM_TREES_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-agaclar.bin`;
let treeCache: Promise<ArrayBuffer> | null = null;
/** Gerçek ağaç konumları (scripts/galata_agac.py): yapraklı ağaçlar yuvarlak tepe, mezarlıklarda servi. Tür başına tek çizim çağrısı. */
export function OsmTrees({ max }: { max: number }) {
  const [obj, setObj] = useState<THREE.InstancedMesh[] | null>(null);
  useEffect(() => {
    let dead = false, made: THREE.InstancedMesh[] | null = null;
    (treeCache ??= fetch(OSM_TREES_URL).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })).then((buf) => {
      if (dead) return;
      const v = new DataView(buf), n = Math.min(v.getUint32(0, true), max), list: [number, number, number, number][] = [];
      for (let i = 0, o = 4; i < n; i++, o += 6) list.push([v.getInt16(o, true) / 10, v.getInt16(o + 2, true) / 10, v.getUint8(o + 4), v.getUint8(o + 5) / 10]);
      const crown = new THREE.IcosahedronGeometry(1, 1), cone = new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0);
      const kinds = [list.filter((t) => t[2] === 0), list.filter((t) => t[2] === 1)];
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
      const greens = ['#5b7a45', '#4f6e3e', '#66844c', '#587540', '#6d8a50'];
      made = kinds.map((ts, k) => {
        const mesh = new THREE.InstancedMesh(k ? cone : crown, new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), ts.length);
        ts.forEach(([x, z, , h], i) => {
          const y = landHeight(x, z) - 0.5;
          if (k) { p.set(x, y, z); s.set(h * 0.11, h, h * 0.11); c.set('#34472d'); }
          else { p.set(x, y + h * 0.6, z); s.set(h * 0.36, h * 0.42, h * 0.36); c.set(greens[i % greens.length]); }
          q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, i * 1.7); m.compose(p, q, s); mesh.setMatrixAt(i, m); mesh.setColorAt(i, c);
        });
        mesh.computeBoundingSphere(); return mesh;
      });
      setObj(made);
    }).catch(() => { treeCache = null; });
    return () => { dead = true; if (made) for (const mm of made) { mm.geometry.dispose(); (mm.material as THREE.Material).dispose(); mm.dispose(); } };
  }, [max]);
  return obj ? <>{obj.map((m, i) => <primitive key={i} object={m} />)}</> : null;
}
