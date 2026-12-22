# Kilis — Oylum Höyük: "Katman Katman" (kısa oyun)

Rota: `oyun/oylum` · Kod: `src/app/games/oylum/` · Test: `tests/oylum.test.ts` · Derinlik: kısa. Aralık 2026'da sıfırdan yapıldı.

## Oyun
- **Sahne:** Oyuncu kuzeybatıdaki kapıdan höyüğe çıkar, sağdaki Kuzeybatı Alan'a rampayla iner. Çevredeki köy, zeytinlikler ve bazilika uzak manzaradır; oralara gidilmez.
- **Kazı:** Dört katmanda E ile kazılır. Üstteki katman kazılmadan alttakine geçilmez: alttaki daha eskidir.
- **Katmanlar (yukarıdan aşağı):** yanmış hücre odalar (IVc, Erken Demir Çağı), silo çukuru (Va, Geç Tunç Çağı II), küllü çöplük ve heykelcikler (VIb, Orta Tunç Çağı II başı), sarayın mutfağı (VIc, Orta Tunç Çağı I).
- **Kesit panosu:** Her katmana bir dönem yerleştirilir.
- **Hedef:** 4 ayrıntı, 4 katman ve kesit.

## Dosyalar
- `site.ts`: höyük biçimi, kazı yüzeyi, yürüyüş, katmanlar, duraklar. `yapi.ts`: kütleler. `OylumModels.tsx`: malzemeler ve sahne.
- `arazi.json`: arazi yükseklikleri (yakında 20 m, uzakta 320 m aralık), höyük sınırı, 423 bina ve yollar. Eksenler: +x doğu, +z güney; başlangıç 36.69894 K, 37.17850 D.
- `public/oylum/uydu-*.webp`: Sentinel-2 cloudless 2016.

## Kaynaklarda bulunanlar
- **Boyut:** 460 × 320 m, yükseklik 37 m'ye varıyor. [Daily Sabah](https://www.dailysabah.com/arts/excavation-resumes-in-oylum-hoyuk-on-syrian-border/news)
- **Kazı:** 1980'lerin sonundan beri; bugünkü başkan Atilla Engin. Ulisim ve Kuilzila/Ukulzat adları öneridir. [Anatolian Archaeology](https://anatolianarchaeology.net/excavations-started-at-oylum-hoyuk-one-of-the-largest-mounds-in-the-middle-east)
- **Saray (VIc):** çok katlı, kerpiç, kuzeybatı–güneydoğu doğrultulu; duvarlar ortalama 1,80–1,85 m. Zeytin çekirdeklerinden MÖ 1900–1745. MÖ 18. yüzyılda yandı; mutfakta iki yetişkin kadının iskeleti bulundu. [Engin 2024](https://www.academia.edu/120372519/)
- **Diğer katmanlar:** kerpiçler yaklaşık 40 × 40 × 12 cm, kapı yaklaşık 90 cm, silo 4 m genişlik ve 2 m derinlik, oval fırın 3 × 2 m, küllü tabakada heykelcikler. [2019–2020 raporu](https://www.academia.edu/79404536/)
- **Mozaikli Bazilika:** 5.–6. yüzyıl, narteksle 45 × 21 m, üç apsis, mozaik zemin. [2006 kazısı](https://www.academia.edu/39724857/OYLUM_2006_MOZAIKLI_BAZILIKA_KAZISI)

## Gerçek veri ve lisanslar
- Höyük sınırı, binalar, yollar: © OpenStreetMap katkıcıları (ODbL).
- Uydu görüntüsü: Sentinel-2 cloudless, EOX (2016, CC BY 4.0).
- Kadın ve boğa heykelcikleri: emresahindd, Sketchfab (CC BY 4.0). Oylum'dan oldukları doğrulanmadı; ölçüleri büyütüldü.

## Temsilî olanlar
- **Höyüğün biçimi:** Sınırı gerçek. Yükseklik verisi tepeyi yumuşattığı için iki doruk ve boyun fotoğrafa bakılarak kodla kuruldu.
- **Kazı alanı:** Konumu ve ölçüsü fotoğraftan kestirildi. Dört düzlük, taban yükseklikleri, rampalar, saray ve hücre odaların planı kazı çizimi değildir. Saray kapıları oyunda geçilebilsin diye 1,2 m.
- **Buluntu yerleri, kaplar, ocak, örtüler, gereçler, kapı ve çitin ayrıntıları.**
- **Köy:** Ayak izleri gerçek; yükseklik, renk ve pencereler temsilî. Bazilika örtüsünün yüksekliği ve zeytinliklerin sınırları da tahmindir.

## Harita verisi notu
Haritadaki nokta yaklaşık 14 km batıdaydı; OpenStreetMap'teki höyüğe taşındı. `src/data/heritage/guneydogu.ts` içindeki özetin "köprü" ve "mühürler" ifadeleri doğrulanmadı, değiştirilmedi.
