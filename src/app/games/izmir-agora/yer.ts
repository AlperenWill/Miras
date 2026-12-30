/** Smyrna Agorası: metin ve görünüm. Model: scripts/blender/yerler/izmir_agora.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'İzmir İl Kültür ve Turizm Müdürlüğü: İzmir Agora', url: 'https://izmir.ktb.gov.tr/EN-240781/izmir-agora.html' };
const K2 = { title: 'Turkish Archaeological News: Agora of Smyrna', url: 'https://turkisharchaeonews.net/object/agora-smyrna' };

const yer: Yer = {
  id: 'izmir-agora', ad: 'Smyrna Agorası', accent: '#a5662c', arka: '#f0ebe1',
  bas: { yaw: 0.85, pitch: 0.02 }, foto: {},
  duraklar: [
    { id: 'avlu', name: 'Pazar meydanı', kicker: 'Agora', at: [10, 1], reach: 8, mark: [14, 2.2, -6], source: K1, text: 'Burası Roma çağında İzmir’in, yani Smyrna’nın devlet agorasıydı. İnsanlar burada toplanır, yöneticiler karar alırdı. Bugün de kentin tam ortasındadır. (Ortadaki sunağın biçimi temsilîdir.)' },
    { id: 'kapi', name: 'Faustina Kapısı', kicker: 'İmparatoriçenin yüzü', at: [20, 31], reach: 8, mark: [17.4, 3.4, 36], source: K2, text: 'Kapının iki kemerli gözü vardır. Birinin tepesinde imparator Marcus Aurelius’un eşi Faustina’nın yüzü durur. MS 178’deki depremden sonra kentin onarılmasına bu imparator yardım etti; kabartma onun ailesine bir teşekkürdür.' },
    { id: 'taslar', name: 'Osmanlı mezar taşları', kicker: 'Namazgâh', at: [27, 7], reach: 7, mark: [31, 2, 5], source: K2, text: 'Agoranın üstü Osmanlı döneminde mezarlık ve açık hava namaz yeriydi; mahallenin adı bu yüzden Namazgâh’tır. Mezarlık, altındaki antik yapıların üstüne ev yapılmasını da engelledi. (Taşların dizilişi temsilîdir.)' },
    { id: 'bazilika', name: 'Bazilika', kicker: '165 × 28 metre', at: [-4, -34.4], y: 0.02, reach: 9, mark: [-4, 2.4, -44], source: K1, text: 'Bazilika o çağda kilise değil, mahkeme ve iş görüşmelerinin yapıldığı kapalı bir salondu. 165 metre uzunluğuyla Roma dünyasının en büyüklerindendir. (Oyunda yarı uzunlukta.)' },
    { id: 'galeri', name: 'Bodrum galerileri', kicker: 'Dört sıra tonoz', at: [6, -35], y: -5.2, reach: 8, mark: [-2, -3.2, -35.4], source: K1, text: 'Bazilikanın altında yan yana dört uzun tonozlu galeri vardır. Bunlar koca salonu taşır, içleri de depo ve dükkân olarak kullanılırdı. (Küpler ve heykeller temsilîdir.)' },
    { id: 'yazi', name: 'Duvar yazıları', kicker: 'İki bin yıllık karalamalar', at: [-10.5, -35.4], y: -5.2, reach: 6, mark: [-13.4, -3.8, -37.4], source: K1, text: 'Galerilerin sıvasında gemiler, bilmeceler, aşk sözleri ve dilekler bulundu. Bunları önemli kişiler değil, sıradan insanlar çizdi. (Buradaki çizim temsilîdir.)' },
    { id: 'stoa', name: 'Batı stoası', kicker: 'Sütunlu gölgelik', at: [-43.4, 6], reach: 9, mark: [-41, 2.6, 0], source: K2, text: 'İki katlı bu uzun, sütunlu gölgelikte insanlar güneşten ve yağmurdan korunarak gezinirdi. Bugün altındaki kat ile üst kattan kalan sütunlar görülür. (Sütunların yeri temsilîdir.)' },
    { id: 'suyolu', name: 'Stoanın altı', kicker: 'Su deposu', at: [-44.6, 10], y: -5.2, reach: 7, mark: [-42.2, -4, 6], source: K2, text: 'Stoanın alt katı da kemerlidir. Roma çağının sonlarına doğru bu kat su deposuna, yani sarnıca çevrildi. Koca bir gölgeliğin altı böylece kente su sakladı. (Kanalın biçimi temsilîdir.)' },
  ],
  giris: { kicker: 'İzmir · Konak', title: 'Smyrna Agorası', intro: 'Meydandan bazilikaya yürü, merdivenle tonozlu galerilere in, su yolunu ve duvar yazılarını bul.', note: 'Bazilikanın ölçüsü, galeriler, kapı ve stoa kaynaklara göredir. Bazilika ve meydan yarı boydadır; sütunların yeri, eşyalar ve çevredeki evler temsilîdir.', cta: 'Meydana gir' },
  gorev: 'Agoranın sekiz durağını gör', son: { title: 'Kentin altındaki kent', text: 'Smyrna’nın meydanını ve yer altındaki galerilerini gezdin.', kal: 'Agorada kal' },
  hava: { sis: '#eadfcd', yakin: 320, uzak: 3400, pozlama: 1.02 },
  ufuk: { sirt: [[4000, 420, '#a3aab0']], taban: -26 },
  insan: [6, 6], ses: { freq: 380, gain: 0.08 },
};
export default yer;
