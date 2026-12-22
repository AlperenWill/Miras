/** Amasra: metin ve görünüm. Model: scripts/blender/yerler/amasra.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Jolly Tur: Amasra rehberi', url: 'https://www.jollytur.com/blog/?p=28932' };
const K2 = { title: 'Küre Ansiklopedisi: Amasra Kalesi', url: 'https://kureansiklopedi.com/tr/detay/amasra-kalesi-84c1d' };
const K3 = { title: 'Türkiye Gazetesi: Dünyanın ve Fatih’in göz bebeği Amasra', url: 'https://www.turkiyegazetesi.com.tr/kose-yazilari/behcet-fakihoglu-irfan-ozfatura/dunyanin-ve-fatihin-goz-bebegi-amasra-436602' };
const K4 = { title: 'Küre Ansiklopedisi: Kemere Köprüsü', url: 'https://kureansiklopedi.com/tr/detay/kemere-koprusu-8d24b' };
const K5 = { title: 'DergiPark: Amasra’nın fethi', url: 'https://dergipark.org.tr/en/download/article-file/861021' };

const yer: Yer = {
  id: 'amasra', ad: 'Amasra', accent: '#2b6f9a', arka: '#d8e5ec',
  bas: { yaw: 0, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'iki-liman', name: 'İki liman', kicker: 'Kıyı', at: [0, 67], reach: 8, mark: [18, 3, 60], source: K1, text: "Amasra iki limanın arasında kurulmuştur: batıda Küçük Liman, doğuda Büyük Liman. Kalenin kara tarafındaki girişlerinden biri Zindan Kapısı'dır. (Kapı adları kaynaklarda farklı verilir.)" },
    { id: 'cenova', name: 'Cenova arması', kicker: 'Kapının üstünde', at: [0, 51.6], reach: 6, mark: [0, 6.6, 46.2], source: K2, text: 'Kale Cenevizliler döneminde genişletildi, 14. ve 15. yüzyıllarda büyük onarımlar gördü. Duvarlara haçlı Cenova armaları yerleştirdiler: buranın kime ait olduğu uzaktan okunsun diye. (Armanın yeri ve biçimi temsilîdir.)' },
    { id: 'aile', name: 'Aile arması', kicker: 'Kulenin yüzünde', at: [5, 52.4], reach: 4, mark: [5, 4, 49.6], source: K1, text: 'Bazı taşlara dönemin önde gelen ailelerinin armaları işlendi; bir kaynak özellikle Adorno ailesini anar. Armaların bir kısmı yerinde duruyor, bir kısmı kentteki yapılara taşındı. (Armanın biçimi temsilîdir.)' },
    { id: 'fatih', name: 'Fatih Camii', kicker: 'Kiliseden camiye', at: [-22, 14.6], y: 8.75, reach: 6, mark: [-22, 10.6, 3.4], source: K3, text: 'Bu yapı Bizans döneminde kiliseydi. Fatih 1460’ta Amasra’yı alınca camiye çevrildi. Duvarların taş ve tuğla sırası o ilk yapıdan kalma bir alışkanlıktır. (Planı ve içi temsilîdir.)' },
    { id: 'iki-kale', name: 'Zindan ve Sormagir', kicker: 'Kale', at: [33, 9], reach: 7, mark: [40, 10.4, 14], source: K2, text: "Kale iki bölümden oluşur: yarımadadaki Zindan Kalesi ve Boztepe'deki Sormagir Kalesi. Kalede Roma, Bizans, Ceneviz ve Osmanlı dönemlerinin izleri vardır. 2013'te UNESCO Dünya Mirası Geçici Listesi'ne alındı." },
    { id: 'kartal', name: 'Kartal', kicker: 'Surdaki figürler', at: [1.8, -11.6], reach: 4, mark: [2.35, 9.6, -14.5], source: K2, text: 'Surlarda armaların yanında kartal, öküzbaşı, Eros ve Medusa gibi figürlü taşlar da var. Gezerken başını kaldır; duvarlar hâlâ bakıyor. (Kabartmanın biçimi ve yeri temsilîdir.)' },
    { id: 'okuz', name: 'Öküzbaşı', kicker: 'Köprü kapısında', at: [-1.2, -21], y: 7.1, reach: 5, mark: [-1.9, 11.4, -17.3], source: K2, text: 'Boynuzları çelenkli öküz başı, Roma sunaklarında sık görülen bir motiftir. Surlardaki örnek eski bir yapıdan alınıp burada yeniden kullanılmış olabilir; bunu doğrulayan bir kaynak bulamadım. (Biçimi temsilîdir.)' },
    { id: 'kemere', name: 'Kemere Köprüsü', kicker: 'Köprü', at: [0, -31], y: 7.5, reach: 6, mark: [2.4, 8.6, -31], source: K4, text: 'İki kaleyi Roma döneminden kalma tek gözlü, yuvarlak kemerli taş köprü bağlar. Bizanslılar köprüyü 9. yüzyılda güçlendirdi.' },
    { id: 'boztepe', name: 'Çeşm-i Cihan', kicker: 'Boztepe’den bakış', at: [0, -78.4], reach: 7, mark: [0, 28, -68], source: K5, text: 'Anlatılana göre Fatih kenti ilk gördüğünde yanındakine “Lala, Çeşm-i Cihan bu mu ola?” demiş: dünyanın gözü burası mı? Söz bir rivayettir. Ama buradan bakınca nedenini anlarsın: iki liman, bir köprü, bir avuç ev.' },
  ],
  giris: { kicker: 'Bartın', title: 'Amasra', intro: 'Çarşıdan kaleye gir, surdaki armaları bul, köprüden Boztepe’ye geç.', note: 'Yarımadanın ölçüsü, evler, caminin planı ve kabartmaların yeri temsilîdir.', cta: 'Kaleye yürü' },
  gorev: 'Dört arma, bir köprü, bir manzara', son: { title: 'Dünyanın gözü', text: 'İki liman, bir köprü, bir avuç ev. Fatih’in sorduğu soruya artık sen de cevap verebilirsin.', kal: 'Manzarada kal' },
  hava: { sis: '#dde6ea', yakin: 200, uzak: 2400, pozlama: 1.05 },
  ufuk: { sirt: [[2300, 240, '#8aa394']], taban: -6, deniz: [[1.6, 4.7]] },
  insan: [9, 8], ses: { freq: 330, gain: 0.1 },
};
export default yer;
