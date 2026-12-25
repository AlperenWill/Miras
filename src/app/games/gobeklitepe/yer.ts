/** Göbeklitepe: metin ve görünüm. Model: scripts/blender/yerler/gobeklitepe.py */
import type { Yer } from '../shared/yer/tur';
import { yapboz } from '../shared/yer/yapboz';

const TAS = { title: 'Taş Tepeler: Göbeklitepe, D yapısı', url: 'https://www.tastepeler.net/sites/gobekli-tepe/structures/enclosure-d/' };
const DAI = { title: 'Alman Arkeoloji Enstitüsü: Fotoğraflarla Göbekli Tepe', url: 'https://www.dainst.org/blogs/goebekli-tepe-in-images/594' };
const YUZEY = { title: 'Alman Arkeoloji Enstitüsü: Göbekli Tepe’de jeofizik araştırma', url: 'https://www.dainst.org/blogs/looking-beneath-the-surface-geophysical-surveys-at-goebekli-tepe/564' };
const P43 = { title: 'Tepe Telegrams (kazı ekibi): Hayvanlar ve başsız adam, 43 numaralı dikilitaş', url: 'https://tepetelegrams.wordpress.com/2016/10/14/of-animals-and-a-headless-man-gobekli-tepe-pillar-43/' };
const VIKI = { title: 'Vikipedi (İngilizce): Göbekli Tepe', url: 'https://en.wikipedia.org/wiki/G%C3%B6bekli_Tepe' };
const AA = { title: "Anadolu Ajansı: Göbeklitepe'de 30 yıldır süren kazılar", url: 'https://www.aa.com.tr/tr/kultur/gobeklitepede-30-yildir-suren-kazilarla-tarihin-sirlari-gun-yuzune-cikariliyor/3740643' };

const yer: Yer = {
  id: 'gobeklitepe', ad: 'Göbeklitepe', accent: '#a8743a', arka: '#efe6d3',
  bas: { yaw: 0.12, pitch: 0.02 }, foto: {},
  duraklar: [
    { id: 'hoyuk', name: 'Karnı şiş tepe', kicker: 'Keşif', at: [2.2, 30], reach: 6, mark: [6.6, 5, 29], source: AA, text: "Alan 1963'te İstanbul ve Chicago üniversitelerinin yüzey araştırmasında fark edildi. 1986'da Şavak Yıldız tarlasını sürerken bir heykel buldu. Klaus Schmidt 1994'te alanı yeniden inceledi, kazılar 1995'te başladı. UNESCO, Göbeklitepe'yi 2018'de Dünya Mirası Listesi'ne aldı." },
    { id: 'seyir', name: 'D yapısı', kicker: 'Yukarıdan bakış', at: [-8, 8.6], y: 3.5, reach: 4, mark: [-1.5, 4.6, 1], source: TAS, text: "Oval yapının uzunluğu yaklaşık 14 metredir. Ortada iki büyük dikilitaş, çevredeki duvarın içinde daha küçük dikilitaşlar durur; duvar boyunca taş bir seki uzanır. Yapı, yaklaşık 11.500 yıl önce, çanak çömleğin henüz bilinmediği dönemde yapıldı. (Merdivenin yeri ve taşların sırası temsilîdir. Gerçekte ziyaretçiler yapının içine inmez.)" },
    { id: 'd18', name: 'Merkez dikilitaşlar', kicker: 'Yüzsüz devler', at: [0, 2.2], y: 0, reach: 4, mark: [1.75, 2.6, 0.4], source: DAI, text: "Yaklaşık 5,5 metrelik iki T biçimli taş, insanı anlatıyor: üstteki yatay parça baş, yanlardaki kabartma kollar, öndeki parmaklar, altta kemer ve tilki postu. Yüzleri yok. Taşlar ana kayaya açılmış, yalnızca 20 santimetre derin yuvalarda durur. Doğudaki taşın kaidesinde sıra sıra ördekler var." },
    { id: 'p43', name: 'Akbabalı Taş', kicker: '43 numaralı dikilitaş', at: [-5.2, -3.6], y: 0, reach: 4.5, mark: [-3.6, 2.3, -5.3], source: P43, etkinlik: yapboz({ resim: 'gobeklitepe/d43.webp', kol: 3, sat: 4, oran: 0.6, soru: 'Kabartmayı onar: iki parçaya sırayla dokun, yer değiştirsinler', son: 'Akbaba yerine kondu' }), text: 'Akbaba, akrep, yılan ve başka kuşlar aynı taşta buluşur. Akbabanın kanadının ucunda yuvarlak bir biçim durur; altta başsız bir insan seçilir. Sahnenin anlamı bilinmiyor: ölü gömme gelenekleriyle ilgili olabileceği düşünülüyor. (Kabartma elle yeniden çizildi, ayrıntıları temsilîdir.)' },
    { id: 'ocak', name: 'Bitmemiş dev', kicker: 'Taş ocağı', at: [-31.6, 4.4], reach: 5, mark: [-39, 2.8, -1], source: VIKI, text: 'Dikilitaşlar tepenin kireçtaşı düzlüğünden kesildi. Ocakta, çevresi oyulmuş ama yerinden hiç sökülmemiş yaklaşık 7 metrelik bir T taşı hâlâ yatar. Metal alet yoktu; iş çakmaktaşı aletlerle yapıldı. (Ocağın yapıya uzaklığı kısaltıldı.)' },
    { id: 'aslan', name: 'Aslanlı yapı', kicker: 'Dikdörtgen dönem', at: [-7.2, -16.6], y: 2.8, reach: 4, mark: [-3, 4.2, -18.4], source: VIKI, text: 'Daha geç dönemde yuvarlak yapıların yerini küçük, dikdörtgen planlı odalar aldı. Bu odalardan birindeki dikilitaşlarda aslan benzeri hayvanlar kabartılmıştır. Zemini, kireç harçlı sert bir dökme tabandır. (Yerleşimi ve ölçüleri temsilîdir.)' },
    { id: 'gomulu', name: 'Toprağın altında kalanlar', kicker: 'Jeofizik', at: [13.4, 14.6], reach: 5, mark: [20, 4.4, 10], source: YUZEY, text: 'Yer altını kazmadan gösteren ölçümler, tepede en az yirmi yapı daha olduğunu düşündürüyor. Bugüne kadar alanın yalnızca küçük bir bölümü kazıldı. Kazmadan bırakmak da bir koruma yoludur: gelecekte daha iyi yöntemler olabilir.' },
  ],
  giris: { kicker: 'Şanlıurfa · Haliliye', title: 'Göbeklitepe', intro: 'Yürüyüş yolundan bak, merdivenden in, yüzü olmayan devlerin arasında dur.', note: 'Bilgiler kazı ekibinin ve kurumların sayfalarından alındı. Model elle yapıldı; taşların sırası, kabartmaların ayrıntısı, merdiven ve uzaklıklar temsilîdir. Gerçekte yapıların içine girilmez.', cta: 'Tepeye yürü' },
  gorev: 'Tepedeki yedi durağı gör', son: { title: 'On bir bin yıl önce', text: 'Çanak çömlekten, yazıdan ve metalden önce insanlar burada birlikte taş dikti. Neden diktiklerini hâlâ bilmiyoruz.', kal: 'Tepede kal' },
  hava: { sis: '#e9e2d0', yakin: 170, uzak: 2000, pozlama: 0.88 },
  ufuk: { sirt: [[2200, 150, '#a59c7e']], taban: -6 },
  insan: [5, 5], ses: { freq: 230, gain: 0.05 },
};
export default yer;
