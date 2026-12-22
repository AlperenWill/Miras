/** Diyarbakır Surları — duraklar, dürbün hedefleri ve cephe yerleşimi (saf veri; oyun alanı: world.ts) */
import { HALL, KECI, KECI_IN, MARDIN_S, MK, NUR, NUR_G, NUR_YAZI, TOWERS, UB, YK, bridgeY, floorAt, outward, section, terrain, toWorld, wallOf, wallS, nurAt, type Big, type V2, type V3 } from './world';

export * from './world';

/* ===================== burç cepheleri ===================== */
/** Silindire açılmış cephe fotoğrafı (scripts/diyarbakir/cephe.py): açı aralığı, alt kot ve metre ölçüsü. px: dokunun metre başına 200 pikseli */
export interface Facade { big: Big; a0: number; a1: number; y0: number; w: number; h: number; band: [number, number]; bandW: number }
export const FACADES: Record<Big['id'], Facade> = {
  yedikardes: { big: YK, a0: -0.4315, a1: 0.3294, y0: YK.front + 6.3, w: 10.345, h: 7.765, band: [1.165, 2.34], bandW: 5.45 },
  ulubeden: { big: UB, a0: -0.2653, a1: 0.2313, y0: UB.front + 8.4, w: 6.305, h: 5.025, band: [1.665, 2.635], bandW: 3.075 },
};
/** Burç gövdesinin yarıçapı: yukarı doğru hafifçe daralır (eğim fotoğraftan ölçüldü) */
export const bigR = (b: Big, y: number) => b.r - 0.025 * (y - b.front);
/** a: cepheye bakana göre sağa doğru açı */
export const onBig = (b: Big, a: number, y: number, out = 0): V3 => { const r = bigR(b, y) + out, c = Math.cos(a) * r, s = Math.sin(a) * r; return [b.x + b.nx * c + b.nz * s, y, b.z + b.nz * c - b.nx * s]; };
const facPt = (f: Facade, px: number, py: number): { at: V3; n: V2 } => { const a = f.a0 + (f.a1 - f.a0) * (px / 200 / f.w), y = f.y0 + f.h - py / 200, p = onBig(f.big, a, y, 0.1); const dx = p[0] - f.big.x, dz = p[2] - f.big.z, L = Math.hypot(dx, dz); return { at: p, n: [dx / L, dz / L] }; };

/* ===================== duraklar ===================== */
export interface Source { title: string; url: string }
export interface Spot { id: string; name: string; kicker: string; at: V2; y: number; reach: number; text: string; source: Source; mark: V3 }
const SRC = {
  unesco: { title: 'UNESCO — Diyarbakır Fortress and Hevsel Gardens Cultural Landscape', url: 'https://whc.unesco.org/en/list/1488' },
  kure: { title: 'Küre Ansiklopedisi — Diyarbakır Surları', url: 'https://kureansiklopedi.com/tr/detay/diyarbakir-surlari' },
  yk: { title: 'Wikipedia — Yedi Kardeş Tower', url: 'https://en.wikipedia.org/wiki/Yedi_Karde%C5%9F_Tower' },
  ykv: { title: 'Diyarbakır Valiliği — Yedi Kardeşler Burcu', url: 'https://www.diyarbakir.gov.tr/yedi-kardesler-burcu' },
  nur: { title: 'Diyarbakır Kent ve Tanıtım Portalı — Nur Burcu', url: 'https://diyarbakir.org.tr/mekan/nur-meliksah-burcu/' },
  ub: { title: 'Wikipedia — Ulu Beden Tower', url: 'https://en.wikipedia.org/wiki/Ulu_Beden_Tower' },
  kopru: { title: 'Kültür Envanteri — On Gözlü Köprü, Diyarbakır', url: 'https://kulturenvanteri.com/en/yer/on-gozlu-kopru-diyarbakir/' },
  hevsel: { title: 'Wikipedia — Hevsel Gardens', url: 'https://en.wikipedia.org/wiki/Hevsel_Gardens' },
  keci: { title: 'Hürriyet/AA — Diyarbakır\'ın Keçi Burcu', url: 'https://www.hurriyet.com.tr/yerel-haberler/diyarbakir/diyarbakirin-7-bin-yillik-keci-burcuna-buyuk-ilgi-37000689' },
  sur: { title: 'Wikipedia — Fortifications of Diyarbakır', url: 'https://en.wikipedia.org/wiki/Fortifications_of_Diyarbak%C4%B1r' },
};
const bati = wallOf('bati'), sWalk = wallS(bati, YK.x, YK.z) + 128, walkQ = section(bati, sWalk), wn = outward(bati, sWalk);
const mk = (id: string, name: string, kicker: string, at: V2, mark: V3, text: string, source: Source, reach = 5, y?: number): Spot => { const h = y ?? terrain(...at); return { id, name, kicker, at, y: floorAt(at[0], at[1], h, 1.5, 1.5) ?? h, reach, text, source, mark }; };
const ykF = toWorld(YK, 0, YK.r + 9), ubF = toWorld(UB, 0, UB.r + 8), salon = toWorld(YK, 0, -2.6), mkQ = section(bati, MARDIN_S), kecTop: V2 = [523, 604], KECI_REST: V2 = [510.5, 617], niche = toWorld(YK, 0, HALL.f1 + 1.6);
export const SPOTS: Spot[] = [
  mk('mardinkapi', 'Mardin Kapı', 'Kapı', [396.5, 537], [mkQ.ox, MK.gy + 3.2, mkQ.oz],
    'Surların güney kapısıdır; Mardin yolu buradan başlar. Üstündeki kufi kitabelere göre kapı 909–910 yıllarında Abbasi halifesi Muktedir döneminde yeniden yapıldı. Kapının yanındaki taşlarda yazıların arasına oyulmuş hayvan kabartmaları da görülür. Öteki ana kapılar Dağ Kapı, Urfa Kapı ve Yeni Kapı\'dır.', SRC.kure, 6),
  mk('sur', 'Bazalt surlar', 'Sur', [352, 536], [350, terrain(352, 530) + 3, 524.4],
    'Diyarbakır surları yaklaşık 5,8 km uzunluğundadır ve koyu volkanik bazalttan örülmüştür. Bugünkü biçimini büyük ölçüde Roma döneminde, 349 yılındaki yenileme ve 367–375 arasındaki genişletmeyle aldı. Duvarlar 8–12 m yüksekliğinde, 3–5 m kalınlığındadır. Oyundaki surlar gerçek planın üstünde, bire bir uzunluktadır.', SRC.kure),
  mk('keciburcu', 'Keçi Burcu', 'Burç', kecTop, [521, KECI.top + 1.4, 609],
    'Surların en eski ve en büyük burçlarından biridir; Mardin Kapı\'nın doğusunda, doğal kayalığın üstünde yükselir. Kitabesi 11. yüzyılda, Mervaniler döneminde onarıldığını yazar. Terasından Hevsel Bahçeleri, Dicle ve güneydeki ova bir bakışta görünür.', SRC.sur, 6, KECI.top),
  mk('kecisalon', 'Keçi Burcu\'nun içi', 'İç mekân', KECI_REST, [KECI_REST[0] - 4.6, KECI_IN.y + 2.4, KECI_REST[1] + 6.5],
    'Burcun alt katı büyük bir salondur: kalın bazalt ayakları birbirine bağlayan kemerler tuğladandır. Araştırmacılar burada on bir kemerli bir düzen ve ucunda yuvarlak, kubbeli bir oda anlatır. Burç 1030–1038 arasında Mervani hükümdarı Ebu Nasr Ahmed döneminde yenilendi. (Ayakların oyundaki yeri fotoğraflara göre yaklaşıktır.)', SRC.keci, 5, KECI_IN.y),
  mk('nur', 'Nur (Melikşah) Burcu', 'Burç', [NUR.x + NUR.nx * 19, NUR.z + NUR.nz * 19], nurAt(0, NUR_G + 3.6, 0.3),
    'Büyük Selçuklu sultanı Melikşah\'ın buyruğuyla 1089\'da yapıldı; ustası Urfalı Selame oğlu Muhammed\'dir. Ön yüzünde beş sıra çiçekli kufi yazı vardır. Yazıların çevresinde koşan iki at, gülen iki aslan, karşılıklı iki geyik ve en altta kanatlarını açmış iki kartal görülür. Buradaki yüz gerçek fotoğraftan çıkarıldı.', SRC.nur, 6),
  mk('yedikardes', 'Yedi Kardeş Burcu', 'Burç', ykF, onBig(YK, 0, YK.front + 5, 0.4),
    'Artuklu hükümdarı Melik Salih Mahmud\'un 1208–1209\'da yaptırdığı burcun çapı 27,8 m\'dir. Mimarı Yahya bin İbrahim\'dir. Yazı kuşağının üstünde iki aslan, onların ortasında yukarıda çift başlı kartal durur; kartalın göğsündeki yarık bir mazgaldır. Buradaki kabartmalar gerçek cephe fotoğrafından çıkarıldı.', SRC.yk, 6),
  mk('salon', 'Yedi Kardeş\'in içi', 'İç mekân', salon, [niche[0], HALL.y + 2, niche[1]],
    'Kentten açılan küçük kapı, tuğla tonozla örtülü yüksek bir salona girer. Kapının karşısında iki sütunla üçe bölünmüş bir girinti bulunur; çevredeki hücrelerin mazgalları dışarıyı gözler. Kalın duvarların içi yazın serin kalırdı. (Salonun ölçüleri kaynaklardaki tarife göre yaklaşık kuruldu.)', SRC.ykv, 5, HALL.y),
  mk('burclar', 'Yüze yakın burç', 'Sur yolu', [(walkQ.ox + walkQ.ix) / 2, (walkQ.oz + walkQ.iz) / 2], [walkQ.ox + wn[0] * 0.2, walkQ.y + 1.9, walkQ.oz + wn[1] * 0.2],
    'Sur üstündeki yol burçtan burca uzanır. Kaynaklar dış surda 82, İçkale\'de 19 burç sayar. Burçlar duvardan dışarı taşar; böylece savunanlar duvar dibini yandan da görebilirdi. Buradan bir yanda sur içinin damları, öte yanda Dicle vadisi görünür.', SRC.kure, 5, walkQ.y),
  mk('ulubeden', 'Ulu Beden (Evli Beden) Burcu', 'Burç', ubF, onBig(UB, 0, UB.front + 6, 0.4),
    'Yedi Kardeş ile aynı yıl, 1208–1209\'da, aynı hükümdar için yapıldı; mimarı İbrahim bin Cafer\'dir. Çerçeveli kitabesinin çevresinde çift başlı kartal, insan başlı kanatlı aslan (sfenks), kanatlı aslan, aslan ve boğa kabartmaları vardır. Yedi Kardeş ile arasında kuş uçuşu yaklaşık 420 m vardır; oyunda da öyle.', SRC.ub, 6),
  mk('hevsel', 'Hevsel Bahçeleri', 'Bahçe', [1000, 800], [1000, terrain(1000, 796) + 2.4, 796],
    'Surlarla Dicle arasındaki Hevsel Bahçeleri yaklaşık 700 hektarlık verimli bir tarım alanıdır. Bu yeşil kuşak yüzyıllardır kentin sebze ve meyvesini yetiştirdi. Surlar ve bahçeler 2015\'te birlikte UNESCO Dünya Mirası Listesi\'ne girdi. Buradan bakınca kentin nehirden 70–100 m yüksekteki bazalt düzlüğe neden kurulduğu anlaşılır.', SRC.hevsel, 8),
  mk('kopru', 'On Gözlü Köprü', 'Köprü', [-186, 2645], [-186, bridgeY(-186) + 1.9, 2642.4],
    'Dicle üzerindeki köprü Mervaniler döneminde, 1065 dolaylarında yapıldı; kitabesine göre mimarı Ubeyd oğlu Yusuf\'tur. On kemer gözü vardır, uzunluğu yaklaşık 178 m\'dir. Kentin 2 km kadar güneyindedir; oyunda da gerçek yerinde, gerçek uzunluğundadır.', SRC.kopru, 7, bridgeY(-186)),
];
export const START: { at: V2; yaw: number } = { at: [390, 565], yaw: -0.13 };
export const EYE = 1.62;
/** Duraktan parıltılı ayrıntıya bakış yönü (hızlı ulaşımda kullanılır) */
export const spotYaw = (s: Spot) => Math.atan2(-(s.mark[0] - s.at[0]), -(s.mark[2] - s.at[1]));
export function nearestSpot(x: number, z: number, y: number): Spot | null {
  let best: Spot | null = null, bd = Infinity;
  for (const s of SPOTS) { const d = Math.hypot(s.at[0] - x, s.at[1] - z); if (Math.abs(s.y - y) < 3 && d < s.reach && d < bd) { bd = d; best = s; } }
  return best;
}

/* ===================== dürbün: surdaki kitabe ve kabartmalar ===================== */
export interface Target { id: string; name: string; at: V3; n: V2; max: number; note: string }
/** Doğudaki yuvarlak burcun batı yanı: düz yanda uzun kitabe, kavisin başında hayvanlı kitabe (fotoğraftaki komşuluk). a: yandan öne dönüş açısı */
const mkE = TOWERS.find((q) => q.id === 'mk-dogu')!;
const mkT = (f: number, a: number, y: number, out: number) => { const r = mkE.hw, c = mkE.d - r, s = r * Math.cos(a) + out * Math.cos(a), q = a > 0 ? c + (r + out) * Math.sin(a) : f, [x, z] = toWorld(mkE, s, q), nx = -mkE.nz * Math.cos(a) + mkE.nx * Math.sin(a), nz = mkE.nx * Math.cos(a) + mkE.nz * Math.sin(a); return { at: [x, terrain(x + nx, z + nz) + y, z] as V3, n: [nx, nz] as V2 }; };
/** Nur yüzünün dokusunda piksel (metre başına 200; sol üst köşe: bakana göre 3,9 m sol, yazı altından 4,75 m yukarı) */
const nurPt = (px: number, py: number) => ({ at: nurAt(px / 200 - 3.9, NUR_YAZI + 4.75 - py / 200, 0.1), n: [NUR.nx, NUR.nz] as V2 });
const F1 = FACADES.yedikardes, F2 = FACADES.ulubeden;
export const TARGETS: Target[] = [
  { id: 'mk-kitabe', name: 'Mardin Kapı kufi kitabesi', ...mkT(2.45, 0, 4.9, 0.34), max: 60, note: 'Abbasi, 909–910: Halife Muktedir dönemindeki yenileme' },
  { id: 'mk-hayvan', name: 'Yazılar arasındaki hayvanlar', ...mkT(0, 0.25, 4.6, 0.04), max: 60, note: 'Kufi yazının altında karşılıklı iki hayvan' },
  { id: 'nur-at', name: 'Koşan atlar', ...nurPt(770, 275), max: 60, note: 'Nur Burcu: eyerli, binicisiz iki at' },
  { id: 'nur-aslan', name: 'Gülen aslan', ...nurPt(1412, 405), max: 60, note: 'Nur Burcu: en üst yazı satırının iki ucundaki aslanlardan biri' },
  { id: 'nur-kitabe', name: 'Melikşah kitabesi', ...nurPt(755, 790), max: 60, note: 'Büyük Selçuklu, 1089: çiçekli kufi, beş satır' },
  { id: 'yk-kitabe', name: 'Yedi Kardeş kitabesi', ...facPt(F1, 940, 1230), max: 80, note: 'Artuklu, 1208–1209: Melik Salih Mahmud' },
  { id: 'yk-aslan', name: 'Yedi Kardeş aslanı', ...facPt(F1, 270, 980), max: 80, note: 'Kuşağın üstündeki iki aslandan biri; başı sana dönük' },
  { id: 'yk-kartal', name: 'Yedi Kardeş çift başlı kartalı', ...facPt(F1, 928, 690), max: 80, note: 'Göğsündeki yarık bir mazgal' },
  { id: 'ub-kitabe', name: 'Ulu Beden kitabesi', ...facPt(F2, 645, 600), max: 80, note: 'Artuklu, 1208–1209: üç satırlık çerçeveli yazı' },
  { id: 'ub-kartal', name: 'Ulu Beden kartalı', ...facPt(F2, 645, 305), max: 80, note: 'Dilimli kemerin içinde çift başlı kartal' },
  { id: 'ub-sfenks', name: 'Sfenks', ...facPt(F2, 238, 418), max: 80, note: 'İnsan başlı, kanatlı aslan' },
  { id: 'ub-boga', name: 'Boğa', ...facPt(F2, 1055, 780), max: 80, note: 'Ulu Beden\'in sağ alt çerçevesinde' },
];
export const LENS = { fov: 14, aim: 0.035, hold: 0.7 };
/** Dürbünle bakılan hedef: yüzün önünde, menzil içinde ve bakış yönü hedefe `aim` radyandan yakınsa */
export function aimedTarget(eye: V3, dir: V3, skip: string[] = []): Target | null {
  let best: Target | null = null, ba = LENS.aim;
  for (const t of TARGETS) { if (skip.includes(t.id)) continue;
    const vx = t.at[0] - eye[0], vy = t.at[1] - eye[1], vz = t.at[2] - eye[2], d = Math.hypot(vx, vy, vz);
    if (d > t.max || d < 3 || vx * t.n[0] + vz * t.n[1] > -0.2 * Math.hypot(vx, vz)) continue;   // yüzün arkasından okunmaz
    const a = Math.acos(Math.min(1, (vx * dir[0] + vy * dir[1] + vz * dir[2]) / d)); if (a < ba) { ba = a; best = t; } }
  return best;
}

