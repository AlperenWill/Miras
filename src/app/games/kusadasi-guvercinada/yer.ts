/** Güvercinada: metin ve görünüm. Model: scripts/blender/yerler/kusadasi_guvercinada.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Vikipedi: Güvercinada Kalesi', url: 'https://tr.wikipedia.org/wiki/G%C3%BCvercinada_Kalesi' };
const K2 = { title: 'Wikipedia: Öküz Mehmed Pasha Caravanserai', url: 'https://en.wikipedia.org/wiki/%C3%96k%C3%BCz_Mehmed_Pasha_Caravanserai' };
const K3 = { title: 'UNESCO Geçici Liste: Ceneviz deniz ağı kaleleri', url: 'https://whc.unesco.org/en/tentativelists/7030' };

const yer: Yer = {
  id: 'kusadasi-guvercinada', ad: 'Güvercinada', accent: '#1f7a8c', arka: '#e4eeee',
  bas: { yaw: 1.28, pitch: 0.04 }, foto: {},
  duraklar: [
    { id: 'kervansaray', name: 'Kervansaray', kicker: 'Tüccarların güvenli evi', at: [194, 77.4], reach: 7, mark: [194, 3.2, 74], source: K2, text: 'Öküz Mehmed Paşa bu hanı 1618’de yaptırdı. Kalın duvarları ve mazgalları kaleye benzer; çünkü deniz soyguncularından korunmak gerekiyordu. Altta mallar durur, üstte yolcular uyurdu. (İç düzen temsilîdir.)' },
    { id: 'mendirek', name: 'Mendirek', kicker: 'Ada karaya bağlandı', at: [118, 80.4], reach: 7, mark: [112, 3.6, 78.8], source: K1, text: 'Ada eskiden yalnız kayıkla gidilen bir yerdi. Bu taş yol 1957’de yapıldı. Kuşadası da adını adadan alır. (Yolun uzunluğu oyunda kısaltıldı.)' },
    { id: 'kapi', name: 'Kale kapısı', kicker: 'İki farklı kule', at: [50, 60.6], reach: 8, mark: [43.6, 8, 58.6], source: K1, text: 'Kapının iki yanındaki kuleler birbirine benzemez: biri yuvarlak, öbürü beş köşelidir. Kapının üstündeki yazıt 1826 yılını ve kaleyi yenileyen İlyas Ağa’yı anar. Taşlar yakındaki Yılancıburnu’ndan getirildi.' },
    { id: 'guvercin', name: 'Güvercin evi', kicker: 'Adanın adı', at: [21.8, 36.5], reach: 6, mark: [25, 15.4, 34], source: K1, text: 'Ada adını güvercinlerden alır. Kaleler yalnız askerlerin değil, kuşların da yuvasıdır: duvar oyukları onlara iyi bir barınak olur. (Bu güvercin evi temsilîdir.)' },
    { id: 'sarnic', name: 'Sarnıç', kicker: 'Kulenin altındaki su', at: [-5.7, 7.6], y: 14, reach: 6, mark: [-4.6, 15.4, 2.6], source: K1, text: 'Adada akarsu yoktur. Kulenin geniş tabanı bu yüzden tonozlu bir sarnıç olarak yapıldı. Yağmur suyu burada toplanır, kuşatmada askerlere yeterdi. (Sarnıcın içi temsilîdir.)' },
    { id: 'kule', name: 'İç kule', kicker: '15,70 × 17,35 metre', at: [-3.6, 0.8], y: 16.7, reach: 7, mark: [-3.6, 18.6, -3], source: K1, text: 'Kalenin en eski bölümüdür. Tavanı beşik tonozdur, duvarları kalındır. Denizci Barbaros Hayreddin’in 1530’larda burayı üs olarak kullandığı anlatılır. (Top, gülleler ve gemi maketi temsilîdir.)' },
    { id: 'cati', name: 'Kulenin çatısı', kicker: 'Körfeze bakış', at: [0, 3], y: 25.3, reach: 8, mark: [6, 27, 6], source: K3, text: 'Buradan limana giren her gemi görülürdü. Bir yanda Kuşadası, öbür yanda açık deniz var. Kale, 2020’den beri UNESCO’nun geçici listesindedir. Merdivene dikkat ederek in.' },
    { id: 'sur', name: 'Çevre duvarı', kicker: 'Adayı saran sur', at: [-39, 4], reach: 7, mark: [-46, 7.6, 6], source: K1, text: 'Alçak bir duvar adanın çevresini dolanır. Yaklaşık üç metre yüksektir; arkasındaki asker, mazgalların arasından denizi gözlerdi. Kale 2012–2015 arasında onarıldı.' },
  ],
  giris: { kicker: 'Aydın · Kuşadası', title: 'Güvercinada', intro: 'Kervansaraydan çık, taş yoldan adaya yürü, sarnıca in ve kulenin çatısından körfeze bak.', note: 'İç kulenin eni ve boyu, duvarın yüksekliği ve kapı kuleleri kaynaklara göredir. Ada ve mendirek kısaltıldı; iç mekânlar, sergiler ve kent temsilîdir.', cta: 'Adaya yürü' },
  gorev: 'Adanın sekiz durağını gör', son: { title: 'Güvercinlerin adası', text: 'Handan kaleye, sarnıçtan çatıya bütün adayı gezdin.', kal: 'Adada kal' },
  hava: { sis: '#f0e6d8', yakin: 420, uzak: 3600, pozlama: 1 },
  ufuk: { sirt: [[3600, 240, '#a3aeb2']], taban: -4, deniz: [[-3, -0.1]] },
  insan: [7, 7], ses: { freq: 400, gain: 0.13 },
};
export default yer;
