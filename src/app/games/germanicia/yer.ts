/** Germanicia Mozaikleri: metin ve görünüm. Model: scripts/blender/yerler/germanicia.py */
import type { Yer } from '../shared/yer/tur';

const MAN = { title: 'Maraş Manşet: Germanicia Antik Kenti mozaikleri', url: 'https://marasmanset.com/germanicia-antik-kenti-mozaikleri' };
const ZIY = { title: 'Kahramanmaraş İl Kültür ve Turizm Müdürlüğü: yeni mozaikli alanlar ziyarete açıldı', url: 'https://kahramanmaras.ktb.gov.tr/TR-271722/germaniciada-yeni-mozaikli-alanlar-ziyarete-acildi.html' };
const ANS = { title: 'Türkiye Turizm Ansiklopedisi: Germanicia Antik Kenti', url: 'https://turkiyeturizmansiklopedisi.com/germanicia-antik-kenti' };
const JMR = { title: 'Journal of Mosaic Research 11 (Uludağ Üniversitesi)', url: 'http://arkeoloji.uludag.edu.tr/JMRe/documents/JMR%2011.pdf' };

const yer: Yer = {
  id: 'germanicia',
  ad: 'Germanicia Mozaikleri',
  accent: '#9c4332',
  arka: '#efe9dd',
  bas: { yaw: 0.1, pitch: 0.04 },
  foto: {},
  duraklar: [
    { id: 'mahalle', name: 'Evlerin altındaki kent', kicker: 'Dulkadiroğlu', at: [-5, 11.4], reach: 6, mark: [2.2, 2.6, 7], source: ANS, text: 'Burası sıradan bir mahalle gibi görünüyor ama altında bir Roma ve geç antik çağ kenti var. Germanicia adını, asıl adı Gaius Caesar Germanicus olan İmparator Caligula’dan aldığı düşünülüyor. Kentin yaklaşık 140 hektarı sit alanı.' },
    { id: 'acma', name: 'Betonun altından', kicker: '2007: kaçak kazı', at: [-18.6, 8], reach: 6, mark: [-22.7, -0.9, 1.2], source: MAN, text: 'İki katlı bir evin zemininde kaçak kazı yapanlar, betonun 60 santimetre altında bir mozaiğe rastladı. Kazı ortaya çıkınca evler kamulaştırıldı, müze kazıları başladı. Kırık beton zemin ile altındaki taban burada yan yana.' },
    { id: 'av', name: 'Av sahnesi', kicker: 'Yaşam Mozaiği, alt pano', at: [-4.2, 3.9], reach: 4.5, mark: [-4.2, -0.6, -0.4], source: JMR, text: 'Meyve ağacına konmuş kuşları avlayan bir adam, su içen bir geyik, karşı karşıya duran horoz ile tilki. Çevresini kuşlu, hayvanlı bir asma dalı dolanıyor. Mozaikler 4–6. yüzyıllardan, zengin evlerinin tabanlarıydı.' },
    { id: 'coban', name: 'Çoban ve sığırlar', kicker: 'Yaşam Mozaiği, orta pano', at: [2.2, -2.4], reach: 4, mark: [-3.4, -0.6, -3], source: JMR, text: 'Beyaz tunikli genç bir çoban, asası elinde, sığırlarına bakıyor; köpeği yanında oturuyor. Arkada kiremit çatılı, sütunlu bir çiftlik evi var. Germanicia’nın çevresindeki kır hayatını bir resimli kitap gibi okuyabiliyorsun.' },
    { id: 'kir', name: 'Kır hayatı', kicker: 'Yaşam Mozaiği, üst pano', at: [1.8, -6.2], reach: 3.6, mark: [-4, -0.6, -5.4], source: MAN, text: 'Koyunlar otluyor, ceylanlar koşuyor. Üstteki Yunanca KOCAΛIA yazısı okunuyor ama ne anlama geldiği kesin değil. Boş kalan yerler, taşları dökülmüş ve harçla doldurulmuş kısımlar.' },
    { id: 'maske', name: 'Yapraklı yüz', kicker: 'Akantus maskesi', at: [2.9, -4.6], reach: 3.4, mark: [6.6, -0.6, -4.8], source: JMR, text: 'Saçı ve sakalı akantus yapraklarına dönüşen bir yüz. Usta, tek renk taş yerine küçük ton farkları kullanarak yanağa ışık, buruna gölge vermiş. Yaklaşınca taşlar, uzaklaşınca yüz görünüyor.' },
    { id: 'senlik', name: 'Şenlik', kicker: '2022’de çıkan taban', at: [21, 3.8], reach: 5, mark: [21, -0.6, -1], source: ZIY, text: 'Ocak 2022’de bulunan bu tabanda oturan iki çift, müzik eşliğinde oynayan üç kadın ve hizmet eden iki kişi var. En sağda yalınayak bir çocuk incir ağacına tırmanıyor. Kentin büyük kısmı ise hâlâ evlerin altında.' },
  ],
  giris: { kicker: 'Kahramanmaraş · Dulkadiroğlu', title: 'Germanicia Mozaikleri', intro: 'Mahallenin ortasındaki kazıya gir, çelik köprüden geç antik evlerin mozaik tabanlarına bak.', note: 'Mozaikler fotoğraflardaki sahnelere bakılarak yeniden çizildi; figürlerin yeri ve boyu birebir değil. Yapıların düzeni ve mahalle temsilî.', cta: 'Kazıya gir' },
  gorev: 'Germanicia’nın yedi durağını gör',
  son: { title: 'Mahallenin altındaki kent', text: 'Kaçak kazının ortaya çıkardığı tabandan şenlik sahnesine kadar Germanicia’yı gezdin.', kal: 'Kazıda kal' },
  hava: { sis: '#e8ece8', yakin: 160, uzak: 1700, pozlama: 1.05 },
  ufuk: { sirt: [[2300, 230, '#a9b1a4'], [2700, 420, '#bcc6c0']], taban: -60 },
  insan: [1, 4],
  ses: { freq: 320, gain: 0.1 },
};
export default yer;
