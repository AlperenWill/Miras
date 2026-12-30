/** Varda Köprüsü: metin ve görünüm. Model: scripts/blender/yerler/varda_koprusu.py */
import type { Yer } from '../shared/yer/tur';

const STR = { title: 'Structurae: Varda Köprüsü', url: 'https://structurae.net/en/structures/varda-bridge' };
const VIK = { title: 'Vikipedi: Varda Köprüsü', url: 'https://tr.wikipedia.org/wiki/Varda_K%C3%B6pr%C3%BCs%C3%BC' };
const WIK = { title: 'Wikipedia: Varda Viaduct', url: 'https://en.wikipedia.org/wiki/Varda_Viaduct' };
const ANS = { title: 'Türkiye Turizm Ansiklopedisi: Varda (Alman) Köprüsü', url: 'http://turkiyeturizmansiklopedisi.com/varda-alman-koprusu' };

const yer: Yer = {
  id: 'varda-koprusu',
  ad: 'Varda Köprüsü',
  accent: '#6e5a34',
  arka: '#e9ece6',
  bas: { yaw: 0.45, pitch: -0.02 },
  foto: {},
  duraklar: [
    { id: 'teras', name: 'Seyir terası', kicker: 'Koca Köprü', at: [55.4, 103], reach: 6, mark: [16, 92, 0], source: VIK, text: 'Köylüler ona Koca Köprü, gezginler Alman Köprüsü diyor. 172 metre uzunluğunda ve en derin yerde yaklaşık 99 metre yüksekliğinde. Üzerinden hâlâ tren geçiyor.' },
    { id: 'tren', name: 'Kurbun içindeki tren', kicker: 'Düz değil, kavisli', at: [62.4, 66], reach: 7, mark: [30, 100, 0], source: STR, text: 'Köprü düz değil: demiryolu burada yaklaşık 1.200 metre yarıçaplı hafif bir kavisle dönüyor. Rayların bir yanı da biraz yüksek, böylece tren virajda dışa savrulmuyor. Gördüğün tren temsilî.' },
    { id: 'kemer', name: 'Küçük kemerlerin altı', kicker: 'On bir göz', at: [61, 6], reach: 7, mark: [61, 93, 0], source: STR, text: 'Köprünün on bir gözü var: üçü 30 metre, dördü 10, üçü 12, biri de 6 metre açıklığında. Büyük kemerler vadinin ortasını geçer, küçükler onları iki yamaca bağlar.' },
    { id: 'gecici', name: 'Geçici köprünün ayakları', kicker: 'Köprü için köprü', at: [35.4, -60], reach: 7, mark: [36, 66, -31], source: WIK, text: 'Çelik ve çimento Mersin’e gemiyle geliyor, buraya develerle taşınıyordu. Malzemeyi vadinin öbür yakasına geçirmek için yanına geçici bir köprü yapıldı. Onun taş ayaklarının bir bölümü duruyor.' },
    { id: 'buyuk', name: 'Büyük kemer', kicker: 'Yük nereye gider?', at: [28, 12], reach: 7, mark: [31, 84, 0], source: STR, text: 'Trenin ağırlığını kemer yanlara iter, ayaklar da toprağa indirir. Ayakların üstündeki küçük kemerli boşluklar köprüyü hafifletir; duvarın tamamı dolu olsaydı ayaklar daha çok yük taşırdı.' },
    { id: 'ayak', name: 'Dev ayağın dibi', kicker: 'İçinde merdiven var', at: [7, 5], reach: 7, mark: [16, 30, 3], source: VIK, text: 'Başını kaldır: ray neredeyse yüz metre yukarıda. Ayaklar aşağı indikçe genişliyor. Dört ayağın içinde bakım için merdiven var. Buradaki kapının yeri temsilî.' },
    { id: 'dere', name: 'Çakıt vadisi', kicker: 'Beş yılda bitti', at: [9, 27], reach: 7, mark: [-14, 70, 0], source: ANS, text: 'Köprü, İstanbul’u Bağdat’a bağlayacak demiryolu için 1907 ile 1912 arasında Alman mühendislerce yapıldı. İnşaatta 21 işçinin ve bir Alman mühendisin öldüğü anlatılır.' },
  ],
  giris: { kicker: 'Adana · Karaisalı', title: 'Varda Köprüsü', intro: 'Terastan köprüyü izle, sonra patikadan vadiye inip dev ayakların dibine kadar yürü.', note: 'Köprünün ölçüleri yayınlardan. Vadinin biçimi, patika ve tren temsilî. Rayların üstüne çıkılmıyor.', cta: 'Terasa geç' },
  gorev: 'Varda’nın yedi durağını gör',
  son: { title: 'Yüz metre aşağıda', text: 'Seyir terasından dere yatağına kadar köprüyü gezdin.', kal: 'Vadide kal' },
  hava: { sis: '#dce6ea', yakin: 280, uzak: 3400, pozlama: 1.0 },
  ufuk: { sirt: [[2900, 460, '#8fa3a4'], [3200, 760, '#abbabd']], taban: -200 },
  insan: [1, 2],
  ses: { freq: 340, gain: 0.12 },
};
export default yer;
