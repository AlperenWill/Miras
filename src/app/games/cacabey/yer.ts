/** Cacabey Medresesi: metin ve görünüm. Model: scripts/blender/yerler/cacabey.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'TDV İslâm Ansiklopedisi: Caca Bey Medresesi', url: 'https://islamansiklopedisi.org.tr/caca-bey-medresesi' };
const K2 = { title: "İstiklal: İlk astronomi mektebi Kırşehir Cacabey Medresesi'nin sırrı", url: 'https://www.istiklal.com.tr/islam/ilk-astronomi-mektebi-kirsehir-cacabey-medresesinin-sirri-1090605h' };
const K3 = { title: 'Küre Ansiklopedisi: Cacabey ve Gökbilim Medresesi', url: 'https://kureansiklopedi.com/tr/detay/cacabey-ve-gokbilim-medresesi-2581b' };
const K4 = { title: 'Anadolu Selçuklu Mimarisi: Caca Bey Medresesi', url: 'https://www.anadoluselcuklumimarisi.com/360/veri-tabani/caca-bey-medresesi' };
const K5 = { title: 'Wikipedia: Cacabey Madrasa', url: 'https://en.wikipedia.org/wiki/Cacabey_Madrasa' };

const yer: Yer = {
  id: 'cacabey', ad: 'Cacabey Medresesi', accent: '#2f5f8a', arka: '#dfe3e2',
  bas: { yaw: 0.12, pitch: 0.08 }, foto: {},
  duraklar: [
    { id: 'tackapi', name: 'Taçkapı ve yazıt', kicker: 'Giriş', at: [0, 20], reach: 6, mark: [0, 5, 14], source: K1, text: 'Taçkapıdaki yazıta göre medrese hicrî 671 (1272–73) yılında, Sultan III. Gıyaseddin Keyhüsrev döneminde Kırşehir valisi Nûreddin Cebrâil bin Caca tarafından yaptırıldı. (Bazı kaynaklar 1271–72 verir.)' },
    { id: 'kubbe', name: 'Aydınlık feneri', kicker: 'Kubbe', at: [0, 3.2], y: 0.012, reach: 4, mark: [0, 8.5, 0], source: K2, text: 'Orta avluyu örten kubbenin tepesinde gökyüzüne açılan bir aydınlık feneri vardır. Kubbenin açıklığından giren ışık ve gökyüzü görüntüsü doğrudan aşağıdaki kuyuya düşer.' },
    { id: 'kuyu', name: 'Kuyu ve havuz', kicker: 'Gözlem', at: [-1.9, 0], y: 0.012, reach: 3, mark: [0, 0.7, 0], source: K3, text: 'Avludaki kuyu, medresenin gökbilim çalışmalarında merkezî bir yere sahipti: kubbedeki açıklıktan görünen gökyüzü kuyunun suyuna yansırdı. Gözlemlerin vakit belirleme, takvim hesapları ve kıble tayini için kullanıldığı aktarılır.' },
    { id: 'eyvan', name: 'Ana eyvan ve mihrap', kicker: 'Güney', at: [0, -8], y: 0.25, reach: 4, mark: [0, 1.8, -12], source: K4, text: 'Avlunun güneyindeki eyvan mescit olarak yapıldı; duvarında mihrap var. Girişinin iki yanındaki sütunlara bak: üst üste küreler ve sivri külahlar. Bu biçim başka bir medresede kolay kolay görülmez; gezegenlere ya da rokete benzetenler vardır, ama bu bir yorumdur.' },
    { id: 'oda', name: 'Öğrenci odaları', kicker: 'Medrese', at: [7.8, 0.1], y: 0, reach: 3, mark: [11, 1.2, 0.8], source: K4, text: 'Avlunun bir yanında yan yana dizilmiş, basık kemerli küçük kapıları olan eş odalar var. Öğrenciler burada kalırdı. (Odaların sayısı ve içindeki eşyalar temsilîdir.)' },
    { id: 'vakfiye', name: 'İki dilli vakfiye', kicker: 'Belge', at: [7.6, 7.2], y: 0, reach: 4, mark: [8.4, 1.2, 8.7], source: K1, text: 'Medresenin 10 Mayıs 1272 tarihli vakfiyesi Arapça ve Moğolca yazılmıştır. Vakfiye, medresenin gelirlerini ve nasıl işletileceğini belirler.' },
    { id: 'turbe', name: 'Türbe', kicker: 'Yan eyvandan', at: [-9.9, 7.2], y: 1.51, reach: 4, mark: [-9.9, 2.2, 9.3], source: K4, text: 'Yan eyvandaki merdiven, binanın kuzey köşesindeki türbeye çıkar. İçi kubbeli, dışı sivri külahlı. Cephedeki süslü tek pencere de bu odaya aittir. (Sandukanın ve çinilerin biçimi temsilîdir.)' },
    { id: 'minare', name: 'Köşedeki kule', kicker: 'Minare', at: [18, -5], reach: 6, mark: [15.4, 8, -11.6], source: K3, text: 'Yapının kuzeybatı köşesinde silindirik bir kule yükselir. Kaynaklar bunu kimi zaman minare, kimi zaman gözlem kulesi olarak anar; işlevi konusunda görüşler ayrılır.' },
    { id: 'sonra', name: 'Cephanelikten camiye', kicker: 'Bugün', at: [-16, 14], reach: 5, mark: [-13.5, 3, 13], source: K5, text: '19. yüzyılda bir gezgin yapının cephanelik olarak kullanıldığını yazdı; sonraları kısmen camiye dönüştürüldü. Bugün cami olarak kullanılıyor ve ziyarete açık. Bazı yayınlardaki "dünyanın ilk astronomi okulu" nitelemesi tanıtım dilidir; akademik olarak kanıtlanmış değildir.' },
  ],
  giris: { kicker: 'Kırşehir', title: 'Cacabey Medresesi', intro: 'Taçkapıdan gir, kubbenin altındaki kuyuya bak, eyvanı, odaları ve türbeyi gez.', note: 'Plan ve tarih kaynaktan alındı. Oda ölçüleri, yükseklikler, eşyalar ve çevre temsilîdir.', cta: 'Medreseye gir' },
  gorev: 'Medresenin dokuz durağını gör', son: { title: 'Kubbenin altında', text: 'Yukarıda gökyüzüne açılan bir göz, aşağıda onu yansıtan bir kuyu. Yedi yüz elli yıllık bir gözlem hikâyesi.', kal: 'Medresede kal' },
  hava: { sis: '#dfe4e4', yakin: 170, uzak: 1900, pozlama: 1.05 },
  ufuk: { sirt: [[2000, 150, '#9aa39a']], taban: -3 },
  insan: [8, 10], ses: { freq: 230, gain: 0.05 },
};
export default yer;
