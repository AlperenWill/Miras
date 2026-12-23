/** Mevlâna Müzesi: metin ve görünüm. Model: scripts/blender/yerler/mevlana.py */
import type { Yer } from '../shared/yer/tur';
import { FOTO } from './foto';

const TDV = { title: 'TDV İslâm Ansiklopedisi: Mevlânâ Külliyesi', url: 'https://islamansiklopedisi.org.tr/mevlana-kulliyesi' };
const SEMA = { title: 'UNESCO: Mevlevi Sema Töreni', url: 'https://ich.unesco.org/en/RL/mevlevi-sema-ceremony-00100' };

const yer: Yer = {
  id: 'mevlana', ad: 'Mevlâna Müzesi', accent: '#14756f', arka: '#e6ebe6',
  bas: { yaw: 0, pitch: 0.08 }, foto: FOTO,
  duraklar: [
    { id: 'meydan', name: 'Dervişan Kapısı', kicker: 'Dergâhın ana kapısı', at: [0, 8], reach: 5, mark: [0, 5, 0.4], source: TDV, text: 'Dergâhın avlusuna dört kapıdan girilirdi. Dervişlerin kullandığı ana kapı batıdaki budur. Ötekiler Pîr, Çelebiyan ve Hâmûşân kapılarıydı; sonuncusu “susmuşlar”, yani mezarlık kapısı demektir.' },
    { id: 'sadirvan', name: 'Şadırvan', kicker: 'Avlunun ortası', at: [-3.5, -12.6], reach: 3.4, mark: [-3.5, 2.2, -16.2], source: TDV, text: 'Avlunun ortasında şadırvan, kapının sağında Şeb-i Arûs Havuzu, kuzeyde sulu bir selsebil bulunur. Mevlevîler Mevlânâ’nın ölüm gecesine “düğün gecesi” anlamına gelen Şeb-i Arûs der.' },
    { id: 'hucre', name: 'Derviş hücreleri', kicker: 'Küçük kubbeli odalar', at: [-27.6, -18], reach: 3, mark: [-28.2, 1.7, -20], source: TDV, text: 'Avlunun iki yanını, her biri bir kubbeyle örtülü küçük odalar sarar. Her odada alçı yaşmaklı bir ocak vardır. 1926’da odaların çoğunun arası açılıp sergi salonuna çevrildi; burada üçü eski düzeninde canlandırıldı.' },
    { id: 'matbah', name: 'Matbah-ı şerif', kicker: 'Mutfak değil, okul', at: [14, -5.4], reach: 3.6, mark: [13, 2.2, -1.6], source: TDV, text: 'Mevlevî olmak isteyen kişi önce mutfakta hizmet ederdi. Yemek burada pişer, sema eğitimi de burada, yerdeki çivili tahtanın üstünde başlardı. Ocaklar, sofralar ve kaplar temsilîdir.' },
    { id: 'tilavet', name: 'Tilâvet odası', kicker: 'Okuma odası', at: [8.25, -36], reach: 2.6, mark: [8.25, 2.7, -39], source: TDV, text: 'Kur’an ve Mesnevî okunan bu küçük kubbeli oda, türbeye geçişin eşiğidir. Karşındaki gümüş kaplı kapıyı 1599’da Sokullu Mehmed Paşa’nın oğlu Hasan Paşa yaptırmıştır.' },
    { id: 'ussak', name: 'Dâhil-i Uşşâk', kicker: 'Âşıkların bölümü', at: [8.25, -46], reach: 3, mark: [11.6, 2.6, -47.6], source: TDV, text: 'Arka arkaya üç kubbe seni türbeye götürür. Parmaklığın ardındaki yükseltide Mevlânâ’nın soyundan gelenlerin ve yakınlarının sandukaları durur. TDV altmış beş sanduka sayar; burada bir bölümü gösterildi.' },
    { id: 'yesil', name: 'Kubbe-i Hadrâ', kicker: 'Yeşil Kubbe’nin altı', at: [9.85, -55.8], reach: 3, mark: [13.6, 3.2, -55.75], source: TDV, text: 'Mevlânâ 1273’te öldü; türbesini ertesi yıl mimar Bedreddîn-i Tebrîzî yaptı. Dört kalın ayak yıldızlı bir tonoz taşır, onun üstünde on altı dilimli firuze gövde yükselir. Gümüş kafesin ardındaki yüksek ceviz sanduka, bugün babasının mezarı üzerindedir.' },
    { id: 'sema', name: 'Semahane', kicker: 'Dönüşün yeri', at: [-3.75, -55.75], reach: 4, mark: [-3.75, 3.4, -55.75], source: SEMA, text: 'Kare salonun ortası sema içindir; ahşap mahfillerde müzisyenler ve izleyenler otururdu. Mevlevî sema töreni 2008’de UNESCO’nun somut olmayan miras listesine alındı. Bugün salonda el yazmaları, çalgılar ve kumaşlar sergilenir; vitrindekiler temsilîdir.' },
    { id: 'mescid', name: 'Mescid', kicker: '16. yüzyıl kubbesi', at: [-1.6, -39], reach: 3.4, mark: [3.4, 3, -40.4], source: TDV, text: 'Semahanenin yanındaki bu tek kubbeli mekân, onunla birlikte Kanûnî Sultan Süleyman döneminde yapılmış kabul edilir. Güney duvarındaki mermer mihrap kıbleyi gösterir. Kalem işleri burada sadeleştirildi.' },
  ],
  giris: { kicker: 'Konya · Karatay · 1274', title: 'Mevlâna Müzesi', intro: 'Firuze kubbeyi izle, dervişlerin kapısından avluya gir. Hücreleri ve mutfağı gör, sonra gümüş kapıdan türbeye, oradan semahaneye geç. Burası hâlâ ziyaret edilen bir mezardır; gerçekte içeride sessiz olunur.', note: 'Semahane 17,5 × 17,5 metredir. Bölümlerin sırası TDV İslâm Ansiklopedisi’ne göredir; öteki ölçüler, desenler, eşyalar ve sandukaların sayısı sadeleştirilmiş bir canlandırmadır. Çevredeki kent temsilîdir.', cta: 'Yürümeye başla' },
  gorev: 'Dergâhın bölümlerini bul', son: { title: 'Dergâhı gezdin', text: 'Bir gül bahçesinde başlayan mezar; mutfağı, müziği ve okuluyla yedi yüzyıllık bir yere dönüştü.', kal: 'Gezmeye devam et' },
  hava: { sis: '#dfe5e8', yakin: 150, uzak: 1300, pozlama: 1.12 },
  ufuk: { sirt: [[1900, 210, '#bcc3c6'], [1350, 120, '#aeb2a8']], taban: -20 },
  insan: [10, 8], ses: { freq: 500, gain: 0.035 },
};
export default yer;
