/** St. Pierre Kilisesi (Antakya): metin ve görünüm. Model: scripts/blender/yerler/st_pierre.py */
import type { Yer } from '../shared/yer/tur';

const BRO = { title: 'Kültür ve Turizm Bakanlığı: St. Pierre broşürü', url: 'https://engelsiz.ktb.gov.tr/Eklenti/103880,st-pierre-brosur-turkcepdf.pdf?0=' };
const HAT = { title: 'Hatay Büyükşehir Belediyesi: İnanç merkezleri', url: 'http://hatay.bel.tr/hatay/gezi-rehberi/hataydan-notlar/hatay-inanc-merkezleri' };
const EVR = { title: 'Evrensel: Saint Pierre', url: 'https://evrensel.net/haber/389807/dunyanin-ilk-magara-kilisesi-saint-pierre' };
const ANT = { title: 'Antakya Tarihi: Saint Piyer Kilisesi', url: 'https://antakyatarihi.com.tr/saint-piyer-kilisesi-ina-tar' };

const yer: Yer = {
  id: 'st-pierre',
  ad: 'St. Pierre Kilisesi',
  accent: '#8a5a3c',
  arka: '#ece4d6',
  bas: { yaw: -0.62, pitch: 0.12 },
  foto: {},
  duraklar: [
    { id: 'yol', name: 'Haç Dağı yolu', kicker: 'Kentin kıyısındaki kayalık', at: [-8, 39], reach: 7, mark: [-14, -4, 44], source: HAT, text: 'Kilise, Antakya merkezine yaklaşık 2 kilometre uzakta, Haç Dağı’nın eteğinde. Aşağıda Asi Nehri’nin geçtiği ova uzanıyor. Buradaki yol ve kent görünümü temsilîdir.' },
    { id: 'teras', name: 'Teras', kicker: 'Bir zamanlar mezarlık', at: [2, 12], reach: 7, mark: [-9.4, 1.4, 12.4], source: HAT, text: 'Kilisenin önündeki bahçe yüzyıllarca mezarlık olarak kullanılmış. Terastaki taş lahitlerin sayısı ve yeri burada temsilîdir.' },
    { id: 'cephe', name: 'Taş cephe', kicker: 'Mağaraya giydirilen yüz', at: [0, 4.6], reach: 6, mark: [0, 2.9, 0.4], source: BRO, text: 'Bu cephe 1863’te, Papa IX. Pius’un isteğiyle Kapusen rahiplerince yeniden yapıldı. Kapının üstündeki delikli pencerelerden içeriye yıldız biçiminde ışık düşer.' },
    { id: 'kemer', name: 'Ön bölüm', kicker: 'Mağara uzatıldı', at: [0, -2.6], y: 0, reach: 5, mark: [1.5, 2.3, -4.3], source: BRO, text: 'Haçlılar 1098’de Antakya’yı alınca mağarayı birkaç metre uzattılar. Yeni bölümü iki kemerle ön yüze bağladılar. Duvarın bittiği yerde doğal kaya başlıyor.' },
    { id: 'mozaik', name: 'Zemin mozaiği', kicker: 'Yerde kalan parçalar', at: [0.2, -9.4], y: 0, reach: 5, mark: [0.7, 0.4, -8.2], source: ANT, text: 'Yerdeki mozaik kalıntıları 4. ya da 5. yüzyıldan. Sunağın sağındaki kayada da silik duvar resmi izleri var. Buradaki desenler ve parçaların yeri temsilîdir.' },
    { id: 'sunak', name: 'Sunak', kicker: 'Mağaranın en iç köşesi', at: [2.2, -9.7], y: 0, reach: 5, mark: [0, 2.1, -11.9], source: EVR, text: 'Geleneğe göre Aziz Petrus Antakya’ya geldiğinde ilk topluluk burada buluştu. “Hristiyan” adı da ilk kez bu kentte kullanıldı. Nişteki küçük heykel 1932’de kondu. Sağda, kayadan sızan suyun biriktiği yer var.' },
    { id: 'tunel', name: 'Kaçış tüneli', kicker: 'Kayanın içine giden geçit', at: [-4.2, -8.5], y: 0, reach: 5, mark: [-7.6, 1.3, -9.2], source: HAT, text: 'Soldaki dar geçidin, baskın olduğunda kaçmak için kullanıldığı anlatılır. Burada yalnızca baş kısmı yürünebilir. Tünelin yönü ve biçimi temsilîdir.' },
    { id: 'haron', name: 'Haron kabartması', kicker: 'Kayadan bakan dev yüz', at: [53, 3], reach: 7, mark: [54, 9.6, -5.6], source: HAT, text: 'Kiliseden yaklaşık 200 metre ötede, kayaya yarım bırakılmış dev bir büst oyulmuş. Bir salgını durdurmak için yapıldığı anlatılır. Yol burada kısaltıldı, yüzün ayrıntıları temsilîdir.' },
  ],
  giris: { kicker: 'Hatay · Antakya', title: 'St. Pierre Kilisesi', intro: 'Haç Dağı’nın eteğine çık, taş cepheden gir ve kilisenin mağaraya dönüştüğü yeri bul.', note: 'Mağaranın ölçüleri yayınlardan. Çevre ve küçük ayrıntılar temsilî.', cta: 'Yola çık' },
  gorev: 'St. Pierre’in sekiz durağını gör',
  son: { title: 'Kayanın içindeki kilise', text: 'Cepheden mağaraya, oradan Haron’un yüzüne kadar gezdin.', kal: 'Biraz daha kal' },
  hava: { sis: '#e3e6df', yakin: 300, uzak: 3400, pozlama: 1.06 },
  ufuk: { sirt: [[3100, 320, '#9aa79a'], [3400, 520, '#b7c1ba']], taban: -140 },
  insan: [2, 3],
  ses: { freq: 300, gain: 0.11 },
};
export default yer;
