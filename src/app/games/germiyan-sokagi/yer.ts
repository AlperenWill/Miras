/** Germiyan Sokağı: metin ve görünüm. Model: scripts/blender/yerler/germiyan_sokagi.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Kültür Portalı: Kütahya Kent Tarihi Müzesi', url: 'https://kulturportali.gov.tr/turkiye/kutahya/gezilecekyer/kent-tarh-muzes' };
const K2 = { title: 'Kültür Portalı: Germiyan Sokağı Konakları', url: 'https://www.kulturportali.gov.tr/turkiye/kutahya/gezilecekyer/germiyan-sokagi-konaklari' };
const K3 = { title: 'Kütahya Kent Tarihi Müzesi rehberi', url: 'https://kutahyam.com/rehber/kutahya-kent-tarihi-muzesi-gezi-rehberi' };

const yer: Yer = {
  id: 'germiyan-sokagi', ad: 'Germiyan Sokağı', accent: '#3f6a9a', arka: '#f1ede4',
  bas: { yaw: -1.72, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'sokak', name: 'Germiyan Sokağı', kicker: 'Kütahya’nın konakları', at: [-40, 7.6], reach: 8, mark: [-36, 3, 4], source: K2, text: 'Bu sokaktaki konaklar 19. yüzyıldan kalmadır. Alt katları taş, üst katları ahşaptır. Cepheleri beyaz, kirli sarı, çivit mavisi ve aşı kırmızısı renklere boyanır. (Evlerin sırası temsilîdir.)' },
    { id: 'cumba', name: 'Taşan üst katlar', kicker: 'Çıkma ve saçak', at: [-14, 3.7], reach: 8, mark: [-12, 4.4, -0.4], source: K2, text: 'Üst katlar eğik ahşap desteklerin üstünde sokağa doğru taşar. Saçaklar o kadar geniştir ki karşı evin saçağına neredeyse değer. Böylece oda büyür, sokak da güneşten ve yağmurdan korunur.' },
    { id: 'muze', name: 'Kent Tarihi Müzesi', kicker: 'İki konak bir müze', at: [1, 1.6], reach: 7, mark: [1, 3.4, -1], source: K1, text: 'Kitabesine göre 1912’de yapılan Şapçızade ve Karaca konakları onarılıp birleştirildi ve müze oldu. Kapıdan gir: her katta başka bir konu var. (Oyunda tek konak olarak gösterildi; oda planı temsilîdir.)' },
    { id: 'tarih', name: 'Zemin kat: kent tarihi', kicker: 'Friglerden bugüne', at: [-3.2, -4.8], y: 0.1, reach: 5, mark: [-4, 1.8, -6], source: K1, text: 'Zemin katta Kütahya’nın tarih öncesinden Cumhuriyet’e uzanan öyküsü anlatılır. Bu katın adı eskiden “taşlık”tı: taş döşeliydi, kapısı atın geçebileceği kadar genişti. (Vitrindeki eserler temsilîdir.)' },
    { id: 'meslek', name: 'Birinci kat: unutulan meslekler', kicker: 'Çekiç sesleri', at: [-2.6, -4.8], y: 3.55, reach: 5, mark: [-4, 5.2, -6], source: K1, text: 'Bakırcı, demirci, semerci, keçeci, kunduracı… Eskiden çarşılar bu ustaların sesiyle doluydu. Fabrikalar çoğalınca bu meslekler azaldı. Odaları gez ve hangi ustanın ne yaptığını bul. (Mankenler temsilîdir.)' },
    { id: 'konak', name: 'İkinci kat: konak yaşamı', kicker: 'Başoda ve gelin odası', at: [-2.4, -4.8], y: 6.75, reach: 5, mark: [-4, 8.4, -4.4], source: K3, text: 'Üst katta eski bir ailenin günlük yaşamı canlandırılır. Konuklar başodada pencere önündeki sedirlere oturur, kahve içerdi. Yan odada gelin odası var. (Eşyaların yeri temsilîdir.)' },
    { id: 'cini', name: 'Çini nasıl yapılır?', kicker: 'Çark, fırın, fırça', at: [22, -14.6], reach: 8, mark: [22, 2.6, -17], source: K1, text: 'Müzenin bahçesi çiniye ayrılmıştır. Önce çamur çarkta biçimlenir, sonra kurutulup fırınlanır, ardından elle boyanır, sırlanır ve yeniden fırına girer. Kütahya çinisiyle dünyaca ünlüdür. (Atölye temsilîdir.)' },
    { id: 'usta', name: 'Çini müzesi', kicker: 'Sıtkı Olçar', at: [37, -3], reach: 6, mark: [38.4, 2.2, -7], source: K3, text: 'Kent Tarihi Müzesi’nin hemen yanında, UNESCO’nun “Yaşayan İnsan Hazinesi” programına seçilen çini ustası Sıtkı Olçar’ın müzesi vardır. Eserleri ve kişisel eşyaları burada durur. (Tabakların desenleri temsilîdir.)' },
  ],
  giris: { kicker: 'Kütahya · Merkez', title: 'Germiyan Sokağı', intro: 'Renkli konakların arasından yürü, müze olan konağın üç katını çık, bahçede çininin yapılışını gör.', note: 'Müzenin kat düzeni, cephe renkleri ve bahçedeki çini bölümü kaynaklara göredir. Konakların sırası, oda planı, eşyalar ve tepedeki kale temsilîdir.', cta: 'Sokağa gir' },
  gorev: 'Sokağın sekiz durağını gör', son: { title: 'Konakların sokağı', text: 'Germiyan Sokağı’nı, müze konağı ve çini ustalarını gezdin.', kal: 'Sokakta kal' },
  hava: { sis: '#e2e3dc', yakin: 380, uzak: 3800, pozlama: 1.02 },
  ufuk: { sirt: [[4000, 420, '#9aa7a8']], taban: -12 },
  insan: [8, 7], ses: { freq: 420, gain: 0.08 },
};
export default yer;
