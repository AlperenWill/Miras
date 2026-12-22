/** Giresun Adası: metin ve görünüm. Model: scripts/blender/yerler/giresun_adasi.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Wikipedia: Giresun Island', url: 'https://en.wikipedia.org/wiki/Giresun_Island' };
const K2 = { title: 'DergiPark: Doğu Karadeniz’de antik bir yerleşim: Aretias/Khalkeritis Adası (Giresun Adası)', url: 'https://dergipark.org.tr/tr/download/article-file/460302' };
const K3 = { title: 'Hürriyet Daily News: Excavations reveal religious history of Giresun Island', url: 'https://hurriyetdailynews.com/excavations-reveal-religious-history-of-giresun-island-104830' };
const K4 = { title: 'Arkeolojik Haber: Giresun Adası', url: 'https://www.arkeolojikhaber.com/haber-giresun-adasi-artik-yabanci-turistlerin-de-gezi-listesinde-yer-aliyir-37776/' };
const K5 = { title: 'Wikipedia: Hamza Stone', url: 'https://en.wikipedia.org/wiki/Hamza_Stone' };
const K6 = { title: 'Küre Ansiklopedisi: Giresun Adası', url: 'https://kureansiklopedi.com/tr/detay/giresun-adasi-aa417' };

const yer: Yer = {
  id: 'giresun-adasi', ad: 'Giresun Adası', accent: '#2f7a5a', arka: '#d9e8df',
  bas: { yaw: 0.05, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'ada', name: "Ares'in adası", kicker: 'Ad', at: [1, 44], reach: 6, mark: [-2, 6.5, 36], source: K1, text: "Ada antik kaynaklarda Aretias olarak geçer; \"Ares'in adası\" anlamına gelen Areos Nesos adı da kullanılmıştır. Roma döneminde Khalkeritis adıyla da anıldığı aktarılır." },
    { id: 'temel', name: 'Tapınak temelleri', kicker: 'Helenistik', at: [-5, 11.4], reach: 5, mark: [-4, 10.4, 8.4], source: K2, text: 'Kilisenin altında Helenistik dönemden kalma bir tapınağın temel taşları bulunmuştur; kilisenin bazı duvarları bu temelin üzerine oturtulmuştur. Tapınağın tarihi kaynaklarda farklı verilir.' },
    { id: 'kilise', name: 'Katolikon', kicker: 'Bizans', at: [-5.6, -1.6], y: 9.72, reach: 6, mark: [8, 11.4, -2], source: K3, text: "Adanın merkezindeki ana kilise (katolikon) 9.–11. yüzyıla tarihlendirilir. 2011'den itibaren yapılan kazılar, kalıntıların ortaya çıkarılmasını sağladı." },
    { id: 'sarnic', name: 'Sarnıç', kicker: 'Adada su', at: [-27, -7.4], y: 6.05, reach: 4, mark: [-27, 6, -13], source: K4, text: 'Denizin ortasında içecek su yoktur. Adada yaşayanlar yağmur suyunu böyle yer altı depolarında saklardı. Basamaklarla suya kadar inilirdi. (Sarnıcın yeri ve biçimi temsilîdir.)' },
    { id: 'sapel', name: 'Şapel ve mezarlar', kicker: 'Bizans', at: [21, -4.4], reach: 6, mark: [18, 10.6, -11], source: K4, text: 'Adada surların, manastırın ve bir şapelin kalıntıları ile Bizans mezarları görülebiliyor. Mezarlar toprağa açılmış, kenarları taşla örülmüş çukurlardı. (Yerleri ve sayıları temsilîdir.)' },
    { id: 'argonot', name: 'Argonotlar', kicker: 'Edebiyat', at: [35, 5], reach: 6, mark: [45, 11.5, -6], source: K1, text: "Apollonios Rhodios'un Argonautika'sında Argonotların bu adaya uğradığı anlatılır. Bu bir edebi anlatıdır; arkeolojik bir kanıt değildir." },
    { id: 'hamza', name: 'Hamza Taşı', kicker: 'Doğu kıyısı', at: [83, 14], reach: 8, mark: [90, 4.6, 15], source: K5, text: 'Adanın doğu kıyısındaki bu büyük siyah kaya, bölgede yüzyıllardır dilek taşı sayılır. Aksu şenliklerinde bereket getirsin diye kayıklarla adanın çevresinde dolaşılır; tur bu taşın önünde başlar ve biter. (Kayanın biçimi temsilîdir.)' },
    { id: 'amazon', name: 'Amazon efsanesi', kicker: 'Efsane', at: [-42, -30], reach: 6, mark: [-49, 8.2, -37], source: K6, text: 'Efsaneye göre Amazonlar, savaş tanrısı Ares için adada bir tapınak yaptırmıştır. Bu anlatı edebiyata dayanır; tapınağın yeri ve tarihi arkeolojik olarak tartışmalıdır.' },
  ],
  giris: { kicker: 'Giresun', title: 'Giresun Adası', intro: 'İskeleden adaya çık, surların arasından tepedeki kiliseye tırman, doğu kıyısındaki siyah taşı bul.', note: 'Kalıntıların yeri ve planı temsilîdir. Ada gerçekte kıyıdan 1,6 km açıktadır; burada kent daha yakın çizildi. Argonot gemisi efsaneyi anlatmak içindir.', cta: 'Adaya çık' },
  gorev: 'Adanın sekiz durağını bul', son: { title: 'Ada tamam', text: 'Savaş tanrısının tapınağı, keşişlerin kilisesi, dilek taşı. Hepsi bir avuç toprakta.', kal: 'Adada kal' },
  hava: { sis: '#dfe7e6', yakin: 200, uzak: 2400, pozlama: 1.05 },
  ufuk: { sirt: [[2300, 260, '#86a08f']], taban: -6, deniz: [[1.25, 5.0]] },
  insan: [3, 4], ses: { freq: 330, gain: 0.12 },
};
export default yer;
