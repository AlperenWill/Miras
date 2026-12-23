# Zeugma Mozaik Müzesi — "Mozaiklerin Evi"

Aralık 2026'da sıfırdan modellendi. Kod: `src/app/games/zeugma/`
- `site.ts`: bina, katlar, duvarlar, mozaiklerin yeri, yürüme ve bulmaca. Saf veridir; `tests/zeugma.test.ts` bütün durakların yürünerek erişildiğini denetler.
- `ZeugmaModels.tsx`: 3B model. `heykel.ts`: Mars, togalı ve oturan heykel ağları. `isik.ts`: iç mekânın pişirilmiş ışık haritası.
- `ZeugmaGame.tsx`: oyun yöneticisi (ortak arayüz). `photos.ts`: kart fotoğrafları ve mozaik dokularının künyesi.

Kapsam: detaylı. Miras kaydı: `zeugma` (`src/data/heritage/guneydogu.ts`).

## Oyun
Oyuncu saçaklı avludan girer. Giriş katında villaların mozaikleri, sütunları ve duvar resimleri; merdivenle inilen alt katta hamam mozaikleri; üst katta asılı mozaikler ve karanlık odada "Çingene Kızı" vardır. Mars heykeli alt kattan yükselen sütunun üstünde durur. Kroki bulunulan katı gösterir.

Hedef 11: 10 ayrıntı (bina, kent, Poseidon, Akhilleus, Musalar, hamam, Mars, Europa, "Çingene Kızı", iade edilen parçalar) ve pano. Giriş katının doğu ucundaki masada Eros panosunun dokuz parçası döndürülerek onarılır.

## Gerçeğe dayananlar
- **Bina:** Ayak izi [OpenStreetMap yolu 322631331](https://www.openstreetmap.org/way/322631331) (© OpenStreetMap katkıcıları, ODbL). Kat düzeni ve renkler [resmî sanal tura](https://sanalmuze.gov.tr/muzeler/GAZIANTEP_ZEUGMA_MOZAIK_MUZESI/) bakılarak kuruldu; turdan görüntü kopyalanmadı.
- **Mozaikler ve duvar resimleri:** 21 doku Wikimedia Commons fotoğraflarından. Kırpıldı, perspektifi düzeltildi, rengi dengelendi. Yazar ve lisanslar: `public/foto/KAYNAKLAR.md` ve `photos.ts`.
- **Tarih:** Açılış 9 Eylül 2011; Seleukos Nikator, ikiz kent Apameia, 256'daki Sasani yağması ve kat içerikleri: [Müzede Tarih Dersi](https://muzedetarihdersi.com/zeugma-mozaik-muzesi/), [Türk Müzeleri](https://turkishmuseums.com/blog/detail/zeugma-mozaik-muzesi-nde-mutlaka-gormeniz-gereken-5-eser/10143/1), [Wikipedia](https://en.wikipedia.org/wiki/Zeugma_Mosaic_Museum).
- **Mars:** [Anadolu Ajansı, 2026](https://www.aa.com.tr/tr/kultur/zeugmada-yaklasik-2-bin-yillik-mars-heykeline-seyir-platformu-yapildi/3847880).
- **İade edilen parçalar:** [Daily Sabah, 2018](https://www.dailysabah.com/turkey/2018/12/08/iconic-gypsy-girl-welcomes-visitors-with-missing-pieces-retrieved-decades-later).

## Temsilî ya da doğrulanmamış
- Kat yükseklikleri, eserlerin tam yeri ve boyu, Mars platformunun yeri.
- Mars, togalı ve oturan heykeller; sütun ayrıntıları; arka duvardaki Fırat manzarası; üst kattaki aşınmış geometrik zemin.
- Avlunun karşısındaki bina, uzak kent ve saçağın kesiti. Gezilmeyen odalar kapalı duvar olarak bırakıldı.
- Dokuz eşit parçalı onarım bulmacası oyun içindir.
- Müze alanı için kaynaklar çelişir (1.700, 2.448, 3.000 m²); oyuna rakam konmadı.
- Gerçek telefon ve VR gözlüğünde hız ölçülmedi.
