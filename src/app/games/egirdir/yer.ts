/** Eğirdir Kalesi: metin ve görünüm. Model: scripts/blender/yerler/egirdir_kalesi.py */
import type { Yer } from '../shared/yer/tur';

const BIL = { title: 'Z. K. Bilici, Eğirdir Kalesi Üzerine Bazı Gözlemler-I (2012)', url: 'https://dergipark.org.tr/download/article-file/152452' };
const ANS = { title: 'Türkiye Turizm Ansiklopedisi: Eğirdir Kalesi', url: 'https://turkiyeturizmansiklopedisi.com/egirdir-kalesi' };
const KTB = { title: 'Isparta İl Kültür ve Turizm Müdürlüğü: Kaleler', url: 'https://isparta.ktb.gov.tr/TR-70961/kaleler.html' };
const EGR = { title: 'Eğirdir Turizm Danışma Bürosu: Eğirdir', url: 'https://egirdirturizmdanismaburosu.ktb.gov.tr/TR-176895/egirdir.html' };

const yer: Yer = {
  id: 'egirdir-kalesi',
  ad: 'Eğirdir Kalesi',
  accent: '#3f6f86',
  arka: '#e8ecec',
  bas: { yaw: -0.75, pitch: 0.1 },
  foto: {},
  duraklar: [
    { id: 'meydan', name: 'Hükümet Meydanı', kicker: 'Bir zamanlar su', at: [-21, 17], reach: 9, mark: [2, 9, -14], source: BIL, text: 'Karşında kalenin ayakta kalan hattı duruyor. Eski kent, ana karadan bir su kanalıyla ayrılan surlu bir yerleşimdi. 1907’de çekilen bir fotoğrafta duvarlar doğrudan göl suyundan yükseliyor; bugün önünden yol geçiyor.' },
    { id: 'gomlek', name: 'Etek duvarı', kicker: 'Dıştaki ilk engel', at: [16.5, 14], reach: 8, mark: [25, 3.5, 7], source: BIL, text: 'Asıl surun önünde daha alçak bir duvar var. Kuşatanı surun dibine yaklaştırmamak ve surun ayağını korumak için yapılırdı. Güney ucu yuvarlanarak biter. Modelde yüksekliği cephe çiziminden tahmin edildi.' },
    { id: 'besgen', name: 'Beşgen burç', kicker: 'Taş ve tuğla sırayla', at: [9.5, 6.5], reach: 7, mark: [17.2, 9, -2.2], source: BIL, text: 'Köşeli burcun üstünde sivri kemerli üç pencere vardı; bugün üçü de örülü. Duvarda taş ve tuğla sıraları birbirini izler. Bu dizilişe almaşık duvar denir.' },
    { id: 'silindir', name: 'Silindir burç', kicker: 'Testere dişi kuşak', at: [2.5, -1.5], reach: 7, mark: [9.6, 11.3, -7.8], source: BIL, text: 'Altı düzgün kesme taş, üstü tuğlalı örgü. Tepeye yakın ince kuşakta tuğlalar köşeleri dışa gelecek biçimde dizilmiş; ustalar buna kirpi saçak der. Çapı modelde yaklaşık 8,5 metre alındı, ölçülmüş değer değildir.' },
    { id: 'kapi', name: 'Kemerli geçit', kicker: 'Üç kapıdan biri', at: [2.6, -11.2], reach: 5, mark: [5.0, 3, -14], source: BIL, text: 'Kalenin üç kapısı vardı. Buradaki tuğla kemer sonradan burcun kenarına açılmış; asıl kapının yerinde kör duvar duruyor. 1826’da gelen gezgin Arundell kente açılır kapanır bir köprüden girdiğini yazar.' },
    { id: 'ic', name: 'İkinci duvar', kicker: 'Üst üste kemerler', at: [14.5, -21.5], reach: 7, mark: [20, 4, -14.8], source: BIL, text: 'Surun arkasına Osmanlı döneminde ikinci, kalın bir duvar eklenmiş. Üst üste tuğla kemerler ve aradaki kiriş delikleri burada katlı bir düzen olduğunu gösteriyor. Kemer sayısı ve aralıkları temsilîdir.' },
    { id: 'turbe', name: 'Devran Dede Türbesi', kicker: 'Sekiz köşeli', at: [24.4, -28.2], reach: 6, mark: [27, 3.6, -24], source: ANS, text: 'Kapının yakınında sekizgen küçük bir türbe var ve Devran Dede adıyla anılıyor. Buradaki boyutları, pencereleri ve çatısı temsilîdir; ölçülü çizimine ulaşılamadı.' },
    { id: 'duvar', name: 'Üst sur kalıntısı', kicker: 'Bizans tepesi', at: [20.5, -66.5], reach: 7, mark: [25, 15, -67], source: BIL, text: 'Tepeyi eskiden kare kuleli bir sur çevreliyordu. Araştırmacılar bu hattı Bizans dönemine bağlıyor. Lidya kralı Krezüs’ün yaptırdığı söylenir, ama bunu kanıtlayan bir buluntu yok.' },
    { id: 'tepe', name: 'Tepe düzlüğü', kicker: 'Felekâbâd’a bakış', at: [1.5, -49.5], reach: 8, mark: [-14, 15, -56], source: EGR, text: 'Aşağıda göl, güneybatıda Eğirdir Sivrisi. Kent Hamidoğulları’nın başkentiydi ve Dündar Bey’den dolayı Felekâbâd diye de anıldı. İbn Battuta 1330’larda buraya uğradı. Uzaktaki evler ve dağın biçimi temsilîdir.' },
    { id: 'burc', name: 'Kaya üstündeki burç', kicker: 'En yüksek nokta', at: [-7, -35.5], reach: 7, mark: [-4.4, 16, -24], source: KTB, text: 'Çok köşeli bu burç doğrudan ana kayaya oturur ve hattın en yükseğidir. Timur 1402–1403’te kaleyi aldı. Sur, 1914 depremi ve 1959 yangınından sonra 1960’larda onarıldı.' },
  ],
  giris: { kicker: 'Isparta · Eğirdir', title: 'Eğirdir Kalesi', intro: 'Göl kıyısındaki surun önünden başla, kemerli geçitten gir ve tepeye çık.', note: 'Sur hattı harita verisine (© OpenStreetMap katkıcıları), burçlar yayımlanmış cephe çizimine bakılarak kuruldu; ölçüler yaklaşıktır.', cta: 'Kaleye gir' },
  gorev: 'Eğirdir Kalesi’nin on durağını gör',
  son: { title: 'Göldeki kapı', text: 'Meydandan tepedeki burca kadar kaleyi gezdin.', kal: 'Kalede kal' },
  hava: { sis: '#dce6ec', yakin: 320, uzak: 3600, pozlama: 1.05 },
  ufuk: { sirt: [[2900, 420, '#9fb0ba'], [3000, 620, '#b4c1c9']], taban: -60 },
  insan: [5, 4],
  ses: { freq: 300, gain: 0.1 },
};
export default yer;
