/** Bandırma Vapuru: metin ve görünüm. Model: scripts/blender/yerler/bandirma_vapuru.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Küre Ansiklopedisi: Bandırma Gemi Müzesi', url: 'https://kureansiklopedi.com/tr/detay/bandirma-gemi-muzesi-77a8c' };
const K2 = { title: 'Küre Ansiklopedisi: Bandırma Vapuru', url: 'https://kureansiklopedi.com/tr/detay/bandirma-vapuru-ca5e3' };
const K3 = { title: "Gazete Vatan: Bandırma Vapuru'nda kimler vardı", url: 'https://www.gazetevatan.com/gundem/bandirma-vapurunda-kimler-vardi-bandirma-vapurunun-kaptani-kimdir-bandirma-vapurunda-kac-kisi-vardi-2146747' };
const K4 = { title: 'Atatürk Ansiklopedisi: Bandırma Vapuru', url: 'https://ataturkansiklopedisi.gov.tr/bilgi/bandirma-vapuru/?pdf=3762' };
const K5 = { title: 'KÜRE Ansiklopedi: Bandırma Gemi Müzesi', url: 'https://kureansiklopedi.com/tr/detay/bandirma-gemi-muzesi-77a8c' };

const yer: Yer = {
  id: 'bandirma-vapuru', ad: 'Bandırma Vapuru', accent: '#8a3026', arka: '#e3e8ea',
  bas: { yaw: 0.12, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'muze', name: 'Gemi müzesi', kicker: 'Replika', at: [-9.6, 14.8], y: 1, reach: 6, mark: [-8.6, 2.9, 12.9], source: K1, text: "Parktaki gemi, Bandırma Vapuru'nun aslına göre yapılmış bir kopyasıdır. Kopya 2001'de tamamlandı ve 2000'li yılların başında müze olarak açıldı (açılış tarihi kaynaklarda farklı verilir)." },
    { id: 'gemi', name: 'Glasgow yapımı', kicker: 'Gemi', at: [20, 13.6], y: 1, reach: 8, mark: [16.3, 3.4, 2.4], source: K2, text: "Gemi 1878'de İskoçya'da, Glasgow yakınında yapıldı. Kaynaklara göre boyu 47,7 m, eni 6,9 m'dir. İlk adı Trocadero idi; sonra başka adlar aldı. 1919'da yaklaşık 41 yaşındaydı." },
    { id: 'yolcular', name: 'Yolcular', kicker: 'Güverte', at: [-13.6, 1.6], y: 2.6, reach: 5, mark: [-10.6, 4.2, 1.4], source: K3, text: 'Gemide Mustafa Kemal Paşa ve karargâhı bulunuyordu. Bir kaynak yolcuları Mustafa Kemal ile 22 subay ve 25 astsubay olarak sayar; sayılar kaynaklarda farklıdır.' },
    { id: 'salon', name: 'Salon', kicker: 'Kasaranın içi', at: [-2.4, 0], y: 2.6, reach: 3.4, mark: [-5.4, 3.6, 0], source: K4, text: 'Yolcuların oturup konuştuğu yer burasıydı. Yolculuk 16 Mayıs 1919’da İstanbul’dan başladı ve 19 Mayıs sabahı Samsun’da bitti. (Eşyalar ve düzen temsilîdir.)' },
    { id: 'kamara', name: 'Kamara', kicker: 'Dar bir oda', at: [2.9, 0], y: 2.6, reach: 3.4, mark: [4.9, 3.8, 1.4], source: K5, text: 'Mustafa Kemal Paşa bu geminin bir kamarasında kaldı. Bugünkü müze gemisinde de onun kamarası canlandırılmıştır. (Oyundaki yatak, masa ve giysi temsilîdir.)' },
    { id: 'kaptan', name: 'Kaptan İsmail Hakkı', kicker: 'Kaptan köşkü', at: [3.4, 0], y: 5.25, reach: 3.4, mark: [4.3, 6.4, 0], source: K4, text: "Geminin kaptanlığına 1 Mayıs 1919'da İsmail Hakkı (Durusu) atandı. Anlatılana göre yolculukta kıyıya yakın bir rota izlendi. (Rota ayrıntıları kaynaklarda farklı anlatılır.)" },
    { id: 'rota', name: 'Üç günlük yol', kicker: 'İstanbul · Sinop · Samsun', at: [-1, -0.3], y: 0.12, reach: 4, mark: [-1, 1.6, -2.2], source: K4, text: 'Gemi 16 Mayıs’ta İstanbul’dan ayrıldı, 18 Mayıs’ta Sinop’a uğradı, 19 Mayıs 1919’da Samsun’a vardı. Millî Mücadele’nin başlangıcı bu günle anılır. (Panodaki kıyı çizgisi şematiktir.)' },
  ],
  giris: { kicker: 'Samsun · Doğu Park', title: 'Bandırma Vapuru', intro: 'İskeleden güverteye çık. Salonu, kamarayı ve kaptan köşkünü gez, sonra ambardaki haritaya in.', note: 'Müzedeki gemi, aslının ölçülerine göre 2001’de yapılmış kopyadır. Gövde bu ölçülerle modellendi; iç düzen, eşya ve park temsilîdir.', cta: 'Gemiye çık' },
  gorev: 'Geminin bölümlerini gez', son: { title: 'Yolculuk tamam', text: 'Küçük ve yaşlı bir gemiydi. Üç günlük yolu, bir ülkenin takvimindeki en bilinen günlerden birine dönüştü.', kal: 'Güvertede kal' },
  hava: { sis: '#dbe5ea', yakin: 160, uzak: 1500, pozlama: 1 },
  ufuk: { sirt: [[2100, 200, '#94a5a8']], taban: -3, deniz: [[2.0, 4.3]] },
  insan: [8, 12], ses: { freq: 200, gain: 0.07 },
};
export default yer;
