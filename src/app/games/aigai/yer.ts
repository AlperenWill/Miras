/** Aigai: metin ve görünüm. Model: scripts/blender/yerler/aigai.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Kültür Portalı: Aigai', url: 'https://www.kulturportali.gov.tr/turkiye/manisa/gezilecekyer/aigai' };
const K2 = { title: 'Manisa İl Kültür ve Turizm Müdürlüğü: Aigai', url: 'https://manisa.ktb.gov.tr/TR-73010/aigai-antik-kenti-manisa-merkez.html' };

const yer: Yer = {
  id: 'aigai', ad: 'Aigai', accent: '#6d7a3a', arka: '#eceee4',
  bas: { yaw: 0.59, pitch: 0.03 }, foto: {},
  duraklar: [
    { id: 'kapi', name: 'Dağdaki kent', kicker: 'Adı keçiden gelir', at: [60, 62], reach: 8, mark: [56, -8.4, 56], source: K2, text: 'Aigai, Yunt Dağı’nda kurulmuş küçük bir kenttir. Adı, eski Yunancada “keçi” anlamına gelen kelimeye bağlanır. Çevrede hâlâ keçi otlar. (Kapı kuleleri ve keçiler temsilîdir.)' },
    { id: 'cephe', name: 'Agora binası', kicker: 'Üç katlı çarşı', at: [17, 20], reach: 9, mark: [12.6, -5, 20], source: K1, text: 'Kentin en görkemli yapısı budur: üç katlı, 80 metre uzun ve bugün bile yaklaşık 11 metre yüksek. Alt katlar dükkân ve depoydu. En üst kat, arkadaki yüksek pazar meydanına açılırdı.' },
    { id: 'pazar', name: 'Yuvarlak et pazarı', kicker: 'Macellum', at: [20.4, -24], reach: 7, mark: [28, -5.6, -24], source: K1, text: 'Bu yuvarlak yapı kentin et ve balık pazarıydı. Ortadaki taş tezgâhın çevresinde satıcılar dururdu. (İç düzeni temsilîdir.)' },
    { id: 'agora', name: 'Pazar meydanı', kicker: 'Agora', at: [-12, 8], reach: 9, mark: [-18, 1.8, 0], source: K1, text: 'Şimdi çarşının çatı katındasın! Yamaç dik olduğu için meydan, üç katlı binanın üstüyle aynı düzlükte kuruldu. Kentliler burada buluşur, haberleri burada öğrenirdi.' },
    { id: 'meclis', name: 'Meclis binası', kicker: '12 basamak, yaklaşık 190 kişi', at: [-36, -14], reach: 8, mark: [-42, 1.8, -14], source: K1, text: 'Kentin meclisi burada toplanırdı. 24 × 14 metrelik salonda 12 oturma basamağı vardır; yaklaşık 190 kişi alırdı. Kazıda ocak tanrıçası Hestia’nın heykeli bulundu.' },
    { id: 'athena', name: 'Athena kutsal alanı', kicker: 'Kentin en yükseği', at: [-72.5, 6], y: 14, reach: 9, mark: [-79, 16, 0], source: K1, text: 'En yüksek terasta kentin koruyucusu Athena’nın tapınağı dururdu. Kazılar 2017’den beri burada da sürüyor. (Ayaktaki sütunlar ve tapınağın planı temsilîdir.)' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Yamaca yaslı', at: [0, 104], reach: 9, mark: [-10, -6.6, 104], source: K1, text: 'Tiyatro, yamacın eğimine yaslanır. Üst sıralara, dağ tarafındaki kemerli geçitlerden girilirdi. Yukarı çık, geçitleri bul.' },
    { id: 'kemer', name: 'Kemerli giriş', kicker: 'Basamaklı tonoz', at: [-28.5, 104], reach: 6, mark: [-25, 2.2, 104], source: K1, text: 'Geçidin tavanı, tiyatroya doğru basamak basamak alçalan kemerlerden oluşur. Kent MS 17’deki büyük depremde yıkıldı, sonra onarıldı ve 3. yüzyıldan sonra terk edildi.' },
  ],
  giris: { kicker: 'Manisa · Yunusemre', title: 'Aigai', intro: 'Dağ yolundan gir, üç katlı çarşıyı gör, meydana ve tapınak terasına tırman, tiyatronun kemerinden geç.', note: 'Agora binası ve meclis binasının ölçüleri kaynaklara göredir. Yapıların arası, yükseklik farkları, duvarların yıkık hâli ve tapınak temsilîdir.', cta: 'Dağa çık' },
  gorev: 'Dağdaki kentin sekiz durağını gör', son: { title: 'Keçilerin kenti', text: 'Yamaca basamak basamak kurulmuş bir kenti gezdin.', kal: 'Dağda kal' },
  hava: { sis: '#e2e7e0', yakin: 380, uzak: 3400, pozlama: 1.02 },
  ufuk: { sirt: [[3600, 380, '#8fa19a']], taban: -190 },
  insan: [5, 5], ses: { freq: 320, gain: 0.09 },
};
export default yer;
