/** Hattuşa: metin ve görünüm. Model: scripts/blender/yerler/hattusa.py */
import type { Yer } from '../shared/yer/tur';
import { PHOTOS } from './photos';

const KAPI = { title: 'Madain Project: Gates of Ancient Hattusa', url: 'https://madainproject.com/gates_of_ancient_hattusa' };
const VIKI = { title: 'Vikipedi: Hattuşaş', url: 'https://tr.wikipedia.org/wiki/Hattu%C5%9Fa%C5%9F' };
const YAZ = { title: 'Vikipedi: Yazılıkaya', url: 'https://tr.wikipedia.org/wiki/Yaz%C4%B1l%C4%B1kaya' };

const yer: Yer = {
  id: 'hattusa', ad: 'Hattuşa', accent: '#8b6a2f', arka: '#ece5d2',
  bas: { yaw: 0.05, pitch: 0.06 }, foto: { aslan: undefined, kral: PHOTOS.kral, odaA: PHOTOS.alay },
  duraklar: [
    { id: 'sur', name: 'Kerpiç sur', kicker: 'Yeniden kurulan parça', at: [30, 48], reach: 8, mark: [38, 6, 41], source: VIKI, text: 'Hitit surlarının üstü kerpiçti ve çoktan eridi. Kazı ekibi 2003–2005 arasında 65 metrelik bir bölümü eski yöntemlerle yeniden kurdu. Üçgen dendanların biçimi, o çağdan kalan pişmiş toprak kule modellerinden bilinir.' },
    { id: 'tapinak', name: 'Büyük Tapınak', kicker: 'Fırtına Tanrısı’nın evi', at: [0, 20], reach: 4, mark: [0, 1.6, 12], source: VIKI, text: 'Bugün yalnız temelleri görünüyor. Ortadaki kutsal bölümün çevresini dar uzun depolar sarar; içlerinde yarıya kadar toprağa gömülü dev küpler vardı. Tapınak aynı zamanda büyük bir ambar ve işyeriydi.' },
    { id: 'yesiltas', name: 'Yeşil taş', kicker: 'Ne işe yaradığı bilinmiyor', at: [9.3, 13.2], reach: 2.6, mark: [9.3, 1.1, 15.4], source: VIKI, text: 'Tapınağın bir odasında duran, kenarları düzgün, yeşil bir taş küp. Çevre köylerde “dilek taşı” denir. Neden burada olduğunu ve neye yaradığını kesin bilen yok.' },
    { id: 'aslan', name: 'Aslanlı Kapı', kicker: 'Kötülüğü uzak tutan bakış', at: [80.3, -35.9], reach: 6.5, mark: [76.6, 4, -34.3], source: KAPI, text: 'Dev sövelerden, dışarı doğru uzanan iki aslan çıkar. Ağızları açık, göz çukurları bir zamanlar kakmalıydı. Kapının 3 metreyi biraz aşan geçidi yukarıda oval bir kemerle birleşiyordu; kemerin tepesi bugün yok.' },
    { id: 'yerkapi', name: 'Sfenksli Kapı', kicker: 'Kentin en yüksek yeri', at: [0, -70], y: 17.05, reach: 5, mark: [-2.3, 21.4, -72.3], source: KAPI, text: 'Yerkapı setinin tepesindesin. Kapıyı aslan gövdeli, insan başlı sfenksler koruyordu. Özgün parçalardan ikisi Boğazkale Müzesi’ndedir; burada gördüğün kabartmalar yeniden modellenmiştir.' },
    { id: 'tunel', name: 'Tünel', kicker: 'Setin altından geçiş', at: [0, -84], y: 5.2, reach: 5, mark: [0, 7, -86], source: VIKI, text: 'Setin altını boydan boya geçen bu taş tünel gerçekte yaklaşık 71 metredir. Taşlar yukarı doğru birbirine yaklaşarak tavanı oluşturur; harç yoktur. Kuşatmada gizli çıkış olamayacak kadar belirgindi, törenlerde kullanılmış olabilir.' },
    { id: 'merdiven', name: 'Taş kaplı yamaç', kicker: 'Dışarıdan Yerkapı', at: [31.9, -103.2], reach: 7, mark: [30, 9, -99], source: VIKI, text: 'Dışarıdan bakınca set, kesik bir piramidi andırır. Yüzü taşla kaplanmış, iki ucuna dik merdivenler yapılmıştır. Savunmadan çok, gelene kentin gücünü göstermek için düşünüldüğü sanılır.' },
    { id: 'kral', name: 'Kral Kapısı', kicker: 'Aslında bir tanrı', at: [-63.6, -25.7], reach: 5, mark: [-67.3, 4, -27.4], source: KAPI, text: 'Kapının kente bakan yüzünde 2,25 metrelik bir savaşçı durur: sivri miğfer, balta, kısa kılıç. İlk görenler onu kral sandı, ad öyle kaldı. Bugün bir koruyucu tanrı olduğu kabul edilir. Özgün taş Ankara’da, Anadolu Medeniyetleri Müzesi’ndedir.' },
    { id: 'odaA', name: 'Yazılıkaya, büyük oda', kicker: 'Tanrılar alayı', at: [-59.3, 31.1], reach: 5, mark: [-55, 3, 26.6], source: YAZ, text: 'Üstü açık bir kaya tapınağı. Solda tanrılar, sağda tanrıçalar yürür; iki alay karşıda buluşur: Fırtına Tanrısı Teşup ile eşi Hepat. Altmışı aşkın figürün hepsi değil, sadeleştirilmiş bir bölümü işlendi.' },
    { id: 'odaB', name: 'Yazılıkaya, küçük oda', kicker: 'On iki tanrı', at: [-52.7, 38.6], reach: 4, mark: [-51.6, 2.4, 37], source: YAZ, text: 'Dar geçitte on iki tanrı, orak biçimli kılıçlarıyla koşar adım ilerler. Karşılarında tanrı Şarruma, kral IV. Tuthaliya’yı kolunun altına almıştır. Odanın kralın anısına yapıldığı düşünülür.' },
  ],
  giris: { kicker: 'Çorum · Boğazkale · MÖ 1650–1200', title: 'Hattuşa', intro: 'Hititler bin yıl unutulan bir imparatorluktu; başkentleri buradaydı. Tapınağın temellerinden geç, tepeye çık, tünelden surun dışına in. En sonda, kayaların arasında tanrılar seni bekliyor.', note: 'Kent gerçekte kilometrelerce yayılır ve Yazılıkaya yaklaşık 2 km uzaktadır; burada yapılar yürünebilsin diye birbirine yaklaştırıldı. Aslanlı Kapı geçidi ile Kral Kapısı kabartması kaynaklardaki ölçülerdedir; kabartmalar sadeleştirilmiş yeniden modellerdir, tarama değildir.', cta: 'Yürümeye başla' },
  gorev: 'Hititlerin izlerini bul', son: { title: 'Başkenti dolaştın', text: 'Bir tapınak, üç kapı, bir tünel ve kayadaki tanrılar. Bu kentin kilden arşivi, bilinen en eski yazılı barış antlaşmalarından birini de saklıyordu.', kal: 'Gezmeye devam et' },
  hava: { sis: '#e2e2d6', yakin: 180, uzak: 1700, pozlama: 0.95 },
  ufuk: { sirt: [[2100, 260, '#b9bdb4'], [1500, 150, '#aaa98f']], taban: -20 },
  insan: [5, 5], ses: { freq: 420, gain: 0.05 },
};
export default yer;
