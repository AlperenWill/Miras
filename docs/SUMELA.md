# Sümela Manastırı — "Kayadaki Manastır"

Kod: `src/app/games/sumela/`
- `site.ts`: yollar, avlu, kilise, su kemeri, yürüme yüzeyi, arazi ve duraklar. Saf veridir, test edilir (`tests/sumela.test.ts`).
- `SumelaModels.tsx`: sahne (tarama, modeller, arazi, orman, sis).
- `SumelaGame.tsx`: oyun yöneticisi. Öteki yeni oyunlarla aynı ortak arayüzü kullanır.

## Oyun
Oyuncu orman patikasından tırmanır, su kemerinin yanındaki uzun merdiveni çıkar, kapıdan sahanlığa girer, avluya iner ve kaya kilisesinin içine yürür. Geçiş ekranı yoktur. 8 ayrıntı: su kemeri, Altındere Vadisi, terk edilişi, kutsal su, kuruluş rivayeti, restorasyon, dış duvardaki freskler, kaya kilisesi.

## Yapım zinciri
1. `npx vite-node scripts/blender/dump-sumela.ts > plan.json`: plan `site.ts`'ten okunur.
2. `scripts/blender/sumela_tarama.py`: GeopilotXYZ'nin taramasını (CC BY 4.0, `docs/TARAMALAR.md`) metreye çevirir, brandaları ve avluyu çıkarır, 154 bin üçgene indirir.
3. `scripts/sumela_fresk.cjs`, `scripts/sumela_doku.py`: freskler (kendi çizimimiz, yıpratılmış) ve taş dokuları.
4. `scripts/blender/sumela_yapi.py`: önce `kaya` (komşu kayalık), sonra `pisir avlu`, `pisir dogu` ve `pisir yol` (modeller + ışık haritası). `bak` denetim görüntüsü verir.
   - `scripts/blender/sumela_kes.py`: `pisir` adımından önce `tarama-yakin.glb` içinden avlunun doğusundaki yapıları çıkarır; yerlerine `dogu` modeli gelir.
5. `scripts/blender/sumela_agac_model.py`, `scripts/sumela_agac_atlas.py`: ladin, kayın, eğrelti.
6. `scripts/sumela_paket.py`: hepsini `public/sumela/` altına yazar.

## Kaynaklarda bulunanlar
- **Kuruluş:** Rivayete göre MS 386'da Atinalı keşişler Barnabas ve Sophronios kurdu. Semavi Eyice bu efsanenin sağlam bir dayanağı olmadığını belirtiyor. [Belleten](https://www.belleten.gov.tr/tam-metin/3260/tur), [Wikipedia](https://en.wikipedia.org/wiki/Sumela_Monastery)
- **Konum:** Altındere Vadisi ormanlarının yaklaşık 300 m yukarısında, Karadağ'ın kaya yüzünde. [TRT World](https://www.trtworld.com/article/12757391)
  - Bazı kaynaklar denizden yüksekliği 1.150–1.200 m veriyor; bu, vadiden yükseklik değil, rakım.
- **Terk:** 1923'te terk edildi. [Wikipedia](https://en.wikipedia.org/wiki/Sumela_Monastery)
- **Freskler:** Şapeldekilerin çoğu 18. yüzyıl başına tarihleniyor; üç katman var, en alttaki en nitelikli. Restorasyonda "Son Akşam Yemeği" sahnesi ortaya çıktı. [NTV](https://www.ntv.com.tr/n-life/gezi/galeri-sumela-manastirinin-freskleri-restorasyonla-gun-yuzune-cikariliyor,u9BwjydWNEObzCgb3F0CbA)
- **Restorasyon:**
  - Artan kaya düşmeleri nedeniyle 2015'te kapatıldı.
  - 4 bin ton kaya temizlendi, kaya kütleleri sağlamlaştırıldı, 300 m yürüyüş yolu yenilendi.
  - Su kemerleri, giriş ve merdivenler onarıldı.
  - 28 Temmuz 2020'de kısmen, 1 Temmuz 2021'de iç avluyla birlikte yeniden açıldı.

  [Anadolu Ajansı](https://aa.com.tr/en/culture/turkey-reopens-sumela-monastery-after-5-year-massive-restoration/2291792), [Daily Sabah](https://www.dailysabah.com/turkey/sumela-monastery-in-turkeys-trabzon-reopened-after-5-year-restoration/news)

Not: Sayfalar çalışma ortamından açılamadı; bilgiler arama sonuçlarındaki özetlerden alındı. Kaynaklarda restorasyon ve açılış tarihleri birbirini tam tutmuyor.

## Neyin kaynağı ne
- **Taramadan:** vadiye bakan cephe, teraslar, sağdaki yapılar, kayalık ve yerleşim.
- **Fotoğraflara göre modellendi:** avlu, kaya kilisesinin cephesi ve şapel çıkması, çeşme, sol sıradaki yapılar, kapı, merdivenler, su kemeri. Taramada bu bölümü restorasyon brandaları kapatıyordu.
- **Tarama planına göre modellendi:** avlunun doğusundaki yapılar (`dogu.glb`). Tarama yakından erimiş görünüyordu ve şantiye hâlindeydi. Yerleri ve yaklaşık yükseklikleri taramadan okundu; duvar örgüsü, kapı, pencere, çatı ve bacalar temsilîdir, fotoğrafla doğrulanmadı.
- **Kestirim:** ölçek (kat aralığı ~3 m olacak biçimde seçildi) ve buna bağlı bütün uzunluklar.
- **Temsilî:** fresk sahneleri (kendi çizimimiz; gerçek sahnelerin yeri ve sırası değildir), kilisenin iç düzeni ve eşyası, patikanın biçimi, vadinin derinliği (~250 m), taramanın iki yanındaki kayalık, ağaçların yeri.
