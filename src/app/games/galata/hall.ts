/**
 * 8. kat salonu ile terasın ortak planı (saf; test edilir). Salon, kule modelinin tepesindeki gerçek boşluğun içindedir ve terasla
 * aynı sahnede durur: kemerlerden gerçek şehir görünür, açık kapılardan bölüm değişmeden yürünerek çıkılır.
 * GLB'den ölçülen: iç boşluk r < 6,8, tavanı y 49,3; 16 kemer, ortaları (k + ½)·22,5°, eşikleri terastan 0,5 m yüksekte.
 * Salonun duvar kalınlığı, tavan yüksekliği ve kapı kanatları temsilîdir.
 */
import { TOWER } from './dungeon';
import { CORE, ELEVATOR_ANGLE, PAD, TERRACE_DOORS, floorDef, itemPos, pushCircles, pushCore, pushSpiral } from './floors';
import type { XZ } from './firstPerson';

export const HALL_R = 6.55, HALL_H = 3.45;
/** Salon zemininin terastan yüksekliği (kemer eşiği) */
export const HALL_STEP = 0.5;
export const HALL_Y = TOWER.terraceY + HALL_STEP;
/** Kemer açıklığı: dış uç (modeldeki kemer) ve salona bakan ağız; yükseklikler salon zemininden */
export const ARCH_END = { w: 0.98, sill: 0, spring: 1.81 }, ARCH_MOUTH = { w: 1.25, sill: 0, spring: 1.85 };
/** Asansör duvarının arkasında kalan kemerler kapalıdır */
export const CLOSED: [number, number] = [-2.3, -1.2];
export const ARCHES = Array.from({ length: 16 }, (_, k) => ((k - 7.5) * Math.PI) / 8).filter((a) => a < CLOSED[0] || a > CLOSED[1]);
const angDist = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
export const isDoor = (a: number) => TERRACE_DOORS.some((d) => angDist(a, d) < 0.01);

export const HALL_WALK = HALL_R - 0.4, TERRACE_WALK: [number, number] = [7.6, 8.4];
export const HALL_ELEVATOR: XZ = [Math.cos(ELEVATOR_ANGLE) * (HALL_R - CORE.mid), Math.sin(ELEVATOR_ANGLE) * (HALL_R - CORE.mid)];

/** Konumu yürünebilir alana sıkıştırır: salon dairesi, teras halkası ve ikisini bağlayan kapı geçitleri */
const FURNITURE = floorDef(8).items.filter((it) => it.solid).map((it) => { const [x, z] = itemPos(it); return { x, z, r: it.solid! + PAD }; });
export function clampHall(p: XZ): XZ {
  const [x, z] = Math.hypot(p[0], p[1]) < HALL_WALK ? pushCore(pushSpiral(true, pushCircles(p, FURNITURE)), HALL_R) : p;
  const r = Math.hypot(x, z);
  if (r <= HALL_WALK || (r >= TERRACE_WALK[0] && r <= TERRACE_WALK[1])) return [x, z];
  if (r < TERRACE_WALK[0]) for (const a of TERRACE_DOORS) {
    const c = Math.cos(a), s = Math.sin(a), al = x * c + z * s, lt = -x * s + z * c;
    if (al <= 0) continue;
    const half = 0.34 + 0.2 * Math.max(0, Math.min(1, (6.6 - al) / 0.5));   // salon tarafında ağız genişler
    if (Math.abs(lt) > half + 0.1) continue;
    const l = Math.max(-half, Math.min(half, lt)); return [al * c - l * s, al * s + l * c];
  }
  const k = (r < 6.9 ? HALL_WALK : r < TERRACE_WALK[0] ? TERRACE_WALK[0] : TERRACE_WALK[1]) / r;
  return [x * k, z * k];
}
/** Zeminin terastan yüksekliği: salonda ve eşikte 0,5 m; kapı önündeki iki basamakta iner */
export function hallGround(x: number, z: number): number {
  const r = Math.hypot(x, z);
  if (r < 7.3) return HALL_STEP;
  const lat = Math.min(...TERRACE_DOORS.map((a) => angDist(Math.atan2(z, x), a))) * r;
  const side = Math.max(0, Math.min(1, (0.85 - lat) / 0.3)), down = Math.max(0, Math.min(1, (8.05 - r) / 0.75));
  return HALL_STEP * down * side;
}
export const inHall = (x: number, z: number) => Math.hypot(x, z) < 7.0;
