# Nemrut Dağı: Tanrıların Tahtı

Rota: `/oyun/nemrut`. Zirvede rehbersiz keşif; defterdeki yedi görev yol gösterir. Aralık 2026'da arazi, yerleşim ve modeller sıfırdan yapıldı; görevler ve arayüz korundu.

## Yerleşim (metre; +x doğu, −z kuzey; (0,0) tümülüsün tepesi, y = 0 batı terası)
- **Tümülüs:** 145 m çap, ~50 m yükseklik. Çıkılmaz (gerçekte de yasak).
- **Doğu terası:** gövdeler ~6 m'lik kaya yamacın üstünde, başlar aşağıda bir sırada, karşıda basamaklı sunak, iki yanda ata stelleri.
- **Batı terası:** ayakta gövde yok; yıkık taht blokları, dağınık başlar, solda dört el sıkışma steli ve Aslan Horoskobu.
- **Kuzey terası:** işlenmemiş stel levhaları. **Yollar:** güneydoğudan basamaklı yol, güney yolu, kuzey yolu.
- Heykel sırası (bakana göre soldan sağa): aslan, kartal, Antiochos, Kommagene, Zeus, Apollon, Herakles, kartal, aslan.

## Ne gerçek, ne temsilî
| Konu | Durum |
|---|---|
| Uzak ve orta arazi | Gerçek yükseklik verisi (AWS Terrain Tiles) ve Sentinel-2 görüntüsü. 30 m'lik veri tepeyi yumuşattığı için zirve çevresindeki 150 m planlara göre elle kuruldu |
| Teras yerleri, sıralar, sunak | Yayımlanmış planlardan ölçüldü; hata birkaç metre olabilir |
| Herakles'in başı | Gerçek heykelin 3B taraması |
| Öteki başlar, gövdeler, aslan, kartal | Fotoğraflara bakılarak modellendi; tarama değildir |
| Aslan Horoskobu, Zeus ve Herakles stelleri | 1890 levhalarından; kabartma derinliği görüntüden tahmin edildi |
| Kommagene ve Apollon stelleri | Kabartmasız; yalnız yer ve biçim |
| Stellerin bugünkü yeri | Asılları 2003'te koruma için kaldırıldı; oyunda eski yerlerinde |
| Horoskop bulmacası | Levhada açıkça seçilen 12 yıldız dokunulabilir; kabartmada 19 yıldız vardır |
| Kırık blokların tek tek yeri, çalılar | Temsilî |
| Yazıt parçaları ve başların gövdelere kalkması | Oyun kurgusu |

## Dosyalar
`terrain.ts` (yükseklik, çerçeveler, yollar) · `site.ts` (yürüme, nesneler, görevler) · `NemrutModels.tsx` (3B sahne) · `NemrutGame.tsx` (oyun, ışık, arayüz) · `scripts/nemrut/heykel.py`, `varlik.py` (varlık üretimi) · `public/nemrut/`. Testler: `tests/nemrut*.test.ts`. `?debug` ile `window.__nem` kancası açılır.

## Kaynaklar
- [nemrut.org.tr — About Nemrut](http://nemrut.org.tr/en/about-nemrut/)
- [followinghadrianphotography.com — Mount Nemrut](https://followinghadrianphotography.com/2019/01/21/mount-nemrut/)
- [livius.org — Nemrud Dağı, eastern terrace](https://www.livius.org/articles/place/nemrud-dagi/nemrud-dagi-eastern-terrace)
- [Vikipedi (EN) — Mount Nemrut](https://en.wikipedia.org/wiki/Mount_Nemrut)
- [learningsites.com — Nemrud Dağı](https://www.learningsites.com/NemrudDagi/NemrudDagi_home.php)
- [Humann ve Puchstein, Reisen in Kleinasien und Nordsyrien (1890)](https://digi.ub.uni-heidelberg.de/diglit/humann1890bd1)
- [Sketchfab — Nemrut statue (nahsangungoren, CC BY 4.0)](https://sketchfab.com/3d-models/nemrut-statue-cvre-144d6b76dd464e8898307b3d45244b3b)
- [EOxCloudless — Sentinel-2 2016, CC BY 4.0](https://cloudless.eox.at)
- [Poly Haven — taş dokuları, CC0](https://polyhaven.com)
- [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)
