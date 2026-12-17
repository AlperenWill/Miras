/**
 * Anıtkabir yerleşimi — 1:1 ölçek (1 birim = 1 metre). Saf veri: three.js'e bağımlı değildir, test edilebilir.
 * Yerleşim hava fotoğrafına göre kurulmuştur. Başlangıç noktası Tören Meydanı'nın merkezidir:
 *   +X  mozole (meydanın kısa kenarında, merdiven meydana bakar)
 *   -Z  Aslanlı Yol (uzun kenara dik gelir)
 *   +Z  bayrak direği ve Çankaya yönündeki giriş
 *   -X  İsmet İnönü'nün lahdinin bulunduğu galeri
 * Ana ölçüler bilinen değerlerdir (kaide 72×52 m, sütunlu blok 57,35×41,65 m, yükseklik 17 m, 44 sütun 14,4 m,
 * 42 basamak, meydan 129×84,25 m, Aslanlı Yol 262 m ve 24 aslan, 10 kule). Yapıların konumu yaklaşıktır.
 */
export type V3 = [number, number, number];
export interface Box { pos: V3; size: V3 }
/** Düzlemde dikdörtgen: [x0, z0, x1, z1] */
export type Rect = [number, number, number, number];

export const PLAZA = { w: 129, d: 84.25 };
export const STAIRS = { steps: 42, rise: 0.16, tread: 0.4, width: 40 };
export const PODIUM_H = STAIRS.steps * STAIRS.rise;                  // 6,72 m
export const STAIRS_DEPTH = STAIRS.steps * STAIRS.tread;             // 16,8 m
export const STAIR_X0 = PLAZA.w / 2;                                 // merdivenin başladığı yer
export const TERRACE_X = STAIR_X0 + STAIRS_DEPTH;                    // merdivenin bittiği, terasın başladığı yer

const LEN = 57.35, WID = 41.65;
export const MAUSOLEUM = {
  len: LEN, wid: WID, h: 17, colH: 14.4, colSize: 1.5,
  x: TERRACE_X + 6 + LEN / 2,
  podium: { x0: TERRACE_X, x1: TERRACE_X + 6 + LEN + 8.65, halfW: 26 },   // 72 × 52 m kaide
};
export const FRONT_X = MAUSOLEUM.x - LEN / 2;
const BACK_X = MAUSOLEUM.x + LEN / 2;

/* Şeref Holü ve müze (iç mekânlar): interior.ts */

/** 44 sütun: ön ve arka cephede 8'er (köşeler dahil), yan cephelerde 14'er */
export function mausoleumColumns(): V3[] {
  const out: V3[] = [], hz = WID / 2 - 1, x0 = FRONT_X + 1, x1 = BACK_X - 1, y = PODIUM_H + MAUSOLEUM.colH / 2;
  for (let i = 0; i < 8; i++) { const z = -hz + (i * 2 * hz) / 7; out.push([x0, y, z], [x1, y, z]); }
  for (let i = 1; i <= 14; i++) { const x = x0 + (i * (x1 - x0)) / 15; out.push([x, y, -hz], [x, y, hz]); }
  return out;
}

/** 42 basamak: meydandan mozole terasına (+X yönünde yükselir) */
export function stairSteps(): Box[] {
  const out: Box[] = [];
  for (let i = 0; i < STAIRS.steps; i++) {
    const depth = STAIRS_DEPTH - i * STAIRS.tread;               // her basamak terasa kadar uzanan bir levha
    out.push({ pos: [STAIR_X0 + i * STAIRS.tread + depth / 2, i * STAIRS.rise + STAIRS.rise / 2, 0], size: [depth, STAIRS.rise, STAIRS.width] });
  }
  return out;
}

/** Şeref Holü önünde, kapıyı çerçeveleyen sütun aralıklarının hizasında hazır olda duran iki nöbetçi */

const B_DEPTH = 12;
export const BUILDING_H = 8.5;
const FAR_Z = -(PLAZA.d / 2 + B_DEPTH / 2), NEAR_Z = -FAR_Z, SIDE_X = -(PLAZA.w / 2 + B_DEPTH / 2);
export const LION_ROAD = { length: 262, width: 12, x: -10, startZ: -(PLAZA.d / 2 + B_DEPTH + 2), lions: 24 };

/** Meydanı çevreleyen galerili binalar. portico: sütunlu cephenin baktığı yön */
export function buildings(): { name: string; pos: V3; size: V3; portico: '+z' | '-z' | '+x' }[] {
  const b = (name: string, x0: number, x1: number, z: number, portico: '+z' | '-z') =>
    ({ name, pos: [(x0 + x1) / 2, 0, z] as V3, size: [x1 - x0, BUILDING_H, B_DEPTH] as V3, portico });
  return [
    b('uzak-sol', SIDE_X - B_DEPTH / 2, LION_ROAD.x - 14, FAR_Z, '+z'),
    b('uzak-sag', LION_ROAD.x + 14, 46, FAR_Z, '+z'),
    b('yakin-sol', SIDE_X - B_DEPTH / 2, -14, NEAR_Z, '-z'),
    b('yakin-sag', 14, 62, NEAR_Z, '-z'),
    { name: 'yan', pos: [SIDE_X, 0, 0], size: [B_DEPTH, BUILDING_H, PLAZA.d], portico: '+x' },
  ];
}

/** Açık revak: önde ve içte üç sıra kare paye, dışta büyük açıklıklı arka duvar (gün ışığı içeri girer) */
export const GALLERY = { porch: 4, pillar: 0.9, wall: 0.8, sill: 0.9, lintel: 2.3, slab: 0.8 };
export type GalleryPart = { kind: 'pillar' | 'wall' | 'floor' | 'ceiling'; pos: V3; scale: V3 };
export function gallery(b: ReturnType<typeof buildings>[number]): GalleryPart[] {
  const G = GALLERY, [w, h, d] = b.size, [x, , z] = b.pos, alongX = b.portico !== '+x', sgn = b.portico === '-z' ? -1 : 1;
  const L = alongX ? w : d, D = alongX ? d : w, n = Math.round(L / 5), out: GalleryPart[] = [];
  // yerel (a: bina boyunca, e: derinlik, revak yüzüne doğru +) → dünya
  const put = (kind: GalleryPart['kind'], a: number, y: number, e: number, sa: number, sy: number, se: number) =>
    out.push({ kind, pos: alongX ? [x + a, y, z + sgn * e] : [x + e, y, z + a], scale: alongX ? [sa, sy, se] : [se, sy, sa] });
  const e0 = -D / 2, e1 = D / 2 + G.porch, ec = (e0 + e1) / 2, depth = e1 - e0;
  put('floor', 0, 0.07, ec, L, 0.14, depth);
  put('ceiling', 0, h - G.slab / 2, ec, L + 0.4, G.slab, depth + 0.4);
  const ph = h - G.slab;
  for (const e of [e1 - 0.5, D / 2 - 1.5, -D / 2 + 4.6])           // ön sıra, iki iç sıra
    for (let i = 0; i <= n; i++) put('pillar', -L / 2 + (L * i) / n, ph / 2, e, G.pillar, ph, G.pillar);
  // arka duvar: paye + denizlik + lento; aralar boş
  const ew = e0 + G.wall / 2;
  for (let i = 0; i <= n; i++) put('wall', -L / 2 + (L * i) / n, ph / 2, ew, 1.4, ph, G.wall);
  put('wall', 0, G.sill / 2, ew, L, G.sill, G.wall);
  put('wall', 0, ph - G.lintel / 2, ew, L, G.lintel, G.wall);
  // uç duvarları (kuleye bitişik), revak yüzü açık
  for (const s of [-1, 1]) put('wall', s * (L / 2 - 0.3), ph / 2, (e0 + D / 2 - 1.5) / 2, 0.6, ph, D / 2 - 1.5 - e0);
  return out;
}

export const TOWER = { w: 12, d: 12, h: 11.5, roofH: 4.6 };
/** 10 kule */
export function towers(): { name: string; pos: V3 }[] {
  const roadEnd = LION_ROAD.startZ - LION_ROAD.length;
  return [
    { name: 'İstiklal', pos: [LION_ROAD.x - 16, 0, roadEnd - 8] },
    { name: 'Hürriyet', pos: [LION_ROAD.x + 16, 0, roadEnd - 8] },
    { name: 'Mehmetçik', pos: [LION_ROAD.x - 20, 0, FAR_Z] },
    { name: 'Müdafaa-i Hukuk', pos: [LION_ROAD.x + 20, 0, FAR_Z] },
    { name: 'İnkılap', pos: [SIDE_X, 0, FAR_Z] },
    { name: 'Cumhuriyet', pos: [40, 0, FAR_Z] },
    { name: 'Barış', pos: [SIDE_X, 0, -22] },
    { name: 'Zafer', pos: [SIDE_X, 0, 22] },
    { name: '23 Nisan', pos: [-20, 0, NEAR_Z] },
    { name: 'Misak-ı Millî', pos: [20, 0, NEAR_Z] },
  ];
}

/** 24 aslan: yolun iki yanında 6'şar ortak alt kaide; üstünde her aslanın kendi taş kaidesi, başlar yola dönük, ikişerli */
export const LION_PED = { across: 5.2, along: 7.4 };
export function lionPedestals(): V3[] {
  const out: V3[] = [], n = LION_ROAD.lions / 4, gap = LION_ROAD.length / (n + 1), off = LION_ROAD.width / 2 + 3.4;
  for (let i = 1; i <= n; i++) for (const s of [-1, 1]) out.push([LION_ROAD.x + s * off, 0, LION_ROAD.startZ - i * gap]);
  return out;
}
export function lions(): { pos: V3; rotY: number }[] {
  // yerel +x başın yönü: sol sıradakiler +x'e (yola), sağdakiler -x'e bakar
  return lionPedestals().flatMap((p) => [-1.9, 1.9].map((d) => ({ pos: [p[0], 0.9, p[2] + d] as V3, rotY: p[0] < LION_ROAD.x ? 0 : Math.PI })));
}

export const FLAGPOLE = { pos: [0, 0, PLAZA.d / 2 - 4] as V3, h: 29.53 };
/** İnönü'nün lahdi: meydanın batı kenarındaki binanın revakı altında, meydana bakar */
export const INONU = { pos: [SIDE_X + B_DEPTH / 2 + 8, 0, 0] as V3, stoneX: SIDE_X + B_DEPTH / 2 + 3.5 };   // baş taşı revakın sütun hattında (fotoğraf: Commons "Mausoleum of Ismet Inonu.jpg")

/** Gece yanan aydınlatma direkleri: yol boyunca ve meydanın çevresinde */
export function lamps(): V3[] {
  const out: V3[] = [];
  for (let z = LION_ROAD.startZ - 10; z > LION_ROAD.startZ - LION_ROAD.length; z -= 21.8) for (const s of [-1, 1]) out.push([LION_ROAD.x + s * (LION_ROAD.width / 2 + 5.2), 0, z]);
  const e = GALLERY.porch + 1.5;   // revak ön sırasının meydan tarafında
  for (let x = -54; x <= 54; x += 21.6) out.push([x, 0, -PLAZA.d / 2 + e], [x, 0, PLAZA.d / 2 - e]);
  for (const z of [-28, -10, 10, 28]) out.push([-PLAZA.w / 2 + e, 0, z]);   // z=0'da İnönü'nün kabri
  for (const z of [-24, 24]) out.push([TERRACE_X + 2.5, PODIUM_H, z], [BACK_X + 5, PODIUM_H, z]);
  return out;
}

/* ---------- Yürüme modu: zemin yüksekliği ve çarpışma ---------- */
const P = MAUSOLEUM.podium;
/** (x, z) noktasında yürünen zeminin yüksekliği: meydan 0, merdiven rampa, teras ve hol kaide yüksekliğinde */
export function groundHeight(x: number, z: number): number {
  if (Math.abs(z) <= STAIRS.width / 2 && x >= STAIR_X0 && x < TERRACE_X) return ((x - STAIR_X0) / STAIRS_DEPTH) * PODIUM_H;
  if (x >= P.x0 && x <= P.x1 && Math.abs(z) <= P.halfW) return PODIUM_H;
  return 0;
}
/** Yürürken geçilemeyen dikdörtgenler */
export function walkColliders(): Rect[] {
  const out: Rect[] = [];
  const add = (cx: number, cz: number, w: number, d: number) => out.push([cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2]);
  // revaklar içinden yürünebilir: yalnız payeler, arka duvarın alt kısmı ve uç duvarları engeller
  for (const b of buildings()) for (const g of gallery(b)) if ((g.kind === 'pillar' || g.kind === 'wall') && g.pos[1] - g.scale[1] / 2 < 1.5) add(g.pos[0], g.pos[2], g.scale[0], g.scale[2]);
  for (const t of towers()) add(t.pos[0], t.pos[2], TOWER.w, TOWER.d);
  for (const c of mausoleumColumns()) add(c[0], c[2], MAUSOLEUM.colSize + 0.3, MAUSOLEUM.colSize + 0.3);
  for (const p of lionPedestals()) add(p[0], p[2], LION_PED.across, LION_PED.along);   // aslan kaideleri
  // Şeref Holü duvarları, payeler ve lahit: interior.ts → hallColliders (allColliders ikisini birleştirir)
  add(FLAGPOLE.pos[0], FLAGPOLE.pos[2], 4, 4);
  add(INONU.pos[0], INONU.pos[2], 5.2, 5.8);
  // merdivenin iki yanındaki kabartma duvarları
  for (const s of [-1, 1]) add(STAIR_X0 + STAIRS_DEPTH / 2, s * (STAIRS.width / 2 + 3), STAIRS_DEPTH, 6);
  return out;
}
export const WALK = { eye: 1.7, radius: 0.5, bound: [-200, -360, 190, 150] as Rect, spawn: { x: 20, z: 0, yaw: -Math.PI / 2 }, door: { x: FRONT_X - 2, z: 0, yaw: -Math.PI / 2 } };

/** Ağaçların giremeyeceği alanlar */
export const KEEP_OUT: Rect[] = [
  [SIDE_X - 22, FAR_Z - 22, P.x1 + 26, NEAR_Z + 34],
  [LION_ROAD.x - 13, LION_ROAD.startZ - LION_ROAD.length - 30, LION_ROAD.x + 13, LION_ROAD.startZ + 6],
];
export const isClear = (x: number, z: number) => KEEP_OUT.every(([x0, z0, x1, z1]) => x < x0 || x > x1 || z < z0 || z > z1);

/** Kamera pozları: hedef, uzaklık, yatay açı (azimut) ve dikey açı (kutup) */
export interface Pose { target: V3; distance: number; azimuth: number; polar: number }
const roadMidZ = LION_ROAD.startZ - LION_ROAD.length / 2;
export const POSES: Record<string, Pose> = {
  // fotoğraftaki açı: Çankaya tarafından, mozole sağda
  overview: { target: [25, 0, -25], distance: 330, azimuth: 0.2, polar: 0.92 },
  entrance: { target: [FRONT_X, PODIUM_H + 7, 0], distance: 62, azimuth: -Math.PI / 2 + 0.25, polar: 1.36 },
  mozole: { target: [MAUSOLEUM.x - 8, PODIUM_H + 6, 0], distance: 135, azimuth: -0.75, polar: 1.1 },
  'aslanli-yol': { target: [LION_ROAD.x, 0, roadMidZ + 50], distance: 150, azimuth: 0.35, polar: 1.05 },
  'toren-meydani': { target: [0, 0, 0], distance: 160, azimuth: 0.15, polar: 0.62 },
  muze: { target: [34, 4, FAR_Z], distance: 85, azimuth: 0.4, polar: 1.1 },
  inonu: { target: [SIDE_X, 3, 0], distance: 75, azimuth: Math.PI / 2 - 0.3, polar: 1.1 },
  kuleler: { target: [LION_ROAD.x, 4, LION_ROAD.startZ - LION_ROAD.length - 6], distance: 85, azimuth: 0.5, polar: 1.1 },
  bayrak: { target: [0, 14, FLAGPOLE.pos[2]], distance: 90, azimuth: 0.5, polar: 1.2 },
};
/** Hotspot işaretçilerinin sahnedeki konumu */
export const HOTSPOTS: Record<string, V3> = {
  mozole: [MAUSOLEUM.x, PODIUM_H + MAUSOLEUM.h + 6, 0],
  'aslanli-yol': [LION_ROAD.x, 7, roadMidZ],
  'toren-meydani': [-18, 5, 0],
  muze: [30, BUILDING_H + 6, FAR_Z],
  inonu: [SIDE_X, BUILDING_H + 5, 0],
  kuleler: [LION_ROAD.x, 20, LION_ROAD.startZ - LION_ROAD.length - 8],
  bayrak: [0, FLAGPOLE.h + 6, FLAGPOLE.pos[2]],
};
