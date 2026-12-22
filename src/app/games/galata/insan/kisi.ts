/** Kişi tanımı, giysi renkleri ve yürüyüş konumu (saf). Galata meydanı ve yer oyunları ortak kullanır. */
import type { Klip } from './hareket';

/** Sıra: public/galata-kulesi/insan/k<i> */
export const TIPLER = [
  { kadin: false }, { kadin: false }, { kadin: true }, { kadin: true, uzun: true }, { kadin: false }, { kadin: true, uzun: true }, { kadin: false, yasli: true }, { kadin: true, yasli: true, uzun: true }, { kadin: false }, { kadin: true, uzun: true }, { kadin: false, cocuk: true }, { kadin: true, cocuk: true },
] as { kadin: boolean; yasli?: boolean; cocuk?: boolean; /** uzun etek ya da tunik: oturunca kumaş bozulur, sandalyeye oturtulmaz */ uzun?: boolean }[];
export interface Yol { pts: [number, number][]; cum: number[]; L: number }
export interface Kisi {
  tip: number; olcek: number; klip: Klip; hiz: number; faz: number;
  /** yürüyen */ yol?: Yol; yan?: number; /** kulenin çevresinde dönen */ rho?: number;
  /** duran / oturan */ x: number; z: number; yaw: number;
  telefon: boolean; canta: boolean; /** ten, saç, üst, alt, ayakkabı, aksan (0xrrggbb) */ renk: number[];
}
export const TEN = [0xe8b796, 0xd9a17c, 0xc98f6b, 0xf0c8aa, 0xb87d5a, 0xdfae8a, 0x9a6545], SAC = [0x1d1512, 0x2e2018, 0x46301f, 0x6b4a2c, 0x120f0e, 0x8a6238], AK = [0x9b9893, 0xb9b6b0, 0x77736e];
export const UST = [0x2b3f63, 0x8c2f34, 0x3f6b52, 0xcdbf9f, 0x3d3f44, 0xb5463a, 0xe6e0d2, 0x6b87a6, 0xc77f52, 0x24262b, 0x7a5a92, 0xd8ae4a, 0x2f7480, 0xf1efe8, 0x94506a, 0x66724a, 0xa9bccb, 0x54433a];
export const ALT = [0x2a3a57, 0x3e5578, 0x23252a, 0x6e5c48, 0x74787d, 0x31405a, 0x9a8c74, 0x4b4d53], AYAK = [0x2a2320, 0x5a3b28, 0xe4e0d8, 0x1b1b1d, 0x7a4b30, 0x8f8b84], AKSAN = [0x8f2f3a, 0x24507a, 0xcdb58c, 0x3c6e55, 0x7a4a78, 0xc98a6a, 0x39424e, 0xe0d2c0, 0x2f7f88];

export const mulberry = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** t anındaki yer ve yön; yol = alınan mesafe (adım fazı için). Sokak ucunda yarım adımda döner. */
export function konum(k: Kisi, t: number, o: { x: number; z: number; yaw: number; yol: number }) {
  o.x = k.x; o.z = k.z; o.yaw = k.yaw; o.yol = 0;
  if (k.rho) { const a = k.faz + (t * k.hiz) / k.rho; o.x = Math.cos(a) * k.rho; o.z = Math.sin(a) * k.rho; o.yaw = Math.atan2(-Math.sin(a), Math.cos(a)) + (k.hiz < 0 ? Math.PI : 0); o.yol = t * Math.abs(k.hiz) + k.faz; }
  else if (k.yol) {
    const { pts, cum, L } = k.yol, s = t * k.hiz + k.faz, m = ((s % (2 * L)) + 2 * L) % (2 * L), geri = m > L, d = geri ? 2 * L - m : m;
    const at = (q: number): [number, number] => { q = Math.min(Math.max(q, 0), L); let i = 1; while (i < cum.length - 1 && cum[i] < q) i++; const f = (q - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; };
    const a = at(d - 0.9), b = at(d + 0.9), c = at(d), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]), T = 0.7, uca = Math.min(m, Math.abs(m - L), 2 * L - m); let don = geri ? Math.PI : 0;
    if (uca < T) { const L0 = Math.abs(m - L) === uca, g = L0 ? (m - L) / T : m < L ? m / T : (m - 2 * L) / T, e = 0.5 + 0.5 * Math.sin((g * Math.PI) / 2); don = L0 ? Math.PI * e : Math.PI + Math.PI * e; }
    o.yaw = yaw + don; o.yol = s; const y = k.yan ?? 0; o.x = (a[0] + b[0] + 2 * c[0]) / 4 + Math.cos(yaw) * y; o.z = (a[1] + b[1] + 2 * c[1]) / 4 - Math.sin(yaw) * y;
  }
  return o;
}
