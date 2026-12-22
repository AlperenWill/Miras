/** Yason Burnu: metin ve görünüm. Model: scripts/blender/yerler/yason.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Küre Ansiklopedisi: Yason Burnu', url: 'https://kureansiklopedi.com/tr/detay/yason-burnu-749050' };
const K2 = { title: 'Küre Ansiklopedisi: Yason Kilisesi (Hagios Nikolaos)', url: 'https://kureansiklopedi.com/tr/detay/yason-kilisesi-hagios-nikolaos-kilisesi-f7262' };
const K3 = { title: 'Küre Ansiklopedisi: Yason Kilisesi', url: 'https://kureansiklopedi.com/tr/detay/yason-kilisesi-hagios-nikolaos-kilisesi-f7262' };
const K4 = { title: "Habertürk: Yason Burnu'nda restorasyonu biten kilise ziyarete açıldı", url: 'https://www.haberturk.com/ordu-haberleri/99362581-yason-burnu-yarimadasinda-restorasyonu-biten-kilise-ziyarete-acildi' };

const yer: Yer = {
  id: 'yason', ad: 'Yason Burnu', accent: '#4f6d7a', arka: '#e2e8ea',
  bas: { yaw: 0.38, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'yason', name: 'Argonotların burnu', kicker: 'Mit', at: [-31, 24.5], reach: 6, mark: [-35.5, 3.4, 31], source: K1, text: 'Burnun adı mitolojiden gelir: Kaptan Yason önderliğindeki Argonotların altın postu aramaya giderken buraya uğradığına inanılır. (Bu bir mittir.)' },
    { id: 'nikolaos', name: 'Hagios Nikolaos', kicker: 'Kilise', at: [1.5, 8], reach: 8, mark: [0, 2.6, 0.2], source: K2, text: "Kilise, denizcilerin koruyucu azizi Aziz Nikolaos'a adanmıştır. Bölgedeki Rum Ortodoks cemaati tarafından 1868 ya da 1869'da yaptırıldığı yazılır (yıl kaynaklarda farklıdır)." },
    { id: 'cephe', name: 'Açık taş, koyu taş', kicker: 'Batı girişi', at: [-1.6, 6.2], reach: 3.2, mark: [0, 3.4, 0.4], source: K3, text: 'Duvarlarda açık ve koyu taşlar birlikte kullanılmış; batı girişinin çevresi kabartmayla süslenmiş. Gördüğün yüzey, kilisenin fotoğraflarından yapılmış gerçek bir taramadır.' },
    { id: 'nef', name: 'Üç nef, üç apsis', kicker: 'İç', at: [0, -2.4], y: 0, reach: 3.4, mark: [0, 3.2, -7], source: K2, text: 'Kubbeli bazilika planlıdır: içeride iki sıra sütun mekânı üç nefe ayırır, doğuda üç apsis vardır, üstünde küçük bir kubbe bulunur. İki girişi vardır. (Sütun sayısı ve ölçüler temsilîdir.)' },
    { id: 'kubbe', name: 'Küçük kubbe', kicker: 'İç', at: [0, -9.2], y: 0, reach: 3, mark: [0, 6.6, -9.6], source: K3, text: 'Çatının ortasından yükselen küçük kubbeyi dört ayak taşır. Doğuda, sunağın arkasında yarım daire planlı üç apsis görünür. (Pencere düzeni ve boya renkleri temsilîdir.)' },
    { id: 'sit', name: 'Harabeden onarıma', kicker: 'Bugün', at: [5.6, -18.5], reach: 5, mark: [2, 3, -17.5], source: K4, text: "Nüfus mübadelesinden sonra cemaat göç etti ve kilise zamanla harap oldu; 2004'te restore edildi. Yarımada 1. derece arkeolojik ve 2. derece doğal sit alanıdır." },
  ],
  giris: { kicker: 'Ordu · Perşembe', title: 'Yason Burnu', intro: 'Denize uzanan burunda yürü, taş kiliseye gir, apsislerin arkasına dolaş.', note: 'Kilisenin dışı ve çevresindeki çim gerçek taramadır (ihafotogrametri, CC BY 4.0). İçerisi yazılı tanıma göre modellendi; fener ve kıyı temsilîdir.', cta: 'Buruna çık' },
  gorev: 'Burundaki izleri bul', son: { title: 'Burun tamam', text: 'Bir mitin adını taşıyan burunda, denizcilerin azizine adanmış bir kilise. Rüzgâr ikisini de anlatıyor.', kal: 'Kıyıda kal' },
  hava: { sis: '#dbe6ec', yakin: 200, uzak: 1600, pozlama: 1 },
  ufuk: { sirt: [[1900, 230, '#8fa294'], [1500, 120, '#7f9580']], taban: -6, deniz: [[1.2, 5.2]] },
  insan: [6, 8], ses: { freq: 200, gain: 0.08 },
};
export default yer;
