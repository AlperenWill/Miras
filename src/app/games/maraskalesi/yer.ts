/** Kahramanmaraş Kalesi: metin ve görünüm. Model: scripts/blender/yerler/kahramanmaras_kalesi.py */
import type { Yer } from '../shared/yer/tur';

const ANS = { title: 'Türkiye Turizm Ansiklopedisi: Kahramanmaraş Kalesi', url: 'http://turkiyeturizmansiklopedisi.com/kahramanmaras-kalesi' };
const BEL = { title: 'Kahramanmaraş Büyükşehir Belediyesi: kale 12 Eylül’de açılıyor', url: 'https://kahramanmaras.bel.tr/haber/2026/09/08/tarihi-kahramanmaras-kalesi-12-eylulde-ziyaretcilerine-kapilarini-acacak' };
const VIK = { title: 'Vikipedi: Kahramanmaraş Kalesi', url: 'https://tr.wikipedia.org/wiki/Kahramanmara%C5%9F_Kalesi' };

const yer: Yer = {
  id: 'kahramanmaras-kalesi',
  ad: 'Kahramanmaraş Kalesi',
  accent: '#8a5a3c',
  arka: '#eee9dd',
  bas: { yaw: 0.6, pitch: 0.12 },
  foto: {},
  duraklar: [
    { id: 'hoyuk', name: 'Kalenin tepesi', kicker: 'Doğal değil, yığma', at: [66, 74], reach: 8, mark: [30, 33, 64], source: ANS, text: 'Kale, kentin ortasındaki yığma bir tepenin üstünde duruyor. İlk kalenin MÖ 9. yüzyılda, Geç Hitit döneminde yapıldığı düşünülüyor. Kimin yaptırdığı kesin bilinmiyor.' },
    { id: 'kapi', name: 'Kapı burcu', kicker: 'Sivri kemer, sac kaplı kapı', at: [30, 74.5], reach: 6, mark: [30, 32.6, 67.6], source: ANS, text: 'Güneydoğudaki kare burcun güney yüzünde sivri kemerli kapı var. Ahşap kanatlar kalın sacla kaplanmış, üstüne iri başlı çiviler çakılmış.' },
    { id: 'hac', name: 'Haç planlı geçit', kicker: 'İki kapı arasında', at: [30, 61.4], y: 28, reach: 4, mark: [30, 29.8, 52], source: ANS, text: 'Burcun içi haç biçiminde. Haçın uzun kolu iki kapıyı birbirine bağlıyor: biri dışarı, öbürü kalenin içine açılıyor. Dış kapıyı geçen kişi önce bu dar odadan yürümek zorunda.' },
    { id: 'aslan', name: 'Maraş Aslanı', kicker: 'Kapıyı bekleyen bazalt', at: [6, 51], y: 28, reach: 5, mark: [6, 30.2, 47.6], source: ANS, text: 'Kalenin kapısında bazalttan aslanlar dururdu; günümüze biri ulaştı. Üstündeki Hitit hiyeroglifleri Gurgum krallarının soyunu sayıyor. Buradaki temsilî bir kopya; aslı 2019’dan beri Kahramanmaraş Arkeoloji Müzesi’nde.' },
    { id: 'seyir', name: 'Seyir düzlüğü', kicker: 'Kentin üstünden bakış', at: [-9, 53], y: 28, reach: 6, mark: [-4, 29.6, 72], source: BEL, text: 'Güney surunun dibinden kent ayaklarının altında. Kale 6 Şubat 2023 depremlerinde ağır hasar aldı; iç ve dış surlar onarıldı, 1314 gün sonra 12 Eylül 2026’da yeniden açıldı.' },
    { id: 'bati', name: 'Batı suru', kicker: '130 metre taş', at: [-30, -9], y: 28, reach: 6, mark: [-44, 32, -9], source: ANS, text: 'Kalenin hiçbir kenarı birbirine eşit değil: batısı 130, doğusu 146, kuzeyi 96, güneyi 70 metre. Duvarlar 1,70 metre kalınlığında. Kanuni Sultan Süleyman döneminde de onarıldı.' },
    { id: 'kuzey', name: 'Kuzey kapısı', kicker: 'Dağa bakan taraf', at: [9, -58], y: 28, reach: 6, mark: [0, 31, -67], source: VIK, text: 'İkinci kapı kuzey duvarında. Arkada Ahır Dağı yükseliyor. Bir zamanlar surların içinde bir cami ve yüz kadar ev vardı; bugün onların yerinde ağaçlı bir park var.' },
  ],
  giris: { kicker: 'Kahramanmaraş · Dulkadiroğlu', title: 'Kahramanmaraş Kalesi', intro: 'Yamaçtaki yoldan çık, haç planlı kapı burcundan geç ve surların içindeki parkı dolaş.', note: 'Sur kenarlarının uzunluğu yayından. Tepenin yüksekliği, kuzey ve batı burçlarının yeri, park yolları, aslanın ayrıntısı ve kent temsilî.', cta: 'Tepeye çık' },
  gorev: 'Kalenin yedi durağını gör',
  son: { title: 'Kale senin', text: 'Yamaçtan kuzey kapısına kadar Kahramanmaraş Kalesi’ni gezdin.', kal: 'Kalede kal' },
  hava: { sis: '#dfe6ea', yakin: 260, uzak: 2700, pozlama: 1.0 },
  ufuk: { sirt: [[2500, 260, '#9fb0b6'], [2800, 420, '#b9c7cd']], taban: -40 },
  insan: [2, 5],
  ses: { freq: 360, gain: 0.12 },
};
export default yer;
