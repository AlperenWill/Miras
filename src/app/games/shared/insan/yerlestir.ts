/** Yayılmanın bulduğu alana ziyaretçileri yerleştirir: ilgi noktaları varsa onların önüne, yoksa oyuncunun çevresine (saf) */
import { ziyaretciler, type Nokta, type Ziyaretci } from '../yer/ziyaretci';
import type { Yayilim } from './yayilim';

const SAYI = { low: [3, 1, 3], medium: [5, 2, 5], high: [6, 3, 7] } as const;
/** Her oyunda başka kişiler olsun diye oyunun adresinden sayı */
const tohum = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return Math.abs(h) % 99991; };
export function yerlestir(Y: Yayilim, P: { x: number; z: number }, ilgi: { x: number; y: number; z: number }[], tier: keyof typeof SAYI, yer = ''): Ziyaretci[] {
  const n = SAYI[tier], pay = Math.min(1, Y.boyut / 160), D: Nokta[] = [];
  for (const p of ilgi) { const a = Y.yakin(p.x, p.z, p.y, 9, 9); if (a) D.push({ at: [a[0], a[1]], y: a[2], mark: [p.x, p.y, p.z] }); }
  if (D.length < 3) for (const [u, v] of [[9, 0], [-9, 0], [0, 9], [0, -9], [6, 6], [-6, -6]]) { const a = Y.yakin(P.x + u, P.z + v, Y.bas[2], 4, 5); if (a) D.push({ at: [a[0], a[1]], y: a[2], mark: [a[0] + u, a[2] + 2, a[1] + v] }); }
  return ziyaretciler(Y, D, Y.bas, [Math.max(1, Math.round(n[0] * pay)), Math.round(n[1] * pay)], tohum(yer) + D.length, n[2]);
}
