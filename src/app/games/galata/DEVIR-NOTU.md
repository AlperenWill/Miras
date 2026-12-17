# Galata Kulesi — devir notu (sonraki oturum için)

Dal: `claude/elegant-wright-msv0as`. Kullanıcı istemedikçe PR açma. Kurallar için kök `CLAUDE.md`'ye bak:
yanıtlar Türkçe, açık tema, telefonda dikey ekranda da çalışmalı, kontroller `npx tsc --noEmit -p .`, `npx vitest run` ve `npx vite build`.

## Biten işler
- **Meydan (Kuledibi):** Oyun meydanda başlıyor. 12 dükkân var; oyuncu 4 dükkâna bakınca kule kapısından içeri giriyor (`meydan.ts`, `SquareScene.tsx`).
- **Dış görünüş:** Sketchfab'daki CC BY 4.0 model (yazar mikaillbayramm18) kullanılıyor: `public/galata-kulesi/galata-kulesi.glb`, 3,7 MB.
  - Model `TowerExterior.tsx` içinde yükleniyor; yüklenemezse prosedürel kule gösteriliyor.
  - Atıf menüde ve README'de var.
- **Teras yüksekliği:** Modele uysun diye 45,0 m yapıldı (`dungeon.ts` içinde `TOWER.terraceY`). Kaynaklarda 51,65 m yazıyor; bu fark hâlâ çözülmedi.
- **Kule katları (-1…8) yapıldı:** `floors.ts` (kat ve eşya verisi), `FloorScene.tsx` (sahne), yeni bölüm `kat` (`store.ts`).
  - Kule kapısı artık 0. kata açılıyor. Asansöre bakıp E'ye basınca kat seçme paneli açılıyor; 0. kattaki kapı meydana, 8. kattaki kapı terasa çıkarıyor.
  - Eski görevler (fener, nefes, vitrin) katlarda yok. Eşyalar yalnızca E ile inceleniyor; görev yok, kullanıcı görev verecek.
  - Eski zindan / merdiven / sergi bölümleri kodda duruyor ama akışta ve menüde yok.
  - Oda yuvarlak ve yarıçapı 5,6 m varsayıldı (ölçülmedi). Eşya yerleşimi temsilî. -1, 0 ve 6. katların fotoğrafı yok, tahmin.
  - İkinci geçiş: derin tuğla tonozlu pencere nişleri, siyah çelik merdiven, spot rayı, gravürlü asansör duvarı, açık renkli kireç harçlı taş.
  - Kalan: 8. katta hedef sayacı 0/0 gösteriyor; telefonda denenmedi; FPS ölçülmedi.
- **Main birleştirmesi:** Main dalı bu dala birleştirildi. Main'de adım sesi kaldırılmıştı.

## Kat kat iç mekân: fotoğraf tarifleri (katlar yapıldı, ayrıntı için)
Kullanıcı Google Street View'dan (Nisan 2023) iç mekân fotoğrafları gönderdi. Bu fotoğraflar önceki oturumda kaldı;
tarifleri aşağıda. Kulenin içinde -1'den 8'e kadar 10 kat var. Kat bilgileri her kattaki kat panosundan (totem) alındı.

**Kullanıcının istekleri:**
- Eski görevler (fener, nefes, vitrin) yeni iç mekâna **konmayacak**.
- Yeni görevleri kullanıcı kendisi verecek. Görev gelmezse katlar gezilebilir ve incelenebilir olsun.
- Katlar arasında asansörle geçilsin.

**Genel görünüm (bütün katlarda):**
- Duvarlar kireç harçlı moloz taş. Kemerler ve nişler tuğladan.
- Zemin geniş, açık meşe parke.
- Duvar diplerinde beyaz çakıl şeridi var.
- Tavan beyaz, ışıklar spot raylarında.
- İki altın renkli asansör kapısı var. Kapıların çevresindeki duvar, eski İstanbul gravürüyle kaplı.
- Siyah çelik, düz kollu merdiven, ince dikmeli korkulukla.
- Her katta buzlu cam bir kat totemi duruyor (kule kesiti ve kat listesi).

**Katlar:**
- **-1 — Müze mağazası (totemde yazıyor):** Fotoğrafı yok; sade bir kat yap.
- **0 — Giriş:** İçeriden fotoğrafı yok. Dışarıdan bilinenler:
  - Kuleye yandaki taş merdivenle çıkılıyor.
  - Merdivenin iki yanında taş istinat duvarı, üstünde çalılar ve siyah demir korkuluk var.
  - Kapının üstünde mermer kitabe ve arma kabartması, yanında aplik lamba var.
- **1 — Mağaza:**
  - Moloz duvarda tuğla kemerli nişler var.
  - Kilimlerin asılı olduğu ahşap dolap, fasulye biçimli ahşap sehpa, kırmızı "İSTANBUL" tişörtlerin asılı olduğu askı.
  - Kilim örtülü beyaz taş blok, ahşap ve çelik raf, manken.
  - Asansörün üstünde "Müze Mağazası" levhası.
- **2 — Simülasyon alanı:**
  - 4×4 ekrandan oluşan video duvarı; Hezârfen Ahmed Çelebi kanat takmış, uçuşa hazırlanıyor.
  - Kavisli beyaz sergi masası; arkasında "Galata Kulesi Rasathane Dönemi" panosu ve Takiyüddin'in rasathanesini gösteren minyatür.
  - Masada cam fanus içinde usturlap ve pusula gibi aletler.
- **3 — Süreli sergi, "Geçmişten Günümüze Galata Kulesi":**
  - Ortada silindir biçimli büyük bir totem var; üstünde kule gravürü ve T.C. Kültür ve Turizm Bakanlığı logosu.
  - Ahşap çerçeveli, kavisli bir pano; üstünde tel ızgara ve ızgaraya asılı gravürler.
  - Ahşap duvarda ekran.
  - Duvara gerilmiş tellerle asılı büyük siyah-beyaz kule fotoğrafları.
- **4 — Galata ve surları:**
  - Ceneviz armalı mermer kitabeler, beyaz ayaklara asılı.
  - Tuğla tonozlu nişte siyah çelik bir çerçeveye 5 amfora asılı.
  - Koyu mor bilgi panoları: "Galata ve Surları", "Galata ve Ceneviz Dönemi".
  - Haliç zinciri yerde yatıyor; niş içinde kırmızı zemin ve arkada bir duvar resmi var.
  - Ekranda Haliç haritası.
  - Kırmızı bantlı direklerle çevrilmiş "Docks et Ateliers du Haut Bosphore, 1912" mermer kitabesi.
- **5 — İstanbul ve Galata:**
  - Modern vitrinler: beyaz kaide üzerinde cam fanus; içlerinde seramik kâse ve tabaklar.
  - Pencerelere uzanan tuğla tonozlu derin nişler; sonlarında yeşil çerçeveli kemerli pencere.
  - Yuvarlak, tuğla çerçeveli küçük pencereler.
  - Ahşap bank.
- **6 — Geçiş alanı:** Fotoğrafı yok.
- **7 — İstanbul maketi:**
  - Beyaz sıvalı salon, yeşil çerçeveli ve yelpaze camlı kemer pencereler.
  - Ortada büyük, yuvarlak bir İstanbul maketi duruyor; çevresi cam fanusla kapalı, altı siyah kaide, kırmızı dokunmatik ekranlar.
  - Pencere önlerinde dürbünler ve ahşap kavisli banklar.
  - Gri, sarmal çelik bir merdiven 8. kata çıkıyor; tavanda ışık halkası var.
- **8 — Seyir terası salonu:**
  - Beyaz kubbeli yuvarlak salon, plasterler arasında kemerli kapılar dizili.
  - Kapıların dışında dökme demir korkuluklu balkon var.
  - Parke zeminin ortasında kakma rüzgâr gülü, salonda ahşap banklar.
  - Merdiven boşluğunun çevresinde ahşap küpeşteli demir korkuluk dolaşıyor.

## İlgili dosyalar (`src/app/games/galata/`)
- `store.ts`: bölümler (meydan, zindan, merdiven, sergi, teras, son) ve ilerleme kaydı.
- `GalataTowerGame.tsx`: arayüz, menü, kartlar.
- `Player.tsx`: hareket ve olaylar.
- `StaircaseScene.tsx`, `ExhibitScene.tsx`, `DungeonScene.tsx`: şimdiki iç mekân. Fener, nefes ve vitrin mekanikleri bu dosyalarda; yeni iç mekânda bunlar olmayacak.
- `interiorTextures.ts`: moloz taş, tuğla ve kireçtaşı dokuları.
- `README.md`: hangi bilgilerin tahmin olduğu ve kaynaklar.
- `tests/galata.test.ts`: testler.
- Test ve ekran görüntüsü için `?debug` adresiyle açınca `window.__galata` kullanılabiliyor (`setChapter`, `tp`, `look`, `fp`).

## Açık sorunlar
- Kalabalıktaki insan figürleri basit.
- Sokaklar düz; Galip Dede Caddesi'nin eğimi yok.
- Hedef metni telefonda kesiliyor.
- Bir kalabalık figürünün elinde siyah küreler görüldü; nedeni bulunamadı.
- Telefonda FPS ölçülmedi.
