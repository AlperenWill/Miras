# Ayasofya — "Işığın ve Taşın Dansı"

Adres: `/oyun/ayasofya`. 3D haritada Ayasofya kartındaki **🕌 Ayasofya: Işığın ve Taşın Dansı** düğmesiyle de açılır.
Bağımsız oyun; kodu ayrı bir parça olarak yalnızca bu sayfada indirilir (~54 KB, gzip ~21 KB). Serbest kamera yok.

## Önce dürüst bir not: "Fable 5.2" bir oyun motoru değil
İstekte Fable 5.2'nin sahne/asset API'leri, Nanite benzeri geometri sıkıştırması ve "50M+ poligonu 5 MB'a sığdırma" özelliği isteniyordu.
Fable 5.2 bu kodu yazan yapay zekâ modelinin adıdır; böyle bir motoru, komutu ya da API'si yoktur. Uydurma API yazmak yerine oyun,
projedeki diğer oyunlarla aynı gerçek teknolojiyle yapıldı: **React Three Fiber + drei + three.js + postprocessing**. Buna bağlı olarak:
- **Lazer tarama / fotogrametri verisi yok.** CyArk/ICOMOS verisine bu ortamdan erişilemiyor ve lisansı ayrıca gerekir. Yapı, yayımlanmış
  yaklaşık ölçülerden **prosedürel** olarak kuruldu (1 birim = 1 m). "1:1" yalnızca ana ölçüler için geçerlidir; ayrıntılar stilizedir.
- **Blender/Maya export, doku bake ve LOD betiği yok**, çünkü dışarıdan model/doku dosyası yok (varlık boyutu 0 MB). Gerçek bir model
  eklenirse önerilen hat aşağıda "Gerçek model eklenirse" bölümünde.
- **Fotogerçekçi değil.** PBR malzemeler, gerçek zamanlı ışık ve post-processing var; ama sonuç stilize bir canlandırmadır.
- **Mozaik panoları özgün eserlerin kopyası değildir**; kompozisyonu anımsatan basit çizimlerdir. Hat levhalarının yazısı yeniden üretilmedi.
- **Ezan ve ilahi sentezlenmedi.** Dini okuyuşları taklit etmek yerine mihrap önünde yalnızca ışık odaklanır; "müzik" seçeneği sentez bir dem sesidir.

## Dosya yapısı
```
src/app/games/ayasofya/
  HagiaSophiaGame.tsx  ana yönetici: serbest yürüyüş, birinci şahıs kamera, rehber Elif Hoca, inceleme, göz uyumu, kalite, post-processing, arayüz
  walk.ts              yürünebilir alan (zemin + güney galeri), rampa, rehber turu, figürler, kamera çarpışması (saf, test edilir)
  Outside.tsx          dış mekân: avlu, dış narteks revakı, payandalar, pencereli kasnak + kubbe, şerefeli minareler, şadırvan, bahçe
  Interior.tsx         iç kabuk (v6, sıfırdan): iki katlı kemerli arkadlar, geri çekilmiş timpanon, dört eksedra, ayaklar,
                       mermer kaplama + aşı boyası bantları, galeri döşemesi/tavanı, kubbe, madalyon, pandantif serafimleri, yarım kubbeler
  archWall.ts          yol (doğru/yay) boyunca kemer açıklıklı kalın duvar üreticisi; kemerli cam paneli
  ornament.ts          tuval dokuları: mermer kaplama panoları, aşı boyası, hat levhaları, kubbe madalyonu, serafim
  HagiaScene.tsx       galeri dış pencereleri, sütunlar, pencereler, ışık huzmeleri, mozaik panoları (doku akışı),
                       hat levhaları, mihrap, minber, omphalion, ölçek figürleri, ışıklar
  materials.ts         altın mozaik shader'ı, prosedürel mermerler (yeşil Tesalya, porfir, beyaz), pano çizimleri
  hagia.ts             ölçüler, güneş, pencereler, huzme hesabı, bölgeler, pozlama, ilgi noktaları (saf, test edilir)
  AudioManager.ts      bölgeye göre yankı (akustik), ortam sesi, adım, isteğe bağlı sentez müzik
src/app/pages/AyasofyaPage.tsx · tests/ayasofya.test.ts
```

## Ölçek ve mimari
Kubbe çapı ~31 m (kaynaklarda 31–32), tepe ~55,6 m, kubbe eteğinde 40 pencere; kubbe kasnağı 41,5 m; pandantifler yarıçapı R·√2 olan
kürenin parçasıdır (köşede kemer üzengisine, üstte kasnağa oturur — testte doğrulanır). Doğu ve batıda yarım kubbeler, doğuda apsis,
kuzey–güneyde pencereli timpanon duvarları, iki katlı yan nefler ve galeriler, batıda alçak ve karanlık narteks.
Mihrap apsisin ekseninden güneye kaydırılmış ve kıbleye çevrilidir. Ölçek için zeminde 1,70 m boyunda 14 ziyaretçi figürü durur.
Modelde 56 sütun var; gerçek yapıda yaygın olarak 107 sütun sayılır (bu sayı bu çalışmada kaynakla doğrulanmadı).

## Oynanış: serbest yürüyüş + rehber (v5)
- **Serbest yürüyüş:** joystick (mobil) / WASD (masaüstü), Shift ile koşma; hız 3,5 m/sn. Ray sistemi kaldırıldı.
- **Üçüncü şahıs kamera:** sürükleyerek çevrilir; yukarı sürükleyince bakış yükselir (kubbe görülür). İki parmak / tekerlek ile yakınlaşır. Duvarların, narteks tavanının ve galeri döşemesinin içine girmez.
- **Rehber Elif Hoca** (kurgusal sanat tarihçisi) on duraklık turu yönetir: avlu → narteks → kubbe altı → ayaklar ve pandantifler → omphalion → sütunlar → mihrap ve minber → rampa → Deisis → Zoe ve Komnenos. Durağa yürür, oyuncu geride kalırsa bekler, yanına gelince anlatır (daktilo yazısı + açılıp kapanabilen sesli okuma). Galeri katına rampa kapısından birlikte geçerler. Oyuncu galeriye önden çıkmışsa rampa durağı atlanır. Yol bulma Topkapı ile ortaktır (`shared/nav.ts`).
- **İncele:** yakındaki ilgi noktası için düğme çıkar (F). Kamera hedefe döner; uzaktaki hedefte (kubbe, apsis mozaiği) görüş açısı daralır.
- **Göz uyumu** korunur: narteksten nefe geçince ~2 sn kamaşma.
- **Figürler:** Kız Kulesi iskeletli karakteri. Avluda, nefte ve galeride ziyaretçiler (bazıları başörtülü), görevliler ve mihrap yakınında bir imam. Duranlar, sohbet edenler ve döngüsel yolda yürüyenler var (`shared/Crowd.tsx`). Eski tek parça ölçek figürleri kaldırıldı.

## Işık ve malzeme
- **Huzmeler (god rays):** güneşe bakan her pencereden (40 kubbe + 24 timpanon) güneş yönünde bir huzme; nef sınırında ya da zeminde biter;
  zemine düştüğü yerde ışık havuzu. Hepsi 2 InstancedMesh; saat değişince matrisler yeniden hesaplanır. Havada 900 toz zerresi.
  Bu, gerçek ışın yürütmeli hacimsel ışık değil, toplamalı (additive) geometriyle taklittir.
- **Altın mozaik shader'ı:** UV tessera ızgarasına bölünür; her taşın normali hücreye özgü rastgele bir eğimle bozulur, pürüzlülüğü
  0,18–0,5 arasında değişir, derzler metalik değildir. Böylece bakış açısı değişince farklı taşlar parlar. Uzaklıkla ayrıntı düz altına karışır (LOD).
- **Mermer:** tür başına 512² prosedürel doku + normal haritası; damarlar tam sayı frekanslı bozulmuş sinüslerle (dikişsiz).
- **Ortam haritası:** dosya değil; sahnede üretilir (drei `Environment` + `Lightformer`), saatle değişir.
- **Post-processing:** bloom (pencereler ve altın parıltıları), yüksek kademede N8AO ortam kapatma, ACES ton eşleme, vinyet.
  Pozlama ton eşlemeden önce ayrı bir efektle uygulanır.

## Uyarlanabilir kalite
| | düşük | orta | yüksek |
|---|---|---|---|
| Bloom / AO | yok / yok | var / yok | var / var |
| Gölge (sütun, figür) | yok | var | var |
| Tessera ayrıntısı, toz | yok | var | var |
| DPR | 1 | 1–1,5 | 1–2 |
| Pano dokusu (yaklaşınca) | 512 | 1024 | 1024 |
Başlangıç kademesi cihazdan tahmin edilir; `PerformanceMonitor` kare hızı düşünce bir kademe indirir. `?q=low|medium|high` sabitler.
**Pil < %20** (şarjda değilse): huzmeler ve dinamik gölge kapanır, düşük profile geçilir. **Doku akışı:** mozaik panoları 256 px ile başlar,
kamera 16 m'den yakına gelince yüksek çözünürlüğü üretilir. **Aşamalı yükleme:** kabuk → sütunlar/galeriler → ayrıntılar; yükleme çubuğu.
**Instancing:** sütun gövdeleri tür başına 1, başlık/kaideler 1, 64 pencere 1, huzmeler 1, havuzlar 1, figürler 1 çizim çağrısı.

## Ses
Bölgeye göre yankı: nef 7 sn, apsis 4 sn, galeri 1,8 sn, narteks 2,6 sn; bölge değişince çapraz geçer. Adım sesleri ve uzaktan fısıltılar
o bölgenin yankısına gider. Ortam: hafif rüzgâr, şehir uğultusu, narteks yakınında su sesi. Müzik isteğe bağlı ve varsayılan kapalı.

## Şanlıurfa ile tutarlılık
| | Şanlıurfa | Ayasofya |
|---|---|---|
| Bağımsız oyun, şiddetsiz keşif | ✓ | ✓ |
| Kamera | birinci şahıs, serbest bakış | birinci şahıs, serbest yürüyüş (v6) |
| Görsel | düz renkli low-poly, post-processing yok | PBR, ortam haritası, bloom/AO, dinamik güneş |
| Etkileşim | E / el düğmesi | E: konuş / incele / rampa; rehber E ile anlatır |
| Yükleme | Three.js CDN'den | uygulama içinde, aşamalı |
Görsel düzey Şanlıurfa'nın üstünde; üslup (stilize figürler, Türkçe arayüz, sakin tempo) aynı ailede kalır.

## Gerçek model eklenirse (öneri; bu depoda uygulanmadı)
1. Blender'dan glTF 2.0 (GLB): +Y yukarı, metre; malzemeler Principled BSDF → metalik/pürüzlülük.
2. `gltf-transform`: `weld` → `simplify` (meshopt) → `meshopt` sıkıştırma; dokular KTX2 (`etc1s` renk, `uastc` normal).
3. LOD: 3 seviye (yakın / orta / uzak), drei `<Detailed>` ile; panolar ayrı dosyalar, yaklaşınca `useGLTF.preload`.
4. Gerçekçi hedef: mobilde toplam 5–8 MB ve birkaç yüz bin üçgen. 50 milyon poligon tarayıcıda 5 MB'a sığmaz.

## Test ölçütleri (gerçek cihazda — henüz ÖLÇÜLMEDİ)
Geliştirme ortamında yalnızca ekran kartsız tarayıcıda (swiftshader) işlevsel test yapıldı.
- [ ] iPhone 12, orta kademe: ana nefte 45+ FPS (30 sn otomatik tur); bloom açık
- [ ] Samsung A54, orta kademe: 30+ FPS; düşerse PerformanceMonitor düşük kademeye indiriyor
- [ ] Düşük kademede bloom/gölge/toz kapalı ve görüntü hâlâ okunur
- [ ] Narteks → nef geçişinde kamaşma ~2 sn sürüp uyum sağlıyor
- [ ] Saat kaydırıcısı: huzmeler ve pencere parlaklığı yön değiştiriyor
- [ ] Galeri panolarına yaklaşınca doku netleşiyor; taşlar tek tek seçiliyor
- [ ] Pil < %20: huzmeler ve gölgeler kapanıyor
- [ ] Kulaklıkla: nef ve galeri yankısı belirgin biçimde farklı

## Kaynaklar
- [Britannica — Hagia Sophia: Architecture](https://www.britannica.com/topic/Hagia-Sophia/Architecture)
- [World History Encyclopedia — Hagia Sophia](https://www.worldhistory.org/Hagia_Sophia/)
- [Live Science — Hagia Sophia: Facts, History & Architecture](https://www.livescience.com/27574-hagia-sophia.html)
- [UNESCO — Historic Areas of Istanbul](https://whc.unesco.org/en/list/356/)
- [hagiasophia.com — Deesis Mosaic](https://www.hagiasophia.com/hagia-sophia-mosaics) · [Comnenus Mosaic](https://www.hagiasophia.com/comnenus)
- [University of Utah, Marriott Library — South gallery imperial portrait mosaics](https://collections.lib.utah.edu/ark:/87278/s62n8fht)

Doğrulanamayanlar: hat levhalarının çapı ve hattatı, toplam sütun sayısı (107), minberin kesin tarihi. Deisis'in tarihi kaynaklarda tartışmalıdır.

## v3 düzeltmeleri
- **Kamera:** dikey eksen tersti (aşağı sürükleyince yukarı bakıyordu) ve sınırda birikip takılıyordu; düzeltildi. Hassasiyet 0,8×.
  İstenen "pitch −45°…−90°" sınırı uygulanmadı: kamerayı yalnızca yere baktırır, kubbe görülemezdi; sınır −40°…+80° kaldı.
- **Doku netliği:** tüm dokularda anizotropi 16 ve mipmap; mermer orta/yüksek kademede 1024 px. Doku dosyası olmadığı için Blender UV adımı yok.
- **Dış mekân:** avlu, batı cephesi ve kapı, dıştan kurşun kubbeler, 4 minare, şadırvan, instanced ağaç ve çit. Zemin rayı avludan başlar;
  avlu ↔ iç geçişinde arka plan ve sis yoğunluğu anında değişir. GLB yok, hepsi prosedürel.
- **Figürler:** kapsül yerine bacak/gövde/kol/baş/el parçalı figürler (kişi başı ~330 üçgen, 2 InstancedMesh) ve bekleme salınımı.
  Mixamo modeli indirilemediği için kullanılmadı; yürüme animasyonu yok (figürler yerinde durur).
- **Merdiven:** modelde merdiven yok; galeriye geçiş kararma ile yapılır (gerçek yapıda da galeriye rampa ile çıkılır). Bu madde uygulanmadı.
- **Kubbe bezemesi:** ana kubbede 40 kaburga, etek ve tepe kuşakları, zikzak bordür, tepe madalyonu; yarım kubbelerde 14 kaburga.
  Desen shader'da üretilir (doku yok); düşük kademede kapalıdır.

## v4: "Turkuaz & Altın" (fotoğraf referansı)
- Zemin: içeride turkuaz halı (`#2A9D8F`, roughness 0,6, hafif sheen); narteks mermer kalır.
- Işık: sıcak altın ortam ışığı (`#FFD700`) + pencerelerden ve huzmelerden soğuk gün ışığı (`#E0F7FA`).
- Avizeler: 9 adet, alçak asılı, üç halkalı (4,6 / 3,1 / 1,6 m), orta-yüksek kademede avize başına 68 ampul; ampuller bloom eşiğinin üstünde.
- Kubbe bezemesi: altın zemin üzerine koyu lacivert kaburga, kuşak ve madalyon. Hat yazıları üretilmedi (levhalar yazısız).
- Referansla "birebir" değildir: yapı prosedüreldir; halı referanstakinden biraz daha açık görünür.

## v5: serbest yürüyüş, rehber ve yeni dış mimari
- **Dış mimari:** Kutu biçimli kütle yerine sıcak tonlu, kat silmeli sıva (dünya ölçekli UV), iki sıra pencere, kuzey ve güneyde dörder payanda var. Timpanon duvarlarında 7 + 5 pencere, kubbede 40 pencereli ve dişli kasnak, kurşun kubbe ve alem bulunuyor. Batı ve doğu yarım kubbeleri, köşe eksedra kubbeleri, sivri kemerli dış narteks revakı ve şerefeli dört minare (iki balkon, kalem külah) eklendi. Şadırvanın sütunları, şebekesi ve saçağı yenilendi; servi ve çınarlar, lale tarhları ve güvercinler eklendi.
- **Işık:** Avluda drei `Sky` ve oyuncuyu izleyen gölgeli güneş kullanılıyor. İçeride mevcut ışık sistemi (huzmeler, avizeler, ortam haritası) korunuyor.
- **İç mekân:** Mermer kaplama, ayak ve narteks zemini daha sık tekrarlanıyor; damarlar artık iri görünmüyor. Yan nef ve galeri duvarlarında gün ışığı alan pencereler, narteksin batı duvarında küçük pencereler var. Galeri döşemesi artık mermer.
- **Dürüstlük:** Plan ve ölçüler stilizedir. Rampa çizilmez; kat geçişi ekran kararmasıyla yapılır. Yalnızca güney galeri yürünebilir. Kare hızı gerçek telefonlarda ölçülmedi.

## İç mekân v6 (sıfırdan yeniden kuruldu)
Kullanıcının referans fotoğraflarına göre iç kabuk yeniden yazıldı (`Interior.tsx`):
- **Kuzey/güney arkadları:** zeminde 5, galeride 7 kemer; yeşil mermer sütunlar arkadlardan türetilir (`hagia.ts` → `columns()`).
- **Timpanon** kemerin arkasına çekildi; 7 + 5 pencere açıklığı gerçekten duvarda kesik.
- **Dört eksedra:** zeminde 3 (porfir sütunlu), galeride 7 kemer, üstte yarım konk. Yürüyüş çarpışması eksedralara girmeye izin verir.
- **Duvarlar:** galeri hizasına kadar kitap açılımlı mermer kaplama, üstte aşı boyası; silmeler beyaz mermer.
- **Kubbe:** 40 kaburga, 40 pencere, ortada hat madalyonu; pandantiflerde altı kanatlı serafimler.
- **Hat levhaları:** Allah, Muhammed, dört halife, Hasan, Hüseyin. Yazı sistem yazı tipiyle basit bir canlandırmadır;
  Kazasker Mustafa İzzet Efendi'nin özgün hattı kopyalanmadı. Levhaların hangi duvarda durduğu **doğrulanmadı**.
- **Mermer dokusu** dikişsiz gürültüyle yeniden üretildi ("eş yükselti çizgisi" görüntüsü kalktı). `marbleTextures` Dolmabahçe'de de
  kullanıldığı için orada da görünüm değişir.
- Ölçüler yaklaşıktır. Performans bu sürümde **ölçülmedi**.
- Düzeltilen hata: dıştaki kubbe kasnağı silindirinin alt kapağı içeriden kubbeyi örtüyordu (`Outside.tsx`, artık kapaksız).


## İç mekân v7 (16 iç fotoğrafa göre)
- **Duvar kaplaması** (`ornament.ts` → `revetmentTexture`): gri-yeşil dalgalı damarlı, kitap açılımlı levhalar; arada dar mor porfir panolar;
  gri oymalı "dantel" bordürler; altta krem bloklar ve benekli süpürgelik.
- **Silmeler** dantel dokulu gri taş (`laceTexture`). Galeri kenarlarında koyu demir **ajur korkuluk** (`railingTexture`).
- **Üst yüzeyler** hardal sarısı (`ochreTexture`, dökülmüş lekeler ve soluk lacivert rozetler); kubbe/konk/kemer altın tonları ayarlandı;
  yan nef tavanları koyu altın.
- **Avizeler:** 9 büyük + 8 küçük (yan neflerde); 3 halka, alev biçimli ampuller, Bezier kollar, küçük göbek.
- **Sütunlar:** `verd` paleti gri-yeşile çekildi. Bu da `marbleTextures` üzerinden Dolmabahçe'yi etkiler.
- Henüz yok: beyaz mermer müezzin mahfilleri, apsis vitrayı ve mavi hat kuşağı. Performans **ölçülmedi**.

## İç mekân v8: mahfiller ve apsis
- **Müezzin mahfilleri** (`hagia.ts` → `MAHFILS`): kemerli, sütunlu beyaz mermer kaide, üstte kemerli korkuluk. Biri kuzeyde büyük, biri güneyde küçük.
  Yürüyüşte engel (`walk.ts`). Konumları fotoğraflardan kestirildi, **doğrulanmadı**.
- **Apsis vitrayları** (`stainedGlassTexture`): beyaz alçı kafeste kırmızı, lacivert, yeşil, sarı camlar. Desen stilizedir.
- **Lacivert yazı kuşağı** (`blueBandTexture`): alt ve üst pencereler arasında. Yazı "Besmele", sade yazı tipiyle; özgün kuşağın metni ve hattı kopyalanmadı.

## Dış cephe v9: hazır 3D model
- **Model:** "Hagia Sophia (Ayasofya-i Kebir Camii) 3D Model", mikaillbayramm18, **CC BY 4.0**:
  https://sketchfab.com/3d-models/04b270ff57b34b10a787eadb7081366e
  Lisans gereği bu atıf korunmalı (oyunda da `Outside.tsx` başında yazılı).
- **Dosya:** `public/ayasofya/ayasofya-dis.glb`. Özgün 76 MB / ~440 bin üçgen → 2,3 MB / ~139 bin üçgen
  (gltf-transform: dedup, weld, simplify %30, doku 1024 px WebP, meshopt sıkıştırma). Yükleme `useGLTF(url, false, true)`.
- Model oyunun koordinatlarına zaten uyuyor (kubbe merkezi 0,0; apsis +x). Döndürme / ölçek yok.
- Model yalnızca dışarıdayken görünür. İçerideyken kod ile yapılan iç mekân kullanılır.
- Model yüklenemezse eski kodla yapılmış dış kabuk (`CodeShell`) yedek olarak çıkar.
- **Avlu 15 m batıya kaydı:** batı cephesi modelde x = −57,5. Avlu `x −123..−58`.
- **İki narteks:** dış narteks (`NARTHEX.x0 = −57` … `mid = −50`) ve iç narteks (`mid` … `x1 = −33`). Arada kapılı duvar var.
- **Giriş kapısı binanın ana ekseninde (z = 0):** modelin kubbesi ve narteksi eksende, ama cephenin üç kapısı ve dört payandası
  1,6 m kuzeye kaymıştı. Cephenin orta bölümü modelde 1,6 m güneye kaydırıldı. Kenarlarda 2,5–3 m'lik bir geçişle duvara bağlandı.
  Artık cephe kapısı, ara kapı ve İmparator Kapısı aynı hizada. Gerçek yapıda da böyle.
- **Modelde gerçek geçit:** modelin kapıları duvara yapışık düz yüzeylerdi. Orta kapıda cephe, dış narteksin iç duvarı ve
  gövdenin batı duvarı kapı dikdörtgeninin çevresinden kırpıldı. Narteksin içindeki görünmeyen yatay set yüzeyleri silindi.
  Cephe geçidi ±1,3 m genişlikte, 4 m yüksekliktedir (`walk.ts` → `FACADE_DOOR`). Payandalar yürüyüşte engel.
- **Yan kapılar da açık:** z −6,3 ve 6,5'teki iki yan kapı dış nartekse açılır (modelde aynı yöntemle delindi).
  İç narteks ve nefe yalnızca orta kapıdan geçilir. Yedek kod kabuğunda (`CodeShell`) yan kapı yok.
- **Atıf oyunda da var:** ☀ panelinin altında model sahibine ve CC BY 4.0 lisansına bağlantı.
- **Narteksten gök görünür:** narteks bölgesinde de gökyüzü ve açık arka plan çizilir (önceden kapıdan bakınca gök siyahtı).
- **Şadırvan:** modeldeki sekiz sütunlu, kubbeli sekizgen yapı güneybatı avluda. Kaynaklardaki tarifle uyumlu
  (1740, I. Mahmud; Bizans Patrikhanesi'nin yerinde: https://www.worldhistory.org/image/22373/ablution-fountain-of-hagia-sophia/). Kesin konumu ölçülmedi.
- **Doğrulanmayanlar:** modelin her ayrıntıda gerçeğe uygunluğu. Performans ölçülmedi. Dosya artık 2,3 MB.
  Telefonda 2,3 MB ek indirme olur.

## Dış cephe v10: elle renk düzeltmesi
- **Sıva:** soluk somon doku yerine üretilmiş, hafif lekeli ve yağmur izli hardal-pembe sıva (taban rengi yaklaşık RGB 206,152,128).
- **Payandalar:** çıplak taş bloklar yerine sıvalı yüzey, belli belirsiz derzlerle (gerçekte payandalar da sıvalıdır).
- **Kubbe ve çatılar:** gri bulutlu doku yerine mavimsi gri kurşun levha, 64 px aralıkla dikiş çizgileri ve beyazımsı oksit.
- **Sis:** dışarıda 0,0045 → 0,0018. Kubbe artık soluk görünmüyor.
- **Ağaçlar:** köşeli (flat shading) yapraklar yumuşatıldı. Çınar tepeleri ikosahedron detayı 1 → 2, servi 9 → 16 dilim.
  Ek yük yaklaşık 25–30 bin üçgen. Ölçülmedi.
- **Doğrulanmayanlar:** renkler genel bilgiye göre seçildi, bir dış fotoğrafla karşılaştırılmadı. Performans ölçülmedi.
  Model dosyası 2,4 MB. Bu düzeltme modeli fotoğraf gerçekliğine taşımaz. Geometri aynı kaldı.
- **Kubbe kasnağı:** kasnaktaki 40 payanda (gerçekteki 40 pencereyle aynı sayı) teğet yönde %40 inceltildi. Üstleri artık düz sütun gibi
  kubbenin üstüne taşmıyor; dışa doğru 2 m alçalan eğimli bir yüzeyle bitiyor. Pencere halkası uzaktan seçiliyor.
  Eğim ve genişlik oranı gözle seçildi, ölçüye dayanmıyor.
- **Kubbe eteği:** her pencerenin üstüne kurşun kaplı küçük bir kemer eklendi (40 adet, toplam yaklaşık 1700 üçgen). Kemerler içe doğru yükselip
  kubbeye bağlanıyor; ön yüzleri korniş malzemesinde. Böylece etek düz bir halka değil, gerçekteki gibi dalgalı. Kemer yüksekliği (0,85 m)
  ve derinliği (2,2 m) gözle seçildi. Model dosyası 2,4 MB.
- **Minareler:** şerefelerin korkuluğu modelde 1,5 m'lik dolu mermer bir halkaydı. Önüne oymalı korkuluk bandı giydirildi:
  8 panelli, baklava kafesli, delikler koyu gölge olarak boyalı (6 şerefe, toplam 768 üçgen). Gerçekte korkuluk delikli taş
  paneldir; burada delikler yalnızca dokuda, arkası dolu. Minare gövdesindeki iri, gri derzli taş dokusu da açık kireçtaşı
  rengi ve ince derzli bir dokuyla değiştirildi. Minarelerin sayısı, şerefe sayısı ve malzemesi (batıda iki kalın, iki şerefeli;
  kuzeydoğuda ince beyaz; güneydoğuda kırmızı tuğla) modelde zaten vardı, değiştirilmedi. Desen gözle seçildi, belirli bir
  şerefe örnek alınmadı.

## Avlu v11
- **Avlu sınırı:** 3,6 m'lik dolu taş duvar kaldırıldı. Yerine 1,1 m taş kaide + mermer harpuşta, üstünde 2,1 m demir parmaklık
  (mızrak uçlu, 24 cm aralıklı) ve 7 m'de bir külahlı taş baba geldi. Batıda ortada giriş açıklığı aynı yerde.
  Gerçek bahçe de Sultanahmet tarafında parmaklıklı alçak duvarla çevrilidir; yükseklikler ve aralıklar yaklaşık, ölçülmedi.
- **Duvar dışı:** zeytin rengi boş zemin açık taş döşeme rengine çevrildi; kuzey, güney ve batıya çınar sırası eklendi (27 ağaç,
  yürünemez alan, çarpışma yok). Uzak ağaçlar daha az yüzeyle çizilir.
- **Ek yük (hesap, ölçülmedi):** parmaklık yaklaşık 18 bin, dış çınarlar yaklaşık 13 bin üçgen; çoğu instanced, az draw call.

## Ölçüm: dış mekân değişikliklerinin yükü (v10–v11)
Yöntem: yayın derlemesi (`vite build` + `vite preview`), başsız Chromium, telefon ekranı 390×844 @2x, yazılımsal GPU (SwiftShader).
WebGL çizim komutları sarmalanıp kare başına çizim çağrısı ve üçgen sayısı sayıldı (gölge geçişi dahil). İndirme "hızlı 4G"
yaklaşığıyla (9 Mbit/s, 150 ms) ölçüldü. Karşılaştırma: `8430683` (önce) ve `5374dcd` (sonra). Değerler birkaç karenin ortancası.

| Görünüm | Kalite | Çizim çağrısı (önce → sonra) | Üçgen (önce → sonra) |
|---|---|---|---|
| Avlu, binaya bakış | orta | 81 → 98 | 377 bin → 444 bin |
| Avlu, batı kapısına bakış | orta | 61 → 75 | 196 bin → 261 bin |
| İç mekân | orta | 189 → 195 | 201 bin → 223 bin |
| Girişten binaya | düşük | 174 → 185 | 309 bin → 354 bin |
| Avlu, binaya bakış | düşük | 35 → 44 | 197 bin → 240 bin |
| Avlu, batı kapısına bakış | düşük | 15 → 23 | 22 bin → 64 bin |

- İndirme: 2,94 MB → 3,02 MB (model 2,32 → 2,40 MB). Oyun 1,1 sn'de açılıyor, dış model dahil her şey 7–9 sn'de iniyor (iki sürümde aynı).
- Orta kalitede girişten bakışta değer kareden kareye 430–570 bin arasında oynuyor (gölge haritası her karede güncellenmiyor); güvenilir karşılaştırma yok.
- **Ölçülmeyen:** gerçek telefonda kare hızı (FPS), ısınma ve pil. Yazılımsal GPU'daki kare süreleri gerçek GPU'yu temsil etmez.

## Ağaçlar ve gökyüzü v12

- **Servi:** düz koni yerine yumrulu gövde (14×14 parçalı, sarmal dalgalı yüzey) + tuvalde üretilen yaprak dokusu + kenarı kıran 26 küçük yaprak kartı.
- **Çınar:** her taç topu küçültüldü, dış kabuğuna 14'er saydam yaprak kümesi kartı eklendi (normaller taç merkezinden dışarı; alphaTest, gölgeye de yansır). Gövde rengi çınar kabuğuna yakın gri-bej.
- Bütün yaprak kartları tek geometride: +1 çizim çağrısı (+1 gölge). Tahmini yük: yaklaşık +32 bin üçgen (hesap, ölçülmedi).
- Gökyüzü: `turbidity 5 → 3`, `rayleigh 1,5 → 1,8`, `mieCoefficient 0,004 → 0,003` (daha az süt beyazı pus).

## Zemin v13

- **Çim alanı:** 1 m'lik ızgara; köşe renkleriyle büyük ölçekli kuru/koyu lekeler (değer gürültüsü). Aynı dokunun tekrarı artık göze batmıyor.
- **Ot tutamları:** çapraz üç kartlık tutamlar, tuvalde üretilen saydam ot dokusu (alphaTest). Orta/yüksek kalitede 6000, düşük kalitede 1500 tutam; gölge düşürmez, yalnızca avludayken çizilir. Tek çizim çağrısı.
- Çime normal haritası denendi; zemin karardığı için kaldırıldı.

## Ölçüm: ağaç ve zemin değişikliklerinin yükü (v12–v13)

Yöntem önceki ölçümle aynı: `vite build` + `vite preview`, Playwright, 390×844 @2x telefon görünümü, yazılımla WebGL (SwiftShader), 9 Mbit/s ve 150 ms ağ. Sayılar bir karedeki çizim çağrıları ve üçgenlerdir (gölge geçişi dahil). `9c8d04b` (önce) ile bu sürüm (sonra) karşılaştırıldı.

| Görünüm | Kalite | Çizim çağrısı | Üçgen (bin) |
|---|---|---|---|
| Giriş, yapıya bakış | orta | 237 → 316 | 571 → 693 |
| Avlu, yapıya bakış | orta | 98 → 103 | 444 → 562 |
| Avlu, batı kapısına bakış | orta | 75 → 80 | 261 → 383 |
| Çim, yapıya bakış | orta | 272 → 277 | 577 → 694 |
| İç mekân | orta | 195 → 198 | 223 → 253 |
| Avlu, yapıya bakış | düşük | 44 → 47 | 240 → 283 |
| Avlu, batı kapısına bakış | düşük | 23 → 26 | 64 → 112 |
| Çim, yapıya bakış | düşük | 183 → 186 | 354 → 397 |

- İndirme boyutu değişmedi (3,02 MB): dokular tarayıcıda üretilir. Oyun 1,1–1,2 s'de hazır.
- Orta kalitede girişteki ilk ölçüm (237) gölge güncellemesine göre 237–311 arasında oynuyor; karşılaştırması güvenilir değil.
- İlk sürümde (servi 20×20, 9000/3000 tutam) orta kalitede avlu 625 bin üçgendi; servi 14×14'e, tutamlar 6000/1500'e indirildi.
- **Gerçek telefonda kare hızı (FPS) ölçülmedi.** SwiftShader süreleri gerçek bir GPU'yu temsil etmez.

## Ayrıntı düzeltmeleri v14

- **Avlu yolu:** yuvarlak arnavut kaldırımı (plastik düğme gibi görünüyordu) yerine düzensiz genişlikte kireçtaşı plakalar; plaka başına ton farkı, aşınma lekeleri, ince derz. Tuvalde üretilir (512², 4 × 4 m döşer).
- **Çınar gövdesi:** çınarın dökülen kabuğuna benzeyen krem zemin üzerinde zeytin-gri yamalar.
- **Halı:** desen 90° çevrildi: nişlerin ucu artık doğuya (+x, mihrap yönü) bakar, saf çizgileri kuzey–güney uzanır (bir saf ≈ 1,2 m). Niş kenarları ve saf çizgisi daha belirgin. Gerçekte mihrap yapı eksenine göre birkaç derece döndüktür; bu sadeleştirme doğrulanmış ölçü değildir.
- **Narteks tavanı:** düz turuncu sıva yerine koyu altın mozaik (gerçekte tonozlar altın mozaik kaplıdır; burada düz yüzey, tonoz biçimi yok).
- Yeni geometri yok; yalnızca dokular değişti. Yükün değişmesi beklenmez (ölçülmedi).

## Narteks tonozları v15

- Dış ve iç narteksin düz tavanı yerine **9 bölmeli çapraz tonoz** (gerçekte de iki narteks 9 bölmelidir; ölçüler yaklaşık). Yüzey iki kesişen beşik tonozun birleşimi: `y = 7,2 + 2,25 · max(√(1−(x/a)²), √(1−(z/b)²))` (`hagia.ts → narthexVaultY`). Köşegen sırtlar ızgara köşegenleriyle hizalı, kırımlar keskin.
- Kaplama koyu altın mozaik (≈ 4 cm taş, GPU'da). Bölmeler arasında beyaz mermer kuşak kemerleri.
- Narteks uç duvarları koyu kahveden açık taş rengine.
- Kamera tavanı tonoza uyar (`walk.ts → ceiling`: tonozun 0,9 m altı, en az 6,4 m); kamera kemerlere girmez.
- Tahmini ek yük: ≈ 21 bin üçgen + kemerler, 2 çizim çağrısı, yalnızca iç mekânda. Hesap; ölçülmedi.

## Müezzin mahfilleri v16

- Baştan kuruldu (`HagiaScene.tsx → buildMahfil`). Önceki hâli ince "tahta gibi" kemer duvarları, kemerlere oturmayan sütunlar ve kırık görünen korkuluktu.
- Köşelerde ve kenarlarda **kaideli, başlıklı (abaküslü) mermer sütunlar**; bütün kemerler aynı üzengi yüksekliğinden sütun başlıklarına oturur. Üstte 0,36 m kalın kemerli kuşak.
- Taşan döşeme + altında silme; köşe babaları ve küpeşte.
- **Delikli mermer korkuluk:** sekiz köşeli yıldız ve baklava delikli panolar (tuvalde üretilir, alphaTest), 0,9 m'de bir tekrar eder.
- Merdiven yok (gerçekte mahfile merdivenle çıkılır). Konumlar hâlâ fotoğraflardan kestirildi, doğrulanmadı.
- Yük: birkaç bin üçgen ve mahfil başına +1 çizim çağrısı (hesap, ölçülmedi).

## v17 iç

Yeni dosyalar `InteriorDetails.tsx` (nesneler) ve `interiorArt.ts` (canvas dokuları); `HagiaSophiaGame.tsx → World` içinde tek satırla bağlanır. Dosya indirilmez, ücretli kaynak kullanılmaz.

- **Apsis mozaiği:** düz pano yerine yarım kubbenin eğrisine oturan küre parçası; tahtta oturan Meryem ve kucağında Çocuk İsa (stilize çizim, özgün mozaiğin kopyası değil).
- **Serafimler:** dört pandantifte daha büyük (7 m). Yalnızca kuzeydoğudakinin yüzü açık; diğer üçünde Osmanlı örtüsü altın yıldız madalyonla gösterilir.
- **Mermer kaplama:** levhalar kitap açılımlı (aynı bloktan kesilen iki levha, ortadaki dikişe göre ayna simetrik).
- **İmparator Kapısı:** mermer söve ve lento; bronz kanatlarda çerçeveli panolar; timpanonda tahttaki İsa, önünde secdedeki imparator, madalyonlarda Meryem ve Cebrail (stilize).
- **Deisis:** figürlü çizim (İsa ortada, solda Meryem, sağda Vaftizci Yahya), alt yarısı kayıp.
- **Bergama küpleri:** nefin batı ucunda, girişin iki yanında, musluklu tek parça mermer küp.
- **Hünkâr mahfili:** mihrabın solunda, sütunlar üstünde yaldızlı kafesli bölme, arkasında kırmızı perde.
- **Terleyen sütun:** kuzeybatıda, alt kısmı bronz kaplı, ortasında delik.
- **I. Mahmud kütüphanesi:** güney yan nefte bronz şebekeli bölme; içinde çinili duvar ve kitap dolapları.
- **Avizeler:** dalın avizeleri korundu; ampullerin çevresine yarı saydam cam kandil kâseleri eklendi (düşük kalitede yok). Renkler sıcak: ampul `(1.8, 1.12, 0.48)`, ışık `#ffc27a`.
- **Kuzey galeri:** artık yürünebilir; narteksin kuzey ucundaki rampa kapısından çıkılır (`walk.ts`). Rehber turu güneydeki rampayı kullanır.
- Yeni engeller (küpler, terleyen sütun, hünkâr mahfili, kütüphane) yürüyüş modeline eklendi. Yeni bilgi kartları: serafimler, Bergama küpleri, hünkâr mahfili, terleyen sütun, I. Mahmud kütüphanesi, mermer kaplamalar.
- **Doğrulanmadı:** küplerin, hünkâr mahfilinin, terleyen sütunun ve kütüphanenin tam konum ve ölçüleri (fotoğraf ve plan hatırasından kestirildi); İmparator Kapısı'ndaki imparatorun VI. Leon olduğu (kaynaklarda "büyük olasılıkla"); kapı kanatlarının süslemesi; kubbe madalyonunun 19. yüzyıla tarihlenmesi. Bu çalışma sırasında wikipedia sayfalarına ağdan ulaşılamadı; bilgiler bu kaynaklarla karşılaştırılmalı: [Vikipedi — Ayasofya](https://tr.wikipedia.org/wiki/Ayasofya), [Wikipedia — Hagia Sophia](https://en.wikipedia.org/wiki/Hagia_Sophia).
- Ek yük: birkaç küçük mesh (≈ 20 çizim çağrısı) ve 3–4 canvas dokusu; hesap, ölçülmedi. Telefonda dikey ekran görüntüsü alındı; telefonda kare hızı ölçülmedi.

## Dış mimari ve çevre v17 dış

- **Cephe eskitmesi** (`outsideWeather.ts`): GLB'nin `plaster` ve `ashlar` malzemelerine dünya koordinatlı gölgelendirici katmanı eklenir. Bu katman pembe↔okr↔krem büyük lekeler, orta ölçekli alacalık, yağmur izleri ve zemine yakın kirlenme üretir. Sıvanın döküldüğü adacıklarda tuğla sıraları görünür (0,33 m sıra, 9 sırada bir 3 taş sıra: Bizans almaşık örgüsünü stilize eder). Model dokusu yalnız parlaklık ayrıntısı olarak kalır. GLB dosyası değişmedi.
- **Kuzey–güney payandaları** (`OutsideHeritage.tsx → Buttresses`): Modeldeki ince eğik levhaların (5,6 m) üstüne daha kalın kütleler kondu. Ana payandalar 8,4 m genişlik, duvardan 9,2 m çıkıntı ve 31 m tepe; ara payandalar 5,2 m. Kesit kaide, dikey dış yüz ve eğik sırttan oluşur. Ölçüler fotoğraflardan kestirildi, doğrulanmadı.
- **Timpanon dış yüzü:** Büyük kemerin içinde dışarıdan iç mekânın altın duvarı görünüyordu. Yerine pencere boşluklu (iç mekândaki 7 + 5 açıklıkla aynı) sıvalı bir yüz kondu.
- **Türbeler:** Üç sekizgen padişah türbesi (II. Selim, III. Murad, III. Mehmed) ve vaftizhane–türbe binası zaten GLB'de vardı; yinelenmedi. Çevrelerine çimli hazire, mezar taşları (instanced; düşük kademede 24, yoksa 60) ve serviler eklendi. Hangi sekizgenin hangi padişaha ait olduğu modelde belirtilmiyor ve doğrulanmadı.
- **Minareler:** Ayrım (güneydoğuda tek şerefeli kırmızı tuğla Fatih minaresi, kuzeydoğuda ince beyaz minare, batıda iki kalın beyaz minare) zaten v10'da modelde vardı; değiştirilmedi.
- **III. Ahmed Çeşmesi** (1728–29): Kare plan, köşelerde yaldızlı bronz şebekeli sebiller, dört yüzde niş ve tekne, yeşil yazı kuşağı (yazı yok), geniş saçak, beş kubbe. Oyun koordinatında **(66, −58)**, yani apsisin kuzeydoğusunda. Görevde "güneydoğu" yazıyordu. Gerçekte çeşme Bâb-ı Hümâyun'un önündedir; yapının eksen açısı (123°) yüzünden oyunun +z = güney kabulüyle bu nokta kuzeydoğuya düşer. Konum **yaklaşık**.
- **Sıbyan mektebi** (I. Mahmud, ~1742) (−84, 67) ve **muvakkithane** (−51, 64; sekizgen değil, kare oda + kuzeye yarım daire çıkıntı, güneş saati plakası). İkisinin de konumu **yaklaşıktır**; kesin yerleşim planı bulunamadı. Avlunun güney korkuluğunun üstünden görünürler. Oyuncu avludan çıkamadığı için çarpışma ve POI eklenmedi.
- **Lale tarhları:** Eşit dağılmış tek sıra yerine tek renkli kümeler, aralarda boş toprak, boy ve eğim farkı, kadeh biçimli çiçek, sap ve iki yaprak. Tarh şeridi aynı yerde (z ±7,6). Çim ve ağaçlara dokunulmadı; onlar v12–v13'te yenilenmişti.
- Geliştirme kancası: `?debug&dbgcam` ile `window.__ayaCam = [x, y, z, hx, hy, hz]` kamerayı serbest konuma alır (yalnız ekran görüntüsü için).
- Yük (hesap, **ölçülmedi**): çeşme, mektep ve muvakkithane birkaç bin üçgen ve ≈ 40 çizim çağrısı; payandalar 8 ek çizim çağrısı; laleler önceki sayıyla aynı (160/420 × 2 örnek), örnek başına ≈ 50 üçgen. Hepsi yalnız avluda görünür. FPS ölçülmedi.

Kaynaklar (konumlar için):
- Türbeler güney tarafta; II. Selim Mimar Sinan, 1576–77; III. Murad 1595 (başka kaynakta 1599); III. Mehmed 1608; vaftizhanede I. Mustafa ve İbrahim: https://www.worldhistory.org/image/22374/hagia-sophia-with-the-sultans-tombs/
- Türbelerin yapının güneydoğu köşesinde olması: https://www.atlasobscura.com/places/tombs-of-the-sultans
- I. Mahmud dönemi eklemeleri (şadırvan 1740–41, sıbyan mektebi, imaret, kütüphane): https://islamansiklopedisi.org.tr/ayasofya
- Bağlantılar arama sonuçlarından alındı; sayfalar bu ortamdan açılıp okunamadı.

## v17: ses, ziyaretçiler ve performans
- **Adım sesleri artık çalıyor.** `footstep()` tanımlıydı ama hiçbir yerden çağrılmıyordu; adım sesi hiç yoktu. Şimdi kamera salınımıyla aynı ritimde çalıyor: yürürken ~2,1, koşarken ~2,7 adım/sn. Zemin sesi bölgeye göre değişiyor: nef ve apsiste halı (boğuk, az yankı), narteks ve galeride mermer (topuk tıkı, uzun yankı), avlu yolunda taş, yan tarhlarda çim. Koşarken adım daha sert. Sol ve sağ ayak hafifçe ayrı kanallarda duyuluyor.
- **Yankı:** Dürtü yanıtında ön gecikme, erken yansımalar ve zamanla kararan bir kuyruk var (tizler daha önce sönüyor). Bütün kısa sesler tek bir gönderme yolundan geçiyor; bölge değişince bu yol ~1 sn'de yeni bölgeye kayıyor, eski bölgenin kuyruğu kendiliğinden sönüyor. Açılışta yalnızca bulunulan bölgenin yankısı üretiliyor, diğerleri birer birer sonradan geliyor. `unlock` süresi 262 ms'den 97–101 ms'ye indi (headless Chromium'da ölçüldü).
- **Ortam sesi:** Avluda rüzgâr, şehir uğultusu, yaprak hışırtısı, serçe cıvıltıları ve ara sıra güvercin var. Su sesi şadırvana yaklaştıkça artıyor. İçeride söz içermeyen bir ziyaretçi uğultusu yankıya karışıyor (formantlı gürültü ve hece zarfıyla sentezlendi); ara ara fısıltı ve uzaktan adım sesleri geliyor. Elif Hoca konuşurken uğultu kısılıyor. Sekme gizlenince ses durduruluyor. Ses dosyası yok. Ezan sentezlenmedi.
- **Ziyaretçiler:** Sayı düşük kademede 10'dan 14'e, ortada 14'ten 32'ye, yüksekte 17'den 38'e çıktı. Fotoğraf çekenler (kolu kalkık, elde telefon), kubbeyi ya da bir eseri gösterenler, birlikte yürüyüp birlikte duran çift, aile ve tur grubu eklendi (`walk.ts` → `EXTRAS`: `act`, `target`, `group`). Oyuncu yaklaşınca yürüyen yavaşlayıp kenara çekiliyor, duran ise yarım adım açılıyor (duvara girmiyor). Bu davranışlar `shared/Crowd.tsx` içinde isteğe bağlı; Topkapı ve Mudurnu'daki davranış değişmedi.
- **Performans:** 12 / 16 / 22 m'den (düşük / orta / yüksek) uzaktaki ziyaretçi, ~35 parçalı karakter yerine 3 parçalı basit bir figürle çiziliyor. Ayrıntılı karakter yalnızca figüre ilk yaklaşıldığında kuruluyor. Avludayken içerideki figürler (ve tersi) çizilmiyor; kapı ekseni bu kuralın dışında. Kademe değişince figürlerin kıyafeti değişmiyor (eskiden değişiyor ve malzemeler yeniden kuruluyordu). `PerformanceMonitor` ayarına dokunulmadı.

Ölçüm: masaüstü **headless Chromium + SwiftShader** (yazılım GPU), 390×844 @2x, `?q=` ile sabit kademe. ÖNCE = `a2a7949`, SONRA = bu dal. Telefonda ÖLÇÜLMEDİ. Kare süresi (sw ms) yazılım çizicide alındığı için gürültülü; asıl göstergesi çizim çağrısı.

| görünüm | kademe | çağrı önce → sonra | bin üçgen önce → sonra | sw ms önce → sonra |
|---|---|---|---|---|
| giriş (avlu, cepheye) | düşük | 191 → 162 | 410 → 407 | 317 → 233 |
| iç (nef) | düşük | 107 → 72 | 138 → 134 | 150 → 133 |
| çim | düşük | 189 → 154 | 405 → 401 | 333 → 267 |
| giriş | orta | 319 → 293 | 701 → 698 | 950 → 733 |
| iç | orta | 201 → 175 | 220 → 218 | 550 → 483 |
| çim | orta | 280 → 216 | 702 → 695 | 950 → 967 |
| giriş | yüksek | 568 → 580 | 1222 → 1224 | 1600 → 1350 |
| iç | yüksek | 348 → 296 | 388 → 383 | 1467 → 1067 |
| çim | yüksek | 498 → 370 | 1222 → 1208 | 2017 → 1667 |

Ziyaretçi sayısı iki katından fazlasına çıktığı hâlde çizim çağrısı yalnızca yüksek kademenin giriş görünümünde arttı (+12). JS yığını düşükte 60 → 68 MB, ortada 86 → 86 MB, yüksekte 81 → 92 MB oldu (tek ölçüm). Ses seviyeleri analizörle ölçüldü (tepe değerler: adım 0,14–0,4; ortam içeride −38…−42 dBFS RMS, avluda −28 dBFS). Kulakla dinlenip ayarlanmadı.

## Hat levhaları v18: Allah ve Muhammed
- **Yazı artık yazı tipi değil, gerçek levhanın kendisi.** Kullanıcının paylaştığı apsis fotoğrafındaki iki levha perspektiften düzeltildi (elips → daire). Altın yazı ışık farkı giderilerek ayıklandı ve potrace ile vektöre çevrildi (`roundelPaths.ts`). `roundelTexture` bu iki levhada yolu çizer, diğer altı levhada yazı tipini kullanır.
- **İkincil yazılar eklendi:** Allah levhasında "celle celâlühû", Muhammed levhasında "aleyhisselâm". Hareke ve süs işaretleri de fotoğraftaki yerlerinde.
- **Zemin ve çerçeve:** zemin koyu yeşile çalan siyah, çerçeve ince altın ve boncuk dizili.
- **Sınırlar ve kaynak:**
  - Allah levhasının sağ kenarı fotoğrafta kadraj dışındaydı. Elifin alt ucu aynı eğim ve kalınlıkla tamamlandı; bu kısım tahmindir.
  - "Aleyhisselâm" küçük ve düşük çözünürlüklüydü, harfleri yer yer kopuk.
  - Yazıların disk içindeki boyutu ve konumu yaklaşık olarak ayarlandı, ölçülmedi.
  - Levhalar Kazasker Mustafa İzzet Efendi'nin 1847–49 tarihli eseri (kamu malı). Karşılaştırma kaynağı: [Wikimedia Commons: Istanbul, Hagia Sophia, Allah.jpg](https://commons.wikimedia.org/wiki/File:Istanbul,_Hagia_Sophia,_Allah.jpg). Wikimedia dosyaları indirilemedi (429, istek sınırı), bu yüzden kullanılmadı.

## Hat levhaları v19: diğer altı levha ve yerleşim
- **Dört halife, Hasan ve Hüseyin:** Bu levhaların net ve serbest lisanslı fotoğrafına ulaşılamadı (Wikimedia 429). Bu yüzden yazıları izlenemedi.
  - Yazılar sistem yazı tipi yerine [Amiri](https://github.com/aliftype/amiri) (SIL OFL 1.1) ile önceden vektöre çevrildi (`roundelPaths.ts → ROUNDEL_FONT_PATHS`). Her cihazda aynı görünür, harfler üst üste binmez.
  - Büyük adın üstünde küçük "radıyallahu anh" (رضي الله عنه) yazısı var.
  - **Doğrulanmadı:** bu ikincil yazının gerçek levhalarda olup olmadığı, yerleşimi ve harekeler. Yazı tipi celî sülüs değil, nesih karakterli.
- **Yerleşim:** Levhalar biraz aşağı ve içeri alındı: ayaktakiler 21,5 m → 18,5 m, yarım kubbe yanındakiler 19,5 m → 18,7 m. Böylece üst ve yan kenarları tonoza ve duvara girmiyor. Gerçek yükseklikler ölçülmedi.
- **v19 düzeltme:**
  - İzlenen yazıların kenarları yumuşatıldı (daha geniş bulanıklaştırma, potrace `-a 1.25 -O 1.0`).
  - Muhammed levhasındaki küçük "aleyhisselâm" fotoğrafta okunamayacak kadar küçüktü (çizgi kalınlığı ~3 px). Bu yüzden izlenen parçalar kaldırıldı ve aynı yere Amiri ile "عَلَيْهِ السَّلَامُ" yazıldı. Gerçek levhadaki dizilişten farklıdır.

## Hat levhaları v20: Ali ve Hasan fotoğraftan

- Ali ve Hasan levhaları artık yazı tipiyle yazılmıyor. Wikimedia Commons'taki karşıdan çekilmiş fotoğraflardan perspektifi düzeltilip izlendi (potrace):
  - Ali: [Istanbul - Santa Sofia - Medalló (cropped).JPG](https://commons.wikimedia.org/wiki/File:Istanbul_-_Santa_Sofia_-_Medall%C3%B3_(cropped).JPG), Josep Renalias, CC BY-SA 3.0
  - Hasan: [Hagia sophia symbol1 (cropped).jpg](https://commons.wikimedia.org/wiki/File:Hagia_sophia_symbol1_(cropped).jpg), Brian Jeffrey Beggerly, CC BY 2.0
- Hasan fotoğrafındaki asma telleri silindi. Telin harfin üstünden geçtiği yerlerde küçük bir iz kalmış olabilir.
- Ebubekir, Ömer, Osman ve Hüseyin hâlâ Amiri yazı tipiyle. Bunların karşıdan net fotoğrafı indirilemedi.

## Osmanlı donanımı v21: yerler ve biçimler düzeltildi

- **Büyük müezzin mahfili** kuzeyden (hünkâr mahfilinin yanından) **güneydoğu ayağın önüne**, omphalionun doğusuna taşındı; uzun yüzü nefe bakar. Dayanak: kullanıcının omphaliondan doğuya bakan fotoğrafı ve [Columbia MCID: Muezzin's Tribune](https://mcid.mcah.columbia.edu/node/1675). İkinci küçük mahfil kaldırıldı (yeri doğrulanamadı).
- **Minber** (`ottoman.ts`): taçlı giriş kapısı, merdiven, altı kemerli üçgen yan panolar (pano aynı zamanda delikli şeritli korkuluk; altın çerçeveli ayna ve rozet), dört sütunlu köşk ve ince uzun sekizgen külah. Kutu basamaklar ve kurşun koni kalktı.
- **Mihrap**: sivri kemerli niş, mukarnas hücreli kavsara, yeşil zeminli altın çerçeveli alınlık ve rozet (gerçekte burada yaldızlı hat var; yazı uydurulmadı) ve üstte taç dizisi. Tepedeki altın piramit kalktı (gerçekte yok).
- **Şamdanlar**: tornalanmış bronz gövde, kalın mum. **Kandiller**: açık silindir yerine küçük yuvarlak cam kâse, alev daha küçük ve daha az parlak.
- Ölçüler fotoğraflardan kestirildi, **ölçülmedi**. Telefonda kare hızına etkisi **ölçülmedi** (çizim çağrısı artışı küçük: her parça malzeme başına tek geometri).

### v21b: minber ve mihrapta ayrıntı

- Desenler geometri yerine iki küçük canvas dokusuyla verildi (telefonda yük az): **delikli yıldız geçmesi** (beyaz mermer, altın kenarlı sekiz köşeli yıldız ve baklavalar) ve **kuşak** (yeşil zeminde altın kartuş ve rozet; yazı uydurulmadı).
- Minber: kemerli açıklıklı kapı (altın kemer kenarı, köşeliklerde geçme, sütunçeler, kitabe kuşağı, palmet taç), yan panoda geçmeli üçgen ayna ve madalyon, köşk altında geçmeli pano, rozetli korkuluk şeridi, köşkte kemerli açıklıklar ve desenli friz, külahta sekiz altın yiv, bilezikler, top ve hilalli alem.
- Mihrap: yan bordürler, köşeliklerde geçme, çift altın kemer kenarı, kaideli ve bilezikli sütunçeler, sarkıtlı mukarnas, nişte dikey yivler, palmet taç.
- Desenlerin gerçek minberdeki desenlerle birebir aynı olduğu **doğrulanmadı**; Osmanlı mermer işçiliğine uygun genel motiflerdir. Telefonda kare hızı **ölçülmedi** (eklenen çizim çağrısı: 4).

### v22: halı yürürken titremiyor

- Sorun: seccade nişlerinin açık renkli kenar çizgileri ve 2 px'lik gürültü noktaları uzakta ızgara (moiré) oluşturuyor, yürürken titreyip "akıyordu".
- Çözüm (`Interior.tsx`, `carpetMaterial`): 1024² doku, bulanık düşük kontrastlı hav lekeleri, nişler yalnızca hafif koyu (kenar çizgisi neredeyse yok), saf çizgisi korunur. Halı düzlemine köşe rengiyle büyük ölçekli hafif ton farkı ve duvar diplerinde kararma eklendi (tekrar hissini kırar).
- Doku belleği 512²'den 1024²'ye çıktı (~4 MB + mipmap); telefonda etkisi **ölçülmedi**.

## v22b: yürüyüş ve zemin ayrıntısı

- Hareket hızı ani değil, kısa sürede artıp azalıyor; duvara sürtünürken titreme azaltıldı.
- Kafa sallanması adım ritmine bağlandı (her adımda küçük iniş, çok hafif yana salınım). Hıza göre yumuşakça açılıp kapanıyor.
- Halıya ince hav (lif) normal haritası eklendi (256 px, küçük bellek).
- Omphalion çevresine yeşil halı kenar şeridi ve ince altın çizgi eklendi.
- Telefonda kare hızı ölçülmedi.
