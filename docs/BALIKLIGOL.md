# Balıklıgöl

Rota: `oyun/balikligol` · Kod: `src/app/games/balikligol/` · Test: `tests/balikligol.test.ts` · Derinlik: detaylı. Eski iki sayfanın (`public/sanliurfa-oyun`, `public/sanliurfa-vr`) yerine sıfırdan yapıldı; eski sayfalar silindi, VR'ın kullandığı three.js `public/miras-vr/vendor` klasörüne taşındı.

## Oyun
- **Yürünen yer:** göl çevresi, Rızvaniye Camii'nin içi ve medrese avlusu, park, Aynzeliha. Kent, kale ve Mevlid-i Halil Camii yalnızca uzaktan görünür.
- **10 durak** (E) ve **yem atma** (F ya da balık düğmesi; kıyıda suya bakınca). Kroki (M) durağa götürür.

## Gerçek veriden gelenler
- **Plan:** göller, cami ve medrese izleri, yollar, kale çevresi, 2.283 kent yapısı: © OpenStreetMap katkıcıları, [ODbL](https://www.openstreetmap.org/copyright). Araç: `scripts/balikligol/plan.py`.
- **Arazi:** [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/).
- **Modeller:** Sazan ve Urfa Adamı (Sketchfab, CC BY 4.0): `docs/TARAMALAR.md`. Taş dokuları üretilmiştir (`scripts/balikligol/doku.py`). Kale kayalığının dokusu Poly Haven (CC0).
- **Kart fotoğrafları:** Dosseman, CC BY-SA 4.0 (`public/foto/KAYNAKLAR.md`). Kapı köşkü, tepelikler, mihrap ve mahfil bu fotoğraflara bakılarak modellendi.

## Fotoğrafla karşılaştırıp düzeltilenler
Fotoğraflara yalnızca bakıldı; hiçbiri oyuna konmadı.
- **Rızvaniye:** iki dilimli ve çiçek uçlu tepelikler, basık kasnaklı taş kubbeler, kare kaideden yuvarlak gövdeye geçen minare, turkuaz halı, dershanedeki üç dilimli kemer kabartması ve kitabe, avlu havuzunun suyu. Kaynak: [EBA Okul Dışı Öğrenme](https://okuldisiogrenme.eba.gov.tr/mekan-detay/rizvaniye-camii-7553), [Şanlıurfa Kültür Atlası](https://www.urfakulturatlasi.com.tr/envanter/detay/rizvaniye-camii-ve-medresesi).
- **Halilürrahman:** kare minarenin boyu. Kaynak: [Kültür Portalı](https://www.kulturportali.gov.tr/turkiye/sanliurfa/gezilecekyer/halil-ur-rahman-camii--doseme-camii-), [Turkiye Routes](https://www.turkiyeroutes.com/historical/halil-urrahman-mosque).
- **Kale:** kayalık yamaç, daha yüksek duvar ve burçlar. Kaynak: [Kültür Portalı](https://www.kulturportali.gov.tr/turkiye/sanliurfa/gezilecekyer/urfa-kalesi-), [ŞURKAV](https://www.surkav.org.tr/kategori/50/urfa-kalesi).
- **Model hataları (ikinci tur):** ağaçlar baştan yazıldı (`agac.ts`); kale duvarı düz kademeli ve kare burçlu, iki sütun duvarın üstünde görünüyor; revak kemerleri uçlara eşit dağılıyor; tepelik uçları, minare kaidesi, kapı köşkünün arkası ve kornişi kapandı; güney kanat ile Halilürrahman Camii arasındaki boşluk dolduruldu; pencereler söveli; çimdeki renk dikişi gitti; Urfa Adamı kaideye oturdu, taramasındaki siyah kenarlar taş rengine çekildi.
- **Genel:** taşın rengi, gölün mat zeytin yeşili, kapının yanındaki duvar boşluğu, cami tavanının köşeleri, avluda zemine gömülen insanlar, ağaçların iri yaprakları.

## Kaynaklarda bulunanlar
- Göl yaklaşık 150 × 30 m, balıklar kutsal sayılır: [Vikipedi](https://tr.wikipedia.org/wiki/Bal%C4%B1kl%C4%B1g%C3%B6l)
- Rızvaniye Camii ve medresesi, 1736, Rıdvan Ahmet Paşa; üç kubbe, U planlı medrese, iki renkli mihrap ve kapı: [Şanlıurfa Kültür Atlası](https://www.urfakulturatlasi.com.tr/envanter/detay/rizvaniye-camii-ve-medresesi)
- Halilürrahman Camii, 1211 yenilemesi, kare minare: [Şanlıurfa Kültür Atlası](https://www.urfakulturatlasi.com.tr/envanter/detay/halil-ur-rahman-camii)
- Kaledeki 17,25 m'lik iki sütun: [EBA İl İl Türkiye Ansiklopedisi](https://f.eba.gov.tr/flippingbook/04-ansiklopediler/04-ansiklopediler-ansiklopediler-il-il-tu-rkiye2/files/assets/basic-html/page162.html)
- Urfa Adamı, 1993, MÖ 9000 dolayı: [Wikipedia](https://en.wikipedia.org/wiki/Urfa_Man)

## Temsilî ya da yaklaşık olanlar
- Yapıların yükseklikleri, kemer aralıkları ve süslemeleri fotoğraflardan okundu; ölçülmedi. Kale duvarının ve kayalığın yüksekliği de göz kararıdır. Cami içi, envanterdeki tarife göre kuruldu.
- İki sütunun ve Mevlid-i Halil Camii'nin yeri yaklaşıktır. Kent yapılarının kat sayısı, 560 m'nin ötesindeki yapılar, ağaçların yeri, çay bahçesi ve yem tezgâhı temsilîdir.
- Urfa Adamı'nın meydana konması temsilîdir; aslı Şanlıurfa Müzesi'ndedir.
- Gerçek telefonda ve gözlükte kare hızı ölçülmedi.
