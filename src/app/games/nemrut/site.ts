/**
 * Nemrut Dağı — keşif oyununun dünya modeli (saf; test edilir): yürünebilir alan, incelenebilir nesneler, yazıt parçaları ve görevler.
 * Rehber yok; oyuncu defterindeki görevleri izleyerek zirvede kendi başına dolaşır. Yerleşim terrain.ts çerçevelerinden türetilir.
 * Oyun kurgusu: üç tahtın yazıtında tanrının Pers adı kırılıp düşmüştür; oyuncu parçaları bulup doğru tahta yerleştirir.
 */
import { BATI, DOGU, FIGURES, FRAME, GUARD_S, KUZEY, ROAD_W, ROPE, ROW_S, at, headSpot, local, roadDist, type Figure, type Side, type V2 } from './terrain';
import { GOLDEN, inGolden, type Terrace } from './DynamicLightingSystem';
export type { V2 };
const BODY = 0.35;

/* ---------- yerleşim (teras çerçevelerinde: s = sağ, d = heykellerden uzaklık) ---------- */
export const ALTAR = { s: -1.4, d: 35, hs: 5.35, hd: 5.5 } as const;     // doğu: heykellerin karşısındaki basamaklı sunak
/** Stel sıraları: [başlangıç, bitiş, adet, küçük sunakların kayması (s, d)] */
export interface Row { id: string; f: Side; a: V2; b: V2; n: number; altar: V2 }
export const ROWS: Row[] = [
  { id: 'dogu-kuzey', f: 'dogu', a: [16.6, 5.4], b: [15.2, 23.5], n: 15, altar: [-1.5, 0] },
  { id: 'dogu-guney', f: 'dogu', a: [-15.1, 12], b: [-12.6, 30.5], n: 16, altar: [1.5, 0] },
  { id: 'bati-bati', f: 'bati', a: [-9.3, 16.6], b: [8.7, 16.6], n: 15, altar: [0, -1.7] },
  { id: 'bati-guney', f: 'bati', a: [13.7, 1.5], b: [13.7, 18], n: 14, altar: [-1.7, 0] },
];
/** Kuzey terasındaki boş (işlenmemiş) kumtaşı stelleri */
export const NORTH_ROW = { a: [-29, -82] as V2, b: [37, -90.5] as V2, n: 46 };
export type SteleKind = 'dexiosis' | 'aslan';
export interface Stele { id: string; kind: SteleKind; s: number; w: number; h: number; god?: Figure; name: string }
/** Batı terası, heykellerin solundaki kaide: dört el sıkışma steli ve Aslan Horoskobu (soldan sağa) */
export const WEST_STELAE: Stele[] = [
  { id: 'dex-kommagene', kind: 'dexiosis', s: -24.8, w: 1.5, h: 1.5, god: 'kommagene', name: 'Antiochos ve Kommagene' },
  { id: 'dex-apollon', kind: 'dexiosis', s: -22.5, w: 1.55, h: 2.25, god: 'apollon', name: 'Antiochos ve Apollon-Mithras' },
  { id: 'dex-zeus', kind: 'dexiosis', s: -19.9, w: 2.2, h: 3.05, god: 'zeus', name: 'Antiochos ve Zeus-Oromasdes' },
  { id: 'dex-herakles', kind: 'dexiosis', s: -17.3, w: 1.6, h: 2.5, god: 'herakles', name: 'Antiochos ve Herakles-Artagnes' },
  { id: 'aslan', kind: 'aslan', s: -14.6, w: 2.4, h: 1.8, name: 'Aslan Horoskobu' },
];
export const ROCK_INFO: V2 = [27.6, 103.5];   // başlangıçtaki bilgi tabelası

/* ---------- yürünebilirlik ---------- */
const E_RECT = { s0: -19.5, s1: 19.5, d0: 9.4, d1: 41.5 }, W_RECT = { s0: -27.5, s1: 19.8, d0: -5, d1: 21 };
const inside = (p: V2, r: typeof E_RECT, m = 0) => p[0] > r.s0 + m && p[0] < r.s1 - m && p[1] > r.d0 + m && p[1] < r.d1 - m;
const inPoly = (poly: V2[], x: number, z: number) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, az] = poly[i], [bx, bz] = poly[j]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) c = !c; } return c; };
const rowHit = (r: Row, s: number, d: number) => { const ux = r.b[0] - r.a[0], uz = r.b[1] - r.a[1], L = Math.hypot(ux, uz), t = ((s - r.a[0]) * ux + (d - r.a[1]) * uz) / L, q = ((s - r.a[0]) * uz - (d - r.a[1]) * ux) / L; return t > -0.6 - BODY && t < L + 0.6 + BODY && (Math.abs(q) < 0.45 + BODY || Math.abs(((s - r.a[0] - r.altar[0]) * uz - (d - r.a[1] - r.altar[1]) * ux) / L) < 0.3 + BODY); };
const headHit = (f: Side, x: number, z: number) => FIGURES.some((_, i) => { const h = headSpot(f, i); return Math.hypot(h.x - x, h.z - z) < 1.05 + BODY; });
export function walkable(x: number, z: number): boolean {
  const e = local(DOGU, x, z), w = local(BATI, x, z), E = inside(e, E_RECT), W = inside(w, W_RECT);
  if (!E && !W && roadDist(x, z) > ROAD_W - BODY && !inPoly(KUZEY, x, z)) return false;
  if (e[0] > -20 && e[0] < 20 && e[1] > -8 && e[1] < 9.4 && roadDist(x, z) > ROAD_W - BODY) return false;
  if (E || (e[1] > 0 && e[1] < 42 && Math.abs(e[0]) < 20)) {
    if (e[1] < ROPE.d + BODY && e[0] > ROPE.s0 - BODY && e[0] < 16) return false;
    if (Math.abs(e[0] - ALTAR.s) < ALTAR.hs + BODY && Math.abs(e[1] - ALTAR.d) < ALTAR.hd + BODY) return false;
    if (ROWS.some((r) => r.f === 'dogu' && rowHit(r, ...e)) || headHit('dogu', x, z)) return false;
  }
  if (W) {
    if (w[1] < 2.6 + BODY && Math.abs(w[0]) < 13.2) return false;                         // yıkık taht blokları
    if (w[1] < 0 + BODY && w[0] > -26.4 && w[0] < -12.8) return false;                    // kabartma kaidesi
    if (ROWS.some((r) => r.f === 'bati' && rowHit(r, ...w)) || headHit('bati', x, z)) return false;
    if (WEST_STELAE.some((t) => Math.hypot(w[0] - t.s, w[1] - 4) < 0.4 + BODY)) return false;
  }
  return !(Math.abs(x - ROCK_INFO[0]) < 0.9 + BODY && Math.abs(z - ROCK_INFO[1]) < 0.2 + BODY);
}
export function slide(p: V2, dx: number, dz: number): V2 { let [x, z] = p; if (walkable(x + dx, z)) x += dx; if (walkable(x, z + dz)) z += dz; return [x, z]; }
export type Area = 'dogu' | 'bati' | 'kuzey' | 'guney';
/** Oyuncunun bulunduğu bölüm (görevler ve ses için) */
export function areaAt(x: number, z: number): Area {
  if (inside(local(DOGU, x, z), E_RECT, -1)) return 'dogu';
  if (inside(local(BATI, x, z), W_RECT, -0.5)) return 'bati';
  return x * 0.35 + z < 10 ? 'kuzey' : 'guney';
}
export const AREA_LABEL: Record<Area, string> = { dogu: 'Doğu Terası', bati: 'Batı Terası', kuzey: 'Kuzey Terası', guney: 'Güney yolu' };
export const START = { at: [23.5, 108] as V2, yaw: -0.52 };   // güneydeki ziyaretçi yolunun ucu; yüz merdivenlere

/* ---------- yazıt parçaları (oyun kurgusu) ---------- */
export type Persian = 'oromasdes' | 'mithras' | 'artagnes';
export interface Fragment { id: Persian; at: V2; word: string; clue: string; god: Figure }
export const FRAGMENTS: Fragment[] = [
  { id: 'oromasdes', at: [30, -84], word: 'OROMASDES', god: 'zeus', clue: 'Pers inancının yüce tanrısı Ahura Mazda’nın Yunanca yazılışı. Yunan tanrılarının başıyla eşleşir.' },
  { id: 'mithras', at: [-26, 78.5], word: 'MITHRAS', god: 'apollon', clue: 'Pers ışık ve antlaşma tanrısı; güneşle ilişkilendirilir.' },
  { id: 'artagnes', at: [-79, -21], word: 'ARTAGNES', god: 'herakles', clue: 'Pers zafer tanrısı Verethragna’nın Kommagene’deki adı; güç ve savaşla ilgilidir.' },
];
export const PICK_R = 1.8;
export const nearFragment = (x: number, z: number, have: string[]) => FRAGMENTS.find((f) => !have.includes(f.id) && Math.hypot(f.at[0] - x, f.at[1] - z) < PICK_R) ?? null;
/** Bir tahta hangi Pers adı yerleştirilebilir: doğru eşleşme mi */
export const matches = (fragment: Persian, throne: Figure) => FRAGMENTS.find((f) => f.id === fragment)!.god === throne;

/* ---------- incelenebilir nesneler ---------- */
export type ThingKind = 'taht' | 'bas' | 'stel' | 'aslan' | 'sunak' | 'tumulus' | 'ata' | 'tabela' | 'koruyucu';
export interface Thing { id: string; kind: ThingKind; name: string; at: V2; y: number; reach: number; text: string; god?: Figure; terrace?: Terrace; source: { title: string; url: string } }
const SRC = {
  nemrut: { title: 'Following Hadrian — Mount Nemrut', url: 'https://followinghadrianphotography.com/2019/01/21/mount-nemrut/' },
  unesco: { title: 'UNESCO — Nemrut Dağ', url: 'https://whc.unesco.org/en/list/448/' },
  whe: { title: 'World History Encyclopedia — Exploring Mount Nemrut', url: 'https://www.worldhistory.org/article/1589/' },
  brit: { title: 'Britannica — Nemrut Dağ', url: 'https://www.britannica.com/place/Nemrut-Dag' },
  iranica: { title: 'Encyclopædia Iranica — Nemrud Dagi', url: 'https://iranicaonline.org/articles/nemrud-dagi' },
};
const THRONE_TEXT: Record<Figure, string> = {
  antiochos: 'Kommagene Kralı I. Antiochos (MÖ 1. yüzyıl). Kutsal alanı kendisi için yaptırdı ve kendi heykelini tanrıların arasına koydu. Yazıtları Yunancadır.',
  kommagene: 'Krallığın kendisini temsil eden bereket ve talih tanrıçası (Tykhe). Sıradaki tek kadın figür.',
  zeus: 'Sıranın ortasındaki en büyük taht. Yazıt Yunan Zeus’unu bir Pers tanrısıyla birleştirir; Pers adının bulunduğu parça kırılıp düşmüş.',
  apollon: 'Işık ve güneş tanrısı; yazıtta Helios ve Hermes adları da geçer. Pers adının bulunduğu parça kırılıp düşmüş.',
  herakles: 'Güç kahramanı; yazıtta savaş tanrısı Ares’in adı da geçer. Pers adının bulunduğu parça kırılıp düşmüş.',
};
const HEAD_TEXT: Record<Figure, string> = {
  antiochos: 'Kralın başı. Başlar zamanla gövdelerden düştü; düşüşün nedeni olarak depremler de kasıtlı tahribat da öne sürülür.',
  kommagene: 'Tanrıçanın başı; meyve ve başaklardan bir başlıkla tasvir edilir.',
  zeus: 'Sıranın en büyük başı. Başlar 2–3 m yüksekliğindedir. Doğu terasındaki başın çenesi ve sakalı kırıktır; batıdaki sakalını korur.',
  apollon: 'Sakalsız, genç yüzlü ışık tanrısı.',
  herakles: 'Güç ve savaş tanrısının başı. Burunlardaki hasar kasıtlı tahribatı düşündürür.',
};
export function things(): Thing[] {
  const out: Thing[] = [];
  for (const terrace of ['dogu', 'bati'] as const) {
    FIGURES.forEach((fig, i) => {
      const h = headSpot(terrace, i), f = FRAME[terrace];
      out.push({ id: `taht-${terrace}-${fig.id}`, kind: 'taht', name: `Taht: ${fig.name}`, at: at(f, ROW_S[terrace][i], terrace === 'dogu' ? 15.6 : 3.7), y: 4.5, reach: terrace === 'dogu' ? 3.2 : 2.6, text: THRONE_TEXT[fig.id], god: fig.id, terrace, source: SRC.iranica });
      out.push({ id: `bas-${terrace}-${fig.id}`, kind: 'bas', name: `Baş: ${fig.name}`, at: terrace === 'dogu' ? at(f, ROW_S.dogu[i], 12.2) : [h.x, h.z], y: 1.4, reach: 2.6, text: HEAD_TEXT[fig.id], god: fig.id, terrace, source: SRC.whe });
    });
    out.push({ id: `koruyucu-${terrace}`, kind: 'koruyucu', name: 'Aslan ve kartal', at: terrace === 'dogu' ? at(DOGU, GUARD_S.kartal + 0.9, 11.4) : at(BATI, 11.4, 4.4), y: 2.5, reach: 2.6, text: 'Heykel sırasının iki ucunda birer aslan ve birer kartal durur: aslan yeryüzündeki, kartal gökteki gücün koruyucusu sayılır.', terrace, source: SRC.nemrut });
  }
  for (const t of WEST_STELAE) out.push(t.kind === 'aslan'
    ? { id: t.id, kind: 'aslan', name: t.name, at: at(BATI, t.s, 1.6), y: 1.8, reach: 2.2, terrace: 'bati', source: SRC.iranica, text: 'Yaklaşık 1,75 × 2,40 m’lik kumtaşı levha: aslanın gövdesinde ve çevresinde 19 yıldız, boynunda hilal, sırtının üstünde üç gezegen. Gezegenlerin adları Yunanca yazılıdır: soldan sağa Mars, Merkür, Jüpiter. Hangi geceyi gösterdiği tartışmalıdır; MÖ 109, 62 ve 49 önerilmiştir. Aslı 2003’ten beri koruma altında; burada eski yerinde gösteriliyor.' }
    : { id: t.id, kind: 'stel', name: `El sıkışma: ${t.name}`, at: at(BATI, t.s, 1.6), y: 1.8, reach: 1.7, god: t.god, terrace: 'bati', source: SRC.whe, text: `Kabartmada kral bir tanrıyla el sıkışır (dexiosis): kralın tanrılarla eşit görülme isteğinin bir ifadesi. ${t.id === 'dex-zeus' ? 'Beş levhanın en büyüğü: Zeus tahtında oturur.' : t.id === 'dex-herakles' ? 'Herakles çıplaktır; elinde sopası, kolunda aslan postu vardır.' : 'Bu levhanın kabartması modelde işlenmedi; yalnızca yeri ve biçimi gösteriliyor.'} Asılları 2003’te koruma için kaldırıldı.` });
  out.push(
    { id: 'sunak', kind: 'sunak', name: 'Büyük sunak', at: at(DOGU, ALTAR.s, ALTAR.d - ALTAR.hd - 1.6), y: 2, reach: 4.4, terrace: 'dogu', source: SRC.whe, text: 'Doğu terasında heykellerin karşısında büyük, basamaklı bir sunak bulunur. Batı terasında böyle bir ana sunak yoktur.' },
    { id: 'atalar', kind: 'ata', name: 'Ata stelleri', at: at(DOGU, -9.8, 20), y: 1.5, reach: 4, terrace: 'dogu', source: SRC.brit, text: 'Terasın iki yanında kralın atalarını gösteren kabartmalı steller dizilidir: Antiochos soyunu hem Pers hem Makedon krallarına bağlar. Çoğundan geriye kırık kumtaşı levhalar ve önlerindeki küçük sunaklar kaldı.' },
    { id: 'tumulus', kind: 'tumulus', name: 'Tümülüs', at: [0, -79], y: 14, reach: 8, source: SRC.nemrut, text: 'Yumruk büyüklüğünde kırma kireçtaşından yapay tepe: bugün yaklaşık 50 m yüksekliğinde ve 145 m çapında. Kralın mezarının altında olduğu düşünülür; mezar odası bugüne kadar bulunamadı. Tümülüse çıkmak yasaktır.' },
    { id: 'kuzey-steller', kind: 'ata', name: 'Kuzey terasının stelleri', at: [-14, -80], y: 1.4, reach: 5, source: SRC.nemrut, text: 'Doğu ve batı teraslarını bağlayan tören yolunun kenarındaki kumtaşı levhalar. Üzerlerinde ne yazı ne kabartma var; işlenmeden bırakıldıkları düşünülür.' },
    { id: 'tabela', kind: 'tabela', name: 'Bilgi tabelası', at: [ROCK_INFO[0] - 1.4, ROCK_INFO[1]], y: 1.2, reach: 2.4, source: SRC.unesco, text: 'Nemrut Dağı’nın zirvesi, 2.206 m. Anıt 1881’de Osmanlı için yol araştıran Alman mühendis Karl Sester tarafından yeniden bulundu; 1987’de UNESCO Dünya Mirası Listesi’ne girdi.' },
  );
  return out;
}
let THINGS_CACHE: Thing[] | null = null;
export const THINGS = () => (THINGS_CACHE ??= things());
export function nearestThing(x: number, z: number): Thing | null {
  let best: Thing | null = null, bs = Infinity;
  for (const t of THINGS()) { const d = Math.hypot(t.at[0] - x, t.at[1] - z) / t.reach; if (d < 1 && d < bs) { bs = d; best = t; } }
  return best;
}

/* ---------- Aslan Horoskobu bulmacası: kabartmanın 1890 tarihli levhasında (horoskop.webp) yüzde koordinatları.
 * Gezegenler, hilal ve levhada açıkça seçilen yıldızlar; 19 yıldızın tamamı bu görüntüde seçilmiyor ---------- */
export const HOROSCOPE = {
  stars: [[27.8, 28.3], [23.3, 45.3], [8, 46.2], [37.5, 43.6], [48, 48.8], [54.4, 35.2], [60.7, 50.1], [77.8, 51], [80.4, 24.7], [67.6, 67.7], [33.2, 72.3], [93.8, 76.8]] as V2[],
  planets: [{ id: 'pyroeis', at: [19.8, 19.5] as V2, name: 'Pyroeis (Mars) — Herakles’in' }, { id: 'stilbon', at: [34, 14.7] as V2, name: 'Stilbon (Merkür) — Apollon’un' }, { id: 'phaethon', at: [50.8, 12] as V2, name: 'Phaethon (Jüpiter) — Zeus’un' }],
  moon: [79, 60] as V2,
};
export const hitPlanet = (x: number, y: number, r = 6) => HOROSCOPE.planets.find((p) => Math.hypot(p.at[0] - x, p.at[1] - y) < r) ?? null;

/* ---------- görevler (defter) ---------- */
export interface Progress { area: Area; hour: number; read: string[]; frags: string[]; placed: string[]; planets: string[]; seen: string[]; watched: string[] }
export interface Quest { id: string; title: string; hint: string; done: (p: Progress) => boolean; count?: (p: Progress) => [number, number] }
export const QUESTS: Quest[] = [
  { id: 'safak', title: 'Doğu Terası’nda gün doğumunu izle', hint: `Doğu Terası’na yürü; güneş ${hh(GOLDEN.dogu[0])}–${hh(GOLDEN.dogu[1])} arasında heykelleri aydınlatır.`, done: (p) => p.watched.includes('dogu') },
  { id: 'yazit', title: 'Doğu terasındaki beş tahtın yazıtını oku', hint: 'Heykellerin önüne git, tahtları incele.', done: (p) => FIGURES.every((f) => p.read.includes(f.id)), count: (p) => [FIGURES.filter((f) => p.read.includes(f.id)).length, 5] },
  { id: 'parca', title: 'Kırılıp düşmüş üç yazıt parçasını bul', hint: 'Parçalar zirvenin dört bir yanına dağılmış: kuzey terasında, güney yolunda ve batı terasının kuzeyindeki yolda parlıyorlar.', done: (p) => p.frags.length >= 3, count: (p) => [p.frags.length, 3] },
  { id: 'ad', title: 'Pers adlarını doğru tanrıların tahtına yerleştir', hint: 'Parçayı taşırken doğu terasındaki tahtı incele ve parçayı yerleştir.', done: (p) => p.placed.length >= 3, count: (p) => [p.placed.length, 3] },
  { id: 'horoskop', title: 'Aslan Horoskobu’nda üç gezegeni bul', hint: 'Batı Terası’nda, heykel sırasının solundaki kabartma kaidesinin sağ ucunda.', done: (p) => p.planets.length >= 3, count: (p) => [p.planets.length, 3] },
  { id: 'dexiosis', title: 'Dört el sıkışma stelini incele', hint: 'Batı Terası’nda, Aslan Horoskobu’nun solunda.', done: (p) => WEST_STELAE.filter((s) => s.kind === 'dexiosis').every((s) => p.seen.includes(s.id)), count: (p) => [WEST_STELAE.filter((s) => s.kind === 'dexiosis' && p.seen.includes(s.id)).length, 4] },
  { id: 'gunbatimi', title: 'Batı Terası’nda gün batımını izle', hint: `Batı Terası’nda ${hh(GOLDEN.bati[0])}–${hh(GOLDEN.bati[1])} arasında bekle. Zamanı hızlandırabilirsin.`, done: (p) => p.watched.includes('bati') },
];
function hh(h: number) { const m = Math.round(h * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
/** Gün doğumu/batımı izlendi mi: oyuncu ilgili terasta ve altın saat içinde */
export const watching = (area: Area, hour: number): Terrace | null => (area === 'dogu' && inGolden('dogu', hour) ? 'dogu' : area === 'bati' && inGolden('bati', hour) ? 'bati' : null);
