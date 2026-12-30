/** Hatay Arkeoloji Müzesi (Antakya): metin ve görünüm. Model: scripts/blender/yerler/hatay_muze.py */
import type { Yer } from '../shared/yer/tur';

const MUZ = { title: 'Türkiye Müzeleri: Hatay Arkeoloji Müzesi', url: 'https://turkishmuseums.com/museum/detail/2056-hatay-arkeoloji-muzesi/2056/1' };
const DOG = { title: 'Doğaka Bülteni, sayı 28', url: 'https://dogaka.gov.tr/assets/upload/dosyalar/dogaka_28_sayi.pdf' };
const YOL = { title: 'Yollardan: Hatay Arkeoloji Müzesi eserleri', url: 'https://yollardan.com/hatay-arkeoloji-muzesi-eserleri-ve-bilgileri' };
const HIT = { title: 'Hittite Monuments: Arsuz stelleri', url: 'https://www.hittitemonuments.com/arsuz/index-t.htm' };
const ISK = { title: 'Arkeoloji ve Sanat: İskeletli mozaik ne anlatıyor?', url: 'https://www.arkeolojisanat.com/blogs/arkeoloji-ve-sanat-haberleri/hatayda-bulunan-iskeletli-mozaik-aslinda-ne-anlatiyor' };

const yer: Yer = {
  id: 'hatay-muze',
  ad: 'Hatay Arkeoloji Müzesi',
  accent: '#4a5a78',
  arka: '#e8e3d8',
  bas: { yaw: 0, pitch: 0.04 },
  foto: {},
  duraklar: [
    { id: 'muze', name: 'Müzenin önü', kicker: 'Kapısı kapalı bir hazine', at: [0, 22.6], reach: 6, mark: [0, 3.7, 14.6], source: MUZ, text: 'Müze 6 Şubat 2023 depremlerinden beri onarım için kapalı. Yeniden açılış tarihi kesin değil, gitmeden önce resmî siteye bak. Burada deprem öncesindeki sergiyi geziyorsun. Cephe ve salonların planı temsilîdir.' },
    { id: 'tayinat', name: 'Tayinat avlusu', kicker: 'Çakıl taşlı saray', at: [0, 1.6], reach: 4, mark: [0, 2.6, -5.4], source: DOG, text: 'Salon, Amuk Ovası’ndaki Tayinat Höyüğü’nün saraylarından esinlenmiş. Ahşap sütunlu bu girişlere “bit hilani” deniyor. Çakıl taşlı zemin de eski avluları hatırlatıyor.' },
    { id: 'steller', name: 'Arsuz stelleri', kicker: 'Kralın elini tutan tanrı', at: [2.2, 5.2], reach: 4, mark: [2.6, 1.75, 2.86], source: HIT, text: 'Yaklaşık 2,2 metrelik iki bazalt taş 2007’de Arsuz’da bulundu. Kanatlı güneşin altında Fırtına Tanrısı kralın elini tutuyor. Taşların yaşı yaklaşık 3 bin yıl. Buradaki kabartma ve yazı sadeleştirildi.' },
    { id: 'kral', name: 'Kral Şuppiluliuma', kicker: 'Taş gözlü dev', at: [4.6, 0.6], reach: 4, mark: [5.2, 1.95, -1.5], source: YOL, text: 'Yaklaşık 1,5 metrelik bazalt heykel Tayinat kazılarında çıktı ve MÖ 9. yüzyıla tarihleniyor. Gözleri beyaz taştan. Bir elinde mızrak, ötekinde başak tutuyor. Sırtında Luvi diliyle bir yazıt var.' },
    { id: 'aslan', name: 'Çift aslanlı kaide', kicker: 'Sütunu taşıyan aslanlar', at: [-4.4, 1.6], reach: 4, mark: [-5.2, 1.0, -0.5], source: DOG, text: 'Yan yana iki aslan bir tapınak sütununu sırtında taşıyordu. Bazalt kaide Tayinat’ta bulundu. Yüzyılı için kaynaklar farklı tarih veriyor. Üstündeki ahşap sütun bir canlandırma.' },
    { id: 'deniz', name: 'Mozaik yolu', kicker: 'Duvara çıkan tabanlar', at: [0.2, -11.0], reach: 5, mark: [0.2, 2.2, -13.6], source: MUZ, text: 'Bu mozaikler bir zamanlar evlerin tabanıydı. Deniz tanrıçasının yanında bir deniz canavarı var. Solda şarap tanrısı Dionysos, sağda “kem göz” mozaiği duruyor. Hepsi burada sadeleştirilerek yeniden çizildi.' },
    { id: 'iskelet', name: 'İskelet mozaiği', kicker: 'Keyfi yerinde bir iskelet', at: [5.2, -8.5], reach: 4, mark: [5.2, 0.9, -10.4], source: ISK, text: 'Elinde kadeh, yanında ekmek ve şarap testisi olan bir iskelet. Üstündeki Yunanca söz “Neşeli ol, hayatını yaşa” diye ünlendi. Uzmanlar bu çeviriyi ve mozaiğin yaşını hâlâ tartışıyor.' },
    { id: 'daphne', name: 'Daphne evleri', kicker: 'Yukarıdan bakılan odalar', at: [19.5, -5.8], reach: 6, mark: [19.3, 0.2, 1.2], source: MUZ, text: 'Çukur salonda, Antakya’nın sayfiyesi Daphne’deki zengin evlerin tabanları ve sütunları canlandırılmıştı. Ortadaki kadın, kurtuluşu simgeleyen Soteria. Odaların yerleşimi burada temsilîdir.' },
    { id: 'lahit', name: 'Antakya Lahdi', kicker: 'Karanlık odadaki mermer', at: [15.2, 10.4], reach: 4, mark: [15.2, 1.5, 12.6], source: YOL, text: 'Lahit 1993’te bir inşaatın temel kazısında bulundu ve MS 3. yüzyıldan kalma. Bu yüzünde av sahnesi var. Kapakta uzanan çiftten erkeğin başı eksik. İçinden üç kişinin kemikleri çıktı.' },
  ],
  giris: { kicker: 'Hatay · Antakya', title: 'Hatay Arkeoloji Müzesi', intro: 'Depremden beri kapalı olan müzeye gir. Taş gözlü kralı, neşeli iskeleti ve karanlık odadaki lahdi bul.', note: 'Salonlar 2023 öncesine göre. Plan, cephe, mozaik ve kabartmalar temsilî.', cta: 'Müzeye gir' },
  gorev: 'Müzenin dokuz durağını gör',
  son: { title: 'Kentin belleği', text: 'Tayinat’ın kralından Daphne’nin mozaiklerine kadar gezdin.', kal: 'Biraz daha kal' },
  hava: { sis: '#e2e5e2', yakin: 280, uzak: 3000, pozlama: 1.05 },
  ufuk: { sirt: [[2900, 260, '#9ba89c'], [3300, 430, '#b9c2bd']], taban: -60 },
  insan: [2, 3],
  ses: { freq: 260, gain: 0.08 },
};
export default yer;
