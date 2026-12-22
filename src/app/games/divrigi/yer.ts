/** Divriği Ulu Camii ve Darüşşifası: metin ve görünüm. Model: scripts/blender/yerler/divrigi.py */
import type { Yer } from '../shared/yer/tur';
import { FOTO } from './foto';

const UNESCO = { title: 'UNESCO Dünya Mirası: Great Mosque and Hospital of Divriği', url: 'https://whc.unesco.org/en/list/358' };
const GIN = { title: 'Dr. Ersin Gin: Divriği Ulu Cami’nin içi', url: 'https://ersingin.com.tr/index.php/yurtici-gezilerim/yurtici-gezilerim-4/sivas/234-divrigi-ulu-cami-nin-ici-interiors-of-the-great-mosque-divrigi-sivas-tuerkiye-tr-58-a-8' };
const VIKI = { title: 'Vikipedi: Divriği Ulu Camii ve Darüşşifası', url: 'https://tr.wikipedia.org/wiki/Divri%C4%9Fi_Ulu_Camii_ve_Dar%C3%BC%C5%9F%C5%9Fifas%C4%B1' };

const yer: Yer = {
  id: 'divrigi', ad: 'Divriği Ulu Camii ve Darüşşifası', accent: '#8a5a2b', arka: '#e9e2d3',
  bas: { yaw: 0, pitch: 0.1 }, foto: FOTO,
  duraklar: [
    { id: 'kuzey', name: 'Kuzey taç kapı', kicker: 'Cennet Kapısı', at: [-0.3, 5.5], reach: 4.5, mark: [-0.3, 5.2, 0.6], source: UNESCO, text: 'Yapının en ünlü kapısı. Taş, duvardan taşan dev yapraklar, diskler ve yıldızlar hâlinde oyulmuş. Aynı biçim iki yanda bile tam tekrar etmez. Gördüğün yüzey gerçek kapının fotoğraflardan çıkarılmış taramasıdır.' },
    { id: 'orman', name: 'On altı sütun', kicker: 'Caminin içi', at: [0, -5], reach: 3.6, mark: [0, 7, -8.6], source: GIN, text: 'İçerisi dört sıra hâlinde on altı sütuna dayanır. Kemerlerin böldüğü yirmi beş gözün yirmi üçü taş tonozla örtülüdür. Başını kaldır: tonozların kaburga düzeni gözden göze değişir. Kalın sütunlar sonradan güçlendirilmiştir.' },
    { id: 'fener', name: 'Aydınlık gözü', kicker: 'Fenerlik', at: [2.9, -19.4], reach: 3.4, mark: [0, 10, -19.4], source: GIN, text: 'Ortadaki göz tonozla kapatılmamış, üstüne ışık alan bir fener yerleştirilmiştir. Penceresi az olan caminin gün ışığı buradan iner. Altında taş bir çanak bulunur.' },
    { id: 'mihrap', name: 'Mihrap ve kubbesi', kicker: 'Taştan yapraklar', at: [0, -34.4], reach: 3.8, mark: [0, 4.6, -38], source: GIN, text: 'Mihrabın çevresinde iri taş palmetler vardır. Önündeki dilimli kubbe içten yaklaşık 18 metre, üstündeki külahın tepesi 25 metre yüksekliktedir. Sağdaki kemerin kilit taşında ustanın imzası okunur: Ahlatlı Muğis oğlu Hürremşah.' },
    { id: 'minber', name: 'Ahşap minber', kicker: 'Geçme yıldızlar', at: [8.2, -33.6], reach: 2.8, mark: [6.4, 2.6, -36.4], source: VIKI, text: 'Minber, küçük ahşap parçaların birbirine geçirilmesiyle yapılmıştır. Üstündeki yazılara göre 1240’lı yıllarda, Tiflisli İbrahim oğlu Ahmed adlı usta tarafından tamamlanmıştır. Buradaki desen sadeleştirilmiştir.' },
    { id: 'mahfil', name: 'Şah mahfili', kicker: 'Hükümdarın yeri', at: [-8.4, -31], reach: 3.2, mark: [-11.5, 3.6, -33], source: GIN, text: 'Güneydoğu köşesi, camiyi yaptıran Mengücek beyi Ahmed Şah’a ayrılmıştı. Doğudaki küçük kapı doğrudan buraya açılırdı. Özgün ahşap işlemeleri 1928’de çalındı; gördüğün mahfil temsilî bir canlandırmadır.' },
    { id: 'bati', name: 'Batı kapısı', kicker: 'Dokuma gibi taş', at: [23.4, -19.4], reach: 5, mark: [17, 5, -19.4], source: VIKI, text: 'Bu kapının yüzeyi, ince ince örülmüş bir kumaşı andırır; bu yüzden Tekstil Kapısı da denir. Günün belli saatlerinde kapının girintileri duvara ayakta duran bir insan gölgesi düşürür. Buradaki oyma sadeleştirilmiştir.' },
    { id: 'sifa', name: 'Darüşşifa kapısı', kicker: 'Hastanenin girişi', at: [24, -52], reach: 5.5, mark: [17.5, 7, -52], source: UNESCO, text: 'Caminin güneyine bitişik hastaneyi, Erzincan Mengücek beyi Fahreddin Behramşah’ın kızı Melike Turan Melek yaptırdı. Üst üste geriye çekilen kemerler ve yıldızlı diskler, içeri girmeden önce yapının ne kadar iddialı olduğunu söyler.' },
    { id: 'havuz', name: 'Havuzlu orta mekân', kicker: 'Su sesi', at: [4.3, -53], reach: 3, mark: [1.3, 1, -52], source: VIKI, text: 'Hastanenin ortası kapalı bir avludur. Sekizgen havuzdan taşan su, taştaki kıvrımlı oluktan akardı. Su sesinin hastaları yatıştırmak için kullanıldığı anlatılır; bu yaygın bir yorumdur, yazılı bir kaydı bilinmiyor.' },
    { id: 'eyvan', name: 'Baş eyvan', kicker: 'Yıldız tonoz', at: [-9, -52], reach: 3.4, mark: [-11, 7.4, -52], source: UNESCO, text: 'Girişin tam karşısındaki büyük eyvan, yapının en gösterişli tonozunu taşır. Her odanın örtüsü ayrı bir taş düzeniyle çözülmüştür; ustalar burada bilinen kalıpları tekrarlamak yerine yenilerini denemiştir.' },
    { id: 'turbe', name: 'Türbe odası', kicker: 'Cami ile hastanenin buluştuğu yer', at: [-6, -44.2], reach: 3.4, mark: [-10, 1.6, -43.2], source: VIKI, text: 'Kuzeydoğudaki oda türbedir; camiyi ve hastaneyi yaptıranların burada yattığı kabul edilir. Sandukaların sayısı ve çini kaplaması bu canlandırmada temsilîdir.' },
  ],
  giris: { kicker: 'Sivas · Divriği · 1228', title: 'Divriği Ulu Camii ve Darüşşifası', intro: 'Bir cami ile bir hastane aynı çatının altında. Mengücek beyi Ahmed Şah ve Melike Turan Melek 1228’de yaptırdı; UNESCO 1985’te listeye aldı. Kuzey kapısından gir, sütunların arasında yürü, sonra dışarıdan dolaşıp hastaneye geç.', note: 'Kuzey kapı gerçek taramadır: “Mosque Gates of Paradise”, rmark, CC BY 4.0 (Sketchfab). Geri kalan yapı ölçülere ve fotoğraflara göre modellendi; batı kapılarının oymaları, eşyalar ve oda düzeni sadeleştirilmiş bir canlandırmadır.', cta: 'Yürümeye başla' },
  gorev: 'Taştaki ayrıntıları bul', son: { title: 'Bütün ayrıntıları buldun', text: 'Dört kapı, yirmi beş göz, bir havuz ve taşa kazınmış bir usta adı. Hiçbiri ötekinin aynısı değil.', kal: 'Gezmeye devam et' },
  hava: { sis: '#dfe3df', yakin: 140, uzak: 1500, pozlama: 1.12 },
  ufuk: { sirt: [[1900, 330, '#b7bcb6'], [1350, 210, '#a9aa98']], taban: -40 },
  insan: [7, 5], ses: { freq: 520, gain: 0.045 },
};
export default yer;
