/** Ihlara Vadisi: metin ve görünüm. Model: scripts/blender/yerler/ihlara.py */
import type { Yer } from '../shared/yer/tur';

const BROSUR = { title: 'Kültür ve Turizm Bakanlığı: Ihlara Vadisi broşürü (PDF)', url: 'https://turkishmuseums.com/Uploads/M%C3%BCze/Dosya/96cc92a4-5265-48b9-a0c1-c553ee84bf68.pdf' };
const MUZE = { title: 'muze.gov.tr: Ihlara Vadisi Örenyeri', url: 'https://muze.gov.tr/muze-detay?SectionId=IH101&DistId=IH1' };

const yer: Yer = {
  id: 'ihlara', ad: 'Ihlara Vadisi', accent: '#3f7a4c', arka: '#dfe6d3',
  bas: { yaw: 0.25, pitch: 0.1 }, foto: {},
  duraklar: [
    { id: 'giris', name: 'Kanyonun dibi', kicker: '14 kilometre, yaklaşık 100–150 metre derin', at: [2.9, 66], reach: 5, mark: [0.6, 2.6, 66], source: BROSUR, text: 'Yukarıdaki düzlükten bakan biri vadiyi son ana kadar göremez. Gerçekte buraya 382 basamakla inilir. Vadinin eski adı Peristremma’dır; içinde su, gölge ve kolay oyulan kaya bir arada bulunur.' },
    { id: 'cay', name: 'Melendiz Çayı', kicker: 'Vadiyi açan su', at: [14.6, 50], reach: 4, mark: [20.2, 1.4, 52.4], source: BROSUR, text: 'Çay vadi boyunca otuza yakın kıvrım çizer. Suyun üstündeki çardaklar bugün de kullanılır: yürüyenler Belisırma’da ayağını suya uzatıp mola verir.' },
    { id: 'agacalti', name: 'Ağaçaltı Kilisesi', kicker: 'Dört kollu, ortası kubbeli', at: [-20.7, 34.9], y: 2.2, reach: 3.2, mark: [-20.7, 5.4, 34.9], source: BROSUR, text: 'Dört kol artı işareti gibi açılır; buna “serbest haç” planı denir. Ortada yüksek kasnaklı bir kubbe yükselir. Bugün içeri asıl kapıdan değil, yıkılmış apsisten girilir. Duvarlarda Doğum, Vaftiz ve Mısır’a kaçış sahneleri vardır.' },
    { id: 'kopru', name: 'Ahşap köprü', kicker: 'Karşı yamaca geçiş', at: [5.5, 3.5], y: 1.1, reach: 4, mark: [9.2, 2.1, 3.2], source: MUZE, text: 'Kiliseler iki yamaca dağılmıştır; köprüler onları bağlar. Söğütler ve kavaklar suya yakın durur. Yukarıdaki bozkırda neredeyse hiç ağaç yokken burası yemyeşildir.' },
    { id: 'yilanli', name: 'Yılanlı Kilise', kicker: 'Adı bir ceza sahnesinden', at: [40.1, 11.1], y: 2.4, reach: 3.2, mark: [35.9, 5.1, 11.7], source: BROSUR, text: 'Batı duvarında yılanların saldırdığı dört günahkâr kadın resmedilmiştir; kilisenin adı buradan gelir. Bu, Son Mahkeme sahnesinin bir parçasıdır; buradaki çizim temsilîdir. Resimlerin tarihi kesin değildir: 9. ile 12. yüzyıl arası önerilir.' },
    { id: 'tarama', name: 'Freskli kaya kilisesi', kicker: 'Duvarlar taramadan, birebir', at: [-46, -36], y: 2.8, reach: 3, mark: [-46, 5.6, -36], source: { title: 'Sketchfab: Ihlara kaya kilisesi (JaminWolfe, CC BY 4.0)', url: 'https://sketchfab.com/3d-models/ihlara-valley-rock-cut-church-6th-century-ce-8db8e4d054eb4dd199294da9469bf183' }, text: 'Bu oda gerçek kilisenin fotoğraflarla ölçülmüş kopyası. Tavanda büyük bir haç var; yanında, daire içinde İsa ve melekler. Yan duvarlarda havariler sıralanır. Yapıyı tarayan kişi kilisenin adını yazmamış.' },
    { id: 'sumbullu', name: 'Sümbüllü Manastırı', kicker: 'Kayada iki kat', at: [15.6, -54.1], y: 1.8, reach: 3.4, mark: [15.6, 4.8, -54.1], source: BROSUR, text: 'Altta kilise, üstte merdivenle çıkılan tonozlu bir salon var. Cephedeki kemerler süs değil yalnızca; dışarıdan bakana burasının sıradan bir mağara olmadığını anlatır. Vadide keşişler de köylüler de kayanın içinde yaşadı.' },
  ],
  giris: { kicker: 'Aksaray · Güzelyurt', title: 'Ihlara Vadisi', intro: 'Kanyonun dibinde bir çay, iki yanda kayaya oyulmuş kiliseler. Patikayı izle, köprüden geç, kapılardan içeri gir.', note: 'Gerçek vadi 14 km’dir; burada 170 metrelik bir bölümde toplandı ve duvarlar 55 metre yapıldı. Kiliselerin yeri ve ölçüsü temsilîdir. Freskli kilisenin içi JaminWolfe’un taramasıdır; öteki duvarlardaki fresk dokusu bu taramadan ve andrea.notarstefano’nun Göreme taramasından kesildi (CC BY 4.0), o kiliselerin kendi resimleri değildir.', cta: 'Vadiye in' },
  gorev: 'Kayadaki kiliseleri bul', son: { title: 'Vadinin sonuna geldin', text: 'Melendiz kayayı oydu, insanlar da onun açtığı duvarları. Vadide yüzden fazla oyma mekân sayılıyor.', kal: 'Gezmeye devam et' },
  hava: { sis: '#dfe8e4', yakin: 90, uzak: 900, pozlama: 1.05 },
  ufuk: { sirt: [[2300, 260, '#b3b9b0'], [1700, 170, '#a9ae97']], taban: 20 },
  insan: [4, 6], ses: { freq: 620, gain: 0.07 },
};
export default yer;
