/* Bilgi kartlarındaki gerçek fotoğraflar (Wikimedia Commons). Dosyalar public/foto/zeugma/ altında küçültülmüş kopyalardır.
   Yazar ve lisans kartta gösterilir; ayrıntı için dosya sayfasına bağlantı verilir. */
import type { Photo } from '../shared/photo';

const D = 'Dosseman', I = 'Ibra~28', S4 = 'CC BY-SA 4.0';
/** public/zeugma/ altındaki mozaik dokularının künyesi: [Commons dosya adı, yazar, lisans]. Hepsi kırpıldı, perspektifi düzeltildi, rengi dengelendi. */
export const KUNYE: Record<string, [string, string, string]> = {
  poseidon: ['Gaziantep Achaeological Museum Poseidon mosaic in 2005 4020b.jpg', D, S4],
  akhilleus: ['Akhilleus mozaiği.jpg', 'Acar54', S4],
  kahvalti: ['Kahvaltıda Kadınlar Mozaiği.jpg', I, S4],
  satyros: ['Satyros ve Antiope Mozaiği.jpg', I, S4],
  avlu: ['Geometrik Havuz Mozaiği.jpg', I, S4],
  musalar: ['Gaziantep Zeugma Museum Muses mosaic in 2019 4062.jpg', D, S4],
  firat: ['Gaziantep Zeugma museum River God and nymphs mosaic in 2019 4091.jpg', D, S4],
  dionysos: ['Gaziantep Zeugma museum Dionysos triumph sept 2019 4059b.jpg', D, S4],
  europa: ['The Kidnapping of Europa Mosaic.jpg', 'Bernard Gagnon', 'CC BY-SA 3.0'],
  okeanos: ['Gaziantep Zeugma museum Oceanus and Thetys mosaic All in 2019 3992.jpg', D, S4],
  aedikula: ['Gaziantep Zeugma museum Dionysus and Ariadne mosaic in 2019 4008b.jpg', D, S4],
  eros: ['Gaziantep Zeugma Museum Eros and Psyche mosaic 8258.jpg', D, S4],
  cingene: ['Çingene Kız Mozaiği.jpg', I, S4],
  yildiz: ['Gaziantep Zeugma museum Geometric Mosaic 2 -3rd century Oceanos Villa in 2019 4121.jpg', D, S4],
  beyaz: ['Gaziantep Zeugma Museum Interior Lower floor mosaic on floor E in 2014 2502b.jpg', D, S4],
  apsis: ['Gaziantep Zeugma Museum Interior Lower floor mosaic on wall A in 2011 2008b.jpg', D, S4],
  metiochos: ['Mosaic of Metiochus and Parthen - 2-3 Century - Zeugma Mosaic Museum - Gaziantep - Turkey (5771953059).jpg', 'Adam Jones', 'CC BY-SA 2.0'],
  theonoe: ['Gaziantep Achaeological Museum Theonoe mosaic in 2007 0323.jpg', D, S4],
  fresk1: ['Gaziantep Zeugma museum fresco in Room with frescos in 2019 4003b.jpg', D, S4],
  fresk2: ['Gaziantep Achaeological Museum fresco in Room with frescos in 2024 7825.jpg', D, S4],
  parca: ['Okeanos Villası Geometrik Mozaik.jpg', I, S4],
};
const sayfa = (ad: string) => `https://commons.wikimedia.org/wiki/File:${encodeURI(ad.replace(/ /g, '_'))}`;
/** Kart görseli olarak mozaik dokusunun kendisi kullanılır (aynı dosya, ikinci kopya yok) */
const mozaik = (id: string, alt: string): Photo => ({ file: `../zeugma/${id}.webp`, alt: `${alt} — gerçek fotoğraf (kırpıldı, düzeltildi)`, author: KUNYE[id][1], license: KUNYE[id][2], page: sayfa(KUNYE[id][0]) });
const foto = (file: string, alt: string, ad: string): Photo => ({ file: `zeugma/${file}`, alt: `${alt} — gerçek fotoğraf`, author: D, license: S4, page: sayfa(ad) });
export const PHOTOS: Record<string, Photo | undefined> = {
  bina: foto('bina.jpg', 'Müze binası', 'Gaziantep Zeugma museum Exterior in 2019 4154.jpg'),
  kent: mozaik('firat', 'Fırat mozaiği'), poseidon: mozaik('poseidon', 'Poseidon mozaiği'), akhilleus: mozaik('akhilleus', 'Akhilleus mozaiği'), musalar: mozaik('musalar', 'Musalar mozaiği'), hamam: mozaik('beyaz', 'Hamam mozaiği'),
  mars: foto('mars.jpg', 'Mars heykeli', 'Gaziantep Zeugma museum Mars statue in 2019 4034.jpg'),
  europa: mozaik('europa', 'Europa mozaiği'), cingene: mozaik('cingene', '"Çingene Kızı" mozaiği'), iade: foto('cingene.jpg', '"Çingene Kızı" mozaiği', 'Gaziantep Zeugma Museum Gypsy mosaic 7066.jpg'), onarim: mozaik('eros', 'Eros ve Psykhe mozaiği'),
};
