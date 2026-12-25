/** Soli Pompeiopolis: metin ve görünüm. Model: scripts/blender/yerler/soli_pompeipolis.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Çeşm-i Cihan (DergiPark): Soloi-Pompeiopolis Liman Caddesi', url: 'https://dergipark.org.tr/tr/pub/cesmicihan/article/320451' };
const K2 = { title: 'ODTÜ Mimarlık Fakültesi Dergisi: Soli Pompeiopolis', url: 'https://open.metu.edu.tr/bitstream/handle/11511/118500/metujfa2025201.pdf' };
const K3 = { title: 'Soli Pompeiopolis Antik Şehri (kazı sitesi)', url: 'https://www.yumuktepe.com/soli-pompeipolis-antik-sehir/' };
const K4 = { title: 'Turkish Archaeological News: Soli/Pompeiopolis', url: 'https://turkisharchaeonews.net/site/solipompeiopolis' };

const yer: Yer = {
  id: 'soli-pompeipolis', ad: 'Soli Pompeiopolis', accent: '#b5743a', arka: '#eee6d6',
  bas: { yaw: 0, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'liman', name: 'Liman', kicker: 'Caddenin denize açılan ucu', at: [0, 92], reach: 8, mark: [0, 0.6, 108], source: K4, text: 'Kentin zenginliği denizden gelirdi. Limanı iki yandan uzanan mendirekler korurdu; kalıntıları bugün de kıyıda görülür. Gemiden inen yolcu doğrudan sütunlu caddeye çıkardı. (Mendireğin biçimi temsilîdir.)' },
    { id: 'cadde', name: 'Sütunlu cadde', kicker: '450 metre', at: [0, 40], reach: 7, mark: [-6, 3, 18], source: K1, text: 'Cadde limandan kentin kapısına kadar 450 metre uzanır, genişliği 14,5 metredir. İki yanında yaklaşık 200 sütun vardı; bugün 40 kadarı ayaktadır. (Burada caddenin yaklaşık 135 metrelik bölümü gösterilir.)' },
    { id: 'konsol', name: 'Konsollar', kicker: 'Sütunların üstündeki çıkıntılar', at: [-4.6, 27], reach: 5, mark: [-7, 4.4, 26], source: K1, text: 'Bazı sütunların gövdesinden taş bir çıkıntı uzanır. Buna konsol denir; üzerine imparatorların ya da kente para veren kişilerin heykelleri konurdu. Altındaki yazıt kimin onurlandırıldığını söylerdi.' },
    { id: 'dukkan', name: 'Dükkânlar', kicker: 'Sütunların arkası', at: [-10.6, 6], reach: 5, mark: [-14, 2.2, 6], source: K3, text: 'Sütun sırasının arkasında üstü örtülü bir yürüyüş yolu ve dükkânlar vardı. Alışveriş yapanlar yazın güneşten, kışın yağmurdan korunurdu. (Dükkânların sayısı ve ölçüsü temsilîdir.)' },
    { id: 'taslik', name: 'Taş tarlası', kicker: 'Kazıdan çıkan parçalar', at: [21, 18], reach: 6, mark: [23, 2, 14], source: K3, text: 'Kazılarda çıkan başlıklar, kaideler ve sütun parçaları sıra sıra dizilir. Arkeologlar her parçayı numaralar, ölçer ve hangi sütuna ait olduğunu bulmaya çalışır. Kazılar 1999’da başladı.' },
    { id: 'baslik', name: 'Figürlü başlıklar', kicker: 'Yaprakların arasında yüzler', at: [21.4, -20], reach: 5, mark: [20, 2.4, -22], source: K1, text: 'Başlıklar Korint düzenindedir: kenger yapraklarıyla süslüdür. Bazılarının yaprakları arasında tanrı, insan ve hayvan figürleri yer alır. Bu, Soli’nin caddesini benzerlerinden ayırır. (Buradaki figürler sadeleştirildi.)' },
    { id: 'hoyuk', name: 'Soli Höyüğü', kicker: 'Kentin en eski yeri', at: [-2, -46], reach: 7, mark: [-30, 9, -50], source: K1, text: 'Batıdaki tepe binlerce yıllık yerleşmelerin üst üste birikmesiyle oluştu. Kente “Soli” adını Rodoslu göçmenler verdi. Yunancayı bozuk konuştukları söylenirdi; dil yanlışı anlamına gelen “solesizm” sözcüğü buradan gelir.' },
    { id: 'kapi', name: 'Kentin öbür ucu', kicker: 'Kuzey kapısı', at: [0, -78], reach: 7, mark: [0, 5, -84], source: K2, text: 'Romalı komutan Pompeius, MÖ 1. yüzyılda yendiği korsanları bu boşalan kente yerleştirdi; kentin adı da Pompeiopolis oldu. Bugün çevresini Mezitli’nin apartmanları sarar. (Kapının biçimi temsilîdir.)' },
  ],
  giris: { kicker: 'Mersin · Mezitli', title: 'Soli Pompeiopolis', intro: 'Limandan gir, sütunların arasında yürü, taşların üstündeki yüzleri ara.', note: 'Caddenin yaklaşık üçte biri gösterilir. Ayaktaki sütunların sırası, dükkânlar, kapı ve liman temsilîdir.', cta: 'Caddeye gir' },
  gorev: 'Caddenin sekiz durağını gör', son: { title: 'Ayakta kalan sütunlar', text: 'İki yüz sütundan kırk kadarı hâlâ ayakta. Limandan gelen herkes bu yoldan geçti.', kal: 'Caddede kal' },
  hava: { sis: '#e9e6dc', yakin: 220, uzak: 2300, pozlama: 1.05 },
  ufuk: { sirt: [[2400, 230, '#9aa8a6']], taban: -6, deniz: [[-1.3, 1.3]] },
  insan: [5, 4], ses: { freq: 320, gain: 0.1 },
};
export default yer;
