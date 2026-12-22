/** Tios Antik Kenti: metin ve görünüm. Model: scripts/blender/yerler/tios.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Belleten: Tios (Tieion) üzerine makale', url: 'https://belleten.gov.tr/tam-metin/3656/tur' };
const K2 = { title: 'Küre Ansiklopedi: Filyos (Tios) Örenyeri', url: 'https://kureansiklopedi.com/tr/detay/filyos-tios-orenyeri' };
const K3 = { title: 'Trakya Üniversitesi: Tios antik kenti savunma mimarisi', url: 'https://acikerisim.trakya.edu.tr/items/4868aa6e-2cd3-45fb-857f-e8993d7978d1' };
const K4 = { title: 'Habertürk: 2700 yıllık antik kentin kriptosu ortaya çıkartıldı', url: 'https://www.haberturk.com/2700-yillik-antik-kentin-kriptosu-ortaya-cikartildi-2730629' };
const K5 = { title: 'Sönmez 2008: Tios limanı', url: 'https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Bosphorus-BlackSea/Tios-Sonmez2008.pdf' };

const yer: Yer = {
  id: 'tios', ad: 'Tios Antik Kenti', accent: '#2f6d86', arka: '#d8e4e6',
  bas: { yaw: 0.25, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'koloni', name: 'Milet kolonisi', kicker: 'MÖ 7. yüzyıl', at: [30, 46], reach: 5, mark: [28, 5.5, 34], source: K1, text: 'Tios, MÖ 7. yüzyılın ikinci yarısında Miletoslu koloniciler tarafından kuruldu; kurucusunun Tios adlı bir rahip olduğu anlatılır. Akropolde bulunan İon seramikleri bu bağlantıyı destekler.' },
    { id: 'hamam', name: 'Hamam', kicker: 'Kent merkezi', at: [22.4, 42], reach: 6, mark: [12, 4.6, 42], source: K2, text: 'Kent merkezinde bir hamam ve taş döşeli yollar kısmen açığa çıkarıldı. Kısa tuğla ayakların üstünde bir zamanlar döşeme vardı; altından sıcak hava geçerdi. Kazılar 2006’da Sümer Atasoy başkanlığında başladı. (Planı temsilîdir.)' },
    { id: 'nymph', name: 'Anıtsal çeşme', kicker: 'Nymphaeum', at: [30, 26.4], reach: 5, mark: [35, 5, 26], source: K2, text: 'Romalılar su perilerine adadıkları gösterişli çeşmelere nymphaeum derdi. Kemerlerle kente gelen su, burada herkesin önünde havuza dökülürdü. (Nişler ve havuz temsilîdir.)' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Kıyıda', at: [56, -10], reach: 8, mark: [42, 7, -10], source: K2, text: 'Kazılarda yaklaşık 5 bin kişilik bir tiyatro ortaya çıkarıldı; kazıda iki heykel parçası da bulundu. Seyirciler oyunu izlerken arkadaki denizi de görüyordu. (Burada daha küçüktür, ölçüleri temsilîdir.)' },
    { id: 'sur', name: 'Surlar', kicker: 'Akropol kapısı', at: [-47.5, -28.2], reach: 5, mark: [-42.4, 24.5, -29.6], source: K3, text: 'Akropolün savunma duvarları farklı dönemlerde onarılıp eklemeler yapılarak kullanıldı; bir çalışmaya göre son evre Ceneviz dönemine aittir. (Surun planı temsilîdir.)' },
    { id: 'sarnic', name: 'Sarnıç', kicker: 'Akropol', at: [-32, -25.4], y: 17.6, reach: 4, mark: [-32, 17.4, -31], source: K2, text: 'Akropolde bir su sarnıcı bulundu. Kuşatma ya da kuraklıkta suyun saklanması için kullanılırdı. (Biçimi temsilîdir.)' },
    { id: 'kripta', name: 'Tapınak terası ve kripta', kicker: 'Akropol', at: [1, -32.4], y: 17.6, reach: 4, mark: [1, 17.9, -40], source: K4, text: 'Akropolde bir tapınak terası bulunur; haberlere göre kazılarda bir tapınağa ait kripta (yeraltı odası) ve adak eşyaları ortaya çıkarıldı. (Yapının biçimi temsilîdir.)' },
    { id: 'liman', name: 'Batık liman', kicker: 'Batıda, denizde', at: [-65, -13], reach: 8, mark: [-78, 0.8, -42], source: K5, text: 'Akropolün batısında denize doğru uzanan antik liman ve mendireklerin bir bölümü bugün su altındadır. Taşların denizin içinde kaybolduğu yere bak. (Mesafe kısaltıldı, mendireğin biçimi temsilîdir.)' },
    { id: 'nehir', name: 'Filyos Çayı’nın ağzı', kicker: 'Doğuda', at: [79, -29], reach: 6, mark: [112, 2, -50], source: K1, text: 'Kent, antik çağda Billaios diye bilinen Filyos Çayı’nın denize döküldüğü yerin yakınında kuruldu. (Çayın konumu temsilîdir.)' },
    { id: 'kemer', name: 'Su kemeri', kicker: 'Güneyde', at: [-20, 28], reach: 9, mark: [-15, 11, 50], source: K1, text: 'Kente su getiren bir su kemeri, kazılarda ortaya çıkan yapılar arasındadır. (Kemerin yönü, uzunluğu ve göz sayısı temsilîdir.)' },
    { id: 'nekropol', name: 'Nekropol', kicker: 'Güneydoğuda', at: [73, 31], reach: 6, mark: [76, 4.6, 29], source: K2, text: 'Kentin mezarlığı da kazılan alanlar arasındadır. Mezarlar kentin dışına, yol kenarına yapılırdı; gelip geçen herkes adları okurdu. (Lahitlerin yeri ve biçimi temsilîdir.)' },
  ],
  giris: { kicker: 'Zonguldak · Filyos', title: 'Tios Antik Kenti', intro: 'Taş sokaktan yürü, tiyatroyu gör, denize bakan akropole tırman.', note: 'Yerleşim, uzaklıklar ve yapıların biçimi temsilîdir. Kriptanın bilgisi tek bir habere dayanır.', cta: 'Kente gir' },
  gorev: 'Kentin on bir durağını gör', son: { title: 'Tepeden deniz', text: 'Bir yanda çay, bir yanda batık liman. Tios’un gemileri buradan dünyaya açılıyordu.', kal: 'Kentte kal' },
  hava: { sis: '#dfe6e2', yakin: 200, uzak: 2300, pozlama: 1.05 },
  ufuk: { sirt: [[2200, 150, '#8fa39a']], taban: -6, deniz: [[1.7, 4.6]] },
  insan: [4, 4], ses: { freq: 320, gain: 0.1 },
};
export default yer;
