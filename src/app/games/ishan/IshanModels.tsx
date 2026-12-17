/**
 * İşhan — 3B modeller: vadide köy (yamaç, ceviz ağaçları, evler), haç planlı kilise (kesme taş duvarlar, kollarda beşik çatılar, on iki
 * köşeli kasnak ve konik külah, sonradan eklenmiş giriş yapıları), güneybatıda şapel kalıntısı. İçeride dört paye, kasnak ve freskli kubbe,
 * sütunlu apsis, fresk kalıntılı sıva, yazıt, zeminde kazı çukurları. Pencere altlarında çıkılan taşlar. Ölçüler dışında TEMSİLÎDİR.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bx, mountainGeo, stoneTex, weather } from '../shared/scenery';
import { BOUNDS, CHAPEL, CROSS, DOME, HOUSES, PEEKS, PORCHES, groundY, inChurch } from './site';

export function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, seed = 5) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, rng(seed));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts.map((g) => { const n = g.index ? g.toNonIndexed() : g; if (!n.attributes.normal) n.computeVertexNormals(); if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2)); return n; }))!;
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };
const H = 12, T = 1.2;

export interface Mats { stone: THREE.MeshStandardMaterial; roof: THREE.MeshStandardMaterial; cone: THREE.MeshStandardMaterial; door: THREE.MeshStandardMaterial; white: THREE.MeshStandardMaterial; plaster: THREE.MeshStandardMaterial; fresco: THREE.MeshStandardMaterial; grass: THREE.MeshStandardMaterial; wood: THREE.MeshStandardMaterial; dark: THREE.MeshStandardMaterial; earth: THREE.MeshStandardMaterial }
export function useMats(): Mats {
  return useMemo(() => {
    const st = stoneTex('ishan-tas3', ['#d9c8a6', '#d1bc98', '#cbb18b', '#ddd1b6', '#c6aa83', '#d4c2a0'], [66, 20], [120, 110]);
    const rf = canvasTex(256, 256, (g, r) => { g.fillStyle = '#4a1d12'; g.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 16) for (let y = 0; y < 256; y += 28) { const v = r() * 34 - 17, base = [168 + v, 78 + v * 0.6, 52 + v * 0.4], gr = g.createLinearGradient(x, 0, x + 16, 0);
        gr.addColorStop(0, `rgb(${base[0] * 0.55 | 0},${base[1] * 0.55 | 0},${base[2] * 0.55 | 0})`); gr.addColorStop(0.45, `rgb(${base[0] * 1.12 | 0},${base[1] * 1.12 | 0},${base[2] * 1.1 | 0})`); gr.addColorStop(1, `rgb(${base[0] * 0.6 | 0},${base[1] * 0.6 | 0},${base[2] * 0.6 | 0})`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 15, y); g.lineTo(x + 15, y + 26); g.quadraticCurveTo(x + 8, y + 31, x + 1, y + 26); g.closePath(); g.fill();
        g.fillStyle = 'rgba(30,10,5,.35)'; g.fillRect(x + 1, y + 26, 14, 2); if (r() < 0.12) { g.fillStyle = `rgba(90,95,70,${0.2 + r() * 0.2})`; g.fillRect(x + 2, y + 4, 12, 10 + r() * 14); } }
      for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,230,210'},${r() * 0.12})`; g.fillRect(r() * 256, r() * 256, 1.5, 1.5); } });
    // külah: koyu yeşilimsi taş pullar
    const cn = canvasTex(256, 256, (g, r) => { g.fillStyle = '#3c423a'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) for (let x = (y / 16) % 2 ? -8 : 0; x < 256; x += 16) { const v = r() * 22 | 0; g.fillStyle = `rgb(${80 + v},${90 + v},${80 + v})`; g.beginPath(); g.arc(x + 8, y + 4, 7.5, 0, Math.PI); g.lineTo(x + 0.5, y); g.lineTo(x + 15.5, y); g.fill(); } });
    const pl = canvasTex(512, 512, (g, r) => { g.fillStyle = '#b9ae9b'; g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 24) for (let x = (y / 24) % 2 ? -30 : 0; x < 512; x += 60) { const v = r() * 18 - 9 | 0; g.fillStyle = `rgb(${178 + v},${167 + v},${148 + v})`; g.fillRect(x + 1, y + 1, 58, 22); }
      for (let i = 0; i < 6; i++) { const x0 = r() * 460, y0 = r() * 460, w = 40 + r() * 70, h = 30 + r() * 60; for (let y = y0; y < y0 + h; y += 8) for (let x = x0 + ((y / 8) % 2 ? 6 : 0); x < x0 + w; x += 14) { g.fillStyle = `rgba(${150 + r() * 25 | 0},${100 + r() * 20 | 0},${80 + r() * 14 | 0},.55)`; g.fillRect(x, y, 13, 7); } }
      for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(${[[150, 80, 60], [70, 90, 120], [170, 145, 90]][(r() * 3) | 0].join(',')},${0.08 + r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 30 + r() * 80, 20 + r() * 60); }
      g.fillStyle = 'rgba(80,40,30,.45)'; for (let row = 0; row < 2; row++) { let x = 40; const y = 470 + row * 16; while (x < 470) { const k = (r() * 4) | 0; g.beginPath(); if (k === 0) { g.arc(x + 3.5, y - 4.5, 3.5, 0, 7); g.moveTo(x + 3.5, y - 1); g.lineTo(x + 3.5, y + 2); } else if (k === 1) { g.moveTo(x, y - 8); g.lineTo(x, y); g.arc(x + 3, y - 3, 3, Math.PI, 0, true); } else if (k === 2) { g.arc(x + 3.5, y - 4, 3.5, Math.PI * 0.2, Math.PI * 1.8); g.moveTo(x + 7, y - 8); g.lineTo(x + 7, y); } else { g.moveTo(x, y - 8); g.quadraticCurveTo(x + 7, y - 8, x + 3.5, y - 4); g.quadraticCurveTo(x, y, x + 7, y); } g.lineWidth = 1.5; g.strokeStyle = 'rgba(80,40,30,.5)'; g.stroke(); x += 11; } } });
    pl.repeat.set(1, 1);
    // kubbe freski: yıldızlı gök, ortada mücevherli haç, çevresinde dört melek (sade biçim)
    const fr = canvasTex(1024, 512, (g, r) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2c4f7a'); gr.addColorStop(1, '#6a86a0'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,240,200,${0.3 + r() * 0.6})`; g.fillRect(r() * 1024, r() * 300, 2, 2); }
      g.fillStyle = '#d9b553'; g.fillRect(0, 0, 1024, 40);
      for (let k = 0; k < 4; k++) { const cx = 128 + k * 256, cy = 260; g.fillStyle = '#e8dcc4'; g.beginPath(); g.ellipse(cx, cy + 40, 30, 80, 0, 0, 7); g.fill(); g.fillStyle = '#d8b38a'; g.beginPath(); g.arc(cx, cy - 55, 20, 0, 7); g.fill(); g.strokeStyle = '#d9b553'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy - 55, 28, 0, 7); g.stroke();
        g.fillStyle = 'rgba(240,230,210,.9)'; g.beginPath(); g.moveTo(cx - 25, cy); g.quadraticCurveTo(cx - 110, cy - 60, cx - 90, cy + 70); g.closePath(); g.fill(); g.beginPath(); g.moveTo(cx + 25, cy); g.quadraticCurveTo(cx + 110, cy - 60, cx + 90, cy + 70); g.closePath(); g.fill(); }
      g.fillStyle = '#d9b553'; g.fillRect(500, 20, 24, 110); g.fillRect(470, 50, 84, 22); for (let i = 0; i < 10; i++) { g.fillStyle = ['#c0392b', '#2e86c1', '#27ae60'][i % 3]; g.beginPath(); g.arc(476 + (i % 5) * 18, 36 + Math.floor(i / 5) * 50, 4, 0, 7); g.fill(); }
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(200,190,170,${0.3 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 1024, 200 + r() * 312, 8 + r() * 40, 6 + r() * 25, r() * 3, 0, 7); g.fill(); } });
    const dr = canvasTex(128, 224, (g, r) => { g.fillStyle = '#9a6434'; g.fillRect(0, 0, 128, 224);
      for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '70,40,20' : '200,150,100'},.25)`; g.beginPath(); const x = r() * 128; g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 4, 224); g.stroke(); }
      for (let row = 0; row < 6; row++) for (let col = 0; col < 3; col++) { const x = 10 + col * 37, y = 10 + row * 35; g.fillStyle = 'rgba(60,30,12,.45)'; g.fillRect(x, y, 34, 32); g.fillStyle = 'rgba(210,160,100,.25)'; g.fillRect(x + 3, y + 3, 28, 26); g.fillStyle = '#2a2420'; g.beginPath(); g.arc(x + 17, y + 16, 2, 0, 7); g.fill(); }
      g.fillStyle = '#1f1a16'; for (const y of [96, 128]) { g.beginPath(); g.moveTo(58, y); g.lineTo(70, y - 10); g.lineTo(70, y + 10); g.closePath(); g.fill(); } });
    const gr = canvasTex(256, 256, (g, r) => { g.fillStyle = '#d6d8cc'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '170,150,120' : '235,240,215'},${0.15 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 12 + r() * 30, 8 + r() * 20, r() * 3, 0, 7); g.fill(); }
      g.lineWidth = 1.2; for (let i = 0; i < 2600; i++) { const x = r() * 256, y = r() * 256, v = 150 + r() * 105 | 0, l = 3 + r() * 6; g.strokeStyle = `rgba(${v},${v + 8},${v - 25},.75)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - l); g.stroke(); } }); gr.repeat.set(1, 1);
    return {
      stone: weather(new THREE.MeshStandardMaterial({ map: st.map, bumpMap: st.bump, bumpScale: 0.6, roughness: 0.9 })),
      roof: new THREE.MeshStandardMaterial({ map: rf, roughness: 0.8, side: THREE.DoubleSide }),
      cone: new THREE.MeshStandardMaterial({ map: cn, roughness: 0.85 }),
      white: new THREE.MeshStandardMaterial({ color: '#ece8df', roughness: 0.95 }),
      door: new THREE.MeshStandardMaterial({ map: dr, roughness: 0.7 }),
      plaster: new THREE.MeshStandardMaterial({ map: pl, roughness: 0.95, side: THREE.DoubleSide }),
      fresco: new THREE.MeshStandardMaterial({ map: fr, roughness: 0.9, side: THREE.BackSide }),
      grass: new THREE.MeshStandardMaterial({ map: gr, roughness: 1, vertexColors: true }),
      wood: new THREE.MeshStandardMaterial({ color: '#6d5038', roughness: 0.8 }),
      dark: new THREE.MeshStandardMaterial({ color: '#1e1a16', roughness: 1 }),
      earth: new THREE.MeshStandardMaterial({ color: '#7a6450', roughness: 1 }),
    };
  }, []);
}

/* ===================== arazi ===================== */
export function Terrain({ m }: { m: Mats }) {
  const g = useMemo(() => { const p = new THREE.PlaneGeometry(1600, 1600, 200, 200); p.rotateX(-Math.PI / 2); const a = p.attributes.position as THREE.BufferAttribute, uv = p.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), d = Math.max(Math.abs(x) - BOUNDS.x1, Math.abs(z) - BOUNDS.z1, 0); a.setY(i, groundY(x, z) + d * 0.1 + Math.sin(x * 0.03 + z * 0.02) * Math.min(4, d * 0.06) + Math.sin(x * 0.011 - z * 0.009) * Math.sin(z * 0.013) * Math.min(14, d * 0.08) - 0.02); uv.setXY(i, uv.getX(i) * 240, uv.getY(i) * 240); }
    p.computeVertexNormals();
    const col = new Float32Array(a.count * 3), c = new THREE.Color(), grassC = new THREE.Color('#7d9a50'), dryC = new THREE.Color('#9c8a64'), rockC = new THREE.Color('#857d72'), snowC = new THREE.Color('#f3f5f8'), nrm = p.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) { const y = a.getY(i), steep = 1 - nrm.getY(i), n = Math.sin(a.getX(i) * 0.3) * Math.sin(a.getZ(i) * 0.27);
      c.copy(grassC).lerp(dryC, 0.6 * THREE.MathUtils.smoothstep(y + n * 6, 2, 30)).lerp(rockC, Math.min(1, THREE.MathUtils.smoothstep(y, 50, 120) + steep * 1.5)).lerp(snowC, THREE.MathUtils.smoothstep(y + n * 25, 170, 220) * (steep < 0.5 ? 1 : 0.4)); col.set([c.r, c.g, c.b], i * 3); }
    p.setAttribute('color', new THREE.BufferAttribute(col, 3)); return p; }, []);
  const trees = useMemo(() => { const r = rng(17), tr: THREE.BufferGeometry[] = [], cr: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 240, z = (r() - 0.5) * 200; if (Math.abs(x) < 46 && Math.abs(z) < 34 && (inChurch(x, z, 6) || r() < 0.6)) continue; const s = 1 + r() * 0.6, y = groundY(x, z) + Math.max(0, Math.abs(x) - BOUNDS.x1, Math.abs(z) - BOUNDS.z1) * 0.1;
      tr.push(at(new THREE.CylinderGeometry(0.22 * s, 0.35 * s, 3.6 * s, 7), x, y + 1.8 * s, z)); for (let k = 0; k < 5; k++) cr.push(at(new THREE.IcosahedronGeometry((1.6 + r() * 0.8) * s, 2), x + (r() - 0.5) * 3 * s, y + (4.4 + r() * 1.8) * s, z + (r() - 0.5) * 3 * s)); }
    return { tr: merge(tr), cr: merge(cr) }; }, []);
  const mts = useMemo(() => { const r = rng(23); return Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2 + r() * 0.15, d = 560 + r() * 220;
    return { p: [Math.cos(a) * d, 10, Math.sin(a) * d] as [number, number, number], g: mountainGeo(260 + r() * 120, 200 + r() * 170, 30 + i, 0.74, '#6e7148') }; }); }, []);
  return <group>
    <group userData={{ noCast: true }}><mesh geometry={g} material={m.grass} receiveShadow />{mts.map((mm, i) => <mesh key={i} geometry={mm.g} position={mm.p}><meshStandardMaterial vertexColors roughness={1} /></mesh>)}</group>
    <mesh geometry={trees.tr} material={m.wood} castShadow />
    <mesh geometry={trees.cr} castShadow><meshStandardMaterial color="#4f6d33" roughness={0.95} /></mesh>
  </group>;
}

/* ===================== kilise ===================== */
const OUTLINE: [number, number][] = [[CROSS.x0, -CROSS.hw], [CROSS.tx0, -CROSS.hw], [CROSS.tx0, -CROSS.thw], [CROSS.tx1, -CROSS.thw], [CROSS.tx1, -CROSS.hw], [CROSS.x1, -CROSS.hw], [CROSS.x1, CROSS.hw], [CROSS.tx1, CROSS.hw], [CROSS.tx1, CROSS.thw], [CROSS.tx0, CROSS.thw], [CROSS.tx0, CROSS.hw], [CROSS.x0, CROSS.hw]];
export function Church({ m }: { m: Mats }) {
  const g = useMemo(() => {
    const stone: THREE.BufferGeometry[] = [], roof: THREE.BufferGeometry[] = [], plaster: THREE.BufferGeometry[] = [], dark: THREE.BufferGeometry[] = [];
    const wins = PEEKS.map((p) => p.win);
    // çevre duvarları: her kenar bir duvar; bakılan pencerelerde boşluk
    for (let i = 0; i < OUTLINE.length; i++) { const [ax, az] = OUTLINE[i], [bx2, bz] = OUTLINE[(i + 1) % OUTLINE.length], L = Math.hypot(bx2 - ax, bz - az), ux = (bx2 - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux;
      const midx = (ax + bx2) / 2, midz = (az + bz) / 2, inward = inChurch(midx + nx * 1.5, midz + nz * 1.5) ? 1 : -1, rot = -Math.atan2(uz, ux);
      const holes = wins.filter(([wx, , wz]) => Math.abs((wx - ax) * nx + (wz - az) * nz) < 0.2).map(([wx, , wz]) => (wx - ax) * ux + (wz - az) * uz).filter((t) => t > 0 && t < L).sort((p, q) => p - q);
      const piece = (t0: number, t1: number, y0: number, y1: number) => { if (t1 - t0 < 0.01 || y1 - y0 < 0.01) return; const a0 = t0 === 0 ? -T / 2 : t0, a1 = t1 === L ? L + T / 2 : t1, b = bx(a1 - a0, y1 - y0, T, 3), c = (a0 + a1) / 2; b.rotateY(rot); b.translate(ax + ux * c, y0 + (y1 - y0) / 2, az + uz * c); stone.push(b); };
      let t = 0; for (const h of holes) { piece(t, h - 0.5, 0, H); piece(h - 0.5, h + 0.5, 0, 2.6); piece(h - 0.5, h + 0.5, 4.3, H); t = h + 0.5; } piece(t, L, 0, H);
      // iç sıva yüzü (pencere boşluğunu kapatmadan, yukarıda ve aşağıda)
      const pl = (t0: number, t1: number, y0: number, y1: number) => { if (t1 - t0 < 0.05) return; const p = new THREE.PlaneGeometry(t1 - t0, y1 - y0), pu = p.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < pu.count; i++) pu.setXY(i, pu.getX(i) * (t1 - t0) / 5, pu.getY(i) * (y1 - y0) / 5); p.rotateY(rot); const c = (t0 + t1) / 2; p.translate(ax + ux * c + nx * inward * (T / 2 + 0.02), y0 + (y1 - y0) / 2, az + uz * c + nz * inward * (T / 2 + 0.02)); plaster.push(p); };
      t = 0; for (const h of holes) { pl(t, h - 0.5, 0, H - 0.2); pl(h - 0.5, h + 0.5, 0, 2.6); pl(h - 0.5, h + 0.5, 4.3, H - 0.2); t = h + 0.5; } pl(t, L, 0, H - 0.2);
      // dış yüzde süs: kör kemer dizisi (ince taş çerçeveler) ve dar pencereler
      const n = Math.max(1, Math.floor(L / 3.2)); for (let k = 0; k < n; k++) { const c = (k + 0.5) * (L / n); if (holes.some((h) => Math.abs(h - c) < 1.2)) continue; const o = -inward * (T / 2 + 0.06);
        for (const s of [-1, 1]) for (const e of [0, 0.26]) { const col = new THREE.CylinderGeometry(0.09, 0.09, 9.2, 6); col.translate(ax + ux * (c + s * (1.1 + e)) + nx * o, 5.2, az + uz * (c + s * (1.1 + e)) + nz * o); stone.push(col); }
        for (const rr of [1.1, 1.36]) { const arc = new THREE.TorusGeometry(rr, 0.09, 6, 14, Math.PI); arc.rotateY(rot); arc.translate(ax + ux * c + nx * o, 9.8, az + uz * c + nz * o); stone.push(arc); }
        if (k % 2 === 0) { const w = new THREE.PlaneGeometry(0.45, 1.9); w.rotateY(rot + (inward > 0 ? Math.PI : 0)); w.translate(ax + ux * c + nx * (o * 1.05), 7.4, az + uz * c + nz * (o * 1.05)); dark.push(w); } } }
    // çatılar: kollarda beşik çatı (taş alınlıklar), geçişte kasnak ve külah
    const gableArm = (x0: number, x1: number, z0: number, z1: number, alongX: boolean, ends: number[] = [-1, 1]) => { const w = alongX ? z1 - z0 : x1 - x0, L = alongX ? x1 - x0 : z1 - z0, rise = w * 0.32, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      for (const s of [-1, 1]) { const slab = new THREE.BoxGeometry(L + 0.8, 0.25, Math.hypot(w / 2 + 0.6, rise)); slab.rotateX(s * Math.atan2(rise, w / 2 + 0.6)); if (!alongX) slab.rotateY(Math.PI / 2); slab.translate(cx + (alongX ? 0 : s * (w / 4 + 0.3)), H + rise / 2, cz + (alongX ? s * (w / 4 + 0.3) : 0)); roof.push(slab); }
      for (const e of ends) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rise); sh.closePath(); const tri = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }); tri.translate(0, 0, -T / 2); if (alongX) tri.rotateY(Math.PI / 2); tri.translate(alongX ? (e < 0 ? x0 + T / 2 : x1 - T / 2) : cx, H, alongX ? cz : (e < 0 ? z0 + T / 2 : z1 - T / 2)); stone.push(tri); } };
    gableArm(CROSS.x0 - 0.6, CROSS.tx0, -CROSS.hw - 0.6, CROSS.hw + 0.6, true); gableArm(CROSS.tx1, CROSS.x1 + 0.6, -CROSS.hw - 0.6, CROSS.hw + 0.6, true);
    { const S2 = (CROSS.tx1 - CROSS.tx0) / 2 + 0.2; gableArm(CROSS.tx0 - 0.6, CROSS.tx1 + 0.6, -CROSS.thw - 0.6, -S2, false, [-1]); gableArm(CROSS.tx0 - 0.6, CROSS.tx1 + 0.6, S2, CROSS.thw + 0.6, false, [1]); }   // geçişin üstü açık: kubbe görünsün
    // geçiş üstünde kare kaide, on iki köşeli kasnak (pencereli), konik külah
    { const S2 = (CROSS.tx1 - CROSS.tx0) / 2 + 0.2, bh = DOME.drum0 - H + 1.5, by = H + bh / 2 - 0.5;   // içi boş kare kaide
      for (const s2 of [-1, 1]) { stone.push(at(bx(S2 * 2, bh, 0.8, 3), CROSS.cx, by, s2 * (S2 - 0.4)), at(bx(0.8, bh, S2 * 2, 3), CROSS.cx + s2 * (S2 - 0.4), by, 0)); }
      const sq = new THREE.Shape(); sq.moveTo(-S2, -S2); sq.lineTo(S2, -S2); sq.lineTo(S2, S2); sq.lineTo(-S2, S2); sq.closePath(); const hole = new THREE.Path(); hole.absarc(0, 0, DOME.r, 0, Math.PI * 2, false); sq.holes.push(hole);
      for (const yy of [H - 0.05, DOME.drum0]) { const ring = new THREE.ShapeGeometry(sq, 24); ring.rotateX(-Math.PI / 2); ring.translate(CROSS.cx, yy, 0); plaster.push(ring); }
      // kolların iç tavanı: çatının alt yüzü içeriden görünmesin
      for (const [x0, x1, z0, z1] of [[CROSS.x0, CROSS.cx - S2, -CROSS.hw, CROSS.hw], [CROSS.cx + S2, CROSS.x1, -CROSS.hw, CROSS.hw], [CROSS.tx0, CROSS.tx1, S2, CROSS.thw], [CROSS.tx0, CROSS.tx1, -CROSS.thw, -S2]]) { const c = new THREE.PlaneGeometry(x1 - x0, z1 - z0); c.rotateX(Math.PI / 2); plaster.push(at(c, (x0 + x1) / 2, H - 0.05, (z0 + z1) / 2)); } }
    const drum = new THREE.CylinderGeometry(DOME.r + 0.6, DOME.r + 0.6, DOME.drum1 - DOME.drum0, 12, 1, true); const du = drum.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < du.count; i++) du.setXY(i, du.getX(i) * 8, du.getY(i) * 2); stone.push(at(drum, CROSS.cx, (DOME.drum0 + DOME.drum1) / 2, 0));
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + Math.PI / 12, w = new THREE.PlaneGeometry(0.6, 2.2); w.rotateY(Math.PI / 2 - a); w.translate(CROSS.cx + Math.cos(a) * (DOME.r + 0.62), (DOME.drum0 + DOME.drum1) / 2, Math.sin(a) * (DOME.r + 0.62)); dark.push(w);
      const ar = new THREE.TorusGeometry(0.55, 0.08, 5, 10, Math.PI); ar.rotateY(Math.PI / 2 - a); ar.translate(CROSS.cx + Math.cos(a) * (DOME.r + 0.68), (DOME.drum0 + DOME.drum1) / 2 + 1.1, Math.sin(a) * (DOME.r + 0.68)); stone.push(ar);
      const b2 = a + Math.PI / 12; stone.push(at(new THREE.CylinderGeometry(0.1, 0.1, DOME.drum1 - DOME.drum0 - 0.4, 6), CROSS.cx + Math.cos(b2) * (DOME.r + 0.66), (DOME.drum0 + DOME.drum1) / 2, Math.sin(b2) * (DOME.r + 0.66))); }
    const cone = at(new THREE.ConeGeometry(DOME.r + 1.6, 6, 12, 1, true), CROSS.cx, DOME.drum1 - 0.4 + 3, 0);   // külah: yalnız dış yüz (içeriden kubbe görünür)
    roof.push(at(new THREE.CylinderGeometry(DOME.r + 1.6, DOME.r + 1.6, 0.3, 12, 1, true), CROSS.cx, DOME.drum1 - 0.4, 0));   // saçak halkası (içi açık)
    // sonradan eklenen giriş yapıları (alçak, tek eğimli çatılı) ve şapel kalıntısı
    const wood: THREE.BufferGeometry[] = [];
    for (const [x0, z0, x1, z1] of PORCHES) { const w = x1 - x0, d = z1 - z0; stone.push(at(bx(w, 5, d, 3), (x0 + x1) / 2, 2.5, (z0 + z1) / 2)); const rf = new THREE.BoxGeometry(w + 0.6, 0.22, d + 0.6); roof.push(at(rf, (x0 + x1) / 2, 5.2, (z0 + z1) / 2));
      // dış yüzde kapı: batıdaki giriş batıya, ötekiler kuzeye/güneye bakar
      const west = x1 <= CROSS.x0, fx = west ? x0 - 0.05 : (x0 + x1) / 2, fz = west ? (z0 + z1) / 2 : (z0 > 0 ? z1 + 0.05 : z0 - 0.05), ry = west ? -Math.PI / 2 : (z0 > 0 ? 0 : Math.PI);
      const door = new THREE.BoxGeometry(1.5, 2.6, 0.1); door.rotateY(ry); wood.push(at(door, fx, 1.3, fz));
      const tym = new THREE.CircleGeometry(0.75, 14, 0, Math.PI); tym.rotateY(ry); stone.push(at(tym, fx + (west ? -0.03 : 0), 2.6, fz + (west ? 0 : (z0 > 0 ? 0.03 : -0.03))));
      for (const rr of [0.85, 1.0]) { const ar = new THREE.TorusGeometry(rr, 0.07, 5, 14, Math.PI); ar.rotateY(ry); stone.push(at(ar, fx, 2.6, fz)); } }
    { const [x0, z0, x1, z1] = CHAPEL, w = x1 - x0, d = z1 - z0; for (const [px, pz, sw, sd, hh] of [[x0 + 0.4, (z0 + z1) / 2, 0.8, d, 4], [x1 - 0.4, (z0 + z1) / 2, 0.8, d, 3.2], [(x0 + x1) / 2, z0 + 0.4, w, 0.8, 3.6]] as const) stone.push(at(bx(sw, hh, sd, 3), px, hh / 2, pz));
      for (const s of [-1, 1]) stone.push(at(bx(w / 2 - 0.8, 2.4, 0.8, 3), (x0 + x1) / 2 + s * (w / 4 + 0.4), 1.2, z1 - 0.4)); }
    return { stone: merge(stone), roof: merge(roof), plaster: merge(plaster), dark: merge(dark), wood: merge(wood), cone };
  }, []);
  return <group>
    <mesh geometry={g.stone} material={m.stone} castShadow receiveShadow />
    <mesh geometry={g.roof} material={m.roof} castShadow receiveShadow />
    <mesh geometry={g.cone} material={m.cone} castShadow />
    <mesh geometry={g.wood} material={m.door} castShadow />
    <mesh geometry={g.plaster} material={m.plaster} receiveShadow />
    <mesh geometry={g.dark} material={m.dark} />
  </group>;
}
/** İç: zemin, dört paye ve kemerler, kasnak içi ve freskli kubbe, sütunlu apsis, kazı çukurları */
export function Interior({ m }: { m: Mats }) {
  const g = useMemo(() => {
    const stone: THREE.BufferGeometry[] = [], plaster: THREE.BufferGeometry[] = [], earth: THREE.BufferGeometry[] = [], wood: THREE.BufferGeometry[] = [], glow: THREE.BufferGeometry[] = [];
    const floor = new THREE.Shape(); OUTLINE.forEach(([x, z], i) => (i ? floor.lineTo(x, -z) : floor.moveTo(x, -z))); floor.closePath(); const fl = new THREE.ShapeGeometry(floor); fl.rotateX(-Math.PI / 2); fl.translate(0, 0.03, 0); const fu = fl.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < fu.count; i++) fu.setXY(i, fu.getX(i) / 4, fu.getY(i) / 4); stone.push(fl);
    const P = 3.4, PH = H + 1; for (const sx of [-1, 1]) for (const sz of [-1, 1]) stone.push(at(bx(1.6, PH, 1.6, 3), CROSS.cx + sx * P, PH / 2, sz * P));
    for (const s of [-1, 1]) { stone.push(at(bx(P * 2 + 1.6, 1.2, 1.6, 3), CROSS.cx, PH - 0.6, s * P), at(bx(1.6, 1.2, P * 2 + 1.6, 3), CROSS.cx + s * P, PH - 0.6, 0)); }   // kemer kirişleri yüksekte: pencereden kubbe görünür
    const drumIn = new THREE.CylinderGeometry(DOME.r, DOME.r, DOME.drum1 - H + 0.2, 12, 1, true); plaster.push(at(drumIn, CROSS.cx, (H + DOME.drum1) / 2, 0));
    // apsis: doğu duvarının iç yüzüne yaslı yarım silindir, yarım kubbe, sütunlar
    const AR = CROSS.hw - 1, ax = CROSS.x1 - T / 2 - 0.05, ac = ax - AR, apse = new THREE.CylinderGeometry(AR, AR, 8.5, 20, 1, true, 0, Math.PI), au = apse.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < au.count; i++) au.setXY(i, au.getX(i) * 2.5, au.getY(i) * 1.7); plaster.push(at(apse, ac, 4.25, 0));
    const du = drumIn.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < du.count; i++) du.setXY(i, du.getX(i) * 5.5, du.getY(i) * 1.5);   // yarım daire doğuya taşar, içi batıya bakar
    const conch = new THREE.SphereGeometry(AR, 20, 10, 0, Math.PI, 0, Math.PI / 2); conch.rotateY(Math.PI / 2); plaster.push(at(conch, ac, 8.5, 0));
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k / 6) * Math.PI, x = ac + Math.cos(a) * (AR - 0.7), z = Math.sin(a) * (AR - 0.7); stone.push(at(new THREE.CylinderGeometry(0.22, 0.26, 4.2, 10), x, 2.1, z), at(bx(0.6, 0.3, 0.6, 1), x, 4.35, z));
      if (k < 6) { const b = a + Math.PI / 12, rr = (AR - 0.7) * Math.sin(Math.PI / 12), arc = new THREE.TorusGeometry(rr, 0.13, 5, 10, Math.PI); arc.rotateY(-b - Math.PI / 2); stone.push(at(arc, ac + Math.cos(b) * (AR - 0.72), 4.5, Math.sin(b) * (AR - 0.72)));
        if (k % 2 === 1 || k === 2) glow.push(at(new THREE.PlaneGeometry(0.4, 1.5).rotateY(-Math.PI / 2 - b), ac + Math.cos(b) * (AR - 0.03), 6.6, Math.sin(b) * (AR - 0.03))); } }
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + Math.PI / 12; glow.push(at(new THREE.PlaneGeometry(0.6, 2.2).rotateY(-Math.PI / 2 - a), CROSS.cx + Math.cos(a) * (DOME.r - 0.03), (DOME.drum0 + DOME.drum1) / 2, Math.sin(a) * (DOME.r - 0.03))); }
    for (const s of [-1, 1]) for (const along of [0, 1]) { const arc = new THREE.TorusGeometry(P - 0.8, 0.5, 6, 16, Math.PI); if (along) arc.rotateY(Math.PI / 2); stone.push(at(arc, CROSS.cx + (along ? s * P : 0), PH - 1.2 - (P - 0.8), along ? 0 : s * P)); }
    stone.push(at(bx(1.4, 1, 2.4, 1), ac + 1.2, 0.5, 0));
    // kazı: batı kolunda çukurlar, taş temeller, tahta yürüme yolu ve korkuluk
    for (const [x, z, w, d] of [[-11, -1.5, 4, 3], [-5.5, 2, 3, 2.4], [-13.5, 2.6, 2.4, 1.6]] as const) { earth.push(at(bx(w, 0.06, d, 1), x, 0.04, z)); for (let k = 0; k < 6; k++) stone.push(at(bx(0.5 + Math.random() * 0.4, 0.3, 0.4, 1), x - w / 2 + 0.3 + k * (w / 6), 0.12, z + (k % 2 ? d / 2 - 0.3 : -d / 2 + 0.3))); }
    wood.push(at(bx(14, 0.08, 1.2, 1), -9, 0.25, -3.8)); for (let x = -16; x <= -2; x += 1.4) wood.push(at(new THREE.BoxGeometry(0.06, 0.9, 0.06), x, 0.7, -3.2)); wood.push(at(new THREE.BoxGeometry(14, 0.05, 0.05), -9, 1.15, -3.2));
    return { stone: merge(stone), plaster: merge(plaster), earth: merge(earth), wood: merge(wood), glow: merge(glow) };
  }, []);
  return <group>
    <mesh geometry={g.stone} material={m.stone} receiveShadow castShadow />
    <mesh geometry={g.plaster} material={m.plaster} receiveShadow />
    <mesh geometry={g.earth} material={m.earth} receiveShadow />
    <mesh geometry={g.wood} material={m.wood} />
    <mesh geometry={g.glow}><meshBasicMaterial color="#fff6e2" side={THREE.DoubleSide} toneMapped={false} /></mesh>
    <mesh position={[CROSS.cx, DOME.drum1, 0]} scale={[1, 0.7, 1]} material={m.fresco}><sphereGeometry args={[DOME.r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <pointLight position={[CROSS.cx, 7, 0]} intensity={30} distance={26} decay={1.4} color="#ffe9cc" />
    <pointLight position={[-8, 6, 0]} intensity={18} distance={18} decay={1.4} color="#ffe9cc" />
    <pointLight position={[CROSS.x1 - 4, 5, 0]} intensity={14} distance={12} decay={1.4} color="#ffe9cc" />
    <pointLight position={[CROSS.cx, DOME.drum1 - 1, 0]} intensity={16} distance={10} decay={1.4} color="#fff2dc" />
  </group>;
}
/** Pencere altlarındaki çıkma taşları ve köy evleri */
export function Village({ m }: { m: Mats }) {
  const g = useMemo(() => { const st: THREE.BufferGeometry[] = [], wd: THREE.BufferGeometry[] = [], rf: THREE.BufferGeometry[] = [], wh: THREE.BufferGeometry[] = [];
    for (const p of PEEKS) { const b = new THREE.DodecahedronGeometry(0.75, 0); b.scale(1.1, 0.55, 0.9); st.push(at(b, p.stand[0], 0.35, p.stand[1])); }
    for (const [x0, z0, x1, z1] of HOUSES) { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = groundY(cx, cz); st.push(at(bx(w, 0.8, d, 3), cx, y + 0.4, cz)); wh.push(at(bx(w, 4.4, d, 3), cx, y + 3, cz)); wd.push(at(bx(w + 0.5, 0.25, d + 0.5, 2), cx, y + 5.2, cz)); const r = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); r.rotateY(Math.PI / 4); r.scale(w + 1.6, 2, d + 1.6); rf.push(at(r, cx, y + 6, cz)); }
    return { st: merge(st), wd: merge(wd), rf: merge(rf), wh: merge(wh) }; }, []);
  return <group>
    <mesh geometry={g.st} material={m.stone} castShadow receiveShadow />
    <mesh geometry={g.wd} material={m.wood} castShadow receiveShadow />
    <mesh geometry={g.wh} material={m.white} castShadow receiveShadow />
    <mesh geometry={g.rf} material={m.roof} castShadow receiveShadow />
  </group>;
}
