/** Afrodisias: metin ve görünüm. Model: scripts/blender/yerler/afrodisias.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Wikipedia: Aphrodisias', url: 'https://en.wikipedia.org/wiki/Aphrodisias' };
const K2 = { title: 'New York Üniversitesi: Sebasteion', url: 'https://www.nyu.edu/projects/aphrodisias/seb.htm' };
const K3 = { title: 'Ancient Routes: Aphrodisias', url: 'https://ancientroutesturkiye.com/en/aphrodisias-ancient-city' };
const K4 = { title: 'Eskapas: Aphrodisias', url: 'https://eskapas.com/aphrodisias-travel-guide' };

const yer: Yer = {
  id: 'afrodisias', ad: 'Afrodisias', accent: '#8a6a58', arka: '#ece8de',
  bas: { yaw: 1.45, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'tetrapylon', name: 'Tetrapylon', kicker: '4 × 4 sütunlu kapı', at: [75, -62.5], reach: 7, mark: [69, 5, -60], source: K4, text: 'Dört sıra hâlinde on altı sütunlu bir anıt kapıdır; MS 200 yıllarında yapıldı. Afrodit’in kutsal alanına buradan girilirdi. Doğu yüzündeki sütunların yivleri burgu gibi döner.' },
    { id: 'tapinak', name: 'Afrodit Tapınağı', kicker: 'Tapınaktan kiliseye', at: [-6, -56], reach: 7, mark: [-14, 5, -56], source: K1, text: 'Kent adını tanrıça Afrodit’ten alır. Tapınak MÖ 1. yüzyılda yapıldı. MS 500 dolayında sütunların yeri değiştirilip duvarlar eklendi ve yapı kiliseye çevrildi. Ayaktaki sütunların dizilişi burada temsilîdir.' },
    { id: 'stadyum', name: 'Stadyum', kicker: '262 metre', at: [-22, -144.2], reach: 8, mark: [-22, 1, -150], source: K4, text: 'Eski dünyanın en iyi korunmuş stadyumlarından biridir. 262 metre uzun, 59 metre geniştir; 30.000 kişi alırdı. İki ucu da yuvarlaktır. Koşular, güreşler ve şenlikler burada yapılırdı.' },
    { id: 'meclis', name: 'Meclis binası', kicker: 'Bouleuterion', at: [-4, 11], reach: 7, mark: [-4, 2, 4], source: K1, text: 'Kent meclisi bu küçük tiyatroda toplanırdı. Konser ve konuşmalar da burada yapılırdı. Bugün alttaki on iki mermer sıra sağlamdır; üst sıralar kemerlerle birlikte çökmüştür.' },
    { id: 'islik', name: 'Heykel işliği', kicker: 'Mermer ustaları', at: [27.5, 11.5], reach: 6, mark: [28, 1.8, 6], source: K1, text: 'Kentin yanında iyi mermer ocakları vardı. Afrodisiaslı ustaların heykelleri Roma’ya kadar gitti. Bir işlikte yarım kalmış heykeller bulundu; yontmanın her aşaması bu parçalardan öğrenildi. (Buradaki heykeller temsilîdir.)' },
    { id: 'havuz', name: 'Güney Agora', kicker: 'Palmiyeler arasında havuz', at: [10, 87.6], reach: 7, mark: [10, 1.2, 92], source: K3, text: 'Meydanın ortasını uzun bir havuz kaplardı. İki yanında sütunlu yollar vardı. Palmiye izleri de bulunduğu için burası bir kent parkı gibi düşünülür.' },
    { id: 'maske', name: 'Maskeli friz', kicker: 'Taş yüzler', at: [21.7, 85.8], reach: 5, mark: [21.7, 1.9, 82.8], source: K3, text: 'Meydanı çeviren galerinin üstünde yüzler ve çelenkler dizilirdi: tanrılar, kahramanlar, tiyatro maskeleri. Bu uzun friz parça parça toplandı. (Buradaki yüzler temsilîdir.)' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: '7–8 bin kişilik', at: [71, 196], y: -0.6, reach: 8, mark: [62, 4, 196], source: K4, text: 'Tiyatro bir höyüğün yamacına yaslanır. Alttaki yirmi yedi mermer sıra ayaktadır. Sahneyi, imparator Augustus’un azat ettiği Zoilos yaptırdı; adı sahnenin taşında yazar.' },
    { id: 'propylon', name: 'Sebasteion kapısı', kicker: 'İki katlı giriş', at: [64, 63], reach: 6, mark: [57, 5, 63], source: K2, text: 'Bu kapı, ilk Roma imparatorlarına adanmış kutsal caddeyi açar. Cadde 90 metre uzun, 14 metre geniştir. Karşı uçta yüksek basamaklı bir tapınak vardır.' },
    { id: 'sebasteion', name: 'Kabartmalı cadde', kicker: 'Üç kat, 190 kabartma', at: [110, 65], reach: 7, mark: [110, 6, 58], source: K2, text: 'İki yanda üç katlı galeriler yükselirdi: altta Dor, ortada İyon, üstte Korint sütunları. Aralarına yaklaşık 190 kabartma yerleştirildi. İmparatorlar, mitler ve halklar anlatılırdı. (Buradaki sahneler temsilîdir.)' },
  ],
  giris: { kicker: 'Aydın · Karacasu', title: 'Afrodisias', intro: 'Mermerin kentinde yürü: kapıdan stadyuma, havuzlu meydandan üç katlı kabartmalı caddeye.', note: 'Yapıların ölçüleri kaynaklara göredir. Yapıların arası kısaltıldı; kabartmaların konusu, ayaktaki sütunların dizilişi ve çevre temsilîdir.', cta: 'Kente gir' },
  gorev: 'Afrodisias’ın on durağını gör', son: { title: 'Mermerin kenti', text: 'Tanrıçanın kapısından geçtin, ustaların işliğini gördün.', kal: 'Kentte kal' },
  hava: { sis: '#e2e8ea', yakin: 380, uzak: 3200, pozlama: 1 },
  ufuk: { sirt: [[3500, 520, '#8fa3aa']] },
  insan: [7, 7], ses: { freq: 320, gain: 0.05 },
};
export default yer;
