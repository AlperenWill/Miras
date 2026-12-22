/**
 * Kulenin içinde dikey hareket (saf; test edilir): kapı önündeki taş basamaklar, katlar arasındaki düz merdiven ve 7. kattan
 * 8. kattaki salona çıkan sarmal merdiven. Hiçbirinde kararma ya da ışınlanma yoktur; konum ve yükseklik süreklidir.
 *
 * Yükseklikler mutlaktır (dünya, m). Kule modelinde kapı eşiği y 1,0'da, 8. kat salonu y 45,5'tedir; katların toplam yüksekliği bu
 * aralıktan 14,3 m kısadır. Bu yüzden 4 ve üstü katlar salona, 3 ve altı katlar kapıya hizalıdır; 3 ↔ 4 geçişinde oyuncu ve
 * görünen katlar aynı karede birlikte kayar (dışarıdan bağımsız olduğu için görünmez).
 */
import { FLOORS, SLAB, SPIRAL, STAIR_LEN, floorDef, fromStair, hasDown, hasUp, spiralPos, toStair } from './floors';
import { HALL_Y } from './hall';
import type { XZ } from './firstPerson';

/** Kapı eşiğinin meydandan yüksekliği (kule modelinden okundu) */
export const ESIK = 1.0;
/** Kattan bir üst kata yükseklik */
export const yukselti = (n: number) => floorDef(n).h + SLAB;
const ALT = new Map<number, number>(); { let y = ESIK - yukselti(-1); for (const f of FLOORS) { ALT.set(f.n, y); y += yukselti(f.n); } }
export const KAYMA = HALL_Y - ALT.get(8)!;
/** Üst kısım (4 ve üstü) mı? Merdivendeyken alttaki kat belirler. */
export const ustte = (n: number) => n >= 4;
/** n. kat zemininin yüksekliği; ust: hangi hizada (varsayılan: katın kendi hizası) */
export const katY = (n: number, ust = ustte(n)) => ALT.get(n)! + (ust ? KAYMA : 0);

/** Merdivendeki konum: düz (s: baştan uzaklık, m) ya da sarmal (q: ilk basamaktan açı, rad). alt: merdivenin başladığı kat */
export type Merdiven = { alt: number; tur: 'duz'; s: number } | { alt: 7; tur: 'sarmal'; q: number };
export interface Adim { x: number; z: number; /** zeminin mutlak yüksekliği */ y: number; kat: number; m: Merdiven | null }

const RUN = STAIR_LEN / 15, TUR = Math.PI * 2, R_IC = 0.5, R_DIS = 0.84, CIK = 0.9;
const sik = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Düz merdivende s'deki yükseklik (alt kattan) */
export const duzY = (alt: number, s: number) => yukselti(alt) * sik((s + RUN / 2) / STAIR_LEN, 0, 1);
export const sarmalY = (q: number) => yukselti(7) * sik(q / TUR, 0, 1);
/** Uçlarda geniş (0,45), içeride 0,22 m: basamağa yandan girilse de konum sıçramaz */
const yanPay = (s: number) => 0.22 + 0.23 * sik(1 - Math.min(s, STAIR_LEN - s) / 0.35, 0, 1);
const aci = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const kutup = ([x, z]: XZ) => { const dx = x - spiralPos[0], dz = z - spiralPos[1]; return { d: Math.hypot(dx, dz), a: Math.atan2(dz, dx) - SPIRAL.a0 }; };
const kutuptan = (d: number, q: number): XZ => [spiralPos[0] + Math.cos(q + SPIRAL.a0) * d, spiralPos[1] + Math.sin(q + SPIRAL.a0) * d];

/** Merdivende değilken: bu konumda basamağa adım atıldı mı? */
export function basla(kat: number, p: XZ): Merdiven | null {
  if (kat <= 7) {
    const { s, t } = toStair(p);
    if (Math.abs(t) < 0.45) {
      if (hasUp(kat) && s > 0.06 && s < 0.6) return { alt: kat, tur: 'duz', s };
      if (hasDown(kat) && s < STAIR_LEN - 0.06 && s > STAIR_LEN - 0.6) return { alt: kat - 1, tur: 'duz', s };
    }
  }
  if (kat >= 7) {
    const { d, a } = kutup(p), q = aci(a);
    if (d < R_DIS && kat === 7 && q > 0 && q < SPIRAL.mouth) return { alt: 7, tur: 'sarmal', q };
    if (d < R_DIS && kat === 8 && q < 0 && q > -SPIRAL.mouth) return { alt: 7, tur: 'sarmal', q: TUR + q };
  }
  return null;
}
/** Merdivendeyken istenen konumu basamaklara sıkıştırır; uçlardan kata inilir */
export function ilerle(m: Merdiven, p: XZ): Adim {
  const ust = ustte(m.alt);
  if (m.tur === 'duz') {
    const { s, t } = toStair(p);
    if (s <= 0) return { x: p[0], z: p[1], y: katY(m.alt), kat: m.alt, m: null };
    if (s >= STAIR_LEN) return { x: p[0], z: p[1], y: katY(m.alt + 1), kat: m.alt + 1, m: null };
    const w = yanPay(s), [x, z] = fromStair(s, sik(t, -w, w));
    return { x, z, y: katY(m.alt) + duzY(m.alt, s), kat: m.alt, m: { ...m, s } };
  }
  const { d, a } = kutup(p); let q = m.q + aci(a - m.q);
  if (d > CIK && q > 0 && q < SPIRAL.mouth) return { x: p[0], z: p[1], y: katY(7), kat: 7, m: null };
  if (d > CIK && q < TUR && q > TUR - SPIRAL.mouth) return { x: p[0], z: p[1], y: katY(8), kat: 8, m: null };
  q = sik(q, 0.03, TUR - 0.03); const [x, z] = kutuptan(sik(d, R_IC, q < SPIRAL.mouth || q > TUR - SPIRAL.mouth ? CIK : R_DIS), q);
  return { x, z, y: katY(7, ust) + sarmalY(q), kat: 7, m: { ...m, q } };
}
