# VR (Meta Quest · WebXR)

İlk VR oyunu: **Perge Antik Kenti VR** (`public/perge-vr/`, haritada Perge'nin hemen yanında ayrı nokta).
Normal Perge oyunu (`public/antalya-kayip-kayitlar/`) değiştirilmedi.

## Ortak modül: `public/miras-vr/miras-vr.js`

Bir Three.js oyununa bağlanır (`MirasVR.attach({...})`, seçenekler dosyanın başında). Yaptıkları:

- **"VR'a Gir" düğmesi** yalnızca tarayıcı `immersive-vr` destekliyorsa görünür; desteklemeyen tarayıcıda oyun eskisi gibi.
- **Ölçek** 1 birim = 1 m. `local-floor` alanı: göz yüksekliği oyuncunun gerçek boyu; zemin bilgisi yoksa 1,6 m eklenir.
  Baş serbest; kamera oyun tarafından hiç döndürülmez.
- **Işınlanma:** tetiği yere doğru basılı tut → yay + halka (yeşil/kırmızı), bırak → ekran kısa kararıp açılır.
  Çubuğu ileri itmek de yayı açar. Yalnızca oyunun yürünebilir dediği yere (`walkable`) ışınlanılır.
- **"Sonraki hedef":** hedefin yanına karartarak ışınlar ve yüzü hedefe çevirir (dönüş karanlıkta olur).
- **Dönüş:** çubuk sağa/sola = 30° adım (kayan dönüş yok; mide bulandırmasın diye).
- **Paneller:** açık HTML penceresi (başlık, metin, düğmeler, seçim kutuları) okunur ve havada duran 3D panele çizilir;
  panel düğmesine ışınla işaret edip tetikle basılınca gerçek HTML düğmesi tıklanır (oyun mantığı aynen çalışır).
  Görev/ilerleme küçük bir panelde, bakışın altında durur ve başı tembelce izler.
- **Menü:** B/Y düğmesi ya da paneldeki "Menü": Devam et · oyuna özel satırlar · VR'dan çık · Haritaya dön.
- **El takibi:** başparmak–işaret parmağı sıkıştırma = tetik; eklemler küçük kürelerle çizilir.
- **Performans (VR'a girince):** çerçeve ölçeği 0,8, sabit foveation 1, oyun `onStart` ile gölgeleri kapatır.

Yeni bir oyuna eklemek:
1. `index.html`'e `<script defer src="../miras-vr/miras-vr.js"></script>` (oyun betiğinden önce).
2. Döngüyü `renderer.setAnimationLoop(frame)` yap; her karede `vr?.update(dt)` çağır, sonra çiz.
3. VR açıkken oyunun kendi kamera/klavye hareketini atla (`if (!vr?.active) {...}`).
4. `MirasVR.attach` seçeneklerini doldur (örnek: `public/perge-vr/game.js` → `setupVR`).
5. React (R3F) oyunlarında aynı modül `gl`, `scene`, `camera` ile kullanılabilir ya da `@react-three/xr` seçilir — henüz yapılmadı.

## Test

- **Bilgisayar:** Chrome'a *Immersive Web Emulator* eklentisini kur → `npm run dev` → `http://localhost:5173/perge-vr/index.html?mekan=perge`
  → sağ altta "VR'a Gir". (localhost güvenli sayılır.)
- **Otomatik:** Playwright + `iwer` (eklentinin çekirdeği) ile panel tıklama, ışınlanma, B menüsü ve el modu denendi.
- **Quest 2:** WebXR yalnızca HTTPS'te çalışır → Vercel adresi (ya da önizleme adresi) Quest Browser'da açılır.

Doğrulanmamış: Quest 2'de gerçek kare hızı (72 FPS hedefi) ölçülmedi. Emülatörde VR'da ~76 çizim çağrısı ve ~450 bin üçgen/kare (iki göz) görüldü.
