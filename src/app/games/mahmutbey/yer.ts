/** Mahmut Bey Camii: metin ve görünüm. Model: scripts/blender/yerler/mahmutbey.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Kastamonu İl Kültür ve Turizm Müdürlüğü: Kasaba Camii broşürü', url: 'https://kastamonu.ktb.gov.tr/Eklenti/49682,kasaba-camii-brosurpdf.pdf' };
const K2 = { title: 'Küre Ansiklopedisi: Mahmutbey Camii (Çivisiz Camii)', url: 'https://kureansiklopedi.com/tr/detay/mahmutbey-camii-civisiz-camii-9bfbc' };
const K3 = { title: 'YÖK Açık Bilim: Kastamonu Kasaba Köy Mahmud Bey Camii', url: 'https://acikbilim.yok.gov.tr/handle/20.500.12812/466539' };
const K4 = { title: 'Küre Ansiklopedisi: Mahmutbey Camii', url: 'https://kureansiklopedi.com/tr/detay/mahmutbey-camii-civisiz-camii-9bfbc' };
const K5 = { title: 'UNESCO: Karar 45 COM 8B.46 (Wooden Hypostyle Mosques of Medieval Anatolia)', url: 'https://whc.unesco.org/en/decisions/8427' };
const K6 = { title: 'Timeturk: Çivisiz cami 650 yıldır ayakta', url: 'https://www.timeturk.com/tr/2011/11/04/civisiz-cami-650-yildir-ayakta.html' };

const yer: Yer = {
  id: 'mahmutbey', ad: 'Mahmut Bey Camii', accent: '#8e2a20', arka: '#e8e2d2',
  bas: { yaw: 0.13, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'banisi', name: 'Candaroğlu Mahmut Bey', kicker: 'Tarih', at: [1.6, 9], reach: 5, mark: [0, 4, 1], source: K1, text: "Cami 1366'da Candaroğulları Beyliği döneminde Mahmut Bey tarafından yaptırıldı. Kaynaklar Mahmut Bey'i Kötürüm Bayezid'in kardeşi ya da Âdil Bey'in oğlu olarak tanıtır." },
    { id: 'civisiz', name: '"Çivisiz Cami"', kicker: 'Yapım', at: [0, 3], y: 0.03, reach: 4, mark: [0, 2, 1], source: K2, text: 'Caminin ahşap öğeleri çivi kullanılmadan, birbirine geçme tekniğiyle birleştirilmiştir. Halk arasında bu yüzden "Çivisiz Cami" diye anılır.' },
    { id: 'direk', name: 'Ahşap direkler', kicker: 'Taşıyıcı', at: [0, -5], y: 0.03, reach: 4, mark: [-2.15, 2.6, -4.55], source: K3, text: 'Düz ahşap tavanı, harimin içindeki ahşap direkler ve kirişler taşır. Bu "çok direkli" (hipostil) ahşap sistem, 13–14. yüzyıl Anadolu ahşap yapıları arasında sıra dışı bir örnek sayılır.' },
    { id: 'kalem', name: 'Kalem işi tavan', kicker: 'Bezeme', at: [0, -9.6], y: 0.03, reach: 4, mark: [0, 5.6, -10.5], source: K3, text: 'Tavanı, kirişleri ve ahşap yüzeyleri kalem işi boyalı bezemelerle süslüdür. Bu bezemeler, dönemin ahşap camileri içinde iyi korunmuş örneklerdendir. (Oyundaki desenler temsilîdir.)' },
    { id: 'mahfil', name: 'Mahfil', kicker: 'Üst kat', at: [1.5, -1.6], y: 2.78, reach: 4, mark: [1.5, 4.4, -3.6], source: K4, text: 'Kuzeyde, giriş duvarına yaslanan ahşap kat. Buradan tavana çok daha yakınsın; kirişlerin üstündeki boyalı kuşakları tek tek seçebilirsin. (Mahfilin biçimi ve merdiveni temsilîdir.)' },
    { id: 'unesco', name: 'Dünya Mirası', kicker: 'UNESCO', at: [-3.4, -11], y: 0.03, reach: 4, mark: [-4.5, 2, -13.4], source: K5, text: "Mahmut Bey Camii, 2023'te \"Ortaçağ Anadolusu'nun Ahşap Hipostil Camileri\" adıyla UNESCO Dünya Mirası Listesi'ne giren beş camiden biridir. Beş bileşen içinde kentsel sit alanı dışında, bir köyde bulunan tek camidir." },
    { id: 'onarim', name: 'Onarım', kicker: 'Koruma', at: [11, -1], reach: 5, mark: [6.9, 3, -4], source: K6, text: "Cami 2007'de Vakıflar Genel Müdürlüğü tarafından onarıldı. Ahşap yapının korunması için düzenli bakım gerekir." },
  ],
  giris: { kicker: 'Kastamonu · Kasaba köyü', title: 'Mahmut Bey Camii', intro: 'Köy yolundan camiye yürü, içeri gir, boyalı tavanın altında dolaş.', note: 'Tarih ve UNESCO bilgisi kaynaktan alındı. Ölçüler, kalem işi desenleri, mahfil ve köy temsilîdir.', cta: 'Camiye yürü' },
  gorev: 'Caminin yedi durağını gör', son: { title: 'Ahşap ve boya', text: 'Dışarıda sade taş duvar, içeride renk renk bir tavan. Altı yüz altmış yılı aşkın süredir böyle.', kal: 'Camide kal' },
  hava: { sis: '#e2e4da', yakin: 140, uzak: 1700, pozlama: 1.05 },
  ufuk: { sirt: [[1900, 220, '#8d9c84']], taban: -3 },
  insan: [5, 5], ses: { freq: 210, gain: 0.05 },
};
export default yer;
