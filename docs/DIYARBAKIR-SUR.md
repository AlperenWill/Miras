# Diyarbakır Surları ve Hevsel Bahçeleri — "Bazalt Surların Kitabeleri"

Rota: `oyun/diyarbakir-sur` · Kod: `src/app/games/diyarbakirsur/` · Test: `tests/diyarbakirsur.test.ts` · Derinlik: detaylı.

## Oyun
- **Yol:** Oyuncu Mardin Kapı'nın önünden başlar. 11 durak vardır: Mardin Kapı, bazalt surlar, Keçi Burcu'nun terası ve içi, Nur Burcu, Yedi Kardeş, Yedi Kardeş'in içi, sur yolu, Ulu Beden, Hevsel ve On Gözlü Köprü.
- **Ölçek:** Alan gerçek plandadır ve 1 birim 1 metredir. Uzaklar için kroki (M) durağa dokununca oraya götürür. Sur üstüne 4 merdiven çıkar; Yedi Kardeş'in içine sur dibinden, Keçi Burcu'nun salonuna yanındaki kapıdan girilir.
- **Gezilen yer:** Sur üstü, surların dışı, Hevsel, köprü ve içeride yalnız Mardin Kapı–Ulu Beden arasındaki 11 m'lik sur dibi. Kent uzak manzaradır; sınırı alçak babalar ve zincir gösterir (`inCity`, `CHAINS`; yeri oyun için seçildi).
- **Dürbün:** B tuşu ya da düğme. Görüş 14°'ye daralır. 12 kitabe ve kabartma artı işaretinin ortasında 0,7 sn tutulunca "okunur"; yalnızca yüzünün önünden ve menzil içinden okunur.

## Gerçek veriden gelenler
- **Plan:** Surların izi, burçların yeri ve biçimi, yollar, Dicle, köprü ve 809 bina ile 27 cami OpenStreetMap'ten alındı (© OpenStreetMap katkıcıları, [ODbL](https://www.openstreetmap.org/copyright)). Araç: `scripts/diyarbakir/plan.py`.
- **Arazi:** [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) yükseklik karoları (SRTM ve diğer açık kaynaklar).
- **Burç cepheleri:** Yedi Kardeş, Ulu Beden ve Nur Burcu'nun yazı ve kabartmaları gerçek fotoğraftan açıldı (`cephe.py`, `nur.py`, `kabartma.py`). Mardin Kapı'daki yazı ve hayvan kabartmaları ile bazalt dokuları da fotoğraftandır. Kabartma derinliği fotoğraftan ölçülemez; elle verildi.
- **Taş dokuları:** `sur.webp` Mardin Kapı burcunun, `ince.webp` Yedi Kardeş'in gerçek taşlarından üretildi (`tas.py`). `tugla.webp` Keçi Burcu'nun tuğla tonozundandır (`tugla.py`, [fotoğraf](https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_old_walls_Ke%C3%A7i_Burcu_Interior_3755_in_2014.jpg)). `mk-serit.webp`, Mardin Kapı fotoğrafındaki yazı şeridinin elle kırpılmış hâlidir; betiği yoktur.
- **Zemin rengi:** Sentinel-2 uydu görüntüsü: [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Renkleri ayarlandı (`arazi.py`).
- **Ufuk:** Uzaktaki tepeler de AWS Terrain Tiles yüksekliğinden çizilir (`ufuk.json`).
- **Yaya yolları ve çimenler:** Mardin Kapı–Keçi Burcu çevresi OpenStreetMap'ten (`park.json`, `park.py`).
- **Genel dokular:** Çim, toprak, kaya ve asfalt [Poly Haven](https://polyhaven.com/license) (CC0); yapraklar [ambientCG](https://docs.ambientcg.com/license/) LeafSet014 ve LeafSet024 (CC0, `bitki.py`).
- **Fotoğraflar:** Dosseman, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Commons sınıfları: [Yedi Kardeş](https://commons.wikimedia.org/wiki/Category:Yedi_Karde%C5%9F_Burcu), [Evli Beden](https://commons.wikimedia.org/wiki/Category:Evli_Beden_Burcu), [Keçi Burcu](https://commons.wikimedia.org/wiki/Category:Ke%C3%A7i_Burcu). `public/diyarbakir/` altındaki türev dokular aynı lisansla paylaşılır.

## Kaynaklarda bulunanlar
- **UNESCO:** 2015'te kültürel peyzaj olarak listeye alındı; surlarda 63 kitabe var. [UNESCO](https://whc.unesco.org/en/list/1488)
- **Surlar:** Yaklaşık 5,8 km, 8–12 m yüksek, 3–5 m kalın. [Küre Ansiklopedisi](https://kureansiklopedi.com/tr/detay/diyarbakir-surlari) · [Wikipedia](https://en.wikipedia.org/wiki/Fortifications_of_Diyarbak%C4%B1r)
- **Yedi Kardeş ve Ulu Beden:** 1208–1209, Artuklu Melik Salih Mahmud. Yedi Kardeş'in çapı 27,8 m. [Yedi Kardeş](https://en.wikipedia.org/wiki/Yedi_Karde%C5%9F_Tower) · [Ulu Beden](https://en.wikipedia.org/wiki/Ulu_Beden_Tower) · [Diyarbakır Valiliği](https://www.diyarbakir.gov.tr/yedi-kardesler-burcu)
- **Nur (Melikşah) Burcu:** 1089, Büyük Selçuklu sultanı Melikşah; usta Urfalı Selame oğlu Muhammed. İki aslan, iki geyik, iki at, iki kartal ve bağdaş kurmuş kadın kabartmaları. Yedi Kardeş'in doğusunda. [Diyarbakır Tanıtım Portalı](https://diyarbakir.org.tr/mekan/nur-meliksah-burcu/) · [Canan Parla, Turkish Studies 2014](https://turkishstudies.net/turkishstudies?mod=makale_tr_ozet&makale_id=18020)
- **Hevsel:** Yaklaşık 700 hektar. [Wikipedia](https://en.wikipedia.org/wiki/Hevsel_Gardens)
- **On Gözlü Köprü:** 1065, usta Ubeyd oğlu Yusuf, 178 m. [Kültür Envanteri](https://kulturenvanteri.com/en/yer/on-gozlu-kopru-diyarbakir/)

## Temsilî ya da yaklaşık olanlar
- **Evler:** OSM'de çizilmemiş yerlere 5.115 dolgu ev üretildi; bunlar gerçek bina değildir. Cephe renkleri, kat sayıları ve ufuktaki uzak mahalleler de temsilîdir.
- **Yükseklikler:** Sur ve burç yükseklikleri 8–12 m aralığında yaklaşıktır. Nur Burcu'nun yüksekliği (≈16 m) ve daralması fotoğraftan kestirildi.
- **Yedi Kardeş'in içi:** Ölçüler yazılı tarife göre yaklaşıktır.
- **Merdivenler:** Sur üstüne çıkan merdivenlerin yeri oyun için seçildi.
- **Ağaçlar ve tarlalar:** Alanlar plandan, tek tek ağaçlar üretimdir.
- **Lambalar ve banklar:** 254 lamba ve 39 bankın yeri temsilîdir.
- **Sur tepeleri:** Yıkık dişlerin genel görünüşü fotoğraflara benzetildi; diş diş ölçü alınmadı.
- **Keçi Burcu'nun içi:** Taş ayaklar, demir kafesli yuvarlak sütunlar ve tuğla tonoz fotoğraflara göre modellendi. Ayakların sayısı, aralığı ve sırası ile sedirlerin yeri temsilîdir.
- **On Gözlü Köprü:** Uzunluk ve göz sayısı gerçektir. Gözlerin tek tek açıklığı ve sel yaranların ölçüsü yaklaşıktır.

## Belirsiz ya da çelişkili olanlar
- **Burç sayısı:** Kaynaklar 82 ile 101 arasında farklı sayılar veriyor.
- **Nur Burcu'nun yılı:** Tanıtım portalı 1089 der; hicri 481 yılı 1088–1089'a denk gelir.
- **Performans:** Gerçek telefonda ve gözlükte ölçülmedi.
