/** Aspendos: metin ve görünüm. Model: scripts/blender/yerler/aspendos.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Antik Tarih: Aspendos Tiyatrosu', url: 'http://www.antiktarih.com/2018/05/16/aspendos-tiyatrosu/' };
const K2 = { title: 'Koç Üniversitesi: Aspendos', url: 'https://libguides.ku.edu.tr/pamphylia/aspendos' };
const K3 = { title: 'Kültür Varlıkları ve Müzeler Genel Müdürlüğü: Aspendos', url: 'http://www.kulturvarliklari.gov.tr/yazdir?6A5FF197CC85C30457530C2DBC8DFBA8' };
const K4 = { title: 'Kumbara Dergisi: Aspendos', url: 'https://kumbaradergisi.com/icerikler/aspendos/' };

const yer: Yer = {
  id: 'aspendos', ad: 'Aspendos Tiyatrosu', accent: '#b5743a', arka: '#eee6d6',
  bas: { yaw: 0, pitch: 0.12 }, foto: {},
  duraklar: [
    { id: 'cephe', name: 'Dış cephe', kicker: '22 metre yüksek', at: [0, 40], reach: 8, mark: [0, 8, 22], source: K1, text: 'Dışarıdan bakınca tiyatro değil, büyük bir saray görürsün. Bu duvar sahne binasının arka yüzüdür: yaklaşık 100 metre geniş, 22 metre yüksektir. Üst sıradaki taş çıkıntılar gölgelik direklerini tutardı.' },
    { id: 'dehliz', name: 'Yan geçit', kicker: 'Seyircinin girişi', at: [38, 13], reach: 6, mark: [33, 3, 8], source: K2, text: 'Seyirciler tiyatroya iki yandaki üstü kapalı geçitlerden girerdi. Geçit sahne binası ile oturma yerlerini birleştirir. Bu yüzden Aspendos dört yanı kapalı, tek parça bir yapıdır.' },
    { id: 'orkestra', name: 'Orkestra', kicker: 'Yarım daire alan', at: [0, 3], reach: 6, mark: [0, 8, -26], source: K1, text: 'Sahne ile oturma yerleri arasındaki bu yarım daireye orkestra denir. Burada alçak sesle konuşan birini en üst sıradakiler de duyar. Tiyatro bugün de konser ve opera için kullanılır.' },
    { id: 'sahne', name: 'Sahne duvarı', kicker: 'Beş kapı, iki kat', at: [0, 10.4], y: 1.5, reach: 6, mark: [0, 9, 13], source: K1, text: 'Oyuncular bu beş kapıdan sahneye çıkardı. Duvarın önünde iki kat sütun vardı: altta İon, üstte Korint başlıklı. Sütunlar kayboldu, yerleri duvarda kaldı. Ortadaki üçgen alınlıkta şarap ve tiyatro tanrısı Dionysos durur.' },
    { id: 'oturma', name: 'Oturma yerleri', kicker: 'İki kuşak', at: [0, -29.5], y: 9.4, reach: 6, mark: [0, 7, 12], source: K1, text: 'Sıraları ortadan bir yürüyüş yolu ikiye ayırır. Altta 10, üstte 21 merdiven vardır; seyirci yerine buradan çıkardı. Kaç kişi aldığı kaynaklarda farklı yazılır: 7.000 diyen de var, 15.000 diyen de. (Sıra sayısı modelde yaklaşıktır.)' },
    { id: 'galeri', name: 'Kemerli galeri', kicker: 'En üst sıra', at: [-33.3, -31.9], y: 18.6, reach: 7, mark: [0, 14, 12], source: K2, text: 'En üstte bütün oturma yerini dolanan kemerli bir galeri var. Güneşten ve yağmurdan kaçanlar burada dururdu. Selçuklular 13. yüzyılda tiyatroyu onardı ve kullandı; bu bakım yapının ayakta kalmasına yardım etti.' },
    { id: 'cesme', name: 'Kentin tepesi', kicker: 'Çeşme binası', at: [2, -146], y: 27.4, reach: 8, mark: [2, 32, -154], source: K3, text: 'Tiyatronun yaslandığı tepede kentin pazar yeri, meclisi ve çeşmesi vardı. Geriye bu yüksek duvar kaldı; nişlerinde heykeller dururdu. (Tepedeki yapıların yeri ve ölçüsü sadeleştirildi.)' },
    { id: 'kemer', name: 'Su kemerleri', kicker: 'Basınçla yükselen su', at: [24, -160], y: 27.4, reach: 8, mark: [40, 30, -230], source: K4, text: 'Ovadaki kemerler kente dağdan su getirirdi. Su önce kulelere yükselir, sonra borularla aşağı inip yeniden çıkardı. Efsaneye göre kral, kızını kente en yararlı eseri yapana verecekti; su yolunu yapan ile tiyatroyu yapan Zenon yarıştı.' },
  ],
  giris: { kicker: 'Antalya · Serik', title: 'Aspendos Tiyatrosu', intro: 'Geçitten gir, orkestrada dur, en üstteki galeriye çık, tepeden su kemerlerine bak.', note: 'Tiyatro yayımlanmış ölçülere yakındır. Sıra sayısı yaklaşıktır; tepedeki yapılar ve su kemerinin uzaklığı temsilîdir.', cta: 'Tiyatroya gir' },
  gorev: 'Tiyatronun sekiz durağını gör', son: { title: 'Perde hâlâ açılıyor', text: 'Mimar Zenon’un yaklaşık 1.850 yıl önce yaptığı tiyatroda hâlâ konser veriliyor.', kal: 'Tiyatroda kal' },
  hava: { sis: '#e6e6dd', yakin: 240, uzak: 2400, pozlama: 1.05 },
  ufuk: { sirt: [[2500, 260, '#9aa8a6']], taban: -6 },
  insan: [5, 6], ses: { freq: 300, gain: 0.08 },
};
export default yer;
