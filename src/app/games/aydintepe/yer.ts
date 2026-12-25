/** Aydıntepe Yeraltı Şehri: metin ve görünüm. Model: scripts/blender/yerler/aydintepe.py */
import type { Yer } from '../shared/yer/tur';

const BEL = { title: 'Aydıntepe Belediyesi: Yeraltı Şehri', url: 'https://www.aydintepe.bel.tr/sayfa/yeralti-sehri' };
const AMI = { title: 'DergiPark, Amisos: Aydıntepe Yeraltı Şehri', url: 'https://dergipark.org.tr/tr/pub/amisos/article/1257965' };
const KUR = { title: 'Küre Ansiklopedisi: Aydıntepe Yeraltı Şehri', url: 'https://kureansiklopedi.com/tr/detay/aydintepe-yeralti-sehri-4d44c' };
const KAR = { title: 'karadeniz.gov.tr: Aydıntepe Yer Altı Şehri', url: 'https://karadeniz.gov.tr/aydintepe-yer-alti-sehri-2/' };
const AA = { title: 'Anadolu Ajansı: Göçükler nedeniyle kapanan yer altı şehri', url: 'https://www.aa.com.tr/tr/yasam/gocukler-nedeniyle-kapanan-aydintepe-yer-alti-sehri-yeniden-ayaga-kaldirilacak/2647591' };

const yer: Yer = {
  id: 'aydintepe', ad: 'Aydıntepe Yeraltı Şehri', accent: '#8c7a4a', arka: '#ece7d4',
  bas: { yaw: 0.1, pitch: 0.02 }, foto: {},
  duraklar: [
    { id: 'giris', name: 'Evlerin altındaki kapı', kicker: 'Giriş', at: [0, 17], reach: 5, mark: [0, 2, 12], source: BEL, text: 'Şehir, Aydıntepe ilçe merkezinin hemen altındadır: tavanı yüzeyin yalnızca 2–2,5 metre altında başlar. Kazılar 1989–1990 ile 1997’de yapıldı. (Giriş yapısı ve çevredeki evler temsilîdir.)' },
    { id: 'galeri', name: 'Tonozlu galeri', kicker: 'Yapı malzemesi yok', at: [0, 0], y: -4.5, reach: 4, mark: [0, -2.8, -4], source: KAR, text: 'Burada tuğla da harç da yok: her şey yumuşak tüf kayanın oyulmasıyla ortaya çıktı. Galeriler yaklaşık bir metre genişlikte, 2–2,5 metre yüksekliktedir ve üstleri tonoz biçimindedir. (Oyunda rahat geçilsin diye biraz genişletildi.)' },
    { id: 'nobet', name: 'Gözetleme odası', kicker: 'Koni biçimli delik', at: [-2.4, -3.3], y: -4.5, reach: 2.6, mark: [-2.7, -1.6, -3.3], source: AMI, text: 'Başını kaldır: yukarı doğru daralan koni biçimli delik hem hava hem ışık getirir. Galerilerin birkaç yerinde böyle delikler ve gözetleme yerleri bulunur.' },
    { id: 'salon', name: 'Genişleyen salon', kicker: 'İki yanda odalar', at: [0, -15], y: -4.5, reach: 4, mark: [0, -2.6, -18], source: KAR, text: 'Galeri yer yer genişler ve iki yanına odalar açılır. Duvarlardaki küçük oyuklar kandil içindi. (Salonun ölçüleri ve odaların sayısı temsilîdir.)' },
    { id: 'oda', name: 'Küçük odalar', kicker: '3–8 metrekare', at: [3, -17.2], y: -4.5, reach: 2.6, mark: [4, -3.4, -17.2], source: BEL, text: 'Odaların çoğu 3 ile 8 metrekare arasındadır. İnsanlar burada sürekli mi yaşadı, yoksa tehlike anında mı saklandı? Kesin yanıt yok. (Sekiler ve küpler temsilîdir.)' },
    { id: 'havuz', name: 'Su havuzu', kicker: 'Batı ucu', at: [-13.4, -23.6], y: -4.5, reach: 4, mark: [-15.4, -3.8, -25.2], source: KUR, text: 'Yapıda suyun toplandığı bir havuz bölümü olduğu aktarılır. Yerin altında su hem yaşam hem tehlikeydi: sızan su bir yerde toplanmalıydı. (Havuzun biçimi ve yeri temsilîdir.)' },
    { id: 'sapel', name: 'Şapel mi?', kicker: 'Doğu salonu', at: [11.4, -24.9], y: -4.5, reach: 4, mark: [15, -3, -24.9], source: KUR, text: 'Bazı araştırmacılar bir bölümün ibadet yeri olabileceğini düşünüyor. Şehri erken Hristiyanların sığınmak için kullandığı görüşü yaygındır; ama kim tarafından ve ne zaman oyulduğu hâlâ tartışılıyor. (Niş, haç ve sekiler temsilîdir.)' },
    { id: 'gocuk', name: 'Göçük', kicker: 'Koruma sorunu', at: [-5.3, -29], y: -4.5, reach: 4, mark: [-5.3, -3.4, -33], source: AA, text: 'Tüf kolay oyulur ama kolay da çöker. Göçükler nedeniyle şehir ziyarete kapatıldı ve onarım için çalışma başlatıldı. Gitmeden önce açık olup olmadığını yetkililere sor. (Göçüğün yeri ve dikmeler temsilîdir.)' },
  ],
  giris: { kicker: 'Bayburt · Aydıntepe', title: 'Yeraltı Şehri', intro: 'Merdivenden in, kandilleri izle, galerinin iki ucunu bul.', note: 'Bilgiler belediye, makale ve haberlerden alındı. Planın çizimi temsilîdir; gezilen bölüm gerçeğin küçük bir parçasıdır.', cta: 'Aşağı in' },
  gorev: 'Yerin altındaki sekiz durağı bul', son: { title: 'Tekrar gün ışığı', text: 'Üstünde evler, altında unutulmuş bir şehir. Kimin oyduğunu hâlâ araştırıyorlar.', kal: 'Aşağıda kal' },
  hava: { sis: '#dfe3da', yakin: 150, uzak: 1700, pozlama: 1.15 },
  ufuk: { sirt: [[2000, 260, '#94a08a']], taban: -4 },
  insan: [3, 4], ses: { freq: 150, gain: 0.05 },
};
export default yer;
