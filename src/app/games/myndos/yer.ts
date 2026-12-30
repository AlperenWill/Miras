/** Myndos (Gümüşlük): metin ve görünüm. Model: scripts/blender/yerler/myndos.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Muğla İl Kültür ve Turizm Müdürlüğü: Myndos', url: 'https://mugla.ktb.gov.tr/TR-273549/myndos-antik-kenti.html' };
const K2 = { title: 'Vikipedi: Myndos', url: 'https://tr.wikipedia.org/wiki/Myndos' };
const K3 = { title: 'Uludağ Üniversitesi tezi: Asar Adası Apollon Kutsal Alanı', url: 'https://avesis.uludag.edu.tr/advisingtheses/showdocument/97adb273-e2b6-4e26-8c43-991545b51973' };

const yer: Yer = {
  id: 'myndos', ad: 'Myndos', accent: '#1f7f95', arka: '#e4eff0',
  bas: { yaw: 1.0, pitch: 0.02 }, foto: {},
  duraklar: [
    { id: 'koy', name: 'Gümüşlük koyu', kicker: 'Kentin limanı', at: [6.4, 21], reach: 8, mark: [0, 2.6, 21], source: K2, text: 'Bugün balıkçı köyü olan bu koyun altında Myndos kenti yatar. Kenti MÖ 4. yüzyılda Karia yöneticisi Mausolos kurdurdu. Korunaklı koy, gemiler için güvenli bir limandı. (Sofralar ve su kabağı lambaları temsilîdir.)' },
    { id: 'kralyolu', name: 'Batık duvar', kicker: 'Sudaki yol', at: [-14, 5.4], y: 0.1, reach: 7, mark: [-22, 1.7, 5.5], source: K2, text: 'Kentin suru, limanı da korusun diye adaya kadar uzatılmıştı. Büyük bir depremden sonra kentin bir bölümü gibi bu duvar da suyun altında kaldı; halk ona “Kral Yolu” der. (Oyunda duvarı su yüzüne çıkardık.)' },
    { id: 'kutsal', name: 'Tavşan Adası', kicker: 'Kutsal alan', at: [-84, 14.6], y: 9.6, reach: 8, mark: [-91, 11.6, 8], source: K3, text: 'Asıl adı Asar Adası’dır; halk Tavşan Adası der. 2009–2014 kazılarında burada, kentin kurucusu ve yol göstericisi sayılan Apollon’a ait bir kutsal alan ortaya çıktı. (Tapınağın görünüşü temsilîdir.)' },
    { id: 'kilise', name: 'Ada kilisesi', kicker: 'Bizans dönemi', at: [-84.5, 6], y: 9.6, reach: 6, mark: [-80, 11.2, 6], source: K2, text: 'Myndos’ta Bizans çağından bir kilise kalıntısı da görülür. Yuvarlak bölümü, yani apsisi doğuya bakar. Kutsal yerler çoğu zaman yüzyıllarca kutsal kalır. (Yeri, ölçüleri ve biçimi temsilîdir.)' },
    { id: 'batik', name: 'Batık liman', kicker: 'Dalgakıran ve kule', at: [-102, -2.5], reach: 9, mark: [-116, 2, -24], source: K2, text: 'Aşağıdaki sığ suda antik dalgakıranın taşları ve bir kulenin kalıntısı görülür. Dalgıç arkeologlar burada farklı çağlardan mendirekler ve rıhtımlar buldu.' },
    { id: 'hamam', name: 'Roma hamamı', kicker: 'Kentin kıyısında', at: [28.4, -20], reach: 9, mark: [33, 3.2, -26], source: K1, text: 'Kazılarda Roma döneminden bir hamam ortaya çıktı. Sıcak hava, zemindeki küçük tuğla ayakların arasında dolaşır ve odaları alttan ısıtırdı. (Plan temsilîdir.)' },
    { id: 'bahce', name: 'Mandalina bahçesi', kicker: 'Bugünün Bodrum’u', at: [60.5, 6], reach: 8, mark: [54, 3, 8], source: K1, text: 'Antik kentin kalıntılarının bir bölümü bugün mandalina bahçelerinin altındadır. Kazı yapanlar bu yüzden önce bahçelerin arasında iz arar. (Bahçenin düzeni temsilîdir.)' },
    { id: 'sur', name: 'Kocadağ suru', kicker: 'Leleg duvarı', at: [80, -90], reach: 10, mark: [80, 26.6, -96], source: K2, text: 'Tepedeki sura halk “Leleg duvarı” der, ama uzmanlar bunun yanlış bir ad olduğunu söyler. Kocadağ limanı sert rüzgârlardan da korur. Buradan hem adayı hem açık denizi görebilirsin. (Kulenin biçimi temsilîdir.)' },
  ],
  giris: { kicker: 'Muğla · Bodrum', title: 'Myndos', intro: 'Gümüşlük kıyısından batık duvarla Tavşan Adası’na yürü, sonra bahçelerden tepedeki eski sura tırman.', note: 'Yapıların varlığı ve türü kaynaklara göredir; ölçüleri, araları ve köyün düzeni temsilîdir. Batık duvar oyunda su yüzüne çıkarılmıştır.', cta: 'Kıyıya in' },
  gorev: 'Koyun sekiz durağını gör', son: { title: 'Yarısı suda bir kent', text: 'Kıyıdan adaya, bahçeden sura Myndos’u gezdin.', kal: 'Koyda kal' },
  hava: { sis: '#f2e4d2', yakin: 420, uzak: 3600, pozlama: 1 },
  ufuk: { sirt: [[3600, 260, '#a5adb0']], taban: -4, deniz: [[-2.9, 0.1]] },
  insan: [6, 6], ses: { freq: 400, gain: 0.13 },
};
export default yer;
