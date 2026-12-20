/**
 * Ayasofya — dış mekân. Yapının dışı hazır bir 3B modelden gelir:
 *   "Hagia Sophia (Ayasofya-i Kebir Camii) 3D Model", mikaillbayramm18, CC BY 4.0
 *   https://sketchfab.com/3d-models/04b270ff57b34b10a787eadb7081366e
 * Model sadeleştirildi (440 bin → 139 bin üçgen), dokular 1024 px WebP, meshopt ile sıkıştırıldı (76 MB → 2,4 MB). Sıva, payanda ve kurşun dokuları yeniden üretildi (README: Dış cephe v10). Cephenin orta bölümü eksene kaydırıldı, orta kapıda gerçek geçit açıldı (README: Dış cephe v9).
 * Model yalnızca avludayken çizilir; içeride batı cephesinin iç yüzü koddan gelir. Model yüklenemezse eski kod kabuğu görünür:
 * avlu, batı cephesi, payandalı ana kütle, pencereli timpanon duvarları,
 * 40 pencereli kasnak + kurşun kubbe + alem, yarım kubbeler, şerefeli dört minare, şadırvan, bahçe.
 * Topkapı'nın mimari kitini (kubbe, revak, pencere, dünya ölçekli UV) kullanır. Biçimler stilizedir; ölçüler yaklaşıktır.
 * İç mekân (HagiaScene) aynı koordinatlarda; dış kütlenin iç tarafa bakan yüzleri çizilmez.
 */
import { Component, Suspense, useEffect, useMemo, type ReactNode } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Alem, WindowRow, grass, makeMats, pointedWindow, sbox, scyl, uvScale, withRepeat, type Mats } from '../topkapi/kit';
import { Birds } from '../topkapi/Courtyards';
import { weatherShell } from './outsideWeather';
import { HERITAGE_TREES, MEKTEP, MUVAKKIT, OutsideHeritage } from './OutsideHeritage';
import { AISLE_Z, ARCH_Y, DOME_RISE, DOME_WINDOWS, NARTHEX, R, RING_Y, APEX_Y } from './hagia';
import { DOOR_HALF, FACADE_DOOR, FACADE_X, SADIRVAN, YARD, yardTrees, type Tree } from './walk';

const Y = new THREE.Vector3(0, 1, 0);
/** Ayasofya'nın dış sıvası: sıcak toprak/pembe tonu, ince kat silmeleri, hafif lekeler (4 m'de bir tekrar) */
function facadeTex() {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!;
  g.fillStyle = '#e3b48e'; g.fillRect(0, 0, n, n); let sd = 9; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,70,40' : '255,230,200'},${r() * 0.07})`; g.beginPath(); g.arc(r() * n, r() * n, 2 + r() * 10, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = 'rgba(255,236,210,.55)'; g.fillRect(0, 0, n, 10); g.fillStyle = 'rgba(90,50,30,.25)'; g.fillRect(0, 10, n, 3);
  for (let y = 40; y < n; y += 64) { g.fillStyle = 'rgba(160,96,62,.18)'; g.fillRect(0, y, n, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
/** z ekseni boyunca pencere sütunu (batı/doğu yüzleri için), yüz −x ya da +x */
function WinCol({ x, y, from, to, count, w = 1.2, h = 2.4, face, m }: { x: number; y: number; from: number; to: number; count: number; w?: number; h?: number; face: 1 | -1; m: Mats }) {
  const mesh = useMemo(() => { const g = pointedWindow(w, h), im = new THREE.InstancedMesh(g, m.window, count), M4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(Y, face > 0 ? Math.PI / 2 : -Math.PI / 2);
    for (let i = 0; i < count; i++) im.setMatrixAt(i, M4.compose(new THREE.Vector3(x + face * 0.03, y, from + ((i + 0.5) / count) * (to - from)), q, new THREE.Vector3(1, 1, 1))); return im; }, [x, y, from, to, count, w, h, face, m.window]);
  return <primitive object={mesh} />;
}
/** Payanda: tabanı geniş, yukarı daralan eğik kütle (Osmanlı döneminde eklenen destekler) */
function buttressGeo() {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(5.2, 0); s.lineTo(5.2, 5); s.lineTo(1.4, 23); s.lineTo(0, 23); s.lineTo(0, 0);
  return uvScale(new THREE.ExtrudeGeometry(s, { depth: 4, bevelEnabled: false }).translate(0, 0, -2), 0.25, 0.25);
}

/** Basit değer gürültüsü (fBm, 3 oktav) — çimdeki büyük ölçekli renk lekeleri ve ot tutamlarının yoğunluğu için */
function fbm(x: number, z: number) {
  const h = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const n = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), w = fz * fz * (3 - 2 * fz);
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - w) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * w; };
  return n(x * 0.08, z * 0.08) * 0.55 + n(x * 0.21 + 7, z * 0.21) * 0.3 + n(x * 0.6, z * 0.6 + 3) * 0.15;
}
const LAWN = { x: -92, w: 54, d: 44, z: 30 } as const;
/** Çim alanı: 1 m'lik ızgara, köşe renkleriyle kuru/koyu lekeler (doku tekrarı göze batmasın) */
function lawn(s: number) {
  const g = new THREE.PlaneGeometry(LAWN.w, LAWN.d, LAWN.w, LAWN.d), p = g.attributes.position, col: number[] = [];
  const dry = new THREE.Color(1.25, 1.12, 0.78), lush = new THREE.Color(0.78, 0.98, 0.74), c = new THREE.Color();   // malzeme rengini çarpan katsayılar
  for (let i = 0; i < p.count; i++) { const x = LAWN.x + p.getX(i), z = s * LAWN.z - p.getY(i), v = fbm(x, z); c.copy(lush).lerp(dry, Math.max(0, Math.min(1, (v - 0.35) * 1.6))).multiplyScalar(0.9 + fbm(z * 3, x * 3) * 0.2); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
/** Ot yaprağı dokusu: saydam zeminde ince sivri yapraklar (gri tonlu, renk örnekten gelir) */
function bladeTex(): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const W = 128, H = 64, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); if (!g) return null;
  let sd = 9; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) {
    const x = 4 + r() * (W - 8), h = H * (0.45 + r() * 0.55), lean = (r() - 0.5) * 18, w = 1.6 + r() * 1.8, v = Math.round(120 + r() * 110);
    const gr = g.createLinearGradient(0, H, 0, H - h); gr.addColorStop(0, `rgb(${v * 0.55},${v * 0.55},${v * 0.55})`); gr.addColorStop(1, `rgb(${v},${v},${v})`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, H); g.quadraticCurveTo(x + lean * 0.4, H - h * 0.6, x + lean, H - h); g.quadraticCurveTo(x + lean * 0.4 + w * 0.5, H - h * 0.6, x + w, H); g.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Ot tutamları: çapraz üç kart; normaller yukarı (zeminle aynı ışığı alır), iki yüz için ters sarımlı ikinci üçgenler. Gölge düşürmez. */
function GrassTufts({ low }: { low: boolean }) {
  const mesh = useMemo(() => {
    const pos: number[] = [], uv: number[] = [];
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI, cx = Math.cos(a) * 0.5, cz = Math.sin(a) * 0.5;
      const P = [[-cx, 0, -cz], [cx, 0, cz], [cx, 1, cz], [-cx, 1, -cz]], U = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (const v of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) { pos.push(...P[v]); uv.push(...U[v]); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const mat = new THREE.MeshStandardMaterial({ map: bladeTex(), alphaTest: 0.5, roughness: 0.95 });
    const n = low ? 1500 : 6000, im = new THREE.InstancedMesh(geo, mat, n), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), dry = new THREE.Color('#9aa648'), lush = new THREE.Color('#5f9a32');
    let sd = 17, k = 0; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let t = 0; t < n * 3 && k < n; t++) {
      const s = r() < 0.5 ? -1 : 1, x = LAWN.x + (r() - 0.5) * (LAWN.w - 1), z = s * (LAWN.z + (r() - 0.5) * (LAWN.d - 1));
      if (Math.abs(z) < 9 || r() > 0.55 + fbm(z * 2, x * 2) * 0.6) continue;   // yol kenarındaki çiçek tarhı boş; yoğunluk lekeli
      const w = 0.25 + r() * 0.3, h = 0.1 + r() * 0.16, v = fbm(x, z);
      im.setMatrixAt(k, M4.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(Y, r() * 6.3), new THREE.Vector3(w, h, w)));
      im.setColorAt(k++, c.copy(lush).lerp(dry, Math.max(0, Math.min(1, (v - 0.35) * 1.6))).multiplyScalar(0.6 + r() * 0.25));
    }
    im.count = k; im.receiveShadow = true; return im;
  }, [low]);
  return <primitive object={mesh} />;
}
/** Avlu döşemesi: düzensiz genişlikte kireçtaşı plakalar, ince koyu derz, plaka başına ton farkı ve aşınma lekeleri (4 × 4 m, dikişsiz) */
function slabTex(): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); if (!g) return null;
  let sd = 41; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#6f675c'; g.fillRect(0, 0, S, S);
  const rows = 6, rh = S / rows;
  for (let j = 0; j < rows; j++) {
    let x = -r() * 80;
    while (x < S) {
      const w = 60 + r() * 90, v = 0.86 + r() * 0.14, base = [Math.round(214 * v), Math.round(204 * v), Math.round(186 * v)];
      g.fillStyle = `rgb(${base})`; for (const ox of [-S, 0, S]) g.fillRect(x + ox + 1.5, j * rh + 1.5, w - 3, rh - 3);   // yatay dikişsiz
      for (let k = 0; k < 14; k++) {   // aşınma, leke
        const cx = x + r() * w, cy = j * rh + 4 + r() * (rh - 8), d = r() < 0.5 ? 255 : 60;
        g.fillStyle = `rgba(${d},${d},${d},${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(((cx % S) + S) % S, cy, 4 + r() * 18, 3 + r() * 10, r() * 3, 0, 6.283); g.fill();
      }
      x += w; if (x > S - 50 && x < S) x = S;   // son plaka çok dar kalmasın
    }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}
/** Çınar kabuğu: açık krem zemin üzerinde zeytin-gri yamalar (çınarın dökülen kabuğu) */
function barkTex(): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); if (!g) return null;
  let sd = 13; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#cfc6a8'; g.fillRect(0, 0, S, S);
  const PAL = ['#8a8466', '#9c9a78', '#6f6b55', '#b4ac8a', '#a39270'];
  for (let i = 0; i < 160; i++) {
    const x = r() * S, y = r() * S, w = 8 + r() * 26, h = 6 + r() * 18; g.fillStyle = PAL[Math.floor(r() * PAL.length)];
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + ox, y + oy, w, h, r() * 0.6 - 0.3, 0, 6.283); g.fill(); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2); return t;
}
function Ground() {
  const M = useMemo(() => {
    const g = withRepeat(grass(), 18, 15), slab = slabTex(); if (slab) slab.repeat.set((YARD.x1 - YARD.x0) / 4, YARD.z / 2);
    return { pave: new THREE.MeshStandardMaterial({ map: slab, roughness: 0.9, color: '#ece6da' }), grass: new THREE.MeshStandardMaterial({ map: g.map, roughness: 0.95, color: '#a7b48c', vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1 }), far: new THREE.MeshStandardMaterial({ color: '#b3ab9c', roughness: 1 }), soil: new THREE.MeshStandardMaterial({ color: '#5b4230', roughness: 1 }) };
  }, []);
  const W = YARD.x1 - YARD.x0;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.06, 0]} material={M.far} receiveShadow><planeGeometry args={[700, 700]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[(YARD.x0 + YARD.x1) / 2, -0.02, 0]} material={M.pave} receiveShadow><planeGeometry args={[W, YARD.z * 2]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} rotation-x={-Math.PI / 2} position={[-92, 0.0, s * 30]} material={M.grass} geometry={lawn(s)} receiveShadow />)}
      {[-1, 1].map((s) => <mesh key={`b${s}`} position={[-92, 0.04, s * 7.6]} material={M.soil}><boxGeometry args={[54, 0.08, 1.4]} /></mesh>)}
    </group>
  );
}
/** Lale tarhları: tek renkli kümeler (aralarda boşluk), boy/eğim farkı, sap + iki şerit yaprak. Tarh şeridi değişmedi (z ±7,6). */
function Flowers({ low }: { low: boolean }) {
  const meshes = useMemo(() => {
    const per = low ? 160 : 420, n = per * 2;
    const head = new THREE.CylinderGeometry(0.075, 0.05, 0.13, 6, 1).translate(0, 0.4, 0);   // kadeh biçimli çiçek
    const leafG = new THREE.ConeGeometry(0.05, 0.3, 3).scale(1, 1, 0.25).translate(0, 0.15, 0);
    const lg2 = leafG.clone().rotateZ(0.35).translate(0.03, 0, 0); leafG.rotateZ(-0.3).rotateY(1.9).translate(-0.02, 0, 0.01);
    const stemG = new THREE.CylinderGeometry(0.008, 0.01, 0.34, 4).translate(0, 0.17, 0);
    const plant = mergeGeometries([stemG, leafG, lg2])!;
    const fl = new THREE.InstancedMesh(head, new THREE.MeshStandardMaterial({ roughness: 0.55 }), n);
    const st = new THREE.InstancedMesh(plant, new THREE.MeshStandardMaterial({ color: '#4d7a34', roughness: 0.9 }), n);
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), PAL = ['#c81d25', '#e8b923', '#f1ece2', '#d94f8f', '#8e2a5a', '#e2672a'];
    let sd = 3; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    let i = 0;
    for (const s of [-1, 1]) {
      const end = i + per; let x = -119 + r() * 1.5;
      while (i < end && x < -65.5) {
        const R = 0.5 + r() * 0.9, cnt = Math.round(R * (14 + r() * 10)), base = PAL[Math.floor(r() * PAL.length)], zc = s * (7.6 + (r() - 0.5) * 0.5);
        for (let j = 0; j < cnt && i < end; j++) {
          const gx = (r() + r() + r() - 1.5) * R, gz = (r() + r() - 1) * 0.55;   // yaklaşık normal dağılım
          const p = new THREE.Vector3(x + R + gx, 0.06, Math.max(6.95, Math.min(8.25, Math.abs(zc + s * gz))) * s), k = 0.75 + r() * 0.5;
          M4.compose(p, q.setFromEuler(e.set((r() - 0.5) * 0.25, r() * 6.3, (r() - 0.5) * 0.25)), new THREE.Vector3(k, k * (0.85 + r() * 0.3), k));
          fl.setMatrixAt(i, M4); st.setMatrixAt(i, M4);
          fl.setColorAt(i++, c.set(r() < 0.06 ? PAL[Math.floor(r() * PAL.length)] : base).multiplyScalar(0.85 + r() * 0.2));   // kümede tek tük başka renk
        }
        x += 2 * R + (r() < 0.25 ? 0.6 + r() * 1.4 : r() * 0.3);   // ara sıra boş kalan toprak
      }
      // kalan örnekleri görünmez yap
      for (; i < end; i++) { M4.makeScale(0, 0, 0); fl.setMatrixAt(i, M4); st.setMatrixAt(i, M4); fl.setColorAt(i, c.set('#000')); }
    }
    return { fl, st };
  }, [low]);
  return <><primitive object={meshes.st} /><primitive object={meshes.fl} /></>;
}
/** Yaprak dokusu (tuvalde üretilir, gri tonlu; renk örnek/köşe renginden gelir). `card`: saydam yaprak kümesi; değilse döşenen dolu yaprak yüzeyi */
function leafTex(card: boolean): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); if (!g) return null;
  let sd = card ? 3 : 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  if (!card) { g.fillStyle = '#4a4a4a'; g.fillRect(0, 0, S, S); }
  const n = card ? 320 : 1400;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * S * 0.42, x = card ? S / 2 + Math.cos(a) * d : r() * S, y = card ? S / 2 + Math.sin(a) * d * 0.9 : r() * S;
    const v = Math.round(90 + (i / n) * 120 + r() * 40), sz = card ? 7 + r() * 9 : 3 + r() * 4, rot = r() * 6.283;
    g.fillStyle = `rgb(${v},${v},${v})`;
    for (const ox of card ? [0] : [-S, 0, S]) for (const oy of card ? [0] : [-S, 0, S]) {
      if (!card && (Math.abs(x + ox - S / 2) > S / 2 + 8 || Math.abs(y + oy - S / 2) > S / 2 + 8)) continue;
      g.save(); g.translate(x + ox, y + oy); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, sz, sz * 0.55, 0, 0, 6.283); g.fill(); g.restore();
    }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (!card) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 5); }
  return t;
}
interface Card { p: THREE.Vector3; n: THREE.Vector3; s: number; c: THREE.Color }
/** Yaprak kartları tek geometride: her kart iki yüzlü (ters sarımlı ikinci yüz), normaller taç merkezinden dışarı — taç hacimli ışık alır */
function cardGeometry(cards: Card[], r: () => number) {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (const k of cards) {
    q.setFromEuler(e.set(r() * 6.3, r() * 6.3, r() * 6.3)); a.set(k.s, 0, 0).applyQuaternion(q); b.set(0, k.s, 0).applyQuaternion(q);
    const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [k.p.x + a.x * i + b.x * j, k.p.y + a.y * i + b.y * j, k.p.z + a.z * i + b.z * j]);
    for (const tri of [[0, 1, 2], [0, 2, 3], [0, 2, 1], [0, 3, 2]]) for (const v of tri) {
      pos.push(...P[v]); nor.push(k.n.x, k.n.y, k.n.z); uv.push(v === 1 || v === 2 ? 1 : 0, v >= 2 ? 1 : 0); col.push(k.c.r, k.c.g, k.c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingSphere(); return g;
}
/** Servi gövdesi: profil boyunca yumrulu (sarmal dalgalı) yüzey; dikiş kapalı kalsın diye gürültü açının sin/cos'u ile */
function cypressGeometry() {
  const prof = [[0, 0], [0.55, 0.4], [0.9, 1.8], [0.95, 3.4], [0.8, 5.4], [0.5, 7.4], [0.2, 8.8], [0, 9.4]];
  const at = (y: number) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const t = (y - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1]); return prof[i - 1][0] + (prof[i][0] - prof[i - 1][0]) * t; } return 0; };
  const pts: THREE.Vector2[] = []; for (let i = 0; i <= 14; i++) { const y = 9.4 * i / 14; pts.push(new THREE.Vector2(at(y), y)); }
  const g = new THREE.LatheGeometry(pts, 14), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ang = Math.atan2(z, x);
    const k = 1 + 0.1 * Math.sin(3 * ang + y * 1.7) + 0.07 * Math.sin(5 * ang - y * 2.3 + 1) + 0.06 * Math.sin(y * 4.1);
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals(); return { g, at };
}
function Trees({ list, detail = 2 }: { list: Tree[]; detail?: number }) {
  const meshes = useMemo(() => {
    const T = list, servi = T.filter((t) => t.kind === 'servi'), cinar = T.filter((t) => t.kind === 'cinar');
    const cyp = cypressGeometry(), solid = leafTex(false), card = leafTex(true);
    const leaf = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, map: solid }), bark = new THREE.MeshStandardMaterial({ map: barkTex(), color: '#d8d2c4', roughness: 1 });
    const cardMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, map: card, alphaTest: 0.45, vertexColors: true });
    const s = new THREE.InstancedMesh(cyp.g, leaf, servi.length), tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.5, 5.5, 8).translate(0, 2.75, 0), bark, cinar.length), cr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, detail), leaf, cinar.length * 6);
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let sd = 11; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const cards: Card[] = [], dir = () => { const u = r() * 2 - 1, a = r() * 6.283, h = Math.sqrt(1 - u * u); return new THREE.Vector3(Math.cos(a) * h, u, Math.sin(a) * h); };
    servi.forEach((t, i) => {
      const sy = t.s * (0.9 + r() * 0.25), col = new THREE.Color().setHSL(0.3 + r() * 0.03, 0.35, 0.17 + r() * 0.05);
      s.setMatrixAt(i, M4.compose(new THREE.Vector3(t.x, 0, t.z), q.setFromAxisAngle(Y, r() * 6), new THREE.Vector3(t.s, sy, t.s))); s.setColorAt(i, col);
      for (let j = 0; j < 26; j++) {   // kenarı kıran küçük yaprak kartları
        const y = 0.8 + r() * 7.6, a = r() * 6.283, rr = cyp.at(y) * t.s * (0.95 + r() * 0.2), n = new THREE.Vector3(Math.cos(a), 0.25, Math.sin(a)).normalize();
        cards.push({ p: new THREE.Vector3(t.x + Math.cos(a) * rr, y * sy, t.z + Math.sin(a) * rr), n, s: 0.45 * t.s * (0.8 + r() * 0.4), c: col.clone().multiplyScalar(0.55 + r() * 0.2 + (y / 8.4) * 0.12) });
      }
    });
    let k = 0;
    cinar.forEach((t, i) => { tr.setMatrixAt(i, M4.compose(new THREE.Vector3(t.x, 0, t.z), q.identity(), new THREE.Vector3(t.s * 1.2, t.s, t.s * 1.2)));
      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2 + r(), d = b === 5 ? 0 : 2.2 * t.s, Rr = (2.4 + r() * 1.2) * t.s, ctr = new THREE.Vector3(t.x + Math.cos(a) * d, (5.6 + (b === 5 ? 2.2 : r() * 1.4)) * t.s, t.z + Math.sin(a) * d);
        const col = new THREE.Color().setHSL(0.24 + r() * 0.04, 0.32, 0.2 + r() * 0.06);
        cr.setMatrixAt(k, M4.compose(ctr, q.setFromAxisAngle(Y, r() * 6), new THREE.Vector3(Rr * 0.82, Rr * 0.64, Rr * 0.82))); cr.setColorAt(k++, col);
        for (let j = 0; j < 14; j++) {   // dış kabukta yaprak kümeleri: yuvarlak top görüntüsünü kırar
          const n = dir(); if (n.y < -0.4) n.y = -n.y * 0.5;
          n.normalize(); const p = ctr.clone().add(new THREE.Vector3(n.x * Rr, n.y * Rr * 0.78, n.z * Rr).multiplyScalar(0.8 + r() * 0.25));
          cards.push({ p, n: n.clone().lerp(Y, 0.2).normalize(), s: (0.9 + r() * 0.5) * t.s, c: col.clone().multiplyScalar(0.6 + r() * 0.2 + Math.max(0, n.y) * 0.3) });
        }
      }
    });
    const cm = new THREE.Mesh(cardGeometry(cards, r), cardMat);
    for (const im of [s, tr, cr, cm]) { im.castShadow = true; im.receiveShadow = true; }
    return { s, tr, cr, cm };
  }, [list, detail]);
  return <><primitive object={meshes.s} /><primitive object={meshes.tr} /><primitive object={meshes.cr} /><primitive object={meshes.cm} /></>;
}
/** Şerefeli minare: kaide, ince gövde, iki şerefe (balkon + korkuluk), kurşun kalem külah, alem */
function Minaret({ x, z, m }: { x: number; z: number; m: Mats }) {
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={sbox(5.4, 9, 5.4)} material={m.stone} position={[0, 4.5, 0]} castShadow receiveShadow />
      <mesh geometry={scyl(1.7, 2.3, 48, 16)} material={m.plaster} position={[0, 9 + 24, 0]} castShadow />
      {[30, 44].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh material={m.plaster} position={[0, -0.7, 0]}><cylinderGeometry args={[2.9, 1.8, 1.4, 16]} /></mesh>
          <mesh material={m.plaster}><cylinderGeometry args={[3, 3, 0.35, 16]} /></mesh>
          <mesh material={m.iron} position={[0, 0.6, 0]}><cylinderGeometry args={[2.95, 2.95, 1, 16, 1, true]} /></mesh>
        </group>
      ))}
      <mesh geometry={scyl(1.45, 1.7, 6, 16)} material={m.plaster} position={[0, 57 + 3, 0]} />
      <mesh material={m.lead} position={[0, 63 + 5, 0]} castShadow><coneGeometry args={[1.9, 10, 16]} /></mesh>
      <Alem y={72.6} s={1} m={m} />
    </group>
  );
}
function Sadirvan({ m }: { m: Mats }) {
  const cols = useMemo(() => { const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.18, 3.6, 10), m.marble, 8), M4 = new THREE.Matrix4(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; im.setMatrixAt(i, M4.makeTranslation(Math.cos(a) * 3.9, 1.8 + 0.9, Math.sin(a) * 3.9)); } im.castShadow = true; return im; }, [m.marble]);
  return (
    <group position={[SADIRVAN.x, 0, SADIRVAN.z]}>
      <mesh material={m.marble} position={[0, 0.45, 0]} castShadow receiveShadow><cylinderGeometry args={[4.3, 4.4, 0.9, 8]} /></mesh>
      <mesh material={m.marble} position={[0, 1.4, 0]}><cylinderGeometry args={[2.4, 2.6, 1.3, 8]} /></mesh>
      <mesh material={m.iron} position={[0, 1.7, 0]}><cylinderGeometry args={[2.62, 2.62, 1.4, 8, 1, true]} /></mesh>
      <primitive object={cols} />
      <mesh material={m.wood} position={[0, 4.55, 0]}><cylinderGeometry args={[5.6, 5.6, 0.2, 8]} /></mesh>
      <mesh material={m.lead} position={[0, 5.6, 0]} castShadow><coneGeometry args={[5.8, 2.2, 8]} /></mesh>
      <Alem y={6.5} s={0.7} m={m} />
    </group>
  );
}

function CodeShell({ hi }: { hi: boolean }) {
  const m = useMemo(() => makeMats(hi), [hi]);
  const drumGeo = useMemo(() => uvScale(new THREE.CylinderGeometry(R + 1.05, R + 1.2, 4.2, 48, 1, true), (Math.PI * 2 * (R + 1.2)) / 4, 4.2 / 4), []);
  const W = useMemo(() => { const t = facadeTex(); const wall = new THREE.MeshStandardMaterial({ map: t, roughness: 0.88 }), none = new THREE.MeshBasicMaterial({ visible: false });
    return { wall, none, main: [wall, none, wall, none, wall, wall], upper: [wall, wall, wall, none, wall, wall], bG: buttressGeo() }; }, []);
  const drum = useMemo(() => {   // kasnak: 40 pencere + aralarında payanda dişleri
    const rr = R + 1.05, win = new THREE.InstancedMesh(pointedWindow(1.3, 2.6), m.window, DOME_WINDOWS), rib = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 3.4, 1.4), W.wall, DOME_WINDOWS), M4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < DOME_WINDOWS; i++) { const a = ((i + 0.5) / DOME_WINDOWS) * Math.PI * 2, b = (i / DOME_WINDOWS) * Math.PI * 2;
      win.setMatrixAt(i, M4.compose(new THREE.Vector3(Math.cos(a) * (rr + 0.02), RING_Y - 0.6, Math.sin(a) * (rr + 0.02)), q.setFromAxisAngle(Y, -a + Math.PI / 2), new THREE.Vector3(1, 1, 1)));
      rib.setMatrixAt(i, M4.compose(new THREE.Vector3(Math.cos(b) * (rr + 0.5), RING_Y + 0.5, Math.sin(b) * (rr + 0.5)), q.setFromAxisAngle(Y, -b), new THREE.Vector3(1, 1, 1))); }
    rib.castShadow = true; return { win, rib };
  }, [m.window, W.wall]);
  const X = FACADE_X, sideW = AISLE_Z + 0.6 - DOOR_HALF;
  return (
    <group>
      {/* batı cephesi: kapı açıklığı + iki sıra pencere + üst kat */}
      {[-1, 1].map((s) => <mesh key={s} geometry={sbox(1, 13, sideW)} material={W.wall} position={[X, 6.5, s * (DOOR_HALF + sideW / 2)]} castShadow receiveShadow />)}
      <mesh geometry={sbox(1, 5.6, DOOR_HALF * 2)} material={W.wall} position={[X, 13 - 2.8, 0]} />
      <Sadirvan m={m} />
      {[-1, 1].map((s) => <WinCol key={`f${s}`} x={X - 0.5} y={7.4} from={s * 4} to={s * 28} count={6} face={-1} m={m} />)}
      {[-1, 1].map((s) => <mesh key={`k${s}`} material={m.wood} position={[X - 0.65, 3.6, s * 1.75]} rotation={[0, s * 0.55, 0]}><boxGeometry args={[0.14, 7.2, 1.8]} /></mesh>)}
      <mesh geometry={sbox(NARTHEX.x1 - NARTHEX.x0 + 1.4, 0.45, 2 * AISLE_Z + 1.4)} material={m.lead} position={[(NARTHEX.x0 + NARTHEX.x1) / 2 - 0.5, 13.2, 0]} />
      <mesh geometry={sbox(1, 13, 2 * AISLE_Z + 1.2)} material={W.wall} position={[-33.5, 19.9, 0]} />
      <WinCol x={-34} y={15} from={-24} to={24} count={9} w={1.4} h={3} face={-1} m={m} />

      {/* ana kütle (iç tarafa bakan yüzler çizilmez) + pencere sıraları + payandalar */}
      <mesh geometry={sbox(66.4, 26, 2 * AISLE_Z + 1.2)} material={W.main} position={[0, 13, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <WindowRow from={-30} to={30} y={4.2} z={s * (AISLE_Z + 0.6)} count={14} w={1.2} h={2.6} face={s as 1 | -1} m={m} />
          <WindowRow from={-30} to={30} y={16.5} z={s * (AISLE_Z + 0.6)} count={14} w={1.4} h={3.2} face={s as 1 | -1} m={m} />
          {[-24, -9, 9, 24].map((x) => <mesh key={x} geometry={W.bG} material={W.wall} position={[x, 0, s * (AISLE_Z + 0.6)]} rotation-y={s > 0 ? -Math.PI / 2 : Math.PI / 2} castShadow receiveShadow />)}
        </group>
      ))}
      <WinCol x={33.2} y={5} from={-26} to={26} count={10} face={1} m={m} />
      {/* üst kütle: timpanon duvarları (7 + 5 pencere) */}
      <mesh geometry={sbox(2 * R + 8, 15, 2 * R + 8)} material={W.upper} position={[0, 33.5, 0]} castShadow />
      {[-1, 1].map((s) => (
        <group key={`t${s}`}>
          <WindowRow from={-12.25} to={12.25} y={28} z={s * (R + 4)} count={7} w={1.5} h={3.4} face={s as 1 | -1} m={m} />
          <WindowRow from={-8.75} to={8.75} y={33.6} z={s * (R + 4)} count={5} w={1.5} h={3.4} face={s as 1 | -1} m={m} />
          <mesh geometry={sbox(2 * R + 8.6, 0.5, 0.9)} material={W.wall} position={[0, 41.2, s * (R + 4.1)]} />
        </group>
      ))}
      {/* kubbe: kasnak + pencereler + kurşun kubbe + alem; yarım kubbeler */}
      {/* kapaksız: alt kapak içeriden kubbeyi örtüyordu */}
      <mesh geometry={drumGeo} material={W.wall} position={[0, RING_Y - 0.4, 0]} castShadow />
      <primitive object={drum.win} /><primitive object={drum.rib} />
      <mesh material={m.lead} position={[0, RING_Y + 1.6, 0]} scale={[1, DOME_RISE / R, 1]} castShadow><sphereGeometry args={[R + 1, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Alem y={APEX_Y + 2.4} s={2.2} m={m} />
      {[-1, 1].map((s) => <mesh key={`h${s}`} material={m.lead} position={[s * R, ARCH_Y + 0.4, 0]} castShadow><sphereGeometry args={[R + 0.9, 40, 12, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, Math.PI / 2]} /></mesh>)}

      {[[-54, -34.8], [-54, 31.6], [55.3, -39.6], [55.3, 35]].map(([x, z], i) => <Minaret key={i} x={x} z={z} m={m} />)}
    </group>
  );
}

/** Dış model (Sketchfab, CC BY). Kubbe merkezi orijinde, apsis +x, ölçek 1 birim = 1 m; dönüşüm gerekmez. */
const MODEL_URL = `${import.meta.env.BASE_URL}ayasofya/ayasofya-dis.glb`;
function ShellModel() {
  const { scene } = useGLTF(MODEL_URL, false, true);
  useEffect(() => { scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    weatherShell(scene);   // sıvaya ve payandalara eskime katmanı (outsideWeather.ts)
  }, [scene]);
  return <primitive object={scene} />;
}
class Fallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
/** İçeriden görülen batı cephesi: üç kapı açıklığı (FACADE_DOOR) dışında dolu duvar */
function FacadeInside() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: facadeTex(), roughness: 0.9 }), []);
  const { half, h, z: doors } = FACADE_DOOR, Z = AISLE_Z, top = 13 - h;
  const edges = [-Z, ...doors.flatMap((c) => [c - half, c + half]), Z];   // duvar parçaları: kenar çiftleri arası
  return (
    <group>
      {edges.filter((_, i) => i % 2 === 0).map((a, i) => { const b = edges[2 * i + 1];
        return <mesh key={i} geometry={sbox(1, 13, b - a)} material={mat} position={[FACADE_X, 6.5, (a + b) / 2]} />; })}
      {doors.map((c) => <mesh key={c} geometry={sbox(1, top, 2 * half)} material={mat} position={[FACADE_X, 13 - top / 2, c]} />)}
    </group>
  );
}
/** Avlu sınırı: alçak taş kaide + mermer harpuşta, üstünde demir parmaklık; 7 m'de bir taş baba. Batıda ortada giriş açıklığı.
 *  Gerçek bahçe de Sultanahmet tarafında parmaklıklı alçak duvarla çevrilidir; ölçüler yaklaşıktır. */
const GATE = 4;
const WALL_SEGS: [number, number, number, number][] = [
  [YARD.x0 - 1, GATE, YARD.x0 - 1, YARD.z + 1], [YARD.x0 - 1, -GATE, YARD.x0 - 1, -YARD.z - 1],
  [YARD.x0 - 1, YARD.z + 1, YARD.x1 + 1, YARD.z + 1], [YARD.x0 - 1, -YARD.z - 1, YARD.x1 + 1, -YARD.z - 1],
];
const PLINTH = 1.1, RAIL = 2.1, BAR_GAP = 0.24, POST_GAP = 7;
function YardWall({ m }: { m: Mats }) {
  const meshes = useMemo(() => {
    const segs = WALL_SEGS.map(([x0, z0, x1, z1]) => ({ x0, z0, x1, z1, L: Math.hypot(x1 - x0, z1 - z0), a: Math.atan2(-(z1 - z0), x1 - x0) }));
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const nBars = segs.reduce((s, g) => s + Math.floor(g.L / BAR_GAP), 0), nPosts = segs.reduce((s, g) => s + Math.max(1, Math.round(g.L / POST_GAP)) + 2, 0);
    const plinth = segs.map((g) => { const o = new THREE.Mesh(sbox(g.L, PLINTH, 1.2), m.stone); o.position.set((g.x0 + g.x1) / 2, PLINTH / 2, (g.z0 + g.z1) / 2); o.rotation.y = g.a; o.castShadow = o.receiveShadow = true; return o; }), cope = new THREE.InstancedMesh(box(1, 0.16, 1.45), m.marble, segs.length);
    const rails = new THREE.InstancedMesh(box(1, 0.07, 0.07), m.iron, segs.length * 2), bars = new THREE.InstancedMesh(box(0.045, RAIL, 0.045), m.iron, nBars);
    const tips = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.18, 4), m.iron, nBars);
    const posts = new THREE.InstancedMesh(box(0.9, PLINTH + RAIL + 0.3, 0.9), m.stone, nPosts), caps = new THREE.InstancedMesh(new THREE.ConeGeometry(0.62, 0.55, 4).rotateY(Math.PI / 4), m.marble, nPosts);
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    let b = 0, p = 0;
    segs.forEach((g, i) => { q.setFromAxisAngle(Y, g.a); const cx = (g.x0 + g.x1) / 2, cz = (g.z0 + g.z1) / 2, dx = (g.x1 - g.x0) / g.L, dz = (g.z1 - g.z0) / g.L;
      cope.setMatrixAt(i, M4.compose(v.set(cx, PLINTH + 0.08, cz), q, new THREE.Vector3(g.L, 1, 1)));
      for (const [k, y] of [[0, PLINTH + 0.35], [1, PLINTH + RAIL - 0.25]] as const) rails.setMatrixAt(i * 2 + k, M4.compose(v.set(cx, y, cz), q, new THREE.Vector3(g.L, 1, 1)));
      for (let t = BAR_GAP / 2; t < g.L; t += BAR_GAP, b++) { const x = g.x0 + dx * t, z = g.z0 + dz * t;
        bars.setMatrixAt(b, M4.compose(v.set(x, PLINTH + RAIL / 2, z), q, one)); tips.setMatrixAt(b, M4.compose(v.set(x, PLINTH + RAIL + 0.08, z), q, one)); }
      for (let t = 0; t <= g.L + 0.01; t += g.L / Math.max(1, Math.round(g.L / POST_GAP)), p++) { if (p >= nPosts) break; const x = g.x0 + dx * t, z = g.z0 + dz * t, h = PLINTH + RAIL + 0.3;
        posts.setMatrixAt(p, M4.compose(v.set(x, h / 2, z), q, one)); caps.setMatrixAt(p, M4.compose(v.set(x, h + 0.27, z), q, one)); } });
    bars.count = tips.count = b; posts.count = caps.count = p;
    for (const im of [cope, posts, caps]) { im.castShadow = true; im.receiveShadow = true; }
    return [...plinth, cope, rails, bars, tips, posts, caps];
  }, [m]);
  return <>{meshes.map((o, i) => <primitive key={i} object={o} />)}</>;
}
/** Duvar dışındaki çınar sırası: ufku kapatır (gerçekte Sultanahmet tarafı ağaçlıdır); yürünemez, çarpışma yok */
const OUTER_TREES: Tree[] = (() => { const out: Tree[] = []; let sd = 5; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let x = YARD.x0 + 2; x < YARD.x1 + 6; x += 9) for (const s of [-1, 1]) out.push({ x: x + (r() - 0.5) * 3, z: s * (YARD.z + 9 + r() * 4), kind: 'cinar', s: 1 + r() * 0.35 });
  for (let z = -YARD.z; z <= YARD.z; z += 9) if (Math.abs(z) > 10) out.push({ x: YARD.x0 - 10 - r() * 4, z: z + (r() - 0.5) * 3, kind: 'cinar', s: 1 + r() * 0.35 });
  // mektep ve muvakkithanenin yerini boşalt (OutsideHeritage.tsx)
  return out.filter((t) => !(Math.abs(t.x - MEKTEP.x) < MEKTEP.w / 2 + 4 && Math.abs(t.z - MEKTEP.z) < MEKTEP.d / 2 + 4) && Math.hypot(t.x - MUVAKKIT.x, t.z - MUVAKKIT.z) > 8); })();
/** Yalnızca geliştirme: `?debug&dbgcam` ile `window.__ayaCam = [x, y, z, hedefX, hedefY, hedefZ]` kamerayı serbest konuma alır (ekran görüntüsü için).
 *  Oyun kamerasından sonra, efekt çiziminden (öncelik 1) önce çalışır. */
const DBG_CAM = typeof location !== 'undefined' && location.search.includes('dbgcam');
function DebugCam() {
  // öncelik > 0 otomatik çizimi kapatır; efekt katmanı olmayan düşük kademede kare boş kalmasın diye burada da çizilir
  useFrame(({ gl, scene, camera }) => { const v = (window as unknown as { __ayaCam?: number[] }).__ayaCam; if (v) { camera.position.set(v[0], v[1], v[2]); camera.lookAt(v[3], v[4], v[5]); } gl.render(scene, camera); }, 0.5);
  return null;
}
export function Outside({ hi, low, outside }: { hi: boolean; low: boolean; outside: boolean }) {
  const m = useMemo(() => makeMats(hi), [hi]);
  const shell = <CodeShell hi={hi} />;
  return (
    <group>
      <Ground />
      <YardWall m={m} />
      <group visible={outside}><Fallback fallback={shell}><Suspense fallback={shell}><ShellModel /></Suspense></Fallback><OutsideHeritage m={m} low={low} /></group>
      <group visible={!outside}><FacadeInside /></group>
      <Trees list={yardTrees()} />
      <Trees list={OUTER_TREES} detail={1} />
      <group visible={outside}><Trees list={HERITAGE_TREES} detail={1} /></group>
      <group visible={outside}><GrassTufts low={low} /></group>
      <Flowers low={low} />
      <Birds n={low ? 10 : 22} cx={-10} cz={0} y={62} />
      {DBG_CAM && <DebugCam />}
    </group>
  );
}
