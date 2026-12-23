/**
 * Teras manzarası: kulenin 262–4300 m çevresindeki gerçek binalar (taban çizgisi gerçek, yükseklik çoğunlukla temsilî).
 * Veri: Overture Maps binaları (OpenStreetMap + Microsoft ML Buildings, ODbL) → scripts/galata_binalar.py → galata-binalar.bin.
 * Her bina tabanından yükseltilir: dört üsluptan biriyle cephe (pencere sıraları, dünya ölçüsünde) + kırma kiremit çatı ya da düz dam.
 * İçi boş kabuk: seyirci hep kulededir; kuleden görünmeyen arka duvar ve çatı yüzleri hiç üretilmez (köşelerin yaklaşık yarısı), öznitelikler
 * sıkıştırılır ve şehir altı dilime bölünür (yalnız bakılan yöndekiler çizilir).
 */
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { landHeight } from './Skyline';
import { kuleBekle } from './acilis';

/** Gerçek binaların ulaştığı yarıçap (m); scripts/galata_binalar.py R_MAX ile aynı */
export const OSM_R = 4300;
/** Cihaz kademesine göre kaç bina alınır ve bunlar kaç metreye kadar uzanır (scripts/galata_binalar.py çıktısı) */
export const cityCount = (blocks: number) => blocks * 36;
export const cityRadius = (blocks: number) => (blocks < 1100 ? 2260 : blocks < 1800 ? 3390 : OSM_R);
export const OSM_CITY_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-binalar.bin`;

export interface Footprint { pts: [number, number][]; h: number }
/** .bin çözümü (biçim: scripts/galata_binalar.py) */
export function parseFootprints(buf: ArrayBuffer, max = Infinity): Footprint[] {
  const v = new DataView(buf), n = Math.min(v.getUint32(0, true), max), out: Footprint[] = [];
  let o = 4;
  for (let i = 0; i < n; i++) {
    const k = v.getUint8(o), h = v.getUint8(o + 1) / 2; o += 2;
    const pts: [number, number][] = [];
    for (let j = 0; j < k; j++, o += 4) pts.push([v.getInt16(o, true) / 5, v.getInt16(o + 2, true) / 5]);
    out.push({ pts, h });
  }
  return out;
}

/**
 * Cephe dokuları: 8 bölme (3,5 m) × 10 kat (3,2 m); beyaz zemin, köşe rengiyle çarpılır. Dört üslup, binaya göre seçilir:
 * 0 Beyoğlu apartmanı (uzun pencere, taş söve, kat kornişi) · 1 panjurlu eski ev · 2 balkonlu beton apartman · 3 sade.
 * Pencereler tek tek değişir (perde, kapalı panjur, açık ışık, klima, saksı); bina dokunun farklı bir yerinden başlar: komşu cepheler aynı görünmez.
 */
const STYLES = 4, BOLME = 8, KATLAR = 10;
function facadeTexture(style: number) {
  const W = 512, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d')!; let s = 11 + style * 97; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const bay = W / BOLME, fl = W / KATLAR; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, W);
  const glass = (x: number, y: number, w: number, h: number) => {
    const q = r(), gr = g.createLinearGradient(x, y, x + w * 0.4, y + h); if (q < 0.07) { gr.addColorStop(0, '#d9b070'); gr.addColorStop(1, '#8a6438'); } else { gr.addColorStop(0, q < 0.5 ? '#6f7f8e' : '#8a98a4'); gr.addColorStop(0.55, '#3b4652'); gr.addColorStop(1, '#2a323b'); }
    g.fillStyle = gr; g.fillRect(x, y, w, h); const p = r();
    if (p < 0.3) { g.fillStyle = 'rgba(245,238,224,.8)'; g.fillRect(x, y, w * 0.24, h); g.fillRect(x + w * 0.76, y, w * 0.24, h); } else if (p < 0.45) { g.fillStyle = 'rgba(232,226,212,.9)'; g.fillRect(x, y, w, h * (0.25 + r() * 0.45)); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + w / 2 - 0.75, y, 1.5, h);
  };
  for (let f = 0; f < KATLAR; f++) {
    const y0 = f * fl;
    if (style === 0) { g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, y0 + fl - 5, W, 2); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, y0 + fl - 3, W, 3); }
    if (style === 1) { g.fillStyle = 'rgba(0,0,0,.07)'; for (let yy = y0 + 4; yy < y0 + fl; yy += 4) g.fillRect(0, yy, W, 1); }
    if (style === 3) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y0 + fl - 3, W, 2); }
    for (let k = 0; k < BOLME; k++) {
      const x0 = k * bay;
      if (style === 0) { const x = x0 + bay * 0.32, w = bay * 0.36, y = y0 + fl * 0.16, h = fl * 0.62; g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x - 3, y - 4, w + 6, h + 7); g.fillStyle = '#f7f3ea'; g.fillRect(x - 2, y - 3, w + 4, h + 5); glass(x, y, w, h); g.fillStyle = '#f7f3ea'; g.fillRect(x - 4, y - 7, w + 8, 4);
        if (r() < 0.22) { g.fillStyle = 'rgba(30,30,34,.75)'; g.fillRect(x - 5, y + h * 0.62, w + 10, 1.5); for (let q = x - 5; q < x + w + 5; q += 4) g.fillRect(q, y + h * 0.62, 1.2, h * 0.42); } }   // Fransız balkonu
      else if (style === 1) { const x = x0 + bay * 0.3, w = bay * 0.4, y = y0 + fl * 0.2, h = fl * 0.55, kapali = r() < 0.3; glass(x, y, w, h); g.fillStyle = ['#5b4632', '#3f5a48', '#6b5238'][(r() * 3) | 0]; if (!kapali) { g.fillRect(x - w * 0.5 - 1, y, w * 0.5, h); g.fillRect(x + w + 1, y, w * 0.5, h); } else g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.18)'; for (let yy = y + 2; yy < y + h; yy += 4) if (!kapali) { g.fillRect(x - w * 0.5 - 1, yy, w * 0.5, 1); g.fillRect(x + w + 1, yy, w * 0.5, 1); } else g.fillRect(x, yy, w, 1); }
      else if (style === 2) { if (r() < 0.2) { g.fillStyle = '#d9dcda'; g.fillRect(x0 + bay * 0.12, y0 + fl * 0.2, bay * 0.76, fl * 0.5); g.fillStyle = 'rgba(60,70,80,.5)'; for (let q = 1; q < 5; q++) g.fillRect(x0 + bay * (0.12 + q * 0.152), y0 + fl * 0.2, 1.5, fl * 0.5); } else glass(x0 + bay * 0.12, y0 + fl * 0.2, bay * 0.76, fl * 0.5); }   // kapatılmış ya da açık balkon
      else { const genis = r() < 0.35, x = x0 + bay * (genis ? 0.16 : 0.27), w = bay * (genis ? 0.68 : 0.46), y = y0 + fl * 0.22, h = fl * 0.5; glass(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 2, y + h, w + 4, 3); }
      if (r() < 0.12) { g.fillStyle = '#e4e4e0'; g.fillRect(x0 + bay * 0.8, y0 + fl * 0.58, 9, 7); g.fillStyle = 'rgba(40,44,48,.6)'; g.fillRect(x0 + bay * 0.8 + 2, y0 + fl * 0.58 + 2, 4, 4); }   // klima
      else if (r() < 0.1) { g.fillStyle = '#5a7a45'; g.fillRect(x0 + bay * 0.34, y0 + fl * 0.76, bay * 0.3, 4); }   // saksı
    }
    if (style === 2) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y0 + fl * 0.74, W, 3); g.fillStyle = '#ecebe6'; g.fillRect(0, y0 + fl * 0.76, W, fl * 0.12); g.fillStyle = 'rgba(40,40,44,.55)'; for (let x = 2; x < W; x += 6) g.fillRect(x, y0 + fl * 0.62, 1.5, fl * 0.14); g.fillRect(0, y0 + fl * 0.62, W, 1.5); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

const TONES = ['#f1e7d6', '#e9d6b8', '#e3c7a1', '#d9b28e', '#efe3cf', '#cfc3b3', '#e8c9b0', '#dcd6cc', '#e6dccb', '#d8c2a8'];
const TILES = ['#a8563f', '#b5644a', '#9a4f3c', '#ba6c50', '#93503f', '#a86048'];
const FLATS = ['#8f8a84', '#a39d95', '#b9b2a8', '#9c948a', '#c4bcb0'];

type Arr = number[];
interface Part { p: Arr; n: Arr; u: Arr; c: Arr; i: Arr }
const part = (): Part => ({ p: [], n: [], u: [], c: [], i: [] });
/** Sıkı bellek: normal ve renk 8 bit, uv yarım duyarlık (köşe başına 44 yerine 24 bayt) */
function geom({ p, n, u, c, i }: Part, uv: boolean) {
  const g = new THREE.BufferGeometry(), N = p.length / 3, n8 = new Int8Array(N * 4), c8 = new Uint8Array(N * 4);
  for (let k = 0; k < N; k++) for (let j = 0; j < 3; j++) { n8[k * 4 + j] = Math.round(n[k * 3 + j] * 127); c8[k * 4 + j] = Math.round(Math.min(1, c[k * 3 + j]) * 255); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n8, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c8, 4, true));
  if (uv) g.setAttribute('uv', new THREE.Float16BufferAttribute(Uint16Array.from(u, THREE.DataUtils.toHalfFloat), 2));
  if (i.length) g.setIndex(i);
  g.computeBoundingSphere(); return g;
}
const hash = (b: number) => { let h = (b * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ (h >>> 13)) >>> 0; };

/**
 * Tabanları yükseltir: duvarlar (üslup başına bir geometri; uv + renk) ve damlar. Dışbükey, 14 köşeden az ve 1500 m²'den küçük
 * tabanların çoğuna kırma kiremit çatı (mahya uzun eksende), ötekilere düz dam.
 * `eye`: seyircinin merkezden en çok uzaklığı (teras 9 m, giriş ekranı 250 m); bu dairenin hiçbir yerinden görünmeyen yüzler atılır.
 */
const DILIM = 6, EYE_Y = 52;
export function buildCity(list: Footprint[], skip: (x: number, z: number) => boolean, eye = 9) {
  const sect = Array.from({ length: DILIM }, () => ({ walls: Array.from({ length: STYLES }, part), roofs: part() })); let { walls, roofs } = sect[0];
  const col = new THREE.Color(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), nn = new THREE.Vector3();
  const tri = (a: number[], b: number[], c: number[]) => {   // dam üçgeni (yukarı bakacak şekilde, düz gölgeli)
    v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); v2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); nn.crossVectors(v1, v2);
    if (nn.y < 0) { nn.negate(); [b, c] = [c, b]; } nn.normalize();
    if (-nn.x * a[0] + nn.y * (EYE_Y - a[1]) - nn.z * a[2] + eye * Math.hypot(nn.x, nn.z) < 0) return;   // çatının arka yüzü
    for (const q of [a, b, c]) { roofs.p.push(q[0], q[1], q[2]); roofs.n.push(nn.x, nn.y, nn.z); roofs.c.push(col.r, col.g, col.b); }
  };
  list.forEach(({ pts, h }, b) => {
    let cx = 0, cz = 0, A = 0;
    for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; cx += x0; cz += z0; A += x0 * z1 - x1 * z0; }
    cx /= pts.length; cz /= pts.length; A /= 2;
    if (skip(cx, cz)) return;
    ({ walls, roofs } = sect[Math.floor(((Math.atan2(cz, cx) + Math.PI) / (2 * Math.PI)) * DILIM) % DILIM]);
    const hb = hash(b), top = Math.max(landHeight(cx, cz), ...pts.map(([x, z]) => landHeight(x, z))) - 1 + h, s = A > 0 ? 1 : -1;
    const W = walls[h > 19 ? 2 + (hb & 1) : hb % STYLES];   // yüksek binalar beton/sade
    col.set(TONES[hb % TONES.length]);
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length], dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz);
      if (L < 0.3) continue;
      const nx = (s * dz) / L, nz = (-s * dx) / L;
      if (nx * (x0 + x1) / 2 + nz * (z0 + z1) / 2 > eye) continue;   // kuleye arkası dönük duvar
      const y0 = landHeight(x0, z0) - 2, y1 = landHeight(x1, z1) - 2;
      const uo = ((hb >>> 6) + i) % BOLME, vo = ((hb >>> 10) % KATLAR) / KATLAR, ua = uo / BOLME, u1 = ua + Math.max(1, Math.round(L / 3.5)) / BOLME, base = W.p.length / 3;
      for (const [x, y, z, u] of [[x0, y0, z0, ua], [x1, y1, z1, u1], [x1, top, z1, u1], [x0, top, z0, ua]]) {
        W.p.push(x, y, z); W.n.push(nx, 0, nz); W.u.push(u, (y - top) / (3.2 * KATLAR) + 1 + vo); W.c.push(col.r, col.g, col.b);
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
  return sect.map((q) => ({ walls: q.walls.map((w) => (w.p.length ? geom(w, true) : null)), roofs: q.roofs.p.length ? geom(q.roofs, false) : null }));
}

let cache: Promise<ArrayBuffer> | null = null;
/** Gerçek binalar; `max` yakından uzağa en çok kaç bina (cihaz gücü), `skip` anıt çevresi gibi boş kalacak yerler */
export default function OsmCity({ max, skip, eye }: { max: number; skip: (x: number, z: number) => boolean; eye?: number }) {
  const [obj, setObj] = useState<THREE.Mesh[] | null>(null);
  useEffect(() => {
    let dead = false, made: THREE.Mesh[] | null = null;
    (cache ??= kuleBekle().then(() => fetch(OSM_CITY_URL)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })).then((buf) => {
      if (dead) return;
      const face = Array.from({ length: STYLES }, (_, k) => new THREE.MeshStandardMaterial({ map: facadeTexture(k), vertexColors: true, roughness: 0.85 })), roof = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
      made = buildCity(parseFootprints(buf, max), skip, eye).flatMap(({ walls, roofs }) => [...walls.map((g, k) => g && new THREE.Mesh(g, face[k])), roofs && new THREE.Mesh(roofs, roof)]).filter((m): m is THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> => !!m);
      setObj(made);
    }).catch(() => { cache = null; });
    return () => { dead = true; if (made) for (const m of made) { m.geometry.dispose(); const mt = m.material as THREE.MeshStandardMaterial; mt.map?.dispose(); mt.dispose(); } };
  }, [max, skip, eye]);
  return obj ? <>{obj.map((m, i) => <primitive key={i} object={m} />)}</> : null;
}

export const OSM_TREES_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-agaclar.bin`;
let treeCache: Promise<ArrayBuffer> | null = null;
/**
 * Gerçek ağaç konumları (scripts/galata_agac.py). Her ağaç, Blender'da modellenmiş ağacın saydam görüntüsüdür (agac-atlas.webp: 4 yapraklı,
 * 2 servi, çam, çınar) ve hep kameraya döner: ağaç başına 2 üçgen, tek çizim çağrısı. Mezarlıklarda servi; tür dağılımı temsilîdir.
 */
export function OsmTrees({ max }: { max: number }) {
  const [obj, setObj] = useState<THREE.InstancedMesh | null>(null);
  useEffect(() => {
    let dead = false, made: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null = null;
    Promise.all([treeCache ??= kuleBekle().then(() => fetch(OSM_TREES_URL)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }), kuleBekle().then(() => new THREE.TextureLoader().loadAsync(`${import.meta.env.BASE_URL}galata-kulesi/agac/agac-atlas.webp`))]).then(([buf, map]) => {
      if (dead) { map.dispose(); return; }
      map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
      const v = new DataView(buf), n = Math.min(v.getUint32(0, true), max), geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.462, 0), tile = new Float32Array(n * 2);   // 0,462: gövde dibi karenin alt kenarından %3,8 yukarıda
      const mat = new THREE.MeshBasicMaterial({ map, alphaTest: 0.35 });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTile;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (aTile + 0.004 + uv * 0.992) / vec2(4.0, 2.0);')
          .replace('#include <project_vertex>', `vec3 o = instanceMatrix[3].xyz; vec2 f = normalize(cameraPosition.xz - o.xz);
            vec4 mvPosition = viewMatrix * vec4(o + vec3(f.y, 0.0, -f.x) * position.x * length(instanceMatrix[0].xyz) + vec3(0.0, position.y * length(instanceMatrix[1].xyz), 0.0), 1.0);
            gl_Position = projectionMatrix * mvPosition;`);
      };
      const mesh = new THREE.InstancedMesh(geo, mat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
      for (let i = 0, o = 4; i < n; i++, o += 6) {
        const x = v.getInt16(o, true) / 5, z = v.getInt16(o + 2, true) / 5, servi = v.getUint8(o + 4) === 1, h = (v.getUint8(o + 5) / 10) * 1.12, k = hash(i + 7), t = servi ? 4 + (k & 1) : k % 9 === 0 ? 6 : k % 7 === 0 ? 7 : k % 4;
        tile[i * 2] = t % 4; tile[i * 2 + 1] = t < 4 ? 1 : 0; const b = 0.82 + ((k >>> 8) % 100) / 330;
        mesh.setMatrixAt(i, m.compose(p.set(x, landHeight(x, z) - 0.6, z), q, s.set((k >>> 5) % 2 ? h : h * 0.92, h, 1))); mesh.setColorAt(i, c.setRGB(b, b, b * 0.97));
      }
      geo.setAttribute('aTile', new THREE.InstancedBufferAttribute(tile, 2)); mesh.frustumCulled = false; made = mesh; setObj(mesh);
    }).catch(() => { treeCache = null; });
    return () => { dead = true; if (made) { made.geometry.dispose(); made.material.map?.dispose(); made.material.dispose(); made.dispose(); } };
  }, [max]);
  return obj ? <primitive object={obj} /> : null;
}
