# Göbeklitepe

Rota: `oyun/gobeklitepe` · Metin: `src/app/games/gobeklitepe/yer.ts` · Model: `scripts/blender/yerler/gobeklitepe.py` · Motor: `docs/YER-MOTORU.md` · Test: `tests/yer.test.ts`

25.12.2026'da eklendi.

## Oyun
- **Karnı şiş tepe** (Keşif): [Anadolu Ajansı: Göbeklitepe'de 30 yıldır süren kazılar](https://www.aa.com.tr/tr/kultur/gobeklitepede-30-yildir-suren-kazilarla-tarihin-sirlari-gun-yuzune-cikariliyor/3740643)
- **Dünya Mirası Sözleşmesi** (tabela): [UNESCO Dünya Mirası Merkezi: Sözleşme metni](https://whc.unesco.org/en/conventiontext/)
- **Kültür varlıklarının korunması** (tabela): [Kültür Varlıkları ve Müzeler Genel Müdürlüğü](https://kvmgm.ktb.gov.tr/)
- **Ebru** (tabela): [UNESCO: Ebru, Türk kâğıt süsleme sanatı](https://ich.unesco.org/en/RL/ebru-turkish-art-of-marbling-00644)
- **D yapısı** (Yukarıdan bakış): [Taş Tepeler: Göbeklitepe, D yapısı](https://www.tastepeler.net/sites/gobekli-tepe/structures/enclosure-d/)
- **Merkez dikilitaşlar** (Yüzsüz devler): [Alman Arkeoloji Enstitüsü: Fotoğraflarla Göbekli Tepe](https://www.dainst.org/blogs/goebekli-tepe-in-images/594)
- **Akbabalı Taş** (43 numaralı dikilitaş): [Tepe Telegrams (kazı ekibi): Hayvanlar ve başsız adam, 43 numaralı dikilitaş](https://tepetelegrams.wordpress.com/2016/10/14/of-animals-and-a-headless-man-gobekli-tepe-pillar-43/)
- **Bitmemiş dev** (Taş ocağı): [Vikipedi (İngilizce): Göbekli Tepe](https://en.wikipedia.org/wiki/G%C3%B6bekli_Tepe)
- **Aslanlı yapı** (Dikdörtgen dönem): [Vikipedi (İngilizce): Göbekli Tepe](https://en.wikipedia.org/wiki/G%C3%B6bekli_Tepe)
- **Toprağın altında kalanlar** (Jeofizik): [Alman Arkeoloji Enstitüsü: Göbekli Tepe’de jeofizik araştırma](https://www.dainst.org/blogs/looking-beneath-the-surface-geophysical-surveys-at-goebekli-tepe/564)

Girişte yolun iki yanındaki üç bilgi tabelasının yeri modelde (`gobeklitepe.py`, `TABELA`), metni ve kaynağı `yer.ts` içindeki `tabela` bölümündedir. Metin doğrudan tabelada yazar; durak değildir, kart açmaz.

## Kaynaklı ölçüler ve çizimler
D yapısının ovali yaklaşık 14 m, merkez dikilitaşlar yaklaşık 5,5 m; çevrede 11 dikilitaş ve taş seki. Kabartmalar (`d18`, `d31`, `d33`, `d43`, `d20`, `d38`, `aslan`) elle yeniden çizildi (`scripts/yer_ozel_doku.py`, `gobeklitepe()`).

## Temsilî olanlar
Yürüyüş yolunun ve çatının biçimi, kuzey merdiveni ve iskele, 18 ve 43 numaralı taşların kopyaları ile kabartmalarının ayrıntısı, aslanlı yapının yeri ve ölçüsü, taş ocağının uzaklığı. Gerçekte ziyaretçiler yapının içine girmez; durak metninde yazılıdır.

## Tartışmalı ya da doğrulanmamış bilgiler
- **P18 ve P31'in boyu:** kaynaklarda 5,3–5,5 m; oyunda yuvarlandı.
- **Ağırlık:** Anadolu Ajansı 40–60 ton yazıyor, başka kaynaklar çok daha düşük sayı veriyor. Oyunda ağırlık verilmedi.
- **43 numaralı taşın anlamı:** kazı ekibi birkaç yorum sayıyor ve kesin karar vermiyor; oyunda da öyle yazıldı.

## 3B model
Ana kazı alanı (A, B, C ve D yapıları) taramadır: [Göbekli Tepe (rmark)](https://sketchfab.com/3d-models/gobekli-tepe-5a4d25c355ff48d59ab76c36812b9cf3), CC BY 4.0. Tarama tamamen elle yapılmış D, C ve B yapılarının yerini aldı.

- **Ölçek ve yön:** Sketchfab dosyasında ölçek yok, alan da yaklaşık 10° eğik duruyor. Dikey, dikilitaşların ve duvarların yönünden hesaplandı. Ölçek D yapısının yaklaşık 5,5 m'lik orta taşlarından alındı (birim × 0,165). Tarama +x = kuzey; bu, yapıların birbirine göre yerinden çıkarıldı.
- **Hazırlama:** `scripts/blender/yer_tarama.py gobeklitepe … kaziK|kaziG`. Bulanık dış kenar ve havada kalan çatı direği kesildi, küçük delikler kapatıldı, mavi örtü toprak rengine çekildi. 3,26 milyon üçgen iki parçada 250 bine indi, iki parçanın dokusu da 4096 piksel.
- **Arazi:** `KR` ve `KE` tabloları taramanın kenarını ve kenar kotunu verir; arazi, yürüyüş yolu ve taş dizisi bunlara oturur.
- **Kazı yamacı (`yamac`):** Yürüyüş yolu ile tarama arasındaki toprak yüzey ve taşlar modelle örülür; taramanın yırtık ve simsiyah kenarını da örter. Biçimi `scripts/blender/yer_kazi_kot.py` çıktısından (`yerler/veri/gobeklitepe-kot.npz`) hesaplanır. Tarama yeniden hazırlanırsa bu dosya da yeniden üretilir: `python scripts/blender/yer_kazi_kot.py gobeklitepe ÇALIŞMA -25 25 -25 25 .2`. Yamacın biçimi tahminidir, ölçülmüş değildir.
- **Koyu gölgeler:** `TARAMA_ACIK` değerinin altında kalan simsiyah lekeler `yer_paket.py` içinde toprak rengine çekilir.
- **Taban:** D yapısının tabanında tarama yakından bulanık. Oyuncu bu yüzden iki orta taşın arasındaki iskelede kalır.
