/** Troya: metin ve görünüm. Model: scripts/blender/yerler/troya.py; kaynaklar ve temsilî yerler: docs/TROYA.md */
import type { Yer } from '../shared/yer/tur';
import { PHOTOS } from './photos';
import { katman } from './Katman';

const VIKI = { title: 'Vikipedi: Truva', url: 'https://tr.wikipedia.org/wiki/Truva' };
const VIKI_EN = { title: 'Wikipedia: Troy', url: 'https://en.wikipedia.org/wiki/Troy' };
const DART = { title: 'Dartmouth, Aegean Prehistory: Troy VI', url: 'https://sites.dartmouth.edu/aegean-prehistory/lessons/lesson-23-narrative/' };
const YARMA = { title: 'Kültür Elçisi: Schliemann yarması', url: 'https://kulturelcisi.com/7-schliemann-yarmasi/' };
const MEGARON = { title: 'Kültür Elçisi: Kale yönetim merkezi', url: 'https://kulturelcisi.com/6-kale-yonetim-merkezi/' };
const RAMPA = { title: 'Kültür Elçisi: Rampa', url: 'https://kulturelcisi.com/8-rampa/' };
const KUTSAL = { title: 'Kültür Elçisi: Kutsal alan', url: 'https://kulturelcisi.com/10-kutsal-alan/' };
const ODEON = { title: 'Kültür Elçisi: Odeon ve bouleuterion', url: 'https://kulturelcisi.com/11-odeon-bouleterion/' };
const KAPI = { title: 'Kültür Elçisi: Güney kapısı', url: 'https://kulturelcisi.com/12-guney-kapisi/' };

const yer: Yer = {
  id: 'troya', ad: 'Troya', accent: '#8a5a34', arka: '#efe6d3',
  bas: { yaw: 1.0, pitch: 0.12 }, foto: { at: PHOTOS.at, sur: PHOTOS.surlar, yarma: PHOTOS.yarma, odeon: PHOTOS.odeon },
  duraklar: [
    { id: 'at', name: 'Tahta at', kicker: 'Modern kopya', at: [161, 93], reach: 7, mark: [168, 5, 88], source: VIKI, text: 'Bu at 1970’lerde yapıldı. Hikâyesi Homeros’tan sonraki anlatılardan bilinir; kazılarda ata ait bir iz bulunmadı. Merdivenden içine çıkabilirsin.' },
    { id: 'sur', name: 'Doğu suru ve kapı', kicker: 'İçe yatık duvar', at: [116.5, 28], reach: 7, mark: [104, 4.6, 14], source: DART, etkinlik: katman('VI', ['II', 'VI', 'IX']), text: 'Kireçtaşı duvar içe doğru yatıktır ve her 7–10 metrede bir küçük bir diş yapar. Kapıya düz girilmez: iki sur parçası üst üste biner, gelen dar bir koridordan geçer. Sur 4–5 metre kalındır; taş kısmın üstünde kerpiç bir duvar daha yükselirdi.' },
    { id: 'burc', name: 'Kuzeydoğu burcu', kicker: 'Surun içindeki kuyu', at: [88.75, -40], reach: 6, mark: [97, 7, -51], source: VIKI_EN, text: 'Kalenin ovaya bakan köşesinde büyük bir burç durur. İçine kayaya inen derin bir kuyu açılmıştı: kuşatmada bile su bulunurdu. Önündeki ova eskiden bir koydu; ırmakların taşıdığı alüvyon denizi kilometrelerce uzağa itti.' },
    { id: 'tapinak', name: 'Athena Tapınağı', kicker: 'Dağılmış mermerler', at: [65, -24], reach: 6, mark: [56, 8.2, -35], source: VIKI_EN, etkinlik: katman('VIII', ['III–V', 'VI', 'VIII']), text: 'Yunan kenti İlion’un tapınağı buradaydı. Bugün temel çukurları ile çevreye saçılmış mermer parçaları görülür. Herodot, Pers kralı Kserkses’in burada bin sığır kurban ettiğini yazar.' },
    { id: 'kapi1', name: 'İlk kentin suru', kicker: 'Beş bin yıllık duvar', at: [3.75, 8], reach: 6, mark: [-4, 3.4, -1], source: VIKI_EN, etkinlik: katman('I', ['I', 'VII', 'IX']), text: 'Küçük, kabaca kırılmış taşlardan bir duvar ve iki kulenin arasında dar bir geçit. Troya’nın ilk kenti bu surun arkasına sığıyordu. Sonraki her kent, öncekinin yıkıntısı üstüne kuruldu; höyük böyle yükseldi.' },
    { id: 'megaron', name: 'Megaronlar', kicker: 'Ocaklı uzun salonlar', at: [-13, -14], reach: 6, mark: [-26, 5.6, -36], source: MEGARON, etkinlik: katman('II', ['I', 'II', 'VIII']), text: 'Yan yana uzun salonlar, ortada büyük bir ocak: kalenin yönetim merkezi burasıydı. En büyüğü panodaki ölçüyle yaklaşık 30 × 14 metredir. Özgün duvarların üstü korunmak için toprakla örtüldü; üstlerinde bugün beyaz bir çatı var.' },
    { id: 'yarma', name: 'Schliemann yarması', kicker: 'Höyüğün kesiti', at: [-42.5, -13.5], y: 4.27, reach: 5, mark: [-46, 2, -30], source: YARMA, text: 'Heinrich Schliemann 1871–73’te höyüğü bir uçtan öbürüne yardı ve üstteki kentlerin bir bölümünü yok etti. Dipte ilk kentin evleri kaldı: taşları balık sırtı gibi, bir sıra sağa bir sıra sola yatırılmış. Yamaçtaki levhalar katmanları gösterir.' },
    { id: 'rampa', name: 'Taş rampa', kicker: 'Hazinenin bulunduğu yer', at: [-86, 31.5], reach: 6, mark: [-78, 2, 20], source: RAMPA, etkinlik: katman('II', ['II', 'VI', 'VII']), text: 'Kaleye çıkan yol iri taş levhalarla döşeliydi. Schliemann rampanın yanında altın dolu bir buluntuya rastladı ve “Priamos’un Hazinesi” dedi. Yanılmıştı: hazine, aradığı kentten yaklaşık 1200 yıl daha eskidir.' },
    { id: 'saray', name: 'VI M Evi', kicker: 'Surun içindeki saray', at: [-65, 59.5], reach: 6, mark: [-68, 5.4, 48], source: DART, etkinlik: katman('VI', ['I', 'VI', 'IX']), text: 'Troya’nın en güçlü çağında kalenin içinde böyle büyük evler halka halka dizilirdi. Bu ev yaklaşık 27 metre uzunluğundadır; L biçimindedir ve odalarından birinde büyük küpler bulunmuştur.' },
    { id: 'kutsal', name: 'Kutsal alan', kicker: 'Sunaklar', at: [-125.5, 63.75], reach: 6, mark: [-113, 0.6, 59.5], source: KUTSAL, text: 'MÖ 700’lerden sonra, surun hemen dışında tanrılara kurban sunulan bir alan. Burası yüzyıllarca kullanıldı; MÖ 85’te Romalı komutan Fimbria kenti yıktı, sunaklar sonra yeniden yapıldı.' },
    { id: 'odeon', name: 'Odeon', kicker: 'Küçük Roma tiyatrosu', at: [0, 123], reach: 9, mark: [-9, 3, 108], source: ODEON, etkinlik: katman('IX', ['VI', 'VIII', 'IX']), text: 'Müzik ve söz için yapılmış küçük bir tiyatro. Sahne binasında İmparator Hadrianus’un zırhlı bir heykeli dururdu. Ahşap sahne bugünün ekidir. Az doğudaki benzer yapı ise kentin meclis binasıdır.' },
    { id: 'guney', name: 'Güney Kapısı', kicker: 'Kalenin ana girişi', at: [35.25, 107.5], reach: 6, mark: [32, 3, 98], source: KAPI, text: 'Kalenin ana girişinin burası olduğu düşünülür. Kapının yanında bir kule, önünde dikili taşlar var. İçeri giren yol taş döşeliydi; ortasındaki oluk yağmur suyunu dışarı akıtırdı.' },
  ],
  giris: { kicker: 'Çanakkale · Hisarlık · MÖ 3000 – MS 500', title: 'Troya', intro: 'Aynı tepede dokuz kent, üst üste. Tahta attan başla, surun kapısından gir, yarmada kentlerin nasıl biriktiğini gör; sonra odeona in.', note: 'Yerleşim kazı planından bire bir ölçekle kuruldu; yükseklikler yaklaşıktır. Duvarların yıkık üst kenarları, dağınık taşlar, çatının ayrıntısı ve ağaçlar temsilîdir. Deniz gerçekte daha uzaktadır. Bu bir tarama değil, yeniden modellemedir.', cta: 'Yürümeye başla' },
  gorev: 'Dokuz kentin izini sür', son: { title: 'Dokuz kenti dolaştın', text: 'İlk surdan Roma tiyatrosuna, yaklaşık 3500 yıl bir tepede. Troya 1998’den beri UNESCO Dünya Mirası listesindedir.', kal: 'Gezmeye devam et' },
  hava: { sis: '#dfe6e6', yakin: 260, uzak: 2300, pozlama: 0.95 },
  ufuk: { sirt: [[2250, 150, '#b7c0bf'], [1700, 80, '#a3ab93']], taban: -30, deniz: [[2.3, 4.2]] },
  insan: [6, 6], ses: { freq: 460, gain: 0.05 },
};
export default yer;
