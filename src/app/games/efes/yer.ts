/** Efes: metin ve görünüm. Model: scripts/blender/yerler/efes.py; kaynaklar ve temsilî yerler: docs/EFES.md */
import type { Yer } from '../shared/yer/tur';
import { PHOTOS } from './photos';
import { zaman } from './Zaman';

const VIKI = { title: 'Wikipedia: Ephesus', url: 'https://en.wikipedia.org/wiki/Ephesus' };
const CELSUS = { title: 'Wikipedia: Library of Celsus', url: 'https://en.wikipedia.org/wiki/Library_of_Celsus' };
const R = (ad: string, yol: string) => ({ title: `Ephesus Tours: ${ad}`, url: `https://www.ephesustoursbylocals.com/attractions/${yol}/` });

const yer: Yer = {
  id: 'efes', ad: 'Efes', accent: '#7d5a34', arka: '#efe8da',
  bas: { yaw: -0.28, pitch: 0.06 }, foto: { odeon: PHOTOS.odeon, trajan: PHOTOS.trajan, hadrian: PHOTOS.hadrian, yamac: PHOTOS.yamac, celsus: PHOTOS.celsus, tiyatro: PHOTOS.tiyatro, arkadiane: PHOTOS.arkadiane },
  duraklar: [
    { id: 'odeon', name: 'Odeon', kicker: 'Örtülü küçük salon', at: [363, 161.5], y: 28.6, reach: 7, mark: [363, 32.4, 152], source: VIKI, etkinlik: zaman('odeon'), text: 'MS 150 dolaylarında varlıklı bir aile yaptırdı. Yaklaşık 1.500 kişi alırdı. Önünden geçen uzun sütunlu yapı bazilikadır; onun önündeki geniş düzlük ise kentin yönetim meydanıydı.' },
    { id: 'domitian', name: 'Domitianus Tapınağı', kicker: 'İmparatorlara adanan teras', at: [222, 190], reach: 8, mark: [201.5, 32, 210], source: VIKI, text: 'Kentin en büyük tapınaklarından biri: kısa yüzünde 8, uzun yüzünde 13 sütun vardı. Bugün tapınağı taşıyan teras ve önündeki iki katlı cephenin küçük bir parçası ayakta. Doğudaki yüksek kemer Pollio’nun çeşmesidir, MS 97.' },
    { id: 'herkul', name: 'Herkül Kapısı', kicker: 'Arabalar giremez', at: [174.5, 120.8], reach: 5, mark: [170, 23.4, 117], source: R('Hercules Gate', 'hercules-gate'), text: 'İki ayakta da aslan postuna sarınmış Herkül var. Kabartmalar daha eskidir; 4. ya da 5. yüzyılda buraya dikilip yolu daralttılar. Yaya geçer, araba geçemezdi. Aşağıya bak: cadde Celsus Kütüphanesi’ne iniyor.' },
    { id: 'trajan', name: 'Traianus Çeşmesi', kicker: 'Havuzlu cephe', at: [115.52, 78.22], reach: 6, mark: [118, 19, 66], source: R('Curetes Street', 'curetes-street'), etkinlik: zaman('trajan'), text: 'Su, imparatorun heykelinin altından önündeki büyük havuza akardı. Heykelden geriye bir ayak ile bir küre kaldı. Yolun taşlarının altından da borular geçer: temiz su gelir, kirli su giderdi.' },
    { id: 'hadrian', name: 'Hadrianus Tapınağı', kicker: 'Kemerli küçük cephe', at: [56.57, 44.22], reach: 6, mark: [61, 13.6, 38], source: VIKI, etkinlik: zaman('hadrian'), text: '2. yüzyılda yapıldı, 4. yüzyılda onarıldı. Kemerin tam ortasındaki küçük baş, kentin talih tanrıçası Tykhe diye yorumlanır. İçerideki kapının üstünde kollarını açmış bir kadın figürü görülür.' },
    { id: 'tuvalet', name: 'Umumi tuvalet', kicker: 'Yan yana oturulan yer', at: [39.3, 17.6], y: 5.45, reach: 5, mark: [39.3, 7.6, 8.6], source: R('Latrines', 'baths-of-scholastica'), text: 'Üç duvar boyunca delikli mermer sıra. Bölme yok: insanlar yan yana oturur, sohbet ederdi. Sıranın altından sürekli su akar, öndeki küçük olukta da temizlik süngeri yıkanırdı.' },
    { id: 'yamac', name: 'Yamaç Evler', kicker: 'Mozaikler ve duvar resimleri', at: [24, 62.2], y: 11.57, reach: 6, mark: [24, 13.6, 68], source: VIKI, text: 'Varlıklı ailelerin evleri, yamaca üç basamak hâlinde oturur. Ortalarında gökyüzüne açık bir avlu, çevresinde resimli odalar vardı. Bugün hepsinin üstünü hafif bir çatı örter, gezginler yükseltilmiş yoldan bakar.' },
    { id: 'celsus', name: 'Celsus Kütüphanesi', kicker: 'Kitaplık ve mezar', at: [-28.5, -13], y: 0.05, reach: 7, mark: [-37, 11, -13], source: CELSUS, etkinlik: zaman('celsus'), text: 'Vali Celsus’un anısına oğlu yaptırdı. Cephe yaklaşık 21 metre geniş, 17 metre yüksek. Ortadaki sütunlar kenardakilerden biraz büyüktür; göz bunu fark etmez ama cephe daha geniş görünür. Basamakları çıkıp içeri girebilirsin.' },
    { id: 'agora', name: 'Ticaret Agorası', kicker: 'İki azatlının kapısı', at: [-30.4, -34], reach: 6, mark: [-30.4, 5.4, -27], source: R('Marble Street', 'marble-street'), text: 'Az önce geçtiğin üç kemerli kapıyı MÖ 4–3’te Mazaios ve Mithridates yaptırdı. İkisi de Augustus’un kölesiydi, özgür bırakıldılar ve bu kapıyla teşekkür ettiler. Çayırdaki sütunlar pazar yerinin dört yanını saran dükkân sırasındandır.' },
    { id: 'iz', name: 'Taştaki ayak izi', kicker: 'Çözülmemiş bilmece', at: [0.2, -62], reach: 4, mark: [2, 3.6, -62], source: R('Marble Street', 'marble-street'), text: 'Bir ayak, bir kalp, taçlı bir kadın başı. Rehberler bunu “dünyanın ilk reklamı” diye anlatır, ama hiçbir antik kaynak böyle demez. Kadın büyük olasılıkla kentin tanrıçası; çizimler ayrı ellerden çıkmış da olabilir.' },
    { id: 'tiyatro', name: 'Büyük Tiyatro', kicker: 'Yaklaşık 25.000 kişi', at: [27, -246], y: 3.65, reach: 9, mark: [44, 9, -246], source: VIKI, etkinlik: zaman('tiyatro'), text: 'Dağın yamacına yaslanmış dev bir oturma yeri. Oyunlar, halk toplantıları, sonraları gladyatör dövüşleri burada yapıldı. Basamaklardan yukarı çık: limana giden cadde boydan boya görünür.' },
    { id: 'arkadiane', name: 'Arkadiane', kicker: 'Limana inen cadde', at: [-14, -286.4], reach: 7, mark: [-30, 6, -288], source: VIKI, etkinlik: zaman('arkadiane'), text: 'Gemiden inen yolcu kente bu caddeden girerdi. Irmağın taşıdığı kum ve çamur limanı doldurdu; deniz bugün yaklaşık 5 kilometre uzakta. Limanını yitiren kent de yavaş yavaş boşaldı.' },
  ],
  giris: { kicker: 'İzmir · Selçuk · Roma dönemi', title: 'Efes', intro: 'Yukarıdaki Odeon’dan başla, mermer caddeden aşağı in. Celsus’un basamaklarını çık, tiyatronun ortasında dur, limana giden yolda bitir.', note: 'Yapıların yeri ve boyu haritadan bire bir ölçekle alındı; yükseklikler yaklaşıktır. Celsus’un ölçüleri yayından gelir. Yıkık üst kenarlar, dağınık taşlar, duvar resimleri, mozaik desenleri, koruma çatısı ve ağaçlar temsilîdir. Bu bir tarama değil, yeniden modellemedir.', cta: 'Yürümeye başla' },
  gorev: 'Yukarı kapıdan limana in', son: { title: 'Efes’i boydan boya yürüdün', text: 'Odeon’dan liman caddesine, bir Roma kentinin içinden geçtin. Efes 2015’ten beri UNESCO Dünya Mirası listesindedir.', kal: 'Gezmeye devam et' },
  hava: { sis: '#dfe6e6', yakin: 300, uzak: 2600, pozlama: 0.9 },
  ufuk: { sirt: [[2850, 210, '#b7c0bf'], [2300, 110, '#a3ab93']], taban: -8, deniz: [[4.3, 5.1]] },
  insan: [8, 6], ses: { freq: 460, gain: 0.05 },
};
export default yer;
