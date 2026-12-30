/** Didyma Apollon Tapınağı: metin ve görünüm. Model: scripts/blender/yerler/didyma.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Perseus: Didyma, Temple of Apollo', url: 'http://perseus.tufts.edu/hopper/artifact?name=Didyma,%20Hellenistic%20Temple%20of%20Apollo&object=building' };
const K2 = { title: 'Princeton Encyclopedia of Classical Sites: Didyma', url: 'http://perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.04.0006:id%3Ddidyma' };
const K3 = { title: 'ArticHaeology: Didyma III', url: 'https://artichaeology.com/didyma-3' };
const K4 = { title: 'All About Turkey: Didyma', url: 'https://allaboutturkey.com/didyma.html' };

const yer: Yer = {
  id: 'didyma', ad: 'Didyma Apollon Tapınağı', accent: '#b5743a', arka: '#efe8d9',
  bas: { yaw: -0.04, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'medusa', name: 'Medusa kabartması', kicker: 'Düşen friz taşı', at: [-8.2, 83.4], reach: 5, mark: [-9.4, 2.6, 80], source: K4, text: 'Bu kıvırcık saçlı baş, sütunların üstündeki frizden düştü. Bakanı taşa çevirdiği anlatılan Medusa, tapınağı kötülükten koruması için yapılırdı. (Yüzün ayrıntısı temsilîdir.)' },
    { id: 'sunak', name: 'Yuvarlak sunak', kicker: 'Kurban yeri', at: [0, 74], reach: 6, mark: [0, 1, 68.6], source: K3, text: 'Tapınağın önündeki bu yuvarlak yapı sunağın çevresini sarardı. Gezgin Pausanias, sunağın kurbanların kanı ve külüyle yükseldiğini yazar. Danışmaya gelenler önce burada kurban keserdi.' },
    { id: 'basamak', name: 'Yedi dev basamak', kicker: 'Ortasında on dört küçük basamak', at: [-19, 61.6], reach: 6, mark: [-19, 2.4, 57], source: K1, text: 'Tapınak yedi yüksek basamağın üstünde durur. En altta 118 metre uzun, 60 metre geniştir. Basamaklar insanın çıkamayacağı kadar yüksek olduğundan öndeki orta bölüme küçük basamaklar eklendi. Oradan çık.' },
    { id: 'kaide', name: 'Ön oda sütunları', kicker: 'On iki sütun', at: [-5.3, 50.4], y: 3.5, reach: 6, mark: [-7.9, 5.2, 47.7], source: K2, text: 'Tapınağı çift sıra sütun çevirirdi: dışta 10 × 21, içte 8 × 19. Burada, ön odada on iki sütun daha vardı. Ön sıradaki kaidelerin her biri başka desenle süslendi.' },
    { id: 'dev', name: 'Ayakta kalan sütunlar', kicker: '19,7 metre', at: [21.2, 18.5], y: 3.5, reach: 6, mark: [18.5, 7, 18.5], source: K1, text: 'Sütunlar yaklaşık 19,7 metre yüksek, altta 2 metre kalındır; altı katlı bir ev kadar. 1493 depremi tapınağın çoğunu yıktı. Bugün yalnız üç sütun tam boyuyla ayaktadır.' },
    { id: 'esik', name: 'Geçilmeyen kapı', kicker: 'Eşiği 1,5 metre yüksekte', at: [0, 30.4], y: 3.5, reach: 6, mark: [0, 6, 27.8], source: K3, text: 'Kapı 5,6 metre geniş, 14 metre yüksekti. Ama eşiği 1,5 metre yukarıdadır; kimse buradan geçemezdi. Kâhinlerin sözü büyük olasılıkla bu eşikten okunurdu. İçeri girmek için yandaki dar geçidi bul.' },
    { id: 'gecit', name: 'Tonozlu geçit', kicker: 'Karanlıktan ışığa', at: [-9.95, 16], y: 1.97, reach: 5, mark: [-9.95, 3.4, 13], source: K2, text: 'İki yandaki eğimli geçitler basamaksız iner. Karanlık ve dardır; sonunda birden aydınlık iç avluya çıkarsın. Bu etki bilerek tasarlanmış olabilir.' },
    { id: 'kaynak', name: 'Kutsal kaynak ve küçük tapınak', kicker: 'Üstü açık iç avlu', at: [-4.4, -15.6], reach: 7, mark: [-6.8, 1.2, -14], source: K3, text: 'Dev tapınağın içi kapalı bir salon değil, göğe açık bir avluydu. Kutsal kaynak ve defne ağacı buradaydı. Arkadaki temel, tanrının tunç heykelini koruyan küçük tapınaktan kaldı. (Kaynağın yeri ve ağaç temsilîdir.)' },
    { id: 'cizim', name: 'Duvardaki yapı çizimleri', kicker: 'İki bin yıllık plan', at: [8.2, -13.5], reach: 6, mark: [11, 2.5, -13.5], source: K1, text: 'Duvarın düz taşında ince çizgiler gizlidir. Mimarlar sütun ve kaidelerin çizimlerini kâğıda değil, taşa kazıdı; ustalar ölçüyü buradan aldı. (Çizgiler görünsün diye koyulaştırıldı, desen temsilîdir.)' },
    { id: 'kahin', name: 'Kâhin odası', kicker: 'Merdivenin üstü', at: [0, 18], y: 5, reach: 6, mark: [0, 6.6, 15], source: K1, text: 'Avludan 15 metre geniş merdivenle bu odaya çıkılır. Bir yanda avluya açılan üç kapı, öbür yanda yüksek eşikli büyük kapı vardır. Tanrının yanıtları kalabalığa buradan duyurulmuş olabilir.' },
  ],
  giris: { kicker: 'Aydın · Didim', title: 'Didyma Apollon Tapınağı', intro: 'Dev basamakları çık, karanlık geçitten geç, göğe açılan iç avluya in.', note: 'Tapınağın ölçüleri ve planı kaynaklara göredir. Hangi sütunun ne kadar kaldığı (tam boy üç sütun dışında), dağınık taşlar, çukurun kenarı ve çevredeki evler temsilîdir.', cta: 'Tapınağa git' },
  gorev: 'Tapınağın on durağını gör', son: { title: 'Kâhinin evi', text: 'Altı yüz yıl çalışıldı, yine de bitmedi..', kal: 'Tapınakta kal' },
  hava: { sis: '#ebe8dd', yakin: 260, uzak: 2400, pozlama: 1.05 },
  ufuk: { sirt: [[2500, 150, '#9fb0ac']], taban: -30 },
  insan: [6, 6], ses: { freq: 320, gain: 0.08 },
};
export default yer;
