/** Yerlerde gezen ziyaretçiler: duraklara bakanlar ve duraklar arasında yürüyenler. Yerleri yürüme haritasından bulunur. */
import { AK, AKSAN, ALT, AYAK, SAC, TEN, TIPLER, UST, mulberry, type Kisi } from '../../galata/insan/kisi';
import type { Klip } from '../../galata/insan/hareket';
import type { Nav } from './nav';
import type { Durak } from './tur';

export interface Ziyaretci extends Kisi { y: number; ys?: number[] }
export function ziyaretciler(nav: Nav, D: Durak[], bas: [number, number, number], [duran, yuruyen]: [number, number], tohum = 7): Ziyaretci[] {
  const r = mulberry(tohum), sec = <T,>(a: readonly T[]) => a[(r() * a.length) | 0], out: Ziyaretci[] = [], tipler = TIPLER.map((_, i) => i).sort(() => r() - 0.5); let say = 0;
  const kisi = (k: Partial<Ziyaretci> & { klip: Klip; y: number }): Ziyaretci => { const tip = tipler[say++ % tipler.length], T = TIPLER[tip]; return { tip, olcek: T.cocuk ? 0.9 + r() * 0.15 : 0.965 + r() * 0.07, hiz: 0, faz: r(), x: 0, z: 0, yaw: 0, telefon: k.klip === 'foto', canta: !T.cocuk && r() < 0.3, renk: [sec(TEN), T.yasli ? sec(AK) : sec(SAC), UST[(say * 5) % UST.length], sec(ALT), sec(AYAK), sec(AKSAN)], ...k }; };
  const yerler = D.map((d) => nav.yakin(d.at[0], d.at[1], d.y ?? bas[2], 2.5, d.y === undefined ? 60 : 2)).map((p, i) => ({ p, d: D[i] })).filter((q): q is { p: [number, number, number]; d: Durak } => !!q.p);
  if (!yerler.length) return out;
  for (let i = 0, n = 0; i < 400 && n < duran; i++) {
    const { p, d } = yerler[(n * 3 + ((i / 8) | 0)) % yerler.length], a = r() * 6.28, R = 1.9 + r() * 3, x = p[0] + Math.cos(a) * R, z = p[1] + Math.sin(a) * R, y = nav.at(x, z, p[2], 0.8);
    if (y === null || Math.hypot(x - bas[0], z - bas[1]) < 3 || [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].some(([u, v]) => nav.at(x + u, z + v, y) === null) || out.some((o) => Math.hypot(o.x - x, o.z - z) < 1)) continue;
    n++; out.push(kisi({ klip: sec(['dur', 'arkada', 'foto', 'dur', 'bak'] as const), x, z, y, yaw: Math.atan2(d.mark[0] - x, d.mark[2] - z) + (r() - 0.5) * 0.4 }));
  }
  for (let i = 0, n = 0; i < 12 && n < yuruyen; i++) {
    const a = yerler[i % yerler.length].p, b = i % 3 ? yerler[(i * 2 + 1) % yerler.length].p : bas; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 9) continue; const Y = nav.yol(a, b); if (!Y || Y.length < 8) continue;
    // köşeleri yumuşat: her noktayı komşularının ortalamasına çek (haritanın dışına çıkmıyorsa)
    for (let t = 0; t < 6; t++) for (let k = 1; k < Y.length - 1; k++) { const u = (Y[k - 1][0] + Y[k][0] + Y[k + 1][0]) / 3, v = (Y[k - 1][1] + Y[k][1] + Y[k + 1][1]) / 3, h = nav.at(u, v, Y[k][2]); if (h !== null) Y[k] = [u, v, h]; }
    const pts = Y.map((q): [number, number] => [q[0], q[1]]), cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    n++; const e = kisi({ klip: 'yuruRahat', y: a[2] }); e.klip = TIPLER[e.tip].yasli ? 'yuruYasli' : 'yuruRahat'; e.yol = { pts, cum, L: cum[cum.length - 1] }; e.ys = Y.map((q) => q[2]); e.hiz = TIPLER[e.tip].yasli ? 0.6 : 0.85 + r() * 0.2; e.faz = r() * e.yol.L * 2; out.push(e);
  }
  return out;
}
/** Kişinin bastığı yükseklik: duranda sabit, yürüyende en yakın yol noktasının katındaki zemin */
export function ziyaretciY(nav: Nav, k: Ziyaretci, x: number, z: number) {
  if (!k.yol || !k.ys) return k.y; const h = nav.zemin(x, z, k.y); if (h !== null && Math.abs(h - k.y) < 0.7) return (k.y = h);
  let e = Infinity, o = 0; k.yol.pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < e) { e = d; o = i; } }); return (k.y = nav.zemin(x, z, k.ys[o]) ?? k.ys[o]);
}
