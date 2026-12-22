# Hasankeyf — "Türbeyi Taşı"

Rota: `oyun/hasankeyf` · Kod: `src/app/games/hasankeyf/` · Test: `tests/hasankeyf.test.ts` · Derinlik: detaylı.

Aralık 2026'da sıfırdan yeniden yapıldı: `site.ts` (arazi, yerler, metinler), `yapi.ts` (yapıların kütlesi), `HasankeyfModels.tsx` (malzeme ve sahne), `HasankeyfGame.tsx` (oyun).

## Oyun
1. **Gezinti:** Dicle'nin kuzey kıyısında Zeynel Bey Türbesi, eski hamam ve Eski Köprü'nün ayakta kalan kemeri var; karşıda El Rızk minaresi, aşağı kent ve kale kayalığı görülür. Ayrıntılar E ile incelenir.
2. **Taşıma:** Türbenin yanındaki taşıyıcıda (SPMT) E'ye basılır.
   - Güzergâhın ilk bölümü (yaklaşık 270 m) sürülür, arası bir perdeyle atlanır, son bölüm (yaklaşık 240 m, yokuş) sürülür.
   - Platform yoldan çıkamaz. Yokuşta güvenli hız düşer (`safeSpeed`); hızlı gidilirse sarsıntı dolar ve platform 2 saniye durur.
3. **Baraj:** Göl 525 m kotuna yükselir. Kısa bir kuşbakışı çekim aşağı kentin su altında kalışını gösterir (VR'da kamera oynatılmaz).

Hedef 7 parçadan oluşur: 5 ayrıntı, taşıma ve baraj. Yalnızca Dicle kıyısı ve yeni meydanın çevresi yürünebilir; ötesi uzak manzaradır.

## Gerçek veriden gelenler
- **Arazi:** [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) yükseklikleri; ±20 km. Uzaklıklar kısaltılmadı. y = 0, 465 m kotu (ırmak yüzeyi, yaklaşık).
- **Zemin rengi:** [EOxCloudless 2016](https://cloudless.eox.at) (EOX IT Services GmbH, Copernicus Sentinel verisi 2016, CC BY 4.0; renkleri değiştirildi). Görüntü barajdan öncedir.
- **Yapıların yerleri:** [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL).
- **Göl kotu:** 525 m. [Wikipedia — Ilısu Dam](https://en.wikipedia.org/wiki/Il%C4%B1su_Dam)
- Hazırlama betiği: `scripts/hasankeyf/varlik.py`.

## Kaynaklarda bulunanlar
Bilgiler arama sonuçlarındaki özetlerden alındı.
- **Zeynel Bey Türbesi:** Uzun Hasan, 1473 Otlukbeli Savaşı'nda ölen oğlu Zeynel Bey için yaptırdı. Dıştan silindirik, içten sekizgendir; Anadolu'da tek örnek sayılır. [Habertürk](https://www.haberturk.com/hasankeyf-te-552-yillik-zeynel-bey-turbesi-turistlerin-ugrak-noktalarindan-3837248)
- **Türbenin taşınması:** 2017'de SPMT ile yaklaşık 2 km uzaktaki Kültür Park'a taşındı. Ağırlık kaynağa göre 1.100 ya da 1.150 ton veriliyor. [CNN Türk — SPMT](https://cnnturk.com/turkiye/tarihi-turbe-2-kilometre-tasinacak-595781) · [CNN Türk — Bakan açıklaması](https://cnnturk.com/turkiye/bakandan-hasankeyf-tarihi-eserleri-hakkinda-onemli-aciklama-651734)
- **Taşınan öteki yapılar:** Artuklu Hamamı, İmam Abdullah Zaviyesi'nin türbe bölümü ve minaresi, kalenin Orta Kapısı ve El Rızk Camii (önce minaresi, sonra gövdesi). [CNN Türk — Er-Rızk](https://cnnturk.com/turkiye/hasankeyfteki-son-eser-er-rizk-camisi-tasiniyor-1462068)
- **Eski Köprü:** Artuklu Fahreddin Kara Arslan dönemine tarihlenir. Büyük kemerin açıklığı yaklaşık 40 m, tabliye genişliği 6,50 m verilir. [TDV İslâm Ansiklopedisi](https://islamansiklopedisi.org.tr/dicle-koprusu--hasankeyf) · [Hasankeyf Kaymakamlığı](https://www.hasankeyf.gov.tr/tarihi-eserler) · [Wikipedia — Old Bridge, Hasankeyf](https://en.wikipedia.org/wiki/Old_Bridge,_Hasankeyf)
- **Mağaralar:** Sayıları 5.000–7.000 olarak tahmin ediliyor. [National Geographic](https://www.nationalgeographic.com/magazine/article/turkey-flooding-dams-displaced-antiquities-mesopotamia)
- **Baraj:** Ilısu Barajı'nın gölü kenti büyük ölçüde örttü. [NPR](https://www.npr.org/2019/12/01/783932621/turkish-valley-home-to-human-settlements-for-millenia-soon-will-be-a-lake) · [Columbia MCID](https://mcid.mcah.columbia.edu/mapping-mesopotamian-monuments/hasankeyf)

## Belirsiz olanlar
- **Dolma tarihi:** Kaynaklar 2019 ya da 2020 diyor; kartta "2019–2020" yazıyor.
- **Türbenin ölçüleri:** Yayımlanmış ölçülü çizime ulaşılamadı. Çap (7,4 m) ve yükseklik (yaklaşık 15 m) tahmin; oranlar fotoğraflardan okundu.
- **Taşıma güzergâhı:** Yalnızca başı ve sonu bilinen yerlerde; yolun tam çizgisi doğrulanmadı.

## Temsilî olanlar
- Aşağı kentin evleri, ağaçlar, kaledeki duvar kalıntıları ve mağara ağızlarının tek tek yerleri.
- Kayalığın çatlak ve renkleri; kenar çizgisi ve yüksekliği araziye göredir. Yürünebilir kıyıdan görünmeyen güney yüzü ayrıntılı değildir.
- El Rızk minaresinin yüksekliği (yaklaşık 30 m) ve kuşakları, hamam, zaviye, müze ve Kültür Park'taki yapıların boyutları.
- Karayolu köprüsü sadeleştirildi. Yeni yerdeki eski köprü kopyası, yeri doğrulanamadığı için konmadı.
- Türbedeki baklava örgü fotoğraflardaki düzeni izler; tuğla tuğla aynısı değildir.
- Sarsıntı göstergesi bir oyun kuralıdır; gerçek taşımanın hız sınırı değil.
