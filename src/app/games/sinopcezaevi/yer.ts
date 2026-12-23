/** Sinop Cezaevi: metin ve görünüm. Model: scripts/blender/yerler/sinop_cezaevi.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Wikipedia: Sinop Fortress Prison', url: 'https://en.wikipedia.org/wiki/Sinop_Fortress_Prison' };
const K2 = { title: 'Küre Ansiklopedisi: Sinop Tarihi Cezaevi', url: 'https://kureansiklopedi.com/tr/detay/sinop-tarihi-cezaevi-4a0b8' };
const K3 = { title: 'KÜRE Ansiklopedi: Sinop Tarihî Cezaevi', url: 'https://kureansiklopedi.com/tr/detay/sinop-tarihi-cezaevi-4a0b8' };
const K4 = { title: 'Gazete Vatan: Sinop Tarihi Cezaevi Müzesi kapılarını açıyor', url: 'https://www.gazetevatan.com/galeri/sinop-tarihi-cezaevi-muzesi-kapilarini-aciyor-burada-yatan-unlu-isimlerin-hatiralari-yasatilacak-2282527' };
const K5 = { title: "bianet: Sinop Tarihi Cezaevi ve Müzesi'nin restorasyonuna başlanıyor", url: 'https://bianet.org/haber/sinop-tarihi-cezaevi-ve-muzesi-nin-restorasyonuna-baslaniyor-224870' };
const K6 = { title: 'Lonely Planet: Tarihi Sinop Cezaevi', url: 'https://www.lonelyplanet.com/points-of-interest/tarihi-sinop-cezaevi/1060210' };

const yer: Yer = {
  id: 'sinop-cezaevi', ad: 'Sinop Cezaevi', accent: '#5a6b78', arka: '#e4e2da',
  bas: { yaw: 0.04, pitch: 0.12 }, foto: {},
  duraklar: [
    { id: 'kale', name: 'Sinop Kalesi', kicker: 'Sur', at: [0, 16], y: 0, reach: 6, mark: [0, 7.6, 8], source: K1, text: "Cezaevi, Sinop Kalesi'nin iç kalesine kuruldu. Kalenin kökeni antik çağa uzanır; surlar Roma, Bizans, Selçuklu ve Osmanlı dönemlerinde onarılıp genişletildi." },
    { id: 'cezaevi', name: '1887: Kaleden cezaevine', kicker: 'Tarih', at: [0, -21], y: 0, reach: 6, mark: [0, 5.4, -27], source: K1, text: "İç kale 1887'de cezaevi olarak kullanılmaya başlandı. Yüz yılı aşkın süre boyunca ağır cezalı mahkûmlar ve siyasi tutuklular burada kaldı." },
    { id: 'kogus', name: 'Koğuşlar', kicker: 'Yaşam', at: [-7.5, -38.6], y: 0, reach: 4, mark: [-5.2, 1.6, -40.6], source: K2, text: 'Mahkûmlar kalabalık koğuşlarda birlikte kalırdı. Bugün müzede koğuşlar, eski yaşam koşullarını gösterecek biçimde düzenlenmiştir. (Oyundaki oda sayısı ve eşyalar temsilîdir.)' },
    { id: 'gorus', name: 'Görüş yeri', kicker: 'İki tel arasında', at: [9, -32.4], y: 0, reach: 4, mark: [6.6, 1.6, -30.8], source: K3, text: 'Ziyaretçi bir yanda, mahkûm öbür yanda dururdu. Araya iki sıra tel örgü girer, eller birbirine değmezdi. (Odanın yeri ve biçimi temsilîdir.)' },
    { id: 'hucre', name: 'Hücreler', kicker: 'Ceza', at: [-13.8, -37.8], y: 4, reach: 4, mark: [-14.4, 5.4, -39.4], source: K2, text: 'Koğuşların yanında tek kişilik dar hücreler de vardı. Hücreler, cezaevinin en sert bölümü olarak anlatılır. (Hücre sayısı ve ölçüsü temsilîdir.)' },
    { id: 'sabahattin', name: 'Sabahattin Ali', kicker: 'Mahkûm', at: [-5.4, -31], y: 4, reach: 4, mark: [-4.3, 5.1, -29.4], source: K4, text: "Yazar Sabahattin Ali bu cezaevinde yattı. \"Aldırma Gönül\" şiirini Sinop Cezaevi'nde yazdığı anlatılır; şiir sonradan şarkı olarak da bilinir oldu." },
    { id: 'muze', name: 'Ünlü mahkûmlar ve müze', kicker: 'Bugün', at: [8.2, -31.4], y: 4, reach: 4, mark: [7, 5.3, -30.2], source: K5, text: "Kaynaklarda burada yatanlar arasında Nazım Hikmet, Mustafa Suphi ve Kırım Hanı II. Devlet Giray anılır. Cezaevi 1997'de kapatıldı (bazı Türkçe kaynaklar 1999 der); Kültür ve Turizm Bakanlığı'nın onarımından sonra müze olarak açıldı." },
    { id: 'alkatraz', name: "\"Anadolu'nun Alkatrazı\"", kicker: 'Lakap', at: [-35.4, -36], y: 9.3, reach: 6, mark: [-39.5, 10.6, -36], source: K6, text: "Cezaevine, kalın surları ve denizle çevrili yarımadadaki konumu yüzünden kaçmanın çok zor sayılması nedeniyle \"Anadolu'nun Alkatrazı\" denir. Bu bir lakaptır; ABD'deki Alcatraz ada cezaevine benzetmedir." },
  ],
  giris: { kicker: 'Sinop · Karadeniz kıyısı', title: 'Sinop Tarihî Cezaevi', intro: 'Kale kapısından gir, avluyu geç. Koğuşları ve hücreleri gez, sonra surun üstünden denize bak.', note: 'Sur ve avlu düzeni fotoğraflara göre; bina planı, oda sayısı ve eşyalar temsilîdir. Eski cezaevi 1997’de kapatıldı, bugün müzedir.', cta: 'Kapıdan gir' },
  gorev: 'Cezaevini gez', son: { title: 'Surun üstündesin', text: 'İçeride dar hücreler, dışarıda açık deniz. İkisini ayıran tek şey bu surdu.', kal: 'Gezmeye devam et' },
  hava: { sis: '#d9e2e6', yakin: 160, uzak: 1500, pozlama: 1 },
  ufuk: { sirt: [[2400, 260, '#9aa9ad']], taban: -10, deniz: [[1.6, 4.9]] },
  insan: [6, 9], ses: { freq: 180, gain: 0.07 },
};
export default yer;
