/** Safranbolu: metin ve görünüm. Model: scripts/blender/yerler/safranbolu.py */
import type { Yer } from '../shared/yer/tur';

const UNESCO = { title: 'UNESCO: City of Safranbolu', url: 'https://whc.unesco.org/en/list/614' };
const CINCI = { title: 'TDV İslâm Ansiklopedisi: Cinci Hanı', url: 'https://islamansiklopedisi.org.tr/cinci-hani' };
const AA = { title: 'Habertürk / AA: Safranbolu’nun temel yapıları', url: 'https://www.haberturk.com/safranbolu-nun-temel-yapilari-ihtisamini-koruyor-2381929' };
const DP = { title: 'DergiPark: Safranbolu evleri üzerine makale', url: 'https://dergipark.org.tr/en/download/article-file/175466' };
const KURE = { title: 'Küre Ansiklopedisi: Safranbolu Evleri', url: 'https://kureansiklopedi.com/tr/detay/safranbolu-evleri-a30ba' };
const LP = { title: 'Lonely Planet: Kaymakamlar House Museum', url: 'https://www.lonelyplanet.com/points-of-interest/kaymakamlar-house-museum/1263253' };
const MODEL = { title: 'Sketchfab: Safranbolu Kent Tarih Müzesi (okansafak, CC BY 4.0)', url: 'https://sketchfab.com/okansafak' };

const yer: Yer = {
  id: 'safranbolu', ad: 'Safranbolu', accent: '#8a3f2a', arka: '#efe6d8',
  bas: { yaw: 0, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'meydan', name: 'Çarşı meydanı', kicker: 'Kervan yolunun durağı', at: [3, 5], reach: 5, mark: [1, 2.2, 2], source: UNESCO, text: 'Safranbolu, Karadeniz ile iç bölgeler arasındaki kervan yolu üzerinde büyüdü. Ticaret bitince kent yavaşladı; evler ve sokaklar da bu yüzden büyük ölçüde değişmeden kaldı. 1994’te UNESCO Dünya Mirası Listesi’ne girdi.' },
    { id: 'arasta', name: 'Yemeniciler Arastası', kicker: 'Aynı işi yapan dükkânlar', at: [-6.7, -14], reach: 4, mark: [-6.7, 2.1, -16], source: UNESCO, text: 'Arasta, aynı zanaatın ustalarını yan yana toplayan çarşıdır. Burada yemeni denen hafif deri ayakkabılar yapılırdı. Dükkânların kepengi açılınca altı tezgâh, üstü gölgelik olur. Bugün sergilenen mallar temsilîdir.' },
    { id: 'kopru', name: 'Köprülü Mehmet Paşa Camii', kicker: 'Çarşının camisi', at: [-19.6, -6], reach: 5, mark: [-20.8, 3, -9.6], source: UNESCO, text: 'Tek kubbeli caminin önünde üç kubbeli bir giriş bölümü var. Çarşıdaki işler, hamam, han ve cami birbirine birkaç adım uzaklıkta kurulmuş. Buradaki ölçüler ve ayrıntılar yaklaşıktır.' },
    { id: 'cinci', name: 'Cinci Hanı', kicker: 'Tüccarların kaldığı yer', at: [26, -26], reach: 7, mark: [30, 2.6, -30], source: CINCI, text: 'Kervanlar bu avluya girer, yükler ve hayvanlar altta, yolcular üst kattaki odalarda kalırdı. Kitabesi yok; 1645 dolaylarında Kazasker Cinci Hoca’nın yaptırdığı kabul edilir.' },
    { id: 'kaymakamlar', name: 'Kaymakamlar Evi', kicker: 'Müze ev', at: [26.8, 40], reach: 4, mark: [28.3, 2.8, 40], source: LP, text: 'Bir zamanlar kaymakam rütbeli bir subayın eviydi; bugün müze. Alt kat taş ve az pencereli, üst kat ahşap ve aydınlık. Kapıdan girip sağ arkadaki merdivenden yukarı çık.' },
    { id: 'taslik', name: 'Taşlık', kicker: 'Alt kat: iş ve depo', at: [33, 39], reach: 3, mark: [36, 1.4, 42], source: KURE, text: 'Alt kat yaşamak için değil, çalışmak içindi. Odun, tahıl ve küpler burada dururdu. Taş zemin serin kaldığı için yiyecekler daha geç bozulurdu.' },
    { id: 'basoda', name: 'Başoda ve dönme dolap', kicker: 'Görünmeden ikram', at: [30.8, 37], y: 3.5, reach: 2.6, mark: [30.6, 5.4, 39.4], source: LP, text: 'Duvardaki dolap kendi çevresinde döner. Kadınlar bölümünde hazırlanan yemek içine konur, çevrilince erkekler bölümüne geçerdi; iki taraf birbirini görmezdi. Sedirler pencere boyunca uzanır.' },
    { id: 'gusul', name: 'Dolaptaki banyo', kicker: 'Yüklük ve gusülhane', at: [36.4, 36.8], y: 3.5, reach: 2.6, mark: [38.2, 5.2, 37.6], source: DP, text: 'Tahta dolaplara gündüz yatak ve yorganlar kaldırılır, oda oturma yeri olurdu. Dolaplardan birinin içi küçük bir yıkanma yeriydi. Yani tek oda hem salon, hem yatak odası, hem banyo.' },
    { id: 'konak', name: 'Eski Hükümet Konağı', kicker: 'Kale tepesi', at: [-52, -34], y: 8.8, reach: 6, mark: [-55, 12, -37], source: MODEL, text: 'Tepedeki sarı bina kentin yönetim binasıydı; bugün Kent Tarihi Müzesi. Önündeki model, binanın fotoğraflarından çıkarılan gerçek bir 3B taramadır. Çarşı buradan bütünüyle görünür.' },
  ],
  giris: { kicker: 'Karabük · Osmanlı kenti', title: 'Safranbolu', intro: 'Dar sokaklı bir çarşı, avlulu bir han ve odaları dolaplara saklanmış bir ev. Meydandan başla, konağın üst katına çık.', note: 'Hükümet Konağı gerçek taramadır. Öteki yapılar Blender’da kuruldu: sokakların yönü gerçeğe benzer, aralar kısaltıldı; han ve ev içi temsilîdir.', cta: 'Çarşıya gir' },
  gorev: 'Çarşıyı ve konağı keşfet', son: { title: 'Safranbolu’yu gezdin', text: 'Handan dükkâna, taşlıktan başodaya: evler ve çarşı aynı düzenin parçaları.', kal: 'Sokaklarda gezmeye devam et' },
  hava: { sis: '#dfe6ea', yakin: 160, uzak: 1700, pozlama: 1 },
  ufuk: { sirt: [[2300, 460, '#8fa0a2'], [1700, 260, '#7f9184']], taban: -10 },
  insan: [6, 10], ses: { freq: 460, gain: 0.05 },
};
export default yer;
