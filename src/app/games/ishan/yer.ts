/** İşhan Kilisesi: metin ve görünüm. Model: scripts/blender/yerler/ishan.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Wikipedia: Ishkhani', url: 'https://en.wikipedia.org/wiki/Ishkhani' };
const K2 = { title: 'Küre Ansiklopedisi: İşhan Kilisesi', url: 'https://kureansiklopedi.com/tr/detay/ishan-kilisesi-33e38' };
const K3 = { title: 'Habertürk: Kapalı kiliseye taş üzerinden ziyaret', url: 'https://www.haberturk.com/kapali-kiliseye-tas-uzerinden-ziyaret-3702056' };

const yer: Yer = {
  id: 'ishan', ad: 'İşhan Kilisesi', accent: '#a0632f', arka: '#ece4d2',
  bas: { yaw: 0.03, pitch: 0.08 }, foto: {},
  duraklar: [
    { id: 'plan', name: 'Haç planlı kilise', kicker: 'Plan', at: [4, 21], reach: 7, mark: [3, 9, 10.4], source: K1, text: "Kilise haç planlıdır; dıştan yaklaşık 35 × 20,75 m'dir. Güney, batı ve kuzey cephelerine 12. ile 14. yüzyıllar arasında giriş yapıları eklenmiştir." },
    { id: 'aslan', name: 'Aslan ile ejder', kicker: 'Pencere eşiğinde', at: [-5.1, 10.6], reach: 5, mark: [-5.1, 2.6, 6.9], source: K1, text: 'Cephede 22 ayrı geometrik ve bitkisel desen var. İnsan ya da hayvan ise yalnız bir yerde: batı kolunun güney cephesinde, bir pencerenin eşiğinde. Bir aslan, ejder ya da yılan olduğu düşünülen bir yaratıkla boğuşuyor. (Kabartma yeniden çizimdir.)' },
    { id: 'sapel', name: 'Şapel yazıtı', kicker: '1006', at: [-27.35, 20.8], reach: 5, mark: [-27.35, 3.4, 18.9], source: K1, text: 'Kapının üstündeki Gürcüce yazıta göre Kral I. Gurgen (öl. 1008) bu küçük şapeli Meryem Ana’ya adadı. Dıştan 10,30 × 5,70 metredir. (Oyundaki yazıt işaretleri okunmaz; temsilîdir.)' },
    { id: 'ic-sapel', name: 'Şapelin içi', kicker: 'Apsis', at: [-27.75, 16], y: 0.05, reach: 4, mark: [-23.6, 2.6, 16], source: K1, text: 'Duvarların bir zamanlar resimli olduğu sanılıyor. Bugün yalnız apsistekiler seçilebiliyor; tahtta oturan İsa onlardan biri. (Buradaki resim başka bir kilisenin taramasından alınmıştır, temsilîdir.)' },
    { id: 'tarih', name: 'Tarihler çelişiyor', kicker: 'Tarih', at: [-25, 0], reach: 6, mark: [-18, 4, 0], source: K2, text: "Kuruluşu kaynaklarda 7. yüzyıla, hatta 6. yüzyıla dayandırılır; bir kaynak yapımın 955'te başlayıp 1027'de bittiğini yazar. Bugünkü biçimini genellikle 1032'de Başpiskopos Anton'un yaptırdığı yenilemeyle aldığı kabul edilir." },
    { id: 'payeler', name: 'Dört serbest paye', kicker: 'Kubbeyi taşıyanlar', at: [-8, 0], y: 0.06, reach: 6, mark: [-1.6, 3, 4.7], source: K1, text: 'Kubbe, her biri yaklaşık iki metre çapında dört serbest payeye oturur. Batı kolu kuzey ve güney kollarının üç katı uzunluktadır. (Yan bölmelerin düzeni temsilîdir.)' },
    { id: 'kubbe', name: 'Göğe yükselen haç', kicker: 'Kubbe', at: [2.4, 0.6], y: 0.06, reach: 6, mark: [3, 20.4, 0], source: K1, text: 'Kubbede dört uçan melek taşlı bir haçı göğe taşır. Kasnakta sekiz pencerenin arasında sekiz figür durur; 1032 onarımında başlarının yerine yuvarlak pencereler açılmıştı. (Resimler yeniden çizimdir.)' },
    { id: 'apsis', name: 'Sekiz sütunlu apsis', kicker: 'En eski bölüm', at: [8.4, 0], y: 0.06, reach: 5, mark: [13.6, 3.4, 0], source: K1, text: 'Apsis duvar yerine kemerlerle çevrili. Kemerler sekiz tek parça sütuna oturur, başlıkları küp biçimindedir. Arkada dolaşılabilen bir koridor vardır. Bu düzenin yakındaki Bana Kilisesi’ni örnek aldığı düşünülür.' },
    { id: 'koridor', name: 'Apsisin arkası', kicker: 'Koridor', at: [15.4, 0], y: 0.06, reach: 4, mark: [11.6, 3.2, 1.5], source: K1, text: 'Sütunların arasından kiliseye geriye doğru bakıyorsun. Işık önce koridora, oradan kemerlerin arasından apsise süzülür.' },
    { id: 'koruma', name: 'Restorasyon', kicker: 'Bugün', at: [21, 8], reach: 7, mark: [12, 14, 2], source: K3, text: 'Kilise 1987’den beri koruma altında. Türkiye ile Gürcistan arasındaki protokolle 2012’de restorasyon başladı. Kaynaklar kilisenin ziyarete kapalı olduğunu, gelenlerin taşa çıkıp pencereden baktığını yazar; oyunda içeri girebilirsin.' },
  ],
  giris: { kicker: 'Artvin · Yusufeli', title: 'İşhan Kilisesi', intro: 'Şapelin kapısındaki yazıtı bul, kiliseye gir, sekiz sütunlu apsisin arkasına dolan.', note: 'Dış ölçüler kaynaktan. Yükseklikler, yan bölmeler, giriş yapıları, resimler ve köy temsilîdir. Fresk dokusu JaminWolfe ve andrea.notarstefano’nun Ihlara ve Göreme taramalarından kesildi (CC BY 4.0); bu yapının kendi resimleri değildir.', cta: 'Kiliseye yürü' },
  gorev: 'Kubbeye ve apsise bak', son: { title: 'Bin yıllık taş', text: 'Taşlar 11. yüzyıldan, apsis daha da eski. Kubbedeki haç hâlâ dört meleğin elinde.', kal: 'Kilisede kal' },
  hava: { sis: '#e3e7e6', yakin: 220, uzak: 2600, pozlama: 1.05 },
  ufuk: { sirt: [[2700, 520, '#a9b3b6'], [1900, 330, '#98a59c']], taban: -8 },
  insan: [6, 4], ses: { freq: 300, gain: 0.05 },
};
export default yer;
