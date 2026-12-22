/**
 * Diyarbakır surları — 1:1 sur gövdesi, burçlar, kapılar, merdivenler; Yedi Kardeş (içi dahil), Ulu Beden, Keçi Burcu ve Dağ Kapı.
 * Plan, uzunluk ve arazi gerçek (OSM + SRTM); duvar yükseklikleri kaynaklardaki 8–12 m aralığından, burç ölçüleri docs/DIYARBAKIR-SUR.md'de.
 */
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { BIGS, DAG, DAG_GATE, DAG_Y, FACADES, FLIGHTS, HALL, KECI, KECI_POLY, MARDIN_S, NUR, NUR_G, NUR_TOP, NUR_YAZI, OPENINGS, SLOT, TARGETS, TOWERS, WALLS, YK, bigPoly, inPoly, local, nurAt, nurK, onBig, outward, section, terrain, toWorld, towerPoly, wallOf, type Big, type Facade, type Tower, type V2 } from './site';
import { Buf, Chunks, archDrop, archFrame, face, noise, type Frame, type Hole, type P3 } from '../shared/archgeo';
import { URL_D, type Mats } from './mats';

const S = 5, S2 = 4.4;   // doku karoları: kaba 5 m, kesme 4,4 m
const { hypot, abs, max, min, ceil, floor, PI, cos, sin } = Math;
export const Parts = ({ geos, mat, cast = true }: { geos: THREE.BufferGeometry[]; mat: THREE.Material; cast?: boolean }) => <>{geos.map((g, i) => <mesh key={i} geometry={g} material={mat} castShadow={cast} receiveShadow />)}</>;

const n3 = (v: V2): P3 => [v[0], 0, v[1]];
/** Yıkıntı payı: 0 sağlam korkuluk, 1 yıkık tepe */
const ruin = (s: number) => { const v = noise(s / 23 + 3.3) * 0.65 + noise(s / 7) * 0.35; return min(1, max(0, (v - 0.36) * 3)); };

/* ===================== sur gövdesi ===================== */
function buildWalls() {
  const wall = new Chunks(), cut = new Chunks(), dark = new Buf(), polys = TOWERS.map((t) => ({ t, p: towerPoly(t) }));
  const inTower = (x: number, z: number) => polys.some(({ t, p }) => hypot(t.x - x, t.z - z) < t.hw + t.d + 4 && inPoly(p, x, z)) || BIGS.some((b) => hypot(b.x - x, b.z - z) < b.r && local(b, x, z)[1] > -b.a), landing = (x: number, z: number) => FLIGHTS.some((f) => f.land && inPoly(f.land, x, z));
  for (const w of WALLS) { const op = OPENINGS.filter((o) => o.wall === w.id), br = new Set<number>(w.st.map((q) => q.s)); for (const o of op) { br.add(o.s - o.w / 2); br.add(o.s + o.w / 2); }
    const bs = [...br].sort((a, b) => a - b).filter((v, i, A) => i === 0 || v - A[i - 1] > 1e-3);
    for (let i = 1; i < bs.length; i++) { const sa = bs[i - 1], sb = bs[i], a = section(w, sa), b = section(w, sb), o = op.find((q) => (sa + sb) / 2 > q.s - q.w / 2 && (sa + sb) / 2 < q.s + q.w / 2), g = wall.at(a.ox, a.oz), n = outward(w, (sa + sb) / 2), lo = min(terrain(a.ox, a.oz), terrain(b.ox, b.oz), terrain(a.ix, a.iz), terrain(b.ix, b.iz)) - 1.6;
      if (BIGS.some((q) => { const [ls, lf] = local(q, (a.ox + b.ox + a.ix + b.ix) / 4, (a.oz + b.oz + a.iz + b.iz) / 4); return lf > -q.a + 0.6 && hypot(ls, lf) < q.r - 1.8; })) continue;   // büyük burcun içinden sur gövdesi geçmez
      const th = hypot(a.ox - a.ix, a.oz - a.iz); g.quad([a.ox, a.y, a.oz], [b.ox, b.y, b.oz], [b.ix, b.y, b.iz], [a.ix, a.y, a.iz], [0, 1, 0], [sa / S, 0, sb / S, 0, sb / S, th / S, sa / S, th / S]);
      if (o) continue;
      g.quad([a.ox, lo, a.oz], [b.ox, lo, b.oz], [b.ox, b.y, b.oz], [a.ox, a.y, a.oz], n3(n), [sa / S, lo / S, sb / S, lo / S, sb / S, b.y / S, sa / S, a.y / S]);
      g.quad([a.ix, lo, a.iz], [b.ix, lo, b.iz], [b.ix, b.y, b.iz], [a.ix, a.y, a.iz], [-n[0], 0, -n[1]], [sa / S, lo / S, sb / S, lo / S, sb / S, b.y / S, sa / S, a.y / S]); }
    for (const e of [0, w.len]) { const q = section(w, e), k = section(w, e ? w.len - 1 : 1), lo = min(terrain(q.ox, q.oz), terrain(q.ix, q.iz)) - 1.6, th = hypot(q.ox - q.ix, q.oz - q.iz); wall.at(q.ox, q.oz).quad([q.ox, lo, q.oz], [q.ix, lo, q.iz], [q.ix, q.y, q.iz], [q.ox, q.y, q.oz], [q.ox - k.ox, 0, q.oz - k.oz], [0, lo / S, th / S, lo / S, th / S, q.y / S, 0, q.y / S]); }
    // kapılar: kemerli yüzler, geçit yanları ve kemer içi
    for (const o of op) { const a = section(w, o.s - o.w / 2), b = section(w, o.s + o.w / 2), g = cut.at(a.ox, a.oz), n = outward(w, o.s), lo = min(terrain(a.ox, a.oz), terrain(b.ix, b.iz)) - 0.5, gy = (terrain(a.ox, a.oz) + terrain(b.ox, b.oz)) / 2, dp = (hypot(a.ox - a.ix, a.oz - a.iz) + hypot(b.ox - b.ix, b.oz - b.iz)) / 2;
      const fr = (p: V2, q: V2, nn: V2): Frame => { const L = hypot(q[0] - p[0], q[1] - p[1]); return { o: p, u: [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n: nn }; }, y = (a.y + b.y) / 2, hole: Hole = { c: o.w / 2, w: o.w, h: o.h + gy - lo, kind: o.arch }, F = fr([a.ox, a.oz], [b.ox, b.oz], n), B = fr([a.ix, a.iz], [b.ix, b.iz], [-n[0], -n[1]]);
      face(g, F, 0, hypot(b.ox - a.ox, b.oz - a.oz), lo, y, [{ ...hole, w: hypot(b.ox - a.ox, b.oz - a.oz), c: hypot(b.ox - a.ox, b.oz - a.oz) / 2 }], dp, undefined, S2); face(g, B, 0, hypot(b.ix - a.ix, b.iz - a.iz), lo, y, [{ ...hole, w: hypot(b.ix - a.ix, b.iz - a.iz), c: hypot(b.ix - a.ix, b.iz - a.iz) / 2 }], 0, undefined, S2);
      if (o.frame) { archFrame(g, F, hole, lo, 0.55, 0.12, S2); archFrame(g, B, hole, lo, 0.55, 0.12, S2); if (o.name === 'Mardin Kapı') archFrame(g, F, { ...hole, w: o.w + 1.5, h: hole.h + 0.95 }, lo, 0.4, 0.28, S2); } }
    // dış korkuluk: dendanlar, yer yer yıkık; iç kenarda alçak set
    const step = 1.25; for (let s = step / 2, k = 0; s < w.len; s += step, k++) { const q = section(w, s), n = outward(w, s), ux = -n[1], uz = n[0], g = wall.at(q.ox, q.oz), r = ruin(s + w.id.length * 97);
      if (!inTower(q.ox + n[0] * 0.25, q.oz + n[1] * 0.25)) { const h = (k % 2 ? 1.75 : 1.0) * (1 - r) + r * (0.25 + noise(s * 0.9) * 1.7); g.box(q.ox - n[0] * 0.27, q.oz - n[1] * 0.27, q.y - 0.05, h, step / 2 + 0.01, 0.27, ux, uz, S); }
      if (!landing(q.ix + n[0] * 0.3, q.iz + n[1] * 0.3) && !BIGS.some((b) => hypot(b.x - q.ix, b.z - q.iz) < b.r + 1)) g.box(q.ix + n[0] * 0.14, q.iz + n[1] * 0.14, q.y - 0.05, 0.36 + noise(s * 1.7) * 0.16, step / 2 + 0.01, 0.14, ux, uz, S); }
  }
  void dark; return { wall, cut };
}

/* ===================== burçlar ===================== */
/** Mazgal: çerçeveli dikey yarık. a: yüzdeki nokta, n: normal */
function slit(cut: Buf, dark: Buf, p: P3, n: V2, w = 0.16, h = 1.5, framed = true) { const u: V2 = [-n[1], n[0]], q = (s: number, y: number, d: number): P3 => [p[0] + u[0] * s + n[0] * d, p[1] + y, p[2] + u[1] * s + n[1] * d]; dark.quad(q(-w / 2, 0, 0.03), q(w / 2, 0, 0.03), q(w / 2, h, 0.03), q(-w / 2, h, 0.03), n3(n), [0, 0, 1, 0, 1, 1, 0, 1]);
  if (!framed) return; for (const [t, d] of [[0.2, 0.1], [0.42, 0.05]]) { for (const k of [-1, 1]) cut.box(p[0] + u[0] * k * (w / 2 + t - 0.07) + n[0] * d / 2, p[2] + u[1] * k * (w / 2 + t - 0.07) + n[1] * d / 2, p[1] - 0.1, h + t + 0.1, 0.07, d / 2 + 0.03, u[0], u[1], S2); cut.box(p[0] + n[0] * d / 2, p[2] + n[1] * d / 2, p[1] + h + t - 0.14, 0.14, w / 2 + t, d / 2 + 0.03, u[0], u[1], S2, true); } }
function buildTower(t: Tower, g: Buf, cut: Buf, dark: Buf, sc: number) {
  const p = towerPoly(t), c: V2 = [t.x + t.nx * (t.d - min(t.hw, t.d)), t.z + t.nz * (t.d - min(t.hw, t.d))], lo = min(...p.map(([x, z]) => terrain(x, z))) - 2, E: [V2, V2][] = t.round ? p.slice(0, -1).map((a, i) => [a, p[i + 1]]) : [[p[0], p[3]], [p[3], p[2]], [p[2], p[1]]], par = 1.15; let L0 = 0;
  if (t === NUR) return buildNur(cut, dark);
  g.flat(p, t.y, sc);
  for (const [a, b] of E) { const L = hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; let n: V2 = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (n[0] * (m[0] - t.x - t.nx * t.d * 0.4) + n[1] * (m[1] - t.z - t.nz * t.d * 0.4) < 0) n = [-n[0], -n[1]];
    const nr = (q: V2): P3 => { if (!t.round) return n3(n); const f = (q[0] - c[0]) * t.nx + (q[1] - c[1]) * t.nz; if (f < 0.01) return n3(n); const dx = q[0] - c[0], dz = q[1] - c[1], l = hypot(dx, dz); return [dx / l, 0, dz / l]; }, N = [nr(a), nr(b), nr(b), nr(a)], top = t.y + par, uv = (y0: number, y1: number) => [L0 / sc, y0 / sc, (L0 + L) / sc, y0 / sc, (L0 + L) / sc, y1 / sc, L0 / sc, y1 / sc];
    g.quad([a[0], lo, a[1]], [b[0], lo, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], n3(n), uv(lo, top), N);
    const k = 0.62, I = (q: V2, w: P3): V2 => [q[0] - w[0] * k, q[1] - w[2] * k], ia = I(a, N[0]), ib = I(b, N[1]);
    g.quad([ia[0], t.y, ia[1]], [ib[0], t.y, ib[1]], [ib[0], top, ib[1]], [ia[0], top, ia[1]], [-n[0], 0, -n[1]], uv(t.y, top)); g.quad([a[0], top, a[1]], [b[0], top, b[1]], [ib[0], top, ib[1]], [ia[0], top, ia[1]], [0, 1, 0], [0, 0, L / sc, 0, L / sc, k / sc, 0, k / sc]);
    // pabuç
    const gy = max(terrain(a[0], a[1]), terrain(b[0], b[1])) + 1.3, e = 0.28, A: V2 = [a[0] + N[0][0] * e, a[1] + N[0][2] * e], B: V2 = [b[0] + N[1][0] * e, b[1] + N[1][2] * e]; cut.quad([A[0], lo, A[1]], [B[0], lo, B[1]], [B[0], gy, B[1]], [A[0], gy, A[1]], n3(n), uv(lo, gy), N); cut.quad([A[0], gy, A[1]], [B[0], gy, B[1]], [b[0], gy + 0.18, b[1]], [a[0], gy + 0.18, a[1]], [n[0], 1, n[1]], uv(0, 0.4));
    const cnt = max(1, Math.round(L / 1.9)); for (let i = 0; i < cnt; i++) { const s = (i + 0.5) / cnt, x = a[0] + (b[0] - a[0]) * s - n[0] * k / 2, z = a[1] + (b[1] - a[1]) * s - n[1] * k / 2, r = ruin(x * 1.3 + z); if (r > 0.75) continue; g.box(x, z, top - 0.03, 0.95 * (1 - r * 0.7), min(0.58, L / cnt / 2 - 0.02), k / 2, -n[1], n[0], sc); }
    if (L > 3 && !t.round) { const ns = L > 9 ? 3 : 1; for (let i = 0; i < ns; i++) { const s = (i + 1) / (ns + 1); slit(cut, dark, [a[0] + (b[0] - a[0]) * s, (lo + t.y) / 2 + 2.2, a[1] + (b[1] - a[1]) * s], n); } }
    L0 += L; }
  if (t.round) for (const a of t.hw > 6 ? [-1.1, -0.45, 0.45, 1.1] : [-0.6, 0.6]) { const r = min(t.hw, t.d), n: V2 = [t.nx * cos(a) - t.nz * sin(a), t.nz * cos(a) + t.nx * sin(a)]; slit(cut, dark, [c[0] + n[0] * r * 1.0, (lo + t.y) / 2 + 2.4, c[1] + n[1] * r * 1.0], n); }
}

/** Nur (Melikşah) Burcu: köşeli, daralan gövde; iki basamaklı kaide, dipte dilimli küçük niş, yukarıda tek mazgal */
function buildNur(g: Buf, dark: Buf) {
  const lo = NUR_G - 3, H = NUR_TOP, K = (k: number, y: number, o = 0): P3 => { const q = nurAt(k * (nurK(y) + o), y, o); return q; }, B = (k: number, y: number, o = 0): P3 => [NUR.x - NUR.nx * 0.35 + NUR.nz * k * (NUR.hw + o - 0.012 * (y - NUR_G)), y, NUR.z - NUR.nz * 0.35 - NUR.nx * k * (NUR.hw + o - 0.012 * (y - NUR_G))], n: V2 = [NUR.nx, NUR.nz], L = 8.7;
  const yan = (k: number): V2 => { const a = K(k, NUR_G), b = B(k, NUR_G), l = hypot(a[0] - b[0], a[2] - b[2]), v: V2 = [(a[2] - b[2]) / l, -(a[0] - b[0]) / l]; return v[0] * NUR.nz * k - v[1] * NUR.nx * k > 0 ? v : [-v[0], -v[1]]; };
  const belt = (y0: number, y1: number, o0: number, o1: number) => { g.quad(K(-1, y0, o0), K(1, y0, o0), K(1, y1, o1), K(-1, y1, o1), [n[0], o0 > o1 ? 0.5 : 0.02, n[1]], [-nurK(y0) / S2, y0 / S2, nurK(y0) / S2, y0 / S2, nurK(y1) / S2, y1 / S2, -nurK(y1) / S2, y1 / S2]); for (const k of [-1, 1]) { const w = yan(k); g.quad(B(k, y0, o0), K(k, y0, o0), K(k, y1, o1), B(k, y1, o1), [w[0], o0 > o1 ? 0.5 : 0.02, w[1]], [0, y0 / S2, L / S2, y0 / S2, L / S2, y1 / S2, 0, y1 / S2]); } };
  belt(lo, NUR_G + 0.45, 0.34, 0.34); belt(NUR_G + 0.45, NUR_G + 0.55, 0.34, 0.16); belt(NUR_G + 0.55, NUR_G + 1.05, 0.16, 0.16); belt(NUR_G + 1.05, NUR_G + 1.12, 0.16, 0); belt(NUR_G + 1.12, H, 0, 0);
  g.quad(B(-1, NUR.y - 1), B(1, NUR.y - 1), B(1, H), B(-1, H), n3([-n[0], -n[1]]), [0, 0, 10 / S2, 0, 10 / S2, 8 / S2, 0, 8 / S2]); g.flat([B(-1, H), B(1, H), K(1, H), K(-1, H)].map((q): V2 => [q[0], q[2]]), H, S2);
  slit(g, dark, nurAt(0, NUR_YAZI + 5.4), n, 0.14, 1.2, false); slit(g, dark, nurAt(0, NUR_G + 1.2), n, 0.42, 0.85); }

/* ===================== Yedi Kardeş ve Ulu Beden ===================== */
function buildBig(b: Big, cut: Buf, dark: Buf) {
  const W = (s: number, f: number, y: number): P3 => { const [x, z] = toWorld(b, s, f); return [x, y, z]; }, lo = min(b.front, b.back) - 2.5, ang = (a: number) => cos(a) * b.r, a1 = PI - Math.asin(b.a / b.r) , N = 112, top = b.top + 1.25;   // a: dışa normalden açı; ±(π−asin(a/r)) aralığı gövde
  const am = PI - Math.acos(b.a / b.r); void a1;
  const front = (a: number) => ang(a) > b.fp;
  for (let i = 0; i < N; i++) { const p = -am + (2 * am * i) / N, q = -am + (2 * am * (i + 1)) / N, m = (p + q) / 2, hi = front(m) ? top : b.walk + 1.05, n = (a: number): P3 => { const v = onBig(b, a, 0, 1), o = onBig(b, a, 0, 0); return [v[0] - o[0], 0.025, v[2] - o[2]]; }, u = (a: number) => (a * b.r) / S2, gy = max(terrain(...([onBig(b, m, 0)[0], onBig(b, m, 0)[2]] as V2)) + 1.6, b.front + 0.8);
    cut.quad(onBig(b, p, lo), onBig(b, q, lo), onBig(b, q, hi), onBig(b, p, hi), n(m), [u(p), lo / S2, u(q), lo / S2, u(q), hi / S2, u(p), hi / S2], [n(p), n(q), n(q), n(p)]);
    cut.quad(onBig(b, p, lo, 0.32), onBig(b, q, lo, 0.32), onBig(b, q, gy, 0.32), onBig(b, p, gy, 0.32), n(m), [u(p), lo / S2, u(q), lo / S2, u(q), gy / S2, u(p), gy / S2], [n(p), n(q), n(q), n(p)]); cut.quad(onBig(b, p, gy, 0.32), onBig(b, q, gy, 0.32), onBig(b, q, gy + 0.22), onBig(b, p, gy + 0.22), [n(m)[0], 1, n(m)[2]], [u(p), 0, u(q), 0, u(q), 0.08, u(p), 0.08]);
    // korkuluk ve tepe: önde yüksek, yıkık parçalar (fotoğraftaki dişli siluet)
    const th = front(m) ? 1.0 : 0.6, base = front(m) ? b.top : b.walk, ip = onBig(b, p, base, -th), iq = onBig(b, q, base, -th); cut.quad(ip, iq, [iq[0], hi, iq[2]], [ip[0], hi, ip[2]], [-n(m)[0], 0, -n(m)[2]], [u(p), 0, u(q), 0, u(q), (hi - base) / S2, u(p), (hi - base) / S2]); cut.quad(onBig(b, p, hi), onBig(b, q, hi), [iq[0], hi, iq[2]], [ip[0], hi, ip[2]], [0, 1, 0], [u(p), 0, u(q), 0, u(q), th / S2, u(p), th / S2]);
    if (front(m)) { const k = 0.5 + noise(i * 0.21 + abs(b.x)) ** 1.5 * 2.7 + noise(i * 0.8 + abs(b.x)) * 0.7, h = floor(k / 0.42) * 0.42; if (h > 0.3) { const c = onBig(b, m, hi, -0.4); cut.box(c[0], c[2], hi - 0.02, h, (b.r * (q - p)) / 2 + 0.01, 0.4, ...([b.nz * cos(m) - b.nx * sin(m), -b.nx * cos(m) - b.nz * sin(m)] as V2), S2); } } }
  // arka düzlem (kente bakan yüz)
  const h0 = Math.sqrt(b.r * b.r - b.a * b.a), F: Frame = { o: toWorld(b, 0, -b.a), u: [-b.nz, b.nx], n: [-b.nx, -b.nz] }, door: Hole[] = b.id === 'yedikardes' ? [{ c: 0, w: HALL.door, y0: HALL.y - 0.02, h: 2.7, kind: 'yuvarlak' }] : [];
  face(cut, F, -h0, h0, lo, b.walk + 0.5, door, 0, undefined, S2); if (door.length) archFrame(cut, F, door[0], lo, 0.35, 0.12, S2);
  // geçit döşemesi, yüksek gövdenin arka yüzü, yarık merdiven, teras
  const arc = bigPoly(b, b.r - 0.5, b.fp).slice(0), rear = bigPoly(b, b.r - 0.3, -b.a + 0.02).filter((p) => local(b, ...p)[1] < b.fp + 0.01), h1 = Math.sqrt(b.r * b.r - b.fp * b.fp), hw = SLOT.w / 2 + 0.02;
  rear.sort((p, q) => { const a = local(b, ...p), c = local(b, ...q); return Math.atan2(a[1] - b.fp, a[0]) - Math.atan2(c[1] - b.fp, c[0]); }); cut.flat([toWorld(b, h1 - 0.3, b.fp + 0.1), toWorld(b, -h1 + 0.3, b.fp + 0.1), ...[...bigPoly(b, b.r - 0.3, -b.a + 0.02)].filter((p) => local(b, ...p)[1] < b.fp).sort((p, q) => local(b, ...p)[0] - local(b, ...q)[0])], b.walk + 0.03, S2);
  const R: Frame = { o: toWorld(b, 0, b.fp), u: [-b.nz, b.nx], n: [-b.nx, -b.nz] }; for (const [s0, s1] of [[-h1 + 0.2, b.slot - hw], [b.slot + hw, h1 - 0.2]]) { face(cut, R, s0, s1, b.walk - 0.2, b.top + 0.55, [], 0, undefined, S2); const m = (s0 + s1) / 2, c = toWorld(b, m, b.fp + 0.25); cut.box(c[0], c[1], b.top - 0.02, 0.57, (s1 - s0) / 2, 0.25, -b.nz, b.nx, S2); }
  cut.flat([...arc, toWorld(b, b.slot - hw, b.fp), toWorld(b, b.slot - hw, b.fp + SLOT.len), toWorld(b, b.slot + hw, b.fp + SLOT.len), toWorld(b, b.slot + hw, b.fp)], b.top, S2);
  for (const k of [-1, 1]) { const f0 = b.fp, f1 = b.fp + SLOT.len, s = b.slot + k * hw; cut.quad(W(s, f0, b.walk - 0.2), W(s, f1, b.walk - 0.2), W(s, f1, b.top), W(s, f0, b.top), [k * b.nz, 0, -k * b.nx], [0, b.walk / S2, SLOT.len / S2, b.walk / S2, SLOT.len / S2, b.top / S2, 0, b.top / S2]); }
  const st = ceil((b.top - b.walk) / 0.24); for (let i = 0; i < st; i++) { const f0 = b.fp + (SLOT.len * i) / st, f1 = b.fp + (SLOT.len * (i + 1)) / st, y0 = b.walk + ((b.top - b.walk) * i) / st, y1 = b.walk + ((b.top - b.walk) * (i + 1)) / st; cut.quad(W(b.slot - hw, f0, y0 - 0.02), W(b.slot + hw, f0, y0 - 0.02), W(b.slot + hw, f0, y1), W(b.slot - hw, f0, y1), [-b.nx, 0, -b.nz], [0, 0, 0.4, 0, 0.4, 0.05, 0, 0.05]); cut.quad(W(b.slot - hw, f0, y1), W(b.slot + hw, f0, y1), W(b.slot + hw, f1, y1), W(b.slot - hw, f1, y1), [0, 1, 0], [0, i * 0.07, 0.4, i * 0.07, 0.4, i * 0.07 + 0.07, 0, i * 0.07 + 0.07]); }
  // kuşağın üstünde çerçeveli mazgallar, tepede küçük konsollar
  const fc = FACADES[b.id], by = fc.y0 + fc.h - fc.band[0]; for (const a of [-1.7, -1.2, -0.75, 0.75, 1.2, 1.7]) if (front(a)) { const p = onBig(b, a, by + 1.1), q = onBig(b, a, by + 1.1, 1), n: V2 = [q[0] - p[0], q[2] - p[2]]; slit(cut, dark, p, n, 0.2, 2.0); for (let k = 0; k < 3; k++) { const c = onBig(b, a + 0.24, b.top - 0.3 + k * 0.28, 0.1 + k * 0.1); cut.box(c[0], c[2], b.top - 0.4 + k * 0.28, 0.28, 0.75, 0.12 + k * 0.1, -n[1], n[0], S2, true); } }
}
/** Yazı kuşağı: cephe fotoğrafının iki yanından başlayıp burcu dolanan şerit */
function bandGeo(f: Facade) { const g = new Buf(), y1 = f.y0 + f.h - f.band[0], y0 = f.y0 + f.h - f.band[1], phase = f.big.id === 'yedikardes' ? 0.569 : 0.441, n = 40, end = 1.35;
  for (const [a0, a1] of [[f.a1 - 0.028, end], [-end, f.a0 + 0.028]]) for (let i = 0; i < n; i++) { const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n, u = (a: number) => phase + ((a - (a0 < 0 ? f.a0 : f.a1)) * f.big.r) / f.bandW, N = (a: number): P3 => { const v = onBig(f.big, a, 0, 1), o = onBig(f.big, a, 0); return [v[0] - o[0], 0, v[2] - o[2]]; }, e = 0.035; g.quad(onBig(f.big, p, y0, e), onBig(f.big, q, y0, e), onBig(f.big, q, y1, e), onBig(f.big, p, y1, e), N(p), [u(p), 0, u(q), 0, u(q), 1, u(p), 1], [N(p), N(q), N(q), N(p)]); }
  return g.geo(); }
/** Gerçek kabartma: cephe fotoğrafından çıkarılan yükseklik haritasıyla dışa taşan ağ (4 cm aralık) */
function Cephe({ id, m, fine }: { id: Big['id'] | 'nur'; m: Mats; fine: boolean }) {
  const [geo, setGeo] = useState<THREE.BufferGeometry | null>(null);
  useEffect(() => { let on = true; const put = (u: number, v: number, h: number): P3 => { if (id === 'nur') { const y = NUR_YAZI + 4.75 - v * 5.1, k = nurK(y); return nurAt(max(-k, min(k, (u - 0.5) * 7.8)), y, h); } const f = FACADES[id]; return onBig(f.big, f.a0 + (f.a1 - f.a0) * u, f.y0 + f.h * (1 - v), h); }, im = new Image(); im.onload = () => { if (!on) return; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, im.width, im.height).data, st = fine ? 1 : 2, nx = floor((im.width - 1) / st), ny = floor((im.height - 1) / st), pos: number[] = [], uv: number[] = [], ix: number[] = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const px = min(im.width - 1, i * st), py = min(im.height - 1, j * st), h = (d[(py * im.width + px) * 4] / 255) * 0.48 - 0.12, u = i / nx, v = j / ny, p = put(u, v, 0.05 + max(-0.02, h) * (id === 'nur' ? 0.35 : 0.5)); pos.push(...p); uv.push(u, 1 - v); if (i < nx && j < ny) { const k = j * (nx + 1) + i; ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); setGeo(q); }; im.src = `${URL_D}${{ yedikardes: 'yk', ulubeden: 'ub', nur: 'nur' }[id]}-cephe-h.png`; return () => { on = false; }; }, [id, fine]);
  return geo && <mesh geometry={geo} material={m.cephe[id]} receiveShadow />;
}

/* ===================== Yedi Kardeş'in içi ===================== */
function Salon({ m }: { m: Mats }) {
  const o = useMemo(() => { const h = HALL, st = new Buf(true), br = new Buf(true), lt = new Buf(), y = h.y, sp = 4.4, F = (s: number, f: number, u: V2, n: V2): Frame => { const d = (a: V2): V2 => [-YK.nz * a[0] + YK.nx * a[1], YK.nx * a[0] + YK.nz * a[1]]; return { o: toWorld(YK, s, f), u: d(u), n: d(n) }; }, P = (s: number, f: number, yy: number): P3 => { const q = toWorld(YK, s, f); return [q[0], yy, q[1]]; };
    const span = h.f1 - h.f0, mid = (h.f0 + h.f1) / 2, V = (u: number) => y + h.h + archDrop('sivri', span, u) * ((h.h - sp) / -archDrop('sivri', span, 1)), nh = h.nicheW, f2 = h.f1 + h.nicheD;
    st.tint = [0.62, 0.6, 0.57]; face(st, F(0, h.f0, [1, 0], [0, 1]), -h.hw, h.hw, y, y + sp, [{ c: 0, w: h.door, h: 2.7, kind: 'yuvarlak' }], YK.a + h.f0, undefined, S2);
    st.tint = [0.72, 0.7, 0.66]; face(st, F(0, h.f1, [1, 0], [0, -1]), -h.hw, h.hw, y, y + sp, [...[-1, 0, 1].map((k): Hole => ({ c: k * 2.5, w: k ? 2.05 : 1.9, h: 3.6, kind: 'sivri' })), ...[-1, 1].map((k): Hole => ({ c: k * 5.4, w: 1.5, h: 2.6, kind: 'yuvarlak' }))], 0.9, undefined, S2);
    // uç duvarlar: tonoz alınlığı ve mazgal hücreleri
    for (const k of [-1, 1]) { st.tint = [0.6, 0.58, 0.55]; const fr = F(k * h.hw, mid, [0, 1], [-k, 0]); face(st, fr, -span / 2, span / 2, y, (s) => V((s / span) * 2), [{ c: 0, w: 1.8, h: 2.9, kind: 'yuvarlak' }], 2.6, undefined, S2); lt.quad(P(k * (h.hw + 2.55), mid - 0.12, y + 0.9), P(k * (h.hw + 2.55), mid + 0.12, y + 0.9), P(k * (h.hw + 2.55), mid + 0.12, y + 2.5), P(k * (h.hw + 2.55), mid - 0.12, y + 2.5), [-1, 0, 0], [0, 0, 1, 0, 1, 1, 0, 1]); st.tint = [0.3, 0.29, 0.27]; const w2 = F(k * (h.hw + 2.6), mid, [0, 1], [-k, 0]); face(st, w2, -0.9, 0.9, y, y + 3, [], 0, undefined, S2); }
    // tuğla tonoz
    const n = 22; for (let i = 0; i < n; i++) { const a = (i / n) * 2 - 1, b = ((i + 1) / n) * 2 - 1, sh = (u: number) => 0.34 + 0.5 * abs(u) ** 1.3, fa = mid + (a * span) / 2, fb = mid + (b * span) / 2; for (let k = 0; k < 7; k++) { const s0 = -h.hw + (k * 2 * h.hw) / 7, s1 = s0 + (2 * h.hw) / 7; br.tint = [sh(a), sh(a), sh(a)]; br.quad(P(s0, fa, V(a)), P(s1, fa, V(a)), P(s1, fb, V(b)), P(s0, fb, V(b)), [0, -1, 0], [s0 / 1.3, i * 0.42, s1 / 1.3, i * 0.42, s1 / 1.3, (i + 1) * 0.42, s0 / 1.3, (i + 1) * 0.42]); } }
    // niş: arka duvar, yanlar, tavan, iki sütun
    st.tint = [0.42, 0.41, 0.39]; face(st, F(0, f2, [1, 0], [0, -1]), -nh / 2, nh / 2, y, y + sp, [{ c: 0, w: 1.3, y0: y + 1.1, h: 1.9, kind: 'sivri' }], 0.6, undefined, S2); lt.quad(P(-0.13, f2 + 0.55, y + 1.3), P(0.13, f2 + 0.55, y + 1.3), P(0.13, f2 + 0.55, y + 2.6), P(-0.13, f2 + 0.55, y + 2.6), [1, 0, 0], [0, 0, 1, 0, 1, 1, 0, 1]); st.tint = [0.2, 0.2, 0.19]; face(st, F(0, f2 + 0.6, [1, 0], [0, -1]), -0.7, 0.7, y + 1, y + 3.2, [], 0, undefined, S2);
    for (const k of [-1, 1]) { st.tint = [0.45, 0.44, 0.42]; face(st, F((k * nh) / 2, h.f1 + 0.45, [0, 1], [-k, 0]), 0, h.nicheD - 0.45, y, y + sp, [], 0, undefined, S2); const c = toWorld(YK, k * h.col, h.f1 + 0.45); st.tint = [0.85, 0.82, 0.77]; st.lathe(c[0], c[1], [[0.36, y], [0.36, y + 0.12], [0.3, y + 0.2], [0.26, y + 0.28], [0.25, y + 2.0], [0.28, y + 2.05], [0.4, y + 2.45], [0.42, y + 2.55]], 18, S2);
      const c2 = toWorld(YK, k * 5.4, h.f1 + 0.88); st.tint = [0.22, 0.21, 0.2]; const fr: Frame = { ...F(k * 5.4, h.f1 + 0.88, [1, 0], [0, -1]) }; face(st, fr, -0.8, 0.8, y, y + 2.7, [], 0, undefined, S2); void c2; }
    st.tint = [0.3, 0.29, 0.28]; st.quad(P(-nh / 2, h.f1 + 0.4, y + 3.75), P(nh / 2, h.f1 + 0.4, y + 3.75), P(nh / 2, f2, y + 3.75), P(-nh / 2, f2, y + 3.75), [0, -1, 0], [0, 0, 1.6, 0, 1.6, 0.7, 0, 0.7]);
    st.tint = [0.66, 0.64, 0.6]; for (const [s0, s1, f0, f1] of [[-h.hw - 2.6, h.hw + 2.6, h.f0, h.f1 + 0.9], [-nh / 2, nh / 2, h.f1 + 0.9, f2], [-h.door / 2, h.door / 2, -YK.a - 0.4, h.f0]]) st.quad(P(s0, f0, y + 0.01), P(s1, f0, y + 0.01), P(s1, f1, y + 0.01), P(s0, f1, y + 0.01), [0, 1, 0], [s0 / S2, f0 / S2, s1 / S2, f0 / S2, s1 / S2, f1 / S2, s0 / S2, f1 / S2]);
    st.tint = [0.8, 0.77, 0.7]; for (const f of [h.f0, h.f1]) { const k = f === h.f0 ? 1 : -1; st.quad(P(-h.hw, f + k * 0.12, y + sp - 0.1), P(h.hw, f + k * 0.12, y + sp - 0.1), P(h.hw, f + k * 0.12, y + sp + 0.12), P(-h.hw, f + k * 0.12, y + sp + 0.12), n3([YK.nx * k, YK.nz * k]), [0, 0, 3, 0, 3, 0.05, 0, 0.05]); }
    return { st: st.geo(), br: br.geo(), lt: lt.geo(), ms: new THREE.MeshBasicMaterial({ map: m.t.kesme, vertexColors: true, color: '#dccbb0' }), mb: new THREE.MeshBasicMaterial({ map: m.brick, vertexColors: true, color: '#d9ccb8' }), ml: new THREE.MeshBasicMaterial({ color: '#fff3d8', side: THREE.DoubleSide }) }; }, [m]);
  return <group><mesh geometry={o.st} material={o.ms} /><mesh geometry={o.br} material={o.mb} /><mesh geometry={o.lt} material={o.ml} /></group>;
}

/* ===================== öteki parçalar ===================== */
function buildRest() {
  const wall = new Chunks(), cut = new Chunks(), dark = new Buf(), wood = new Buf(), glass = new Buf();
  // sur merdivenleri
  for (const f of FLIGHTS) { const n = ceil((f.y1 - f.y0) / 0.24), dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = hypot(dx, dz), ux = dx / L, uz = dz / L, g = wall.at(f.a[0], f.a[1]); for (let i = 0; i < n; i++) { const s = ((i + 0.5) / n) * L, x = f.a[0] + ux * s, z = f.a[1] + uz * s, t = min(terrain(x, z), f.y0) - 0.8, y = f.y0 + ((f.y1 - f.y0) * (i + 1)) / n; g.box(x, z, t, y - t, L / n / 2 + 0.005, f.w / 2, ux, uz, S); } if (f.land) { const c = f.land; const t = min(...c.map((p) => terrain(...p))) - 0.8; g.flat(c, f.y1 + 0.02, S); for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], l = hypot(b[0] - a[0], b[1] - a[1]); let nn: V2 = [-(b[1] - a[1]), b[0] - a[0]]; const mx = (c[0][0] + c[2][0]) / 2, mz = (c[0][1] + c[2][1]) / 2; if (nn[0] * (a[0] - mx) + nn[1] * (a[1] - mz) < 0) nn = [-nn[0], -nn[1]]; g.quad([a[0], t, a[1]], [b[0], t, b[1]], [b[0], f.y1, b[1]], [a[0], f.y1, a[1]], n3(nn), [0, t / S, l / S, t / S, l / S, f.y1 / S, 0, f.y1 / S]); } } }
  // Keçi Burcu: kaya üstünde kesme taş gövde, mazgallı teras
  { const g = cut.at(520, 600), p = KECI_POLY, cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length; g.flat(p, KECI.top, S2); let L0 = 0;
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = hypot(b[0] - a[0], b[1] - a[1]), top = KECI.top + 0.9; let n: V2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; if (n[0] * ((a[0] + b[0]) / 2 - cx) + n[1] * ((a[1] + b[1]) / 2 - cz) < 0) n = [-n[0], -n[1]]; const k = ceil(l / 6), stair = i === 1;
      for (let j = 0; j < k; j++) { const u: V2 = [a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k], v: V2 = [a[0] + ((b[0] - a[0]) * (j + 1)) / k, a[1] + ((b[1] - a[1]) * (j + 1)) / k], lo = min(terrain(...u), terrain(...v)) - 3, s0 = L0 + (l * j) / k, s1 = L0 + (l * (j + 1)) / k; g.quad([u[0], lo, u[1]], [v[0], lo, v[1]], [v[0], KECI.top, v[1]], [u[0], KECI.top, u[1]], n3(n), [s0 / S2, lo / S2, s1 / S2, lo / S2, s1 / S2, KECI.top / S2, s0 / S2, KECI.top / S2]);
        for (let f = 0; f < 3; f++) { const M = (t: number): P3 => { const x = u[0] + (v[0] - u[0]) * t, z = u[1] + (v[1] - u[1]) * t, r = 0.9 + noise((s0 + (s1 - s0) * t) * 0.8) * 1.9; return [x + n[0] * r, 0, z + n[1] * r]; }, A = M(f / 3), B = M((f + 1) / 3), kaya = (p: P3, q: number) => { const t = terrain(p[0], p[2]), w = noise(q * 1.3 + 5); return max(t + 0.5 + w * 1.9, min(t + 7, KECI.top - 9) + w * 1.6); }, hA = kaya(A, s0 + ((l / k) * f) / 3), hB = kaya(B, s0 + ((l / k) * (f + 1)) / 3), W = wall.at(520, 600), T = (t: number): P3 => [u[0] + (v[0] - u[0]) * t, 0, u[1] + (v[1] - u[1]) * t], a2 = T(f / 3), b2 = T((f + 1) / 3); W.quad([A[0], hA - 9, A[2]], [B[0], hB - 9, B[2]], [B[0], hB, B[2]], [A[0], hA, A[2]], n3(n), [0, 0, 0.35, 0.02, 0.36, 0.3, 0.01, 0.31]); W.quad([A[0], hA, A[2]], [B[0], hB, B[2]], [b2[0], hB + 1.1, b2[2]], [a2[0], hA + 1.1, a2[2]], [n[0], 1, n[1]], [0.4, 0, 0.7, 0.02, 0.71, 0.3, 0.41, 0.29]); } }
      const c = max(1, Math.round(l / 1.9)); for (let j = 0; j < c; j++) { const s = (j + 0.5) / c, x = a[0] + (b[0] - a[0]) * s - n[0] * 0.3, z = a[1] + (b[1] - a[1]) * s - n[1] * 0.3; if (stair && FLIGHTS.some((f) => f.land && hypot(x - (f.land[0][0] + f.land[2][0]) / 2, z - (f.land[0][1] + f.land[2][1]) / 2) < 4.4)) continue; g.box(x, z, KECI.top, 0.9, l / c / 2, 0.3, -n[1], n[0], S2); g.box(x, z, top - 0.02, 0.8, min(0.55, l / c / 3), 0.3, -n[1], n[0], S2); }
      if (l > 8) for (let j = 1; j < l / 7; j++) { const s = j / ceil(l / 7); slit(g, dark, [a[0] + (b[0] - a[0]) * s, KECI.top - 5, a[1] + (b[1] - a[1]) * s], n); } L0 += l; }); }
  // Dağ Kapı: iki yuvarlak burç ve aralarındaki kapı binası
  { const g = cut.at(522, -588), y = DAG_Y, H = 13.4; for (const d of DAG) { g.lathe(d.x, d.z, [[d.r + 0.3, y - 4], [d.r + 0.3, y + 1.5], [d.r, y + 1.7], [d.r - 0.25, y + H]], 44, S2); const n = Math.round(d.r * 2.1); g.lathe(d.x, d.z, [[d.r - 0.9, y + H], [d.r - 0.9, y + H - 1.2], [0, y + H - 1.2]].reverse() as [number, number][], 32, S2); for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; g.box(d.x + sin(a) * (d.r - 0.55), d.z + cos(a) * (d.r - 0.55), y + H - 0.02, 1.15, 0.72, 0.3, cos(a), -sin(a), S2); } for (const a of [2.2, 2.9, 3.7, 4.3]) slit(g, dark, [d.x + sin(a) * d.r, y + 6, d.z + cos(a) * d.r], [sin(a), cos(a)]); }
    const q = DAG_GATE, hole: Hole = { c: 0, w: q.w, h: q.h + 0.4, kind: 'yuvarlak' }; for (const k of [1, -1]) { const F: Frame = { o: toWorld(q, 0, k * q.hd), u: [-q.nz, q.nx], n: [q.nx * k, q.nz * k] }, wn: Hole[] = [-6.4, -4.2, 4.2, 6.4].map((c) => ({ c, w: 1.15, y0: y + 6.6, h: 2, kind: 'yuvarlak' as const })); face(g, F, -q.hw, q.hw, y - 0.4, y + q.H, [{ ...hole, kind: k > 0 ? 'yuvarlak' : 'düz' }, ...wn], k > 0 ? 0.5 : 0.5, glass, S2); archFrame(g, F, hole, y - 0.4, 0.5, 0.15, S2); for (const c of [-2.6, 2.6]) { const w = toWorld(q, c, k * (q.hd + 0.1)); g.box(w[0], w[1], y - 0.4, 6.1, 0.3, 0.22, -q.nz, q.nx, S2); } }
    for (const k of [-1, 1]) { const a = toWorld(q, k * q.w / 2, -q.hd), b = toWorld(q, k * q.w / 2, q.hd); g.quad([a[0], y - 0.5, a[1]], [b[0], y - 0.5, b[1]], [b[0], y + q.h + 0.1, b[1]], [a[0], y + q.h + 0.1, a[1]], [k * q.nz, 0, -k * q.nx], [0, 0, 1.8, 0, 1.8, 1, 0, 1]); } g.flat([toWorld(q, -q.w / 2, -q.hd), toWorld(q, q.w / 2, -q.hd), toWorld(q, q.w / 2, q.hd), toWorld(q, -q.w / 2, q.hd)], y + q.h - 0.05, S2, true); g.flat([toWorld(q, -q.hw, -q.hd), toWorld(q, q.hw, -q.hd), toWorld(q, q.hw, q.hd), toWorld(q, -q.hw, q.hd)], y + q.H, S2); for (let s = -q.hw + 1; s < q.hw; s += 1.9) for (const k of [-1, 1]) { const w = toWorld(q, s, k * (q.hd - 0.3)); g.box(w[0], w[1], y + q.H, 1, 0.55, 0.28, -q.nz, q.nx, S2); } }
  return { wall, cut, dark, wood, glass };
}
export function Fortress({ m, fine }: { m: Mats; fine: boolean }) {
  const o = useMemo(() => { const w = buildWalls(), r = buildRest(), dark = r.dark; for (const t of TOWERS) { const big = t.hw > 6; buildTower(t, (big ? w.cut : w.wall).at(t.x, t.z), w.cut.at(t.x, t.z), dark, big ? S2 : S); } const bigs = BIGS.map((b) => { const g = new Buf(); buildBig(b, g, dark); return g.geo(); });
    return { wall: [...w.wall.geos(), ...r.wall.geos()], cut: [...w.cut.geos(), ...r.cut.geos(), ...bigs], dark: dark.geo(), glass: r.glass.geo(), bands: BIGS.map((b) => ({ id: b.id, g: bandGeo(FACADES[b.id]) }))}; }, []);
  const T = (id: string) => TARGETS.find((t) => t.id === id)!, ry = (n: V2) => Math.atan2(n[0], n[1]), kit = T('mk-kitabe'), hay = T('mk-hayvan'), q = section(wallOf('bati'), MARDIN_S), qn = outward(wallOf('bati'), MARDIN_S), gy = terrain(q.ox, q.oz);
  return <group>
    <Parts geos={o.wall} mat={m.wall} /><Parts geos={o.cut} mat={m.cut} /><mesh geometry={o.dark} material={m.dark} /><mesh geometry={o.glass} material={m.glass} />
    {o.bands.map((b) => <mesh key={b.id} geometry={b.g} material={m.band[b.id]} receiveShadow />)}
    <Cephe id="yedikardes" m={m} fine={fine} /><Cephe id="ulubeden" m={m} fine={fine} /><Cephe id="nur" m={m} fine={fine} /><Salon m={m} />
    <mesh position={kit.at} rotation-y={ry(kit.n)} material={m.kitabe} receiveShadow><boxGeometry args={[4.4, 0.63, 0.12]} /></mesh>
    <mesh position={hay.at} rotation-y={ry(hay.n)} material={m.hayvan} receiveShadow><boxGeometry args={[3.2, 0.74, 0.12]} /></mesh>
    {/* Mardin Kapı'nın demir kaplı kanatları: geçidin içinde açık durur */}
    <group position={[(q.ox + q.ix) / 2, gy, (q.oz + q.iz) / 2]} rotation-y={ry(qn)}>{[-1, 1].map((k) => <mesh key={k} material={m.iron} position={[k * 2.16, 2.35, 0.6]} rotation-y={k * -1.5}><boxGeometry args={[2.1, 4.7, 0.14]} /></mesh>)}</group>
  </group>;
}

