/** Titus Tüneli ve Beşikli Mağara (Çevlik, Samandağ): metin ve görünüm. Model: scripts/blender/yerler/titus.py */
import type { Yer } from '../shared/yer/tur';

const MUZE = { title: 'Kültür Varlıkları ve Müzeler Genel Müdürlüğü: Çevlik Örenyeri', url: 'https://kvmgm.ktb.gov.tr/TR-44091/hatay-muze-mudurlugu.html' };
const WIK = { title: 'Vikipedi: Titus Tüneli', url: 'https://tr.wikipedia.org/wiki/Titus_T%C3%BCneli' };
const ROMA = { title: 'Imperium Romanum: Titus Tunnel in Turkey', url: 'https://imperiumromanum.pl/en/roman-art-and-culture/roman-architecture/roman-buildings/tunnel-of-titus-in-turkey' };
const ANS = { title: 'Türkiye Turizm Ansiklopedisi: Beşikli Mağara', url: 'https://turkiyeturizmansiklopedisi.com/besikli-magara' };
const ARK = { title: 'Arkeofili: Titus Tüneli depremlerde zarar görmedi', url: 'https://arkeofili.com/siddetli-depremlerde-titus-tuneli-zarar-gormedi' };

const yer: Yer = {
  id: 'titus', ad: 'Titus Tüneli', accent: '#2f7f86', arka: '#dbe7e4',
  bas: { yaw: 0.3, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'cevlik', name: 'Çevlik yolu', kicker: 'Denizin hemen üstünde', at: [3, 33], reach: 6, mark: [0, 2.4, 14], source: MUZE, text: 'Arkanda Akdeniz var. Burada bir zamanlar Seleukeia Pieria adlı liman kenti duruyordu. Dağdan inen seller kenti basıyor, taşıdığı çamur ve taşla limanı dolduruyordu.' },
    { id: 'kanal', name: 'Kayaya açılan kanal', kicker: 'Seli yoldan çevirmek', at: [-1.3, 3], y: 0, reach: 5, mark: [1.6, 2.6, -3], source: MUZE, text: 'Romalılar sele yeni bir yol açtı: suyu dağın içinden geçirip limandan uzağa, denize verdiler. Kanalın tamamı 1380 metredir ve çoğunun üstü açıktır. Burada yaklaşık 110 metreye kısaltıldı.' },
    { id: 'kopru', name: 'Roma köprüsü', kicker: 'Tek kemer', at: [-2.3, -20], y: 0, reach: 6, mark: [-1.2, 6.6, -9], source: WIK, text: 'Arkana dön ve yukarı bak: kanalın iki yakasını tek kemerli bir taş köprü bağlar. İnsanlar suyun üstünden, tepenin bir yanından öbürüne buradan geçerdi. Köprünün kanaldaki yeri temsilîdir.' },
    { id: 'agiz', name: 'Tünelin ağzı', kicker: '7 metre yüksek, 6 metre geniş', at: [-1.3, -37.6], y: 0, reach: 5, mark: [0, 4.6, -45], source: MUZE, text: 'Kanalın 130 metresi dağın içinden geçer. Kaya baştan sona elle oyuldu. Yapıma İmparator Vespasianus başladı, oğlu Titus sürdürdü. Tünel bu yüzden Titus’un adıyla anılır.' },
    { id: 'tunel', name: 'Dağın içinde', kicker: 'Uçtaki ışığa doğru', at: [1.8, -58], y: 0, reach: 6, mark: [2.6, 2.6, -62], source: ARK, text: 'Yaklaşık iki bin yıllık tünel, 2023’teki büyük depremlerden zarar görmeden çıktı. Lambaları yolunu görebilesin diye biz koyduk; Romalıların zamanında yoktular.' },
    { id: 'yazit', name: 'Kayadaki yazıt', kicker: 'İki imparatorun adı', at: [-1.4, -84], y: 0, reach: 5, mark: [1.5, 2.6, -84], source: ROMA, text: 'Yazıtta “Divus Vespasianus et Divus Titus” yazar: “Tanrılaşmış Vespasianus ve tanrılaşmış Titus”. Bu söz, iki imparator öldükten sonra kazındığını düşündürür. Harflerin biçimi ve duvardaki yeri temsilîdir.' },
    { id: 'baraj', name: 'Suyu çeviren baraj', kicker: 'Vadinin girişi', at: [-7, -111], reach: 7, mark: [-14, 2.8, -111], source: WIK, text: 'Düzen basitti: vadiye bir duvar çekildi, sel yatağından çıkıp kanala döndü. Baraj olmasa tünel bir işe yaramazdı. Duvarın boyu, taş dizisi ve yıkık hâli burada temsilîdir.' },
    { id: 'cephe', name: 'Beşikli Mağara', kicker: 'Kayadan bir cephe', at: [50.5, 1.2], y: 1.97, reach: 6, mark: [51.7, 5.4, -2], source: ANS, text: 'Tünelin yaklaşık 100 metre doğusunda, yamaca oyulmuş mezarlar var. En ünlüsü bu: üç kemerli girişi ve sütunları dışarıdan eklenmedi, hepsi aynı kayadan oyuldu. Gezginler buraya “Krallar Mezarı” da demiş.' },
    { id: 'mezar', name: 'Zemindeki mezarlar', kicker: 'Giriş odası', at: [51.7, -6], y: 1.95, reach: 4, mark: [49, 2.6, -5.4], source: ANS, text: 'Mezarlar tabana ve duvarlara, beşik gibi yan yana oyuldu. Ansiklopedi 93 mezar sayar, Bakanlığın sayfası ise 12 der; sayım biçimi farklı olabilir. Sütunların üstünde istiridye kabuğu süslerini ara.' },
    { id: 'lahit', name: 'Sayvanlı mezar', kicker: 'İç oda', at: [53.2, -11], y: 1.95, reach: 4, mark: [51.7, 4, -13], source: ANS, text: 'Ortadaki mezarın üstünü küçük sütunların taşıdığı taş bir çatı örter. Yaklaşık 3,6 metre uzunluğunda. Çevredeki kemerli oyuklar da mezar yatağıdır. Odaların düzeni burada sadeleştirildi.' },
  ],
  giris: { kicker: 'Hatay · Samandağ', title: 'Titus Tüneli', intro: 'Kayaya oyulmuş kanaldan tünele gir, dağın öbür yanına çık. Dönüşte Beşikli Mağara’ya uğra.', note: 'Tünelin yüksekliği ve genişliği yayınlardan. Kanal ve tünel kısaltıldı; köprünün, yazıtın ve barajın yeri temsilîdir.', cta: 'Kanala yürü' },
  gorev: 'Tünelin ve mağaranın on durağını gör',
  son: { title: 'Dağın içinden akan sel', text: 'Bir limanı korumak için dağı oydular. Kanalı, tüneli ve Beşikli Mağara’yı gezdin.', kal: 'Burada kal' },
  hava: { sis: '#dbe6e6', yakin: 280, uzak: 2600, pozlama: 1.06 },
  ufuk: { sirt: [[2500, 330, '#8fa39b'], [2900, 520, '#aebdbb']], taban: -16, deniz: [[-1.5, 1.5]] },
  insan: [3, 3],
  ses: { freq: 330, gain: 0.13 },
};
export default yer;
