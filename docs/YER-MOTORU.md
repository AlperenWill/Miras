# Yer motoru: Karadeniz ve İç Anadolu oyunları

47 yer aynı motoru kullanır. Bir yer iki dosyadan oluşur: Blender modeli (`scripts/blender/yerler/<id>.py`) ve metni (`src/app/games/<klasör>/yer.ts`). Kimlikteki tire Python dosyasında alt çizgi olur (`sinop-cezaevi` → `sinop_cezaevi.py`).

## Akış

1. `scripts/yer_ozel_doku.py YER CALISMA`: yalnız o yere ait resimler (`img:` malzemeleri). Aynı adda işlev yoksa atlanır.
2. `scripts/blender/yer_tarama.py`: varsa taramayı yerleştirir, keser, küçültür. Lisans kuralı: `docs/TARAMALAR.md`.
3. `scripts/blender/yer_pisir.py YER CALISMA public/yer/doku tam`: modeli kurar; ışık haritasını, araziyi, ağaçları, yürüme haritasını ve krokiyi üretir.
4. `scripts/yer_paket.py YER CALISMA`: sonucu `public/yer/<id>/` klasörüne sıkıştırır. Ardından `scripts/yer_kucuk.py <id>` ışık haritasının yarı boyunu yazar (orta ve düşük kalite bunu kullanır). Komutlar depo kökünden çalıştırılır.

`taslak` hızlı deneme ışığıdır. `nav` yalnız araziyi, ağaçları, yürüme haritasını ve krokiyi yeniler. `bak` belirli noktalardan görüntü alır. `CALISMA` depo dışında bir klasördür.

Gerekenler: Blender'ın Python paketi (`bpy`), numpy, scipy, Pillow ve `package.json`'daki araçlar. Pişirme işlemcide çalışır; yer başına yaklaşık 5–10 dakika sürer (4 çekirdekte).

## Yer dosyası

Eksenler three.js ile aynıdır: x sağa, y yukarı, z oyuncuya doğru. Birim metredir. Zorunlu olanlar `BAS`, `SINIR` ve `model()`; isteğe bağlı olanlar `yer_pisir.py` dosyasının başında yazılıdır. Duvar, çatı, kubbe, kemer ve merdiven yardımcıları `scripts/blender/yer_kit.py` içindedir.

Sık yapılan hatalar:

- Üst üste binen yüzler siyah çıkar; birini 2–4 cm öne al.
- Kapı 1,1 m'den darsa oyuncu geçemeyebilir. Basamak en çok 46 cm, geçiş yüksekliği en az 1,72 m olmalı.
- Lamba duvarın içinde ya da odanın dışında kalırsa oda siyah olur.
- Aynı düzlemde farklı malzemeli iki yüz titrer. Kalan küçük çakışmaları `yer_kit.ayir()` pişirmeden önce ayırır.
- Kubbe ya da yarım kubbe ile altındaki açıklık aynı sayıda kirişe (`k`) bölünmeli; bölünmezse arada ince gök çizgisi görünür.
- `B.push(...)` satırındaki `B.pop()` yorumun arkasında kalırsa sonraki bütün parçalar havaya kayar. `push` dışında, yerel ölçüyle çizilen parça da öyle. `scripts/blender/yer_denetle.py YER` ikisini de bulur; pişirmeden önce çalıştır.
- Arazinin kesildiği yer (`araziKes`) boş kalmaz: `yer_pisir.py` modelin altına toprak taban ve kesik kenarına dik toprak yüzü ekler (`TABAN = (malzeme, renk)`, `etekDip(x, z)`: altında oda varsa dik yüzün ineceği en alçak kot). Kesik kenarındaki hücreler ~30 cm'ye bölünür.
- `scripts/blender/yer_delik.py YER ÇALIŞMA [adım m]` yürünebilir noktalardan her yöne ışın atar. Aşağı bakıp hiçbir yüzeye değmeyen ışın deliktir; oyunda beyaz leke olarak görünür. Yer, arazi ya da tarama değişince çalıştır. Birkaç tekil ışın üçgen kenarına denk gelebilir; kümelenen ışınlar gerçek deliktir. Kapalı yerde yukarı bakan "delikler" çoğu zaman kapı ve penceredir.
- Arazi işlevi uzakta hem yükselirken hem alçalırken sınırlanmalı. `yer.ts` içindeki `ufuk.taban` o uzaklıktaki araziden aşağıda olmalı; değilse ufukta beyaz şerit çıkar.
- Işık haritasının yerleşimini `yer_pisir.py` içindeki `yerlestir()` yapar: aynı düzlemde bitişik yüzler tek adadır, küçük ve ince yüzler 4×4 piksellik gözelere iner. Günlükteki “piksel/m” değeri 5'in altındaysa duvarda leke görünür.
- Işık haritası `SCALE = 2` ile saklanır; `YerSahne.tsx` içindeki `LIGHT_SCALE` aynı olmalıdır.

## Metin dosyası

`src/app/games/shared/yer/tur.ts` türü tanımlar. En az 6 durak bulunur ve her durağın bir kaynağı vardır. `giris.note` neyin temsilî olduğunu açıkça yazar. Taramadan ya da taramanın dokusundan yararlanan yer, yapanın adını bu notta verir.

Bir durağa `etkinlik` bileşeni verilirse bilgi kartının içinde küçük bir oyun açılır. Hazır bileşen: `src/app/games/shared/yer/yapboz.tsx` (Konuralp mozaiği, Çatalhöyük duvar resmi). Yere özel örnek: `src/app/games/tokat/YazmaBas.tsx`.

## Yeni yer eklemek

1. Model dosyasını yaz, pişir, paketle.
2. `yer.ts` dosyasını yaz.
3. `src/app/pages/YerPage.tsx` içindeki `YERLER` listesine ekle. Rota kendiliğinden açılır.
4. `src/data/playables.ts` listesine `kind: 'route'`, `path: 'oyun/<id>'`, `vr: true` ile ekle. VR kaydı kendiliğinden oluşur.
5. `npx vitest run tests/yer.test.ts`: dosyaları, kaynakları ve her durağa başlangıçtan yürünebildiğini denetler.

## Oyun

Yürüme yüzeyi modelden çıkarılmış haritadır (`nav.bin`, 20 cm ızgara, birden çok kat). Bu yüzden kapı, merdiven ve kat geçişi kararmadan çalışır. Yaklaşınca “İncele … E” istemi çıkar; kart ancak basınca açılır. M krokiyi açar. Telefonda joystick ve dokunma vardır; kare hızı düşerse kalite kendiliğinden iner.

Gerçek telefonda ve Quest'te kare hızı ölçülmedi.

## Sık çıkan model hataları

- **Aynı düzlemde iki yüz:** Titreşmeyi motor önler (`YerSahne.tsx`, `GERI` ve `KATLAR`): süs öğesi önde, duvar taşı arkada, sırtı dönük yüz en arkada çizilir. Bu yalnız birkaç milimetreyi çözer. Duvarda açılan boşluğun iki yüzünde de aynı ölçüde olması gerekir; yoksa arkadaki siyah yüz görünür.
- **Kaya (`kayac`):** Alt yarısı toprağa inen etektir. Merkezi zeminin çok üstüne koyma. Çalı için malzeme `yesil` verilir, o yuvarlak kalır.
- **İri taş sırası (`iritas`):** Zemini `(x, z)` işlevi olarak ver; en alt sıra taşın köşelerindeki en alçak zemine iner. Düz zemin sayısı verilecekse `kok` ile kaç metre ineceğini yaz.
- **Döşeme parçaları:** Komşu iki parçanın kenarı aynı sayı olmalı. 2 cm'lik aralıktan bile çimen görünür.
- **Yamaçtan inen su:** Eğim 0,06'yı geçince yüzey kendiliğinden köpüklü akar.
- **Döşenen özel doku:** `yer_ozel_doku.py` ile üretilen bir doku tekrar edecekse adı `d-` ile başlamalı (`img:d-hat`). Öteki `img:` dokuları kenarda kesilir ve duvarda uzun çizgilere dönüşür.
- **Köşede birleşen duvarlar:** Duvarın iki ucunu 1,5 cm kısa tut. Yoksa uç yüzü komşu duvarın dış yüzüyle çakışır ve siyah şerit çıkar (`adada.py`, `kis`).
