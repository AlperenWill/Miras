# Ege zip oyunları

Bu yolla gelen 12 oyundan yalnız Afyonkarahisar Kalesi kaldı; ötekiler yeniden yapıldı (`docs/YENILEME-EGE.md`). Zip projesi derlenip `public/<klasör>/` altına konuldu; kendi arayüzü (başlangıç, duraklatma, HUD, bilgi kartı düğmeleri) kaldırıldı; yerine `public/miras-ui/` ortak arayüzü bağlandı (≡ menü, görev rozeti, E istemi, ortak ayarlar, menüde "Haritaya dön").

| Klasör | Yer | İl | Not |
|---|---|---|---|
| `afyon-kalesi` | Afyonkarahisar Kalesi | Afyon | Vite + three 0.180; rehber fotoğrafları yerel kopya (`foto/`); masaüstüne sürükleyerek bakış eklendi |

## Arayüz bağlama deseni
- `index.html`: `../miras-ui/miras-ui.css` ve `miras-ui.js` eklenir.
- `src/miras-bridge.js` (her oyunda): `MirasUI.init`, başlangıç kartı (`MirasUI.start`), duraklatma menüsü (`MirasUI.menu`), görev rozeti (`objective`), E istemi (`prompt`), bildirimler (`toast`). Oyunun defter/harita/kart panelleri `.mu-pnl` sınıfıyla ortak açık görünüme alınır; menüde satır olarak açılır.
- Oyunun kendi üst çubuğu, duraklatma düğmesi, ayar ve başlangıç ekranları CSS ile gizlenir (kodları kaldırılmadı, bağlantılar çalışmaya devam eder).
- Ortak ayarlar (`miras-oyun-ayarlari`): ses, ses seviyesi, bakış hassasiyeti ve imleç kilidi oyunun kendi alanlarına aktarılır.

## Kamera
İmleç kilidi varsayılan olarak istenmez (fareyle basılı sürükleyerek bakılır); ayarlardan açılabilir. Sabit görev sırası ya da zorunlu rota eklenmedi.

## Doğrulanmamış
- Oyun içi tarihî içerik zip yazarlarına aittir; bu çalışmada yeniden doğrulanmadı.
- Kare hızı ve gerçek cihaz davranışı ölçülmedi.
