# Akdeniz yenilemesi

Amaç: Akdeniz bölgesindeki oyunları Galata Kulesi düzeyine çıkarmak. Eski modeller düzeltmeyle kurtulacak durumda olmadığı için buradaki yerler Blender'da baştan kuruldu ve ortak motora geçti (`docs/YER-MOTORU.md`).

Tarih: 25.12.2026. Bölgenin bir bölümü bitti; kalan yerler aşağıda. Durakların görüntüsüne oyunun içinden bakıldı ve her durağa yürünebildiği testle denetlendi. Oyunlar elle baştan sona oynanmadı; gerçek telefonda ve gözlükte denenmedi, hız ölçülmedi.

## Yapılanlar

| Yer | Rota kimliği | Durak | Temsilî olanlar |
|---|---|---|---|
| Kızkalesi (Mersin) | `kizkalesi` | 8 | Kalenin içindeki kalıntıların ayrıntısı ve kıyıdaki kent temsilîdir. |
| Cennet ve Cehennem (Mersin) | `cennet-cehennem` | 8 | Cennet obruğu yaklaşık yarı ölçektedir. Zeus tapınağının yeri ve duvarları temsilîdir. |
| Soli Pompeipolis (Mersin) | `soli-pompeipolis` | 8 | Caddenin 450 metresinden 135 metresi var. Hangi sütunun başlıklı ya da kırık olduğu, dükkân temelleri ve mendirek taşları temsilîdir. |
| Aspendos (Antalya) | `aspendos` | 8 | Oturma sırası sayısı (20 + 21) doğrulanmadı. |
| Perge (Antalya) | `perge` | 9 | Stadyum 234 metre yerine 120 metredir, uzaklıklar kısaltıldı, cadde düz çizildi, tiyatro yoktur. |
| Side (Antalya) | `side` | 9 | Yaklaşık 1 km'lik yol kısaltıldı ve düz çizildi; köy evleri ve kırık sütunlar temsilîdir. |
| Kibyra (Burdur) | `kibyra` | 9 | Stadyum 200 metre yerine 78 metredir. Dükkân duvarları, kırık sıralar, havuz ölçüleri ve Medusa'nın ayrıntısı temsilîdir. |
| Kremna (Burdur) | `kremna` | 9 | Yapıların çoğunun ölçüsü ve arası, heykellerin yeri, kehanet taşındaki yazı temsilîdir; kuşatma tepesi yakına alındı. |

## Kalanlar

- Isparta: Pisidia Antiokheia'nın modeli (`scripts/blender/yerler/pisidia_antiokheia.py`) ve metni (`src/app/games/antiokheia/yer.ts`) hazır. Işığı pişirilmedi, yürünebilirliği denetlenmedi; bu yüzden haritada hâlâ eski oyun var. Eğirdir Kalesi'ne başlanmadı. Sagalassos ve Adada'ya bakılacak.
- Adana: Anavarza, Tepebağ, Varda Köprüsü. Kahramanmaraş: Germanicia, kale, Eshab-ı Kehf. Osmaniye: Karatepe, Kastabala, Toprakkale. Hatay: St. Pierre, Titus Tüneli, Mozaik Müzesi.
