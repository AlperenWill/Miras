# Galata Kulesi — "Zamanın Nefesi"

Adres: `/oyun/galata-kulesi`. 3D haritada Galata Kulesi noktasının bilgi kartındaki **🏰 Galata Kulesi: Zamanın Nefesi** düğmesiyle de açılır.
Bağımsız bir oyundur: kodu ayrı bir parça olarak yalnızca bu sayfada indirilir. Bütün bölümler birinci şahıstır ve bakış serbesttir (360°, yukarı-aşağı yalnızca boyun sınırı).

## Dosya yapısı
```
src/app/games/galata/
  GalataTowerGame.tsx   ana bileşen: bölüm akışı, dokunma/klavye girdileri, arayüz, giriş sahnesi
  store.ts              Zustand durumu (bölüm, kat, bulunan armalar, dinlenen vitrinler, manzaralar; "tamamlandı" kalıcı)
  SquareScene.tsx       0. meydan: kulenin dibindeki sokaklar, dükkân cepheleri, kalabalık
  meydan.ts             meydan ve sokak düzeni, yürünebilir alan, kule kapısı, dükkânlar (saf, test edilir)
  dunya.ts              tek dünya: meydan, şehir ve katlar bir kez kurulur; her karede görünürlük ve yükseklik (kapı/merdiven geçişinde kararma yok)
  basamak.ts            katların yüksekliği, düz ve sarmal merdivende konum → yükseklik ve kat (saf, test edilir)
  katlar.ts             kat yükleyici: komşu katları önceden indirir, çözer, ekran kartına gönderir
  katMalzeme.ts         katların malzemesi: hazır ışık haritası + odaya göre düzeltilmiş yansıma
  DungeonScene.tsx      1. zindan: fener spot ışığı + fener shader'ı (armalar yalnızca koninin içinde görünür)
  dungeon.ts            zindan ölçüleri, armalar, koni tespiti (saf, test edilir)
  StaircaseMechanic.ts  2. merdiven: sarmal yükseklik, nefes, pencereler (saf, test edilir)
  firstPerson.ts        birinci şahıs yürüme, alanlar, engeller, bakış ölçümü (saf, test edilir)
  Player.tsx            birinci şahıs kamera ve bölüm kuralları
  StaircaseScene.tsx    sarmal merdiven, pencere aralıklarından süzülen ışık
  ExhibitScene.tsx      3. sergi katı: vitrinler, otomatik kilitlenen yörünge kamera
  exhibits.ts           vitrin içerikleri ve kilitlenme mantığı
  TerracePanorama.tsx   4. teras: gün batımı, şehir, 4 bakış noktası, panorama kamerası
  Skyline.tsx           teras silueti: Tarihi Yarımada tepeleri (arazi), Süleymaniye, Ayasofya, Sultanahmet, Yeni Cami, Kız Kulesi, Galata Köprüsü
  panorama.ts           bakış noktaları, gerçek koordinattan pusula yönü, kaba su maskesi (saf, test edilir)
  TowerExterior.tsx     kulenin dış görünüşü (prosedürel)
  textures.ts           1K prosedürel taş dokusu + normal haritası, arma çizimleri
  AudioManager.ts       kat bazlı sentezlenmiş ses ve çapraz geçiş (konuşma yok)
  device.ts             kademe, pil tasarrufu, WebGL algılama
  Fallback.tsx          WebGL yoksa fotoğraf + yazılı anlatım
src/app/pages/GalataPage.tsx   rota; tests/galata.test.ts
```

## Bölümler ve mekanik gerekçeleri
Kontroller her bölümde aynı: masaüstünde WASD/oklar yürür, fareyle basılı tutup sürükleyerek bakılır (imleç kilitlenmez; isteyen Ayarlar'dan açar);
Oyun **dışarıda, kulenin dibindeki meydanda** başlar; basamaklardan çıkılıp açık kapıdan **yürüyerek** 0. kata girilir (kararma ve yükleme ekranı yok).
Görevler isteğe bağlıdır; ≡ menüden istenen bölüme geçilir;
telefonda sol joystick yürür, ekranın geri kalanında sürükleme bakar. Kamera, yürüme ve bölüm kuralları `Player.tsx`'te,
saf hareket mantığı `firstPerson.ts`'te.

| Bölüm | Mekanik | Neden |
|---|---|---|
| Meydan (Kuledibi) | Kulenin dibindeki kalabalık meydanda ve ondan çıkan 5 sokakta (Galip Dede, Yüksek Kaldırım, Camekan, Galata Kulesi Sokağı, Büyük Hendek) yürü; dükkânlara yalnızca bakılır (inceleme kartı yok), kahve masalarına oturulur; kule kapısından yürüyerek içeri girilir | Kuleye gelen herkes önce Kuledibi'nin kalabalığından geçer; çevredeki esnaf (müzik aletçileri, simitçi, kahvehane) kulenin bugünkü hayatıdır |
| Zindan (Ceneviz) | Odada serbest dolaş; fener baktığın yere düşer; 3 gizli armaya feneri 1,2 sn tut; sonra ışıklı kapıya yürü | 16. yy'da kule zindandı; karanlık + tek ışık yavaş ve dikkatli bakmayı öğretir |
| Merdiven | Sarmal merdiveni yürüyerek çık (konumun açısından basamak yüksekliği). Çıkmak nefes harcar; nefes azalınca adımlar ağırlaşır, durunca (pencere önünde daha hızlı) dolar. 3 sahanlık penceresinden bakınca kulenin tarihinden bir an anlatılır | Dar sarmalı çıkmak yorucudur; nefes molası tempoyu yavaşlatır, pencereler molayı ödüllendirir |
| Sergi (Osmanlı → Cumhuriyet) | Salonda dolaş; vitrine yaklaşıp bakınca "İncele" (E); 4 vitrin bitince terasa çıkan kapıya yürü | Müze katında beceri değil dinleme istenir |
| Teras (bugün) | Balkonda kulenin çevresinde yürü; dört tarihi noktayı bakışınla bul (görev rozeti yönü söyler); dürbün (Z) yakınlaştırır | Tırmanışın ödülü manzaradır; noktayı kendin aramak bakmayı anlamlı kılar |

Kaybetme ve süre baskısı yok. Nefes tükenince oyuncu durmaz, yalnızca yavaşlar (hızın %30'u).
Kısa tutulan nefes cezasız tekrarlanır. Kaydıramayanlar için ekranda "basamak çık" düğmesi de vardır.

### Meydan: tahmin ve temsil (açıkça)
- Sokakların adı ve kuleden çıkış **yönü gerçektir** (Overture/OSM yol çizgileri); oyunda her biri düz çizgidir. Galip Dede gerçekte kuleye doğrudan bağlanmaz, Şahkapısı Sokağı'ndan geçilir. Genişlik, uzunluk ve meydan dairesi (yarıçap 24 m) **tahmindir**.
- Dükkânlar kulenin çevresindeki **gerçek işletmelerdir** (`dukkanlar.ts`, 122 işletme + Ceneviz Cafe): ad ve adres [Overture Maps Places](https://docs.overturemaps.org/guides/places/) 2026-12-16 sürümünden, tür verinin kategorisine bakılarak elle yazıldı, sıra ve kaldırım gerçek konumdan (`scripts/galata_dukkanlar.py`). Aralıklar açıldığı için metre metre aynı yerde değildir; aynı türdekiler aynı vitrin çizimlerini paylaşır. **Cephe, vitrin ve tabela tasarımı temsilîdir**, logo kullanılmaz. Bir işletme kapanmış ya da taşınmış olabilir (tek tek doğrulanmadı). Haritada adı olmayan cepheler tabelasızdır. Simit arabası temsilîdir; Galata Mevlevîhanesi gerçekte kuleden ~400 m uzaktadır, Galip Dede Caddesi'nin ucuna kondu.
- Kalabalık uğultusu, martılar ve sokak müziği notaları Web Audio ile sentezlenir (ses dosyası yok).
- **İnsanlar:** 12 gövde (`public/galata-kulesi/insan/k<i>.bin/.webp`), [MakeHuman](https://github.com/makehumancommunity/makehuman) CC0 beden verisinden Blender'da üretilir (`scripts/blender/galata_insan.py`, ardından `scripts/galata_insan_paket.py`): kıyafet, saç, başörtüsü, şapka, sırt çantası ve telefon ayrı parçalardır; renkler kişiye göre değişir. Kişiler kurgusaldır.
- İnsan hareketleri kodla üretilir (`insan/hareket.ts`: 13 klip; basan ayak yerde durur), kim nerede ne yapıyor `insan/plan.ts`, çizim `insan/Kalabalik.tsx` (yakında ~7000, ortada ~1100, uzakta ~340 üçgen; iskelet ekran kartında). Sağ el telefonu kavrayacak biçimde modellenmiştir; telefon tutan kol, ekran yüze bakacak şekilde ters kinematikle çözülür.
- Meydanın telefondaki performansı (kalabalık, cepheler) **ölçülmedi**.

## Şanlıurfa ile tutarlılık
| | Şanlıurfa (`public/sanliurfa-oyun`) | Galata |
|---|---|---|
| Bağımsız oyun, kendi döngüsü | ✓ | ✓ |
| Şiddetsiz, sakin keşif; toplama | ✓ 3 hatıra taşı | ✓ katlardaki eşyalar, 4 manzara |
| Rehber anlatımı | NPC diyalogları (yazılı) | Bilgi kartı (yazılı; sesli okuma yok) |
| Ortam sesi | Yüzeye göre ayak sesi, kalabalık, martı | Kat bazlı: kalabalık + sokak müziği (meydan), damla, ayak sesi + nefes, oda tonu, rüzgâr + martı |
| Kamera | ✗ birinci şahıs **serbest fareyle bakış** | ✓ her bölümde kilitli/önayarlı |
| Yükleme | Three.js CDN'den (internet gerekir) | Uygulama içinde, CDN yok |
| Pil / WebGL'siz yedek | yok | var |

Şanlıurfa oyununa dokunulmadı.

## İstenenden farklı yapılanlar (açıkça)
- **GLB model yok.** Depoda lisanslı bir Galata Kulesi modeli bulunmadığı ve buradan indirilemediği için kule prosedürel geometriyle
  çizildi. Bu yüzden varlık boyutu 0 MB (6 MB sınırının altında). Taş için 1K prosedürel doku + ondan Sobel ile üretilen normal haritası kullanıldı.
  Gerçek bir GLB eklenecekse `TowerExterior.tsx` yerine `useGLTF` ile yüklenmeli ve 6 MB sınırı korunmalı.
- **HDRI dosyası yok.** Gün batımı ortam haritası sahnede üretilir (drei `Environment` + `Lightformer`), gökyüzü drei `Sky` shader'ıdır.
- **Hacimsel ışık taklittir.** Merdivende üstel sis + toplamalı ışık konileri kullanıldı; gerçek ışın yürütmeli (raymarch) hacimsel ışık mobilde pahalıdır.
- **360° fotoğraf yok.** WebGL'siz yedek, Vikipedi/Wikimedia Commons fotoğraflarını sırayla gösterir ve metni tr-TR okur.
- **Ses dosyası yok.** Tüm sesler Web Audio ile sentezlenir. Sesli anlatım kapatıldı; metinler ekranda okunur.
- Şehir dokusu ve kıyı çizgisi **kabadır** (blok kutular, elle yaklaşık su maskesi); yalnızca 4 bakış noktasının yönleri gerçek koordinatlardan hesaplanır.

## Dış cephe ayrıntıları (fotoğraflardan tahmin)
`TowerExterior.tsx` kullanıcının verdiği fotoğraflara göre aşağıdan yukarı şöyle çizildi (sayılar ve yükseklikler **fotoğraftan tahmindir, ölçülmedi**):
- Kesme taş kaide; hafif daralan, gri-bej moloz taş gövde (`facadeTextures()` içindeki prosedürel doku + normal haritası).
- Kapı: ahşap kemer, kesme taş çerçeve, üstünde mermer kitabe (temsilî; gerçek yönü ve metni doğrulanmadı).
- Gövde boyunca merdivenin sarmalını izleyen 4 sıra × 10 küçük pencere.
- ~40,9 m'de 12 camlı kemerli pencere kuşağı, silme.
- Krem sıvalı kat: 16 camlı kemer, aralarında 16 plaster.
- 48 üç kademeli konsol, aralarında küçük kemerler, korniş; balkon döşemesi ve demir korkuluk (200 parmaklık).
- Üst kat: 16 camlı kemer, saçak, 64 modilyon.
- Kurşun kaplı külah (48 nervür) ve altın renkli alem.

**Güncel durum — GLB model:** Dış görünüş artık Sketchfab'daki
[Galata Kulesi / Galata Tower – 3D Model](https://sketchfab.com/3d-models/galata-kulesi-galata-tower-3d-model-f8cf2b1df2764cabb1ae0f4a744515fc)
modelinden gelir (yazar [mikaillbayramm18](https://sketchfab.com/mikaillbayramm18),
[CC BY 4.0](http://creativecommons.org/licenses/by/4.0/); oyun menüsünde de anılır). Değişiklik: gltf-transform ile
sadeleştirildi (~222k → ~97k üçgen), dokular 1024 px WebP, meshopt sıkıştırma; 30 MB → 3,7 MB
(`public/galata-kulesi/galata-kulesi.glb`). Model yüklenemezse yukarıdaki prosedürel kule gösterilir.
Modelde toplam yükseklik kaynaktaki 66,9 m ile aynı, ama balkon döşemesi 45,0 m'dedir (kaynak: 51,65 m). Oyunda teras
modelle uyuşsun diye `TOWER.terraceY = 45.0` yapıldı; bu fark **çözülmedi**. Telefonda yükleme süresi ve FPS **ölçülmedi**.

**Yükseklik çelişkisi (prosedürel yedek için):** Kaynaklar toplam 66,9 m ve teras 51,65 m verir; ama fotoğraflarda külah bu oranlardan daha dik ve uzundur.
Prosedürel kulede teras 51,65 m'de bırakıldı, külah fotoğraf oranıyla çizildi (uç ~70 m, alem ~73,5 m).
Yeni geometrinin telefondaki performans etkisi **ölçülmedi**.

## Mobil test kontrol listesi
Geliştirme ortamında yalnızca ekran kartsız tarayıcıda (swiftshader, ~9 FPS) işlevsel test yapıldı. **Gerçek telefonda FPS ölçülmedi.**
- [ ] Orta segment Android (Adreno 6xx) ve iPhone 11/12'de her bölümde 45+ FPS (Chrome DevTools / Safari Web Inspector, 30 sn)
- [ ] Teras en ağır bölüm: şehir 3–6 katlı binalardan oluşur, sayısı kademenin 4 katı (düşük 2000, orta 4400, yüksek 7200 bina; gövde ve çatı iki InstancedMesh). Gerçek telefonda FPS ölçülmedi; düşükse çarpan azaltılmalı
- [ ] Meydan: başlangıçta kuleye bakılıyor; sokaklarda yürünüyor, kuleye çarpınca itiliyor; dükkânda düğme çıkmıyor; kapıdan yürüyünce kararma olmadan 0. kata giriliyor
- [ ] Merdivenler: -1. kattan 8. kata yürünerek çıkılıyor ve iniliyor; kat değişirken takılma yok (**telefonda ölçülmedi**)
- [ ] Zindanda gölge kapalı (spot ışığı `castShadow={false}`), terasta açık; `?q=low` ve pil < %20 iken terasta da kapalı
- [ ] Zindan: parmakla sürükleme feneri yönlendiriyor, ileri/geri düğmeleri basılı tutulunca yürüyor
- [ ] Merdiven: W ya da joystick ile basamaklar çıkılıyor; nefes azalınca yavaşlıyor, durunca ve pencere önünde doluyor; pencereye bakınca kart açılıyor
- [ ] Sergi: vitrine yaklaşınca kamera kilitleniyor; "Devam" kilidi açıyor
- [ ] Teras: balkonda yürünüyor; noktaya bakınca (dürbünle daha kolay) kart açılıyor; dördü bulununca "Turu bitir"
- [ ] Ses ilk dokunuştan sonra başlıyor; meydanda kalabalık uğultusu duyuluyor, kapıdan girince söner; hiçbir yerde konuşma sesi yok; iOS'ta sessiz mod anahtarı
- [ ] WebGL kapalı tarayıcıda fotoğraf + "Dinle" çalışıyor
- [ ] Dikey tutulan telefonda yatay çevirme ipucu görünüyor
- [ ] Bellek: bölümler arası geçişlerde (Safari) çökme yok

## Tarihsel bilgiler ve doğrulanamayanlar
**UNESCO notu:** Galata Kulesi, UNESCO'nun "İstanbul'un Tarihi Alanları" (356) listesindeki dört bileşen alanın (Sultanahmet, Süleymaniye, Zeyrek, Kara Surları) içinde değildir; bu yüzden oyunda UNESCO mirası olarak etiketlenmedi. UNESCO kaynağı yalnızca terastan görülen Ayasofya ve Süleymaniye için kullanıldı.

Kullanılanlar: 1348 Ceneviz yapımı ve "Christea Turris" adı; 16. yy'da Kasımpaşa tersanesindeki esirler için zindan;
18. yy'dan itibaren yangın gözetleme; 1794 yangını; 1965–67 onarımı; 6 Ekim 2020'de müze olarak açılış; Hezarfen efsanesi (Evliya Çelebi).

Doğrulanamayan ya da yaklaşık olanlar: gövde çapı (~16,4 m) ve duvar kalınlığı (~3,75 m), teras yüksekliği (~51,65 m) —
yaygın olarak verilen değerler, birincil kaynakla doğrulanmadı. Yükseklik kaynağa göre 62,59 m (külahsız) ya da 66,9 m (külahla).
Zindan geçidinin biçimi, armaların yeri ve merdivenin basamak sayısı **kurgusaldır**. Hezarfen'in uçuşu kanıtlanmamış bir efsanedir ve oyunda öyle anlatılır.

**Teras manzarası — gerçek şehir verisi:** Kulenin 262–4300 m çevresindeki ~53 300 bina gerçek taban çizgisinden yükseltilir
(`OsmCity.tsx`, `galata-binalar.bin`; 1,5 km'den sonra taban sadeleştirilir, 35 m²'den küçükler atılır). Dışbükey ve 1500 m²'den küçük tabanların çoğu
kırma kiremit çatı alır, kalanı düz damdır; cepheler dört üsluptan biridir; her üslubun 80 penceresi tek tek değişir ve her bina dokunun farklı yerinden başlar.
- **İçi boş kabuk:** seyirci hep kulede olduğu için kuleden görünmeyen duvar ve çatı yüzleri hiç üretilmez, köşe verisi sıkıştırılır (44 → 24 bayt) ve şehir altı
  dilime bölünür (yalnız bakılan yön çizilir). Ölçülen: 53 268 bina 932 bin köşe / 389 bin üçgen / 21 MB; aynı şehir dolu olsa 1 736 bin köşe / 735 bin üçgen / 38 MB.
  Kademeye göre ilk 18 000 (2,3 km), 39 600 (3,4 km) ya da hepsi yüklenir; kalan uzaklığı silüet şeritleri doldurur.
- **Ağaçlar:** ~64 600 ağaç; konumlar gerçek ağaç noktaları, ağaç sıraları ve park/orman/mezarlık alanlarından (alan içindekiler rastgele, tohumlu).
  Her biri Blender'da modellenmiş ağacın saydam görüntüsüdür ve kameraya döner (ağaç başına 2 üçgen). Tür dağılımı temsilîdir; mezarlıklarda servi.
- **Yollar:** ~500 km gerçek yol çizgisi araziye oturan şeritlere çevrilir (`Roads.tsx`, `galata-yollar.bin`): kaldırım, bordür, şerit çizgisi. Genişlikler yol sınıfından
  tahmindir. Araçlar temsilîdir. Altındaki zemin dokuları: yakın 4,8 km ~1,2 m/px, uzak 9 km ~4,4 m/px. Su maskesi gerçek kıyı çizgisidir (`waterMask.ts`).

Bina yükseklikleri çoğunlukla **temsilîdir**: verilerin ~%2'sinde kat sayısı ya da yükseklik var, kalanına kimliğinden türetilen 3–7 kat verilir; çatı biçimi tabandan türetilir.
Üretim: `scripts/galata_binalar.py`, `galata_agac.py`, `galata_yol.py`, `galata_zemin.py`, `galata_su.py` (Overture Maps 2026-12-16, anonim S3); ağaç modeli
`scripts/blender/galata_agac_model.py`. Telefonda kare hızı ölçülmedi.

**Dükkânlar (3B):** `scripts/blender/galata_dukkan.py` 42 mağaza içini (ışığı hesaplanmış, tek dokulu) ve ortak cephe parçalarını (dört cephe biçimi, tente, masa, saksı, pano, stand) modeller;
`scripts/galata_dukkan_paket.py` oyuna hazırlar. `dukkanPlani.ts` her işletmeye türüne uygun iç, cephe ve rengi **tekrarsız** dağıtır: komşu iki dükkânın içi, rengi ve tentesi farklıdır, iç + ayna + cephe + renk bileşimi hiçbir iki dükkânda aynı değildir (`tests/galata.test.ts`). Kafelerin 5, restoranların ve butiklerin 3 ayrı içi vardır; aynı içi kullananlar ayna ve ton farkıyla ayrılır. `Shopfronts.tsx` çizer: 24 m'den yakındakiler gerçek 3B'dir ve
türün modeli ilk gerektiğinde indirilir (0,1–0,6 MB), uzaktakilerin içi önden çekilmiş görüntüdür. **Tasarımlar temsilîdir**; tür gerçektir, hiçbir mağazanın iç ya da dış kopyası değildir.

## Kaynaklar
- [Overture Maps — buildings / base (OpenStreetMap + Microsoft ML Buildings, ODbL)](https://docs.overturemaps.org/) · [© OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright)
- [Sketchfab — Galata Kulesi / Galata Tower – 3D Model (mikaillbayramm18, CC BY 4.0)](https://sketchfab.com/3d-models/galata-kulesi-galata-tower-3d-model-f8cf2b1df2764cabb1ae0f4a744515fc)
- [Wikipedia — Galata Tower](https://en.wikipedia.org/wiki/Galata_Tower)
- [Kültür Envanteri — Galata Kulesi](https://kulturenvanteri.com/en/yer/galata-kulesi/)
- [Archnet — Galata Kulesi](https://archnet.org/sites/8254)
- [Google Arts & Culture — Galata Tower: A Timeless Icon of Istanbul (Kültür Varlıkları ve Müzeler Genel Müdürlüğü)](https://artsandculture.google.com/story/iQVBpoYAf5pRQw)
- [UNESCO — Historic Areas of Istanbul](https://whc.unesco.org/en/list/356/)

## İç mekân (referanslara göre)
Zindan, merdiven ve sergi katı `interiorTextures.ts`teki ortak prosedürel dokular ve geometriyle çizilir (görüntü dosyası yok; CanvasTexture + Sobel normal haritası; UV'ler metre cinsinden).

**Referansa dayananlar**
- Kullanıcının verdiği iç mekân fotoğrafı (merdiven): iri koyu gri/mavimsi moloz taş + kalın açık kireç harcı, kırmızı tuğla beşik tonoz, tuğla kemerli nişler, bej basamaklarda burunda siyah kaymaz şerit, iki duvar boyunca sıcak LED'li tutamak. Merdiven bu yüzden dar, tonozlu bir geçit olarak yeniden çizildi (`StaircaseMechanic.ts`: iç duvar yarıçapı 2,3 m, turda 24 basamak × 0,16 m).
- [Wikimedia Commons — Interior of Galata Tower](https://commons.wikimedia.org/wiki/Category:Interior_of_Galata_Tower) dosya **açıklamaları**: müzede [Galata surlarından kitabeler](https://commons.wikimedia.org/wiki/File:An_inscription_from_the_Walls_of_Galata.jpg) ve [Haliç zinciri](https://commons.wikimedia.org/wiki/File:Galata_Kulesi_Hali%C3%A7_Zinciri.jpg) sergilenir; kule [2020 restorasyonuyla müzeye dönüştü](https://commons.wikimedia.org/wiki/File:GALATA_KULES%C4%B0.jpg); [5. katta dairesel pencereler](https://commons.wikimedia.org/wiki/File:A_circular_window_of_the_Galata_Tower_(5th_floor).jpg) ve [yenilenmiş asansörler](https://commons.wikimedia.org/wiki/File:Galata_Tower-elevators_(ground_floor).jpg) vardır. **Not:** Bu çalışmada Commons fotoğraflarının kendisi indirilemedi (sunucu otomatik istemciye 429 döndürdü); yalnızca adları ve açıklamaları kullanıldı, görüntüler karşılaştırılmadı.
- Duvar kalınlığı 3,75 m (yaygın değer, doğrulanmadı): pencere ve kapı boşlukları bu derinlikte, içe doğru genişleyen (şevli), tuğla kemer başlıklı tüneller olarak çizildi.

**Temsilî / tahmin olanlar**
- Zindanın biçimi (tonozlu dikdörtgen oda, kuşak kemerler, nişler, duvar halkaları ve zincirler) kurgusaldır.
- 2. kattaki rasathane sergisi kullanıcının fotoğrafına göre modellendi (pano, kavisli masa, cam vitrin, aletlerin yeri). Minyatür ve aletler temsilî çizimdir, müzedeki eserlerin kopyası değildir; pano metinleri bu oyun için yazıldı.
- Sergi katının tuğla basık kubbesi, açık renk taş döşemesi, tavandaki spot rayı, LED'li silme, vitrin ve pano tasarımı tahmindir; mermer kitabelerin yazısı okunmaz temsilî çizgilerdir. Gerçek müzedeki asansör çekirdeği, oda ortası yürünebilir kaldığı için çizilmedi.
- Pencere sayısı/yeri, niş yerleri ve tüm ölçüler oyun düzenine göre seçildi, ölçülmedi.
- Telefonda performans **ölçülmedi** (statik parçalar malzeme başına tek mesh; merdivende oyuncuyu izleyen tek LED ışığı + 3 pencere + kapı ışığı; sergide 4 spot + 2 nokta ışığı). Yalnızca ekran kartsız tarayıcıda (swiftshader) görsel olarak denendi, 390×844 dikey ekran dahil.

## Kule katları (-1 … 8)
Kapıdan yürüyerek 0. kata girilir ve çıkılır. Katlar arasında **merdivenle yürünür** (tavan ve döşemede gerçek boşluk; 7 → 8 sarmal) ya da asansöre bakıp **E** ile kat seçilir. VR'da merdivende yürüme yoktur, asansör kullanılır. Görev yoktur; eşyalar E ile incelenir, nişlerin içine yürünür.
8. kat salonu ile teras **tek sahnedir** (plan `hall.ts`, kesikler `TowerExterior.tsx`): salon, kule modelinin tepesindeki gerçek boşluğa oturur; modelde kemerlerin arkasını kapatan yüzey ve cam gölgelendiricide kesilir, beş açık kapıdan yürüyerek çıkılır (yükleme ya da kararma yok).
Kule modelinin gövdesi iç katların toplamından yüksektir: -1…3. katlar kapıyla, 4…8. katlar terasla hizalıdır; 3 ile 4 arasında dünya ve oyuncu aynı karede 14,3 m kaydırılır (merdiven boşluğundan görünmez).
**Takılmaması için:** oyuncunun katı ve komşuları arka planda indirilir, görüntüleri çözülür, malzemeleri derlenir ve ekran kartına gönderilir; kat değişince yalnızca görünürlük değişir. Bellekte en çok 3 (düşük), 5 (orta) ya da 10 (yüksek) kat tutulur.

**Nasıl üretilir:** Plan `floors.ts`tedir (niş, ayak, eşya yerleri; çarpışma da buradan). Katlar bu plandan Blender'da modellenir ve ışıkları Cycles ile önceden hesaplanır; oyunda hiç ışık kaynağı yoktur.
```bash
npx vite-node scripts/blender/dump-galata-katlar.ts > plan.json
python scripts/blender/galata_katlar.py plan.json HAM    # pip install bpy; isteğe bağlı: kat listesi, boyut, örnek sayısı
python scripts/galata_kat_isik.py HAM public/galata-kulesi/katlar    # ışık haritası ve yansıma → WebP; .glb'ler elle kopyalanır
python scripts/galata_kat_doku.py                                    # taş, tuğla, parke dokuları
python scripts/galata_gorsel.py                                      # temsilî gravürler ve eski fotoğraflar (eser/*.webp)
node scripts/galata_minyatur.cjs KLASOR                              # 2. kat: rasathane minyatürü, usturlap yüzü, rubu tahtası (PNG → eser/*.webp, Pillow kalite 80)
python scripts/blender/galata_hezarfen.py MAKEHUMAN/data figur.png   # 2. kattaki Hezârfen görüntüsü: figür…
python scripts/galata_hezarfen_paket.py figur.png scripts/kaynak/hezarfen-fon-kuleli.webp scripts/kaynak/hezarfen-fon-kulesiz.webp public/galata-kulesi/katlar/eser/hezarfen.webp   # …ve fon
```
`manzara.jpg` (pencere dışı) oyunun kendi şehrinin kule çevresinden, y 27 m'den çekilmiş 360° görüntüsüdür; bütün katlarda aynıdır, yani alt katlardan da aynı yükseklik görünür. 7. kat maketi terastaki gerçek binaların küçültülmüşüdür (`MaketCity.tsx`).

**Fotoğrafa dayananlar** (Google Street View, Nisan 2023, kullanıcı gönderdi): 1–5, 7 ve 8. katların genel düzeni, taş duvar ve ışınsal tuğla kemerler, zemine inen nişler, gravürlü köşeli asansör duvarı, kat panosu, sergilerin türleri, 7. kattaki sarmal merdiven ve ışık halkası, 8. kattaki plaster ve kemerler, banklar, zemin kakması. Kat adları kat panolarından okundu.
**Temsilî olanlar:** -1, 0 ve 6. katların tamamı (fotoğrafları yok); bütün ölçüler (yarıçap 5,6 m varsayım); eşyaların açıları; kitabe kabartmaları, pano metinleri, ekran görüntüleri; 7. ve 8. kattaki asansör (gerçekte 8. kata merdivenle çıkıldığı görülüyor); düz merdivenlerin yeri ve kapı önündeki taş basamakların biçimi; 5. kattaki vitrinlerin içi (dört vitrin birbirinden farklıdır; tabak ve çiniler İznik, Bizans ve Çanakkale seramiğinden esinlidir, belirli bir eserin kopyası değildir); Hezârfen görüntüsü (dönemden kalma resmi yoktur; kıyafeti ve kanatları yorumdur).
Yük: kat başına yaklaşık 0,4–1,4 MB (model + ışık haritası), ortak dokular ~1,3 MB. Gerçek telefonda FPS **ölçülmedi**.

**Kullanılan eser (kamu malı):** Eugène Flandin, *Rue de Galata (Constantinople)*, 1853 — `katlar/eser/flandin.jpg`, 3. katta ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rue_de_Galata_(Constantinople)_-_Flandin_Eug%C3%A8ne_-_1853.jpg)). Öteki gravür ve fotoğraf çerçeveleri, asansör duvarındaki resim ve rasathane minyatürü **temsilîdir**: oyundaki kule ve şehrin gravür görünümü verilmiş hâli ya da tuval çizimidir (`katTextures.ts`); müzedeki eserlerin kopyası değildir.

Kaynak: [Wikipedia — Galata Tower](https://en.wikipedia.org/wiki/Galata_Tower).
