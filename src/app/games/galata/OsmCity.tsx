/**
 * Teras manzarası: kulenin 262–2300 m çevresindeki gerçek binalar (taban çizgisi gerçek, yükseklik çoğunlukla temsilî).
 * Veri: Overture Maps binaları (OpenStreetMap + Microsoft ML Buildings, ODbL) → scripts/galata_binalar.py → galata-binalar.bin.
 * Her bina tabanından yükseltilir: cephe dokusu (pencere sıraları, dünya ölçüsünde) + düz dam (kiremit/gri tonlar). Tek çizim çağrısı ×2.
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

/** Cephe dokusu: 4 sütun × 5 kat pencere (beyaz; köşe rengiyle çarpılır) */
function facadeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  for (let f = 0; f < 5; f++) {
    g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, f * 25.6 + 23, 128, 2);   // kat silmesi
    for (let k = 0; k < 4; k++) { const x = 8 + k * 32, y = 5 + f * 25.6; g.fillStyle = '#4c5560'; g.fillRect(x, y, 16, 14); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 1, y + 14, 18, 2); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

const TONES = ['#f1e7d6', '#e9d6b8', '#e3c7a1', '#d9b28e', '#efe3cf', '#cfc3b3', '#e8c9b0', '#dcd6cc'];
const ROOFS = ['#a8604a', '#b5714f', '#9a5a46', '#c07a5a', '#8f8a84', '#a39d95', '#b9b2a8', '#9c6a58'];

/** Tabanları yükseltir: duvarlar (uv + renk) ve damlar (renk) iki ayrı geometri */
export function buildCity(list: Footprint[], skip: (x: number, z: number) => boolean) {
  const wp: number[] = [], wn: number[] = [], wu: number[] = [], wc: number[] = [], wi: number[] = [];
  const rp: number[] = [], rc: number[] = [], ri: number[] = [];
  const col = new THREE.Color();
  list.forEach(({ pts, h }, b) => {
    let cx = 0, cz = 0, A = 0;
    for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; cx += x0; cz += z0; A += x0 * z1 - x1 * z0; }
    cx /= pts.length; cz /= pts.length;
    if (skip(cx, cz)) return;
    const top = Math.max(landHeight(cx, cz), ...pts.map(([x, z]) => landHeight(x, z))) - 1 + h, s = A > 0 ? 1 : -1;   // yamaçta en yüksek köşeden ölç: arazi ızgarası binayı gömmesin
    col.set(TONES[(b * 7 + 3) % TONES.length]);
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length], dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz);
      if (L < 0.3) continue;
      const nx = (s * dz) / L, nz = (-s * dx) / L, y0 = landHeight(x0, z0) - 2, y1 = landHeight(x1, z1) - 2;
      const u1 = Math.max(1, Math.round(L / 3.5)) / 4, base = wp.length / 3;
      // v: 3,2 m'de bir kat (doku 5 kat); zemin kat biraz yüksek
      for (const [x, y, z, u] of [[x0, y0, z0, 0], [x1, y1, z1, u1], [x1, top, z1, u1], [x0, top, z0, 0]]) {
        wp.push(x, y, z); wn.push(nx, 0, nz); wu.push(u, (y - top) / 16 + 1); wc.push(col.r, col.g, col.b);
      }
      // ön yüz dışarı baksın: (b1−b0)×(t1−b0) yönü (−dz, 0, dx); dış normalle aynı yöndeyse sıra uygun
      if (-dz * nx + dx * nz > 0) wi.push(base, base + 1, base + 2, base, base + 2, base + 3); else wi.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }
    // dam: düz; kenarı duvar renginden ayrı ton
    const tri = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []), base = rp.length / 3;
    col.set(ROOFS[(b * 13 + 5) % ROOFS.length]);
    for (const [x, z] of pts) { rp.push(x, top, z); rc.push(col.r, col.g, col.b); }
    for (const [a, b2, c] of tri) {
      const [ax, az] = pts[a], [bx, bz] = pts[b2], [qx, qz] = pts[c];
      // yukarı bakmalı: (b-a)×(c-a) y bileşeni > 0 ise (x,z) düzleminde sıra uygun değil
      if ((bz - az) * (qx - ax) - (bx - ax) * (qz - az) > 0) ri.push(base + a, base + b2, base + c); else ri.push(base + a, base + c, base + b2);
    }
  });
  const walls = new THREE.BufferGeometry();
  walls.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); walls.setAttribute('normal', new THREE.Float32BufferAttribute(wn, 3));
  walls.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2)); walls.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3)); walls.setIndex(wi);
  const roofs = new THREE.BufferGeometry();
  roofs.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); roofs.setAttribute('color', new THREE.Float32BufferAttribute(rc, 3)); roofs.setIndex(ri);
  roofs.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(rp.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  for (const g of [walls, roofs]) g.computeBoundingSphere();
  return { walls, roofs };
}

let cache: Promise<ArrayBuffer> | null = null;
/** Gerçek binalar; `max` yakından uzağa en çok kaç bina (cihaz gücü), `skip` anıt çevresi gibi boş kalacak yerler */
export default function OsmCity({ max, skip }: { max: number; skip: (x: number, z: number) => boolean }) {
  const [obj, setObj] = useState<{ walls: THREE.Mesh; roofs: THREE.Mesh } | null>(null);
  useEffect(() => {
    let dead = false, made: { walls: THREE.Mesh; roofs: THREE.Mesh } | null = null;
    (cache ??= fetch(OSM_CITY_URL).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })).then((buf) => {
      if (dead) return;
      const { walls, roofs } = buildCity(parseFootprints(buf, max), skip);
      made = {
        walls: new THREE.Mesh(walls, new THREE.MeshStandardMaterial({ map: facadeTexture(), vertexColors: true, roughness: 0.85 })),
        roofs: new THREE.Mesh(roofs, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })),
      };
      setObj(made);
    }).catch(() => { cache = null; });
    return () => { dead = true; if (made) for (const m of [made.walls, made.roofs]) { m.geometry.dispose(); const mt = m.material as THREE.MeshStandardMaterial; mt.map?.dispose(); mt.dispose(); } };
  }, [max, skip]);
  return obj ? <><primitive object={obj.walls} /><primitive object={obj.roofs} /></> : null;
}
