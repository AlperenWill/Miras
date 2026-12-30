# Doğu Anadolu yenilemesi

Amaç: Doğu Anadolu oyunlarını Galata Kulesi düzeyine çıkarmak. Buradaki yerler Blender'da baştan kuruldu ve ortak motora geçti (`docs/YER-MOTORU.md`).

Tarih: 30.12.2026. İlk tur üç yerdir; bölgenin kalanı aşağıda. Oyunlar elle baştan sona oynanmadı; gerçek telefonda ve gözlükte denenmedi, hız ölçülmedi.

## Yapılanlar

| Yer | Rota kimliği | Durak | Temsilî olanlar |
|---|---|---|---|
| Meydan Medresesi (Hakkâri) | `meydan-medrese` | 8 | Dış ölçü ve üst kat düzeni yayımlanmış plandandır. Alt katın doğu odaları, merdivenin yeri, kat yükseklikleri, eşyalar, mezar taşı ve kitabe yazıları ile meydan temsilîdir. Taç kapının açıklığı gerçekte 1,36 metredir, yürünebilsin diye yükseltildi. |
| Harput Kalesi (Elazığ) | `harput` | 9 | Sur çizgisi OpenStreetMap'ten, cami planı TDV'dendir. Caminin kaleye uzaklığı (gerçekte yaklaşık 270 metre, burada 110), kotlar, sarnıcın yeri ve derinliği, saray ve mahalle duvarları, minarenin yüksekliği temsilîdir. |
| Mama Hatun Kümbeti (Erzincan) | `mama-hatun` | 8 | Kapı bezemesi, merdivenin duvar içindeki yolu, mezar katının ayrıntıları, kervansarayın yükseklikleri, hamam, cami ve çevre temsilîdir. Türbenin tarihi kesin değildir. |

## Kalanlar

İshak Paşa Sarayı, Şeytan Kalesi, Yüzen Adalar, Ahlat Mezarlığı, Çifte Minareli Medrese, Ani, Tuzluca Tuz Mağaraları, Arslantepe, Malazgirt, Munzur Vadisi, Akdamar.

## Nerede kaldık

Bu dal, Harput pişmeden birleştirilmemeli: eski oyun kaldırıldı, `public/yer/harput/` henüz yok.

1. Harput'u pişir (`docs/YER-MOTORU.md`, kimlik `harput`). Model hazır; son yürüme denetiminde dokuz durağa da ulaşılıyor. `arazi.glb` büyük çıkarsa (önizlemede yaklaşık 16 MB) modeldeki `ARAZI` içinde `n` küçültülür.
2. Harput'un duraklarına oyunda bak. Mama Hatun'da `halka` ve `mezar` bakış noktaları indirildi, yeniden bakılmadı.
3. Mama Hatun ve Harput telefonda, üç yer de VR'da kısaca denenecek (VR henüz hiçbirinde doğrulanmadı).
4. `npx tsc --noEmit -p .`, `npx vitest run`, `npx vite build`. Son hâlde testlerin tamamı ve derleme çalıştırılmadı.
5. Yeni PR aç (149 birleştirildi).
