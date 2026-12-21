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
/**
 * Merdiven (fotoğraf 5, 6, 11): 42 basamak üç kolda. En alttaki kol en geniş ve alçak, meydana taşar, mangal teraslarının önünden geçer;
 * üstünde derin bir sahanlık; orta kol daha dar; ikinci sahanlıkta hitabet kürsüsü; üst kol mozole cephesi genişliğinde.
 * Kolların kenarında eğimle yükselen alçak taş yanaklar vardır. Toplam yükseklik kaide yüksekliğidir (42 × 16 cm).
 */
export const FLIGHTS = { n: [12, 14, 16], halfW: [30, 25, 21.5], landings: [5, 4] };
export const STAIRS = { steps: 42, rise: 0.16, tread: 0.32, width: FLIGHTS.halfW[0] * 2 };
export const PODIUM_H = STAIRS.steps * STAIRS.rise;                  // 6,72 m
const FD = (k: number) => FLIGHTS.n[k] * STAIRS.tread, FH = (k: number) => FLIGHTS.n[k] * STAIRS.rise;
export const STAIRS_DEPTH = FD(0) + FD(1) + FD(2) + FLIGHTS.landings[0] + FLIGHTS.landings[1];   // 22,44 m
export const TERRACE_X = PLAZA.w / 2 + 16.8;                         // merdivenin bittiği, kaidenin başladığı yer
export const STAIR_X0 = TERRACE_X - STAIRS_DEPTH;                    // merdivenin başladığı yer (alt kol meydana taşar)
/** k. kolun başladığı x (k = 0, 1, 2; 3 = teras) */
export const flightX0 = (k: number) => { let x = STAIR_X0; for (let j = 0; j < k; j++) x += FD(j) + (j < 2 ? FLIGHTS.landings[j] : 0); return x; };
/** k. sahanlığın yüksekliği (k = 1, 2; 3 = kaide) */
export const landingY = (k: number) => { let y = 0; for (let j = 0; j < k; j++) y += FH(j); return y; };
/** k. kolun derinliği */
export const flightDepth = FD;
/** Hitabet kürsüsü: ikinci sahanlığın arkasında, üst kolun önünde (fotoğraf 6) */
/** Hitabet kürsüsü (fotoğraf 6): üst kolun önüne taşan blok merdivenle bütündür; gövde üst kolun içine gömülür,
 *  üst levhası (h + 0,16) üst kolun 11. basamağıyla aynı hizada, arkadan merdiven doğrudan kürsünün üstüne iner.
 *  back: kürsü üstünün basamakla birleştiği x; walk: yürüyüşte üstüne basılabilen arka şerit başlangıcı */
const KU_STEPS = 10;
export const KURSU = { x0: flightX0(2) - 2.6, x1: flightX0(2), back: flightX0(2) + KU_STEPS * 0.32, walk: flightX0(2) + KU_STEPS * 0.32 - 0.65, y: landingY(2), h: 1.6, top: landingY(2) + (KU_STEPS + 1) * 0.16, halfW: 6.5 };
/** Fotoğraf 5/11: orta ve üst kolun iki yanında kaideye kadar uzanan yüksek traverten teras; üstünde cepheye paralel beşer mangal */
export const BRAZIER_WALL = { x0: flightX0(1), x1: TERRACE_X, z0: FLIGHTS.halfW[1] + 0.2, z1: PLAZA.d / 2 - 2.5, h: PODIUM_H - 0.5 };

const LEN = 57.35, WID = 41.65;
export const MAUSOLEUM = {
  len: LEN, wid: WID, h: 17, colH: 14.4, colSize: 1.5,
  x: TERRACE_X + 6 + LEN / 2,
  podium: { x0: TERRACE_X, x1: TERRACE_X + 6 + LEN + 8.65, halfW: 26 },   // 72 × 52 m kaide
};
export const FRONT_X = MAUSOLEUM.x - LEN / 2;
const BACK_X = MAUSOLEUM.x + LEN / 2;

/* Şeref Holü ve müze (iç mekânlar): interior.ts */

/** ortadaki iki sütunun eksen aralığı (temsilî; kaynak yalnız "daha geniş" der) */
const MID_GAP = 6.7;
/** 44 sütun: ön ve arka cephede 8'er (köşeler dahil), yan cephelerde 14'er */
export function mausoleumColumns(): V3[] {
  const out: V3[] = [], hz = WID / 2 - 1, x0 = FRONT_X + 1, x1 = BACK_X - 1, y = PODIUM_H + MAUSOLEUM.colH / 2;
  // ön ve arka cephede ortadaki aralık ötekilerden geniştir: ana girişi ve lahdin eksenini vurgular
  const step = (2 * hz - MID_GAP) / 6;
  for (let i = 0; i < 8; i++) { const z = i < 4 ? -hz + i * step : hz - (7 - i) * step; out.push([x0, y, z], [x1, y, z]); }
  for (let i = 1; i <= 14; i++) { const x = x0 + (i * (x1 - x0)) / 15; out.push([x, y, -hz], [x, y, hz]); }
  return out;
}

/** 42 basamak: meydandan mozole terasına (+X yönünde yükselir); her basamak terasa kadar uzanan, kolun genişliğinde bir levha */
export function stairSteps(): Box[] {
  const out: Box[] = [];
  let y = 0;
  for (let k = 0; k < 3; k++) for (let i = 0; i < FLIGHTS.n[k]; i++, y += STAIRS.rise) {
    const x = flightX0(k) + i * STAIRS.tread, depth = TERRACE_X - x;
    out.push({ pos: [x + depth / 2, y + STAIRS.rise / 2, 0], size: [depth, STAIRS.rise, FLIGHTS.halfW[k] * 2] });
  }
  return out;
}
/** Merdivenin ortasında (z=0) x noktasındaki yükseklik: kollarda rampa, sahanlıkta düz */
function stairProfile(x: number): number {
  for (let k = 0; k < 3; k++) {
    const x0 = flightX0(k);
    if (x < x0) return landingY(k);
    if (x < x0 + FD(k)) return landingY(k) + ((x - x0) / FD(k)) * FH(k);
  }
  return PODIUM_H;
}

/** Şeref Holü önünde, kapıyı çerçeveleyen sütun aralıklarının hizasında hazır olda duran iki nöbetçi */

const B_DEPTH = 12;
export const BUILDING_H = 8.5;
const FAR_Z = -(PLAZA.d / 2 + B_DEPTH / 2), NEAR_Z = -FAR_Z, SIDE_X = -(PLAZA.w / 2 + B_DEPTH / 2);
/** uzun kenardaki binaların mozole tarafındaki ucu */
const WING_X1 = 62;
export const LION_ROAD = { length: 262, width: 12.8, x: 0,   // fotoğraf 11: uzun kenarın tam ortasından girer
  startZ: -(PLAZA.d / 2 + B_DEPTH + 2), lions: 24 };

/** Meydanı çevreleyen galerili binalar. portico: sütunlu cephenin baktığı yön */
export function buildings(): { name: string; pos: V3; size: V3; portico: '+z' | '-z' | '+x' }[] {
  const b = (name: string, x0: number, x1: number, z: number, portico: '+z' | '-z') =>
    ({ name, pos: [(x0 + x1) / 2, 0, z] as V3, size: [x1 - x0, BUILDING_H, B_DEPTH] as V3, portico });
  return [
    b('uzak-sol', SIDE_X - B_DEPTH / 2, LION_ROAD.x - 14, FAR_Z, '+z'),
    b('uzak-sag', LION_ROAD.x + 14, WING_X1, FAR_Z, '+z'),
    b('yakin-sol', SIDE_X - B_DEPTH / 2, -14, NEAR_Z, '-z'),
    b('yakin-sag', 14, WING_X1, NEAR_Z, '-z'),
    { name: 'yan', pos: [SIDE_X, 0, 0], size: [B_DEPTH, BUILDING_H, PLAZA.d], portico: '+x' },
  ];
}

/**
 * Revak (fotoğraf 5): kapalı bina gövdesinin önünde tek sıra iri kare paye, 4 m'lik koridor.
 * Bina içi yapılmaz: gövde dolu kutu, koridor duvarında beyaz çerçeveli parmaklıklı cam pencereler,
 * tavanda kilim desenli panolar, zeminde paye aralarında koyu taş levhalar. Dış cephede küçük pencereler.
 */
export const GALLERY = { porch: 4, pillar: 1.15, slab: 0.8, win: [1.5, 3.6] as [number, number], winY: 2.55, outWin: [1.1, 1.7] as [number, number], outWinY: 5.2 };
export type GalleryPart = { kind: 'pillar' | 'floor' | 'ceiling' | 'window' | 'sill' | 'panel' | 'mat'; pos: V3; scale: V3; rotY?: number };
export function gallery(b: ReturnType<typeof buildings>[number]): GalleryPart[] {
  const G = GALLERY, [w, h, d] = b.size, [x, , z] = b.pos, alongX = b.portico !== '+x', sgn = b.portico === '-z' ? -1 : 1;
  const L = alongX ? w : d, D = alongX ? d : w, n = Math.round(L / 5), bay = L / n, out: GalleryPart[] = [];
  // revak yüzüne (+e) bakan düzlemlerin dönüşü
  const face = b.portico === '+z' ? 0 : b.portico === '-z' ? Math.PI : Math.PI / 2;
  // yerel (a: bina boyunca, e: derinlik, revak yüzüne doğru +) → dünya. rotY verilirse ölçek yerel (düzlem) eksenlerinde kalır.
  const put = (kind: GalleryPart['kind'], a: number, y: number, e: number, sa: number, sy: number, se: number, rotY?: number) =>
    out.push(rotY === undefined
      ? { kind, pos: alongX ? [x + a, y, z + sgn * e] : [x + e, y, z + a], scale: alongX ? [sa, sy, se] : [se, sy, sa] }
      : { kind, pos: alongX ? [x + a, y, z + sgn * e] : [x + e, y, z + a], scale: [sa, sy, se], rotY });
  const e0 = D / 2, e1 = D / 2 + G.porch, ec = (e0 + e1) / 2;
  put('floor', 0, 0.07, ec, L, 0.14, G.porch);
  put('ceiling', 0, h - G.slab / 2, ec, L + 0.4, G.slab, G.porch + 0.4);
  const ph = h - G.slab;
  for (let i = 0; i <= n; i++) put('pillar', -L / 2 + bay * i, ph / 2, e1 - G.pillar / 2 - 0.1, G.pillar, ph, G.pillar);
  for (let i = 0; i < n; i++) {
    const a = -L / 2 + bay * (i + 0.5);
    put('window', a, G.winY, e0 + 0.045, G.win[0], G.win[1], 1, face);                      // koridor penceresi
    put('sill', a, G.winY, e0 + 0.01, G.win[0] + 0.1, G.win[1] + 0.1, 0.06);                  // duvardan az taşan mermer söve
    put('window', a, G.outWinY, -e0 - 0.02, G.outWin[0], G.outWin[1], 1, face + Math.PI);    // dış cephe
    put('panel', a, ph - 0.01, ec, bay - 0.7, 1, G.porch - 0.7, alongX ? 0 : Math.PI / 2);    // tavan kilimi
    put('mat', a, 0.15, ec, bay - G.pillar - 0.6, 0.02, 2.1);                                  // koyu taş levha
  }
  return out;
}

export const TOWER = { w: 12, d: 12, h: 11.5, roofH: 4.6 };
/**
 * 10 kule. Yerleri Kültür ve Turizm Bakanlığı'nın gezi anlatımına ve Vikipedi'deki yerleşim planına göre (docs/ANITKABIR-IC.md):
 * meydanın dört köşesinde Zafer, Barış (İnönü'nün lahdinin iki yanı), İnkılap ve Cumhuriyet (mozolenin iki yanı);
 * Aslanlı Yol'un meydana açıldığı yerde sağda Mehmetçik, solda Müdafaa-i Hukuk; bayrak direğinin iki yanında 23 Nisan ve Misak-ı Millî.
 */
export function towers(): { name: string; pos: V3; h?: number }[] {
  const roadEnd = LION_ROAD.startZ - LION_ROAD.length;
  return [
    { name: 'İstiklal', pos: [LION_ROAD.x - 16, 0, roadEnd - 8], h: 7.2 }   /* tek başına duran iki kule resmî yükseklikte (7,20 m) */,
    { name: 'Hürriyet', pos: [LION_ROAD.x + 16, 0, roadEnd - 8], h: 7.2 },
    { name: 'Mehmetçik', pos: [LION_ROAD.x - 20, 0, FAR_Z] },
    { name: 'Müdafaa-i Hukuk', pos: [LION_ROAD.x + 20, 0, FAR_Z] },
    { name: 'Zafer', pos: [SIDE_X, 0, FAR_Z] },
    { name: 'Barış', pos: [SIDE_X, 0, NEAR_Z] },
    { name: 'İnkılap', pos: [WING_X1 - 6, 0, NEAR_Z] },
    { name: 'Cumhuriyet', pos: [WING_X1 - 6, 0, FAR_Z] },
    { name: '23 Nisan', pos: [-20, 0, NEAR_Z] },
    { name: 'Misak-ı Millî', pos: [20, 0, NEAR_Z] },
  ];
}

/** 24 aslan: yolun iki yanında 12'şer, ikişerli gruplar hâlinde; her aslan kendi iki basamaklı kaidesinde, başı yola dönük */
export const LION_PED = { across: 5.2, along: 4.2 };
/** bir çiftteki iki aslanın ve ardışık çiftlerin eksen aralığı (çift aralığı fotoğraftan tahmin) */
export const LION_PAIR = 6.2;
const LION_GAP = LION_ROAD.length / (LION_ROAD.lions / 4 + 1);
export function lionPedestals(): V3[] {
  const out: V3[] = [], n = LION_ROAD.lions / 4, off = LION_ROAD.width / 2 + 3.4;
  for (let i = 1; i <= n; i++) for (const k of [-0.5, 0.5]) for (const s of [-1, 1]) out.push([LION_ROAD.x + s * off, 0, LION_ROAD.startZ - i * LION_GAP + k * LION_PAIR]);
  return out;
}
export function lions(): { pos: V3; rotY: number }[] {
  // yerel +x başın yönü: sol sıradakiler +x'e (yola), sağdakiler -x'e bakar
  return lionPedestals().map((p) => ({ pos: [p[0], 0.9, p[2]] as V3, rotY: p[0] < LION_ROAD.x ? 0 : Math.PI }));
}

const ROAD_END = LION_ROAD.startZ - LION_ROAD.length;
/**
 * Heykel grupları (Hüseyin Özkan): İstiklal Kulesi'nin önünde üç kadın, Hürriyet Kulesi'nin önünde üç erkek; yüzleri yola dönük.
 * Konum ve yön fotoğraflardan (kule kapısının yol tarafında, kulenin köşesinde); figür boyu 3,3 m ve kaide ölçüsü fotoğraftan tahmin.
 */
export const STATUE_PED = { across: 2.4, along: 4.4, h: 1.25 };
export const STATUES: { id: 'kadinlar' | 'erkekler'; pos: V3; rotY: number }[] = [
  { id: 'kadinlar', pos: [LION_ROAD.x - 8.6, STATUE_PED.h + 0.15, ROAD_END - 3.4], rotY: Math.PI / 2 },
  { id: 'erkekler', pos: [LION_ROAD.x + 8.6, STATUE_PED.h + 0.15, ROAD_END - 3.4], rotY: -Math.PI / 2 },
];
/** Aslanlı Yol'un başındaki 26 basamaklı geniş merdiven (sayı resmî sayfadan; basamak ölçüsü ve genişlik tahmin). z0: üst kenar, dışarı doğru iner */
export const ENTRY = { steps: 26, rise: 0.15, tread: 0.36, halfW: 14, z0: ROAD_END - 15 };
export const ENTRY_DROP = ENTRY.steps * ENTRY.rise, ENTRY_Z1 = ENTRY.z0 - ENTRY.steps * ENTRY.tread;
/** girişin önündeki çukur arazinin sınırı (çim zeminde bu dikdörtgen açık bırakılır) */
export const ENTRY_HOLLOW: Rect = [LION_ROAD.x - 48, ENTRY_Z1 - 62, LION_ROAD.x + 48, ENTRY.z0];

export const FLAGPOLE = { pos: [0, 0, PLAZA.d / 2 - 4] as V3, h: 29.53 };
/** İnönü'nün lahdi: meydanın batı kenarındaki binanın revakı altında, meydana bakar */
export const INONU = { pos: [SIDE_X + B_DEPTH / 2 + 8, 0, 0] as V3, stoneX: SIDE_X + B_DEPTH / 2 + 3.5 };   // baş taşı revakın sütun hattında (fotoğraf: Commons "Mausoleum of Ismet Inonu.jpg")

/** Gece zemine vuran ışık havuzları: yol boyunca ve meydanın çevresinde. Direk çizilmez: fotoğraflarda ne yolda ne meydanda direk var */
export function lamps(): V3[] {
  const out: V3[] = [];
  for (let i = 0; i <= LION_ROAD.lions / 4; i++) for (const k of [0.32, 0.68]) for (const s of [-1, 1]) {   // direkler aslan çiftlerinin arasında
    const z = LION_ROAD.startZ - (i + k) * LION_GAP;
    out.push([LION_ROAD.x + s * (LION_ROAD.width / 2 + 5.2), 0, z]);
  }
  const e = GALLERY.porch + 1.5;   // revak ön sırasının meydan tarafında
  for (let x = -54; x <= 54; x += 21.6) out.push([x, 0, -PLAZA.d / 2 + e], [x, 0, PLAZA.d / 2 - e]);
  for (const z of [-28, -10, 10, 28]) out.push([-PLAZA.w / 2 + e, 0, z]);   // z=0'da İnönü'nün kabri
  return out;
}

/* ---------- Yürüme modu: zemin yüksekliği ve çarpışma ---------- */
const P = MAUSOLEUM.podium;
/** (x, z) noktasında yürünen zeminin yüksekliği: meydan 0, merdiven rampa, teras ve hol kaide yüksekliğinde */
export function groundHeight(x: number, z: number): number {
  const az = Math.abs(z);
  if (az <= STAIRS.width / 2 && x >= STAIR_X0 && x < TERRACE_X) {
    const cap = az <= FLIGHTS.halfW[2] ? PODIUM_H : az <= FLIGHTS.halfW[1] ? landingY(2) : landingY(1);   // daralan kolların yanı sahanlık hizasında kalır
    const st = Math.min(stairProfile(x), cap);
    return az <= KURSU.halfW && x >= KURSU.walk && x <= KURSU.back + STAIRS.tread ? Math.max(st, KURSU.top) : st;   // kürsünün arka kenarı
  }
  if (x >= P.x0 && x <= P.x1 && az <= P.halfW) return PODIUM_H;
  return terrainHeight(x, z);
}
const smooth = (a: number, b: number, t: number) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Kaidenin yanları ve arkası Rasattepe'nin sırtı: çimenli toprak kaideye doğru yükselir, kaidenin üst bandı açıkta kalır (fotoğraf 5) */
export const MOUND = { h: 1.2, flat: 4, slope: 34 };
export function terrainHeight(x: number, z: number): number {
  if (z < ENTRY.z0) {   // Aslanlı Yol girişinin önü: merdivenle birlikte alçalır, yanlarda ve uzakta düzlüğe döner
    const t = Math.min(1, (ENTRY.z0 - z) / (ENTRY.z0 - ENTRY_Z1)), ax = Math.abs(x - LION_ROAD.x);
    return -ENTRY_DROP * t * (1 - smooth(ENTRY.halfW + 4, 46, ax)) * (1 - smooth(20, 60, ENTRY_Z1 - z));
  }
  const dx = Math.max(P.x0 - x, 0, x - P.x1), dz = Math.max(Math.abs(z) - P.halfW, 0), d = Math.hypot(dx, dz);
  const front = smooth(TERRACE_X - 8, TERRACE_X + 5, x);   // meydan ve mangal terasları önünde düz
  return MOUND.h * front * (1 - smooth(MOUND.flat, MOUND.flat + MOUND.slope, d));
}
/** Yürürken geçilemeyen dikdörtgenler */
export function walkColliders(): Rect[] {
  const out: Rect[] = [];
  const add = (cx: number, cz: number, w: number, d: number) => out.push([cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2]);
  // bina gövdeleri dolu; revak koridorunda yalnız payeler engeller
  for (const b of buildings()) {
    add(b.pos[0], b.pos[2], b.size[0], b.size[2]);
    for (const g of gallery(b)) if (g.kind === 'pillar') add(g.pos[0], g.pos[2], g.scale[0], g.scale[2]);
  }
  for (const t of towers()) add(t.pos[0], t.pos[2], TOWER.w, TOWER.d);
  { const W = BRAZIER_WALL; for (const sg of [-1, 1]) add((W.x0 + W.x1) / 2, sg * (W.z0 + W.z1) / 2, W.x1 - W.x0, W.z1 - W.z0); }
  for (const c of mausoleumColumns()) add(c[0], c[2], MAUSOLEUM.colSize + 0.3, MAUSOLEUM.colSize + 0.3);
  for (const s of STATUES) add(s.pos[0], s.pos[2], STATUE_PED.across, STATUE_PED.along);
  for (const s of [-1, 1]) add(LION_ROAD.x + s * (ENTRY.halfW + 0.45), (ENTRY.z0 + ENTRY_Z1) / 2, 0.9, ENTRY.z0 - ENTRY_Z1);   // merdiven yan duvarları
  for (const p of lionPedestals()) add(p[0], p[2], LION_PED.across, LION_PED.along);   // aslan kaideleri
  // Şeref Holü duvarları, payeler ve lahit: interior.ts → hallColliders (allColliders ikisini birleştirir)
  add(FLAGPOLE.pos[0], FLAGPOLE.pos[2], 4, 4);
  add(INONU.pos[0], INONU.pos[2], 5.2, 5.8);
  add((KURSU.x0 + KURSU.walk) / 2, 0, KURSU.walk - KURSU.x0, KURSU.halfW * 2);   // hitabet kürsüsü (arka şeridine üstten basılır)
  return out;
}
export const WALK = { eye: 1.7, radius: 0.5, bound: [-200, -360, 190, 150] as Rect, spawn: { x: 20, z: 0, yaw: -Math.PI / 2 }, door: { x: FRONT_X - 2, z: 0, yaw: -Math.PI / 2 } };

/** Ağaçların giremeyeceği alanlar */
export const KEEP_OUT: Rect[] = [
  ENTRY_HOLLOW,
  [SIDE_X - 22, FAR_Z - 22, P.x1 + 26, NEAR_Z + 34],
  [LION_ROAD.x - 32, LION_ROAD.startZ - LION_ROAD.length - 30, LION_ROAD.x + 32, LION_ROAD.startZ + 6],   // fotoğraf 3: yolun iki yanı açık çimen
];
export const isClear = (x: number, z: number) => KEEP_OUT.every(([x0, z0, x1, z1]) => x < x0 || x > x1 || z < z0 || z > z1);

/** Kamera pozları: hedef, uzaklık, yatay açı (azimut) ve dikey açı (kutup) */
export interface Pose { target: V3; distance: number; azimuth: number; polar: number }
const roadMidZ = LION_ROAD.startZ - LION_ROAD.length / 2;
export const POSES: Record<string, Pose> = {
  // fotoğraftaki açı: Çankaya tarafından, mozole sağda
  overview: { target: [22, 4, -18], distance: 250, azimuth: -Math.PI / 2 + 0.2, polar: 1.0 },   // fotoğraf 1/7: anıt önden, meydan tarafından
  entrance: { target: [FRONT_X, PODIUM_H + 7, 0], distance: 62, azimuth: -Math.PI / 2 + 0.25, polar: 1.36 },
  mozole: { target: [MAUSOLEUM.x - 8, PODIUM_H + 6, 0], distance: 135, azimuth: -0.75, polar: 1.1 },
  'aslanli-yol': { target: [LION_ROAD.x, 0, roadMidZ + 50], distance: 150, azimuth: 0.35, polar: 1.05 },
  'toren-meydani': { target: [0, 0, 0], distance: 160, azimuth: 0.15, polar: 0.62 },
  muze: { target: [34, 4, NEAR_Z], distance: 85, azimuth: Math.PI - 0.4, polar: 1.1 },
  inonu: { target: [SIDE_X, 3, 0], distance: 75, azimuth: Math.PI / 2 - 0.3, polar: 1.1 },
  kuleler: { target: [LION_ROAD.x, 4, LION_ROAD.startZ - LION_ROAD.length - 6], distance: 85, azimuth: 0.5, polar: 1.1 },
  bayrak: { target: [0, 14, FLAGPOLE.pos[2]], distance: 90, azimuth: 0.5, polar: 1.2 },
};
/** Hotspot işaretçilerinin sahnedeki konumu */
export const HOTSPOTS: Record<string, V3> = {
  mozole: [MAUSOLEUM.x, PODIUM_H + MAUSOLEUM.h + 6, 0],
  'aslanli-yol': [LION_ROAD.x, 7, roadMidZ],
  'toren-meydani': [-18, 5, 0],
  muze: [30, BUILDING_H + 6, NEAR_Z],
  inonu: [SIDE_X, BUILDING_H + 5, 0],
  kuleler: [LION_ROAD.x, 20, LION_ROAD.startZ - LION_ROAD.length - 8],
  bayrak: [0, FLAGPOLE.h + 6, FLAGPOLE.pos[2]],
};
