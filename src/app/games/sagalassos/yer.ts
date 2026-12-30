/** Sagalassos: metin ve görünüm. Model: scripts/blender/yerler/sagalassos.py */
import type { Yer } from '../shared/yer/tur';
import { PHOTOS } from './photos';

const BIL = { title: 'Bilkent Üniversitesi, Sagalassos: Yukarı kent', url: 'https://sagalassos.bilkent.edu.tr/upper-city' };
const RES = { title: 'Archaeology Magazine, Interactive Dig: Restorasyon', url: 'https://interactive.archaeology.org/sagalassos/field04/restoration1.html' };
const UST = { title: 'Archaeology Magazine, Interactive Dig: Yukarı kent', url: 'https://interactive.archaeology.org/sagalassos/field/2upper.html' };
const HER = { title: 'Holy Land Photos: Sagalassos, Kuzeybatı Heroonu', url: 'https://holylandphotos.org/photos/TXCSGUA05' };
const HAD = { title: 'Following Hadrian: Yukarı Agora’dan görüntüler', url: 'https://followinghadrian.com/2013/04/10/exploring-sagalassos-images-from-the-city-in-the-clouds-part-1-upper-agora/' };
const BOD = { title: 'Bodrumpages: Sagalassos', url: 'https://bodrumpages.com/turkey/ancient_sites/sagalassos_E.html' };

const yer: Yer = {
  id: 'sagalassos',
  ad: 'Sagalassos',
  accent: '#7d4a5c',
  arka: '#ebe8e2',
  bas: { yaw: 0, pitch: 0.08 },
  foto: { cesme: PHOTOS.antonin, heroon: PHOTOS.dansci, boule: PHOTOS.boule },
  duraklar: [
    { id: 'kapi', name: 'Güneybatı Kapısı', kicker: 'Bir imparator silindi', at: [-16, 31], reach: 7, mark: [-16, 6, 25.6], source: HAD, text: 'Kapıyı Kallikles adlı bir kentli, İmparator Caligula için yaptırdı. Caligula öldürülünce adı kaldırıldı ve kapı Claudius ile Germanicus’a adandı. Kapı, yıkıntıları arasından toplanan bloklarla yeniden ayağa kaldırıldı.' },
    { id: 'tykhe', name: 'Tykhe tapınakçığı', kicker: 'Kentin talihi', at: [2, 21.4], reach: 6, mark: [2, 2.2, 17], source: HAD, text: 'Dört kaidenin üstünde bir zamanlar içbükey çatılı küçük bir tapınak vardı. İçinde kentin talih tanrıçası Tykhe dururdu. Sonraki yüzyıllarda aynı yer iki imparatorluk kadınına adandı: Constantia ve Flavia Eudoksia. Çatı taşı yanda, yerde.' },
    { id: 'sutun', name: 'Onur sütunları', kicker: 'On bir metre', at: [-14.6, -15], reach: 6, mark: [-18.5, 8, -16.8], source: UST, text: 'Agoranın dört köşesine kentin ileri gelenleri için birer sütun dikildi. Her biri yaklaşık 11 metreydi ve tepesinde bir heykel taşırdı. Yazıtlarda Krateros ve Eilagoas adları okunuyor. Burada ikisi ayakta, ikisi kırık.' },
    { id: 'cesme', name: 'Antoninler Çeşmesi', kicker: 'Su yeniden akıyor', at: [0, -16.6], reach: 9, mark: [0, 5.5, -24], source: RES, text: 'Yirmi sekiz metrelik cephe MS 161–180 arasında yapıldı. 7. yüzyıldaki deprem onu devirdi. Ekip yaklaşık 3500 parçayı birleştirip 400 bloğa çevirdi. Çalışma 1998’den 2010’a sürdü. Şimdi su yine orta nişten havuza dökülüyor.' },
    { id: 'tunel', name: 'Gizli geçit', kicker: 'Neden yapıldı?', at: [17.9, -21.6], reach: 5, mark: [17.8, 1.4, -25], source: BIL, text: 'Teras duvarının içinde en az 30 metre uzanan, ortalama bir metre genişliğinde bir tünel var. MÖ 1. yüzyıldan bir yapıya ait. Ne işe yaradığı bilinmiyor. Oyunda yalnız ağzı görünüyor.' },
    { id: 'boule', name: 'Bouleuterion', kicker: 'Meclis burada toplandı', at: [-33, 4], reach: 7, mark: [-41, 4.6, 4], source: BOD, text: 'Kentin meclisi MÖ 100 dolaylarında yapılan bu salonda toplanırdı. Yaklaşık 200 kişi alıyordu. Altıncı yüzyılda aynı alan, yanındaki kilisenin ön avlusu oldu.' },
    { id: 'heroon', name: 'Kuzeybatı Heroonu', kicker: 'On dört dansçı', at: [-27.6, -24], reach: 8, mark: [-32, 12, -32], source: HER, text: 'Augustus döneminden, yaklaşık 14 metrelik bir anıt. Kimin için yapıldığı bilinmiyor. Kaidesini çepeçevre dolaşan frizde el ele tutuşmuş 14 genç kız dans ediyor. Buradaki figürler temsilî; özgün kabartmalar Burdur Müzesi’nde.' },
    { id: 'dor', name: 'Dor Çeşmesi', kicker: 'İki bin yıllık kaynak', at: [67, -46.4], reach: 8, mark: [67, 14.2, -53], source: RES, text: 'Avluyu üç yandan saran bu çeşme evi MÖ 1. yüzyıldan. 1994–1997 arasında onarıldı ve eski kaynağına yeniden bağlandı. Bugün hâlâ su akıtıyor.' },
    { id: 'neon', name: 'Neon Kütüphanesi', kicker: 'Mozaikli salon', at: [63, -67], reach: 7, mark: [67, 16.2, -74], source: RES, text: 'Kentin varlıklı ailelerinden Neon, kitaplığı MS 2. yüzyılda yaptırdı. Duvardaki nişler heykeller içindi. Tabandaki mozaiği korumak için 1990’larda üstüne kapalı bir yapı kondu. Buradaki mozaik deseni temsilî.' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Dokuz bin kişi', at: [138, -58], reach: 9, mark: [138, 23, -82], source: BIL, text: 'Yaklaşık 9000 kişilik tiyatro MS 180–210 arasında yapıldı. Depremler basamakları dalga dalga oynattı. Gerçekte çeşme evinden daha uzakta; yürüyüş uzamasın diye burada yakına alındı.' },
  ],
  giris: { kicker: 'Burdur · Ağlasun', title: 'Sagalassos', intro: 'Güneybatı Kapısı’ndan agoraya çık, akan çeşmeyi bul ve yamacı izleyerek tiyatroya kadar yürü.', note: 'Yapıların ölçüleri kazı yayınlarından. Dor Çeşmesi ve tiyatronun uzaklığı kısaltıldı; heykeller ve mozaik temsilî.', cta: 'Agoraya çık' },
  gorev: 'Sagalassos’un on durağını gör',
  son: { title: 'Bulutların kenti', text: 'Kapıdan tiyatroya kadar Yukarı Kent’i gezdin.', kal: 'Kentte kal' },
  hava: { sis: '#dde6ec', yakin: 300, uzak: 3400, pozlama: 1.0 },
  ufuk: { sirt: [[2800, 420, '#9caeb8'], [3000, 700, '#b3c0c9']], taban: -160 },
  insan: [6, 4],
  ses: { freq: 320, gain: 0.1 },
};
export default yer;
