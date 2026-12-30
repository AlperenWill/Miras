/** Harput Kalesi: metin ve görünüm. Model: scripts/blender/yerler/harput.py */
import type { Yer } from '../shared/yer/tur';

const KTB = { title: 'Elazığ İl Kültür ve Turizm Müdürlüğü: Harput', url: 'https://elazig.ktb.gov.tr/TR-187349/harput.html' };
const TDV = { title: 'TDV İslâm Ansiklopedisi: Harput Ulucamii', url: 'https://islamansiklopedisi.org.tr/ulucami#25-harput-ulucamii' };
const DAN = { title: 'Ertuğrul Danık: Harput Kalesi araştırması', url: 'http://kulturvarliklari.gov.tr/sempozyum_pdf/arastirmalar/18_arastirma_1.pdf' };
const VIK = { title: 'Vikipedi: Harput Kalesi', url: 'https://tr.wikipedia.org/wiki/Harput_Kalesi' };
const MUT = { title: 'Anadolu Ajansı: Harput’ta saray mutfağı bulundu', url: 'https://www.aa.com.tr/tr/kultur/harput-kalesinde-yaklasik-1000-yillik-oldugu-dusunulen-saray-mutfagi-bulundu/2974164' };
const SAR = { title: 'Anadolu Ajansı: Urartu su sarnıcı ziyarete açıldı', url: 'https://www.aa.com.tr/tr/kultur/elazigda-restore-edilen-yaklasik-2-bin-800-yillik-su-sarnici-turizme-kazandirildi/3309378' };
const SUN = { title: 'Habertürk: Harput Kalesi’nde açık hava sunak alanı', url: 'https://haberturk.com/harput-kalesi-nde-2-bin-700-yillik-acik-hava-sunak-alani-bulundu-2145670' };

const yer: Yer = {
  id: 'harput',
  ad: 'Harput Kalesi',
  accent: '#a0703f',
  arka: '#f3ece0',
  bas: { yaw: -2, pitch: 0.05 },
  foto: {},
  duraklar: [
    { id: 'minare', name: 'Eğik minare', kicker: 'Ulu Cami, 12. yüzyıl', at: [-98.6, -178], y: 0, reach: 7, mark: [-94, 3, -174], source: TDV, text: 'Tuğla minare gözle görülür biçimde yana yatıktır. Eğimi kaynaklarda 3 ile 7 derece arasında verilir. Gövdeyi, tuğlaların dizilişiyle yapılmış üç süsleme kuşağı sarar.' },
    { id: 'avlu', name: 'Ulu Cami’nin avlusu', kicker: 'Kitabesi 1156–57', at: [-76, -172.6], y: 0, reach: 6, mark: [-76, 2.6, -166], source: TDV, text: 'Kitabe, Artuklu beyi Fahreddin Karaarslan’ın adını taşır. Tarihi 1156–57 diye okunur; daha erken okuyan araştırmacılar da var. Caminin eski ahşap minberi bugün Kurşunlu Camii’ndedir.' },
    { id: 'burc', name: 'Büyük Burç', kicker: 'Kayanın üstündeki duvar', at: [-47.4, -72], y: 0, reach: 8, mark: [-38, 5, -68], source: DAN, text: 'Kale kayalığın üstüne oturur; duvarlar kayanın bittiği yerden başlar. Büyük Burç’un 12. yüzyılda, Artuklular döneminde yapıldığı düşünülür. Burçların adlarını araştırmacılar vermiştir.' },
    { id: 'kapi', name: 'Kalenin yolu', kicker: 'Süt Kalesi efsanesi', at: [-47.6, -36], y: 1.2, reach: 7, mark: [-40, 5, -36], source: KTB, text: 'Efsaneye göre yapım sırasında su kıtmış, süt ise bolmuş; harca su yerine süt katılmış. Bu yüzden Harput’a Süt Kalesi de denir. Anlatının tarihî bir belgesi yoktur.' },
    { id: 'saray', name: 'Artuklu Sarayı', kicker: 'Bin yıllık mutfak', at: [-4, -21.6], y: 17.3, reach: 7, mark: [2, 19, -25], source: MUT, text: 'Kazılarda sarayın mutfağı olduğu düşünülen bir yer bulundu; yaklaşık bin yıllık olduğu tahmin ediliyor. Belek Gazi 1123’te Kudüs’ün Haçlı kralı II. Baudouin’i bu kalede tutsak etmişti.' },
    { id: 'mahalle', name: 'Kaledeki mahalle', kicker: '17. yüzyıldan 20. yüzyıla', at: [30, 44.6], y: 19.4, reach: 7, mark: [30, 21, 38], source: VIK, text: 'Kale yalnız askerin yeri değildi. Osmanlı döneminde surların içinde bir mahalle vardı ve 20. yüzyılın başına kadar yaşadı. Gördüğün alçak duvarlar evlerin kazıyla açılan temelleri.' },
    { id: 'zindan', name: 'Sarnıç ve zindan', kicker: 'Kayanın içine inen basamaklar', at: [87.4, 92.4], y: 8.3, reach: 6, mark: [91, 10, 92.4], source: SAR, text: 'Urartular kayayı oyup yaklaşık 2.800 yıl önce bu su deposunu yaptı. Sonraki yüzyıllarda zindan olarak kullanıldı. Gerçeği çok daha derine iner; burada kısalttık.' },
    { id: 'sunak', name: 'Açık hava sunağı', kicker: 'Yaklaşık 2.700 yıllık', at: [23, 95.4], y: 17.4, reach: 7, mark: [25, 18.6, 88], source: SUN, text: 'Kayaya oyulmuş kanal, basamak ve oturma yerleri bir Urartu tapınma alanına ait. Tören üstü kapalı bir tapınakta değil, burada, göğün altında yapılıyordu.' },
    { id: 'seyir', name: 'Ovaya bakış', kicker: 'Elazığ ayaklarının altında', at: [62, 114], y: 17.9, reach: 7, mark: [62, 19.4, 118], source: KTB, text: 'Kale, aşağıdaki kentten yaklaşık 220 metre yüksektedir. Halk zamanla ovaya indi ve bugünkü Elazığ büyüdü. Urartulardan Osmanlılara kadar burayı tutan, ovayı da görüyordu.' },
  ],
  giris: { kicker: 'Elazığ · Harput', title: 'Harput Kalesi', intro: 'Eğik minareli cami, kayalık üstündeki surlar, saray ve kayaya oyulmuş zindan.', note: 'Sur çizgisi OpenStreetMap’ten (© OpenStreetMap katkıcıları), cami planı TDV’den alındı. Cami kaleye olduğundan yakındır. Yükseklikler, sarnıcın derinliği ve kazı alanlarının duvarları temsilîdir.', cta: 'Harput’a gir' },
  gorev: 'Harput’un dokuz durağını gör',
  son: { title: 'Üç bin yıllık tepe', text: 'Eğik minareden zindanın dibine, oradan ovaya bakan terasa kadar gezdin.', kal: 'Kalede kal' },
  hava: { sis: '#e9ebea', yakin: 220, uzak: 2300, pozlama: 1.05 },
  ufuk: { sirt: [[2500, 170, '#b1ab9a'], [2900, 300, '#c1c6c4']], taban: -120 },
  insan: [3, 7],
  ses: { freq: 340, gain: 0.1 },
};

export default yer;
