/**
 * Yerlerde gezen ziyaretçiler (saf; test edilir): durakların çevresinde fotoğraf çekip gösterip yer değiştirenler ve
 * duraklar arasında yürüyüp ara ara durup bakanlar. Yerleri bir yürüme ağından (yerlerde Nav, öteki oyunlarda Yayilim) bulunur.
 */
import { AK, AKSAN, ALT, AYAK, HAREKET, SAC, TEN, TIPLER, UST, gezinti, mulberry, telefonlu, yolProgrami, type Hareket, type HareketAdi, type Kisi, type Yer } from '../../galata/insan/kisi';
import type { Klip } from '../../galata/insan/hareket';
import type { Nav } from './nav';

type P3 = [x: number, z: number, y: number];
export interface Ag { at(x: number, z: number, y: number, tol?: number): number | null; yakin(x: number, z: number, y: number, R?: number, tol?: number): P3 | null; yol(a: P3, b: P3): P3[] | null; /** varsa: arada duvar var mı */ acik?(a: P3, b: P3): boolean }
/** İlgi noktası: durulacak yer (at) ve bakılacak nokta (mark: x, y, z) */
export interface Nokta { at: [number, number]; y?: number; mark: [number, number, number] }
export interface Ziyaretci extends Kisi { y: number }

export function ziyaretciler(nav: Ag, D: Nokta[], bas: P3, [duran, yuruyen]: [number, number], tohum = 7, cesit = TIPLER.length): Ziyaretci[] {
  const r = mulberry(tohum), sec = <T,>(a: readonly T[]) => a[(r() * a.length) | 0], out: Ziyaretci[] = [], tipler = TIPLER.map((_, i) => i).sort(() => r() - 0.5).slice(0, cesit); let say = 0;
  const kisi = (k: Partial<Ziyaretci> & { klip: Klip; y: number }): Ziyaretci => { const tip = tipler[say++ % tipler.length], T = TIPLER[tip]; return { tip, olcek: T.cocuk ? 0.9 + r() * 0.15 : 0.965 + r() * 0.07, hiz: 0, faz: r(), x: 0, z: 0, yaw: 0, telefon: false, canta: !T.cocuk && r() < 0.3, renk: [sec(TEN), T.yasli ? sec(AK) : sec(SAC), UST[(say * 5) % UST.length], sec(ALT), sec(AYAK), sec(AKSAN)], ...k }; };
  const yerler = D.map((d) => nav.yakin(d.at[0], d.at[1], d.y ?? bas[2], 2.5, d.y === undefined ? 60 : 2)).map((p, i) => ({ p, d: D[i] })).filter((q): q is { p: P3; d: Nokta } => !!q.p);
  if (!yerler.length) return out;
  const adim = (tip: number): Klip => (TIPLER[tip].yasli ? 'yuruYasli' : 'yuruRahat');
  /** Çevresinde yer olan zemin */
  const zemin = (x: number, z: number, y: number) => { const h = nav.at(x, z, y, 0.8); return h !== null && [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].every(([u, v]) => nav.at(x + u, z + v, h) !== null) ? h : null; };
  /** a'dan b'ye düz çizgide engelsiz yürünür mü */
  const duz = (a: P3, b: P3) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25); let y = a[2]; for (let i = 1; i <= n; i++) { const h = nav.at(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, y, 0.5); if (h === null) return false; y = h; } return Math.abs(y - b[2]) < 0.3 && (nav.acik?.(a, b) ?? true); };
  const dolu: P3[] = [];
  for (let i = 0, n = 0; i < 400 && n < duran; i++) {
    const { p, d } = yerler[(n * 3 + ((i / 8) | 0)) % yerler.length], Y: P3[] = [];
    for (let q = 0; q < 24 && Y.length < 3; q++) {
      const a = r() * 6.28, R = 1.9 + r() * 3, x = p[0] + Math.cos(a) * R, z = p[1] + Math.sin(a) * R, y = zemin(x, z, p[2]); if (y === null || Math.hypot(x - bas[0], z - bas[1]) < 3) continue;
      const u: P3 = [x, z, y]; if (dolu.some((o) => Math.abs(o[2] - y) < 2 && Math.hypot(o[0] - x, o[1] - z) < 1)) continue;
      if (Y.length && (Y.some((o) => Math.hypot(o[0] - x, o[1] - z) < 1) || !duz(Y[Y.length - 1], u) || !duz(u, Y[0]))) continue; Y.push(u);
    }
    if (!Y.length) continue;
    n++; dolu.push(...Y); const bak = (u: P3) => Math.atan2(d.mark[0] - u[0], d.mark[2] - u[1]) + (r() - 0.5) * 0.4, k = kisi({ klip: 'dur', x: Y[0][0], z: Y[0][1], y: Y[0][2] }), T = TIPLER[k.tip];
    const ad = (q: number): HareketAdi => (!T.cocuk && (n + q) % 5 < 2 ? 'foto' : T.yasli ? (q % 2 ? 'elArkada' : 'bak') : !T.cocuk && r() < 0.12 ? 'mesaj' : (['goster', 'bak', 'elArkada'] as const)[(r() * (T.cocuk ? 2 : 3)) | 0]), adlar = Y.map((_, q) => ad(q));
    k.prog = gezinti(Y.map((u, q): Yer => ({ x: u[0], z: u[1], y: u[2], yaw: bak(u), yap: HAREKET[adlar[q]](r) })), T.yasli ? 0.55 : 0.8, adim(k.tip)); k.yaw = k.prog.isler[0].yaw0; k.telefon = adlar.some(telefonlu); out.push(k);
  }
  for (let i = 0, n = 0; i < 12 && n < yuruyen; i++) {
    const a = yerler[i % yerler.length].p, b = i % 3 ? yerler[(i * 2 + 1) % yerler.length].p : bas; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 9) continue; const Y = nav.yol(a, b); if (!Y || Y.length < 8) continue;
    // köşeleri yumuşat: her noktayı komşularının ortalamasına çek (haritanın dışına çıkmıyorsa)
    for (let t = 0; t < 6; t++) for (let k = 1; k < Y.length - 1; k++) { const u = (Y[k - 1][0] + Y[k][0] + Y[k + 1][0]) / 3, v = (Y[k - 1][1] + Y[k][1] + Y[k + 1][1]) / 3, h = nav.at(u, v, Y[k][2]); if (h !== null) Y[k] = [u, v, h]; }
    const pts = Y.map((q): [number, number] => [q[0], q[1]]), cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    n++; const e = kisi({ klip: 'yuruRahat', y: a[2] }), T = TIPLER[e.tip], L = cum[cum.length - 1]; e.klip = adim(e.tip); e.yol = { pts, cum, L, ys: Y.map((q) => q[2]) }; e.hiz = T.yasli ? 0.6 : 0.85 + r() * 0.2; e.faz = r() * L * 2; out.push(e);
    // yolun yakınından geçtiği durakların önünde durup bakar (biri gidişte, biri dönüşte)
    const M: { s: number; don: number; yap: Hareket[] }[] = [];
    for (const { p, d } of yerler) {
      let k = -1, m = 3.5; pts.forEach((q, j) => { const f = Math.hypot(q[0] - p[0], q[1] - p[1]); if (f < m && Math.abs(Y[j][2] - p[2]) < 1.5 && cum[j] > 1.5 && cum[j] < L - 1.5) { m = f; k = j; } }); if (k < 1 || M.length > 2) continue;
      const geri = M.length % 2 === 1, s = geri ? 2 * L - cum[k] : cum[k]; if (M.some((q) => Math.abs(q.s - s) < 3)) continue;
      const yon = Math.atan2(pts[k + 1][0] - pts[k - 1][0], pts[k + 1][1] - pts[k - 1][1]) + (geri ? Math.PI : 0), don = Math.atan2(d.mark[0] - pts[k][0], d.mark[2] - pts[k][1]) - yon, ad: HareketAdi = !T.cocuk && M.length % 2 === 0 ? 'foto' : r() < 0.5 ? 'goster' : 'bak'; if (telefonlu(ad)) e.telefon = true;
      M.push({ s, don: Math.atan2(Math.sin(don), Math.cos(don)), yap: HAREKET[ad](r) });
    }
    if (!M.length) M.push({ s: L / 2, don: (r() - 0.5) * 2, yap: HAREKET.bak(r) });
    e.prog = yolProgrami(L, e.hiz, e.klip, M);
  }
  return out;
}
/** Yerlerde kişinin bastığı yükseklik: yürüme haritasının yumuşatılmış zemini, bulunamazsa çizelgedeki yükseklik */
export function ziyaretciY(nav: Nav, x: number, z: number, y: number) { return nav.zemin(x, z, y) ?? y; }
