/** Odunpazarı: metin ve görünüm. Model: scripts/blender/yerler/odunpazari.py */
import { PHOTOS } from './photos';
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Küre Ansiklopedisi: Odunpazarı Evleri', url: 'https://kureansiklopedi.com/tr/detay/odunpazari-evleri-88d0a' };
const K2 = { title: 'Odunpazarı Belediyesi: Tarihi Odunpazarı Evleri', url: 'https://odunpazari.bel.tr/en-US/detay/historical-odunpazari-houses' };
const K3 = { title: 'Archnet: Odunpazarı Houses Restoration', url: 'https://archnet.org/sites/5151' };
const K4 = { title: 'Vikipedi: Lületaşı', url: 'https://tr.wikipedia.org/wiki/L%C3%BCleta%C5%9F%C4%B1' };
const K5 = { title: 'Eskisehir.net: Kurşunlu Camii ve Külliyesi', url: 'https://www.eskisehir.net/odunpazarinin-simgesi-kursunlu-camii-ve-kulliyesi-ziyaretcileri-tarihi-bir-yolculuga-cikariyor' };

const yer: Yer = {
  id: 'odunpazari', ad: 'Odunpazarı', accent: '#b8742a', arka: '#f1e6cf',
  bas: { yaw: 0.02, pitch: 0.08 }, foto: PHOTOS,
  duraklar: [
    { id: 'sokak', name: 'Dar sokak', kicker: 'Sokak', at: [-4.6, 17], y: -0.84, reach: 5, mark: [-6.6, 1.4, 14], source: K1, text: "Evliya Çelebi'nin övdüğü sokakların birçoğu, Odunpazarı'nda hâlâ özgün adlarını koruyor. Sokaklar dar ve kıvrımlıdır; evler birbirine yakın dizilmiştir." },
    { id: 'cumba', name: 'Cumba', kicker: 'Mimari', at: [-3.2, 9], y: -0.15, reach: 5, mark: [-3.9, 5.2, 0], source: K1, text: 'Konakların en belirgin özelliği, sokağa doğru taşan üst kat çıkmalarıdır (cumba). Kaynaklar, 19. yüzyıl Osmanlı sivil mimarisinin bu öğesini tanıtır; büyüklüğünün sahibinin toplumsal durumuyla ilişkilendirildiği aktarılır.' },
    { id: 'hatil', name: 'Ahşap ve kerpiç', kicker: 'Yapım', at: [-5.4, -10], y: 1.53, reach: 5, mark: [-3.6, 4.2, -7], source: K2, text: 'Evlerin ahşap çerçeveli ve kerpiç dolgulu yapım sistemi, yan yana dizilmiş konakların sağlamlığını korumaya yardımcı olmuştur. Yapım tekniği ayrıntıları kaynaklarda farklı anlatılır; oyundaki düzen temsilîdir.' },
    { id: 'restorasyon', name: 'Büyük konak', kicker: 'Koruma', at: [-6, -24], y: 2.75, reach: 5, mark: [-11.2, 6.2, -25.2], source: K3, text: "Konakların önemli bir bölümü restore edildi; bazıları bugün ev müzesi, kafe ya da atölye olarak kullanılıyor. Kaynaklar 2002'de tamamlanan bir restorasyon çalışmasını da anar." },
    { id: 'dukkan', name: 'El sanatları dükkânları', kicker: 'Beyaz taş', at: [12, -33.2], reach: 5, mark: [12.8, 5.2, -35.6], source: K4, text: 'Lületaşı hafif, gözenekli ve kolay oyulan beyaz bir taştır; yatakları Eskişehir çevresindedir. Eskiden ham olarak yurt dışına satılırdı, bugün yerel ustalar işliyor. Tezgâhlardaki ürünler temsilîdir.' },
    { id: 'cami', name: 'Kurşunlu Camii', kicker: '1517–1525', at: [-2, -60.5], y: 4.6, reach: 5, mark: [-2, 8.4, -66.4], source: K5, text: 'Adını kubbesini örten kurşundan alır. Vezir Çoban Mustafa Paşa yaptırdı. Kare planlı ve tek kubbelidir; önünde beş gözlü bir giriş bölümü var. Çevresindeki aşevi, okul ve konuk odalarıyla birlikte bir külliyedir.' },
    { id: 'luletasi', name: 'Lületaşı Müzesi', kicker: 'Eski medrese odası', at: [34.6, -64], y: 4.6, reach: 4, mark: [36.4, 6, -66.6], source: K5, text: 'Avlunun çevresindeki odalarda bir zamanlar öğrenciler kalırdı. Bugün burası lületaşından oyulmuş eserlerin müzesi; bazı odalar atölye olarak kullanılıyor.' },
    { id: 'imaret', name: 'Aşevi ve bacası', kicker: 'Yemek dağıtılan yer', at: [-17, -62], y: 4.6, reach: 5, mark: [-19.6, 7.4, -62], source: K5, text: 'Burada yemek pişirilip dağıtılırdı. İri bacası uzaktan seçilir. Anlatılana göre yapı, 19. yüzyılın sonundan 1960’lara kadar saat kulesi olarak da kullanıldı.' },
  ],
  giris: { kicker: 'Eskişehir · Osmanlı mahallesi', title: 'Odunpazarı', intro: 'Renkli evlerin arasından yokuşu çık. Taş avluya ulaşınca caminin ve lületaşı atölyesinin kapısını bul.', note: 'Sokağın eğimi ve genişliği gerçek sokağın taramasından ölçüldü (headfinger, CC BY 4.0). Evler ve külliye Blender’da kuruldu; evler temsilîdir, külliye sokağa yaklaştırıldı.', cta: 'Sokağa çık' },
  gorev: 'Mahalleyi keşfet', son: { title: 'Odunpazarı’nı gezdin', text: 'Bir uçta renkli cumbalar, öbür uçta kurşun kubbeler: mahalle ikisinin arasında büyüdü.', kal: 'Sokaklarda gezmeye devam et' },
  hava: { sis: '#dfe5e6', yakin: 160, uzak: 1600, pozlama: 1 },
  ufuk: { sirt: [[2100, 240, '#98a29c'], [1500, 150, '#8b9682']], taban: -6 },
  insan: [6, 12], ses: { freq: 480, gain: 0.05 },
};
export default yer;
