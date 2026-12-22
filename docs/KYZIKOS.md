# Kyzikos Antik Kenti (Balıkesir) — "Hadrian'ın Tapınağı"

Oyun sıfırdan yeniden modellendi. Eski sürümde ayakta kırık sütunlar ve rampa vardı; bugün alanda ayakta sütun yoktur.

Kod: `src/app/games/kyzikos/`
- `site.ts`: ölçüler, arazi, galeriler, duraklar, yürünebilir alan, zaman merceği. Saf veridir, test edilir (`tests/kyzikos.test.ts`).
- `KyzikosModels.tsx`: 3B modeller. `KyzikosGame.tsx`: oyun yöneticisi (ortak arayüz). `arazi.json`: yükseklik ızgarası.
- `scripts/kyzikos/varlik.py`: dokuları (`public/kyzikos/`) ve yükseklik ızgarasını üretir.

Kapsam: kısa oyun. İki yer vardır, aralarında ok düğmesi ya da **G** ile geçilir: Hadrian Tapınağı ve amfitiyatro (yaklaşık 1,6 km kuzeydoğuda). Çevredeki ova, köyler, tepeler ve deniz yalnızca uzak manzaradır; oraya yürünmez.

## Oyun
9 durak ve zaman merceğinde (saat düğmesi ya da **T**) 2 eski hâl, toplam 11 hedef. Duraklar: höyük, dev başlık, basamaklar ve havalandırma delikleri, aslanlı blok, tonozlu galeri, kireç ocağı, höyüğün tepesi, amfitiyatro ayakları, Kleite deresi.

## Kaynaklardan alınanlar
- Tapınak bugün 6–8 m yüksekliğinde bir höyüktür. Güney kenarı 116,23 m; altında birbirine koşut yedi tonozlu galeri, beşinci basamakta 15 havalandırma boşluğu var. [DergiPark](https://dergipark.org.tr/tr/pub/ataunigsed/issue/45076/562991), [Kültür Envanteri](https://kulturenvanteri.com/en/asset/kyzikos-hadrian-tapinagi)
- Sütunların yüksekliği yaklaşık 21,3 m. 2013'te bulunan Korint başlığı 2,5 m yüksekliğinde, 1,9 m çapında, yaklaşık 20 ton. [Yapı](https://www.yapi.com.tr/haberler/kyzikostan-bir-dunya-harikasi-daha-cikti_112979.html)
- Kireç ocağı: çap 3,30 m, derinlik 2,50 m. Taşlar 20. yüzyıl ortasına kadar kireç için yakıldı. 1431'de Ancona'lı Cyriacus 31 sütunu ayakta gördü. [DergiPark](https://dergipark.org.tr/tr/pub/ataunigsed/issue/45076/562991), [Following Hadrian](https://followinghadrianphotography.com/2024/02/25/cyzicus/)
- Amfitiyatro yaklaşık 155 × 180 m; içinden Kleite deresi geçer, ayakları "Kaleler" diye anılır. [Kültür Envanteri](https://kulturenvanteri.com/en/asset/kyzikos-amfitiyatro)

## Temsilî ya da doğrulanmamış
- Galerilerin içi, uzunluğu, birbirine geçişi ve bugün girilip girilemediği. Yedi galeriden üçüne girilebilir.
- Podyumun kısa kenarı (modelde 62 m; kaynaklarda yaklaşık 70 m tahmini de var).
- Küçük mermer blokların yeri, aslanlı bloğun biçimi ve yeri.
- Amfitiyatro ayaklarının yeri ve biçimi (fotoğraflardan yaklaşık).
- Köy evleri, rüzgâr türbinleri, ağaçların tek tek yeri.
- Zaman merceğinin tamamı. Sütun düzeni 8 × 16 alındı; 8 × 15, 8 × 17 ve 6 × 15 önerileri de var. Alınlık, naos ve amfitiyatro cephesi canlandırmadır.
- Gerçek telefonda ve gerçek gözlükte performans ölçülmedi; VR yalnızca öykünücüde denendi.

## Görsel kaynaklar
- Uydu görüntüsü: [Sentinel-2 cloudless 2016, EOX](https://s2maps.eu) (CC BY 4.0). Yükseklik: [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/).
- Taş ve çakıl dokuları: [Poly Haven](https://polyhaven.com) (CC0). Mermer ve silme dokuları kodla üretildi. Çim, toprak ve asfalt dokuları Diyarbakır oyunuyla ortaktır (`docs/DIYARBAKIR-SUR.md`).
- Alan fotoğraflarına yalnızca bakıldı; hiçbiri oyunda yer almaz.
