/**
 * Tillo — 3B modeller: kesme taş türbe (sekizgen, iki katlı, kurşun kubbeli; batıda kapı, doğuda pencereler), bitişik bölüm, ışık kulesi, iki sanduka, köy evleri,
 * doğuda gedikli sırt, güneş ve ışık hüzmesi. Ölçüler ve biçimler TEMSİLÎDİR (docs/TILLO.md).
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bx, groundTex, mountainGeo, stoneTex, weather } from '../shared/scenery';
import { DOOR, HOUSES, RIDGE, ROOM, SAND, TOWER, WINDOWS, WING, WIN_Y, groundY } from './site';

export function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!;
type Parts = THREE.BufferGeometry[];
const slab = (p: Parts, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, s = 2) => { if (x1 - x0 < 0.01 || z1 - z0 < 0.01 || y1 - y0 < 0.01) return; const g = bx(x1 - x0, y1 - y0, z1 - z0, s); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); p.push(g); };
const H = ROOM.half, T = ROOM.t, WW = 0.55, WH = 0.8;

export interface Mats { stone: THREE.MeshStandardMaterial; dressed: THREE.MeshStandardMaterial; dark: THREE.MeshStandardMaterial; cloth: THREE.MeshStandardMaterial; plaster: THREE.MeshStandardMaterial; lead: THREE.MeshStandardMaterial }
export function useMats(): Mats {
  return useMemo(() => {
    const st = stoneTex('tillo-tas', ['#b9a27f', '#ae9774', '#c3ad8a', '#a48d6b'], [26, 14], [44, 40]);
    const dr = stoneTex('tillo-kesme', ['#d0a873', '#c89f6a', '#d6b07d'], [22, 6], [60, 30]);
    return {
      stone: weather(new THREE.MeshStandardMaterial({ map: st.map, bumpMap: st.bump, bumpScale: 0.5, roughness: 0.92 })),
      dressed: weather(new THREE.MeshStandardMaterial({ map: dr.map, bumpMap: dr.bump, bumpScale: 0.4, roughness: 0.9 })),
      dark: new THREE.MeshStandardMaterial({ color: '#2a231c', roughness: 1 }),
      cloth: new THREE.MeshStandardMaterial({ color: '#2f5a3c', roughness: 0.95 }),
      plaster: new THREE.MeshStandardMaterial({ color: '#e7dcc6', roughness: 0.95 }),
      lead: new THREE.MeshStandardMaterial({ color: '#6d6a68', roughness: 0.6, metalness: 0.25 }),
    };
  }, []);
}

const T8 = Math.tan(Math.PI / 8);
/** Kurşun kaplı basık kubbe, dilim çizgileri ve hilalli alem */
function leadDome(p: Parts, x: number, y: number, z: number, r: number, k = 0.42) {
  const d = new THREE.SphereGeometry(r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); d.scale(1, k, 1); d.translate(x, y, z); p.push(d);
  for (let i = 0; i < 16; i++) { const t = new THREE.TorusGeometry(r, 0.035, 4, 10, Math.PI / 2); t.scale(1, k, 1); t.rotateY((i / 16) * Math.PI * 2); t.translate(x, y, z); p.push(t); }
  const h = r * 0.05 + 0.1, top = y + r * k; for (const [dy, q] of [[0.1, h * 1.5], [0.5, h * 1.2], [0.85, h * 0.9]] as const) { const b = new THREE.SphereGeometry(q, 10, 8); b.translate(x, top + dy * r * 0.35, z); p.push(b); }
  const st = new THREE.CylinderGeometry(0.035, 0.05, r * 0.5, 6); st.translate(x, top + r * 0.22, z); p.push(st); const c = new THREE.TorusGeometry(h * 1.3, h * 0.28, 5, 14, Math.PI * 1.6); c.rotateZ(Math.PI * 0.7); c.translate(x, top + r * 0.5 + h, z); p.push(c);
}
const octa = (a0: number, a1: number, h: number) => { const g = new THREE.CylinderGeometry(a1 / Math.cos(Math.PI / 8), a0 / Math.cos(Math.PI / 8), h, 8); g.rotateY(Math.PI / 8); const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * a0 * 3.3, uv.getY(i) * h * 0.5); return g; };
const archShape = (w: number, h: number) => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath(); return s; };
/** Türbe: sekizgen, iki katlı kesme taş gövde, kurşun kubbe (biçim gerçek fotoğraflardan); batıda kapı, doğuda pencereler; içeride sıva ve iki sanduka. win: açık pencere */
export function Tomb({ m, win }: { m: Mats; win: number }) {
  const g = useMemo(() => { const walls: Parts = [], inner: Parts = [], sand: Parts = [], covers: Parts = [], lead: Parts = [], dark: Parts = [], A = H + T, W = A * T8, y1 = ROOM.H;
    // duvar parçası: yüzün yerel eksenlerinde (u: yüz boyunca, dışa T kalınlık); k = 0 doğu, 4 batı
    const seg = (out: Parts, k: number, u0: number, u1: number, v0: number, v1: number, n0 = H, n1 = A, s = 2) => { if (u1 - u0 < 0.01) return; const q = bx(n1 - n0, v1 - v0, u1 - u0, s); q.translate((n0 + n1) / 2, (v0 + v1) / 2, (u0 + u1) / 2); q.rotateY((-k * Math.PI) / 4); out.push(q); };
    const iw = H * T8 - 0.02;
    for (const k of [1, 2, 3, 5, 6, 7]) { seg(walls, k, -W, W, 0, y1); seg(inner, k, -iw, iw, 0.15, y1 - 0.05, H - 0.03, H - 0.01, 3); }
    // batı: kapı
    seg(walls, 4, -W, -DOOR.w / 2, 0, y1); seg(walls, 4, DOOR.w / 2, W, 0, y1); seg(walls, 4, -DOOR.w / 2, DOOR.w / 2, 2.4, y1); seg(inner, 4, -iw, -DOOR.w / 2, 0.15, y1 - 0.05, H - 0.03, H - 0.01, 3); seg(inner, 4, DOOR.w / 2, iw, 0.15, y1 - 0.05, H - 0.03, H - 0.01, 3);
    // doğu: üç pencere yuvası
    const zs = [-W, ...WINDOWS.flatMap((z) => [z - WW / 2, z + WW / 2]), W]; for (let i = 0; i < zs.length - 1; i += 2) seg(walls, 0, zs[i], zs[i + 1], 0, y1);
    const zi = [-iw, ...WINDOWS.flatMap((z) => [z - WW / 2, z + WW / 2]), iw]; for (let i = 0; i < zi.length - 1; i += 2) seg(inner, 0, zi[i], zi[i + 1], 0.15, y1 - 0.05, H - 0.03, H - 0.01, 3); for (const z of WINDOWS) { seg(inner, 0, z - WW / 2, Math.min(iw, z + WW / 2), 0.15, WIN_Y - WH / 2, H - 0.03, H - 0.01, 3); seg(inner, 0, z - WW / 2, Math.min(iw, z + WW / 2), WIN_Y + WH / 2, y1 - 0.05, H - 0.03, H - 0.01, 3); }
    for (const z of WINDOWS) { seg(walls, 0, z - WW / 2, z + WW / 2, 0, WIN_Y - WH / 2); seg(walls, 0, z - WW / 2, z + WW / 2, WIN_Y + WH / 2, y1); }
    // kurşun saçak, geri çekilen üst kat, ikinci saçak, kubbe
    const put = (out: Parts, a0: number, a1: number, y: number, h: number) => { const o = octa(a0, a1, h); o.translate(0, y + h / 2, 0); out.push(o); };
    put(lead, A + 0.35, A + 0.35, y1, 0.18); put(lead, A + 0.3, A - 0.4, y1 + 0.18, 0.3); put(walls, A - 0.45, A - 0.45, y1 + 0.2, 2.5); put(lead, A - 0.1, A - 0.1, y1 + 2.7, 0.18); put(lead, A - 0.15, A - 0.9, y1 + 2.88, 0.35); leadDome(lead, 0, y1 + 3.2, 0, A - 0.85);
    // pencereler: altta demirli dikdörtgen, üstte kemerli
    for (const k of [1, 2, 3, 5, 7]) for (const [w, h, y, a] of [[0.9, 1.5, 1.1, A], [0.75, 1.5, 5.4, A], [0.6, 1.1, y1 + 0.9, A - 0.45]] as const) { const q = new THREE.ShapeGeometry(archShape(w, h), 6); q.rotateY(Math.PI / 2); q.translate(a + 0.02, y, 0); q.rotateY((-k * Math.PI) / 4); dark.push(q); }
    const cl = octa(H, H, 0.02); cl.translate(0, y1 - 0.05, 0); inner.push(cl);
    // sandukalar: taş kaide + yeşil örtü, başta sarık taşı
    for (const sx of SAND.xs) { slab(sand, sx - SAND.w / 2, sx + SAND.w / 2, SAND.z0, SAND.z1, 0.15, 0.55, 1); const c = bx(SAND.w + 0.08, 0.4, SAND.z1 - SAND.z0 + 0.06, 1); c.translate(sx, 0.75, (SAND.z0 + SAND.z1) / 2); covers.push(c);
      const hs = new THREE.CylinderGeometry(0.16, 0.13, 0.5, 12); hs.translate(sx, 1.2, SAND.z0 + 0.15); sand.push(hs); const tb = new THREE.SphereGeometry(0.2, 12, 8); tb.scale(1, 0.7, 1); tb.translate(sx, 1.5, SAND.z0 + 0.15); covers.push(tb); }
    // bitişik alçak bölüm: iki basık kubbe, pencereler
    const w = WING, cx = (w.x0 + w.x1) / 2; slab(walls, w.x0, w.x1, w.z0, w.z1, 0, w.h); slab(lead, w.x0 - 0.25, w.x1 + 0.25, w.z0 - 0.25, w.z1, w.h, w.h + 0.2);
    for (const z of [-14, -8.8]) { const o = octa(2.7, 2.7, 0.7); o.translate(cx, w.h + 0.5, z); walls.push(o); leadDome(lead, cx, w.h + 0.85, z, 2.75, 0.32); }
    for (const z of [-15.2, -12.2, -9.2]) for (const s of [-1, 1]) { const q = new THREE.ShapeGeometry(archShape(0.8, 1.4), 6); q.rotateY((s * Math.PI) / 2); q.translate(s > 0 ? w.x1 + 0.02 : w.x0 - 0.02, 1.3, z); dark.push(q); }
    // ışık kulesi: kare kaide, yukarı doğru daralan sekizgen gövde, açık köşk ve külah
    const t = TOWER, tw = (o: THREE.BufferGeometry, y: number, out: Parts) => { o.translate(t.x, y, t.z); out.push(o); }; slab(walls, t.x - 2, t.x + 2, t.z - 2, t.z + 2, 0, 5.6);
    tw(octa(1.75, 1.05, t.h - 7.6), 5.6 + (t.h - 7.6) / 2, walls); tw(octa(1.3, 1.3, 0.25), t.h - 1.9, walls); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8, c = new THREE.CylinderGeometry(0.13, 0.13, 1.2, 8); c.translate(t.x + Math.cos(a) * 1.05, t.h - 1.2, t.z + Math.sin(a) * 1.05); walls.push(c); }
    tw(octa(1.35, 1.35, 0.2), t.h - 0.5, walls); tw(octa(1.25, 0.05, 1.2), t.h + 0.2, lead); const al = new THREE.CylinderGeometry(0.03, 0.05, 1, 6); al.translate(t.x, t.h + 1.2, t.z); lead.push(al);
    return { walls: merge(walls), inner: merge(inner), sand: merge(sand), covers: merge(covers), lead: merge(lead), dark: merge(dark) }; }, []);
  // örülü (kapalı) pencereler: açık olan dışındakiler
  const plugs = useMemo(() => WINDOWS.map((z) => { const q = bx(T - 0.06, WH, WW, 1); q.translate(H + T / 2, WIN_Y, z); return q; }), []);
  return <group>
    <mesh geometry={g.walls} material={m.dressed} castShadow receiveShadow />
    <mesh geometry={g.inner} material={m.plaster} receiveShadow />
    <mesh geometry={g.lead} material={m.lead} castShadow receiveShadow />
    <mesh geometry={g.dark} material={m.dark} />
    <mesh geometry={g.sand} material={m.stone} castShadow receiveShadow />
    <mesh geometry={g.covers} material={m.cloth} castShadow receiveShadow />
    {plugs.map((q, i) => i !== win && <mesh key={i} geometry={q} material={m.stone} castShadow receiveShadow />)}
    <mesh rotation-x={-Math.PI / 2} rotation-z={Math.PI / 8} position={[0, 0.18, 0]} receiveShadow><circleGeometry args={[(H + 0.1) / Math.cos(Math.PI / 8), 8]} /><meshStandardMaterial color="#a8987c" roughness={0.95} /></mesh>
  </group>;
}
/** Köy evleri: düz damlı taş evler */
export function Houses({ m }: { m: Mats }) {
  const g = useMemo(() => { const p: Parts = [], d: Parts = []; for (const h of HOUSES) { slab(p, h.x - h.w / 2, h.x + h.w / 2, h.z - h.d / 2, h.z + h.d / 2, -0.5, h.h, 2.5); slab(p, h.x - h.w / 2 - 0.15, h.x + h.w / 2 + 0.15, h.z - h.d / 2 - 0.15, h.z + h.d / 2 + 0.15, h.h, h.h + 0.3, 1.5);
    for (const s of [-1, 1]) { const w = new THREE.PlaneGeometry(0.7, 0.9); w.translate(h.x + s * h.w * 0.25, h.h * 0.55, h.z + h.d / 2 + 0.01); d.push(w); const w2 = new THREE.PlaneGeometry(0.7, 0.9); w2.rotateY((s * Math.PI) / 2); w2.translate(h.x + s * (h.w / 2 + 0.01), h.h * 0.55, h.z); d.push(w2); } { const k = new THREE.PlaneGeometry(1.1, 2); k.translate(h.x, 1, h.z + h.d / 2 + 0.012); d.push(k); } }
    return { p: merge(p), d: merge(d) }; }, []);
  return <group><mesh geometry={g.p} material={m.stone} castShadow receiveShadow /><mesh geometry={g.d} material={m.dark} /></group>;
}
/** Arazi + doğuda gedikli sırt (gedik tam doğu yönünde) */
export function Ground() {
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(900, 900, 180, 180); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), c = new THREE.Color(), a = new THREE.Color('#b79f6f'), b = new THREE.Color('#8f8a55');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = groundY(x, z);
      if (x > 30) { const t = Math.min(1, (x - 30) / (RIDGE.x - 30)), nf = Math.min(1, Math.max(0, 1 - (Math.abs(z) - 1.5) / 7.5)), near = Math.min(1, Math.max(0, (x - RIDGE.x + 20) / 20));
        const top = RIDGE.top * (1 - 0.88 * nf) + Math.sin(z * 0.05) * 3 * (1 - nf);
        y = Math.max(y, x < RIDGE.x ? t * t * (RIDGE.top * (1 - near) + top * near) : top - (x - RIDGE.x) * 0.3); }
      p.setY(i, y); c.copy(a).lerp(b, 0.4 + 0.3 * Math.sin(x * 0.07 + z * 0.05)); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }, []);
  const tex = useMemo(() => groundTex(), []);
  return <mesh geometry={geo} receiveShadow castShadow userData={{ noCast: true }}><meshStandardMaterial vertexColors map={tex.map} bumpMap={tex.bump} bumpScale={0.25} roughness={1} /></mesh>;
}
export function Hills() {
  const list = useMemo(() => { const r = rng(41), out: { p: [number, number, number]; g: THREE.BufferGeometry }[] = [];
    for (let i = 0; i < 8; i++) { const a = Math.PI * (0.6 + (i / 7) * 1.6) + r() * 0.15, dd = 800 + r() * 400; out.push({ p: [Math.cos(a) * dd, -10, Math.sin(a) * dd], g: mountainGeo(380 + r() * 200, 120 + r() * 100, 60 + i, 2, '#9a8a64') }); }
    return out; }, []);
  return <group userData={{ noCast: true }}>{list.map((mm, i) => <mesh key={i} geometry={mm.g} position={mm.p}><meshStandardMaterial vertexColors roughness={1} /></mesh>)}</group>;
}
/** Işık hüzmesi: pencereden sandukalara (ya da yanlış yere) giden saydam şerit ve vurduğu yerde parıltı */
export function Beam({ from, to, glow, on }: { from: [number, number, number]; to: [number, number, number]; glow: [number, number, number][]; on: number }) {
  const ref = useRef<THREE.Mesh>(null), mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd38a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  const gmat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffc46a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  useEffect(() => { const b = ref.current; if (!b) return; const a = new THREE.Vector3(...from), c = new THREE.Vector3(...to), d = c.clone().sub(a); b.position.copy(a).addScaledVector(d, 0.5); b.scale.set(0.42, 0.62, d.length()); b.lookAt(c); }, [from, to]);
  mat.opacity = 0.32 * on; gmat.opacity = 0.75 * on;
  return <group>
    <mesh ref={ref} material={mat}><boxGeometry args={[1, 1, 1]} /></mesh>
    {glow.map((p, i) => <mesh key={i} position={p} rotation-x={-Math.PI / 2} material={gmat}><circleGeometry args={[0.32, 20]} /></mesh>)}
  </group>;
}
