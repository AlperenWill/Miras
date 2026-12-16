/**
 * Rize — Zil Kale: "Sisteki Kale" (kısa). Saf veri (three.js'siz, test edilir).
 *
 * Eksenler: +x doğu, +z güney, y yukarı, metre. Fırtına Deresi kuzey–güney akar. Oyuncu doğu kıyısındaki serenderin yanından başlar,
 * tek kemerli taş köprüden dereyi geçer, batı yamacındaki patikadan kayalık burundaki kaleye çıkar (~120 m).
 * Sis yoğundur; bulunan her iz sisi biraz açar, dördü bulununca vadi açılır.
 * Ölçüler TEMSİLÎDİR: gerçek kale dereden ~380 m yüksekte, burada yokuş ~18 m'ye kısaltıldı.
 */
export type V2 = [number, number];
export type V3 = [number, number, number];

const smooth = (t: number) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x: number, z: number) { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return (hash(xi, zi) * (1 - u) + hash(xi + 1, zi) * u) * (1 - v) + (hash(xi, zi + 1) * (1 - u) + hash(xi + 1, zi + 1) * u) * v; }

/** Derenin orta çizgisi, yarı genişliği ve su seviyesi */
export const riverX = (z: number) => 3 * Math.sin(z * 0.035);
export const RIVER_HALF = 5.5, WATER_Y = -1.1;
/** Kale burnu: tepe düzlüğü (yarıçap PLAT) ve eteği (FOOT) */
export const CASTLE = { x: -42, z: -42, top: 18, plat: 15, foot: 50 } as const;
export const BRIDGE = { z: 18, half: 7.5, width: 2.4, rise: 2.6, end: 0.15 } as const;
export const BOUNDS = { x0: -90, x1: 60, z0: -95, z1: 75 } as const;

/** Arazi: dere yatağı + doğu kıyısı düzlüğü + batıdaki kale burnu + vadi yamaçları */
export function terrain(x: number, z: number): number {
  const d = x - riverX(z), ad = Math.abs(d);
  const lumps = (noise(x * 0.08, z * 0.08) - 0.5) * 1.4 * smooth((ad - RIVER_HALF) / 6);
  let y = lumps;
  if (d > 0) y += Math.max(0, d - 38) * 0.7;   // doğu yamacı
  else {
    const dc = Math.hypot(x - CASTLE.x, z - CASTLE.z), hill = CASTLE.top * (1 - smooth((dc - CASTLE.plat) / (CASTLE.foot - CASTLE.plat)));
    y = Math.max(y, hill * smooth((-d - RIVER_HALF - 1) / 10) + (dc < CASTLE.plat ? 0 : lumps * 0.5));
    y += Math.max(0, -d - 70) * 0.7;   // batı yamacı
  }
  if (ad < RIVER_HALF + 1) y = Math.min(y, -2.4 + ((ad / (RIVER_HALF + 1)) ** 2) * 2.4);   // dere yatağı
  return y;
}
/** Köprü güvertesi: kambur tek kemer; uçlar kıyıya oturur */
export const bridgeX = () => riverX(BRIDGE.z);
export function bridgeDeck(x: number): number { const u = Math.min(1, Math.abs((x - bridgeX()) / BRIDGE.half)); return BRIDGE.end + BRIDGE.rise * (1 - u ** 1.7); }
export const onBridge = (x: number, z: number) => Math.abs(z - BRIDGE.z) < BRIDGE.width / 2 && Math.abs(x - bridgeX()) <= BRIDGE.half;
export const groundY = (x: number, z: number) => (onBridge(x, z) ? bridgeDeck(x) : terrain(x, z));

/* ---------- kale: halka sur (kapı patikaya bakar) + ana burç ---------- */
export const WALL = { r: 11, t: 1.4, h: 6 } as const;
export const GATE_A = Math.atan2(12, 12);   // güneydoğu (atan2(z−cz, x−cx)): patika buradan gelir
export const GATE_HALF = 0.2;
export const TOWER = { x: CASTLE.x - 3, z: CASTLE.z - 3, w: 6.5, h: 15 } as const;
export const GATE_AT: V2 = [CASTLE.x + Math.cos(GATE_A) * (WALL.r + 3.5), CASTLE.z + Math.sin(GATE_A) * (WALL.r + 3.5)];
const angDiff = (a: number, b: number) => Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI);

/** Serender (ahşap ambar) ve köy evi: doğu kıyısında */
export const SERENDER: V2 = [22, 40];
export const HOUSE: V2 = [30, 26];

export function walkable(x: number, z: number): boolean {
  if (x < BOUNDS.x0 || x > BOUNDS.x1 || z < BOUNDS.z0 || z > BOUNDS.z1) return false;
  const d = Math.abs(x - riverX(z));
  if (d < RIVER_HALF + 0.6 && !onBridge(x, z)) return false;   // dereye girilmez; yalnız köprüden geçilir
  const dc = Math.hypot(x - CASTLE.x, z - CASTLE.z), a = Math.atan2(z - CASTLE.z, x - CASTLE.x);
  if (dc > WALL.r - 0.4 && dc < WALL.r + WALL.t + 0.4 && angDiff(a, GATE_A) * WALL.r > GATE_HALF * WALL.r - 0.3) return false;   // surdan yalnız kapıdan
  if (Math.abs(x - TOWER.x) < TOWER.w / 2 + 0.3 && Math.abs(z - TOWER.z) < TOWER.w / 2 + 0.3) return false;
  if (Math.hypot(x - SERENDER[0], z - SERENDER[1]) < 2.2) return false;
  if (Math.abs(x - HOUSE[0]) < 4.6 && Math.abs(z - HOUSE[1]) < 3.8) return false;
  return true;
}
/** Kaydırarak yürüme: engelde eksen eksen dener; tek adımda en çok 0,6 m tırmanır */
export function slide(p: V2, dx: number, dz: number): V2 {
  let [x, z] = p;
  if (walkable(x + dx, z) && Math.abs(groundY(x + dx, z) - groundY(x, z)) < 0.6) x += dx;
  if (walkable(x, z + dz) && Math.abs(groundY(x, z + dz) - groundY(x, z)) < 0.6) z += dz;
  return [x, z];
}

/** Patika: serender → köprü → yamaç → kale kapısı (görsel yol gösterici) */
export const PATH: V2[] = [[20, 52], [16, 40], [12, 28], [bridgeX() + BRIDGE.half + 1.5, BRIDGE.z], [bridgeX() - BRIDGE.half - 1.5, BRIDGE.z], [-14, 10], [-22, -2], [-26, -14], GATE_AT];
export function pathDist(x: number, z: number): number {
  let b = Infinity;
  for (let i = 1; i < PATH.length; i++) { const [ax, az] = PATH[i - 1], [bx, bz] = PATH[i], vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))); b = Math.min(b, Math.hypot(x - ax - vx * t, z - az - vz * t)); }
  return b;
}
export const START: { at: V2; yaw: number } = { at: [20, 58], yaw: 0.25 };

/* ---------- izler ---------- */
export interface Source { title: string; url: string }
export interface Spot { id: string; name: string; kicker: string; at: V2; reach: number; text: string; source: Source; mark: V3 }
const SRC = {
  zil: { title: 'Wikipedia — Zilkale', url: 'https://en.wikipedia.org/wiki/Zilkale' },
  kultur: { title: 'Kültür Envanteri — Zilkale', url: 'https://kulturenvanteri.com/en/yer/zilkale/' },
  bridges: { title: 'Wikipedia — Fırtına River bridges', url: 'https://en.wikipedia.org/wiki/F%C4%B1rt%C4%B1na_River_bridges' },
  serender: { title: 'Vikipedi — Serender', url: 'https://tr.wikipedia.org/wiki/Serender' },
};
const mk = (id: string, name: string, kicker: string, at: V2, markY: number, text: string, source: Source, reach = 3.6): Spot => ({ id, name, kicker, at, reach, text, source, mark: [at[0], markY, at[1]] });
export const SPOTS: Spot[] = [
  mk('serender', 'Serender', 'Karadeniz ambarı', [SERENDER[0] - 2.6, SERENDER[1] + 1.2], terrain(SERENDER[0], SERENDER[1]) + 3.2,
    'Serender, mısır ve tahılı nemden ve fareden korumak için ayaklar üstüne yapılan ahşap ambardır. Ayakların tepesindeki yassı taşlar farelerin tırmanmasını engeller.', SRC.serender),
  mk('kopru', 'Tek kemerli taş köprü', 'Fırtına Deresi', [bridgeX(), BRIDGE.z], bridgeDeck(bridgeX()) + 1.6,
    'Fırtına Deresi ve kollarında 20\'den fazla tarihî taş köprü vardır. Bunlardan Şenyuva Köprüsü\'nün kitabesi 1696 ya da 1699 tarihini veriyordu; kitabe 1946 selinde kayboldu. (Oyundaki köprü bu tipte bir köprüdür, birebir kopyası değildir.)', SRC.bridges, 3),
  mk('sur', 'Dış sur', 'Zil Kale', GATE_AT, CASTLE.top + 2.4,
    'Kale, Fırtına Deresi\'ne bakan sarp bir kayalık burnun üzerindedir. Moloz taştan surları yer yer yıkılmış, taşların arası yosun ve likenle dolmuştur.', SRC.kultur),
  mk('burc', 'Ana burç', 'Zil Kale', [TOWER.x + TOWER.w / 2 + 2.2, TOWER.z + TOWER.w / 2 + 2.2], CASTLE.top + 2,
    'Kalenin yapım tarihi kesin bilinmiyor; genellikle 14.–15. yüzyıla tarihlenir ve Trabzon İmparatorluğu dönemiyle ilişkilendirilir. Kale dereden yaklaşık 380 m yüksektedir; oyunda yokuş kısaltıldı.', SRC.zil),
];
export function nearestSpot(x: number, z: number): Spot | null {
  let best: Spot | null = null, bd = Infinity;
  for (const s of SPOTS) { const d = Math.hypot(s.at[0] - x, s.at[1] - z); if (d < s.reach && d < bd) { bd = d; best = s; } }
  return best;
}

/** Sis: bulunan iz sayısına göre görüş uzaklığı (m). Hepsi bulununca vadi açılır. */
export function fogFar(found: number, total = SPOTS.length): number { const k = Math.max(0, Math.min(1, found / total)); return found >= total ? 900 : 36 + k * k * 120; }
