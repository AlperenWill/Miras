/** Kerkenes Dağı: metin ve görünüm. Model: scripts/blender/yerler/kerkenes.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Kerkenes News 13: Kapadokya Kapısı ve Saray Yapı Grubu', url: 'https://kerkenesarchive.metu.edu.tr/kerk1/12propub/kerknews/2010/Turkce/kn12s1011.html' };
const K2 = { title: 'Küre Ansiklopedisi: Kerkenes Harabeleri', url: 'https://kureansiklopedi.com/tr/detay/kerkenes-harabeleri-8ba67' };
const K3 = { title: 'METU Kerkenes Projesi: jeofizik', url: 'https://kerkenes.metu.edu.tr/en/node/55' };
const K4 = { title: 'UCF: The Kerkenes Project (overview)', url: 'https://sciences.ucf.edu/anthropology/kerkenes/overview/' };
const K5 = { title: 'University of Sydney: The Kerkenes Project', url: 'https://neaf.sydney.edu.au/?p=1216' };

const yer: Yer = {
  id: 'kerkenes', ad: 'Kerkenes Dağı', accent: '#8a6f2f', arka: '#ece3c8',
  bas: { yaw: 0.08, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'kapilar', name: 'Kapadokya Kapısı', kicker: 'Yedi kapıdan biri', at: [0, 33], reach: 7, mark: [5, 3, 28], source: K1, text: 'Surda yedi kapı vardı; kazılan en büyüğü bu. Kulelerin dibi düzgün taşlarla, eğimli olarak kaplanmıştı. İçerideki geçitte iki kanatlı büyük ahşap kapılar dururdu. (Kulelerin yüksekliği ve ölçüler temsilîdir.)' },
    { id: 'idol', name: 'Taş idol ve dikme', kicker: 'Geçidin içinde', at: [-3.6, 15.6], reach: 4, mark: [-5.9, 1.3, 14.2], source: K1, text: 'Girişe yarı insan biçimli taş idoller ve hiçbir şekli olmayan granit dikmeler konmuştu. Sarayın anıtsal girişinde de aynısı var. Kente giren herkes önce bunların arasından geçerdi. (İdolün buradaki biçimi temsilîdir.)' },
    { id: 'kent', name: 'Taş surlu kent', kicker: 'Kent', at: [0, -4], reach: 6, mark: [-13, 0.9, -12], source: K2, text: 'Kerkenes Dağı, Anadolu platosundaki en büyük Demir Çağı yerleşimlerinden biridir. Kaynaklara göre kent, yaklaşık 7 km uzunluğundaki taş surlarla çevrili ve yaklaşık 2,5 km² alanı kaplar.' },
    { id: 'tarama', name: 'Toprağın altındaki harita', kicker: 'Manyetik tarama', at: [27.6, -14.2], reach: 4, mark: [27.6, 1.7, -17.3], source: K3, text: 'Kent yanınca duvarların izi toprağa manyetik olarak işledi. Ekip, elinde ölçüm çerçevesiyle 271 hektarın yüzde 90’ından fazlasını yürüyerek taradı ve kazmadan şehrin haritasını çıkardı. (Panodaki çizim temsilîdir, gerçek ölçüm verisi değildir.)' },
    { id: 'saray', name: 'Saray kompleksi', kicker: 'Yapı', at: [0, -25], reach: 7, mark: [6, 2, -30], source: K4, text: 'Kentin kuzey yarısında, kazılarda ortaya çıkan büyük bir saray kompleksi yer alır. Kazı çalışmaları bu alanın bir bölümünü açmıştır. Oyundaki yapı biçimi temsilîdir.' },
    { id: 'salon', name: 'Kabul salonu', kicker: 'Saray', at: [0, -83], reach: 6, mark: [-3.4, 3, -88], source: K1, text: 'Taş kaidelerin üstünde iri ahşap direkler çatıyı taşıyordu. Yangında hepsi kömür oldu; kaideler kaldı. Bir köşesi, nasıl göründüğünü anlaman için ahşapla tamamlandı. (Direk sayısı, yükseklik ve ölçüler temsilîdir.)' },
    { id: 'kazi', name: 'Kazı alanı', kicker: 'Arkeoloji', at: [-21.6, -21], reach: 5, mark: [-27, 0.8, -24.5], source: K4, text: 'Kerkenes Projesi, 1993–2012 yılları arasında Geoffrey ve Françoise Summers yönetiminde bu alanda çalıştı. Proje, geniş ölçekli kazının yerine yüzey ve hava araştırmalarıyla kenti haritalandırdı. (Oyundaki çukur temsilîdir.)' },
    { id: 'yikim', name: 'Yıkım ve son', kicker: 'Tarih', at: [-85.6, -60], reach: 6, mark: [-60, 16, -50], source: K5, text: 'Kentin MÖ 540 civarında yanarak terk edildiği düşünülür. Bu dönem, Pers Kralı Büyük Kiros ile Lidya Kralı Kroisos arasındaki çatışmayla ilişkilendirilir; bu bağlantı bir hipotezdir ve tartışmalıdır.' },
  ],
  giris: { kicker: 'Yozgat', title: 'Kerkenes Dağı', intro: 'Taş kuleli kapıdan gir, yanmış kentin sokaklarında yürü, saraya ve tepeye çık.', note: 'Uzaklıklar kısaltıldı: gerçek surlar yaklaşık 7 km. Duvar yükseklikleri, idoller ve harita çizimi temsilîdir.', cta: 'Kente gir' },
  gorev: 'Kentin sekiz durağını gör', son: { title: 'Tepeden kent', text: 'Bir kez kuruldu, bir kez yandı, bir daha oturulmadı. Bu yüzden toprağın altında hâlâ olduğu gibi duruyor.', kal: 'Kentte kal' },
  hava: { sis: '#dcd8c6', yakin: 220, uzak: 3400, pozlama: 1.05 },
  ufuk: { sirt: [[2100, 262, '#a49d7e']], taban: -90 },
  insan: [4, 3], ses: { freq: 200, gain: 0.07 },
};
export default yer;
