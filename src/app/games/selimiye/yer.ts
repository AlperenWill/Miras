/** Selimiye Camii (Edirne): metin ve görünüm. Model: scripts/blender/yerler/selimiye.py; kaynaklar ve temsilî yerler: docs/SELIMIYE.md */
import type { Yer } from '../shared/yer/tur';
import { Lale } from './Lale';
import { PHOTOS } from './photos';

const TDV = { title: 'TDV İslâm Ansiklopedisi: Selimiye Camii ve Külliyesi', url: 'https://islamansiklopedisi.org.tr/selimiye-camii-ve-kulliyesi--edirne' };
const UNESCO = { title: 'UNESCO: Selimiye Mosque and its Social Complex', url: 'https://whc.unesco.org/en/list/1366' };
const DIA = { title: 'Discover Islamic Art: Selimiye Camii', url: 'https://islamicart.museumwnf.org/database_item.php?id=monument;isl;tr;mon01;23;tr' };

const yer: Yer = {
  id: 'selimiye', ad: 'Selimiye Camii', accent: '#8c3b34', arka: '#eee7da',
  bas: { yaw: Math.PI, pitch: 0.12 }, foto: { sinan: PHOTOS.sinan, minare: PHOTOS.minare, avlu: PHOTOS.avlu, mekan: PHOTOS.mekan, kubbe: PHOTOS.kubbe, cini: PHOTOS.cini },
  duraklar: [
    { id: 'sinan', name: 'Sinan’ın ustalık eseri', kicker: 'II. Selim için, 1568–1575', at: [0, -86], y: -1.05, reach: 7, mark: [0, 6, -66], source: UNESCO, text: 'Edirne’nin en yüksek yerine kuruldu, kente nereden gelirsen gel görünür. Yaptıran II. Selim açılışını göremeden öldü. UNESCO, yapıyı Mimar Sinan’ın yaratıcı gücünün doruğu sayar.' },
    { id: 'minare', name: 'Dört ince minare', kicker: 'Yaklaşık 71 metre', at: [-36.8, -34], y: -1.05, reach: 7, mark: [-32.3, 12, -22.4], source: DIA, text: 'Her birinin üç balkonu, yani şerefesi var. Kapı yönündeki iki minarenin içinde üç ayrı merdiven döner: üç kişi aynı anda çıkar, her biri başka şerefeye varır ve yolda karşılaşmaz.' },
    { id: 'avlu', name: 'Avlu', kicker: '18 kubbeli gölgelik', at: [8.5, -46.5], y: 0, reach: 6, mark: [0, 3.6, -43.2], source: TDV, text: 'Dört yanı kubbeli bir gölgelikle çevrili. Ortadaki şadırvan on altı kenarlıdır, mermeri dantel gibi oyulmuş. Kırmızı ve beyaz taşlar kemerlerde sırayla dizilir.' },
    { id: 'kapi', name: 'Taç kapı', kicker: 'Taştan sarkıtlar', at: [0, -24.6], y: 0.35, reach: 4.5, mark: [0, 6.4, -21], source: TDV, text: 'Kapının üstündeki petek gibi bezeme mukarnastır: küçük taş hücreler üst üste taşarak nişi örter. Önündeki gölgelik, içerisi dolunca cemaatin namaz kıldığı yerdir.' },
    { id: 'mekan', name: 'Tek bir büyük oda', kicker: 'Duvarlar geri çekilir', at: [0, -11], y: 0.35, reach: 5, mark: [0, 9, 0], source: UNESCO, text: 'İçerisi yaklaşık 45’e 36 metre. Sinan, kubbeyi taşıyan ayakları duvarlara yaklaştırdı; ortada görüşü kesen hiçbir şey kalmadı. Nerede durursan dur mihrabı görürsün.' },
    { id: 'kubbe', name: 'Sekiz ayaklı kubbe', kicker: '31,30 metre genişlik', at: [-5.4, 0], y: 0.35, reach: 4.5, mark: [0, 30, 0], source: TDV, text: 'Başını kaldır: kubbenin tepesi yerden 42 metre yukarıda. Ağırlığı sekiz büyük ayak taşır, köşelerdeki yarım kubbeler de onlara yardım eder. Kubbenin eteğinde bir sıra pencere döner.' },
    { id: 'lale', name: 'Ters lale', kicker: 'Müezzin mahfili', at: [1.2, -5.2], y: 0.35, reach: 3.5, mark: [1.08, 1.75, -3.2], source: TDV, etkinlik: Lale, text: 'Kubbenin tam altındaki ahşap yükselti müezzinlerin yeridir; altında küçük bir havuz var. Mermer sütunlardan birinde baş aşağı bir lale kabartması durur. Neden ters olduğu için pek çok hikâye anlatılır, hiçbiri kesin değil.' },
    { id: 'mihrap', name: 'Mihrap ve minber', kicker: 'Kıble yönü', at: [0, 20.2], y: 0.35, reach: 5, mark: [0, 5, 24.6], source: TDV, text: 'Mihrabın olduğu bölüm dışarı doğru taşar, üstünü ayrı bir yarım kubbe örter. Sağındaki yüksek merdiven mermer minberdir: yan yüzü delik delik oyularak işlenmiş.' },
    { id: 'cini', name: 'İznik çinileri', kicker: 'Hünkâr mahfili', at: [11.2, 13.6], y: 6.4, reach: 4.5, mark: [11.2, 9.6, 17.8], source: DIA, text: 'Burası padişahın namaz kıldığı yer. Duvarlarındaki çiniler İznik’in en parlak döneminden. Bir bölümü 1877–78 savaşında sökülüp Moskova’ya götürüldü.' },
    { id: 'galeri', name: 'Üst galeri', kicker: 'Gizlenen payandalar', at: [-18, 0], y: 6.4, reach: 5, mark: [-15.9, 9.4, 0], source: DIA, text: 'Kubbenin yükü dışarı iter, onu kalın taş payandalar karşılar. Sinan bunları saklamak için aralarına iki kat galeri yerleştirdi. Dışarıdan bakan, duvarın arkasındaki gücü fark etmez.' },
  ],
  giris: { kicker: 'Edirne · 16. yüzyıl · Mimar Sinan', title: 'Selimiye Camii', intro: 'Avlunun kapısından gir, şadırvanın yanından geç, kubbenin tam altında dur. Yan merdivenlerden galeriye çık ve ters laleyi bul.', note: 'Kubbe, minare ve ana mekân ölçüleri yayınlardan alındı. Pencere sayıları, çini ve kubbe desenleri, eşyalar ve çevredeki yapılar temsilîdir.', cta: 'Avluya yürü' },
  gorev: 'Kubbenin altına yürü', son: { title: 'Selimiye’yi baştan başa gezdin', text: 'Avludan mihraba, zeminden galeriye çıktın. Selimiye ve külliyesi 2011’den beri UNESCO Dünya Mirası listesindedir.', kal: 'Gezmeye devam et' },
  hava: { sis: '#dfe5ea', yakin: 260, uzak: 2200, pozlama: 0.9 },
  ufuk: { sirt: [[2250, 60, '#b9c2c2'], [1900, 30, '#a5ad97']], taban: -20 },
  insan: [8, 6], ses: { freq: 380, gain: 0.04 },
};
export default yer;
