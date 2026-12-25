/** Side: metin ve görünüm. Model: scripts/blender/yerler/side.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Türkiye Turizm Ansiklopedisi: Side Antik Kenti', url: 'http://turkiyeturizmansiklopedisi.com/side-antik-kenti' };
const K2 = { title: 'Türkiye Müzeleri: Side Örenyeri', url: 'https://muze.gov.tr/muze-detay?sectionId=SDO01&distId=SDO' };
const K3 = { title: 'Turkish Archaeological News: Side tapınakları ve bazilikası', url: 'https://turkisharchaeonews.net/object/ancient-temples-and-byzantine-basilica-side' };
const K4 = { title: 'Belleten: Side Vespasianus Anıtı', url: 'https://belleten.gov.tr/tam-metin/2978/tur' };

const yer: Yer = {
  id: 'side', ad: 'Side Antik Kenti', accent: '#2f7f95', arka: '#e9eee9',
  bas: { yaw: 0, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'cesme', name: 'Anıtsal çeşme', kicker: 'Kapının karşısında', at: [-14, 128], reach: 8, mark: [-24, 4.4, 128], source: K1, text: 'Kente gelen yolcu önce bu büyük çeşmeyi görürdü. Üç büyük oyuktan akan su öndeki havuzda toplanırdı. Yorgun yolcular ve hayvanlar burada serinlerdi. (Sütunların yeri temsilîdir.)' },
    { id: 'ana-kapi', name: 'Ana kapı', kicker: 'İki kuleli giriş', at: [0, 119], reach: 7, mark: [7.5, 3, 114], source: K1, text: 'Side denize uzanan bir yarımadadır; karadan girişi bu surlar korurdu. Kapının iki yanında kuleler vardı. “Side” adı, Anadolu’nun eski bir dilinde “nar” demektir; nar kentin paralarında da görülür.' },
    { id: 'cadde', name: 'Sütunlu cadde', kicker: 'Kapıdan limana', at: [0, 74], reach: 8, mark: [-9.2, 3.4, 70], source: K2, text: 'Ana cadde kapıdan yarımadanın ucuna doğru giderdi. İki yanındaki sütunlu galerilerin altında dükkânlar sıralanırdı. Yağmurda da güneşte de rahatça yürünürdü. (Yol burada kısaltıldı ve düz çizildi.)' },
    { id: 'muze', name: 'Hamamdan müzeye', kicker: 'Agora hamamı', at: [-23, 66], reach: 8, mark: [-41, 1.6, 66], source: K2, text: 'Bu yapı Roma hamamıydı. Kazılarda bulunan heykelleri ve lahitleri koymak için onarıldı ve Side Müzesi oldu. Böylece eserler, bulundukları kentte kaldı. (Heykellerin dizilişi temsilîdir.)' },
    { id: 'agora', name: 'Agora ve Tykhe Tapınağı', kicker: 'Pazarın ortasında yuvarlak tapınak', at: [38, 64], reach: 8, mark: [46, 4, 64], source: K1, text: 'Agora pazar yeriydi; çevresi sütunlu galeri ve dükkândı. Ortadaki yuvarlak tapınak, kentin şansını koruduğuna inanılan tanrıça Tykhe’nindi. Dokuz basamakla çıkılır, on iki sütunu vardı.' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Yaslanacak tepe yoktu', at: [48, 1], reach: 8, mark: [48, 3, -11], source: K1, text: 'Birçok tiyatro bir yamaca yaslanır. Side ise düzdür; bu yüzden üst sıraları kemerler taşır. Yaklaşık 15.000 kişi sığardı. 5. ve 6. yüzyıllarda burası açık hava kilisesi olarak da kullanıldı.' },
    { id: 'kemer', name: 'Kemerli kapı', kicker: 'İmparatorun anıtı ve çeşme', at: [-4, 27], reach: 7, mark: [-11.4, 3, 22], source: K4, text: 'Büyük kemer sonradan örülerek küçük bir kapıya çevrildi, çünkü kent küçülmüştü. Yanındaki anıt imparator Vespasianus ile oğlu Titus içindi. Daha sonra çeşme yapıldı, 1961’de büyük bölümü onarıldı.' },
    { id: 'apollon', name: 'Apollon ve Athena tapınakları', kicker: 'Denizcilerin gördüğü sütunlar', at: [-5, -88], reach: 9, mark: [-9, 6, -93], source: K3, text: 'İki tapınak 2. yüzyılda yan yana, kıyıda yapıldı. Gemiyle gelenler kenti bu sütunlardan tanırdı. Apollon Tapınağı’nın beş sütunu 1980’lerde yeniden ayağa kaldırıldı. Üstlerinde Medusa başları vardır.' },
    { id: 'liman', name: 'Antik liman', kicker: 'Kentin geçim kapısı', at: [-48, -92], reach: 8, mark: [-58, 0.6, -92], source: K1, text: 'Side bu liman sayesinde zengin oldu. Liman sık sık kumla dolar, temizlenmesi gerekirdi. 1900 dolayında Girit’ten gelen aileler kalıntıların arasına yerleşti ve Selimiye köyünü kurdu.' },
  ],
  giris: { kicker: 'Antalya · Manavgat', title: 'Side Antik Kenti', intro: 'Kapıdan gir, sütunlu caddeyi izle, denizin kıyısındaki tapınaklara ulaş.', note: 'Yapıların planı kaynaklara göredir; aralarındaki uzaklıklar kısaltıldı. Köy evleri ve hangi sütunun kırık olduğu temsilîdir.', cta: 'Kente gir' },
  gorev: 'Side’nin dokuz durağını gör', son: { title: 'Nar kenti', text: 'Kapıdan limana kadar yürüdün. Side’de her yol denize çıkar.', kal: 'Kentte kal' },
  hava: { sis: '#e2e9ea', yakin: 260, uzak: 2600, pozlama: 1.05 },
  ufuk: { sirt: [[2500, 320, '#98a7ae']], taban: -4, deniz: [[1.7, 4.55]] },
  insan: [7, 6], ses: { freq: 300, gain: 0.1 },
};
export default yer;
