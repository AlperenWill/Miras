/** Zilkale: metin ve görünüm. Model: scripts/blender/yerler/zilkale.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Vikipedi: Serender', url: 'https://tr.wikipedia.org/wiki/Serender' };
const K2 = { title: 'Wikipedia: Fırtına River bridges', url: 'https://en.wikipedia.org/wiki/F%C4%B1rt%C4%B1na_River_bridges' };
const K3 = { title: 'Kültür Envanteri: Zilkale', url: 'https://kulturenvanteri.com/en/yer/zilkale/' };
const K4 = { title: 'Karen Dergisi (KTÜ): Zilkale', url: 'https://www.ktu.edu.tr/dosyalar/karendergi_e06ab.pdf' };
const K5 = { title: 'Wikipedia: Zilkale', url: 'https://en.wikipedia.org/wiki/Zilkale' };

const yer: Yer = {
  id: 'zilkale', ad: 'Zilkale', accent: '#4d7a45', arka: '#dfe8dc',
  bas: { yaw: 0, pitch: 0.1 }, foto: {},
  duraklar: [
    { id: 'serender', name: 'Serender', kicker: 'Karadeniz ambarı', at: [5.4, 51.6], y: 0, reach: 6, mark: [9.5, 4, 55], source: K1, text: 'Serender, mısır ve tahılı nemden ve fareden korumak için ayaklar üstüne yapılan ahşap ambardır. Ayakların tepesindeki yassı taşlar farelerin tırmanmasını engeller.' },
    { id: 'kopru', name: 'Tek kemerli taş köprü', kicker: 'Fırtına Deresi', at: [0, 40], y: 1.9, reach: 5, mark: [1.8, 1.6, 36], source: K2, text: "Fırtına Deresi ve kollarında 20'den fazla tarihî taş köprü vardır. Bunlardan Şenyuva Köprüsü'nün kitabesi 1696 ya da 1699 tarihini veriyordu; kitabe 1946 selinde kayboldu. (Oyundaki köprü bu tipte bir köprüdür, birebir kopyası değildir.)" },
    { id: 'sur', name: 'Dış sur', kicker: 'Zil Kale', at: [3.2, 18], y: 5.97, reach: 5, mark: [3.2, 9.969999999999999, 14.4], source: K3, text: "Kale, Fırtına Deresi'ne bakan sarp bir kayalık burnun üzerindedir. Moloz taştan surları yer yer yıkılmış, taşların arası yosun ve likenle dolmuştur." },
    { id: 'sapel', name: 'Küçük şapel', kicker: 'Surların içi', at: [7.2, -0.4], y: 9.06, reach: 4, mark: [7.2, 11.2, -4], source: K4, text: 'Kalenin içinde kule ve surlardan başka küçük yapılar da vardı; bunlardan birinin şapel olduğu yazılır. (Oyundaki tonoz ve duvar resimleri temsilîdir.)' },
    { id: 'orta', name: 'Orta sur', kicker: 'Üç savunma hattı', at: [3.4, -7.6], y: 9.27, reach: 5, mark: [3.5, 12.2, -10.2], source: K4, text: 'Kale iç içe üç bölümdür: dış sur, orta sur ve iç kale. Bir hat düşse savunma bir sonrakinde sürerdi.' },
    { id: 'burc', name: 'Ana burç', kicker: 'Zil Kale', at: [-4, -18.6], y: 12.82, reach: 6, mark: [-4, 19, -22], source: K5, text: 'Kalenin yapım tarihi kesin bilinmiyor; genellikle 14.–15. yüzyıla tarihlenir ve Trabzon İmparatorluğu dönemiyle ilişkilendirilir. Kale dereden yaklaşık 380 m yüksektedir; oyunda yokuş kısaltıldı.' },
    { id: 'tepe', name: 'Kulenin tepesi', kicker: 'Fırtına Vadisi', at: [-4, -30], y: 30.4, reach: 5, mark: [-8.4, 31.6, -31], source: K5, text: 'Kale, Fırtına Deresi’nin yüzlerce metre üstündedir. Vadiden geçen yol buradan görülür. (Kulenin iç merdiveni ve katları temsilîdir; oyunda vadi daha az derindir.)' },
  ],
  giris: { kicker: 'Rize · Çamlıhemşin', title: 'Zilkale', intro: 'Köprüyü geç, orman yolundan surlara çık. Üç kapıyı aş ve kulenin tepesinden vadiye bak.', note: 'Surların düzeni yayımlanmış plana göre, ölçüler tahminî. Köprü ve serender bölgeden örnek yapılardır; asıl yerinde kalenin yanında değildir. Fresk dokusu JaminWolfe ve andrea.notarstefano’nun Ihlara ve Göreme taramalarından kesildi (CC BY 4.0); bu yapının kendi resimleri değildir.', cta: 'Yola çık' },
  gorev: 'Surlardan kuleye', son: { title: 'Kulenin tepesindesin', text: 'Aşağıda dere, karşıda orman. Kaleyi buraya kuranlar vadiyi böyle gözlüyordu.', kal: 'Vadiye bakmaya devam et' },
  hava: { sis: '#d5dfdc', yakin: 60, uzak: 900, pozlama: 1 },
  ufuk: { sirt: [[1500, 420, '#8fa39c'], [1000, 300, '#7c927f']], taban: -98 },
  insan: [3, 5], ses: { freq: 260, gain: 0.07 },
};
export default yer;
