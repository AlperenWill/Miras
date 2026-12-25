/** Kibyra: metin ve görünüm. Model: scripts/blender/yerler/kibyra.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Kibyra kazısı: Kibyra Antik Kenti', url: 'https://kibyratis.com/kibyra-antik-kent/' };
const K2 = { title: 'Türkiye Turizm Ansiklopedisi: Kibyra Antik Kenti', url: 'https://turkiyeturizmansiklopedisi.com/kibyra-antik-kenti' };
const K3 = { title: 'Ancient Routes Türkiye: Kibyra', url: 'https://ancientroutesturkiye.com/tr/kibyra' };

const yer: Yer = {
  id: 'kibyra', ad: 'Kibyra Antik Kenti', accent: '#9a4b46', arka: '#ece9e2',
  bas: { yaw: Math.PI, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'stadyum', name: 'Stadyum', kicker: 'Yaklaşık 10.000 kişilik', at: [40, -40], reach: 9, mark: [34, 2.4, -66], source: K1, text: 'Koşular, güreşler ve gladyatör gösterileri burada yapılırdı. Batıdaki 21 sıra kayalık yamaca oturur; doğudaki sekiz sıra ise doldurulmuş toprağın üstündedir. (Pist gerçekte 200 metreye yakındır, burada kısaltıldı.)' },
    { id: 'loca', name: 'Onur yeri', kicker: 'En iyi görüş', at: [23.5, -27], y: 5, reach: 7, mark: [25.5, 6, -27], source: K1, text: 'Batı sıralarının ortasında yarışları yönetenler ve önemli konuklar otururdu. Kapının yakınındaki mezarlarda gladyatör kabartmaları bulundu; bunlar kentte büyük gösteriler yapıldığını gösteriyor.' },
    { id: 'bazilika', name: 'İdare bazilikası', kicker: 'Üç bölümlü salon', at: [-12, 22], y: 10.2, reach: 8, mark: [-15.7, 11.8, 25], source: K1, text: 'Bu büyük salonu iki sütun sırası üç bölüme ayırırdı. İçeride kent işleri ve davalar görülürdü. Batısında çevresi sütunlu bir avlu vardı. “Bazilika” o çağda kilise değil, kamu salonu demekti.' },
    { id: 'kapi', name: 'Bezemeli kapı', kicker: 'Agoranın girişi', at: [-30, -5], y: 10.2, reach: 8, mark: [-37, 14.6, -5], source: K1, text: 'Ana cadde bu kapıdan geçip agoraya çıkardı. Arkeologlar yere devrilmiş taşları tek tek tanıyıp kapıyı yeniden ayağa kaldırdı. Caddenin altında kanalizasyon ve pişmiş toprak su boruları vardı.' },
    { id: 'agora', name: 'Agora caddesi', kicker: 'Dükkânların sırası', at: [-51, 14], y: 10.2, reach: 8, mark: [-60.6, 11, 9], source: K1, text: 'Agora üç teras hâlinde yamaca kuruldu. En alttaki caddenin iki yanında dükkânlar vardı. Kibyralılar demir işlemekle, deri ve atlarıyla ünlüydü. Kentte dört ayrı dil konuşulduğu yazılır.' },
    { id: 'cesme', name: 'Yuvarlak çeşme', kicker: 'En üst terasta', at: [-84.5, -8], y: 15.6, reach: 8, mark: [-92, 18.6, -5], source: K2, text: 'Altı sütunun taşıdığı yuvarlak bir çatısı vardır. Su iki halka havuza akardı. Parçaları kazıda bulundu, eksikleri tamamlandı ve çeşme yeniden kuruldu. (Havuz ölçüleri yaklaşıktır.)' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Ovaya bakan sıralar', at: [-122, -34], y: 15.6, reach: 9, mark: [-141, 19, -34], source: K3, text: 'Yaklaşık 8.000 kişi alan tiyatro yamaca yaslanır. Sahnesinin beş kapısı vardı. Sıralardan bakınca bütün ova görünür; Kibyralılar oyun izlerken kendi topraklarını da görürdü.' },
    { id: 'odeon', name: 'Odeon', kicker: 'Müzik evi, meclis ve mahkeme', at: [-119.6, 32], y: 16.5, reach: 8, mark: [-117.6, 17.9, 32], source: K1, text: 'Üstü kapalı bu salon 3.600 kişi alırdı ve kışın ısıtılırdı. Konser verilir, meclis toplanır, davalara bakılırdı. Önündeki sütunlu galerinin tabanı mozaikti. Ustaları yazıtta adlarını bıraktı.' },
    { id: 'medusa', name: 'Medusa', kicker: 'Mermerden bir yüz', at: [-123.4, 38], y: 14.7, reach: 6, mark: [-126, 14.9, 38], source: K1, text: 'İnce kesilmiş renkli mermerler yan yana konarak yılan saçlı Medusa yapıldı. Bakışının kötülüğü uzak tuttuğuna inanılırdı. Kışın korunması için üstü örtülür. (Buradaki resim yeniden çizimdir.)' },
  ],
  giris: { kicker: 'Burdur · Gölhisar', title: 'Kibyra Antik Kenti', intro: 'Stadyumdan başla, terasları tırman, odeonun ortasındaki Medusa’yı bul.', note: 'Yapıların sırası kaynaklara göredir; pist ve uzaklıklar kısaltıldı. Yıkık bölümler ve döşemelerin ayrıntısı temsilîdir.', cta: 'Kente gir' },
  gorev: 'Kibyra’nın dokuz durağını gör', son: { title: 'Medusa’nın kenti', text: 'Stadyumdan odeona kadar bütün terasları gezdin.', kal: 'Kentte kal' },
  hava: { sis: '#dfe6ea', yakin: 260, uzak: 3000, pozlama: 1.05 },
  ufuk: { sirt: [[2900, 420, '#97a4ac']], taban: -60 },
  insan: [7, 6], ses: { freq: 320, gain: 0.08 },
};
export default yer;
