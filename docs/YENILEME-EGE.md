# Ege yenilemesi: 12 yer

Eski Ege oyunları (zip ile gelen 11 klasör ve `src/app/games/pamukkale`) kaldırıldı; hepsi ortak yer motoruyla (`docs/YER-MOTORU.md`) yeniden yapıldı. Eski adresler (`/bergama/`, `/oyun/pamukkale` gibi) yeni oyuna yönlenir: `src/app/App.tsx` içindeki `ESKI`.

Her yer için model `scripts/blender/yerler/<ad>.py`, metin `src/app/games/<id>/yer.ts`. Antik kentler `akd_kit.py`, içine girilen konaklar `konak_kit.py` parçalarını kullanır. Kartların kaynakları kendi `yer.ts` dosyasındadır.

| Yer | Kaynaktan | Temsilî |
|---|---|---|
| Didyma | Basamak, sütun, kapı ve naiskos ölçüleri; plan ([Perseus](http://perseus.tufts.edu/hopper/artifact?name=Didyma,%20Hellenistic%20Temple%20of%20Apollo&object=building)) | Sütunların kalan boyu (tam boy üçü dışında), taş yığınları, köy |
| Bergama | Sunak, tapınak, tiyatro ve teras ölçüleri ([Wikipedia](https://en.wikipedia.org/wiki/Pergamon), [Madain Project](https://madainproject.com/acropolis_of_pergamon)) | Yapılar arası uzaklık, kotlar, ovadaki kent |
| Afrodisias | Tetrapylon, tapınak, stadyum ve Sebasteion ölçüleri ([NYU](https://www.nyu.edu/projects/aphrodisias/seb.htm), [Wikipedia](https://en.wikipedia.org/wiki/Aphrodisias)) | Kısaltılmış aralar, kabartmaların konusu |
| Bodrum Kalesi | Yaklaşık 180 × 185 m; kule adları ve Fransız Kulesi'nin yüksekliği ([Vikipedi](https://tr.wikipedia.org/wiki/Bodrum_Kalesi)) | Sur çizgisi, salonların yeri ve içindekiler |
| Güvercinada | İç kule 15,70 × 17,35 m, çevre duvarı yaklaşık 3 m ([Vikipedi](https://tr.wikipedia.org/wiki/G%C3%BCvercinada_Kalesi)) | Kısaltılmış ada ve mendirek, kule yüksekliği, sergiler |
| İzmir Agorası | Bazilika 165 × 28 m, dört galeri, iki gözlü kapı ([İzmir İl Kültür](https://izmir.ktb.gov.tr/EN-240781/izmir-agora.html)) | Bazilika ve avlu yarı boyda; sütunların yeri, su kanalları |
| Alaçatı | Üç nefli kilise, ikonostasis, çakıl mozaik, tek şerefeli minare ([Umart](https://umart.com.tr/projeler/alacati-pazaryeri-camii)) | Ev cepheleri, uzaklıklar, ikon çizimleri, değirmen makinesi |
| Aigai | Agora binası 80 m, üç kat; meclis binası ([Kültür Portalı](https://www.kulturportali.gov.tr/turkiye/manisa/gezilecekyer/aigai)) | Yapıların arası, teras kotları, tapınağın ayrıntısı |
| Myndos | Yapıların varlığı ve türü ([Muğla İl Kültür](https://mugla.ktb.gov.tr/TR-273549/myndos-antik-kenti.html)) | Bütün ölçüler. Batık duvar yürünebilsin diye su yüzüne çıkarıldı |
| Hierapolis | Yapıların türü, sırası; kapı, cadde ve şehitlik ölçüleri ([Wikipedia](https://en.wikipedia.org/wiki/Hierapolis)) | Kısaltılmış aralar, küçültülmüş tiyatro ve yamaç, havuz biçimleri |
| Germiyan Sokağı | Müzenin kat düzeni, cephe renkleri, bahçedeki çini bölümü ([Kültür Portalı](https://kulturportali.gov.tr/turkiye/kutahya/gezilecekyer/kent-tarh-muzes)) | İki konak tek konak olarak verildi; oda planı, eşyalar, evlerin sırası |
| Uşak Atatürk Evi | Yapım dönemi, 3 Eylül 1922, sergi konuları ([Bakanlık sayfası](https://ktb.gov.tr/TR-96387/usak---ataturk-ve-etnografya-muzesi.html), [Vikipedi](https://tr.wikipedia.org/wiki/U%C5%9Fak_Atat%C3%BCrk_ve_Etnografya_M%C3%BCzesi)) | Oda planı, eşyalar, bahçe, sokak. Müzedeki balmumu heykeller gösterilmez |

## Doğrulanmamış
- Kaynakların bir bölümü gezi ve rehber sayfasıdır, akademik değildir.
- Kare hızı gerçek telefonda ölçülmedi.
- Haritadaki Kuşadası, Alaçatı, Kütahya ve Uşak noktaları yaklaşıktır.
