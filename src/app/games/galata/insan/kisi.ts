/** Kişi tanımı, giysi renkleri ve yürüyüş konumu (saf). Galata meydanı ve yer oyunları ortak kullanır. */
import { gecis, yuruyus, type Klip } from './hareket';

/** Sıra: public/galata-kulesi/insan/k<i> */
export const TIPLER = [
  { kadin: false }, { kadin: false }, { kadin: true }, { kadin: true, uzun: true }, { kadin: false }, { kadin: true, uzun: true }, { kadin: false, yasli: true }, { kadin: true, yasli: true, uzun: true }, { kadin: false }, { kadin: true, uzun: true }, { kadin: false, cocuk: true }, { kadin: true, cocuk: true },
] as { kadin: boolean; yasli?: boolean; cocuk?: boolean; /** uzun etek ya da tunik: oturunca kumaş bozulur, sandalyeye oturtulmaz */ uzun?: boolean }[];
export interface Yol { pts: [number, number][]; cum: number[]; L: number; /** noktaların zemini */ ys?: number[] }
/** Zaman çizelgesindeki bir iş: yerinde bir hareket ya da (s0 → s1) kadar yürüyüş */
export interface Is { klip: Klip; sure: number; ters?: boolean; x0: number; z0: number; y0: number; x1: number; z1: number; y1: number; /** iş boyunca dönülen yön */ yaw0: number; yaw1: number; /** yolda: yol üzerindeki mesafe */ s0: number; s1: number; /** yolda dururken yana dönüş (radyan) */ don: number }
export interface Program { isler: Is[]; bas: number[]; T: number }
export interface Kisi {
  tip: number; olcek: number; klip: Klip; hiz: number; faz: number;
  /** yürüyen */ yol?: Yol; yan?: number; /** kulenin çevresinde dönen */ rho?: number;
  /** duran / oturan */ x: number; z: number; yaw: number;
  /** varsa klip/hiz yerine geçer: çekim, bakınma, yürüme art arda */ prog?: Program;
  /** varsa yer ve poz her karede buradan okunur (rehber, oyunun yönettiği kişiler); y = GIZLI ise çizilmez */ canli?: (t: number, o: Durum) => void;
  telefon: boolean; canta: boolean; /** ten, saç, üst, alt, ayakkabı, aksan (0xrrggbb) */ renk: number[];
}
export const TEN = [0xe8b796, 0xd9a17c, 0xc98f6b, 0xf0c8aa, 0xb87d5a, 0xdfae8a, 0x9a6545], SAC = [0x1d1512, 0x2e2018, 0x46301f, 0x6b4a2c, 0x120f0e, 0x8a6238], AK = [0x9b9893, 0xb9b6b0, 0x77736e];
export const UST = [0x2b3f63, 0x8c2f34, 0x3f6b52, 0xcdbf9f, 0x3d3f44, 0xb5463a, 0xe6e0d2, 0x6b87a6, 0xc77f52, 0x24262b, 0x7a5a92, 0xd8ae4a, 0x2f7480, 0xf1efe8, 0x94506a, 0x66724a, 0xa9bccb, 0x54433a];
export const ALT = [0x2a3a57, 0x3e5578, 0x23252a, 0x6e5c48, 0x74787d, 0x31405a, 0x9a8c74, 0x4b4d53], AYAK = [0x2a2320, 0x5a3b28, 0xe4e0d8, 0x1b1b1d, 0x7a4b30, 0x8f8b84], AKSAN = [0x8f2f3a, 0x24507a, 0xcdb58c, 0x3c6e55, 0x7a4a78, 0x6f7f3f, 0x39424e, 0xe0d2c0, 0x2f7f88];

export const mulberry = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export interface Durum { x: number; y: number; z: number; yaw: number; /** alınan mesafe: yürüyüş klibinin fazı bundan hesaplanır */ yol: number; klip: Klip; /** yürüyüş dışı kliplerin fazı */ faz: number; /** karışılan önceki poz ve payı (0 = yok) */ klip2: Klip; yol2: number; faz2: number; pay: number }
export const GIZLI = -1e4;
export const yeniDurum = (): Durum => ({ x: 0, y: 0, z: 0, yaw: 0, yol: 0, klip: 'dur', faz: 0, klip2: 'dur', yol2: 0, faz2: 0, pay: 0 });

/** Hızlanıp yavaşlayan yürüyüş: D metre, v hızı, RAMPA sn'de tam hız */
const RAMPA = 0.6, KARIS = 0.45, DON = 0.75;
const yurSure = (D: number, v: number) => D / v + RAMPA;
function yurMesafe(u: number, D: number, sure: number) {
  const v = D / (sure - RAMPA), a = v / RAMPA; if (D < v * RAMPA) { const e = u / sure; return D * e * e * (3 - 2 * e); }
  return u < RAMPA ? (a * u * u) / 2 : u < sure - RAMPA ? v * (u - RAMPA / 2) : D - (a * (sure - u) ** 2) / 2;
}
const yum = (u: number) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const aci = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Yerinde yapılan hareket */
export interface Hareket { klip: Klip; sure: number; ters?: boolean }
export interface Yer { x: number; z: number; y?: number; yaw: number; yap: Hareket[] }
/** Bir yerden ötekine yürüyüp her birinde işini yapan, sonunda başa dönen kişi */
export function gezinti(yerler: Yer[], hiz: number, yuru: Klip): Program {
  const isler: Is[] = [], n = yerler.length;
  yerler.forEach((a, i) => {
    const o = { x0: a.x, z0: a.z, y0: a.y ?? 0, x1: a.x, z1: a.z, y1: a.y ?? 0, yaw0: a.yaw, yaw1: a.yaw, s0: 0, s1: 0, don: 0 };
    for (const h of a.yap) isler.push({ ...o, ...h });
    const b = yerler[(i + 1) % n], D = Math.hypot(b.x - a.x, b.z - a.z); if (n > 1 && D > 0.05) isler.push({ ...o, klip: yuru, sure: yurSure(D, hiz), x1: b.x, z1: b.z, y1: b.y ?? 0, yaw1: b.yaw, s1: D });
  });
  return bitir(isler);
}
/** Yolda gidip gelirken belirli mesafelerde (0 … 2L) durup işini yapan kişi; don: gidiş yönüne göre dönülen açı */
export function yolProgrami(L: number, hiz: number, yuru: Klip, molalar: { s: number; don: number; yap: Hareket[] }[]): Program {
  const isler: Is[] = [], bos = { x0: 0, z0: 0, y0: 0, x1: 0, z1: 0, y1: 0, yaw0: 0, yaw1: 0 }, M = [...molalar].sort((a, b) => a.s - b.s);
  M.forEach((m, i) => { for (const h of m.yap) isler.push({ ...bos, ...h, s0: m.s, s1: m.s, don: m.don }); const s1 = i + 1 < M.length ? M[i + 1].s : M[0].s + 2 * L; isler.push({ ...bos, klip: yuru, sure: yurSure(s1 - m.s, hiz), s0: m.s, s1, don: 0 }); });
  return bitir(isler);
}
function bitir(isler: Is[]): Program { const bas: number[] = []; let T = 0; for (const i of isler) { bas.push(T); T += i.sure; } return { isler, bas, T }; }

/** Sık kullanılan hareket dizileri; r: rastgele sayı üreteci */
export const HAREKET = {
  /** telefonu kaldır, çek, ekranda fotoğrafa bak, indir */
  foto: (r: () => number): Hareket[] => [{ klip: 'dur', sure: 1 + r() * 2 }, { klip: 'kaldir', sure: 1.1 }, { klip: 'foto', sure: 2.6 + r() * 2.4 }, { klip: 'telefon', sure: 1.8 + r() * 1.6 }, { klip: 'indir', sure: 0.9 }, { klip: 'bak', sure: 1.6 + r() * 2 }],
  bak: (r: () => number): Hareket[] => [{ klip: 'bak', sure: 3 + r() * 3 }, { klip: 'dur', sure: 1.5 + r() * 2 }],
  goster: (r: () => number): Hareket[] => [{ klip: 'dur', sure: 1 + r() * 2 }, { klip: 'isaret', sure: 3.4 + r() * 1.4 }, { klip: 'bak', sure: 2 + r() * 2 }],
  elArkada: (r: () => number): Hareket[] => [{ klip: 'arkada', sure: 4 + r() * 3 }, { klip: 'bak', sure: 2 + r() * 2 }],
  mesaj: (r: () => number): Hareket[] => [{ klip: 'dur', sure: 1.5 + r() * 2 }, { klip: 'indir', sure: 1, ters: true }, { klip: 'telefon', sure: 4 + r() * 4 }, { klip: 'indir', sure: 0.9 }],
} as const;
export type HareketAdi = keyof typeof HAREKET;
export const telefonlu = (h: HareketAdi) => h === 'foto' || h === 'mesaj';

function yolda(k: Kisi, s: number, o: Durum) {
  const { pts, cum, L, ys } = k.yol!, m = ((s % (2 * L)) + 2 * L) % (2 * L), geri = m > L, d = geri ? 2 * L - m : m;
  const at = (q: number, y = false): [number, number] => { q = Math.min(Math.max(q, 0), L); let i = 1; while (i < cum.length - 1 && cum[i] < q) i++; const f = (q - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return y ? [ys![i - 1] + (ys![i] - ys![i - 1]) * f, 0] : [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; };
  const a = at(d - 0.9), b = at(d + 0.9), c = at(d), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]), T = 0.7, uca = Math.min(m, Math.abs(m - L), 2 * L - m); let don = geri ? Math.PI : 0;
  if (uca < T) { const L0 = Math.abs(m - L) === uca, g = L0 ? (m - L) / T : m < L ? m / T : (m - 2 * L) / T, e = 0.5 + 0.5 * Math.sin((g * Math.PI) / 2); don = L0 ? Math.PI * e : Math.PI + Math.PI * e; }
  o.yaw = yaw + don; o.yol = s; const y = k.yan ?? 0; o.x = (a[0] + b[0] + 2 * c[0]) / 4 + Math.cos(yaw) * y; o.z = (a[1] + b[1] + 2 * c[1]) / 4 - Math.sin(yaw) * y; if (ys) o.y = at(d, true)[0];
}
const bosta = (k: Kisi, t: number) => t / (5.5 + k.faz % 1 * 2) + k.faz;
/** İşin içinde u saniyedeki klip fazı (yürüyüşte kullanılmaz) */
const isFazi = (k: Kisi, i: Is, u: number, t: number) => (gecis(i.klip) ? 0.96875 * (i.ters ? 1 - u / i.sure : u / i.sure) : i.klip === 'isaret' ? Math.min(0.999, u / i.sure) : bosta(k, t));

/** t anındaki yer, yön ve poz. Sokak ucunda yarım adımda döner; programlı kişi işlerini sırayla yapar. */
export function konum(k: Kisi, t: number, o: Durum) {
  o.x = k.x; o.y = 0; o.z = k.z; o.yaw = k.yaw; o.yol = 0; o.klip = k.klip; o.pay = 0; o.faz = bosta(k, t);
  if (k.canli) k.canli(t, o);
  else if (k.prog) {
    const { isler, bas, T } = k.prog, w = (((t + (k.yol ? k.faz / Math.abs(k.hiz) : k.faz * T)) % T) + T) % T; let n = isler.length - 1; while (n > 0 && bas[n] > w) n--;
    const i = isler[n], p = isler[(n + isler.length - 1) % isler.length], u = w - bas[n], yur = yuruyus(i.klip), s = yur ? yurMesafe(u, i.s1 - i.s0, i.sure) : 0;
    o.klip = i.klip; o.faz = isFazi(k, i, u, t);
    if (k.yol) { yolda(k, i.s0 + s, o); const g = (a: Is) => (yuruyus(a.klip) ? 0 : a.don), d0 = g(p), d1 = g(i); o.yaw += d0 + (d1 - d0) * yum(u / DON); }
    else {
      const f = yur ? s / (i.s1 - i.s0) : 0; o.x = i.x0 + (i.x1 - i.x0) * f; o.y = i.y0 + (i.y1 - i.y0) * f; o.z = i.z0 + (i.z1 - i.z0) * f; o.yol = s; o.yaw = i.yaw0;
      if (yur) { const y = Math.atan2(i.x1 - i.x0, i.z1 - i.z0); o.yaw += aci(y - i.yaw0) * yum(u / DON); o.yaw += aci(i.yaw1 - y) * yum((u - i.sure + DON) / DON); }
    }
    if (u < KARIS && p.klip !== i.klip) { o.pay = 1 - yum(u / KARIS); o.klip2 = p.klip; o.yol2 = k.yol ? p.s1 : p.s1 - p.s0; o.faz2 = isFazi(k, p, p.sure, t); }
  } else if (k.rho) { const a = k.faz + (t * k.hiz) / k.rho; o.x = Math.cos(a) * k.rho; o.z = Math.sin(a) * k.rho; o.yaw = Math.atan2(-Math.sin(a), Math.cos(a)) + (k.hiz < 0 ? Math.PI : 0); o.yol = t * Math.abs(k.hiz) + k.faz; }
  else if (k.yol) yolda(k, t * k.hiz + k.faz, o);
  return o;
}
