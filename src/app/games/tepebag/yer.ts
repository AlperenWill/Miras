/** Tepebağ Evleri: metin ve görünüm. Model: scripts/blender/yerler/tepebag.py */
import type { Yer } from '../shared/yer/tur';

const RAD = { title: 'Radar Türkiye: Tepebağ ve eski Adana evleri', url: 'https://www.radarturkiye.com/blog/tepebag-ve-eski-adana-evleri' };
const KTB = { title: 'Adana İl Kültür ve Turizm Müdürlüğü: tarihî yerler', url: 'https://adana.ktb.gov.tr/TR-60729/diger-tarihi-yerler.html' };
const ENV = { title: 'Kültür Envanteri: Tepebağ Höyüğü', url: 'https://kulturenvanteri.com/yer/tepebag-hoyugu/' };
const TR1 = { title: 'TRT Haber: Tepebağ kazıları Adana’nın ticari geçmişini gösteriyor', url: 'https://www.trthaber.com/haber/kultur-sanat/tepebag-hoyugu-kazilariyla-adananin-ticari-gecmisi-gun-yuzune-cikariliyor-388116.html' };

const yer: Yer = {
  id: 'tepebag',
  ad: 'Tepebağ Evleri',
  accent: '#8a4f35',
  arka: '#efe9dd',
  bas: { yaw: 0.35, pitch: 0.06 },
  foto: {},
  duraklar: [
    { id: 'sira', name: 'Sıra Konaklar', kicker: 'Nehre bakan evler', at: [22, 20], reach: 7, mark: [13.6, 5, 16], source: RAD, text: 'Seyhan kıyısında, Adana’nın varlıklı ailelerinin yaptırdığı konaklar yan yana dizili. Çoğu 19. yüzyılın sonu ile 20. yüzyılın başından. Bunlardan Suphi Paşa Konağı 1981’den beri Atatürk Evi Müzesi.' },
    { id: 'kopru', name: 'Taşköprü', kicker: 'Roma’dan kalan yol', at: [29.6, 46], reach: 7, mark: [44, 0, 71], source: KTB, text: 'Seyhan’ın üstünden geçen Taşköprü Roma çağından kalma ve yüzyıllar boyunca onarıldı. Aslında 21 gözlü ve yaklaşık 310 metre uzunluğunda; buradaki model daha kısa, 14 gözlü.' },
    { id: 'kabalti', name: 'Kabaltı', kicker: 'Sokağın üstünde bir oda', at: [-8.6, -4.2], reach: 6, mark: [-13, 6.6, -4.2], source: RAD, text: 'Ev büyüyecek yer bulamayınca sokağın üstüne uzanmış: altından yol geçiyor, üstünde oda var. Dar sokak ve bu gölgeli geçit, Adana’nın yaz sıcağında yürüyeni güneşten koruyor.' },
    { id: 'avlu', name: 'Avlulu ev', kicker: 'Yazlık ve kışlık', at: [-6, 5.2], y: 2.14, reach: 6, mark: [-4, 6.2, 8], source: RAD, text: 'Sokak kapısı doğrudan odaya değil, taş döşeli avluya açılıyor. Altta serin taşlık, üstte odaların açıldığı sofa var. Kalın duvarlı alt katlar serinliği tutuyor, üst kat esintiyi alıyor.' },
    { id: 'cikmaz', name: 'Çıkmaz sokak', kicker: 'Mahalle buluşması', at: [-32, -28], reach: 7, mark: [-32, 9, -52], source: RAD, text: 'Sokak yürüdükçe bir evin önünde bitiyor. Çıkmazlar kapısı buraya açılan evlerin ortak avlusu gibiydi. Tuğla ya da ahşap çatkılı üst katlar, ahşap payandalarla sokağa taşıyor.' },
    { id: 'hoyuk', name: 'Tepebağ Höyüğü', kicker: 'Şehrin ilk yeri', at: [-38, 27.5], reach: 6, mark: [-43, 7.4, 33], source: ENV, text: 'Mahallenin oturduğu tepe aslında üst üste kurulmuş kentlerden oluşan bir höyük. Adana’nın bilinen en eski yerleşimi ve Hitit yazılarındaki Uru Adaniya’nın burası olduğu düşünülüyor.' },
    { id: 'tabaka', name: 'Kazı kesiti', kicker: 'Toprağın sayfaları', at: [-33, 45.4], reach: 6, mark: [-33, 7.4, 40], source: TR1, text: 'Açmanın duvarındaki her renk başka bir dönem: en altta Tunç Çağı, üstünde Demir Çağı, Helenistik, Roma, Bizans ve Osmanlı. Kıbrıs ve Yunan seramikleri, buranın bir zamanlar liman kenti gibi çalıştığını gösteriyor.' },
  ],
  giris: { kicker: 'Adana · Seyhan', title: 'Tepebağ Evleri', intro: 'Nehir kıyısındaki konaklardan başla, kabaltının altından geçip höyüğün tepesindeki kazıya çık.', note: 'Ev tipleri fotoğraflardan. Evlerin sırası, sokağın yolu, avlu ve kazı açmalarının yeri temsilî. Taşköprü kısaltıldı.', cta: 'Yürümeye başla' },
  gorev: 'Tepebağ’ın yedi durağını gör',
  son: { title: 'Altı çağ, tek tepe', text: 'Konaklardan höyüğün en alt katına kadar Tepebağ’ı gezdin.', kal: 'Mahallede kal' },
  hava: { sis: '#e6ebe8', yakin: 160, uzak: 1500, pozlama: 1.0 },
  ufuk: { sirt: [[2300, 130, '#a5b4b0'], [2700, 260, '#bccac9']], taban: -30 },
  insan: [2, 5],
  ses: { freq: 340, gain: 0.12 },
};
export default yer;
