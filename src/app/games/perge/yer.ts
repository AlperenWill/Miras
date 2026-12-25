/** Perge: metin ve görünüm. Model: scripts/blender/yerler/perge.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Türkiye Müzeleri: Perge Örenyeri', url: 'https://muze.gov.tr/muze-detay?SectionId=PRG01&DistId=PRG' };
const K2 = { title: 'Türkiye Turizm Ansiklopedisi: Perge Örenyeri', url: 'https://turkiyeturizmansiklopedisi.com/perge-orenyeri' };
const K3 = { title: 'Arkeogezi: Perge', url: 'https://arkeogezi.com/2019/03/07/perge/' };
const K4 = { title: 'Turkish Museums: Antalya Perge Örenyeri', url: 'https://turkishmuseums.com/museum/detail/1969-antalya-perge-orenyeri/1969/1' };

const yer: Yer = {
  id: 'perge', ad: 'Perge Antik Kenti', accent: '#b5743a', arka: '#eee6d6',
  bas: { yaw: 0, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'stadyum', name: 'Stadyum', kicker: '12.000 kişilik', at: [-91, 60], reach: 9, mark: [-95, 4, 20], source: K3, text: 'Koşu ve güreş yarışları burada yapılırdı. Stadyum 234 metre uzun, 34 metre genişti; 11 sırasına yaklaşık 12.000 kişi sığardı. Sıraların altındaki kemerli odaların bir bölümü dükkândı. (Burada 120 metrelik bölümü gösterilir.)' },
    { id: 'roma-kapisi', name: 'Roma Kapısı', kicker: 'Kentin girişi', at: [0, 78], reach: 7, mark: [0, 3.4, 71], source: K1, text: 'Kent büyüyünce Romalılar eski kapının önüne yeni bir kapı ekledi. İç ve dış yüzündeki oyuklarda heykeller dururdu. Buradan giren yolcu önce geniş bir meydana çıkardı.' },
    { id: 'meydan', name: 'Çeşmeli meydan', kicker: 'Septimius Severus meydanı', at: [-9, 56], reach: 7, mark: [-18, 4, 55], source: K2, text: 'Meydanın batısında imparator Septimius Severus döneminden anıtsal bir çeşme vardı. Önündeki havuzdan su alınırdı. Mermer sütunlu cephe ise kentin zenginliğini gösterirdi. (Ayaktaki sütunlar temsilîdir.)' },
    { id: 'hamam', name: 'Güney hamamı', kicker: 'Sıcak hava döşemenin altında', at: [-33, 33], reach: 7, mark: [-50, 1.4, 38], source: K1, text: 'Pergeliler hamama yalnız yıkanmaya değil, konuşmaya da gelirdi. Soğuk, ılık ve sıcak odalar yan yanaydı. Sıcak odaların döşemesi kısa taş ayakların üstünde dururdu; ateşin sıcak havası aradan geçerdi.' },
    { id: 'kuleler', name: 'Yuvarlak kuleler', kicker: 'Perge’nin simgesi', at: [0, 24], reach: 7, mark: [9, 7, 21], source: K3, text: 'Bu iki kule Helenistik dönemden kalmadır, bugün yaklaşık 12 metre yüksektir. Kent Romalılardan önce bu kapıyla korunurdu. Taşlar harçsız, birbirine sıkıca oturtularak dizildi.' },
    { id: 'oval-avlu', name: 'At nalı avlu', kicker: 'Plancia Magna’nın armağanı', at: [0, 3], reach: 6, mark: [-11, 3, -2], source: K1, text: 'Perge’nin en ünlü kadını Plancia Magna, 120 yılı dolayında bu avluyu yeniletti. Duvarlardaki oyuklara tanrıların ve kentin kurucularının heykellerini koydurdu. Birçoğu bugün Antalya Müzesi’ndedir.' },
    { id: 'agora', name: 'Agora', kicker: 'Pazar yeri', at: [41, 20], reach: 8, mark: [53, 3, 12], source: K2, text: 'Kare avlunun dört yanı sütunlu galeri ve dükkândı. Ortadaki yuvarlak yapının ne olduğu kesin değildir; tapınak olabileceği düşünülür. Dükkânların önündeki taşta oyun çizgileri bile bulundu.' },
    { id: 'cadde', name: 'Su kanallı cadde', kicker: 'Ortasından su akan yol', at: [5.5, -60], reach: 8, mark: [0, 0.6, -66], source: K4, text: 'Caddenin ortasından bir su kanalı geçer. Küçük taş bölmeler suyu yavaşlatır, akan su yazın caddeyi serinletirdi. İki yanda sütunlu galeriler ve dükkânlar vardı. (Cadde burada kısaltıldı ve düz çizildi.)' },
    { id: 'kestros', name: 'Kestros Çeşmesi', kicker: 'Suyun başladığı yer', at: [6, -134], reach: 8, mark: [0, 3, -141], source: K1, text: 'Kanalın suyu bu çeşmeden gelirdi. Ortada uzanan heykel, kentin yakınından geçen Kestros (Aksu) ırmağının tanrısıdır; su onun altından akardı. Ünlü geometrici Apollonios da Pergeliydi.' },
  ],
  giris: { kicker: 'Antalya · Aksu', title: 'Perge Antik Kenti', intro: 'Kuleli kapıdan gir, ortasından su akan caddeyi izle, suyun başladığı çeşmeye ulaş.', note: 'Yapıların planı kaynaklara göredir; aralarındaki uzaklıklar kısaltıldı. Hangi sütunun ayakta olduğu temsilîdir. Tiyatro oyuna katılmadı.', cta: 'Kente gir' },
  gorev: 'Perge’nin dokuz durağını gör', son: { title: 'Suyun kenti', text: 'Stadyumdan çeşmeye kadar yürüdün. Perge’de bütün yol suya çıkar.', kal: 'Kentte kal' },
  hava: { sis: '#e8e6dc', yakin: 240, uzak: 2400, pozlama: 1.05 },
  ufuk: { sirt: [[2500, 300, '#98a7a8']], taban: -6 },
  insan: [6, 6], ses: { freq: 320, gain: 0.08 },
};
export default yer;
