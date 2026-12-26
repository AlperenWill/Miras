# Haritaya yeni oyun eklemek

Harita yalnızca **oynanabilir yerleri** gösterir. Liste tek bir dosyadadır: `src/data/playables.ts`.
Oyunu olmayan bölge ve iller gri kalır, tıklanmaz ("yakında"). Bir ile ilk oyun eklenince o il ve bölgesi kendiliğinden açılır.

## Kapsam ilkesi
- Popüler, değerli yerler **detaylı** yapılır (`depth: 'detayli'`): uzun ve zengin bir oyun.
- Az bilinen yerler **kısa** yapılır (`depth: 'kisa'`): hızlı, hafif bir oyun.
- Bir ildeki bütün noktalar yapılmaz; en popüler 1–2 yer seçilir. Örneğin Rize'de 5 yer yerine Zil Kale ve bir tane daha.

En kısa yol: "yürü, ayrıntıları bul" türü bir yer için ortak motoru kullan (`docs/YER-MOTORU.md`).

## A) Uygulama içinde yazılan oyun (React / R3F)
1. Oyun kodu: `src/app/games/<id>/` (ana bileşen `onExit` alır).
2. Sayfa: `src/app/pages/<Ad>Page.tsx` (öteki sayfaları örnek al). Oyun tembel yüklenir, `onExit={() => navigate('/harita')}`.
3. Rota: `src/app/App.tsx` içine `lazy(() => import('./pages/<Ad>Page'))` ve `<Route path="oyun/<id>" … />`.
4. Kayıt: `src/data/playables.ts` listesine bir satır ekle (`kind: 'route'`, `path: 'oyun/<id>'`).

## B) Zip ile gelen bağımsız oyun (tek klasör, `index.html`)
1. Zip'i `public/<klasor>/` altına aç. Oyunun kendi `index.html`'i olmalı ve göreli yollar kullanmalı.
2. Kayıt: `src/data/playables.ts` listesine `kind: 'static'`, `path: '<klasor>/index.html'` ile bir satır ekle.

### Bir zip'te birden çok yer varsa
Zip'teki her yer haritada **ayrı bir nokta** olur. Her biri oyunun o bölümünü doğrudan açar:
- Oyuna bir adres parametresi eklenir, ör. `index.html?mekan=perge`. Parametre oyunun açılışında okunur, o bölüm açılır ve kilitliyse kilidi kaldırılır.
- Örnek: `public/antalya-kayip-kayitlar/game.js` içindeki `mekan` bloğu.
- Listede her yer için bir satır yazılır, `path` alanı aynı dosyayı farklı parametreyle açar.
- Yer miras verisinde yoksa önce oraya eklenir: `src/data/heritage/<bölge>.ts`, `src/data/districts.ts`; sonra `npm run data` ile `src/app/data/turkiye.json` yeniden üretilir. Keşif Asistanı yerleri bu dosyadan tanır; unutulursa `tests/app.test.ts` hata verir.

### Arayüz (zip oyunları)
Zip oyunları ortak arayüzü kullanır: `public/miras-ui/` (ayrıntı: `docs/OYUN-UI.md` › "Zip ile gelen oyunlar"). Oyunun kendi üst çubuğu, duraklatma menüsü ve ses düğmesi kaldırılır; yerine ortak ≡ menü, görev rozeti ve etkileşim istemi bağlanır. Sol üstte ayrı "Harita" düğmesi olmaz; haritaya dönüş ≡ menüde ve başlangıç kartındadır.

### Kamera ve fare (zip oyunları)
- Fare imleci **kilitlenmez**: sol tuşu basılı tutup sürükleyince bakılır. İmleç kilidi yalnızca ayarda (`localStorage` `miras-oyun-ayarlari` › `pointerLock`) açıksa istenir.
- Oyun sırayla kilitli bölümlerle ya da sıralı görevlerle ilerletilmez; bölümler baştan açık, görevler istenen sırayla yapılır.
- Kamera kendiliğinden bir hedefe dönmez ve oyuncu sabit bir yola bağlanmaz.

### Ziyaretçiler (hareketli insanlar)
- Kaynağı burada olan oyunlarda bir şey yapmaya gerek yoktur: `<GameVR opts={…} />` kullanan her oyuna ziyaretçiler kendiliğinden gelir (`src/app/games/shared/insan/`). Kendi kalabalığı olan oyun `insan: false` verir.
- three.js kullanan zip oyununda `index.html` içine, `miras-vr/auto.js` satırından sonra ve oyunun betiğinden önce şu satır konur: `<script src="../miras-insan/insan.js"></script>`.
- `insan.js` elle yazılmaz: insan kodu değişince `node scripts/insan-paket.mjs` ile yeniden üretilir.
- **Oyunun kendi kişileri** (rehber, esnaf, nöbetçi) kutu ve kürelerden kurulmaz; hepsi aynı 12 insan modelini kullanır. Gövde listesi: `src/app/games/galata/insan/kisi.ts` içindeki `TIPLER`.
  - Kaynağı burada olan oyunda: `<Rehber rig={…} kim="elif" />` ya da `kisi(tip, rig, renkler)` ile `<Insanlar>` (`src/app/games/shared/insan/rehber.tsx`).
  - Zip oyununda: figür yerine boş bir `THREE.Group` kurulur ve `const k = window.mirasKisi?.(grup, { tip: 4, ust: '#446f6b' })` çağrılır (`shared/insan/oyunKisisi.ts`). Kişi grubu izler, grup yer değiştirince yürür. `k.konus = true` konuşturur, `k.klip = 'otur'` oturtur. Grubun önü +z yönüdür.
  - three.js kullanmayan Kuşadası `window.mirasKoseler` kullanır (`shared/insan/koseler.ts`).
- `?debug` ile `window.__kisiBak = [kişi, uzaklık, açı]` zip oyununun kendi kişisini gösterir.
- `?debug` ile `window.__ziyaret` listesini, `window.__ziyaretBak = [kişi, uzaklık, açı]` ile o kişiyi görebilirsin.

### Haritaya dönüş düğmesi
Zip'li oyunlara mutlaka "haritaya dön" seçeneği eklenir: `href="../harita"`. Sol üste ayrı düğme konmaz; seçenek oyunun menüsüne (≡ ya da duraklatma menüsü ve ana menü) eklenir.

## Kayıt satırı
```ts
{ id: 'zilkale', name: 'Zil Kale', province: 'Rize', coord: [41.0667, 40.9581],
  title: 'Sis İçindeki İzler', emoji: '🌫️', blurb: 'Sisli Fırtına Vadisi’nden kaleye yürü.',
  kind: 'route', path: 'oyun/zilkale', depth: 'detayli', wiki: 'Zilkale' },
```
- `id` miras verisindeki (`src/data/heritage/<bölge>.ts`) noktanın kimliğidir. Nokta orada yoksa önce oraya eklenir: ad, il, koordinat, kısa bilgi.
- `province`, GeoJSON il adıdır (ör. `Afyon`, `İstanbul`).
- `coord` iki yerde aynı olmalıdır.
- `wiki`, kart fotoğrafı için tr.wikipedia başlığıdır.

## Kontrol
`npm test` içindeki `tests/playables.test.ts` şunları denetler:
- her kaydın miras verisinde karşılığı var mı, il ve konum tutuyor mu;
- uygulama rotası ya da `public/` dosyası gerçekten var mı.

## Performans

- **Kalite:** `useTier()` cihazın belleğine, çekirdeğine ve ekran kartının adına bakar. Gömülü ekran kartlarında düşük ya da orta kaliteyle başlar.
- **Takılma:** `<Akici />` kare hızı düşünce pahalı efektleri kapatır (`useHafif`), yetmezse çözünürlüğü indirir. Oyun sırasında kademe değişmez: değişse dokular ve gölgelendiriciler baştan yüklenir, oyun saniyelerce donar. Düşük kaliteyi bir hafta hatırlar, sonraki açılışta uygular. Her oyunun Canvas'ında bulunmalıdır.
- **Açılış:** `<Akici />` gölgelendiricileri topluca derletir. Hazır olmayan malzeme çizilmez, sayfa donmaz. Büyük dokular `useLoader(Doku, …)` ile yüklenir (`shared/doku.ts`): görüntü ana iş parçacığının dışında açılır. Hazır malzemeler en çok 12 karede bölünerek açılır. Arazi gibi on binlerce noktada çağrılan döngülerde `Math.hypot` yerine `boy` (`shared/boy.ts`) kullan: yaklaşık 15 kat hızlı.
- **Dosyalar:** derlemede `.glb` ve `.bin` dosyalarının `.gz` kopyası yazılır, adreslere içerik sürümü eklenir (`scripts/dosya-eklentisi.mjs`, `src/app/dosya.ts`). Kodda ayrıca bir şey yapmak gerekmez.
- **Paketli (zip) oyunlar:** `miras-insan/insan.js` takılınca çözünürlüğü küçültür.
