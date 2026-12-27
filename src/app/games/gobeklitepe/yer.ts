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
    { id: 'hoyuk', name: 'Karnı şiş tepe', kicker: 'Keşif', at: [5.4, 43.8], reach: 2.5, mark: [6.2, 4.6, 39], source: AA, text: "Alan 1963'te İstanbul ve Chicago üniversitelerinin yüzey araştırmasında fark edildi. 1986'da Şavak Yıldız tarlasını sürerken bir heykel buldu. Klaus Schmidt 1994'te alanı yeniden inceledi, kazılar 1995'te başladı. UNESCO, Göbeklitepe'yi 2018'de Dünya Mirası Listesi'ne aldı." },
    { id: 'seyir', name: 'D yapısı', kicker: 'Yukarıdan bakış', at: [-17, -13.3], y: 6, reach: 4, mark: [-4.9, 5.6, -14.3], source: TAS, text: "Oval yapının uzunluğu yaklaşık 14 metredir. Ortada iki büyük dikilitaş, çevredeki duvarın içinde daha küçük dikilitaşlar durur; duvar boyunca taş bir seki uzanır. Yapı, yaklaşık 11.500 yıl önce, çanak çömleğin henüz bilinmediği dönemde yapıldı. (Önündeki kazı alanı gerçek yapının üç boyutlu taramasıdır. Yürüyüş yolunun biçimi temsilîdir.)" },
    { id: 'd18', name: 'Merkez dikilitaşlar', kicker: 'Yüzsüz devler', at: [-3.1, -13.6], y: 3.0, reach: 4, mark: [0.4, 5.6, -14.3], source: DAI, text: "Yaklaşık 5,5 metrelik iki T biçimli taş, insanı anlatıyor: üstteki yatay parça baş, yanlardaki kabartma kollar, öndeki parmaklar, altta kemer ve tilki postu. Yüzleri yok. Taşlar ana kayaya açılmış, yalnızca 20 santimetre derin yuvalarda durur. Doğudaki taşın kaidesinde sıra sıra ördekler var. (Taşlar taramadan gelir; çevrelerindeki direkler kazı ekibinin desteğidir. Bu iskele temsilîdir, gerçekte ziyaretçi yapının içine girmez.)" },
    { id: 'p43', name: 'Akbabalı Taş', kicker: '43 numaralı dikilitaş', at: [7.6, 34.6], reach: 4.5, mark: [9.9, 5.4, 31.9], source: P43, etkinlik: yapboz({ resim: 'gobeklitepe/d43.webp', kol: 3, sat: 4, oran: 0.6, soru: 'Kabartmayı onar: iki parçaya sırayla dokun, yer değiştirsinler', son: 'Akbaba yerine kondu' }), text: 'Akbaba, akrep, yılan ve başka kuşlar aynı taşta buluşur. Akbabanın kanadının ucunda yuvarlak bir biçim durur; altta başsız bir insan seçilir. Sahnenin anlamı bilinmiyor: ölü gömme gelenekleriyle ilgili olabileceği düşünülüyor. (Asıl taş D yapısındadır; taramada kabartması seçilmediği için burada elle çizilmiş bir kopyası duruyor. Ayrıntıları temsilîdir.)' },
    { id: 'ocak', name: 'Bitmemiş dev', kicker: 'Taş ocağı', at: [-31.6, 4.4], reach: 5, mark: [-39, 2.8, -1], source: VIKI, text: 'Dikilitaşlar tepenin kireçtaşı düzlüğünden kesildi. Ocakta, çevresi oyulmuş ama yerinden hiç sökülmemiş yaklaşık 7 metrelik bir T taşı hâlâ yatar. Metal alet yoktu; iş çakmaktaşı aletlerle yapıldı. (Ocağın yapıya uzaklığı kısaltıldı.)' },
    { id: 'aslan', name: 'Aslanlı yapı', kicker: 'Dikdörtgen dönem', at: [28.3, -2.1], y: 4.5, reach: 4, mark: [32.3, 6.2, -3.9], source: VIKI, text: 'Daha geç dönemde yuvarlak yapıların yerini küçük, dikdörtgen planlı odalar aldı. Bu odalardan birindeki dikilitaşlarda aslan benzeri hayvanlar kabartılmıştır. Zemini, kireç harçlı sert bir dökme tabandır. (Yerleşimi ve ölçüleri temsilîdir.)' },
    { id: 'gomulu', name: 'Toprağın altında kalanlar', kicker: 'Jeofizik', at: [14, 27.5], reach: 5, mark: [24, 4.6, 24], source: YUZEY, text: 'Yer altını kazmadan gösteren ölçümler, tepede en az yirmi yapı daha olduğunu düşündürüyor. Bugüne kadar alanın yalnızca küçük bir bölümü kazıldı. Kazmadan bırakmak da bir koruma yoludur: gelecekte daha iyi yöntemler olabilir.' },
  ],
  giris: { kicker: 'Şanlıurfa · Haliliye', title: 'Göbeklitepe', intro: 'Yürüyüş yolundan dört yapıya bak, iskeleye in, yüzü olmayan devlerin arasında dur.', note: 'Bilgiler kazı ekibinin ve kurumların sayfalarından alındı. Kazı alanı, rmark’ın üç boyutlu taramasıdır (Sketchfab, CC BY 4.0), oyuna uyarlandı. Yürüyüş yolu, iskele, kopya taşlar ve uzaklıklar temsilîdir. Gerçekte yapıların içine girilmez.', cta: 'Tepeye yürü' },
  tabela: {
    sozlesme: { baslik: 'Dünya Mirası Sözleşmesi', metin: "Bazı yerler yalnızca bulunduğu ülkenin değil, bütün insanlığın mirasıdır. Dünya Mirası Sözleşmesi bu düşünceyle yazıldı ve 1972'de UNESCO'da kabul edildi. Göbeklitepe de Dünya Mirası Listesi'nde yer alır.", kaynak: 'whc.unesco.org/en/conventiontext' },
    koruma: { baslik: 'Mirası kim korur?', metin: "Türkiye'de kültür varlıklarının ve müzelerin korunmasından Kültür ve Turizm Bakanlığı sorumludur. Ziyaretçiye de iş düşer: taşlara dokunma, işaretli yoldan ayrılma.", kaynak: 'kvmgm.ktb.gov.tr' },
    ebru: { baslik: 'Ebru: elle tutulmayan miras', metin: "Miras yalnızca taş yapılardan oluşmaz. Ebruda boyalar suyun üstüne serpilir, oluşan desen kâğıda alınır. Somut olmayan kültürel miras sayılan bu sanat, 2014'te UNESCO'nun listesine girdi.", kaynak: 'ich.unesco.org' },
  },
  gorev: 'Yedi durağı gör', son: { title: 'On bir bin yıl önce', text: 'Çanak çömlekten, yazıdan ve metalden önce insanlar burada birlikte taş dikti. Neden diktiklerini hâlâ bilmiyoruz.', kal: 'Tepede kal' },
  hava: { sis: '#e9e2d0', yakin: 170, uzak: 2000, pozlama: 0.88 },
  ufuk: { sirt: [[2200, 150, '#a59c7e']], taban: -6 },
  insan: [5, 5], ses: { freq: 230, gain: 0.05 },
};
export default yer;
