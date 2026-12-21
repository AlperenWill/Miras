/**
 * Galata Kulesi — 0. bölüm "Meydan" sahnesi: kulenin çevresindeki kalabalık sokaklar, dükkân cepheleri, insanlar.
 * Düzen ve dükkânlar `meydan.ts`'tedir (saf). `lite` terastan bakarken yalnızca zemin, binalar ve çatıları çizer (kalabalık, eşya, ışık, kule yok).
 *
 * Çizim maliyeti (telefon için): bütün durağan sahne birkaç birleşik ağdır — malzeme başına bir ağ
 * (sıva duvar, atlas [pencere/kepenk/vitrin/tabela/tente/korkuluk], kiremit, eşya, zemin, uzak dolgu blokları).
 * Kalabalık 5 InstancedMesh + gölge lekesi. Dokular prosedürel (dosya indirilmez).
 * Bina renkleri, kat sayıları, sokak genişlikleri kullanıcının fotoğraflarından TAHMİNDİR (ölçülmedi); dükkânlar temsilîdir.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import { TowerExterior } from './TowerExterior';
import { CAFE_TABLES, PLAZA_R, BUILDING_DEPTH, SHOPS, cafeTablePos, STREETS, TOWER_BASE_R, dirOf, fromStreet, shopPose, streetById, toStreet, type Shop, type Street } from './meydan';
import { CLOSED_SIGNS, GENERIC_SHOPS, cobbleTextures, fillerFacadeTexture, meydanAtlas, plasterTexture, tileRoofTexture, type AtlasRect, type MeydanAtlas } from './textures';
import { isWater } from './panorama';

export interface SquareSceneProps { shadows?: boolean; lite?: boolean; near?: string | null; seen?: string[]; fog?: [number, number] }

/** Güneş: öğleden sonra, güneybatıdan (yaklaşık; fotoğraflardaki ışığa göre seçildi) */
const SUN_BEARING = 235, SUN_ELEV = 38;
export const MEYDAN_SUN = (() => { const b = (SUN_BEARING * Math.PI) / 180, e = (SUN_ELEV * Math.PI) / 180; return new THREE.Vector3(Math.sin(b) * Math.cos(e), Math.sin(e), -Math.cos(b) * Math.cos(e)); })();
/** Ayrıntılı binaların ve dolgu bloklarının kapladığı yarıçap: teras şehri (City) bunun içine blok koymamalı */
export const MEYDAN_CITY_R = 255;

const GF = 4.3, FH = 3.3;                 // zemin kat (dükkân) ve üst kat yüksekliği (m), tahmin
type V3 = [number, number, number];
type UV = [number, number];
const C = (hex: string) => new THREE.Color(hex);
function mulberry(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ======================= birleşik geometri yapıcı ======================= */
/** Yerel çerçeve: a = cepheye bakınca sağa, y = yukarı, c = cepheden dışa (sokağa). Her parça tek ağa eklenir. */
class MB {
  p: number[] = []; n: number[] = []; uv: number[] = []; c: number[] = []; ix: number[] = [];
  private o: V3 = [0, 0, 0]; private u: [number, number] = [1, 0]; private w: [number, number] = [0, 1];
  frame(x: number, y: number, z: number, nx: number, nz: number) { this.o = [x, y, z]; this.w = [nx, nz]; this.u = [nz, -nx]; return this; }
  world() { return this.frame(0, 0, 0, 0, 1); }
  W(a: number, y: number, c: number): V3 { return [this.o[0] + a * this.u[0] + c * this.w[0], this.o[1] + y, this.o[2] + a * this.u[1] + c * this.w[1]]; }
  quad(P: V3[], uvs: UV[], col: THREE.Color) {
    const q = P.map((v) => this.W(v[0], v[1], v[2]));
    const e1 = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], e2 = [q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]];
    let nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const b = this.p.length / 3;
    for (let i = 0; i < 4; i++) { this.p.push(q[i][0], q[i][1], q[i][2]); this.n.push(nx, ny, nz); this.uv.push(uvs[i][0], uvs[i][1]); this.c.push(col.r, col.g, col.b); }
    this.ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  /** cepheye paralel dikdörtgen (c derinliğinde), atlas dikdörtgeni ya da metre ölçekli */
  rect(a0: number, y0: number, a1: number, y1: number, c: number, r: AtlasRect, col: THREE.Color) {
    this.quad([[a0, y0, c], [a1, y0, c], [a1, y1, c], [a0, y1, c]], [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], col);
  }
  /** kutu, metre ölçekli UV (s m'de bir tekrar). skip: 'b' arka, 'd' alt, 't' üst */
  box(a0: number, a1: number, y0: number, y1: number, c0: number, c1: number, col: THREE.Color, s = 4, skip = 'bd') {
    const u = (x: number) => x / s;
    this.quad([[a0, y0, c1], [a1, y0, c1], [a1, y1, c1], [a0, y1, c1]], [[u(a0), u(y0)], [u(a1), u(y0)], [u(a1), u(y1)], [u(a0), u(y1)]], col);
    this.quad([[a1, y0, c1], [a1, y0, c0], [a1, y1, c0], [a1, y1, c1]], [[u(-c1), u(y0)], [u(-c0), u(y0)], [u(-c0), u(y1)], [u(-c1), u(y1)]], col);
    this.quad([[a0, y0, c0], [a0, y0, c1], [a0, y1, c1], [a0, y1, c0]], [[u(c0), u(y0)], [u(c1), u(y0)], [u(c1), u(y1)], [u(c0), u(y1)]], col);
    if (!skip.includes('t')) this.quad([[a0, y1, c1], [a1, y1, c1], [a1, y1, c0], [a0, y1, c0]], [[u(a0), u(c1)], [u(a1), u(c1)], [u(a1), u(c0)], [u(a0), u(c0)]], col);
    if (!skip.includes('d')) this.quad([[a0, y0, c0], [a1, y0, c0], [a1, y0, c1], [a0, y0, c1]], [[u(a0), u(c0)], [u(a1), u(c0)], [u(a1), u(c1)], [u(a0), u(c1)]], col);
    if (!skip.includes('b')) this.quad([[a1, y0, c0], [a0, y0, c0], [a0, y1, c0], [a1, y1, c0]], [[u(-a1), u(y0)], [u(-a0), u(y0)], [u(-a0), u(y1)], [u(-a1), u(y1)]], col);
  }
  /** kırma çatı: a0..a1 × c0..c1 tabanı, yb yüksekliğinde, h mahya yüksekliği. UV metre/2 (kiremit dokusu 2 m) */
  hip(a0: number, a1: number, c0: number, c1: number, yb: number, h: number, col: THREE.Color) {
    const W = a1 - a0, D = c1 - c0, yt = yb + h;
    if (W >= D) {
      const d = D / 2, cm = (c0 + c1) / 2, L = Math.hypot(d, h) / 2;
      this.quad([[a0, yb, c1], [a1, yb, c1], [a1 - d, yt, cm], [a0 + d, yt, cm]], [[a0 / 2, 0], [a1 / 2, 0], [(a1 - d) / 2, L], [(a0 + d) / 2, L]], col);
      this.quad([[a1, yb, c0], [a0, yb, c0], [a0 + d, yt, cm], [a1 - d, yt, cm]], [[-a1 / 2, 0], [-a0 / 2, 0], [-(a0 + d) / 2, L], [-(a1 - d) / 2, L]], col);
      this.quad([[a1, yb, c1], [a1, yb, c0], [a1 - d, yt, cm], [a1 - d, yt, cm]], [[0, 0], [D / 2, 0], [D / 4, L], [D / 4, L]], col);
      this.quad([[a0, yb, c0], [a0, yb, c1], [a0 + d, yt, cm], [a0 + d, yt, cm]], [[0, 0], [D / 2, 0], [D / 4, L], [D / 4, L]], col);
    } else {
      const d = W / 2, am = (a0 + a1) / 2, L = Math.hypot(d, h) / 2;
      this.quad([[a1, yb, c1], [a1, yb, c0], [am, yt, c0 + d], [am, yt, c1 - d]], [[-c1 / 2, 0], [-c0 / 2, 0], [-(c0 + d) / 2, L], [-(c1 - d) / 2, L]], col);
      this.quad([[a0, yb, c0], [a0, yb, c1], [am, yt, c1 - d], [am, yt, c0 + d]], [[c0 / 2, 0], [c1 / 2, 0], [(c1 - d) / 2, L], [(c0 + d) / 2, L]], col);
      this.quad([[a0, yb, c1], [a1, yb, c1], [am, yt, c1 - d], [am, yt, c1 - d]], [[0, 0], [W / 2, 0], [W / 4, L], [W / 4, L]], col);
      this.quad([[a1, yb, c0], [a0, yb, c0], [am, yt, c0 + d], [am, yt, c0 + d]], [[0, 0], [W / 2, 0], [W / 4, L], [W / 4, L]], col);
    }
  }
  /** dikey silindir (yerel a, c merkezli), kapaklı */
  cyl(a: number, c: number, y0: number, y1: number, r0: number, r1: number, col: THREE.Color, seg = 8, cap = true) {
    for (let i = 0; i < seg; i++) {
      const t0 = (i / seg) * Math.PI * 2, t1 = ((i + 1) / seg) * Math.PI * 2;
      const P = (t: number, r: number, y: number): V3 => [a + Math.cos(t) * r, y, c - Math.sin(t) * r];
      this.quad([P(t0, r0, y0), P(t1, r0, y0), P(t1, r1, y1), P(t0, r1, y1)], [[0, 0], [1, 0], [1, 1], [0, 1]], col);
      if (cap && r1 > 0) this.quad([P(t0, r1, y1), P(t1, r1, y1), [a, y1, c], [a, y1, c]], [[0, 0], [1, 0], [0.5, 1], [0.5, 1]], col);
    }
  }
  /** kaba küre/elipsoit (yerel merkez, yarıçaplar) */
  sph(a: number, y: number, c: number, ra: number, ry: number, rc: number, col: THREE.Color, seg = 7, rings = 5) {
    const P = (i: number, j: number): V3 => { const t = (i / seg) * Math.PI * 2, f = (j / rings) * Math.PI; return [a + Math.cos(t) * Math.sin(f) * ra, y - Math.cos(f) * ry, c - Math.sin(t) * Math.sin(f) * rc]; };
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      if (j === 0) this.quad([P(i, 0), P(i + 1, 1), P(i, 1), P(i, 1)], [[0, 0], [1, 1], [0, 1], [0, 1]], col);
      else if (j === rings - 1) this.quad([P(i, j), P(i + 1, j), P(i, j + 1), P(i, j + 1)], [[0, 0], [1, 0], [0, 1], [0, 1]], col);
      else this.quad([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], [[0, 0], [1, 0], [1, 1], [0, 1]], col);
    }
  }
  /** cepheye dönük disk (tabak vb.) */
  disc(a: number, y: number, c: number, r: number, col: THREE.Color, seg = 10) {
    for (let i = 0; i < seg; i++) { const t0 = (i / seg) * Math.PI * 2, t1 = ((i + 1) / seg) * Math.PI * 2; this.quad([[a, y, c], [a + Math.cos(t0) * r, y + Math.sin(t0) * r, c], [a + Math.cos(t1) * r, y + Math.sin(t1) * r, c], [a + Math.cos(t1) * r, y + Math.sin(t1) * r, c]], [[0.5, 0.5], [1, 0], [1, 1], [1, 1]], col); }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.ix, 1) : new THREE.Uint16BufferAttribute(this.ix, 1));
    g.computeBoundingSphere(); return g;
  }
}

/* ======================= yerleşim ======================= */
/** Yürünebilir alan mı (meydan dairesi + sokak dikdörtgenleri), m kadar içeriden */
function walkable(x: number, z: number, m: number) {
  if (Math.hypot(x, z) < PLAZA_R - m) return true;
  for (const st of STREETS) { const { s, t } = toStreet(st, [x, z]); if (s >= 0 && s <= st.length - m && Math.abs(t) < st.width / 2 - m) return true; }
  return false;
}
/** Ayrıntılı bölgenin içinde mi (yürünebilir alan + bina derinliği): uzak dolgu blokları buraya konmaz */
function detailZone(x: number, z: number) {
  if (Math.hypot(x, z) < PLAZA_R + BUILDING_DEPTH - 1) return true;
  for (const st of STREETS) { const { s, t } = toStreet(st, [x, z]); if (s >= 0 && s <= st.length + BUILDING_DEPTH - 1 && Math.abs(t) < st.width / 2 + BUILDING_DEPTH - 1) return true; }
  return false;
}
interface Frame { x: number; z: number; nx: number; nz: number }
const toWorld = (f: Frame, a: number, c: number): [number, number] => [f.x + a * f.nz + c * f.nx, f.z - a * f.nx + c * f.nz];
/** Bina tabanı yürünebilir alana taşmayacak en büyük derinlik */
function fitDepth(f: Frame, a0: number, a1: number, want = BUILDING_DEPTH) {
  for (const D of [want, 10, 8, 6.5, 5, 3.5]) {
    if (D > want) continue; let ok = true;
    for (let i = 0; i <= 6 && ok; i++) for (let j = 1; j <= 6 && ok; j++) { const [x, z] = toWorld(f, a0 + ((a1 - a0) * i) / 6, (-D * j) / 6); if (walkable(x, z, 0.15)) ok = false; }
    for (let i = 0; i <= 6 && ok; i++) { const [x, z] = toWorld(f, a0 + ((a1 - a0) * i) / 6, -0.05); if (walkable(x, z, 0.25)) ok = false; }
    if (ok) return D;
  }
  return 0;
}

/** Cephe renkleri (fotoğraflardan; ~%40 krem/beyaz, %25 hardal-okr, %15 pembe-kırmızı, %10 yeşil, %10 gri) */
const PALETTE = ['#e6dcc6', '#eeeae2', '#d9ccb2', '#efe3cf', '#a8997e', '#e8e1d3', '#d4a35c', '#e3b867', '#c99545', '#e8c770', '#a8494a', '#c99a8a', '#b85a4e', '#9aa36e', '#9b8550', '#8fae86', '#b5b2ab', '#c4bfb5', '#9fa4a6', '#d7a296'];
const TILE = ['#b56a48', '#a4594a', '#c97d4f', '#9a5540', '#b87355', '#8f4f42'];

interface Bld { f: Frame; a0: number; a1: number; D: number; floors: number; color: string; seed: number; shops: { shop: Shop; a: number }[]; corner?: 0 | -1 | 1; mevlevi?: boolean; end?: boolean }

function layout(): Bld[] {
  const out: Bld[] = []; const r = mulberry(7);
  let prevColor = '';
  const colorPick = () => { let c = PALETTE[(r() * PALETTE.length) | 0]; if (c === prevColor) c = PALETTE[(PALETTE.indexOf(c) + 5) % PALETTE.length]; prevColor = c; return c; };
  // --- sokak kenarları
  for (const st of STREETS) {
    const hw = st.width / 2, sdir = dirOf(st.bearing);
    for (const side of [1, -1] as const) {
      const shops = SHOPS.filter((s) => s.street === st.id && s.side === side);
      const n = fromStreet(st, 0, -side), o = fromStreet(st, 0, 0), nx = n[0] - o[0], nz = n[1] - o[1];
      const sgn = Math.sign(nz * sdir[0] - nx * sdir[1]) || 1;          // a ekseni sokak boyunca hangi yöne
      let s0 = Math.sqrt(PLAZA_R * PLAZA_R - hw * hw) + 0.1, first = true;
      while (s0 < st.length - 0.5) {
        let b = s0 + 6 + r() * 5;
        for (const sh of shops) if (Math.abs(sh.s - b) < 2.8) b = sh.s + 2.9;
        if (st.length - b < 5) b = st.length;
        const sc = (s0 + b) / 2, [x, z] = fromStreet(st, sc, side * hw), f: Frame = { x, z, nx, nz }, w = b - s0;
        const D = fitDepth(f, -w / 2, w / 2);
        const mine = shops.filter((sh) => sh.s > s0 && sh.s < b).map((shop) => ({ shop, a: (shop.s - sc) * sgn }));
        const mevlevi = mine.some((m) => m.shop.kind === 'mevlevihane');
        if (D > 0) out.push({ f, a0: -w / 2, a1: w / 2, D, floors: mevlevi ? 2 : st.id === 'galip-dede' ? 5 + ((r() * 2) | 0) : 4 + ((r() * 3) | 0), color: mevlevi ? '#e6dcc6' : colorPick(), seed: (r() * 1e9) | 0, shops: mine, corner: first ? (-sgn as -1 | 1) : 0, mevlevi });
        first = false; s0 = b;
      }
      void sdir;
    }
    // sokak sonu: karşıdan kapatan bina
    const [ex, ez] = fromStreet(st, st.length, 0), d = dirOf(st.bearing), f: Frame = { x: ex, z: ez, nx: -d[0], nz: -d[1] }, half = hw + 7;
    out.push({ f, a0: -half, a1: half, D: fitDepth(f, -half, half) || 6, floors: 5, color: colorPick(), seed: (r() * 1e9) | 0, shops: [], end: true });
  }
  // --- meydan halkası: sokak ağızları arasında, cephe r = PLAZA_R
  const sorted = [...STREETS].sort((p, q) => p.bearing - q.bearing);
  const ringShops = SHOPS.filter((s) => s.street === 'meydan');
  for (let i = 0; i < sorted.length; i++) {
    const A = sorted[i], B = sorted[(i + 1) % sorted.length];
    const halfA = (Math.asin(A.width / 2 / PLAZA_R) * 180) / Math.PI, halfB = (Math.asin(B.width / 2 / PLAZA_R) * 180) / Math.PI;
    const from = A.bearing + halfA, to = (B.bearing <= A.bearing ? B.bearing + 360 : B.bearing) - halfB;
    // parçalar: dükkân merkezleri sabit, aralar dolgu
    const fixed = ringShops.map((s) => ({ s, b: s.s < from ? s.s + 360 : s.s })).filter((x) => x.b > from && x.b < to);
    const degOf = (w: number) => (2 * Math.asin(w / 2 / PLAZA_R) * 180) / Math.PI;
    const pieces: { b0: number; b1: number; shop?: Shop }[] = [];
    let cur = from;
    for (const fx of fixed.sort((p, q) => p.b - q.b)) { const h = degOf(9) / 2; pieces.push({ b0: cur, b1: fx.b - h }); pieces.push({ b0: fx.b - h, b1: fx.b + h, shop: fx.s }); cur = fx.b + h; }
    pieces.push({ b0: cur, b1: to });
    for (const pc of pieces) {
      if (pc.shop) { addRing((pc.b0 + pc.b1) / 2, 9, pc.shop); continue; }
      const span = pc.b1 - pc.b0; if (span < degOf(2.5)) continue;
      const nb = Math.max(1, Math.round(span / degOf(8.5)));
      for (let k = 0; k < nb; k++) { const b0 = pc.b0 + (span * k) / nb, b1 = pc.b0 + (span * (k + 1)) / nb; addRing((b0 + b1) / 2, 2 * PLAZA_R * Math.sin(((b1 - b0) / 2) * (Math.PI / 180)), undefined, k === 0 ? -1 : k === nb - 1 ? 1 : 0); }
    }
  }
  function addRing(bearing: number, w: number, shop?: Shop, edge = 0) {
    const d = dirOf(bearing), f: Frame = { x: d[0] * PLAZA_R, z: d[1] * PLAZA_R, nx: -d[0], nz: -d[1] };
    let a0 = -w / 2, a1 = w / 2, D = fitDepth(f, a0, a1);
    // sokak ağzına yakın uçlarda daralt
    for (let k = 0; k < 8 && D < 6; k++) { if (edge <= 0) a0 += 0.6; if (edge >= 0) a1 -= 0.6; D = fitDepth(f, a0, a1); }
    if (D <= 0 || a1 - a0 < 2.5) return;
    out.push({ f, a0, a1, D, floors: 4 + ((r() * 3) | 0), color: colorPick(), seed: (r() * 1e9) | 0, shops: shop ? [{ shop, a: 0 }] : [] });
  }
  return out;
}

/* ======================= cephe çizimi ======================= */
interface Builders { wall: MB; atlas: MB; roof: MB; props: MB }
const WHITE = C('#ffffff'), LIT = new THREE.Color(1.25, 1.18, 1.05), DARK = C('#3b3632'), STONE = C('#8d867b');
const FASCIA = ['#1f2a24', '#3b2418', '#5b1f22', '#1d1d1f', '#2c3e50', '#4a3a2a'];
const IRON = C('#1c1b1a');

/** Karışık deste: 0..n-1'i karıştırıp sırayla verir, bitince yeniden karıştırır; arka arkaya aynı değer gelmez.
 *  Genel dükkânlar (tabela + vitrin), kepenkler ve tenteler buradan çekilir: aynı dükkân yan yana ya da sık tekrarlanmaz. */
function makeDeck(n: number, r: () => number) {
  let pool: number[] = [], last = -1;
  return () => {
    if (!pool.length) { pool = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [pool[i], pool[j]] = [pool[j], pool[i]]; } if (n > 1 && pool[n - 1] === last) [pool[0], pool[n - 1]] = [pool[n - 1], pool[0]]; }
    return (last = pool.pop()!);
  };
}
let DECK = { open: () => 0, shut: () => 0, closed: () => 0, awn: () => 0 };

function drawBuilding(b: Bld, B: Builders, A: MeydanAtlas, lite: boolean) {
  const r = mulberry(b.seed), { wall, atlas, roof, props } = B;
  for (const m of [wall, atlas, roof, props]) m.frame(b.f.x, 0, b.f.z, b.f.nx, b.f.nz);
  const col = C(b.color), trim = col.clone().lerp(C('#f4efe4'), 0.55), dark = col.clone().multiplyScalar(0.8);
  const { a0, a1, D, floors } = b, w = a1 - a0, H = GF + (floors - 1) * FH;
  // gövde
  wall.box(a0, a1, 0, H, -D, 0, col, 4, 'bd');
  wall.box(a0, a1, 0, 0.5, 0, 0.06, STONE, 4, 'bd');                       // taş subasman
  wall.box(a0, a1, GF - 0.38, GF, 0, 0.3, trim, 4, 'bd');                  // dükkân üstü güçlü silme
  for (let f = 1; f < floors; f++) wall.box(a0, a1, GF + f * FH - 0.1, GF + f * FH + 0.08, 0, 0.09, trim, 4, 'bd');
  const flat = !b.mevlevi && r() < 0.35;
  wall.box(a0 - 0.05, a1 + 0.05, H, H + 0.22, -0.2, 0.45, trim, 4, 'b');   // saçak silmesi
  if (flat) {
    wall.box(a0, a1, H + 0.22, H + 1.0, -0.25, 0.1, col, 4, 'bd');        // korkuluk duvarı
    wall.box(a0, a1, H, H + 0.3, -D, -0.25, C('#8c8083'), 4, 'bd');       // düz dam
    if (w > 6 && r() < 0.7) wall.box(a0 + 1.2, a1 - 1.6, H + 0.3, H + 3.0, -D + 1, -2.6, col.clone().lerp(WHITE, 0.3), 4, 'bd');   // çatı katı
    if (!lite) { props.cyl(a1 - 1.2, -D + 2, H + 0.3, H + 1.6, 0.55, 0.55, C('#d9d9d6'), 8); props.box(a0 + 1, a0 + 1.9, H + 0.3, H + 0.9, -D + 3, -D + 3.6, C('#e1e1de'), 4, 'bd'); }
  } else roof.hip(a0 - 0.35, a1 + 0.35, -D - 0.3, 0.5, H + 0.2, 2.0 + r() * 1.4, C(TILE[(r() * TILE.length) | 0]));
  if (r() < 0.5) wall.box(a0 + w * 0.7, a0 + w * 0.7 + 0.6, H, H + 3.4, -D * 0.6, -D * 0.6 + 0.6, C('#9a8f86'), 4, 'bd');   // baca
  if (lite && b.end) return;

  // --- üst katlar: cumba, pencereler, balkonlar
  const cumba = !b.mevlevi && floors >= 4 && w >= 6 && r() < 0.45;
  const cw = Math.min(3.6, w - 2.4), cAt = cumba ? (r() < 0.5 ? 0 : (r() < 0.5 ? -1 : 1) * Math.max(0, w / 2 - cw / 2 - 0.9)) : 0, ca0 = cAt - cw / 2, ca1 = cAt + cw / 2, cd = 0.85;
  const mainVar = [0, 0, 1, 2, 5, 6, 7, 7][(r() * 8) | 0], balc = !cumba && r() < 0.55, balcFloors = new Set<number>(); if (balc) for (let f = 1; f < floors; f++) if (r() < 0.55) balcFloors.add(f);
  const ncol = Math.max(1, Math.floor((w - 1.0) / 2.15));
  const winH = (f: number) => (f === floors - 1 ? 1.7 : 1.95);
  for (let f = 1; f < floors; f++) {
    const fy = GF + (f - 1) * FH;
    for (let k = 0; k < ncol; k++) {
      const ax = a0 + (w * (k + 0.5)) / ncol, ww = 1.05, wh = winH(f), sy = fy + 0.9;
      if (cumba && ax + ww / 2 + 0.2 > ca0 && ax - ww / 2 - 0.2 < ca1) continue;
      const v = r() < 0.12 ? [3, 4, 1][(r() * 3) | 0] : mainVar, isBalc = balcFloors.has(f) && (ncol <= 2 || k % 2 === (f % 2));
      const y0 = isBalc ? fy + 0.12 : sy, y1 = sy + wh;
      atlas.rect(ax - ww / 2, y0, ax + ww / 2, y1, 0.02, A.window[v], WHITE);
      wall.box(ax - ww / 2 - 0.14, ax - ww / 2, y0 - 0.02, y1, 0, 0.1, trim, 4, 'bd'); wall.box(ax + ww / 2, ax + ww / 2 + 0.14, y0 - 0.02, y1, 0, 0.1, trim, 4, 'bd');
      wall.box(ax - ww / 2 - 0.24, ax + ww / 2 + 0.24, y1, y1 + (f === 1 ? 0.32 : 0.2), 0, f === 1 ? 0.2 : 0.14, trim, 4, 'b');
      if (!isBalc) wall.box(ax - ww / 2 - 0.18, ax + ww / 2 + 0.18, sy - 0.12, sy, 0, 0.2, trim, 4, 'b');
      if (isBalc) {
        const bw = ncol <= 2 ? Math.min(w / ncol - 0.4, 2.6) : 1.9, bd = 0.75;
        wall.box(ax - bw / 2, ax + bw / 2, fy - 0.06, fy + 0.12, 0, bd, trim, 4, 'b');
        if (!lite) { wall.box(ax - bw / 2 + 0.15, ax - bw / 2 + 0.35, fy - 0.45, fy - 0.06, 0, bd - 0.1, trim, 4, 'b'); wall.box(ax + bw / 2 - 0.35, ax + bw / 2 - 0.15, fy - 0.45, fy - 0.06, 0, bd - 0.1, trim, 4, 'b'); }
        atlas.rect(ax - bw / 2, fy + 0.12, ax + bw / 2, fy + 1.1, bd - 0.03, A.railing, WHITE);
        atlas.quad([[ax + bw / 2 - 0.03, fy + 0.12, bd], [ax + bw / 2 - 0.03, fy + 0.12, 0], [ax + bw / 2 - 0.03, fy + 1.1, 0], [ax + bw / 2 - 0.03, fy + 1.1, bd]], [[A.railing[0], A.railing[1]], [A.railing[0] + (A.railing[2] - A.railing[0]) * 0.35, A.railing[1]], [A.railing[0] + (A.railing[2] - A.railing[0]) * 0.35, A.railing[3]], [A.railing[0], A.railing[3]]], WHITE);
        atlas.quad([[ax - bw / 2 + 0.03, fy + 0.12, 0], [ax - bw / 2 + 0.03, fy + 0.12, bd], [ax - bw / 2 + 0.03, fy + 1.1, bd], [ax - bw / 2 + 0.03, fy + 1.1, 0]], [[A.railing[0], A.railing[1]], [A.railing[0] + (A.railing[2] - A.railing[0]) * 0.35, A.railing[1]], [A.railing[0] + (A.railing[2] - A.railing[0]) * 0.35, A.railing[3]], [A.railing[0], A.railing[3]]], WHITE);
      } else if (r() < 0.12) atlas.rect(ax - ww / 2 - 0.05, sy, ax + ww / 2 + 0.05, sy + 0.8, 0.16, A.railing, WHITE);   // Fransız balkonu
      if (!lite && r() < 0.09) { const ac = ax + ww / 2 + 0.6; if (ac + 0.45 < a1) { wall.box(ac - 0.4, ac + 0.4, sy + 0.2, sy + 0.75, 0, 0.3, C('#dcdcd8'), 4, 'b'); atlas.rect(ac - 0.38, sy + 0.22, ac + 0.38, sy + 0.73, 0.31, A.ac, WHITE); } }
    }
  }
  if (cumba) {
    const y0 = GF + 0.25, y1 = H - 0.15, cc = col.clone().lerp(WHITE, r() < 0.4 ? 0.35 : 0);
    wall.box(ca0, ca1, y0, y1, 0, cd, cc, 4, 'b');
    wall.quad([[ca1, y0, cd], [ca0, y0, cd], [ca0, y0 - 0.7, 0.02], [ca1, y0 - 0.7, 0.02]], [[0, 0], [1, 0], [1, 1], [0, 1]], trim);
    wall.quad([[ca1, y0 - 0.7, 0], [ca1, y0, 0], [ca1, y0, cd], [ca1, y0, cd]], [[0, 0], [0, 1], [1, 1], [1, 1]], trim);
    wall.quad([[ca0, y0 - 0.7, 0], [ca0, y0, cd], [ca0, y0, 0], [ca0, y0, 0]], [[0, 0], [1, 1], [0, 1], [0, 1]], trim);
    wall.box(ca0 - 0.08, ca1 + 0.08, y1, y1 + 0.22, 0, cd + 0.12, trim, 4, 'b');
    const nw = cw > 3 ? 3 : 2, v = mainVar === 6 ? 0 : mainVar;
    for (let f = 1; f < floors; f++) {
      const fy = GF + (f - 1) * FH, sy = fy + 0.9, wh = winH(f);
      if (f > 1) wall.box(ca0 - 0.04, ca1 + 0.04, fy - 0.08, fy + 0.08, 0, cd + 0.07, trim, 4, 'b');
      for (let k = 0; k < nw; k++) { const ax = ca0 + (cw * (k + 0.5)) / nw, ww = Math.min(1.0, cw / nw - 0.3); atlas.rect(ax - ww / 2, sy, ax + ww / 2, sy + wh, cd + 0.02, A.window[v], WHITE); wall.box(ax - ww / 2 - 0.12, ax + ww / 2 + 0.12, sy - 0.1, sy, cd, cd + 0.14, trim, 4, 'b'); }
      const sw = Math.min(0.5, cd - 0.25);
      atlas.quad([[ca1 + 0.02, sy, cd / 2 + sw / 2], [ca1 + 0.02, sy, cd / 2 - sw / 2], [ca1 + 0.02, sy + wh, cd / 2 - sw / 2], [ca1 + 0.02, sy + wh, cd / 2 + sw / 2]], [[A.window[v][0], A.window[v][1]], [A.window[v][2], A.window[v][1]], [A.window[v][2], A.window[v][3]], [A.window[v][0], A.window[v][3]]], WHITE);
      atlas.quad([[ca0 - 0.02, sy, cd / 2 - sw / 2], [ca0 - 0.02, sy, cd / 2 + sw / 2], [ca0 - 0.02, sy + wh, cd / 2 + sw / 2], [ca0 - 0.02, sy + wh, cd / 2 - sw / 2]], [[A.window[v][0], A.window[v][1]], [A.window[v][2], A.window[v][1]], [A.window[v][2], A.window[v][3]], [A.window[v][0], A.window[v][3]]], WHITE);
    }
  }
  // köşe binası: meydana bakan yan yüzde de pencere (sağır duvar kalmasın)
  if (b.corner) {
    const ea = b.corner > 0 ? a1 : a0, dir = b.corner, nwin = Math.max(1, Math.floor((D - 1.5) / 2.4));
    for (let f = 1; f < floors; f++) for (let k = 0; k < nwin; k++) {
      const cc = -1.2 - (k + 0.5) * ((D - 1.5) / nwin), sy = GF + (f - 1) * FH + 0.9, wh = winH(f), ww = 1.0, x = ea + dir * 0.02, R = A.window[mainVar];
      const P: V3[] = dir > 0 ? [[x, sy, cc + ww / 2], [x, sy, cc - ww / 2], [x, sy + wh, cc - ww / 2], [x, sy + wh, cc + ww / 2]] : [[x, sy, cc - ww / 2], [x, sy, cc + ww / 2], [x, sy + wh, cc + ww / 2], [x, sy + wh, cc - ww / 2]];
      atlas.quad(P, [[R[0], R[1]], [R[2], R[1]], [R[2], R[3]], [R[0], R[3]]], WHITE);
    }
  }
  if (lite) return;

  // --- zemin kat: dükkânlar, kepenkler, kapı
  const bays: { b0: number; b1: number; shop?: Shop; door?: boolean }[] = [];
  const free: [number, number][] = [];
  let cur = a0 + 0.3;
  for (const s of [...b.shops].sort((p, q) => p.a - q.a)) { const sw = s.shop.kind === 'mevlevihane' ? 4.2 : 4.0; free.push([cur, s.a - sw / 2 - 0.2]); bays.push({ b0: s.a - sw / 2, b1: s.a + sw / 2, shop: s.shop }); cur = s.a + sw / 2 + 0.2; }
  free.push([cur, a1 - 0.3]);
  let door = !b.mevlevi && w > 5.5;
  for (const [f0, f1] of free) {
    let x0 = f0, x1 = f1; if (x1 - x0 < 1.2) continue;
    if (door && x1 - x0 > 2.6) { if (r() < 0.5) { bays.push({ b0: x0, b1: x0 + 1.5, door: true }); x0 += 1.7; } else { bays.push({ b0: x1 - 1.5, b1: x1, door: true }); x1 -= 1.7; } door = false; }
    const rem = x1 - x0; if (rem < 1.2) continue;
    const nb = Math.max(1, Math.round(rem / 3.6));
    for (let k = 0; k < nb; k++) bays.push({ b0: x0 + (rem * k) / nb + 0.18, b1: x0 + (rem * (k + 1)) / nb - 0.18 });
  }
  wall.box(a0, a1, 0.5, GF - 0.38, 0, 0.008, dark, 4, 'bd');              // zemin kat cephe zemini (koyu)
  for (const bay of bays) {
    const { b0, b1 } = bay, bw = b1 - b0;
    if (bay.door) {
      atlas.rect(b0 + 0.1, 0.12, b1 - 0.1, 3.0, 0.05, A.door[(r() * 4) | 0], WHITE);
      wall.box(b0 - 0.05, b0 + 0.12, 0, 3.15, 0, 0.12, trim, 4, 'b'); wall.box(b1 - 0.12, b1 + 0.05, 0, 3.15, 0, 0.12, trim, 4, 'b'); wall.box(b0 - 0.1, b1 + 0.1, 3.0, 3.3, 0, 0.16, trim, 4, 'b');
      wall.box(b0 - 0.1, b1 + 0.1, 0, 0.12, 0, 0.35, STONE, 4, 'b');      // eşik
      continue;
    }
    const sh = bay.shop;
    wall.box(b0 - 0.2, b0, 0, GF - 0.38, 0, 0.14, DARK, 4, 'b'); wall.box(b1, b1 + 0.2, 0, GF - 0.38, 0, 0.14, DARK, 4, 'b');
    if (sh) { drawShop(sh, b0, b1, B, A, r, trim); continue; }
    const open = r() < 0.62, fascia = C(FASCIA[(r() * FASCIA.length) | 0]);
    const gs = open ? GENERIC_SHOPS[DECK.open()] : null, signIdx = gs ? gs[0] : CLOSED_SIGNS[DECK.closed()];
    atlas.rect(b0, 0.12, b1, 3.25, 0.04, gs ? A.interior[gs[1]] : A.shutter[DECK.shut()], open ? LIT : WHITE);
    wall.box(b0, b1, 0, 0.12, 0, 0.12, STONE, 4, 'b');
    wall.box(b0 - 0.2, b1 + 0.2, 3.25, 3.85, 0, 0.13, fascia, 4, 'b');
    if (open || r() < 0.6) atlas.rect(b0 + bw * 0.1, 3.3, b1 - bw * 0.1, 3.8, 0.14, A.sign[signIdx], WHITE);
    if (open && r() < 0.45) awning(atlas, A.awning[DECK.awn()], b0 + 0.05, b1 - 0.05, 3.2, 1.35);
    if (open && r() < 0.18) { const sr = A.sign[signIdx], x = b0 + 0.15; props.box(x - 0.03, x + 0.03, 4.35, 4.42, 0, 1.15, IRON, 4, 'b'); atlas.quad([[x, 3.75, 1.05], [x, 3.75, 0.25], [x, 4.3, 0.25], [x, 4.3, 1.05]], [[sr[0], sr[1]], [sr[2], sr[1]], [sr[2], sr[3]], [sr[0], sr[3]]], WHITE); }   // dik çıkma tabela
  }
  // duvar feneri, afiş, bayrak
  if (r() < 0.6) lantern(props, a0 + w * (0.25 + r() * 0.5), GF + 0.7);
  if (r() < 0.14) { const x = a0 + w * (0.2 + r() * 0.6); props.box(x - 0.55, x + 0.55, H - 0.9, H - 0.84, 0, 0.35, IRON, 4, 'b'); atlas.rect(x - 0.45, H - 4.6, x + 0.45, H - 0.9, 0.32, A.banner, WHITE); }
  if (r() < 0.05) { const x = a0 + 1.2, y = H - 1.5; props.cyl(x, 0.6, y, y + 0.06, 0.03, 0.03, IRON, 4, false); props.box(x - 0.025, x + 0.025, y - 0.2, y + 0.02, 0, 1.9, C('#d9d9d6'), 4, 'b'); atlas.quad([[x, y - 1.2, 1.9], [x, y - 1.2, 0.3], [x, y, 0.3], [x, y, 1.9]], [[A.flag[0], A.flag[1]], [A.flag[2], A.flag[1]], [A.flag[2], A.flag[3]], [A.flag[0], A.flag[3]]], WHITE); }
}

function awning(atlas: MB, R: AtlasRect, b0: number, b1: number, y: number, depth: number) {
  const yl = y - 0.65, vh = 0.25, rv = R[1] + (R[3] - R[1]) * 0.12;
  atlas.quad([[b0, yl, depth], [b1, yl, depth], [b1, y, 0.12], [b0, y, 0.12]], [[R[0], rv], [R[2], rv], [R[2], R[3]], [R[0], R[3]]], WHITE);
  atlas.quad([[b0, yl - vh, depth], [b1, yl - vh, depth], [b1, yl, depth], [b0, yl, depth]], [[R[0], R[1]], [R[2], R[1]], [R[2], rv], [R[0], rv]], WHITE);
}
function lantern(props: MB, a: number, y: number) {
  props.box(a - 0.03, a + 0.03, y + 0.5, y + 0.56, 0, 0.6, IRON, 4, 'b');
  props.box(a - 0.03, a + 0.03, y, y + 0.56, 0, 0.06, IRON, 4, 'b');
  props.box(a - 0.14, a + 0.14, y + 0.05, y + 0.42, 0.46, 0.74, C('#ffe2a8'), 4, '');
  props.cyl(a, 0.6, y + 0.42, y + 0.62, 0.2, 0.02, IRON, 4);
}

/** Özel dükkân cephesi: vitrin (türüne göre mal), tabela, tente, önünde eşya */
function drawShop(sh: Shop, b0: number, b1: number, B: Builders, A: MeydanAtlas, r: () => number, trim: THREE.Color) {
  const { wall, atlas, props } = B, am = (b0 + b1) / 2;
  if (sh.kind === 'mevlevihane') {
    atlas.rect(b0, 0, b1, 4.3, 0.06, A.special[sh.id], WHITE);
    wall.box(b0 - 0.4, b0, 0, 4.6, 0, 0.3, C('#cfc4ad'), 4, 'b'); wall.box(b1, b1 + 0.4, 0, 4.6, 0, 0.3, C('#cfc4ad'), 4, 'b'); wall.box(b0 - 0.5, b1 + 0.5, 4.6, 5.0, 0, 0.4, C('#cfc4ad'), 4, 'b');
    atlas.rect(am - 2.0, 5.1, am + 2.0, 5.95, 0.08, A.specialSign[sh.id], WHITE);
    for (const x of [b0 - 1.1, b1 + 1.1]) { props.box(x - 0.35, x + 0.35, 0, 0.6, 0.2, 0.9, C('#8a6a4a'), 4, 'b'); props.sph(x, 1.6, 0.55, 0.35, 1.2, 0.35, C('#2f5a33'), 6, 5); }
    return;
  }
  const frameCol = C({ muzik: '#2a1d14', ney: '#22402f', kahve: '#3b2418', lokum: '#6a1838', cini: '#1d3f80', antika: '#2a2622', sahaf: '#4a2018', firin: '#6b4a2a', dondurma: '#8a1f1f', kartpostal: '#26324a', simit: '#7a1f24', mevlevihane: '#2f4a3a' }[sh.kind]);
  if (sh.kind !== 'simit') atlas.rect(b0, 0.35, b1, 3.2, 0.04, A.special[sh.id], LIT);
  else atlas.rect(b0, 0.12, b1, 3.25, 0.04, A.interior[4], LIT);
  wall.box(b0, b1, 0, 0.35, 0, 0.16, frameCol, 4, 'b');
  wall.box(b0 - 0.25, b0, 0, 3.4, 0, 0.18, frameCol, 4, 'b'); wall.box(b1, b1 + 0.25, 0, 3.4, 0, 0.18, frameCol, 4, 'b');
  wall.box(b0 - 0.3, b1 + 0.3, 3.2, 4.0, 0, 0.18, frameCol, 4, 'b');
  if (sh.kind !== 'simit') atlas.rect(b0 - 0.1, 3.27, b1 + 0.1, 3.95, 0.19, A.specialSign[sh.id], WHITE);
  const awn: Partial<Record<Shop['kind'], number>> = { kahve: 2, lokum: 0, firin: 0, dondurma: 0, sahaf: 3, muzik: 3, cini: 1 };
  if (awn[sh.kind] !== undefined) awning(atlas, A.awning[awn[sh.kind]!], b0 - 0.1, b1 + 0.1, 3.15, 1.5);
  void trim; void r;
  const wood = C('#6b4a2a');
  switch (sh.kind) {
    case 'muzik': {   // vitrin yanında asılı udlar ve bir gitar
      for (const [x, cc] of [[b0 - 0.8, '#9a6534'], [b1 + 0.8, '#b07a3c']] as const) { props.sph(x, 1.9, 0.25, 0.34, 0.42, 0.18, C(cc), 8, 5); props.box(x - 0.04, x + 0.04, 2.2, 2.85, 0.22, 0.3, C('#3a2516'), 4, 'b'); }
      props.box(am - 1.2, am + 1.2, 0, 0.75, 0.3, 0.9, wood, 4, 'b');
      for (let k = 0; k < 3; k++) { const x = am - 0.8 + k * 0.8; props.cyl(x, 0.6, 0.75, 1.05, 0.17, 0.2, C(['#c4472d', '#d9a441', '#7a4a22'][k]), 8); }
      break; }
    case 'ney': { props.box(b1 + 0.3, b1 + 1.1, 0, 0.12, 0.2, 0.7, wood, 4, 'b'); for (let k = 0; k < 9; k++) props.box(b1 + 0.35 + k * 0.08, b1 + 0.38 + k * 0.08, 0.1, 1.7 + (k % 3) * 0.1, 0.3 + (k % 2) * 0.12, 0.33 + (k % 2) * 0.12, C('#d8c38f'), 4, 'b'); break; }
    case 'kahve': {   // vitrin önünde iki masa
      for (const x of [am - 1.2, am + 1.2]) { props.cyl(x, 1.1, 0, 0.72, 0.04, 0.04, IRON, 6, false); props.cyl(x, 1.1, 0.72, 0.76, 0.38, 0.38, C('#f2ead8'), 10); for (const s of [-1, 1]) props.box(x + s * 0.55 - 0.2, x + s * 0.55 + 0.2, 0, 0.45, 0.9, 1.3, C('#5a3a22'), 4, 'b'); props.cyl(x - 0.1, 1.1, 0.76, 0.84, 0.04, 0.035, WHITE, 6); }
      break; }
    case 'lokum': { props.box(am - 1.3, am + 1.3, 0, 0.85, 0.25, 0.95, C('#e8e0d0'), 4, 'b'); for (let k = 0; k < 6; k++) props.box(am - 1.2 + k * 0.4, am - 0.85 + k * 0.4, 0.85, 0.95, 0.35, 0.85, C(['#e88fae', '#9ccf6e', '#f6f1e6', '#f4c542', '#d9534f', '#e88fae'][k]), 4, 'b'); break; }
    case 'cini': { props.box(b1 + 0.25, b1 + 1.35, 0, 1.9, 0.05, 0.3, wood, 4, 'b'); for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) { const x = b1 + 0.52 + k * 0.56, y = 0.5 + j * 0.55; props.disc(x, y, 0.31, 0.24, C('#1d4fa0'), 12); props.disc(x, y, 0.315, 0.17, WHITE, 12); props.disc(x, y, 0.32, 0.06, C((j + k) % 2 ? '#c0392b' : '#2e8b57'), 8); } break; }
    case 'antika': { props.box(b1 + 0.3, b1 + 0.9, 0, 0.45, 0.3, 0.9, C('#5b3a22'), 4, 'b'); props.box(b1 + 0.3, b1 + 0.9, 0.45, 1.1, 0.3, 0.4, C('#5b3a22'), 4, 'b'); props.cyl(b0 - 0.6, 0.6, 0, 0.5, 0.25, 0.25, C('#4a2f1d'), 8); props.cyl(b0 - 0.6, 0.6, 0.5, 0.95, 0.04, 0.3, C('#c9a55a'), 10, false); for (let k = 0; k < 3; k++) props.sph(am - 0.6 + k * 0.6, 0.18, 0.45, 0.18, 0.18, 0.18, C('#b87333'), 6, 4); break; }
    case 'sahaf': { props.box(am - 1.3, am + 1.3, 0, 0.8, 0.25, 1.0, wood, 4, 'b'); for (let k = 0; k < 18; k++) { const x = am - 1.2 + k * 0.135; props.box(x, x + 0.11, 0.8, 0.95 + ((k * 7) % 5) * 0.03, 0.35, 0.9, C(['#7a1f24', '#1f3d6b', '#2e5d3a', '#c9a55a', '#d8cbb0', '#5b2a4a'][k % 6]), 4, 'b'); } break; }
    case 'firin': { props.box(am - 0.9, am + 0.9, 0, 0.9, 0.3, 0.9, C('#c9a27a'), 4, 'b'); for (let k = 0; k < 5; k++) props.sph(am - 0.7 + k * 0.35, 0.98, 0.6, 0.16, 0.08, 0.1, C('#c4823a'), 6, 4); break; }
    case 'dondurma': { props.box(am - 1.0, am + 1.0, 0, 0.95, 0.3, 1.0, C('#d0d4d8'), 4, 'b'); props.cyl(b1 + 0.7, 0.6, 0, 1.6, 0.03, 0.03, IRON, 4, false); props.cyl(b1 + 0.7, 0.6, 1.6, 2.4, 0.02, 0.3, C('#d9a05a'), 8, false); props.sph(b1 + 0.7, 2.5, 0.6, 0.32, 0.26, 0.32, C('#f2b8c6'), 8, 5); break; }
    case 'kartpostal': { props.cyl(b1 + 0.8, 0.7, 0, 1.8, 0.03, 0.03, IRON, 4, false); const R = A.special[sh.id]; for (let k = 0; k < 2; k++) { atlas.quad([[b1 + 0.45, 0.6 + k * 0.6, 0.71], [b1 + 1.15, 0.6 + k * 0.6, 0.71], [b1 + 1.15, 1.15 + k * 0.6, 0.71], [b1 + 0.45, 1.15 + k * 0.6, 0.71]], [[R[0], R[1]], [R[2], R[1]], [R[2], R[3]], [R[0], R[3]]], WHITE); } break; }
    default: break;
  }
}

/* ======================= meydan eşyaları (dünya koordinatında) ======================= */
function lampPost(p: MB, x: number, z: number) {
  p.frame(x, 0, z, 0, 1);
  p.cyl(0, 0, 0, 0.5, 0.2, 0.15, IRON, 8); p.cyl(0, 0, 0.5, 4.2, 0.08, 0.06, IRON, 6, false); p.box(-0.7, 0.7, 4.15, 4.23, -0.03, 0.03, IRON, 4, '');
  for (const s of [-0.7, 0.7]) { p.cyl(s, 0, 3.95, 4.15, 0.05, 0.05, IRON, 4, false); p.sph(s, 3.75, 0, 0.2, 0.24, 0.2, C('#fff4d6'), 7, 5); }
  p.sph(0, 4.45, 0, 0.17, 0.22, 0.17, C('#fff4d6'), 7, 5); p.cyl(0, 0, 4.65, 4.85, 0.12, 0.0, IRON, 6);
}
function tree(p: MB, x: number, z: number, r: () => number, s = 1) {
  p.frame(x, 0, z, 0, 1);
  p.cyl(0, 0, 0, 3.0 * s, 0.22 * s, 0.15 * s, C('#5a4636'), 7, false);
  const greens = ['#6f9a4a', '#7fa856', '#5e8a42', '#8ab060', '#55803c', '#9bb86a'];
  for (const [y0, a, c] of [[3.2, 0.6, 0.4], [3.4, -0.7, -0.3], [3.5, 0.2, -0.9]] as const) p.cyl(a * 0.5 * s, c * 0.5 * s, 2.6 * s, y0 * s, 0.07 * s, 0.05 * s, C('#5a4636'), 5, false);
  for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = (0.3 + r() * 1.6) * s, y = (3.4 + r() * 2.4) * s, rr = (0.75 + r() * 0.5) * s; p.sph(Math.cos(a) * d, y, Math.sin(a) * d, rr, rr * 0.85, rr, C(greens[(r() * greens.length) | 0]), 6, 4); }
  p.box(-0.9 * s, 0.9 * s, 0, 0.05, -0.9 * s, 0.9 * s, C('#6b5a46'), 4, 'bd');
}
function bench(p: MB, x: number, z: number, nx: number, nz: number) {
  p.frame(x, 0, z, nx, nz); const wood = C('#7a5232');
  p.box(-0.9, 0.9, 0.42, 0.48, -0.22, 0.22, wood, 4, 'b'); p.box(-0.9, 0.9, 0.55, 0.9, -0.26, -0.2, wood, 4, 'b');
  for (const s of [-0.75, 0.75]) p.box(s - 0.04, s + 0.04, 0, 0.9, -0.24, 0.2, IRON, 4, 'b');
}
function cafeTable(p: MB, x: number, z: number, r: () => number, umbrella: boolean) {
  p.frame(x, 0, z, 0, 1);
  p.cyl(0, 0, 0, 0.72, 0.04, 0.04, IRON, 6, false); p.cyl(0, 0, 0.72, 0.75, 0.4, 0.4, C('#f2ead8'), 10);
  const n = 2 + ((r() * 3) | 0);
  for (let k = 0; k < n; k++) { const a = (k / n) * 6.28 + r(), cx = Math.cos(a) * 0.75, cz = Math.sin(a) * 0.75; p.box(cx - 0.21, cx + 0.21, 0.42, 0.46, cz - 0.21, cz + 0.21, C('#4a3426'), 4, 'b'); { const bx = Math.cos(a) * 0.2, bz = Math.sin(a) * 0.2; p.box(cx + bx - 0.05 - Math.abs(Math.sin(a)) * 0.16, cx + bx + 0.05 + Math.abs(Math.sin(a)) * 0.16, 0.46, 0.9, cz + bz - 0.05 - Math.abs(Math.cos(a)) * 0.16, cz + bz + 0.05 + Math.abs(Math.cos(a)) * 0.16, C('#4a3426'), 4, 'b'); } for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) p.box(cx + dx - 0.02, cx + dx + 0.02, 0, 0.42, cz + dz - 0.02, cz + dz + 0.02, IRON, 4, 'bd'); }
  if (umbrella) { p.cyl(0, 0, 0.75, 2.5, 0.03, 0.03, C('#d9d9d6'), 4, false); p.cyl(0, 0, 2.15, 2.75, 1.5, 0.05, C('#b3261e'), 8, false); p.cyl(0, 0, 2.15, 2.75, 1.5, 0.05, C('#b3261e'), 8, false); }
}
function simitCart(p: MB, atlas: MB, A: MeydanAtlas, x: number, z: number, nx: number, nz: number) {
  p.frame(x, 0, z, nx, nz); atlas.frame(x, 0, z, nx, nz);
  const red = C('#b3261e');
  p.box(-0.75, 0.75, 0.55, 1.0, -0.45, 0.45, red, 4, 'b');
  for (const s of [-0.55, 0.55]) { p.frame(x, 0, z, nx, nz); p.cyl(s, 0, 0, 0.55, 0.05, 0.05, IRON, 4, false); }
  p.box(-0.82, 0.82, 0.95, 1.0, -0.5, 0.5, C('#e8e2d6'), 4, '');
  const R = A.special.simit; atlas.rect(-0.7, 1.0, 0.7, 1.7, 0.42, R, WHITE);
  atlas.quad([[0.7, 1.0, 0.42], [0.7, 1.0, -0.42], [0.7, 1.7, -0.42], [0.7, 1.7, 0.42]], [[R[0], R[1]], [R[2], R[1]], [R[2], R[3]], [R[0], R[3]]], WHITE);
  atlas.quad([[-0.7, 1.0, -0.42], [-0.7, 1.0, 0.42], [-0.7, 1.7, 0.42], [-0.7, 1.7, -0.42]], [[R[0], R[1]], [R[2], R[1]], [R[2], R[3]], [R[0], R[3]]], WHITE);
  p.box(-0.72, 0.72, 1.7, 1.78, -0.44, 0.44, red, 4, 'b');
  p.cyl(-0.65, 0, 1.78, 2.4, 0.02, 0.02, IRON, 4, false); p.cyl(0.65, 0, 1.78, 2.4, 0.02, 0.02, IRON, 4, false);
  const sr = A.specialSign.simit; atlas.rect(-0.75, 2.05, 0.75, 2.45, 0.0, sr, WHITE);
  atlas.quad([[0.75, 2.05, -0.01], [-0.75, 2.05, -0.01], [-0.75, 2.45, -0.01], [0.75, 2.45, -0.01]], [[sr[0], sr[1]], [sr[2], sr[1]], [sr[2], sr[3]], [sr[0], sr[3]]], WHITE);
  for (const s of [-0.6, 0.6]) { p.frame(x, 0, z, nx, nz); p.sph(s, 0.3, 0.47, 0.3, 0.3, 0.05, IRON, 8, 4); }
}

/* ======================= sahne geometrisi ======================= */
function buildCity(lite: boolean) {
  const A = meydanAtlas(SHOPS.map((s) => [s.id, s.kind, s.sign]));
  const B: Builders = { wall: new MB(), atlas: new MB(), roof: new MB(), props: new MB() };
  const ground = new MB(), filler = new MB();
  const blds = layout(), dr = mulberry(31);
  DECK = { open: makeDeck(GENERIC_SHOPS.length, dr), shut: makeDeck(A.shutter.length, dr), closed: makeDeck(CLOSED_SIGNS.length, dr), awn: makeDeck(A.awning.length, dr) };
  for (const b of blds) drawBuilding(b, B, A, lite);

  // --- zemin: parke taşı, kaldırımlar, kule çevresinde düz taş halka
  ground.world();
  const E = MEYDAN_CITY_R + 20;
  ground.quad([[-E, 0, E], [E, 0, E], [E, 0, -E], [-E, 0, -E]], [[-E / 4, -E / 4], [E / 4, -E / 4], [E / 4, E / 4], [-E / 4, E / 4]], C('#cfcac6'));
  for (let i = 0; i < 64; i++) {
    const t0 = (i / 64) * Math.PI * 2, t1 = ((i + 1) / 64) * Math.PI * 2, P = (t: number, r: number): V3 => [Math.cos(t) * r, 0.03, -Math.sin(t) * r];
    const q = [P(t1, TOWER_BASE_R + 0.1), P(t0, TOWER_BASE_R + 0.1), P(t0, TOWER_BASE_R + 2.2), P(t1, TOWER_BASE_R + 2.2)];
    ground.quad(q, q.map((v) => [v[0] / 4, v[2] / 4] as UV), C('#e8e2d8'));
  }
  for (const st of STREETS) {
    const hw = st.width / 2, s0 = Math.sqrt(PLAZA_R * PLAZA_R - hw * hw);
    for (const side of [1, -1]) {
      const [x, z] = fromStreet(st, (s0 + st.length) / 2, side * hw), n = fromStreet(st, 0, -side), o = fromStreet(st, 0, 0), L = (st.length - s0) / 2;
      ground.frame(x, 0, z, n[0] - o[0], n[1] - o[1]);
      ground.box(-L, L, 0, 0.12, 0, 1.25, C('#e2ddd4'), 4, 'bd');
      ground.box(-L, L, 0, 0.13, 1.25, 1.42, C('#b9b3a8'), 4, 'bd');
    }
  }

  // --- uzak dolgu blokları (kiremit çatılı, pencere dokulu), 250 m'ye kadar
  const r = mulberry(99), fcol = ['#efe6d6', '#e6d6bc', '#dcc7a6', '#f2efe8', '#e8c9b0', '#d8cfc2', '#c99a8a', '#d4a35c', '#e6dcc6', '#bfb8ad'];
  const cell = 14;
  for (let gx = -MEYDAN_CITY_R; gx <= MEYDAN_CITY_R; gx += cell) for (let gz = -MEYDAN_CITY_R; gz <= MEYDAN_CITY_R; gz += cell) {
    const x = gx + (r() - 0.5) * 4, z = gz + (r() - 0.5) * 4, d = Math.hypot(x, z);
    if (d > MEYDAN_CITY_R || d < PLAZA_R + 6) continue;
    const w = 10 + r() * 4, dd = 10 + r() * 4, ang = (r() - 0.5) * 0.25, f: Frame = { x, z, nx: Math.sin(ang), nz: Math.cos(ang) };
    const corners: [number, number][] = [[-w / 2, dd / 2], [w / 2, dd / 2], [w / 2, -dd / 2], [-w / 2, -dd / 2], [0, 0], [0, dd / 2], [0, -dd / 2], [w / 2, 0], [-w / 2, 0]];
    if (corners.some(([a, c]) => { const [px, pz] = toWorld(f, a, c); return detailZone(px, pz) || isWater(px, pz); })) continue;
    const h = 12 + r() * 9 + (r() < 0.12 ? 6 : 0), colr = C(fcol[(r() * fcol.length) | 0]);
    filler.frame(x, 0, z, f.nx, f.nz); filler.box(-w / 2, w / 2, 0, h, -dd / 2, dd / 2, colr, 1, 'd');
    // pencere dokusu 5 m × 6,4 m: UV'yi düzelt (box s=1 metre verir) → son 5 yüzün (ön, sağ, sol, üst, arka) UV'lerini ölçekle
    const uv = filler.uv, n0 = uv.length - 5 * 8;
    for (let i = n0; i < uv.length; i += 2) { uv[i] /= 5; uv[i + 1] /= 6.4; }
    for (let i = n0 + 3 * 8; i < n0 + 4 * 8; i++) uv[i] = 0.02;   // üst yüz: pencere çizilmesin
    if (r() < 0.62) { B.roof.frame(x, 0, z, f.nx, f.nz); B.roof.hip(-w / 2 - 0.3, w / 2 + 0.3, -dd / 2 - 0.3, dd / 2 + 0.3, h, 2.2 + r() * 1.4, C(TILE[(r() * TILE.length) | 0])); }
    else { filler.box(-w / 2, w / 2, h, h + 0.8, dd / 2 - 0.25, dd / 2, colr, 6, 'bd'); if (!lite && r() < 0.5) { B.props.frame(x, 0, z, f.nx, f.nz); B.props.cyl(w / 4, -dd / 4, h, h + 1.3, 0.6, 0.6, C('#d9d9d6'), 8); } }
  }

  // --- meydan ve sokak eşyaları
  const rp = mulberry(5), P = B.props;
  if (!lite) {
    const streetAt = (b: number) => STREETS.some((st) => Math.abs(((b - st.bearing + 540) % 360) - 180) < 16);
    const shopAt = (b: number) => SHOPS.some((s) => s.street === 'meydan' && Math.abs(((b - s.s + 540) % 360) - 180) < 12);
    let k = 0;
    for (let b = 10; b < 360; b += 22.5) {
      if (streetAt(b)) continue; const d = dirOf(b);
      if (k % 2 === 0) lampPost(P, d[0] * 20.5, d[1] * 20.5);
      else if (!shopAt(b)) { tree(P, d[0] * 20.8, d[1] * 20.8, rp, 0.9 + rp() * 0.25); bench(P, d[0] * 18.6, d[1] * 18.6, -d[0], -d[1]); }
      k++;
    }
    // sokak boyunca: duvar fenerleri, babalar (bollard), saksılar
    for (const st of STREETS) {
      const hw = st.width / 2, s0 = Math.sqrt(PLAZA_R * PLAZA_R - hw * hw) + 2;
      for (const side of [1, -1]) for (let s = s0; s < st.length - 3; s += 3.2) {
        if (SHOPS.some((sh) => sh.street === st.id && sh.side === side && Math.abs(sh.s - s) < 3.2)) continue;
        const [x, z] = fromStreet(st, s, side * (hw - 1.55)); P.frame(x, 0, z, 0, 1);
        if (rp() < 0.12) { P.box(-0.45, 0.45, 0, 0.6, -0.45, 0.45, C('#7a5a3a'), 4, 'b'); P.sph(0, 0.85, 0, 0.45, 0.35, 0.45, C('#4f7a3a'), 6, 4); }
        else { P.cyl(0, 0, 0, 0.75, 0.07, 0.07, C('#2a2a2c'), 6, false); P.sph(0, 0.78, 0, 0.09, 0.07, 0.09, C('#2a2a2c'), 6, 3); }
      }
    }
    // kahvehane önünde masalar, şemsiyeler
    for (const t of CAFE_TABLES) { const [x, z] = cafeTablePos(t); cafeTable(P, x, z, rp, t.umbrella); }
    // simit arabası
    const simit = SHOPS.find((s) => s.id === 'simit')!, sp = shopPose(simit), sx = sp.pos[0] + sp.normal[0] * 1.9, sz = sp.pos[1] + sp.normal[1] * 1.9;
    simitCart(P, B.atlas, A, sx, sz, sp.normal[0], sp.normal[1]);
  }
  // --- tellerin geçtiği sokaklar: bina cepheleri arasında kablolar
  const wires: number[] = [];
  if (!lite) for (const st of STREETS) { const hw = st.width / 2; for (let s = 30; s < st.length - 4; s += 9 + (s % 5)) { const y = 6 + ((s * 7) % 5); const [x0, z0] = fromStreet(st, s, -hw), [x1, z1] = fromStreet(st, s + 3 - ((s * 3) % 6), hw); const n = 6; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, sag = (t: number) => -Math.sin(t * Math.PI) * 0.5; wires.push(x0 + (x1 - x0) * t0, y + sag(t0), z0 + (z1 - z0) * t0, x0 + (x1 - x0) * t1, y + sag(t1), z0 + (z1 - z0) * t1); } } }
  const wireGeo = new THREE.BufferGeometry(); wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3));
  return { A, geo: { wall: B.wall.geometry(), atlas: B.atlas.geometry(), roof: B.roof.geometry(), props: B.props.geometry(), ground: ground.geometry(), filler: filler.geometry() }, wireGeo };
}

/** Duvarlar zemine yakın yerde biraz kirlenir (dünya yüksekliğine göre karartma) */
function groundGrime(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vGY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGY = (modelMatrix * vec4(transformed, 1.0)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGY;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 2.2, vGY));');
  };
  m.customProgramCacheKey = () => 'meydan-grime';
  return m;
}

/* ======================= kalabalık ======================= */
interface Person { kind: 'walk' | 'circle' | 'stand' | 'sit'; pts?: [number, number][]; cum?: number[]; L?: number; speed: number; off: number; x: number; z: number; yaw: number; rho?: number; scale: number }
function buildPeople(): Person[] {
  const r = mulberry(31), out: Person[] = [];
  const route = (A: Street, B: Street | null, lane: number, rho: number) => {
    const pts: [number, number][] = [];
    const la = (A.width / 2 - 1.9) * lane;
    pts.push(fromStreet(A, A.length - 3, la), fromStreet(A, PLAZA_R - 3, la * 0.6));
    if (B) {
      let b0 = A.bearing, b1 = B.bearing; if (b1 - b0 > 180) b1 -= 360; if (b0 - b1 > 180) b1 += 360;
      const n = Math.max(2, Math.ceil(Math.abs(b1 - b0) / 15));
      for (let i = 0; i <= n; i++) { const d = dirOf(b0 + ((b1 - b0) * i) / n); pts.push([d[0] * rho, d[1] * rho]); }
      const lb = (B.width / 2 - 1.9) * -lane;
      pts.push(fromStreet(B, PLAZA_R - 3, lb * 0.6), fromStreet(B, B.length - 3, lb));
    } else { const d = dirOf(A.bearing + (r() - 0.5) * 40); pts.push([d[0] * rho, d[1] * rho]); }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, cum, L: cum[cum.length - 1] };
  };
  const sc = () => (r() < 0.07 ? 0.68 : 0.93 + r() * 0.13);
  // sokaklar arası yürüyenler (Galip Dede daha kalabalık)
  const weights = ['galip-dede', 'galip-dede', 'galip-dede', 'serdar', 'serdar', 'hendek', 'kule-sokak', 'kule-sokak'];
  for (let i = 0; i < 40; i++) {
    const A = streetById(weights[i % weights.length]), others = STREETS.filter((s) => s !== A), B = r() < 0.75 ? others[(r() * others.length) | 0] : null;
    const rt = route(A, B, r() < 0.5 ? -1 + r() * 0.8 : 0.2 + r() * 0.8, 12 + r() * 8);
    out.push({ kind: 'walk', ...rt, speed: 0.9 + r() * 0.55, off: r() * rt.L * 2, x: 0, z: 0, yaw: 0, scale: sc() });
  }
  for (let i = 0; i < 18; i++) out.push({ kind: 'circle', rho: 11 + r() * 9, speed: (r() < 0.5 ? -1 : 1) * (0.8 + r() * 0.5), off: r() * 100, x: 0, z: 0, yaw: 0, scale: sc() });
  // dükkân önünde bakanlar
  for (const sh of SHOPS) { const p = shopPose(sh), n = sh.kind === 'simit' ? 1 : r() < 0.6 ? 2 : 1;
    for (let k = 0; k < n; k++) { const t: [number, number] = [-p.normal[1], p.normal[0]], o = (k - (n - 1) / 2) * 0.8 + (r() - 0.5) * 0.4, dd = sh.kind === 'simit' ? 4.2 : 1.4 + r() * 0.8;
      const x = p.pos[0] + p.normal[0] * dd + t[0] * o, z = p.pos[1] + p.normal[1] * dd + t[1] * o; out.push({ kind: 'stand', speed: 0, off: r() * 10, x, z, yaw: Math.atan2(-p.normal[0], -p.normal[1]) + (r() - 0.5) * 0.5, scale: sc() }); } }
  // kuleye bakıp fotoğraf çekenler
  for (let i = 0; i < 16; i++) { const b = r() * 360, d = dirOf(b), rr = 11 + r() * 8; out.push({ kind: 'stand', speed: 0, off: r() * 10, x: d[0] * rr, z: d[1] * rr, yaw: Math.atan2(-d[0], -d[1]) + (r() - 0.5) * 0.3, scale: sc() }); }
  // kahvehanede oturanlar
  const kahve = SHOPS.find((s) => s.id === 'kahve')!;
  for (const [db, rr] of [[-7, 20.6], [2.5, 19.6], [7, 20.6], [-4.8, 16.9]] as const) { const d = dirOf(kahve.s + db), cx = d[0] * rr, cz = d[1] * rr; for (let k = 0; k < 2; k++) { const a = r() * 6.28; out.push({ kind: 'sit', speed: 0, off: r() * 10, x: cx + Math.cos(a) * 0.8, z: cz + Math.sin(a) * 0.8, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), scale: 1 }); } }
  return out;
}
const SHIRT = ['#1f2a44', '#7a1f24', '#2f4f3a', '#d9c7a4', '#3a3a3a', '#a3161f', '#e8e2d6', '#5b6f8a', '#c97b52', '#1d1d1f', '#6b4a8a', '#e0b84c', '#2c6e8a', '#f2f0ea', '#8a3b5a', '#4a5a3a'];
const PANTS = ['#22272f', '#3b4a63', '#1d1d1f', '#5a4a3a', '#6b6f75', '#2f3b4f', '#8a7d6a', '#4a4a50'];
const SKIN = ['#f1c8a5', '#e0ac85', '#c68a64', '#8d5a3c', '#f5d6bd', '#d9a27a'];
const HAIR = ['#2a1d14', '#3b2a1e', '#151313', '#7a5230', '#c9a368', '#8a8a86', '#2a1d14'];
const SCARF = ['#7a1f24', '#1f3d6b', '#d9c7a4', '#2e5d3a', '#5b2a4a'];

function Crowd() {
  const people = useMemo(buildPeople, []);
  const N = people.length;
  const meshes = useMemo(() => {
    const mk = (geo: THREE.BufferGeometry, n: number, mat: THREE.Material) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; };
    const std = new THREE.MeshStandardMaterial({ roughness: 0.85 });
    const torso = mk(new THREE.CylinderGeometry(0.2, 0.165, 0.64, 8).scale(1, 1, 0.62).translate(0, 0.32, 0), N, std);
    const head = mk(new THREE.IcosahedronGeometry(0.115, 1), N, std);
    const hair = mk(new THREE.SphereGeometry(0.125, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55).translate(0, 0.012, -0.01), N, std);
    const legs = mk(new THREE.CylinderGeometry(0.085, 0.065, 0.9, 6).translate(0, -0.45, 0), N * 2, std);
    const arms = mk(new THREE.CylinderGeometry(0.055, 0.045, 0.62, 6).translate(0, -0.31, 0), N * 2, std);
    const blob = mk(new THREE.CircleGeometry(0.42, 12).rotateX(-Math.PI / 2), N, new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false }));
    const r = mulberry(77), col = new THREE.Color();
    people.forEach((_p, i) => {
      const shirt = SHIRT[(r() * SHIRT.length) | 0], scarf = r() < 0.15;
      torso.setColorAt(i, col.set(shirt)); head.setColorAt(i, col.set(SKIN[(r() * SKIN.length) | 0])); hair.setColorAt(i, col.set(scarf ? SCARF[(r() * SCARF.length) | 0] : HAIR[(r() * HAIR.length) | 0]));
      const pants = r() < 0.2 ? shirt : PANTS[(r() * PANTS.length) | 0];
      for (const k of [0, 1]) { legs.setColorAt(i * 2 + k, col.set(pants)); arms.setColorAt(i * 2 + k, col.set(shirt)); }
    });
    for (const m of [torso, head, hair, legs, arms]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
    return { torso, head, hair, legs, arms, blob };
  }, [people, N]);
  useEffect(() => () => { for (const m of Object.values(meshes)) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }, [meshes]);
  const tmp = useMemo(() => ({ base: new THREE.Matrix4(), part: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) }), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, { base, part, q, v, s, up } = tmp, M = meshes;
    people.forEach((p, i) => {
      let x = p.x, z = p.z, yaw = p.yaw, swing = 0, bob = 0, hip = 0.92, sit = false;
      if (p.kind === 'walk') {
        const L = p.L!; let d = (t * p.speed + p.off) % (2 * L), back = false; if (d > L) { d = 2 * L - d; back = true; }
        let k = 1; while (k < p.cum!.length - 1 && p.cum![k] < d) k++;
        const a = p.pts![k - 1], b = p.pts![k], seg = p.cum![k] - p.cum![k - 1] || 1, f = (d - p.cum![k - 1]) / seg;
        x = a[0] + (b[0] - a[0]) * f; z = a[1] + (b[1] - a[1]) * f; yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) + (back ? Math.PI : 0);
        const ph = (t * p.speed + p.off) * 5.2; swing = Math.sin(ph) * 0.5; bob = Math.abs(Math.cos(ph)) * 0.035;
      } else if (p.kind === 'circle') {
        const ang = p.off + (t * p.speed) / p.rho!; x = Math.cos(ang) * p.rho!; z = Math.sin(ang) * p.rho!; yaw = Math.atan2(-Math.sin(ang), Math.cos(ang)) + (p.speed < 0 ? Math.PI : 0);
        const ph = (t * Math.abs(p.speed) + p.off) * 5.2; swing = Math.sin(ph) * 0.45; bob = Math.abs(Math.cos(ph)) * 0.03;
      } else if (p.kind === 'stand') { yaw += Math.sin(t * 0.4 + p.off) * 0.15; bob = Math.sin(t * 1.3 + p.off) * 0.006; }
      else { sit = true; hip = 0.48; }
      const sc = p.scale;
      q.setFromAxisAngle(up, yaw); base.compose(v.set(x, 0, z), q, s.set(sc, sc, sc));
      const put = (m: THREE.InstancedMesh, idx: number, ox: number, oy: number, oz: number, rx: number) => { part.makeRotationX(rx).setPosition(ox, oy, oz); part.premultiply(base); m.setMatrixAt(idx, part); };
      const hy = hip + bob;
      put(M.torso, i, 0, hy - 0.02, 0, sit ? -0.08 : 0);
      put(M.head, i, 0, hy + 0.73, sit ? -0.04 : 0, 0); put(M.hair, i, 0, hy + 0.74, sit ? -0.04 : 0, 0);
      put(M.legs, i * 2, -0.1, hy, 0, sit ? -1.45 : swing); put(M.legs, i * 2 + 1, 0.1, hy, 0, sit ? -1.45 : -swing);
      put(M.arms, i * 2, -0.26, hy + 0.58, 0, sit ? -0.6 : -swing * 0.8); put(M.arms, i * 2 + 1, 0.26, hy + 0.58, 0, sit ? -0.6 : swing * 0.8);
      part.makeTranslation(x, 0.025, z); M.blob.setMatrixAt(i, part);
    });
    for (const m of Object.values(M)) m.instanceMatrix.needsUpdate = true;
  });
  return <>{Object.entries(meshes).map(([k, m]) => <primitive key={k} object={m} />)}</>;
}

/* ======================= vurgu: yakın dükkân ve görülenler ======================= */
function shopFrame(sh: Shop) {
  const p = shopPose(sh), f: Frame = { x: p.pos[0], z: p.pos[1], nx: p.normal[0], nz: p.normal[1] };
  return f;
}
function Highlights({ near, seen, atlas, A }: { near?: string | null; seen?: string[]; atlas: THREE.Material; A: MeydanAtlas }) {
  const glowMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffcf6a', transparent: true, opacity: 0.9, toneMapped: false }), []);
  const glow = useMemo(() => {
    const sh = near ? SHOPS.find((s) => s.id === near) : undefined; if (!sh) return null;
    const m = new MB(), f = shopFrame(sh); m.frame(f.x, 0, f.z, f.nx, f.nz); const W = WHITE;
    if (sh.kind === 'simit') { const x0 = -1.0, x1 = 1.0, c = 2.45; m.frame(f.x + f.nx * 1.9, 0, f.z + f.nz * 1.9, f.nx, f.nz); for (const [a0, a1, y0, y1] of [[x0, x1, 2.55, 2.62], [x0, x1, 0.45, 0.52], [x0, x0 + 0.07, 0.45, 2.62], [x1 - 0.07, x1, 0.45, 2.62]]) m.box(a0, a1, y0, y1, c - 0.03, c, W, 4, 'b'); }
    else { const h = sh.kind === 'mevlevihane' ? 6.1 : 4.1, x0 = -2.35, x1 = 2.35, c = 0.24; for (const [a0, a1, y0, y1] of [[x0, x1, h, h + 0.08], [x0, x1, 0.05, 0.12], [x0, x0 + 0.08, 0.05, h + 0.08], [x1 - 0.08, x1, 0.05, h + 0.08]]) m.box(a0, a1, y0, y1, 0, c, W, 4, 'b'); }
    return m.geometry();
  }, [near]);
  const seenKey = (seen ?? []).join(',');
  const marks = useMemo(() => {
    const m = new MB();
    for (const id of seenKey ? seenKey.split(',') : []) { const sh = SHOPS.find((s) => s.id === id); if (!sh) continue; const f = shopFrame(sh), y = sh.kind === 'mevlevihane' ? 6.5 : sh.kind === 'simit' ? 3.0 : 4.5, c = sh.kind === 'simit' ? 2.1 : 0.4;
      m.frame(f.x, 0, f.z, f.nx, f.nz); m.rect(1.55, y, 2.15, y + 0.6, c, A.check, WHITE); }
    return m.p.length ? m.geometry() : null;
  }, [seenKey, A]);
  useFrame(({ clock }) => { glowMat.opacity = 0.55 + Math.sin(clock.elapsedTime * 4) * 0.3; });
  useEffect(() => () => { glow?.dispose(); }, [glow]);
  useEffect(() => () => { marks?.dispose(); }, [marks]);
  useEffect(() => () => glowMat.dispose(), [glowMat]);
  return <>{glow && <mesh geometry={glow} material={glowMat} />}{marks && <mesh geometry={marks} material={atlas} />}</>;
}

/* ======================= bileşen ======================= */
export default function SquareScene({ shadows = false, lite = false, near = null, seen = [], fog = [70, 560] }: SquareSceneProps) {
  const [fogNear, fogFar] = fog;
  const { scene } = useThree();
  const city = useMemo(() => buildCity(lite), [lite]);
  const mats = useMemo(() => {
    const cob = cobbleTextures(), plaster = plasterTexture(), tile = tileRoofTexture(), fill = fillerFacadeTexture();
    const atlas = new THREE.MeshStandardMaterial({ map: city.A.texture, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.55, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    return {
      wall: groundGrime(new THREE.MeshStandardMaterial({ map: plaster, vertexColors: true, roughness: 0.92 })),
      atlas,
      roof: new THREE.MeshStandardMaterial({ map: tile, vertexColors: true, roughness: 0.85 }),
      props: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.05 }),
      ground: new THREE.MeshStandardMaterial({ map: cob.map, normalMap: cob.normal, normalScale: new THREE.Vector2(0.8, 0.8), vertexColors: true, roughness: 0.9 }),
      filler: new THREE.MeshStandardMaterial({ map: fill, vertexColors: true, roughness: 0.9 }),
      wire: new THREE.LineBasicMaterial({ color: '#1e1e1e' }),
    };
  }, [city]);
  useEffect(() => () => { for (const g of Object.values(city.geo)) g.dispose(); city.wireGeo.dispose(); for (const m of Object.values(mats)) m.dispose(); }, [city, mats]);
  const sun = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    if (lite) return;
    const prevFog = scene.fog; scene.fog = new THREE.Fog('#d3dbe4', fogNear, fogFar);
    const l = sun.current; if (l) { const c = l.shadow.camera; c.left = -95; c.right = 95; c.top = 95; c.bottom = -95; c.near = 10; c.far = 400; c.updateProjectionMatrix(); l.target.position.set(0, 0, 0); l.target.updateMatrixWorld(); }
    return () => { scene.fog = prevFog ?? null; };
  }, [scene, lite, fogNear, fogFar]);
  const g = city.geo;
  return (
    <group>
      {!lite && <>
        <Sky sunPosition={MEYDAN_SUN.clone().multiplyScalar(1000).toArray()} turbidity={5} rayleigh={1.6} mieCoefficient={0.004} mieDirectionalG={0.8} distance={20000} />
        <hemisphereLight args={['#d6e4f5', '#9a8a76', 1.15]} />
        <directionalLight ref={sun} position={MEYDAN_SUN.clone().multiplyScalar(160).toArray()} intensity={2.7} color="#fff0d8"
          castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.04} />
      </>}
      <mesh geometry={g.ground} material={mats.ground} receiveShadow={shadows} />
      <mesh geometry={g.wall} material={mats.wall} castShadow={shadows && !lite} receiveShadow={shadows} />
      <mesh geometry={g.atlas} material={mats.atlas} receiveShadow={shadows} />
      <mesh geometry={g.roof} material={mats.roof} castShadow={shadows && !lite} receiveShadow={shadows} />
      <mesh geometry={g.filler} material={mats.filler} />
      {!lite && <mesh geometry={g.props} material={mats.props} castShadow={shadows} receiveShadow={shadows} />}
      {!lite && <lineSegments geometry={city.wireGeo} material={mats.wire} />}
      {!lite && <Crowd />}
      {!lite && <Highlights near={near} seen={seen} atlas={mats.atlas} A={city.A} />}
      {!lite && <TowerExterior shadows={shadows} />}
    </group>
  );
}
