/** Adada: metin ve görünüm. Model: scripts/blender/yerler/adada.py */
import type { Yer } from '../shared/yer/tur';

const ANS = { title: 'Türkiye Turizm Ansiklopedisi: Adada Antik Kenti', url: 'https://turkiyeturizmansiklopedisi.com/adada-antik-kenti' };
const SDU = { title: 'Süleyman Demirel Üniversitesi: Adada yüzey araştırması', url: 'https://insantoplum.sdu.edu.tr/arkeoloji/en/surveys/adada-ancient-city-survey-14248s.html' };
const DAN = { title: 'Ancient Dan: Adada', url: 'https://ancientdan.com/2018/08/17/adada' };
const KUL = { title: 'Kültür Portalı: Adada Antik Kenti', url: 'https://www.kulturportali.gov.tr/turkiye/isparta/gezilecekyer/adada-antik-kenti' };
const TRA = { title: 'Antik Türkiye: Adada, Traianus Tapınağı', url: 'http://tuerkei-antik.de/Tempel/adada_trajan_en.htm' };
const IMP = { title: 'Antik Türkiye: Adada, imparator kültü tapınağı', url: 'http://tuerkei-antik.de/Tempel/adada_kaiserkult_en.htm' };

const yer: Yer = {
  id: 'adada',
  ad: 'Adada',
  accent: '#6b5a3a',
  arka: '#ebe8e0',
  bas: { yaw: 0, pitch: 0.05 },
  foto: {},
  duraklar: [
    { id: 'yol', name: 'Taş döşeli yol', kicker: 'Pavlus’un güzergâhı', at: [-15.4, 50], reach: 7, mark: [-15.4, 1.6, 42], source: KUL, text: 'Perge’den Pisidia Antiokheia’ya giden eski yol buradan geçiyordu. Aziz Pavlus’un da bu yolu kullandığı kabul edilir. İri taş levhalar bugün hâlâ yerinde.' },
    { id: 'sarnic', name: 'Forumdaki sarnıç', kicker: 'Meydanın altında su', at: [8.6, 18], reach: 6, mark: [4, 1.4, 16], source: ANS, text: 'Kentin meydanı 32’ye 45 metre ve taş levhalarla döşeli. Ortasında büyük bir sarnıç var: yağmur suyu burada birikirdi. İki yanda revaklar, güneydoğu köşede bir çeşme dururdu.' },
    { id: 'toplanti', name: 'Basamaklı toplantı yeri', kicker: 'Yirmi basamak', at: [15.6, 15], reach: 7, mark: [25, 5.6, 17], source: SDU, text: 'Tiyatroya benziyor ama düz: akropolün yamacına dizilmiş 20 basamak. Yaklaşık bin kişi burada oturup meydandaki toplantıyı izleyebilirdi. En üstte iri taşlı bir duvar var. Basamakları çıkabilirsin.' },
    { id: 'kule', name: 'Akropol kulesi', kicker: 'Kayanın üstünde', at: [31.6, 27.4], reach: 8, mark: [29.6, 12, 38], source: ANS, text: 'Meydanın doğusundaki tepe surlar ve kulelerle korunuyordu. Kulelerden birinin duvarları, oturduğu büyük kayanın üstünde hâlâ ayakta.' },
    { id: 'bazilika', name: 'Bazilika', kicker: 'Meydanın kuzey kenarı', at: [3.6, -14.2], reach: 7, mark: [16, 2.6, -14.2], source: ANS, text: 'Meydanın kuzeyini doğu-batı yönünde uzanan bir bazilika kapatıyor. Kentte yaşam 9. yüzyıla kadar sürdü. Buradaki sütun dizileri ve doğudaki yuvarlak bölüm temsilî.' },
    { id: 'carsi', name: 'Yönetici binası', kicker: 'Çatısına kadar duran duvar', at: [4.2, -43], reach: 7, mark: [8, 6.4, -43.4], source: DAN, text: 'Kemerli iki penceresiyle kentin en iyi korunan sivil yapısı. Duvarları çatı hizasına kadar duruyor. Ne için kullanıldığı kesin değil: çarşı ya da yönetim binası olduğu düşünülüyor.' },
    { id: 'trajan', name: 'Traianus Tapınağı', kicker: 'İmparatora adandı', at: [15.4, -61.6], reach: 7, mark: [20, 5, -74], source: TRA, text: 'MS 110–114 dolaylarında İmparator Traianus için yapıldı. Tabanı 19,5’e 11 metre ve kapısı meydana bakıyor. Bugün geriye en çok yüksek bir duvar köşesi ve çevresine dağılmış bloklar kaldı.' },
    { id: 'imparator', name: 'İmparatorlar Tapınağı', kicker: 'Turuncuya çalan taş', at: [-6.4, -75], reach: 7, mark: [-11, 4.4, -84], source: IMP, text: 'Traianus Tapınağı’nın karşısındaki küçük tapınak imparator kültü içindi. Yan duvarları, kapı çerçevesi ve arka alınlığının yarısı ayakta. Duvar taşlarının yüzü bilerek kabarık bırakılmış.' },
    { id: 'serapis', name: 'Zeus ve Serapis Tapınağı', kicker: 'Mısır’dan gelen tanrı', at: [4, -106.8], reach: 8, mark: [8, 6.6, -117], source: DAN, text: 'Yüksek podyumlu bu tapınak MS 2. yüzyıl ortasında imparatorlara ve Zeus Megistos-Serapis’e adandı. Serapis, Mısır kökenli bir tanrıydı. Çatısı ve girişi çökmüş, taşları çevresinde yatıyor.' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Yarısı toprak altında', at: [-38.4, -104], reach: 8, mark: [-49, 7, -104], source: ANS, text: 'Yaklaşık 500 kişilik küçük bir tiyatro, kentin batısındaki yamaca yaslanmış. Sahne binası hâlâ toprağın altında; bu yüzden burada yalnız izi görünüyor.' },
  ],
  giris: { kicker: 'Isparta · Sütçüler', title: 'Adada', intro: 'Taş yoldan meydana gir, yirmi basamağı çık ve ormanın içindeki tapınaklara yürü.', note: 'Meydanın, basamakların ve iki tapınağın ölçüleri yayınlardan. Yapıların arası kısaltıldı, yerleri yaklaşık.', cta: 'Yola çık' },
  gorev: 'Adada’nın on durağını gör',
  son: { title: 'Ormandaki kent', text: 'Taş yoldan tiyatroya kadar Adada’yı gezdin.', kal: 'Kentte kal' },
  hava: { sis: '#dbe5e4', yakin: 260, uzak: 3200, pozlama: 1.0 },
  ufuk: { sirt: [[2800, 360, '#94a89d'], [3000, 600, '#afbfbb']], taban: -160 },
  insan: [2, 3],
  ses: { freq: 300, gain: 0.1 },
};
export default yer;
