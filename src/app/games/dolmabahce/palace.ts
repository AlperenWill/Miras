/**
 * Dolmabahçe Sarayı — plan, rota ve kamera bölgeleri (saf; test edilir). Koordinat: metre; x doğu (Boğaz tarafı), −z kuzey, y yukarı.
 *
 * Plan stilizedir ve ölçüler kısaltılmıştır (rölöve değil). Ziyaretçi rotası tek yönlüdür:
 *   Medhal Salonu (giriş) → Muayede Salonu (kubbe, dev avize, Hereke halısı) → doğu koridoru → Kristal Merdiven (çift at nalı;
 *   rota sol kolu tırmanır) → Süfera Salonu (üst kat) → Atatürk'ün odası.
 * Oyuncu sarayda serbest yürür: yalnızca gerçek duvarlar (kapı açıklıkları dışında), sütunlar, eşyalar ve düşme (sahanlık / merdiven
 * kenarı) engeller. Rota yalnızca "sıradaki parıltıya git" ve parıltıların rotadaki yerini (sAnchor) belirlemek için kalır.
 */
export type V3 = [number, number, number];
export type Surface = 'mermer' | 'hali' | 'parke';
export type Zone = 'medhal' | 'muayede' | 'avize' | 'koridor' | 'merdiven' | 'sufera' | 'ataturk';
export const ZONE_LABEL: Record<Zone, string> = { medhal: 'Medhal Salonu', muayede: 'Muayede Salonu', avize: 'Muayede Salonu · avizenin altı', koridor: 'Koridor', merdiven: 'Kristal Merdiven', sufera: 'Süfera Salonu', ataturk: 'Atatürk’ün odası' };

/* ---------- odalar (iç yüzleri görünen kutular) ---------- */
export interface Room { id: Zone; x0: number; x1: number; z0: number; z1: number; y: number; h: number }
export const UPPER = 6;
export const ROOMS: Room[] = [
  { id: 'medhal', x0: -9, x1: 9, z0: 0, z1: 14, y: 0, h: 9 },
  { id: 'muayede', x0: -20, x1: 20, z0: -40, z1: 0, y: 0, h: 14 },
  { id: 'koridor', x0: 20, x1: 26, z0: -23, z1: -17, y: 0, h: 6 },
  { id: 'merdiven', x0: 26, x1: 44, z0: -32, z1: -12, y: 0, h: 15 },
  { id: 'sufera', x0: 26, x1: 44, z0: -50, z1: -32, y: UPPER, h: 8 },
  { id: 'ataturk', x0: 44, x1: 52, z0: -48, z1: -40, y: UPPER, h: 5 },
];
export const DOME = { cx: 0, cz: -20, r: 16, springY: 14 } as const;           // Muayede kubbesi (gerçekte tepe ~36 m; burada ~30 m)
export const CHANDELIER = { x: 0, y: 17, z: -20 } as const;                     // dev avizenin merkezi
export const SUFERA_CHANDELIER = { x: 35, y: UPPER + 5.6, z: -41 } as const;
/** Kristal Merdiven (çift kollu at nalı): merkez (35, −22), yarıçap 6. İki kol önde birbirinden ~10 m ayrık başlar (θ0 = 0,3π),
 *  yay çizerek yükselir ve arkadaki (z −28) üst sahanlıkta birleşir. Ölçüler temsilîdir. */
/** top: kolun bu oranında üst kata varılır; geri kalanı düz galeri (iki kol orada birleşir, dış korkuluk sahanlığa açılır) */
export const STAIR = { cx: 35, cz: -22, r: 6, width: 2.2, steps: 30, th0: 0.3 * Math.PI, top: 0.84 } as const;
export const stairRise = (u: number) => Math.min(1, Math.max(0, u) / STAIR.top);
export const stairAngle = (u: number) => STAIR.th0 + u * (Math.PI - STAIR.th0);
export const stairAt = (side: -1 | 1, u: number, rr: number = STAIR.r, dy = 0): V3 => { const th = stairAngle(u); return [STAIR.cx + side * rr * Math.sin(th), UPPER * stairRise(u) + dy, STAIR.cz + rr * Math.cos(th)]; };
export const stairPoint = (side: -1 | 1, u: number): V3 => stairAt(side, u);

/* ---------- rota (yay uzunluğuyla parametrelenmiş çoklu çizgi) ---------- */
interface WP { p: V3; surface: Surface }
const W = (x: number, y: number, z: number, surface: Surface): WP => ({ p: [x, y, z], surface });
const STAIR_WPS: WP[] = Array.from({ length: 13 }, (_, i) => ({ p: stairPoint(-1, i / 12), surface: 'hali' as Surface }));
export const WAYPOINTS: WP[] = [
  W(0, 0, 13, 'mermer'), W(0, 0, 7, 'mermer'), W(0, 0, 1, 'mermer'),
  W(0, 0, -6, 'mermer'), W(0, 0, -12, 'hali'), W(0, 0, -20, 'hali'), W(6, 0, -24, 'hali'), W(13, 0, -20.3, 'mermer'), W(19, 0, -20, 'mermer'),
  W(23, 0, -20, 'parke'), W(28, 0, -17, 'mermer'), W(31, 0, -17.3, 'mermer'),
  ...STAIR_WPS,
  W(35, UPPER, -30.5, 'mermer'), W(35, UPPER, -34, 'parke'), W(35, UPPER, -38, 'hali'), W(39, UPPER, -44, 'hali'), W(43, UPPER, -44, 'parke'), W(47.5, UPPER, -44, 'hali'),
];
const lens: number[] = [0];
for (let i = 1; i < WAYPOINTS.length; i++) { const a = WAYPOINTS[i - 1].p, b = WAYPOINTS[i].p; lens.push(lens[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
export const ROUTE_LEN = lens[lens.length - 1];
/** s (metre) → konum, ileri yön (yatay birim vektör), zemin türü */
export function routeAt(s: number): { p: V3; dir: [number, number]; surface: Surface; i: number } {
  const c = Math.max(0, Math.min(ROUTE_LEN, s)); let i = 1; while (i < lens.length - 1 && lens[i] < c) i++;
  const a = WAYPOINTS[i - 1], b = WAYPOINTS[i], k = (c - lens[i - 1]) / Math.max(1e-6, lens[i] - lens[i - 1]);
  const p: V3 = [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k, a.p[2] + (b.p[2] - a.p[2]) * k];
  const dx = b.p[0] - a.p[0], dz = b.p[2] - a.p[2], l = Math.hypot(dx, dz) || 1;
  return { p, dir: [dx / l, dz / l], surface: k < 0.5 ? a.surface : b.surface, i };
}
/** Bir noktaya en yakın rota konumu (s) */
export function closestS(q: V3): number {
  let best = 0, bd = Infinity;
  for (let s = 0; s <= ROUTE_LEN; s += 0.25) { const p = routeAt(s).p, d = Math.hypot(p[0] - q[0], (p[1] - q[1]) * 2, p[2] - q[2]); if (d < bd) { bd = d; best = s; } }
  return best;
}
/* ---------- kapılar ve serbest yürüyüş (görünmez duvar yok: yalnızca gerçek duvar, sütun, eşya ve düşme engeller) ---------- */
/** Kapı açıklığı: duvar boyunca [a, b], eşik yüksekliği y (oda zemininden), açıklık yüksekliği h; shut: kapalı kanat (geçilmez) */
export interface Door { side: 'n' | 's' | 'e' | 'w'; a: number; b: number; h: number; y?: number; shut?: boolean }
export const DOORS: Record<Exclude<Zone, 'avize'>, Door[]> = {
  medhal: [{ side: 'n', a: -2, b: 2, h: 5 }, { side: 's', a: -2, b: 2, h: 5, shut: true }],
  muayede: [{ side: 's', a: -2, b: 2, h: 5 }, { side: 'e', a: -23, b: -17, h: 5 }],
  koridor: [{ side: 'w', a: -23, b: -17, h: 5 }, { side: 'e', a: -23, b: -17, h: 5 }],
  merdiven: [{ side: 'w', a: -23, b: -17, h: 5 }, { side: 'n', a: 32, b: 38, h: 4.5, y: UPPER }],
  sufera: [{ side: 's', a: 32, b: 38, h: 4.5 }, { side: 'e', a: -47, b: -41, h: 4.5 }],
  ataturk: [{ side: 'w', a: -47, b: -41, h: 4.5 }],
};
export const RADIUS = 0.3, CLIMB = 0.6;
/** Üst sahanlık (merdiven kollarının buluştuğu yer; Süfera kapısının önü) */
export const LANDING = { x0: 29, x1: 41, z0: -32, z1: -28.4 } as const;
/** Muayede'nin 56 sütunu (PalaceScene aynı listeyi çizer) */
export const COLUMNS: [number, number][] = (() => {
  const mu = ROOMS[1], pts: [number, number][] = [];
  for (let i = 0; i < 14; i++) { const t = -17 + (i / 13) * 34; pts.push([t, mu.z0 + 3], [t, mu.z1 - 3]); }
  for (let i = 1; i < 13; i++) { const t = mu.z0 + 3 + (i / 13) * 34; pts.push([mu.x0 + 3, t], [mu.x1 - 3, t]); }
  return pts;
})();
/** Eşyalar (zemin yüksekliği y, dikdörtgen): konsollar, yatak */
export const FURNITURE = [
  { y: 0, x0: -9, x1: -8.2, z0: 5.6, z1: 8.4 }, { y: 0, x0: 8.15, x1: 9, z0: 4.1, z1: 5.9 },
  { y: UPPER, x0: 47.8, x1: 50.2, z0: -47.3, z1: -45.9 },
];
/** Merdiven kolu üstündeki nokta: basamak yüksekliği; kol dışındaysa null (iki kol simetrik: x'in işareti kolu seçer) */
export function stairHeight(x: number, z: number): number | null {
  const dx = Math.abs(x - STAIR.cx), dz = z - STAIR.cz, rho = Math.hypot(dx, dz);
  if (Math.abs(rho - STAIR.r) > STAIR.width / 2 - 0.15) return null;   // korkuluğun içi
  const th = Math.atan2(dx, dz); if (th < STAIR.th0 - 0.02) return null;
  return UPPER * stairRise((th - STAIR.th0) / (Math.PI - STAIR.th0));
}
const inRect = (x: number, z: number, x0: number, x1: number, z0: number, z1: number, m: number) => x >= x0 + m && x <= x1 - m && z >= z0 + m && z <= z1 - m;
/** (x, z) noktasındaki olası zemin yükseklikleri (oda zeminleri, kapı eşikleri, sahanlık, merdiven) */
export function floorsAt(x: number, z: number): number[] {
  const out: number[] = [], m = RADIUS, sh = stairHeight(x, z);
  for (const r of ROOMS) {
    if (inRect(x, z, r.x0, r.x1, r.z0, r.z1, m)) {
      // merdiven altı: kolun 0,5–2,3 m yükseldiği yerde başın çarpar → yer zemini yok
      if (!(r.id === 'merdiven' && sh !== null && sh > 0.5 && sh < 2.3)) out.push(r.y);
    }
    for (const d of DOORS[r.id as keyof typeof DOORS] ?? []) {
      if (d.shut) continue;
      const along = d.side === 'n' || d.side === 's' ? x : z, across = d.side === 'n' ? z - r.z0 : d.side === 's' ? z - r.z1 : d.side === 'w' ? x - r.x0 : x - r.x1;
      if (along >= d.a + m && along <= d.b - m && Math.abs(across) <= m + 0.05) out.push(r.y + (d.y ?? 0));
    }
  }
  if (inRect(x, z, LANDING.x0, LANDING.x1, LANDING.z0, LANDING.z1, 0)) out.push(UPPER);
  if (sh !== null) out.push(sh);
  return out;
}
const blocked = (x: number, z: number, y: number) => {
  if (y < 1) for (const [cx, cz] of COLUMNS) if (Math.hypot(x - cx, z - cz) < 0.46 + RADIUS) return true;
  for (const f of FURNITURE) if (Math.abs(f.y - y) < 1 && inRect(x, z, f.x0, f.x1, f.z0, f.z1, -RADIUS)) return true;
  return false;
};
/** Şu anki yükseklikten (y) adım atılabilen zemin: en yakın aday, |fark| ≤ CLIMB; yoksa null (duvar ya da düşme) */
export function supportAt(x: number, z: number, y: number): number | null {
  let best: number | null = null;
  for (const h of floorsAt(x, z)) if (Math.abs(h - y) <= CLIMB && (best === null || Math.abs(h - y) < Math.abs(best - y))) best = h;
  if (best === null || blocked(x, z, best)) return null;
  return best;
}
/** Duvara sürtünerek kayma: önce tam adım, olmazsa eksenlerden biri */
export function slideWalk(p: { x: number; y: number; z: number }, dx: number, dz: number) {
  for (const [ax, az] of [[dx, dz], [dx, 0], [0, dz]] as const) {
    if (!ax && !az) continue;
    const h = supportAt(p.x + ax, p.z + az, p.y); if (h !== null) { p.x += ax; p.z += az; p.y = h; return true; }
  }
  return false;
}
export const START: { x: number; y: number; z: number; yaw: number } = { x: 0, y: 0, z: 12, yaw: 0 };

/** Bulunulan bölge (kamera kipi ve ses için); avize bölgesi: avizenin altında 5,5 m içinde */
export function zoneAt(p: V3): Zone {
  if (p[1] < 1 && Math.hypot(p[0] - CHANDELIER.x, p[2] - CHANDELIER.z) < 5.5) return 'avize';
  for (const r of ROOMS) if (p[0] >= r.x0 && p[0] <= r.x1 && p[2] >= r.z0 && p[2] <= r.z1 && p[1] >= r.y - 0.5 && p[1] <= r.y + r.h) { if (r.id === 'merdiven' && p[1] > UPPER - 0.2 && p[2] < -30) continue; return r.id; }
  return p[1] > UPPER - 0.5 ? 'sufera' : 'muayede';
}
export const roomOf = (z: Zone) => ROOMS.find((r) => r.id === (z === 'avize' ? 'muayede' : z))!;
/** Kamera bir odanın içinde kalsın (duvarlardan 0,4 m içeride, tavanın altında) */
export function clampToRoom(z: Zone, c: V3): V3 {
  const r = roomOf(z), m = 0.4;
  return [Math.max(r.x0 + m, Math.min(r.x1 - m, c[0])), Math.max(r.y + 0.6, Math.min(r.y + r.h - 0.5, c[1])), Math.max(r.z0 + m, Math.min(r.z1 - m, c[2]))];
}
