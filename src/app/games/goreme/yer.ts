/** Göreme Açık Hava Müzesi: metin ve görünüm. Model: scripts/blender/yerler/goreme.py */
import type { Yer } from '../shared/yer/tur';

const KURE = { title: 'KÜRE Ansiklopedi: Göreme Açık Hava Müzesi', url: 'https://kureansiklopedi.com/tr/detay/goreme-acik-hava-muzesi-d7e97' };
const MAKALE = { title: 'Özaydın Sipahi ve Kulak Torun (2023): Göreme’deki Bizans kiliseleri', url: 'https://dergipark.org.tr/tr/download/article-file/3348579' };
const TARAMA = { title: 'Sketchfab: Göreme taraması (GeopilotXYZ, CC BY 4.0)', url: 'https://sketchfab.com/GeopilotXYZ' };

const yer: Yer = {
  id: 'goreme', ad: 'Göreme Açık Hava Müzesi', accent: '#a5542f', arka: '#eee3d2',
  bas: { yaw: -1.5, pitch: 0.12 }, foto: {},
  duraklar: [
    { id: 'giris', name: 'Kaya vadisi', kicker: 'Yürüdüğün kayalar gerçek ölçüsünde', at: [-40, 22], reach: 7, mark: [-31, 3, 12], source: TARAMA, text: 'Bu vadi, gerçek müzenin havadan ve yerden çekilmiş fotoğraflarından ölçülerek kuruldu. Tüf yumuşak bir taştır: demir aletle oyulur, havayla temas edince sertleşir. Manastırlar bu yüzden kayanın dışına değil, içine yapıldı.' },
    { id: 'yemekhane', name: 'Manastır yemekhanesi', kicker: 'Masa da sıra da kayadan', at: [-43.8, 6.1], y: 0.7, reach: 3.6, mark: [-41.9, 1.9, 4.4], source: KURE, text: 'Masa ve sıralar taşınmadı; oda oyulurken yerinde bırakıldı. Göreme’de 4. yüzyılda başlayan manastır yaşamı yüzyıllarca sürdü. Kiliselerin yanında yemekhane, mutfak ve kiler de kayaya oyulurdu.' },
    { id: 'yilanli', name: 'Yılanlı Kilise', kicker: 'Adı duvardaki resimden', at: [-13.6, -34.4], y: 6.2, reach: 3, mark: [-13.6, 8.2, -37.4], source: KURE, text: 'Beşik tonozlu, uzun ve alçak bir kilise. Adını Aziz George’un yılanla savaştığı sahneden alır; yılan burada kötülüğün simgesidir. Bir başka duvarda uzun sakallı Aziz Onuphrius durur.' },
    { id: 'meryem', name: 'Meryem Ana Kilisesi', kicker: 'Duvarlar taramadan, birebir', at: [20.4, -80.4], y: 23.4, reach: 3, mark: [24, 26, -80.4], source: { title: 'Sketchfab: Meryem Ana Kilisesi taraması (andrea.notarstefano, CC BY 4.0)', url: 'https://sketchfab.com/andrea.notarstefano' }, text: 'İçeride gördüğün her fresk, her çatlak gerçeğin fotoğraflarla ölçülmüş kopyası. Tonozda haleli azizler sıra sıra dizilir, kemerlerde kırmızı bezemeler döner. Ortadaki büyük yarık, kayanın yüzyıllar içinde açtığı çatlaktır.' },
    { id: 'karanlik', name: 'Karanlık Kilise', kicker: 'Karanlık, renkleri korudu', at: [42.4, -72.8], y: 21.6, reach: 3, mark: [42.4, 23.8, -76.2], source: KURE, text: 'İçeri çok az ışık giriyordu; fresklerin parlak kalmasının nedeni bu. 11. yüzyıldan kalan kilise dört sütunlu ve kubbelidir. Doğum, vaftiz, son akşam yemeği ve çarmıh sahneleri duvarları doldurur.' },
    { id: 'elmali', name: 'Elmalı Kilise', kicker: 'Dört sütun, dokuz kubbe', at: [83.6, -54.8], y: 18.9, reach: 3, mark: [87.2, 21.2, -54.8], source: KURE, text: 'Dört desteğin üstünde dokuz küçük kubbe var; hiçbiri örülmedi, hepsi yukarı doğru oyuldu. Ortadaki kubbede her şeye gücü yeten İsa resmi bulunur. Bu düzene “kapalı Yunan haçı” denir.' },
    { id: 'barbara', name: 'Azize Barbara Kilisesi', kicker: 'Kırmızı boya, doğrudan kayaya', at: [95.1, -25], y: 20, reach: 3, mark: [98.4, 22.3, -23.6], source: MAKALE, text: 'Buradaki desenler sıvasız kayaya aşı boyasıyla çizilmiş: haçlar, güneşler, taş örgüsü gibi çizgiler. Göreme’de iki yol vardı: ya kaya doğrudan boyanır ya da önce sıvanıp üstüne fresk yapılırdı.' },
    { id: 'vadi', name: 'Vadinin tepesi', kicker: 'Balonlar ve peribacaları', at: [62, -30], y: 12, reach: 9, mark: [56.6, 14.4, -24.1], source: KURE, text: 'Peribacasının tepesindeki koyu taş, alttaki yumuşak tüfü yağmurdan korur; taş düşünce koni hızla aşınır. Göreme 1985’ten beri UNESCO Dünya Mirası Listesi’ndedir.' },
  ],
  giris: { kicker: 'Nevşehir · Göreme · 4–13. yüzyıl', title: 'Göreme Açık Hava Müzesi', intro: 'Kayaların içinde kiliseler var. Taş yoldan yürü, kapı gördüğün yere gir. Yukarıda balonlar geziyor.', note: 'Vadi, GeopilotXYZ’nin fotogrametri taramasıdır; Meryem Ana Kilisesi’nin içi ve fresk dokuları andrea.notarstefano ile JaminWolfe taramalarından gelir (CC BY 4.0). Öteki kiliselerin planı sadeleştirildi, vadideki yerleri yaklaşıktır. Kiliselerin dizilişi gerçek müzeyle birebir değildir.', cta: 'Yürümeye başla' },
  gorev: 'Kayadaki kiliseleri bul', son: { title: 'Vadiyi dolaştın', text: 'Altı oda, hepsi eksiltilerek yapılmış: usta taş eklemedi, yalnızca oydu. Yanlış vurulan bir çekiç darbesinin geri dönüşü yoktu.', kal: 'Gezmeye devam et' },
  hava: { sis: '#eadfce', yakin: 220, uzak: 1900, pozlama: 1 },
  ufuk: { sirt: [[2300, 230, '#c3b3a2'], [1700, 140, '#b7a48f']], taban: -20 },
  insan: [6, 6], ses: { freq: 380, gain: 0.05 },
};
export default yer;
