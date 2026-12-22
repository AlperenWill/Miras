# Balıklıgöl

Rota: `oyun/balikligol` · Kod: `src/app/games/balikligol/` · Test: `tests/balikligol.test.ts` · Derinlik: detaylı. Eski iki sayfanın (`public/sanliurfa-oyun`, `public/sanliurfa-vr`) yerine sıfırdan yapıldı; `sanliurfa-oyun/vendor` klasörünü `public/miras-vr/auto.js` kullandığı için dosyalar duruyor, haritadan bağlantı kalktı.

## Oyun
- **Yürünen yer:** göl çevresi, Rızvaniye Camii'nin içi ve medrese avlusu, park, Aynzeliha. Kent, kale ve Mevlid-i Halil Camii yalnızca uzaktan görünür.
- **10 durak** (E) ve **yem atma** (F ya da balık düğmesi; kıyıda suya bakınca). Kroki (M) durağa götürür.

## Gerçek veriden gelenler
- **Plan:** göller, cami ve medrese izleri, yollar, kale çevresi, 2.283 kent yapısı: © OpenStreetMap katkıcıları, [ODbL](https://www.openstreetmap.org/copyright). Araç: `scripts/balikligol/plan.py`.
- **Arazi:** [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/).
- **Modeller:** Sazan ve Urfa Adamı (Sketchfab, CC BY 4.0): `docs/TARAMALAR.md`. Taş dokuları üretilmiştir (`scripts/balikligol/doku.py`).
- **Kart fotoğrafları:** Dosseman, CC BY-SA 4.0 (`public/foto/KAYNAKLAR.md`). Kapı köşkü, tepelikler, mihrap ve halı bu fotoğraflara bakılarak modellendi.

## Kaynaklarda bulunanlar
- Göl yaklaşık 150 × 30 m, balıklar kutsal sayılır: [Vikipedi](https://tr.wikipedia.org/wiki/Bal%C4%B1kl%C4%B1g%C3%B6l)
- Rızvaniye Camii ve medresesi, 1736, Rıdvan Ahmet Paşa; üç kubbe, U planlı medrese, iki renkli mihrap ve kapı: [Şanlıurfa Kültür Atlası](https://www.urfakulturatlasi.com.tr/envanter/detay/rizvaniye-camii-ve-medresesi)
- Halilürrahman Camii, 1211 yenilemesi, kare minare: [Şanlıurfa Kültür Atlası](https://www.urfakulturatlasi.com.tr/envanter/detay/halil-ur-rahman-camii)
- Kaledeki 17,25 m'lik iki sütun: [EBA İl İl Türkiye Ansiklopedisi](https://f.eba.gov.tr/flippingbook/04-ansiklopediler/04-ansiklopediler-ansiklopediler-il-il-tu-rkiye2/files/assets/basic-html/page162.html)
- Urfa Adamı, 1993, MÖ 9000 dolayı: [Wikipedia](https://en.wikipedia.org/wiki/Urfa_Man)

## Temsilî ya da yaklaşık olanlar
- Yapıların yükseklikleri, kemer aralıkları ve süslemeleri fotoğraflardan okundu; ölçülmedi. Cami içi, envanterdeki tarife göre kuruldu.
- İki sütunun ve Mevlid-i Halil Camii'nin yeri yaklaşıktır. Kent yapılarının kat sayısı, 560 m'nin ötesindeki yapılar, ağaçların yeri, çay bahçesi ve yem tezgâhı temsilîdir.
- Urfa Adamı'nın meydana konması temsilîdir; aslı Şanlıurfa Müzesi'ndedir.
- Gerçek telefonda ve gözlükte kare hızı ölçülmedi.
