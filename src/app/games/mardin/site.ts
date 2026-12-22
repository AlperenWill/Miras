/**
 * Mardin — Zinciriye (Sultan İsa) Medresesi: "Damdan Dama". Saf veri (three.js'siz, test edilir).
 *
 * Eksenler (m): +x doğu, +z güney (ova), −z kuzey (kale); (0,0) alt avlunun ortası, y = 0 avlu zemini. Plan ölçüleri yayımlanmış kat
 * planlarından okundu (≈0,06 m/piksel), yükseklikler fotoğraftan kestirildi: docs/MARDIN.md.
 * Katlar üst üste bindiği için zemin tek bir y(x,z) işlevi değildir: `FLOORS` dikdörtgen döşemelerdir, `floorAt(x,z,y)` oyuncunun
 * bulunduğu yüksekliğe en yakın döşemeyi verir. Aynı liste modeldeki oda boşluklarını da oyar (h: boşluğun yüksekliği), böylece
 * yürünen yerle görünen yer ayrışmaz.
 */
export type V3 = [number, number, number];
export type Tone = 'dis' | 'ic';
export interface Floor {
  id: string; x0: number; x1: number; z0: number; z1: number; y: number;
  /** Eğimli döşeme (merdiven): ax yönünde büyük uçtaki yükseklik */
  y1?: number; ax?: 'x' | 'z';
  /** Modelde oyulacak boşluğun yüksekliği (y'den); yoksa boşluk açılmaz */
  h?: number; tone?: Tone;
  /** Kemerli açıklık: geçiş yönü */
  arch?: 'x' | 'z';
  /** Tavan: beşik (eksen yönü), çapraz tonoz gözleri [nx, nz] */
  vault?: 'x' | 'z' | [number, number];
}
export const Y = { cadde: -9.6, ev: -6, sokak: -2.2, avlu: 0, ust: 5.6, kubbeBati: 7.8, dam: 10.2 } as const;
/** Medresenin dış sınırı ve bölümleri */
export const DIS = { x0: -19.6, x1: 33.7, z0: -14.3, z1: 11.3 };
export const COURT = { x0: -9.8, x1: 9.6, z0: -5.1, z1: 5.1 };
export const REVAK = { z0: 6.4, z1: 10, y: 6.8, n: 5 };
export interface Dome { id: 'bati' | 'dogu'; x: number; z: number; hx: number; hz: number; roof: number; r: number }
export const DOMES: Dome[] = [
  { id: 'bati', x: -14.75, z: 5.85, hx: 3.35, hz: 3.55, roof: Y.kubbeBati, r: 3.35 },
  { id: 'dogu', x: 19.5, z: 5.85, hx: 3.4, hz: 3.55, roof: Y.dam, r: 3.5 },
];
export const DOME_BASE = 3.95;
export const STAR = { x0: 29.3, x1: 32.9, z0: -2.2, z1: 1.1 };
export const PORTAL = { x: 30.85, w: 3.1, z0: 8.9, z1: 11.85, x0: 28.3, x1: 33.7, top: 10.9 };
export const GALLERY = { x0: -9.5, x1: 9.7, z0: -13.3, z1: -10.5, n: 5 };
export const UPCOURT = { x0: 15.2, x1: 25.9, z0: -13, z1: -3.9 };
export const UPARC = { x0: 14.9, x1: 27.7, z0: -3.1, z1: 0.8, n: 3 };
export const ROOFHOLE = { x0: 27.8, x1: 29.7, z0: -9.4, z1: -2.9 };
export const TOMB = { x0: -15.6, x1: -13, z0: -12, z1: -10.7 };
export const POOL = { x0: -1.5, x1: 1.5, z0: -2.6, z1: 1.2 };
export const BEDS = [{ x0: -8.2, x1: -2.6, z0: -3.5, z1: 2.5 }, { x0: 2.6, x1: 8.2, z0: -3.5, z1: 2.5 }];
export const ABBARA = { x0: 6.5, x1: 12.1, z0: 24.5, z1: 28.5, y: -2.4 };
export const STAIR_A = { x0: 8, x1: 10.6, z0: 23, z1: 29 }, STAIR_B = { x0: -12, x1: -9.6, z0: 18.6, z1: 25 }, STAIR_D = { x0: 20.2, x1: 27.1, z0: 11.85, z1: 13.6 };
export const STAIR_W = { x0: -12, x1: -10.6, z0: -2.6, z1: 0.6 };

const bay = (c: { x0: number; x1: number; n: number }, w: number) => Array.from({ length: c.n }, (_, i) => { const d = (c.x1 - c.x0) / c.n, m = c.x0 + d * (i + 0.5); return [m - (d - w) / 2, m + (d - w) / 2] as const; });
const F = (id: string, x0: number, x1: number, z0: number, z1: number, y: number, o: Partial<Floor> = {}): Floor => ({ id, x0, x1, z0, z1, y, ...o });
const oda = (h: number, vault?: Floor['vault']): Partial<Floor> => ({ h, tone: 'ic', vault }), kapi = (h = 2.2): Partial<Floor> => ({ h, tone: 'ic' });
export const FLOORS: Floor[] = [
  // aşağı yol: cadde, ev damları, medrese sokağı
  F('cadde', -30, 40, 29, 37, Y.cadde), F('merdivenA', 8, 10.6, 23, 29, Y.ev, { ax: 'z', y1: Y.cadde }),
  F('ev', -24, -12, 18.6, 29, Y.ev), F('ev', -12, -9.6, 25, 29, Y.ev), F('ev', -9.6, 8, 18.6, 29, Y.ev), F('ev', 8, 10.6, 18.6, 23, Y.ev), F('ev', 10.6, 36, 18.6, 29, Y.ev),
  F('merdivenB', -12, -9.6, 18.6, 25, Y.sokak, { ax: 'z', y1: Y.ev }),
  F('sokak', -24, 36, 13.6, 18.6, Y.sokak), F('sokak', -24, 20.2, 11.3, 13.6, Y.sokak), F('sokak', 33.2, 36, 11.3, 13.6, Y.sokak),
  F('disMerdiven', 20.2, 27.1, 11.85, 13.6, Y.sokak, { ax: 'x', y1: 0 }), F('sahanlik', 27.1, 33.1, 11.85, 13.6, 0),
  // giriş: taç kapı nişi, geçit, yıldız tonozlu düğüm, koridor
  F('nis', 29.3, 32.4, 8.9, 11.85, 0, { h: 8.3, tone: 'dis' }), F('girisKapi', 30.15, 31.55, 8.4, 8.9, 0, kapi(2.5)), F('gecit', 29.8, 32.4, 1.1, 8.4, 0, oda(4.7, 'z')), F('yildiz', 29.3, 32.9, -2.2, 1.1, 0, oda(5)),
  F('koridor', 9.6, 29.3, -2, 1.1, 0, oda(4.7, 'x')),
  F('odaA', 11, 14.1, -13.3, -3.5, 0, oda(4.5, 'z')), F('kapiA', 12, 13.2, -3.5, -2, 0, kapi()), F('odaB', 14.9, 23.7, -7.1, -3.5, 0, oda(4.5, 'x')), F('kapiB', 18.8, 20, -3.5, -2, 0, kapi()), F('odaC', 25, 29.7, -7.1, -3.5, 0, oda(4.5, 'x')), F('kapiC', 26.5, 27.7, -3.5, -2, 0, kapi()),
  // alt avlu, güney revak, eyvan ve yan odalar
  F('avlu', COURT.x0, COURT.x1, COURT.z0, COURT.z1, 0, { h: 99, tone: 'dis' }), F('revak', COURT.x0, COURT.x1, REVAK.z0, REVAK.z1, 0, oda(5.9, [5, 1])),
  ...bay({ x0: COURT.x0, x1: COURT.x1, n: 5 }, 1.1).map(([a, b], i) => F('revakGoz' + i, a, b, COURT.z1, REVAK.z0, 0, { h: 5.3, tone: 'dis', arch: 'z' })),
  F('eyvan', -1.8, 1.7, -13.3, COURT.z0, 0, { h: 5, tone: 'ic', vault: 'z', arch: 'z' }),
  F('yanBati', -9.7, -2.6, -13.3, -6.1, 0, oda(4.7, [2, 2])), F('yanKapiB', -2.6, -1.8, -8.5, -7.3, 0, kapi()), F('yanDogu', 2.5, 9.6, -13.3, -6.1, 0, oda(4.7, [2, 2])), F('yanKapiD', 1.7, 2.5, -8.5, -7.3, 0, kapi()),
  // batı kanadı: hol, Şafii mescidi, oda, merdiven ayağı, türbe
  F('batiKapi', -12.2, COURT.x0, -0.6, 0.6, 0, kapi(2.3)), F('hol', -16.3, -12.2, -2.2, 0.8, 0, oda(4.6, [1, 1])), F('kapiMb', -15.35, -14.15, 0.8, 2.3, 0, kapi()), F('mescitBati', -18.1, -11.4, 2.3, 9.4, 0, { h: Y.kubbeBati, tone: 'ic' }), F('kapiRb', -11.4, COURT.x0, 7.5, 8.7, 0, kapi()),
  F('kapiOb', -14.9, -13.7, -3.3, -2.2, 0, kapi()), F('odaBati', -18, -10.6, -6.5, -3.3, 0, oda(4.6, 'x')), F('kapiMd', -17.9, -16.7, -7.1, -6.5, 0, kapi()), F('ayak', -18, -16.6, -8.5, -7.1, 0, oda(4.6)), F('merdivenKB', -16.6, -10.2, -8.5, -7.1, 0, { ax: 'x', y1: Y.ust, h: 8.2, tone: 'ic' }),
  F('kapiTb', -17.9, -16.7, -9.2, -8.5, 0, kapi()), F('turbe', -18, -10.6, -13.3, -9.2, 0, oda(4.6, [2, 1])),
  // doğu mescidi (Hanefi) ve yan kolları
  F('kapiHn', 18.9, 20.1, 1.1, 2.3, 0, kapi(2.5)), F('mescitDogu', 16.1, 22.9, 2.3, 9.4, 0, { h: Y.dam, tone: 'ic' }), F('kolB', 10.7, 15.4, 2.9, 8.9, 0, oda(5, [1, 1])), F('kolD', 23.6, 28.2, 2.9, 8.9, 0, oda(5, [1, 1])), F('kolKemerB', 15.4, 16.1, 3.7, 8.1, 0, { h: 4.9, tone: 'ic', arch: 'x' }), F('kolKemerD', 22.9, 23.6, 3.7, 8.1, 0, { h: 4.9, tone: 'ic', arch: 'x' }),
  // üst kat: teras, galeri, üst avlu, revak
  F('merdivenKD', 31, 32.6, -9.2, -2.2, Y.ust, { ax: 'z', y1: 0, h: -8.6, tone: 'ic' }), F('ustSahanlik', 27.5, 32.6, -10.6, -9.2, Y.ust, oda(3)), F('ustGecitD', 25.9, 27.5, -10.5, -9.3, Y.ust, kapi(2.4)),
  F('teras', -10.2, 9.7, -9.7, -5.1, Y.ust, { h: 99, tone: 'dis' }), F('galeri', GALLERY.x0, GALLERY.x1, GALLERY.z0, GALLERY.z1, Y.ust, oda(3.7, [5, 1])),
  ...bay(GALLERY, 0.95).map(([a, b], i) => F('galeriGoz' + i, a, b, -10.5, -9.7, Y.ust, { h: 3.3, tone: 'dis', arch: 'z' })),
  F('ustGecit', 9.7, 15.2, -8.5, -6.9, Y.ust, oda(3, 'x')), F('ustAvlu', UPCOURT.x0, UPCOURT.x1, UPCOURT.z0, UPCOURT.z1, Y.ust, { h: 99, tone: 'dis' }), F('ustRevak', UPARC.x0, UPARC.x1, UPARC.z0, UPARC.z1, Y.ust, oda(3.8, [3, 1])),
  ...bay(UPARC, 1).map(([a, b], i) => { const p = Math.max(a, UPCOURT.x0), q = Math.min(b, UPCOURT.x1 + 1.4); return F('ustGoz' + i, p, q, UPCOURT.z1, UPARC.z0, Y.ust, { h: 3.5, tone: 'dis', arch: 'z' }); }),
  // damlar
  F('damMerdiveni', 28, 29.5, -9.2, -2.9, Y.ust, { ax: 'z', y1: Y.dam }),
  F('dam', DIS.x0, DIS.x1, DIS.z0, -13, Y.dam), F('dam', DIS.x0, 15.2, -13, -9.7, Y.dam), F('dam', DIS.x0, -10.2, -9.7, -2.6, Y.dam), F('dam', 9.7, 15.2, -9.7, DIS.z1, Y.dam), F('dam', 15.2, DIS.x1, -2.9, DIS.z1, Y.dam), F('dam', 15.2, ROOFHOLE.x0, -3.9, -2.9, Y.dam), F('dam', 25.9, ROOFHOLE.x0, -13, -3.9, Y.dam), F('dam', ROOFHOLE.x0, ROOFHOLE.x1, -13, ROOFHOLE.z0, Y.dam), F('dam', ROOFHOLE.x1, DIS.x1, -13, -2.9, Y.dam),
  F('merdivenBd', STAIR_W.x0, STAIR_W.x1, STAIR_W.z0, STAIR_W.z1, Y.dam, { ax: 'z', y1: Y.kubbeBati }), F('kubbeDam', DIS.x0, -12, -2.6, DIS.z1, Y.kubbeBati), F('kubbeDam', -12, COURT.x0, 0.6, DIS.z1, Y.kubbeBati),
];
/** Üstünden geçilemeyen kütleler */
export interface Block { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }
const K = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number): Block => ({ x0, x1, z0, z1, y0, y1 });
export const PIERS: [number, number, number, number][] = [[-6.15, -9.7, 0.55, 4.7], [6.05, -9.7, 0.55, 4.7]];
export const BLOCKS: Block[] = [
  ...BEDS.map((b) => K(b.x0, b.x1, b.z0, b.z1, 0, 1)), K(POOL.x0, POOL.x1, POOL.z0, POOL.z1, 0, 1), K(TOMB.x0, TOMB.x1, TOMB.z0, TOMB.z1, 0, 1.6), K(-0.9, 0.8, -13.3, -12.3, 0, 2),
  ...PIERS.map(([x, z, r, h]) => K(x - r, x + r, z - r, z + r, 0, h)), ...DOMES.map((d) => K(d.x - DOME_BASE, d.x + DOME_BASE, d.z - DOME_BASE, d.z + DOME_BASE, d.roof, d.roof + 5)), K(ABBARA.x0, ABBARA.x1, ABBARA.z0, ABBARA.z1, Y.ev + 0.5, ABBARA.y),
];
export const BOUNDS = { x0: -30, x1: 40, z0: -14.3, z1: 37 };
const R = 0.28, TOL = 0.55;
export function yOf(f: Floor, x: number, z: number): number { if (f.y1 === undefined) return f.y; const t = f.ax === 'x' ? (x - f.x0) / (f.x1 - f.x0) : (z - f.z0) / (f.z1 - f.z0); return f.y + (f.y1 - f.y) * Math.min(1, Math.max(0, t)); }
function raw(x: number, z: number, y: number, up: number, down: number): number | null { let b: number | null = null; for (const f of FLOORS) { if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue; const v = yOf(f, x, z); if (v <= y + up && v >= y - down && (b === null || v > b)) b = v; } return b; }
/** y yüksekliğindeki oyuncunun (x,z)'de basabileceği döşeme; duvar dibi, kenar ve kütle içi için null */
export function floorAt(x: number, z: number, y: number, up = TOL, down = TOL): number | null {
  const v = raw(x, z, y, up, down); if (v === null) return null;
  for (const b of BLOCKS) if (x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R && v + 0.9 > b.y0 && v + 0.05 < b.y1) return null;
  for (const [a, c] of [[R, R], [-R, R], [R, -R], [-R, -R]]) if (raw(x + a, z + c, v, 0.75, 0.75) === null) return null;
  return v;
}
/** Bulunulan kattan yürüyüş; engelde duvar boyunca kayar */
export function move(p: V3, dx: number, dz: number): V3 {
  let [x, y, z] = p; const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
  for (let i = 0; i < n; i++) { let f = floorAt(x + dx / n, z, y); if (f !== null) { x += dx / n; y = f; } f = floorAt(x, z + dz / n, y); if (f !== null) { z += dz / n; y = f; } }
  return [x, y, z];
}
/** Sayılan beş kademe */
export const DAMS = [
  { y: Y.ev, ids: ['ev'], text: 'Alttaki evin damındasın; bu dam bir üstteki evin terası.' },
  { y: Y.sokak, ids: ['sokak'], text: 'Medresenin sokağı. Taç kapı doğu uçta, merdivenin üstünde.' },
  { y: Y.ust, ids: ['teras', 'galeri', 'ustAvlu', 'ustRevak'], text: 'Medresenin üst katı: galeri ve teras alt avluya bakar.' },
  { y: Y.dam, ids: ['dam'], text: 'Ana dam: iki dilimli kubbe ve ova karşında.' },
  { y: Y.kubbeBati, ids: ['kubbeDam'], text: 'Batı kubbesinin damı; ana damdan biraz alçak.' },
] as const;
/** Basılan döşemenin kademe sırası (1–5); kademe değilse 0 */
export function damAt(x: number, z: number, y: number): number { for (const f of FLOORS) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1 && Math.abs(yOf(f, x, z) - y) < 0.05) { const i = DAMS.findIndex((d) => (d.ids as readonly string[]).includes(f.id)); if (i >= 0) return i + 1; } return 0; }
/** Krokide gösterilen kat: aşağı yol, avlu katı, üst kat, dam */
export const KATLAR = ['Aşağı yol', 'Avlu katı', 'Üst kat', 'Dam'] as const;
export const katOf = (y: number) => (y < -1.1 ? 0 : y < 2.8 ? 1 : y < 7 ? 2 : 3);

/* ===================== duraklar ===================== */
export interface Source { title: string; url: string }
export interface Spot { id: string; name: string; kicker: string; at: V3; reach: number; text: string; source: Source; mark: V3 }
const SRC = {
  kureEv: { title: 'Küre Ansiklopedisi — Mardin Taş Evleri', url: 'https://kureansiklopedi.com/tr/detay/mardin-tas-evleri-55be6' },
  kureZin: { title: 'Küre Ansiklopedisi — Zinciriye Medresesi', url: 'https://kureansiklopedi.com/tr/detay/zinciriye-medresesi-296e3' },
  wiki: { title: 'Wikipedia — Sultan Isa Medrese', url: 'https://en.wikipedia.org/wiki/Sultan_Isa_Medrese' },
  abbara: { title: 'CNN Türk — Antik kent Mardin\'in gizemli yapıları: abbaralar', url: 'https://www.cnnturk.com/seyahat/antik-kent-mardinin-gizemli-yapilari-abbaralar' },
  makale: { title: 'Çağlayan ve Tanyeli, mimar.ist 2016/1', url: 'https://www.researchgate.net/publication/322520279' },
};
const mk = (id: string, name: string, kicker: string, at: V3, mark: V3, text: string, source: Source, reach = 3.4): Spot => ({ id, name, kicker, at, reach, text, source, mark });
export const SPOTS: Spot[] = [
  mk('taseve', 'Kademe kademe taş evler', 'Kent', [-1, Y.ev, 21.5], [-1, Y.ev + 2, 19.6],
    'Mardin evleri kalenin eteğinden ovaya doğru, yamaca teras teras yerleşir. Evler kademeli dizildiği için her evin damı, bir üstteki evin terası gibi kullanılır. Şimdi bu damın üstünden yukarı tırman.', SRC.kureEv),
  mk('abbara', 'Abbara', 'Geçit', [9.3, Y.cadde, 31], [9.3, -5.1, 29.1],
    'Mardin\'de sokağın üstünü örten, iki yakadaki yapıları birbirine bağlayan tonozlu geçitlere abbara denir. Merdivenli dar sokaklar çoğu yerde bu geçitlerin altından geçer. (Bu abbaranın yeri temsilîdir.)', SRC.abbara),
  mk('tackapi', 'Taç kapı', 'Medrese', [30.8, Y.sokak, 16.4], [30.85, 9.3, 12.3],
    'Medreseyi Artuklu hükümdarı Melik Necmeddin İsa 1385\'te yaptırdı; bu yüzden Sultan İsa Medresesi diye de anılır. Taç kapı güney cephesinin doğu ucundadır: mukarnaslı derin nişi oyma kuşaklar çevirir. Zinciriye adının, Timur istilasından sonra iki kubbe arasına gerilen zincirden geldiği söylenir.', SRC.makale, 3.8),
  mk('yildiz', 'Yıldız tonozlu düğüm', 'Medrese', [31, 0, 0], [31.1, 3.9, -0.55],
    'Taç kapıdan girince önce kısa bir geçit, sonra yıldız tonozlu bu küçük mekân gelir. Yol burada döner: batıdaki uzun tonozlu koridor avluya, kuzeydeki merdiven üst kata çıkar.', SRC.kureZin),
  mk('eyvan', 'Selsebilli eyvan', 'Medrese', [-0.05, 0, -7.4], [-0.05, 2.7, -12.4],
    'Avlunun kuzeyindeki eyvanın dibinden su akar; bugün avludaki havuza iner. Su eskiden güney cephesindeki sokak çeşmesini de beslerdi. Eyvanın iki yanındaki odaların ilk yapıldığında açık revak olduğu düşünülüyor.', SRC.makale),
  mk('mescit', 'Melik İsa\'nın türbesi', 'Medrese', [-16.6, 0, -10.6], [-14.3, 2.1, -11.35],
    'Medreseyi yaptıran Melik İsa\'ya ayrılan türbe, avlu katının kuzeybatı köşesindeki bu sade odadadır. İki kubbenin altında ise birer mescit bulunur: batıdaki Şafiilere, daha büyük olan doğudaki Hanefilere ayrılmıştır. Melik İsa\'nın bir süre burada tutsak kaldığı anlatılır.', SRC.makale),
  mk('kubbe', 'Dilimli kubbeler', 'Dam', [13.4, Y.dam, 4.4], [15.2, Y.dam + 2.4, 5.4],
    'Yapının doğu ve batı uçlarında soğan biçimli, dilimli iki kubbe yükselir. Diplerinde küçük sivri nişler dolanır. Dilimli kubbe Mardin\'in tarihi yapılarında sık görülür.', SRC.kureZin),
  mk('ova', 'Mezopotamya ovası', 'Manzara', [26.6, Y.dam, 10], [26.6, Y.dam + 1.7, 11.4],
    'Damdan güneye bakınca önce aşağı kent ve Ulu Cami\'nin minaresi, arkasında Mezopotamya ovası görünür. Yükseldikçe ovanın pusu açılır ve ufuk uzar.', SRC.kureZin),
];
export const START: { at: V3; yaw: number } = { at: [16.5, Y.cadde, 34.6], yaw: 0.85 };
export function nearestSpot(x: number, z: number, y: number): Spot | null {
  let best: Spot | null = null, bd = Infinity;
  for (const s of SPOTS) { if (Math.abs(s.at[1] - y) > 2.4) continue; const d = Math.hypot(s.at[0] - x, s.at[2] - z); if (d < s.reach && d < bd) { bd = d; best = s; } }
  return best;
}
/** Ova pusunun uzaklığı: yükseldikçe ufuk açılır */
export const hazeFar = (y: number) => 2600 + Math.max(0, y - Y.cadde) * 1500;
