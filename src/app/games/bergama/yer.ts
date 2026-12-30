/** Bergama Akropolü: metin ve görünüm. Model: scripts/blender/yerler/bergama.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Wikipedia: Pergamon', url: 'https://en.wikipedia.org/wiki/Pergamon' };
const K2 = { title: 'Madain Project: Acropolis of Pergamon', url: 'https://madainproject.com/acropolis_of_pergamon' };
const K3 = { title: 'My Favourite Planet: Pergamon tiyatrosu', url: 'https://my-favourite-planet.de/english/middle-east/turkey/pergamon/pergamon-photos-01-005.html' };
const K4 = { title: 'Everwunder: Pergamon', url: 'https://everwunder.com/pergamon' };

const yer: Yer = {
  id: 'bergama', ad: 'Bergama Akropolü', accent: '#a2643a', arka: '#ece6da',
  bas: { yaw: 0.12, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'kapi', name: 'Kale kapısı', kicker: 'Tepedeki krallık', at: [113, 76], reach: 7, mark: [113, 40, 62], source: K1, text: 'Akropol, 335 metre yüksek andezit bir tepenin üstündedir. Üç yanı uçurumdur; yol yalnız güneyden çıkar. Bergama kralları sarayını, tapınaklarını ve silah depolarını bu surların içine kurdu.' },
    { id: 'sunak', name: 'Büyük Sunak', kicker: 'Yaklaşık 36 × 33 metre', at: [72, 111], reach: 7, mark: [70, 15, 104], source: K1, text: 'Dünyaca ünlü sunağın yerinde bugün basamaklı temeli var. Dışını, tanrıların devlerle savaşını anlatan kabartmalar sarardı. Asıl kabartmalar Berlin’dedir; buradaki küçük duvar parçası temsilîdir.' },
    { id: 'athena', name: 'Athena Tapınağı', kicker: 'En eski tapınak', at: [86, 26], y: 36.32, reach: 7, mark: [78, 38.4, 21], source: K2, text: 'Akropolün bilinen en eski tapınağıdır, MÖ 4. yüzyıldan kalmadır. Önde ve arkada altı, yanlarda on Dor sütunu vardı. Bugün temeli ve birkaç sütun parçası görülür.' },
    { id: 'kutuphane', name: 'Kütüphane', kicker: '200.000 rulo', at: [96.3, -27.6], y: 36.32, reach: 7, mark: [96.3, 39, -37.6], source: K4, text: 'Plutarkhos burada 200.000 rulo olduğunu yazar. Duvarlardaki delikler rafları tutardı. Parşömen sözü de Bergama’nın adından gelir. Ortada bilgelik tanrıçası Athena’nın büyük bir heykeli dururdu. (Heykel temsilîdir.)' },
    { id: 'traian', name: 'Traianus Tapınağı', kicker: 'Tepenin en yüksek yeri', at: [79, -49.5], y: 42.82, reach: 8, mark: [79, 47, -57], source: K4, text: 'Roma imparatoru Traianus için yapıldı. Yer yetmeyince tepeye 68 × 58 metrelik bir teras eklendi; terası kemerli odalar ve 23 metrelik duvar taşır. Korint sütunlarının bir bölümü yeniden dikildi.' },
    { id: 'gulle', name: 'Cephanelik', kicker: 'Taş gülleler', at: [127, -99.5], y: 38.3, reach: 6, mark: [127.4, 39.6, -102.6], source: K4, text: 'Kalenin kuzey ucunda uzun ve dar depolar vardı. Askerler burada silah, tahıl ve mancınık güllesi saklardı. Gülleler andezitten yontulurdu. (Yığınların yeri ve sayısı temsilîdir.)' },
    { id: 'tiyatro', name: 'Dik tiyatro', kicker: '78 sıra, 10.000 kişi', at: [61.1, 0], y: 36.32, reach: 7, mark: [50, 32, 0], source: K1, text: 'Eski çağın en dik tiyatrolarından biridir: 36 metre yüksek, 78 sıralı. Buradan ova ayağının altındadır. Merdivenlerden inerken yavaş yürü; aşağıdaki teras sahnenin yeriydi.' },
    { id: 'sahne', name: 'Sökülen sahne', kicker: 'Taşlardaki kare delikler', at: [-8, 2], reach: 7, mark: [-13, 0.7, 0], source: K3, text: 'Sahne ahşaptı ve yalnız oyun günlerinde kurulurdu. Direkler yerdeki kare deliklere girerdi. Oyun bitince sahne sökülür, tapınağa giden yol yeniden açılırdı. Teras 246 metre uzundur.' },
    { id: 'dionysos', name: 'Dionysos Tapınağı', kicker: '25 basamak', at: [-8.7, -103.6], reach: 7, mark: [-8.7, 6, -116], source: K1, text: 'Tiyatronun ve şarabın tanrısı Dionysos’un tapınağı, uzun terasın ucunda dururdu. Mermer yapı 4,5 metrelik bir kaidenin üstündedir; ona 25 basamakla çıkılırdı.' },
  ],
  giris: { kicker: 'İzmir · Bergama', title: 'Bergama Akropolü', intro: 'Kapıdan gir, tepeye çık, 78 sıralı tiyatrodan inip terasın ucundaki tapınağa yürü.', note: 'Yapıların ölçüleri ve birbirine göre yönü kaynaklara göredir. Aralarındaki uzaklıklar, yükseklik farkları, yıkıntıların ayrıntısı ve ovadaki kent temsilîdir.', cta: 'Tepeye çık' },
  gorev: 'Akropolün dokuz durağını gör', son: { title: 'Kralların tepesi', text: 'Sarayı, kitapları ve sahnesiyle bütün bir başkenti gezdin.', kal: 'Tepede kal' },
  hava: { sis: '#e4e6e0', yakin: 420, uzak: 3600, pozlama: 1.05 },
  ufuk: { sirt: [[3700, 420, '#93a5a8']], taban: -260 },
  insan: [6, 6], ses: { freq: 300, gain: 0.09 },
};
export default yer;
