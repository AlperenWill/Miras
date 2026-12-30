/** Uşak Atatürk ve Etnografya Müzesi: metin ve görünüm. Model: scripts/blender/yerler/usak_ataturk_evi.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Kültür ve Turizm Bakanlığı: Uşak Atatürk ve Etnografya Müzesi', url: 'https://ktb.gov.tr/TR-96387/usak---ataturk-ve-etnografya-muzesi.html' };
const K2 = { title: 'Vikipedi: Uşak Atatürk ve Etnografya Müzesi', url: 'https://tr.wikipedia.org/wiki/Uşak_Atatürk_ve_Etnografya_Müzesi' };

const yer: Yer = {
  id: 'usak-ataturk-evi', ad: 'Uşak Atatürk Evi', accent: '#8a3f34', arka: '#f2ede2',
  bas: { yaw: -1.45, pitch: 0.04 }, foto: {},
  duraklar: [
    { id: 'sokak', name: 'Uşak’ta bir sokak', kicker: 'Kurtuluş’un son günleri', at: [-14, 20.4], reach: 8, mark: [-8, 3, 16], source: K1, text: 'Eylül 1922: Büyük Taarruz kazanılmış, ordu İzmir’e ilerliyor. Başkomutan Mustafa Kemal Paşa Uşak’a gelince bu sokaktaki konak karargâh oldu. (Sokak ve komşu evler temsilîdir.)' },
    { id: 'konak', name: 'Kaftancızade Konağı', kicker: '1890’lar', at: [0, 10.6], reach: 7, mark: [2.2, 4.4, 5], source: K2, text: 'Konak 1890’larda Kaftancızade ailesi için yapıldı. İki katlı ve ahşaptır. 1 Eylül 1978’de Atatürk ve Etnografya Müzesi olarak açıldı. Merdivenden çık, kapı açık. (Bahçe ve cephenin ayrıntıları temsilîdir.)' },
    { id: 'hali', name: 'Halı ve kilim odaları', kicker: 'Uşak halısı', at: [-4, 1.4], y: 0.75, reach: 5, mark: [-5, 2.4, -0.2], source: K1, text: 'Zemin katta Uşak halıları ve Eşme kilimleri sergilenir. Uşak halıları yüzyıllardır dünyaca tanınır. Tezgâhta her düğüm elle atılır; bir halının bitmesi aylar sürebilir. (Desenler ve tezgâh temsilîdir.)' },
    { id: 'giysi', name: 'Giysiler', kicker: 'Etnografya', at: [4, 1.4], y: 0.75, reach: 5, mark: [5, 2.4, 3], source: K1, text: 'Etnografya, bir halkın günlük yaşamını inceler: ne giyer, ne kullanır, ne üretir? Bu odada yörenin eski giysileri ve takıları var. (Giysilerin biçimi temsilîdir.)' },
    { id: 'silah', name: 'Silahlar', kicker: 'Eski savaş araçları', at: [3.6, -5.6], y: 0.75, reach: 5, mark: [2.8, 3.1, -4.5], source: K1, text: 'Vitrinde eski tüfekler, kılıçlar ve kamalar durur. Bugün müzede korunmaları, savaşın geride kaldığını ve barışın değerini hatırlatır. (Parçalar temsilîdir.)' },
    { id: 'kabul', name: '3 Eylül 1922 odası', kicker: 'Bir komutan teslim oluyor', at: [-3.4, 0.8], y: 4.25, reach: 5, mark: [-4.8, 5.4, 1.4], source: K2, text: 'Yunan ordusunun komutanı General Trikopis esir düşünce bu eve getirildi. Mustafa Kemal Paşa onu burada karşıladı; yanında İsmet Paşa, Halit Akmansu ve Asım Gündüz vardı. Yenilen komutana saygıyla davrandı. (Masa ve eşyalar temsilîdir.)' },
    { id: 'oda', name: 'Atatürk’ün yatak odası', kicker: 'Sade bir oda', at: [3.6, 0.6], y: 4.25, reach: 5, mark: [6, 5.4, 2], source: K1, text: 'Üst katta Atatürk’ün kaldığı oda korunur. Yatak, masa ve lamba dışında pek az eşya vardır. Müzede onun giysileri de sergilenir. (Eşyaların biçimi ve yeri temsilîdir.)' },
    { id: 'oturma', name: 'Oturma odası', kicker: 'Sedir ve ayna', at: [-3.6, -5.8], y: 4.25, reach: 5, mark: [-5.4, 5.4, -5.4], source: K1, text: 'O dönemden kalan koltuklar, aynalar ve sedirler konağın günlük yaşamını gösterir. Gerçek müzede olayları anlatan balmumu heykeller de vardır; oyunda bunlara yer verilmedi.' },
  ],
  giris: { kicker: 'Uşak · Merkez', title: 'Uşak Atatürk Evi', intro: 'Bahçeden konağa gir, halı odalarını gez, üst kata çık ve 3 Eylül 1922’nin geçtiği odayı bul.', note: 'Olaylar ve sergi konuları kaynaklara göredir. Oda planı, eşyalar, bahçe ve sokak temsilîdir.', cta: 'Sokağa gir' },
  gorev: 'Konağın sekiz durağını gör', son: { title: 'Bir evde tarih', text: 'Uşak’taki konağı ve 3 Eylül 1922’nin izlerini gezdin.', kal: 'Konakta kal' },
  hava: { sis: '#e4e2d8', yakin: 380, uzak: 3900, pozlama: 1.02 },
  ufuk: { sirt: [[4200, 460, '#9fa9aa']], taban: -12 },
  insan: [6, 5], ses: { freq: 420, gain: 0.07 },
};
export default yer;
