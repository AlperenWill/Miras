# Gaziantep Kalesi — "Antep'in Tepesi"

Yol: `/oyun/gaziantep-kalesi` · dosyalar: `src/app/games/gaziantepkale/` · test: `tests/gaziantepkale.test.ts`

Oyuncu batıdaki sokaktan demir köprüyü geçer, taş merdivenle kapı önüne çıkar, tonozlu koridordan yıldız tonozlu kavşağa varır. Soldaki merdiven tepeye, düz yol Panorama Müzesi'ne gider. Tepede yürüyüş yolu, kalıntılar, hamam, mescit, kazı açması ve kaya tüneli vardır.

**Mekanik:** 5 buluntu, höyüğün kesitinde ait olduğu katmana yerleştirilir (Osmanlı, Memlûk, Bizans, Roma, Höyük). Yanlış seçimde ipucu görünür. 8 durak bilgi kartı açar.

## Ne gerçek, ne tahmin
| Konu | Durum |
|---|---|
| Sur ve burç planı, çevredeki yollar ve binaların tabanı | OpenStreetMap |
| Arazi | Copernicus DEM (yaklaşık 30 m); höyüğün yamacı ve hendek buna elle eklendi |
| Tepedeki yürüyüş yolu, duvar kalıntıları, koruma çatıları | Drone fotoğrafından perspektif düzeltmesi; birkaç metre yanılabilir |
| Yükseklikler (sur, burç, kapı, tepe düzlüğü 860 m) | Fotoğraftan tahmin. Kaynaklar tepe için 25, 30 ve 35 m verir |
| Hamam odaları, uzun yapının ölçüsü ve beş sütun kaidesi | Ölçüler kaynaktan; tam yerleri yaklaşık |
| Mescidin yeri ve ölçüsü, kaya tünelinin uzunluğu ve yönü | Yaklaşık, basitleştirildi |
| Heykeller, müzedeki kabartmalar ve diorama | Temsilî (kendi modelimiz, kopya değil) |
| Buluntuların oyundaki yerleri, yazıtların harfleri | Temsilî |
| Çevredeki binaların katları, minarelerin ölçüsü | Temsilî |

Kaynaklar çelişir: Türkiye Müzeleri sayfası çevreyi 1200 m, OSM çizgisi 350–400 m verir; oyunda OSM kullanıldı. Hendek için 170–200 m uzunluk, 30 m genişlik, 10 m derinlik geçer.

**Doğrulanmadı:** Onarımın bittiği Aralık 2025'te haber oldu; kalenin ziyarete gerçekten açılıp açılmadığı doğrulanamadı.

**Ölçülmedi:** Gerçek telefonda ve gerçek VR gözlüğünde kare hızı.

## Kaynaklar
- https://turkishmuseums.com/museum/detail/2049-gaziantep-kalesi/2049/1
- https://turkiyeturizmansiklopedisi.com/gaziantep-kalesi
- https://www.researchgate.net/publication/374422498_Castle_of_Gaziantep_Turkiye_Tunnels_Dwellings_Excavations_and_Earthquakes
- https://kureansiklopedi.com/tr/detay/gaziantep-kalesi-2
- https://blog.milliyet.com.tr (BlogNo=71998, 2007 gezi yazısı)
- https://www.cnnturk.com/yerel-haberler/gaziantep/asrin-felaketinde-hasar-goren-gaziantep-kalesinin-restorasyonu-tamamlandi-2367410
- https://www.haberturk.com/gaziantep-kalesi-yil-sonunda-acilacak-3738391

## Hazır malzeme
- Uydu görüntüsü: Sentinel-2 cloudless, EOX, 2016 (CC BY 4.0). Başlangıç ekranında yazılı.
- Yol ve bina verisi: © OpenStreetMap katkıcıları (ODbL).
- Taş dokuları (`public/gaziantepkale/`) bizim üretimimiz; fotoğraf kopyalanmadı.
