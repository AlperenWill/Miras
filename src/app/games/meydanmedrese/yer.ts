/** Meydan Medresesi: metin ve görünüm. Model: scripts/blender/yerler/meydan_medrese.py */
import type { Yer } from '../shared/yer/tur';

const TOP = { title: 'Mehmet Top: Hakkâri medreseleri (2014)', url: 'https://isamveri.org/pdfdrg/D227977/2014/2014_TOPM.pdf' };
const PLAN = { title: 'Mehmet Top: Hakkâri yüzey araştırması (1998)', url: 'https://ukaas.ktb.gov.tr/Eklenti/130221,17arastirma1pdf.pdf' };
const KP = { title: 'Kültür Portalı: Meydan Medresesi', url: 'https://www.kulturportali.gov.tr/turkiye/hakkari/gezilecekyer/meydan-medresesi' };
const AA = { title: 'Anadolu Ajansı: Tarihi medrese müze oldu', url: 'https://www.aa.com.tr/tr/kultur/hakkarideki-tarihi-medrese-muze-olarak-turizme-hizmet-ediyor/2629070' };

const yer: Yer = {
  id: 'meydan-medrese',
  ad: 'Meydan Medresesi',
  accent: '#8a5a48',
  arka: '#f1ebe4',
  bas: { yaw: -0.1, pitch: 0.03 },
  foto: {},
  duraklar: [
    { id: 'meydan', name: 'Medresenin meydanı', kicker: 'Biçer Mahallesi', at: [0.87, 27.6], y: -1, reach: 6, mark: [0.87, 0.6, 23], source: KP, text: 'Karşındaki iki katlı taş yapı, üç yüz yılı aşkın süre önce okul olarak yapıldı. Dışarıdan kapalı bir kutu gibi görünür: az pencere, tek kapı. Yerdeki çiçek ters lale; Hakkâri dağlarında baharda açar.' },
    { id: 'kapi', name: 'Taç kapı', kicker: 'Kitabesi 1700–1701', at: [0.87, 10.8], y: 0, reach: 4, mark: [0.87, 3.2, 8.9], source: TOP, text: 'Kapının üstündeki kitabe Hicrî 1112’yi, yani 1700–1701’i verir. Yapıyı İbrahim Bey’in yaptırdığı kabul edilir, ama kitabede adı geçmez. Gerçek kapı yalnızca 1,36 metre yüksekliğindedir; giren eğilir. Burada yükselttik.' },
    { id: 'avlu', name: 'Açık avlu', kicker: 'Dört yanı iki katlı revak', at: [0.87, 1.5], y: 0, reach: 4.5, mark: [0.87, 4.4, -5.6], source: PLAN, text: 'Avluyu dört yandan kemerli koridorlar çevirir; bunlara revak denir. Altta yuvarlak sütunlar, üstte kare ayaklar var. Sütun başlıklarına bak: usta hepsini aynı yapmamış.' },
    { id: 'taslar', name: 'Eski mezar taşları', kicker: 'Avluda korunan taşlar', at: [1.6, -6.6], y: 0, reach: 4, mark: [1.6, 1.8, -7.6], source: AA, text: 'Revak duvarlarına dizilen taşlar eski mezar taşlarıdır; bunlara şahide denir. Medrese bugün kent arşivi ve etnografya müzesi. Buradaki taşların yazısı ve süsü temsilîdir.' },
    { id: 'dokuma', name: 'Ocaklı oda', kicker: 'Hücreden müze odasına', at: [-7, 6.6], y: 0, reach: 4, mark: [-9.4, 1.8, 6.3], source: PLAN, text: 'Batı kanadında her katta dört benzer oda var. Tonozlu odaların ocağı, duvara oyulmuş dolap nişleri ve mazgal gibi dar pencereleri bulunur. Öğrenciler böyle odalarda kalırdı. Bugün müzede yörenin dokumaları sergileniyor.' },
    { id: 'merdiven', name: 'Üst kat revakı', kicker: 'Kare ayaklar', at: [5.4, 7.5], y: 3.6, reach: 4, mark: [3.2, 5.4, 6], source: TOP, text: 'Alt kattaki ağır sütunların yerini burada kare ayaklar alır. Yapı 1924’e kadar medrese, sonra 1950’ye kadar cezaevi olarak kullanıldı. 1984’te onarıldı.' },
    { id: 'hucre', name: 'Öğrenci hücresi', kicker: 'Üst katta bir gece', at: [-7.4, -1.6], y: 3.6, reach: 4, mark: [-8, 4.6, -2], source: TOP, text: 'Üst kattaki odalar da alttakiler gibidir. Yatağı, kandili ve rahleyi öğrencinin gündelik hayatını anlatmak için biz koyduk. Rahle, kitabın üstüne açıldığı katlanır ahşap altlıktır.' },
    { id: 'mescit', name: 'Mescit-dershane', kicker: 'Hem ders hem namaz', at: [8.9, -2.2], y: 3.6, reach: 4.5, mark: [8.9, 5, 1.5], source: PLAN, text: 'Doğu kanadındaki uzun oda yapının en büyüğü. Güney duvarındaki niş mihraptır, kıbleyi gösterir. Aynı oda günün geri kalanında derslik olurdu.' },
  ],
  giris: { kicker: 'Hakkâri · Merkez', title: 'Meydan Medresesi', intro: 'Üç yüz yıllık bir okul: tek kapı, açık avlu, iki kat revak ve ocaklı odalar.', note: 'Dış ölçüler ve üst kat düzeni yayımlanmış plandan alındı. Alt katın doğu odaları, merdivenin yeri, kat yükseklikleri, eşyalar ve meydan temsilîdir; kapılar yürünebilsin diye yükseltildi.', cta: 'Meydana gir' },
  gorev: 'Medresenin sekiz durağını gör',
  son: { title: 'Okul, cezaevi, müze', text: 'Alçak kapıdan girip avluyu, odaları ve üst kattaki dershaneyi gezdin.', kal: 'Medresede kal' },
  hava: { sis: '#e6eaec', yakin: 170, uzak: 2300, pozlama: 1.1 },
  ufuk: { sirt: [[2500, 640, '#a9ab9d'], [2900, 900, '#bcc3c2']], taban: -80 },
  insan: [2, 5],
  ses: { freq: 320, gain: 0.08 },
};

export default yer;
