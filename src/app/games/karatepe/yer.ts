/** Karatepe-Aslantaş: metin ve görünüm. Model: scripts/blender/yerler/karatepe.py */
import type { Yer } from '../shared/yer/tur';

const CAM = { title: 'Halet Çambel: Karatepe-Aslantaş (DergiPark)', url: 'https://dergipark.org.tr/tr/download/article-file/1356618' };
const MUZ = { title: 'Türkiye Müzeleri: Karatepe-Aslantaş Açık Hava Müzesi', url: 'https://muze.gov.tr/muze-detay?DistId=MRK&SectionId=OKA02' };
const KOC = { title: 'Koç Üniversitesi: Karatepe-Aslantaş, Azativata’nın Kalesi', url: 'https://librarydigitalcollections.ku.edu.tr/dijital-sergiler/karatepe-aslantas-azativattanin-kalesi' };
const ARK = { title: 'Arkitektuel: Karatepe-Aslantaş Açık Hava Müzesi', url: 'https://www.arkitektuel.com/karatepe-aslantas-acik-hava-muzesi/' };
const ROT = { title: 'Ancient Routes Türkiye: Karatepe', url: 'https://ancientroutesturkiye.com/tr/karatepe' };
const DOS = { title: 'DÖSİM: Osmaniye', url: 'https://dosim.ktb.gov.tr/TR-321212/osmaniye.html' };

const yer: Yer = {
  id: 'karatepe',
  ad: 'Karatepe-Aslantaş',
  accent: '#6d4c3a',
  arka: '#ece6db',
  bas: { yaw: 0.32, pitch: 0.05 },
  foto: {},
  duraklar: [
    { id: 'muze', name: 'Müze binası', kicker: 'Ormanın içinde açık hava müzesi', at: [4, 61], reach: 7, mark: [10, 6, 58], source: ARK, text: 'Kabartmalar başka yere taşınmadı, bulundukları yerde korundu. Müze binası da brüt betondan, yani sıvasız ve boyasız betondan yapıldı. Binanın ölçüleri ve yeri burada temsilî.' },
    { id: 'guney', name: 'Güney Kapısı', kicker: 'Aslanların beklediği geçit', at: [-20, 36.4], reach: 7, mark: [-20, 6.4, 33], source: CAM, text: 'Kale MÖ 8. yüzyılda Azativata tarafından kuruldu. Kapıdan önce iki kule arasındaki dar geçitten, sonra iki yana açılan odalardan geçilir. Kapıyı taş aslanlar bekler.' },
    { id: 'sacak', name: 'Beton saçaklar', kicker: 'Taşların üstüne ilk modern çatı', at: [-20, 27], reach: 6, mark: [-20, 9.8, 23], source: ARK, text: 'Kabartmaları yağmurdan koruyan saçakları Turgut Cansever tasarladı, Nail Çakırhan yaptı. Türkiye’nin ilk başarılı brüt beton örneklerinden sayılıyor. Buradaki eğim ve dikme sayısı temsilî.' },
    { id: 'solen', name: 'Şölen kabartması', kicker: 'Sofra, müzik ve hizmetkârlar', at: [-23.6, 23.8], reach: 6, mark: [-26.8, 5.6, 23.8], source: MUZ, text: 'Kabartmalarda sofrada oturan bir bey, ona yiyecek taşıyanlar ve çalgıcılar görülür. Başka taşlarda av, savaş, gemi ve boğa sahneleri var. Buradaki kabartmalar sadeleştirildi, sıraları temsilî.' },
    { id: 'tanri', name: 'Fırtına Tanrısı', kicker: 'İki boğanın üstünde', at: [-21.8, 12.2], reach: 7, mark: [-24.6, 7.8, 14.6], source: KOC, text: 'Güney Kapısı’nın iç tarafında, çift boğalı bir taş altlık üstünde Fırtına Tanrısı’nın heykeli duruyor. Heykel parçalardan birleştirildi. Yüzü ve giysisindeki şeritler burada temsilî.' },
    { id: 'gol', name: 'Baraj gölü', kicker: 'Aslantaş’ın suyu', at: [51, -14], reach: 7, mark: [58, 4.4, -14], source: DOS, text: 'Kale bir orman tepesinde. Doğusundaki vadiyi bugün Aslantaş Baraj Gölü dolduruyor. Çevresi 1958’de milli park oldu. Göle bakan bu düzlük burada temsilî.' },
    { id: 'kuzey', name: 'Kuzey Kapısı', kicker: 'Kalenin ikinci girişi', at: [30, -47.4], reach: 7, mark: [30, 6.6, -51], source: CAM, text: 'Kuzeydoğudaki kapı da aynı düzende: geçit, iki yan oda ve bazalt altlıklara dizilmiş kabartmalı taşlar. Taşların yaklaşık yarısı kırık bulundu ve burada birleştirildi.' },
    { id: 'yazit', name: 'İki dilli yazıt', kicker: 'Hiyeroglifin anahtarı', at: [30, -57.6], reach: 7, mark: [32.6, 5.2, -58.4], source: ROT, text: 'Aynı metin bir yanda Fenike harfleriyle, öbür yanda Luvi hiyeroglifleriyle yazılı. Fenikece okunabildiği için hiyeroglifin çözülmesine çok yardım etti. Buradaki işaretler temsilî, okunmaz.' },
    { id: 'kilim', name: 'Karatepe kilimi', kicker: 'Kök boyalı dokuma', at: [19, 53], reach: 7, mark: [19.2, 3.4, 49.8], source: CAM, text: 'Kazı ekibi köyde okul ve sağlık yeri açılmasına önayak oldu. Karatepe kiliminin doğal boyalarla dokunması da yeniden canlandırıldı. Buradaki sergi ve desenler temsilî.' },
  ],
  giris: { kicker: 'Osmaniye · Kadirli', title: 'Karatepe-Aslantaş', intro: 'Çamların arasından kapılara yürü, taşlardaki sahneleri ve iki dilli yazıtı bul.', note: 'Kapı planı yayınlardan. Kabartmalar sadeleştirildi, iki kapının arası kısaltıldı.', cta: 'Kapıya yürü' },
  gorev: 'Karatepe’nin dokuz durağını gör',
  son: { title: 'Taşa yazılan kale', text: 'Aslanlı kapılardan iki dilli yazıta kadar Karatepe’yi gezdin.', kal: 'Kalede kal' },
  hava: { sis: '#dbe4e4', yakin: 260, uzak: 3200, pozlama: 1.05 },
  ufuk: { sirt: [[3000, 240, '#93a69c'], [3300, 460, '#b0bfbb']], taban: -160 },
  insan: [2, 3],
  ses: { freq: 300, gain: 0.1 },
};
export default yer;
