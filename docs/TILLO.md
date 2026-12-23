# Siirt Tillo — "Işık Hadisesi" (kısa oyun)

Rota: `oyun/tillo` · Kod: `src/app/games/tillo/` (`site.ts` veri ve ışık hesabı, `yapi.ts` kütleler, `TilloModels.tsx` sahne, `TilloGame.tsx` oyun) · Test: `tests/tillo.test.ts` · Derinlik: kısa. Aralık 2026'da sıfırdan yapıldı.

## Oyun
- **Sahne:** Oyuncu doğudaki taş yoldan türbeye yürür, içeri girer. "Tepeye git" düğmesi 2,8 km doğudaki taş duvarın yanına götürür (aradaki kent ve arazi yalnızca manzaradır).
- **Işığın üç halkası:** gün (takvim), kuledeki aynanın açısı ve türbenin penceresi ("Işık yolu" penceresi, üstten görünüşlü).
- **Gün doğumunu izle:** Duvar → kule → sanduka olmak üzere üç sahne. Zincir hangi halkada kopuyorsa film orada biter ve bir kart nedenini söyler.
- **Hedef:** 5 durak, pencere ve ışık (7).

## Kaynaklarda bulunanlar
- **Düzenek:** Tepedeki duvarın penceresinden geçen ilk ışık türbenin kulesine, oradan sandukanın baş ucuna düşer; 21 Mart ve 23 Eylül'de. [Siirt Valiliği](https://www.siirt.gov.tr/isik-hadisesi) · [Kültür Müdürlüğü](https://siirt.ktb.gov.tr/TR-382549/kalatul-ustad-kalesi.html) · [Küre](https://kureansiklopedi.com/tr/detay/ismail-fakirullah-turbesi-isik-hadisesi)
- **Pencere:** 1960'lardaki onarımda düzen bozuldu, 2011'de TÜBİTAK ve üniversitelerin çalışmasıyla yeniden sağlandı. [TÜBİTAK](https://tubitak.gov.tr/tr/haber/uc-asirlik-tillo-isik-hadisesi-izleyenleri-buyuledi) · [Wikipedia](https://en.wikipedia.org/wiki/Tomb_of_%C4%B0smail_Fakirullah)
- **UNESCO:** 2015'te Geçici Liste'ye alındı.
- **Görünüm:** Yapının ve duvarın biçimi [Kültür Portalı](https://www.kulturportali.gov.tr/turkiye/siirt/gezilecekyer/smail-fakirullah-hazretleri) ve [Rehbername](https://www.rehbername.com/gezilecek-yerler/tarihi-yapilar-ve-anitlar/ismail-fakirullah-turbesi) fotoğraflarına bakılarak modellendi. Fotoğraflar siteye konmadı.

## Belirsiz ve çelişen
- **Uzaklık:** Duvarın türbeye uzaklığı kaynaklarda 2,5–4 km; haritadaki yeri 2,8 km doğuda.
- **Duvar penceresi:** Valilik 40×50 cm, Yedikıta 25×25 cm diyor; oyunda 40×50.
- **Yön:** Haritadaki konumlara göre duvar, türbeden 97° yönünde. Güneş ekinoksta 3° yükseklikteki ufku yaklaşık 92° yönünde aşar. Aradaki 5° fark açıklanamadı; oyunda güneşin kayması ekinoks gününe göre hesaplanır.
- **Ayna:** Kuledeki parçanın türü ve açısı için ölçü bulunamadı.

## Temsilî olanlar
- Türbenin bütün ölçüleri (plan ölçüsü bulunamadı), pencerelerin yeri, ayna açısı, ışığın içerideki yolu.
- Sandukaların sırası; hangisinin kime ait olduğu yalnız İsmail Fakirullah'ınki için fotoğraftaki yazıya dayanır.
- OSM'de çizili olmayan evler (yol boyundaki dolgu evler), mezar taşları, ağaçların yeri.

## Gerçek veri
- **Arazi:** AWS Terrain Tiles (yükselti), dört ayrı çözünürlükte. **Yollar ve 93 yapı:** © OpenStreetMap katkıcıları (ODbL). **Uydu:** Sentinel-2 cloudless, EOX (2016, CC BY 4.0).

## Model notları
- Pencerelerden kapalı olan taşla örülür; ışık huzmesi yalnız film sırasında çizilir.
- Tepedeki duvar kırık taş örnekleriyle örülüdür (`kuruDuvar`), yakın kaya zemini ayrı bir ağdır.
- Performans gerçek telefonda ve gözlükte ölçülmedi.
