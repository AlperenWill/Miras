/** Kızkalesi (Korykos deniz kalesi): metin ve görünüm. Model: scripts/blender/yerler/kizkalesi.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Mersin Valiliği: Kızkalesi', url: 'https://www.mersin.gov.tr/kizkalesi' };
const K2 = { title: 'Kültür Portalı: Kızkalesi (Deniz Kalesi)', url: 'https://kulturportali.gov.tr/turkiye/mersin/gezilecekyer/kizkalesi-deniz-kalesi' };
const K3 = { title: 'Türkiye Turizm Ansiklopedisi: Korykos (Kızkalesi) Antik Kenti', url: 'https://turkiyeturizmansiklopedisi.com/korykos-kizkalesi-antik-kenti' };
const K4 = { title: 'UNESCO Geçici Liste: Korykos', url: 'https://whc.unesco.org/fr/listesindicatives/5909/' };

const yer: Yer = {
  id: 'kizkalesi', ad: 'Kızkalesi', accent: '#1f7a99', arka: '#d5e8ee',
  bas: { yaw: Math.PI, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'kiyi', name: 'Denizin ortasında', kicker: 'İskele', at: [-12, -44], reach: 6, mark: [-10, 9, -24], source: K1, text: 'Kale, kıyıdan yaklaşık 600 metre açıktaki küçük bir adada durur. Arkana bakarsan karşı kıyıda ikinci kaleyi, Korykos Kara Kalesi’ni görürsün. (İskele temsilîdir.)' },
    { id: 'kapi', name: 'Ana kapı', kicker: 'Kuzey surunda', at: [-13.2, -29], reach: 5, mark: [-14, 8.2, -24.6], source: K2, text: 'Kalenin girişi karaya bakan kuzey yüzdedir. Valiliğin sayfasına göre kaledeki yazıt yapıyı 1199 yılına, I. Leon dönemine tarihler; bazı kaynaklar 1099 yazar.' },
    { id: 'sarnic', name: 'Sarnıç', kicker: 'Avlunun altı', at: [-10, 1.6], y: 1.7, reach: 4, mark: [-10, 2.6, -4], source: K2, text: 'Denizin ortasında içecek su yoktur. Bu yüzden avluda yağmur suyunu biriktiren sarnıçlar yapıldı. Kuşatma sırasında kaledekilerin hayatı bu suya bağlıydı. (Sarnıcın yeri ve biçimi temsilîdir.)' },
    { id: 'sapel', name: 'Mozaikli şapel', kicker: 'Avlu', at: [2.6, 1], y: 5.2, reach: 5, mark: [6, 6.4, 1], source: K2, text: 'Avludaki kazılarda küçük bir kilisenin taban mozaikleri ortaya çıktı. Renkli taşlar tek tek dizilerek yapıldı. (Buradaki mozaik deseni temsilîdir.)' },
    { id: 'avlu', name: 'Avlu', kicker: 'Kalenin içi', at: [14, 10.5], y: 5.2, reach: 6, mark: [14, 6.6, 6], source: K4, text: 'Surların uzunluğu 192 metredir ve üzerinde sekiz kule vardır. Kulelerin biçimi birbirini tutmaz: yuvarlak, köşeli ve üçgen olanlar yan yanadır. Avluda işlikler ve sarnıçlar bulunurdu.' },
    { id: 'galeri', name: 'Kemerli galeri', kicker: 'Batı kanadı', at: [-24, 4], y: 5.2, reach: 5, mark: [-26, 7, 4], source: K3, text: 'Batı surunun içinde tonozlu, uzun bir galeri uzanır. Duvardaki dar açıklıklara mazgal denir; içerideki kişi dışarıyı görür, dışarıdan ise güç vurulur. (Galerinin ölçüsü temsilîdir.)' },
    { id: 'surustu', name: 'Sur üstü', kicker: 'Manzara', at: [-24, 10], y: 10.2, reach: 5, mark: [-26, 11.6, 12], source: K3, text: 'Buradan kıyı boyunca Korykos kentinin kalıntıları seçilir. Efsaneye göre bir kral, yılan sokacağı söylenen kızını korumak için bu kaleyi yaptırdı; ama yılan bir üzüm sepetiyle geldi. Aynı efsane başka kız kuleleri için de anlatılır. Kale ve kent 2014’te UNESCO Geçici Listesi’ne girdi.' },
    { id: 'kule', name: 'Güneydoğu kulesi', kicker: 'Açık denize bakan köşe', at: [25, 18.6], y: 5.2, reach: 5, mark: [28, 8, 22], source: K3, text: 'Bu köşe açık denize bakar. Kale, kenti denizden gelecek saldırılara karşı koruyordu. Yüzyıllar içinde Bizanslılar, Ermeniler, Kıbrıs Krallığı, Karamanoğulları ve Osmanlılar arasında el değiştirdi.' },
  ],
  giris: { kicker: 'Mersin · Erdemli', title: 'Kızkalesi', intro: 'İskeleden kapıya yürü, sarnıca in, surun üstünden denize bak.', note: 'Surların ve kulelerin düzeni gerçek kaleye benzetildi. Avludaki yapıların yeri, iskele ve mozaik deseni temsilîdir; kıyıya uzaklık kısaltıldı.', cta: 'Kaleye çık' },
  gorev: 'Kalenin sekiz durağını gör', son: { title: 'Dört yanı deniz', text: 'Sekiz kule, bir avlu ve her yanda Akdeniz. Kale sekiz yüzyıldır suyun ortasında bekliyor.', kal: 'Kalede kal' },
  hava: { sis: '#d9e8ec', yakin: 260, uzak: 2600, pozlama: 1.05 },
  ufuk: { sirt: [[2300, 210, '#8fa6ab'], [1700, 90, '#93a588']], taban: -6, deniz: [[-1.7, 1.7]] },
  insan: [4, 3], ses: { freq: 300, gain: 0.12 },
};
export default yer;
