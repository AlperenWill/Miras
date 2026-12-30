/** Anavarza: metin ve görünüm. Model: scripts/blender/yerler/anavarza.py */
import type { Yer } from '../shared/yer/tur';

const TAK = { title: 'Ruinless: Anazarbus zafer takı', url: 'https://ruinless.com/3d/triumphal-arch-of-anazarbus' };
const KVM = { title: 'Kültür Varlıkları Genel Müdürlüğü: Anavarza Antik Kenti', url: 'https://kvmgm.ktb.gov.tr/TR-93760/anavarza-antik-kenti-adana-2014.html' };
const KUR = { title: 'Küre Ansiklopedi: Anavarza Örenyeri', url: 'https://kureansiklopedi.com/tr/detay/anavarza-orenyeri-f47f6' };
const CEN = { title: 'Türkiye Cennet: Anavarza', url: 'https://turkiyecennet.com/yerler/anavarza' };
const ART = { title: 'Art of Wayfaring: Anavarza', url: 'https://artofwayfaring.com/destinations/ancient-city-and-castle-of-anavarza/' };
const ANT = { title: 'Antik Kent: Anazarbus', url: 'https://antikkent.com/en/turkey/ancient-cities/anazarbus' };
const ROT = { title: 'Ancient Routes Türkiye: Anavarza', url: 'https://ancientroutesturkiye.com/tr/anavarza' };

const yer: Yer = {
  id: 'anavarza',
  ad: 'Anavarza',
  accent: '#7a5a34',
  arka: '#efe9dc',
  bas: { yaw: 0.1, pitch: 0.06 },
  foto: {},
  duraklar: [
    { id: 'kapi', name: 'Ala Kapı', kicker: 'Üç kemerli zafer takı', at: [1.5, 13.4], reach: 8, mark: [0, 6.4, 3], source: TAK, text: '22,5 metre genişliğinde ve 10,5 metre yüksekliğinde. MS 3. yüzyılda kazanılan bir zafer için dikildiği düşünülüyor; sonradan kentin güney kapısı oldu. Koyu granit sütunlar önünde ayrı duruyor.' },
    { id: 'cadde', name: 'Sütunlu cadde', kicker: 'Gidiş ve geliş yolu ayrı', at: [0, -34], reach: 8, mark: [0, 1.6, -52], source: KVM, text: 'Yaklaşık 2.700 metre uzunluğunda, yer yer 34 metre genişliğindeydi. Ortadaki toprak şerit yolu ikiye ayırıyor; bu yüzden ona ilk çift yönlü cadde diyenler var. Burada yalnız bir bölümünü yürüyorsun.' },
    { id: 'mozaik', name: 'Havuz mozaiği', kicker: 'Deniz tanrıçası Thetis', at: [-44, -6.4], reach: 6, mark: [-44, 1, -16], source: CEN, text: 'Anavarza’da 3. yüzyıldan bir havuzun tabanında deniz tanrıçası Thetis’i balıklarla gösteren mozaik bulundu. Buradaki balıklı desen ve havuzun yeri temsilî, aslının kopyası değil.' },
    { id: 'hamam', name: 'Hamam', kicker: 'Tuğla kemerler', at: [-36, -53], reach: 7, mark: [-45, 4.4, -75], source: KUR, text: 'Roma hamamının tuğla duvarları ve kemerleri. Yerdeki kısa ayaklar döşemeyi taşırdı; sıcak hava aralarından geçip odayı alttan ısıtırdı.' },
    { id: 'kilise', name: 'Havariler Kilisesi', kicker: 'Eski taşlardan yeni yapı', at: [-34, -105.5], reach: 7, mark: [-26, 2.4, -105.5], source: KVM, text: 'Bizans döneminin büyük kiliselerinden. Kent 408’den sonra eyalet başkenti oldu; 525 ve 561 depremlerinden sonra yeniden kuruldu. Sütunların dizilişi burada temsilî.' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Yarısı kayaya oyulu', at: [34.6, 4], reach: 8, mark: [46, 4.2, 4], source: ART, text: 'Kayalığın eteğine yaslanmış; bir bölümü örülmüş, bir bölümü kayaya oyulmuş. Kentin ayrıca bir amfitiyatrosu ve at yarışları için uzun bir hipodromu vardı.' },
    { id: 'nekropol', name: 'Nekropol', kicker: 'Mezarların yamacı', at: [41, 30], reach: 7, mark: [49.6, 2.4, 34], source: ART, text: 'Kentin güneyindeki yamaçta taş lahitler ve kayaya oyulmuş mezarlar var. Eski kentlerde mezarlar surların dışına, yol kenarına yapılırdı.' },
    { id: 'merdiven', name: 'Kaya merdiveni', kicker: 'Kaleye 400 basamak', at: [61.4, -47], reach: 7, mark: [65.6, 16.6, -53], source: ART, text: 'Kaleye çıkan yolun yaklaşık 400 basamağı var ve çoğu kayaya oyulmuş. Kenarda silinmiş küçük kabartmalar görülür. Kayalık gerçekte ovadan 200 metre yüksek; burada daha alçak.' },
    { id: 'toros', name: 'Toros’un kilisesi', kicker: 'Duvarı dolanan yazıt', at: [107.4, -82.4], reach: 7, mark: [106, 43, -88], source: ROT, text: 'Anavarza’yı 1111 dolaylarında alan Ermeni prensi I. Toros burayı merkez yaptı ve kale avlusuna bu küçük kiliseyi kurdu. Dış duvarında Ermenice bir yazıt kuşağı vardı; buradaki harfler temsilî.' },
    { id: 'kale', name: 'İç kale ve Kız Kulesi', kicker: 'Uçurumun ötesi', at: [112, -130], reach: 8, mark: [114, 50, -152], source: ANT, text: 'Dar bir kaya boynunun ötesindeki kare kule iç kaleyi korurdu. Surlar yaklaşık 1.500 metre uzunluğunda ve 20 burçluydu. Kale 1375’te Memlüklerin eline geçti. Boyun tehlikeli olduğu için oraya geçilmiyor.' },
  ],
  giris: { kicker: 'Adana · Kozan', title: 'Anavarza', intro: 'Üç kemerli kapıdan gir, çift yönlü caddede yürü ve kaya merdiveninden kaleye çık.', note: 'Kapının ve caddenin ölçüleri yayınlardan. Yapıların arası kısaltıldı, kayalık alçaltıldı.', cta: 'Kapıya yürü' },
  gorev: 'Anavarza’nın on durağını gör',
  son: { title: 'Yenilmez kent', text: 'Ala Kapı’dan kaleye kadar Anavarza’yı gezdin.', kal: 'Kentte kal' },
  hava: { sis: '#dfe6e6', yakin: 300, uzak: 3400, pozlama: 1.0 },
  ufuk: { sirt: [[3000, 240, '#9aaba6'], [3300, 460, '#b4c1c0']], taban: -160 },
  insan: [2, 3],
  ses: { freq: 320, gain: 0.1 },
};
export default yer;
