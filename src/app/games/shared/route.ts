/** Yol noktalarından yay uzunluğuna göre rota (saf; testlerde DOM gerektirmez) */
export type V3 = [number, number, number];
export function makeRoute(WP: [number, number][], heightAt: (x: number, z: number) => number) {
  const LENS = [0]; for (let i = 1; i < WP.length; i++) LENS.push(LENS[i - 1] + Math.hypot(WP[i][0] - WP[i - 1][0], WP[i][1] - WP[i - 1][1]));
  const ROUTE_LEN = LENS[LENS.length - 1];
  function routeAt(s: number): { p: V3; dir: [number, number] } {
    const c = Math.max(0, Math.min(ROUTE_LEN, s)); let i = 1; while (i < LENS.length - 1 && LENS[i] < c) i++;
    const a = WP[i - 1], b = WP[i], k = (c - LENS[i - 1]) / Math.max(1e-6, LENS[i] - LENS[i - 1]);
    const x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    return { p: [x, heightAt(x, z), z], dir: [dx / l, dz / l] };
  }
  function closestS(x: number, z: number) { let best = 0, bd = Infinity; for (let s = 0; s <= ROUTE_LEN; s += 0.5) { const p = routeAt(s).p, d = Math.hypot(p[0] - x, p[2] - z); if (d < bd) { bd = d; best = s; } } return best; }
  return { ROUTE_LEN, routeAt, closestS };
}


/**
 * Rota koridorunda serbest yürüyüş (oyuncu rotaya raylı bağlı değil): konum = rota üzerindeki s + yanal sapma o (|o| ≤ width).
 * (wx, wz) dünya düzlemindeki yer değiştirme; rota yönüne izdüşürülüp s'ye, dikine o'ya eklenir. s'ye bağlı oyun mantığı (duraklar,
 * pencereler) olduğu gibi çalışır. Koridor genişliği her oyunda yapılara girilmeyecek kadar dar seçilir.
 */
export function freeStep(routeAt: (s: number) => { dir: [number, number] }, len: number, st: { s: number; o: number }, wx: number, wz: number, width: number) {
  const d = routeAt(st.s).dir, nx = -d[1], nz = d[0];
  st.s = Math.max(0, Math.min(len, st.s + wx * d[0] + wz * d[1]));
  st.o = Math.max(-width, Math.min(width, st.o + wx * nx + wz * nz));
}
/** Koridordaki konum: rota noktası + yanal sapma (yükseklik rota noktasınınki) */
export function freePos(routeAt: (s: number) => { p: V3; dir: [number, number] }, s: number, o: number): V3 {
  const R = routeAt(s); return [R.p[0] - R.dir[1] * o, R.p[1], R.p[2] + R.dir[0] * o];
}
/** Bakış yönüne göre giriş (ileri fwd, yana str) → birim dünya yönü; giriş yoksa null */
export function inputDir(yaw: number, fwd: number, str: number): [number, number] | null {
  const m = Math.hypot(fwd, str); if (m < 0.05) return null;
  const wx = -Math.sin(yaw) * fwd + Math.cos(yaw) * str, wz = -Math.cos(yaw) * fwd - Math.sin(yaw) * str, l = Math.hypot(wx, wz) || 1;
  return [wx / l, wz / l];
}
/**
 * Bir karelik serbest yürüyüş (Efes, Pamukkale, Truva, Zil Kale, Dolmabahçe, Hattuşa): bakılan yöne göre W/S + A/D ya da sürükleme;
 * st.head yalnızca başlangıçta rota yönüne konur, sonra kamera rotayı kendiliğinden İZLEMEZ. Dönen değer: yürünen mesafe (m).
 */
export function walkFree(live: Roam & { v: number; input: number; strafe: number; yaw: number }, st: { head: number; dir?: [number, number] },
  routeAt: (s: number) => { p: V3; dir: [number, number] }, len: number, dt: number, speed: number, width: number, can: boolean): number {
  if (Number.isNaN(st.head)) { const R0 = routeAt(live.s); st.head = Math.atan2(-R0.dir[0], -R0.dir[1]); }
  const d = can ? inputDir(st.head + live.yaw, live.input, live.strafe) : null; if (d) st.dir = d;
  const want = d ? Math.min(1, Math.hypot(live.input, live.strafe)) * speed : 0;
  live.v += (want - live.v) * (1 - Math.exp(-dt * 5));
  void width;   // eski koridor genişliği: artık görünmez duvar yok (roamStep gerçek geometriye çarpar)
  return st.dir && live.v > 0.01 ? roamStep(routeAt as RouteFn, len, live, st.dir[0] * live.v * dt, st.dir[1] * live.v * dt) : 0;
}

/* ---------- sınırsız gezinti (görünmez koridor duvarı yok) ----------
 * Oyuncunun dünya konumu (wx, wy, wz) ayrı tutulur; s (rotaya en yakın nokta) ve o (yanal sapma) her adımda konumdan TÜRETİLİR,
 * böylece s'ye bağlı oyun mantığı (duraklar, pencereler) değişmeden çalışır. Engel yalnızca sahnedeki gerçek geometri ve düşmedir
 * (shared/collide.ts kendini roamCollider'a kaydeder). Çarpışma hazır değilse (ör. testler) geniş bir güvenlik payı (fallback) uygulanır.
 */
export interface Roam { s: number; o: number; wx?: number; wy?: number; wz?: number; ws?: number }
type RouteFn = (s: number) => { p: V3; dir: [number, number] };
type P3 = { x: number; y: number; z: number };
export const roamCollider: { impl: null | { ready: () => boolean; step: (p: P3, dx: number, dz: number) => boolean; slide: (p: P3, dx: number, dz: number) => boolean; ground: (x: number, z: number, y: number, climb?: number) => number | null } } = { impl: null };
/** Tasarlanmış yolun şeridi (m): sahnelerde kapılar çoğu zaman boyalı kemerdir (gerçek açıklık yok); rota şeridinde yapılar geçilebilir, basamak 1,3 m'ye kadar çıkılır */
export const BAND = 1.2;
/** Oyun s'yi kendisi değiştirdiyse (otomatik yürüme, ışınlanma) dünya konumunu rotadan yeniden kur */
export const lastRoute: { routeAt: RouteFn | null; len: number } = { routeAt: null, len: 0 };
function sync(routeAt: RouteFn, st: Roam) {
  if (st.wx === undefined || st.ws !== st.s) { const P = freePos(routeAt, st.s, st.o); st.wx = P[0]; st.wy = P[1]; st.wz = P[2]; st.ws = st.s; }
}
/** Rotaya en yakın nokta: kaba tarama + ince ayar */
export function nearestS(routeAt: RouteFn, len: number, x: number, z: number, hint?: number) {
  const d2 = (s: number) => { const p = routeAt(s).p; return (p[0] - x) ** 2 + (p[2] - z) ** 2; };
  const a = hint === undefined ? 0 : Math.max(0, hint - 30), b = hint === undefined ? len : Math.min(len, hint + 30);   // adım adım yürürken yalnızca yakın çevre
  let best = a, bd = Infinity; for (let s = a; s <= b; s += 0.5) { const d = d2(s); if (d < bd) { bd = d; best = s; } }
  for (let s = Math.max(0, best - 0.5); s <= Math.min(len, best + 0.5); s += 0.05) { const d = d2(s); if (d < bd) { bd = d; best = s; } }
  return best;
}
const ready = () => !!roamCollider.impl && roamCollider.impl.ready();
/** Oyuncunun dünya konumu */
export function roamPos(routeAt: RouteFn, st: Roam): V3 { sync(routeAt, st); return [st.wx!, st.wy!, st.wz!]; }
/** Dünya konumunu ayarla ve s/o'yu ondan türet */
export function roamSet(routeAt: RouteFn, len: number, st: Roam, x: number, z: number, y?: number, hint?: number) {
  const s = nearestS(routeAt, len, x, z, hint), R = routeAt(s);
  st.s = s; st.o = (x - R.p[0]) * -R.dir[1] + (z - R.p[2]) * R.dir[0]; st.wx = x; st.wz = z; st.wy = y ?? R.p[1]; st.ws = s;
}
/** Bir adım (dx, dz m): engel ya da düşme varsa duvara sürtünerek kayar; dönen değer: gidilen mesafe */
export function roamStep(routeAt: RouteFn, len: number, st: Roam, dx: number, dz: number, fallback = 40): number {
  lastRoute.routeAt = routeAt; lastRoute.len = len;
  sync(routeAt, st); const p = { x: st.wx!, y: st.wy!, z: st.wz! }, x0 = p.x, z0 = p.z;
  if (ready()) { const C = roamCollider.impl!;
    if (!C.step(p, dx, dz)) {
      const x = p.x + dx, z = p.z + dz, R = routeAt(nearestS(routeAt, len, x, z, st.s));
      if (Math.hypot(x - R.p[0], z - R.p[2]) < BAND) { p.y = C.ground(x, z, p.y, 1.3) ?? R.p[1]; p.x = x; p.z = z; }   // rota şeridi: boyalı kapıdan geç
      else if (!C.slide(p, dx, dz)) return 0;
    }
    roamSet(routeAt, len, st, p.x, p.z, p.y, st.s); }
  else { const x = p.x + dx, z = p.z + dz, s = nearestS(routeAt, len, x, z, st.s), R = routeAt(s), o = (x - R.p[0]) * -R.dir[1] + (z - R.p[2]) * R.dir[0];
    if (Math.abs(o) > fallback || Math.hypot(x - R.p[0], z - R.p[2]) > fallback + 1) return 0; roamSet(routeAt, len, st, x, z, undefined, st.s); }
  return Math.hypot(st.wx! - x0, st.wz! - z0);
}
/** VR için: (x, z)'deki zemin yüksekliği ve oraya yürünebilir mi (gerçek zemin, düşme yok) */
export function roamGround(routeAt: RouteFn, len: number, st: Roam, x: number, z: number) {
  sync(routeAt, st); if (ready()) { const g = roamCollider.impl!.ground(x, z, st.wy!, 1.3); if (g !== null) return g; }
  return routeAt(nearestS(routeAt, len, x, z, st.s)).p[1];
}
export function roamWalkable(routeAt: RouteFn, len: number, st: Roam, x: number, z: number, fallback = 40) {
  sync(routeAt, st); const R = routeAt(nearestS(routeAt, len, x, z, st.s)), d = Math.hypot(x - R.p[0], z - R.p[2]);
  if (ready()) return d < BAND || roamCollider.impl!.ground(x, z, st.wy!) !== null;
  return d <= fallback;
}
/** VR'de ışınlanma/yürüme sonrası: konumu ve zemini birlikte yaz */
export function roamPlace(routeAt: RouteFn, len: number, st: Roam, x: number, z: number) { const y = roamGround(routeAt, len, st, x, z); roamSet(routeAt, len, st, x, z, y, Math.hypot(x - st.wx!, z - st.wz!) < 10 ? st.s : undefined); }
