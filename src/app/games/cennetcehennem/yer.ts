/** Cennet ve Cehennem Obrukları: metin ve görünüm. Model: scripts/blender/yerler/cennet_cehennem.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'muze.gov.tr: Cennet Cehennem Örenyeri', url: 'https://muze.gov.tr/muze-detay?SectionId=CCO01&DistId=CCO' };
const K2 = { title: 'Türkiye Turizm Ansiklopedisi: Cennet-Cehennem Obrukları (Korykion Antron)', url: 'https://turkiyeturizmansiklopedisi.com/cennet-cehennem-obruklari-korykion-antron' };
const K3 = { title: 'Turkish Museums: Mersin Cennet-Cehennem', url: 'https://www.turkishmuseums.com/museum/detail/2161-mersin-cennet-cehennem/2161/1' };

const yer: Yer = {
  id: 'cennet-cehennem', ad: 'Cennet ve Cehennem', accent: '#4a7a3c', arka: '#dfe9d6',
  bas: { yaw: Math.PI, pitch: 0.02 }, foto: {},
  duraklar: [
    { id: 'agiz', name: 'Cennet’in ağzı', kicker: 'Obruğun kenarı', at: [-2, -78], reach: 6, mark: [0, 2.4, -66], source: K1, text: 'Burası bir obruktur: yeraltı deresi kireçtaşını eritti, tavan çöktü ve dev bir çukur açıldı. Ağzı 250 metreye 110 metre, derinliği 70 metredir. (Buradaki model yaklaşık yarı ölçektedir.)' },
    { id: 'zeus', name: 'Zeus Tapınağı', kicker: 'Obruğun üstünde', at: [-33, -83.5], reach: 6, mark: [-36, 3, -89], source: K2, text: 'Obruğun kenarında bir Zeus tapınağının kalıntıları vardır. Efsaneye göre Zeus, ateş püskürten Typhon’u bu yörede yendi. Dor düzenindeki yapı Hristiyanlık döneminde kiliseye çevrildi. (Tapınağın yeri ve kalan duvarları temsilîdir.)' },
    { id: 'cehennem', name: 'Cehennem', kicker: 'Seyir terası', at: [52, -42], y: 0.55, reach: 5, mark: [52, -4, -30], source: K3, text: 'Cennet’in 75 metre yanındaki bu çukurun derinliği 128 metredir. Kenarları içe doğru oyuk olduğu için içine inilemez. Efsaneye göre Zeus, Typhon’u bir süre burada hapsetti. (Terasın biçimi temsilîdir.)' },
    { id: 'merdiven', name: '452 basamak', kicker: 'İnerken', at: [-1, -40], y: -12.9, reach: 6, mark: [2, -11, -36], source: K1, text: 'Cennet’in tabanına çoğu antik dönemden kalma 452 basamakla inilir. İndikçe hava serinler ve ağaçlar sıklaşır. (Burada basamak sayısı daha azdır.) Bugün batı duvarında bir asansör de vardır.' },
    { id: 'kilise', name: 'Meryem Ana Kilisesi', kicker: 'Mağaranın ağzında', at: [-9, 12], y: -28.6, reach: 5, mark: [-7, -25.6, 12], source: K2, text: 'Mağaranın tam ağzındaki bu kilise 5. yüzyılda yapıldı. Çatısının hiç yapılmamış olabileceği düşünülür: kayanın saçağı zaten üstünü örter.' },
    { id: 'apsis', name: 'Apsis', kicker: 'Kilisenin içi', at: [6, 14.2], y: -28.2, reach: 4, mark: [8.4, -25.8, 12], source: K2, text: 'Doğu ucundaki yarım yuvarlak bölüm apsistir; ayin burada yönetilirdi. İki yanında küçük birer oda bulunur. Yarım kubbesinde 12. yüzyıldan kalma bir freskte İsa ve havarileri görülür. (Fresk modelde yoktur.)' },
    { id: 'magara', name: 'Büyük mağara', kicker: 'Korykion Antron', at: [3.6, 41.5], y: -35.8, reach: 6, mark: [2, -32, 46], source: K2, text: 'Kilisenin arkasından başlayan mağara yaklaşık 200 metre uzunluktadır. Antik yazarlar burayı Korykos Mağarası diye anlatır; çevresinde yetişen safran ünlüydü.' },
    { id: 'dip', name: 'Yeraltı deresinin sesi', kicker: 'En derin nokta', at: [0, 57], y: -40.5, reach: 6, mark: [0, -38.4, 61], source: K2, text: 'Mağaranın dibinde, yüzeyden yaklaşık 135 metre aşağıda, yeraltı deresinin sesi duyulur. Su buradan geçip denize ulaşır. İki obruğu da açan işte bu sudur.' },
  ],
  giris: { kicker: 'Mersin · Silifke', title: 'Cennet ve Cehennem', intro: 'Basamaklardan Cennet’e in, kaya saçağının altındaki kiliseyi ve mağarayı gör.', note: 'Obruklar yaklaşık yarı ölçekte ve birbirine yakın gösterildi. Tapınağın yeri, teras ve mağaranın içi temsilîdir.', cta: 'Aşağı in' },
  gorev: 'İki obruğun sekiz durağını gör', son: { title: 'Suyun açtığı çukur', text: 'Üstte tapınak, altta kilise, en dipte dere. İki obruğu da aynı su açtı.', kal: 'Obrukta kal' },
  hava: { sis: '#e3e9e0', yakin: 220, uzak: 2300, pozlama: 1.05 },
  ufuk: { sirt: [[2300, 190, '#93a593']], taban: -60, deniz: [[-1.1, 1.1]] },
  insan: [4, 4], ses: { freq: 300, gain: 0.1 },
};
export default yer;
