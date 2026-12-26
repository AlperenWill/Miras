# Dara

Rota: `oyun/dara` · Metin: `src/app/games/dara/yer.ts` · Model: `scripts/blender/yerler/dara.py` · Motor: `docs/YER-MOTORU.md` · Test: `tests/yer.test.ts`

25.12.2026'da eklendi.

## Oyun
- **Taş ocağından mezarlığa** (Nekropol): [Türkiye Müzeleri: Mardin Dara Örenyeri](https://www.turkishmuseums.com/museum/detail/22330-mardin-dara-orenyeri/22330/1)
- **Kemerli mezar odası** (Kaya mezarı): [Türkiye Müzeleri: Mardin Dara Örenyeri](https://www.turkishmuseums.com/museum/detail/22330-mardin-dara-orenyeri/22330/1)
- **Büyük Galerili Mezar** (Üç kat kaya): [Mardin Valiliği: Dara Antik Kenti](https://www.mardin.gov.tr/dara-antik-kenti)
- **Üst galeri** (Balkon): [DergiPark: Dara kazıları ve Büyük Galerili Mezar](https://dergipark.org.tr/en/download/article-file/3034420)
- **Kemiklerin dirildiği kapı** (Hezekiel kabartması): [DergiPark: Dara kazıları ve Büyük Galerili Mezar](https://dergipark.org.tr/en/download/article-file/3034420)
- **Agora caddesi** (Kent merkezi): [DergiPark: Dara kazıları ve Büyük Galerili Mezar](https://dergipark.org.tr/en/download/article-file/3034420)
- **Üç kemerli köprü** (Dere): [DergiPark: Dara kazıları ve Büyük Galerili Mezar](https://dergipark.org.tr/en/download/article-file/3034420)
- **“Zindan”** (Yer altı sarnıcı): [Mardin Valiliği: Dara Antik Kenti](https://www.mardin.gov.tr/dara-antik-kenti)

## Kaynaklı ölçüler ve çizimler
Büyük Galerili Mezar: orta kat 8,60 × 11,17 m, galeri kotu +3,30 m. Agora caddesi yaklaşık 5,5 m. Hezekiel kabartması elle yeniden çizildi (`dara()`).

## Temsilî olanlar
Nekropol, cadde ve sarnıç arasındaki uzaklık, mezar ağızlarının sırası, sur ve kapı, köprünün ölçüleri, sarnıcın paye ve kemer sayısı, galerinin merdiveni ve bacanın yeri.

## Tartışmalı ya da doğrulanmamış bilgiler
- **Kabartmanın tarihi:** 6. yüzyılın başı ve sonu (591 sonrası) önerileri var.
- **“Zindan”:** halk arasındaki ad; sarnıç olduğu düşünülüyor.
- **Alt kattaki kemikler:** Valilik ve Türkiye Müzeleri sayfaları 2009 kazısında yüzlerce insana ait kemik bulunduğunu yazıyor; toplanma nedeni bir yorumdur.

## 3B model
Nekropolün kaya cephesi taramadır: [Dara Nekropol Alanı (Sidar Alışık, sidarall)](https://sketchfab.com/3d-models/dara-nekropol-alan-mardin-2765b250d17c4b2cade67e51b0d9ee42), CC BY 4.0.

- **Ölçek:** Dosyada ölçek yok. Birim × 4 (cephe yaklaşık 50 m uzunlukta, 7–8 m yüksek) kapı boylarına göre **tahmin edildi, doğrulanmadı**.
- **Yerleşim:** Taramadaki çift kemerli kabartmalı kapı, elle yapılan Büyük Galerili Mezar'ın üst kapısının üstüne oturtuldu. Bu kapının o mezara ait olduğu biçiminden çıkarıldı.
- **Hazırlama:** `scripts/blender/yer_tarama.py dara … yamac`. Taramada doku yok, renkler köşelerde; betik bunları dokuya pişirir. Gökyüzü parçaları, boşta duran kütleler ve ön bölüm kesildi, işlenmiş sert gölge açıldı.
- **Elle yapılanlar:** iki uçtaki kayalık, girilebilen dört kapı ve mezarların içi, merdiven, kent, köprü ve sarnıç.
