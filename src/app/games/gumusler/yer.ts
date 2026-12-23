/** Gümüşler Manastırı: metin ve görünüm. Model: scripts/blender/yerler/gumusler.py */
import type { Yer } from '../shared/yer/tur';

const AA = { title: 'Anadolu Ajansı (7.8.2024): Gümüşler Manastırı', url: 'https://www.aa.com.tr/tr/kultur/gumusler-manastiri-gulen-meryem-ana-freskiyle-one-cikiyor/3297542' };
const KURE = { title: 'KÜRE Ansiklopedi: Gümüşler Manastırı', url: 'https://kureansiklopedi.com/tr/detay/gumusler-manastiri-0e5b4' };

const yer: Yer = {
  id: 'gumusler', ad: 'Gümüşler Manastırı', accent: '#a0622d', arka: '#eee4d3',
  bas: { yaw: 0.12, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'giris', name: 'Dışarıdan bakış', kicker: 'Görünen yalnızca bir kapı', at: [0, 33], reach: 5, mark: [0, 3, 30], source: AA, text: 'Kayanın içinde ne olduğu dışarıdan anlaşılmaz. Manastırın 8 ile 12. yüzyıllar arasında yapıldığı tahmin ediliyor. Çevresindeki kayalarda yaklaşık 1,5 kilometre boyunca başka oyma yerleşimler var.' },
    { id: 'avlu', name: 'Açık avlu', kicker: '15 metre geniş, 14 metre derin', at: [0, 1], reach: 5, mark: [0, 2.6, 0], source: AA, text: 'Avlu duvarları örülmedi; kayanın ortası yukarıdan aşağı boşaltıldı. Bölgede böyle kare ve üstü açık avlulu başka manastır yok. Odaların hepsi bu avluya açılır. Yerdeki uzun çukurlar mezardır.' },
    { id: 'narteks', name: 'Giriş odası', kicker: 'Kiliseden önce durulan yer', at: [0, -10.1], reach: 2.6, mark: [1.8, 2.3, -10.1], source: KURE, text: 'Kiliseye doğrudan girilmez; önce bu ön oda gelir, adı nartekstir. Yapı 1973’ten beri birinci derece arkeolojik sit alanı olarak korunuyor.' },
    { id: 'kilise', name: 'Kaya kilisesi', kicker: 'Gülen Meryem Ana', at: [0, -16.2], reach: 3.4, mark: [0, 2.6, -19.4], source: AA, text: 'Dört kalın destek kubbeyi taşır; hepsi kayanın kendisidir. Duvarındaki Meryem resmi “Gülen Meryem Ana” diye tanınır ve Anadolu’da tek örnek olduğu söylenir. Resimleri 1963’te İngiliz restoratör Michael Gough temizleyip onardı.' },
    { id: 'depo', name: 'Küplü depo', kicker: 'Kışlık yiyecek burada dururdu', at: [-12, -2.4], reach: 3.2, mark: [-12, 1.9, -5.2], source: AA, text: 'Manastırda saklama küpleri, mutfak ve kiler bulunur. Kayanın içi yaz kış serin kalır; tahıl, yağ ve şarap uzun süre bozulmaz. Arka duvardaki alçak kapı aşağıya iner.' },
    { id: 'yeralti', name: 'Yer altı odası', kicker: 'Tehlikede saklanılan kat', at: [-17.5, -12.6], y: -2.4, reach: 3, mark: [-17.5, -0.7, -14], source: AA, text: 'Batı yanında iki katlı bir yer altı şehri var. Geçitler bilerek alçak ve dar yapılmış. Kapının yanındaki yuvarlak taş yuvarlanınca geçit kapanır; benzerleri Kapadokya’daki öteki yer altı şehirlerinde de görülür.' },
    { id: 'mutfak', name: 'Mutfak', kicker: 'Ocak yere gömülü', at: [-11, 2.6], reach: 2.6, mark: [-12.4, 1.5, 3.4], source: AA, text: 'Yuvarlak ocak tandıra benzer: ateş dibinde yanar, ekmek iç duvarına yapıştırılır. Bölgedeki manastırların çoğunda mutfak ve yemekhane birlikte yapılmıştır.' },
    { id: 'kesis', name: 'Keşiş odaları', kicker: 'Yatak da masa da kayadan', at: [12.2, -1.6], reach: 2.8, mark: [12.2, 1.7, -3.4], source: AA, text: 'Avlunun doğu, güney ve batısındaki odalarda keşişler yaşar ve çalışırdı. Eşya taşımak yerine masa, sıra ve sedir oda oyulurken yerinde bırakıldı.' },
  ],
  giris: { kicker: 'Niğde · Gümüşler · 8–12. yüzyıl', title: 'Gümüşler Manastırı', intro: 'Tek bir kapı, arkasında kayanın içine açılmış koca bir avlu. Odaları dolaş, merdivenden yer altına in.', note: 'Avlunun ölçüsü ve odaların hangi yönde olduğu Anadolu Ajansı haberinden alındı. Oda ölçüleri ve eşyalar temsilîdir. Duvarlardaki fresk dokusu JaminWolfe ve andrea.notarstefano’nun Ihlara ve Göreme taramalarından kesildi (CC BY 4.0); Gümüşler’in kendi resimleri değildir.', cta: 'Kapıya yürü' },
  gorev: 'Kayanın içindeki manastırı gez', son: { title: 'Bütün odaları gördün', text: 'Kilise, mutfak, depo, saklanma yeri… Hepsi tek bir kayanın içinde ve hepsi eksiltilerek yapılmış.', kal: 'Gezmeye devam et' },
  hava: { sis: '#e9e2d2', yakin: 120, uzak: 1500, pozlama: 1 },
  ufuk: { sirt: [[2200, 330, '#b5a896'], [1600, 190, '#a9a083']], taban: -20 },
  insan: [3, 4], ses: { freq: 360, gain: 0.045 },
};
export default yer;
