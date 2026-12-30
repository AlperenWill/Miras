/** Kastabala: metin ve görünüm. Model: scripts/blender/yerler/kastabala.py */
import type { Yer } from '../shared/yer/tur';

const MUZ = { title: 'Türkiye Müzeleri: Kastabala Ören Yeri', url: 'https://muze.gov.tr/muze-detay?DistId=MRK&SectionId=OSK01' };
const KTB = { title: 'Osmaniye İl Kültür ve Turizm Müdürlüğü: Kastabala-Hierapolis', url: 'https://osmaniye.ktb.gov.tr/TR-161054/kastabala---hierapolis.html' };
const KAL = { title: 'Hasret Gazetesi: Osmaniye’deki Bodrum Kalesi', url: 'https://hasretgazetesi.com.tr/bodrum-kalesi-denince-akla-mugla-geliyor-ama-bu-kale-osmaniyede' };
const ROT = { title: 'Ancient Routes Türkiye: Kastabala', url: 'https://ancientroutesturkiye.com/tr/kastabala' };

const yer: Yer = {
  id: 'kastabala',
  ad: 'Kastabala',
  accent: '#7d5638',
  arka: '#efe9dc',
  bas: { yaw: -1.25, pitch: 0.06 },
  foto: {},
  duraklar: [
    { id: 'cadde', name: 'Sütunlu cadde', kicker: 'Kentin ana yolu', at: [-8, 0], reach: 8, mark: [-1.6, 2.6, 5.75], source: KTB, text: 'Kale tepesinin güney eteğinde doğu-batı yönünde uzanıyor. 11 metre genişliğinde ve bugün yaklaşık 200 metresi izleniyor. İki yanında sütun sıraları, onların ardında dükkânlar vardı.' },
    { id: 'konsol', name: 'Heykel konsolları', kicker: 'Sütundan çıkan taş raf', at: [-2.4, -3.2], reach: 6, mark: [-2.4, 3.7, -5.4], source: ROT, text: 'Bazı sütunların gövdesinden küçük bir taş raf çıkar. Sütunlu caddelerde bu raflara heykeller konurdu. Hangi sütunun ayakta, hangisinin kırık olduğu burada temsilî.' },
    { id: 'propylon', name: 'Propylon', kicker: 'Anıtsal kapı', at: [65, 0], reach: 7, mark: [70.6, 5.6, 0], source: KTB, text: 'Caddenin doğu ucundaki anıtsal kapı. Yüksek sütunlar caddenin bittiği yeri uzaktan belli ederdi. Kapının ölçüleri ve üst bölümü burada temsilî.' },
    { id: 'gecit', name: 'Kaya geçidi', kicker: 'Kayalık boyunca bir yarık', at: [52.8, -56], reach: 8, mark: [50.4, 5.4, -61], source: KAL, text: 'Kale tepesinin kuzeydoğu eteğinde, kaya kesilerek açılmış bir geçit var. İki yanında dik kaya yüzleri yükseliyor. Yüzlerdeki oyuk odalar ve nişler burada temsilî.' },
    { id: 'kale', name: 'Bodrum Kalesi', kicker: '13. yüzyıl, kayanın tepesi', at: [27, -67.6], reach: 8, mark: [16, 32.4, -72], source: KAL, text: 'Dik kayanın üstündeki kale 13. yüzyıldan. Eski kentin üzerinden ovayı ve yakındaki Ceyhan Nehri’nin çevresini gözlüyordu. Çıkış yolu ve içindeki yapılar burada temsilî.' },
    { id: 'kuzey', name: 'Kuzey Kilisesi', kicker: '5. yüzyıl, üç nefli', at: [-54, -19], reach: 7, mark: [-46, 3.4, -30], source: MUZ, text: 'Kastabala’nın iki kilisesinden biri. İçi iki sütun sırasıyla üç uzun bölüme ayrılıyor; bu bölümlere nef denir. Doğu ucundaki yarım yuvarlak yer apsistir.' },
    { id: 'hamam', name: 'Hamam', kicker: 'Kemerli kalın duvarlar', at: [-60, 23.4], reach: 7, mark: [-60, 3.6, 28], source: MUZ, text: 'Roma kentlerinde hamam yalnız yıkanma yeri değil, buluşma yeriydi de. Yerdeki kısa tuğla ayaklar döşemeyi taşırdı; sıcak hava aralarından geçerdi. Odaların dizilişi burada temsilî.' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Yaklaşık 5.000 kişilik', at: [-14, 65.6], reach: 9, mark: [-22, 3.4, 58], source: KTB, text: 'Caddenin güneyinde. Oturma yerleri iki kat, arada yürünen bir kuşak var. Sahne binası dikdörtgen ve tek katlıydı; ön yüzünde iki niş ve sütunlar bulunuyordu.' },
    { id: 'guney', name: 'Güney Kilisesi', kicker: 'Eski kentin taşlarıyla', at: [42, 42.8], reach: 7, mark: [50, 2.2, 36], source: MUZ, text: 'İkinci kilise de 5. yüzyıldan ve üç nefli. Çok tanrılı dönemin kutsal kenti Hierapolis, Bizans döneminde kiliseleri olan bir Hristiyan kentine dönüştü.' },
  ],
  giris: { kicker: 'Osmaniye', title: 'Kastabala', intro: 'Sütunlu caddede yürü, kayaya kesilmiş geçidi gör ve Bodrum Kalesi’ne çık.', note: 'Caddenin genişliği yayınlardan. Yapıların arası kısaltıldı, kilise ve hamamın yeri yaklaşık.', cta: 'Caddeye çık' },
  gorev: 'Kastabala’nın dokuz durağını gör',
  son: { title: 'Kutsal kent', text: 'Sütunlu caddeden Bodrum Kalesi’ne kadar Kastabala’yı gezdin.', kal: 'Kentte kal' },
  hava: { sis: '#dfe6e6', yakin: 300, uzak: 3400, pozlama: 1.0 },
  ufuk: { sirt: [[3000, 240, '#9aaba6'], [3300, 460, '#b4c1c0']], taban: -160 },
  insan: [2, 3],
  ses: { freq: 320, gain: 0.1 },
};
export default yer;
