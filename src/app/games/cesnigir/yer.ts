/** Çeşnigir Köprüsü: metin ve görünüm. Model: scripts/blender/yerler/cesnigir.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'KÜRE Ansiklopedi: Çeşnigir Köprüsü', url: 'https://kureansiklopedi.com/tr/detay/cesnigir-koprusu-7f5c9' };
const K2 = { title: 'Kanal23: Selçuklular’dan kalma Çeşnigir Köprüsü', url: 'https://www.kanal23.com/haber/kultur-sanat/selcuklulardan-kalma-cesnigir-koprusu-turistlerin-ilgisini-cekiyor-38oXPzqt' };

const yer: Yer = {
  id: 'cesnigir', ad: 'Çeşnigir Köprüsü', accent: '#8a6a3e', arka: '#e9e6da',
  bas: { yaw: -1.15, pitch: 0.02 }, foto: {},
  duraklar: [
    { id: 'ad', name: 'Selçuklu köprüsü', kicker: 'Kızılırmak', at: [-73.4, 13.6], reach: 6, mark: [-60, 6.4, 2], source: K1, text: 'Kızılırmak’ı aşan bu taş köprü Selçuklu döneminden, 13. yüzyıldan kalmadır. Yaklaşık 110 metre uzunluğunda, 6 metre genişliğindedir.' },
    { id: 'gozler', name: 'On iki göz', kicker: 'Kemerler', at: [-57, 17], reach: 6, mark: [-26, 3.4, 3.1], source: K1, text: 'Köprünün on iki gözü vardır. Dokuzu suyun üstünde sıralanır. Üçü ise ayakların üstünde, yukarıdadır: ırmak kabarınca suyun bir kısmı oradan geçer, gövdeye binen yük azalır. (Gözlerin ana açıklık dışındaki ölçüleri temsilîdir.)' },
    { id: 'alt', name: 'Kemerin altı', kicker: 'Taş örgü', at: [-47.2, 1], reach: 4, mark: [-47.2, 3.6, 0], source: K1, text: 'Kemer sivridir; tepesi hafif uçlu iner. Taşlar birbirini sıkıştırdığı için kemer kendi ağırlığıyla ayakta durur. (Taş boyları ve örgü temsilîdir.)' },
    { id: 'yol', name: 'Kervan yolu', kicker: 'Köprünün üstü', at: [-25, 0], reach: 5, mark: [-10, 9.4, 0], source: K1, text: 'Yol, ana göze doğru yükselir, sonra karşı kıyıya iner. Altı metrelik genişlik yüklü hayvanların ve arabaların geçişine yeter. (Yolun eğimi temsilîdir.)' },
    { id: 'ana', name: 'Ana göz', kicker: '18,60 metre', at: [12.3, 0], reach: 5, mark: [12.3, 11.6, 3.1], source: K1, text: 'Tam altında köprünün en geniş gözü var. Açıklığı 18,60 metre. Irmağın asıl akışı buradan geçer.' },
    { id: 'kaya', name: 'Karşı kıyı', kicker: 'Köprüköy', at: [63, -17], reach: 5, mark: [12, 6, -3], source: K2, text: 'Kıyıda bugün seyir terasları ve çay bahçeleri var; ırmakta kano, çevrede bisiklet turu yapılıyor. Yakınında Hitit, Frig ve Roma dönemlerinden izler de bulunuyor.' },
  ],
  giris: { kicker: 'Kırıkkale · Köprüköy', title: 'Çeşnigir Köprüsü', intro: 'Kıyıdan köprüye bak, kemerin altına in, sonra taş yoldan karşıya geç.', note: 'Uzunluk, genişlik, göz sayısı ve ana açıklık kaynaktan alındı. Öteki gözlerin ölçüsü, kıyı ve çevre temsilîdir.', cta: 'Kıyıya in' },
  gorev: 'Köprüyü baştan sona gez', son: { title: 'Karşıya geçtin', text: 'Sekiz yüzyıldır aynı ırmağın üstünde. Su değişiyor, yolcular değişiyor, kemer duruyor.', kal: 'Kıyıda kal' },
  hava: { sis: '#dde6e6', yakin: 180, uzak: 1900, pozlama: 1 },
  ufuk: { sirt: [[2000, 190, '#a4a48c']], taban: -3 },
  insan: [6, 8], ses: { freq: 230, gain: 0.07 },
};
export default yer;
