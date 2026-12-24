/**
 * Can (NPC) — saf davranış mantığı (test edilir).
 *
 * Takip davranışları (neden): "beside" vapurda oyuncunun yanında kalmak (rehber gibi, ama yolunu kesmeden),
 * "lead" adada önden yürüyüp oyuncu geride kalınca beklemek, "behind" dar merdivende arkadan gelmek
 * (oyuncunun görüşünü kapatmaz). Böylece oyuncu hiç kaybolmaz ve Can hiçbir zaman önüne geçip yolunu tıkamaz.
 */
export const WALK_SPEED = 2.2, RUN_SPEED = 3.4;

export type Follow = 'beside' | 'lead' | 'behind' | 'stay';
type P = { x: number; z: number };
/**
 * Bir sonraki hedef nokta. heading: oyuncunun/yolun ileri yönü (rad, three.js yaw).
 *  beside: oyuncunun 1,4 m sağında; lead: rota üzerinde oyuncunun 3 m önü, ama oyuncu 6 m'den uzaksa bekle;
 *  behind: 1,8 m arkası.
 */
export function followTarget(mode: Follow, npc: P, player: P, heading: number, route?: P): P {
  const fx = -Math.sin(heading), fz = -Math.cos(heading);   // ileri
  const rx = -fz, rz = fx;                                    // sağ
  if (mode === 'beside') return { x: player.x + rx * 1.4 + fx * 0.3, z: player.z + rz * 1.4 + fz * 0.3 };
  if (mode === 'behind') return { x: player.x - fx * 1.8, z: player.z - fz * 1.8 };
  if (mode === 'lead' && route) {
    const far = Math.hypot(npc.x - player.x, npc.z - player.z) > 6;
    return far ? npc : route;
  }
  return npc;
}
/** Hedefe doğru adım: yakınsa durur, uzaksa yürür, çok uzaksa hızlanır (oyuncuyu kaybetmez) */
export function stepToward(npc: P, target: P, dt: number): { pos: P; speed: number; yaw: number | null } {
  const dx = target.x - npc.x, dz = target.z - npc.z, d = Math.hypot(dx, dz);
  if (d < 0.35) return { pos: npc, speed: 0, yaw: null };
  const v = d > 5 ? RUN_SPEED : Math.min(WALK_SPEED, d * 1.5), s = Math.min(d, v * dt);
  return { pos: { x: npc.x + (dx / d) * s, z: npc.z + (dz / d) * s }, speed: v, yaw: Math.atan2(-dx, -dz) };
}
