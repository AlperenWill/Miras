# Mardin — Zinciriye Medresesi ve taş evler: "Damdan Dama"

Rota: `oyun/mardin` · Kod: `src/app/games/mardin/` · Test: `tests/mardin.test.ts` · Derinlik: detaylı.

## Oyun
- **Yol:** Cadde (−9,6 m) → abbaranın altından ev damı (−6 m) → medresenin sokağı (−2,2 m) → güney cephesindeki taç kapı → avlu (0) → iç merdivenler → üst kat (5,6 m) → damlar (7,8 ve 10,2 m).
- **Konum:** Katlar üst üste bindiği için oyuncu `(x, y, z)` ile izlenir; yürünebilir döşemeler `site.ts` içindeki `FLOORS` listesidir. Aynı liste modeldeki oda boşluklarını da açar, yani duvar ile yürüme sınırı aynı veridendir.
- **Dam sayacı:** 5 dam, ilk basışta sayılır (`DAMS`). **Ayrıntılar:** 8 ayrıntı E ile incelenir.
- **Kroki:** M ile açılır, bulunulan katı gösterir. **Pus:** Yükseldikçe açılır (`hazeFar`).

## Kaynaklarda bulunanlar
Bilgiler arama sonuçlarındaki özetlerden alındı.
- **Yapım:** Artuklu Melik Necmeddin İsa 1385'te yaptırdı; Sultan İsa Medresesi diye de anılır. [Wikipedia — Sultan Isa Medrese](https://en.wikipedia.org/wiki/Sultan_Isa_Medrese)
- **Plan:** Anıtsal taç kapı güney cephesinin doğu ucunda (kat planı; bazı özetler "doğuda" der), arkasında yıldız tonozlu hol, oradan avlu. Doğu ve batı uçlarında dilimli kubbeler var. [Küre Ansiklopedisi](https://kureansiklopedi.com/tr/detay/zinciriye-medresesi-296e3) · [Wikipedia](https://en.wikipedia.org/wiki/Sultan_Isa_Medrese)
- **Mescit ve türbe:** Batı kubbesinin altında küçük, doğu kubbesinin altında büyük mescit var; türbe kuzeybatı köşe odasında ([Çağlayan ve Tanyeli, mimar.ist 2016/1](https://www.researchgate.net/publication/322520279)). Timur'a karşı savaşan Melik İsa'nın bir süre burada tutsak kaldığı anlatılır. [Wikipedia](https://en.wikipedia.org/wiki/Sultan_Isa_Medrese)
- **Manzara:** Damından Mezopotamya ovası görülür. [Küre Ansiklopedisi](https://kureansiklopedi.com/tr/detay/zinciriye-medresesi-296e3) (önceki Mardin Life sayfası kaldırılmış)
- **Taş evler:** Evler kademeli dizilir; her evin çatısı bir üstteki evin terası işlevi görür. [Küre — Mardin Taş Evleri](https://kureansiklopedi.com/tr/detay/mardin-tas-evleri-55be6)
- **Yamaç ve eyvan:** Evler kalenin eteğinden ovaya doğru teras teras yerleşir; her evde eyvan ve teras bulunur. [Hürriyet](https://www.hurriyet.com.tr/seyahat/mimari-harikasi-mardin-evleri-41689947)
- **Abbara:** Mardin'deki tonozlu geçitlere abbara denir. [CNN Türk](https://www.cnnturk.com/seyahat/antik-kent-mardinin-gizemli-yapilari-abbaralar)

## Belirsiz olanlar
- **Yükseklikler:** Yayımlanmış kesit bulunamadı. Kat, kubbe ve taç kapı yükseklikleri fotoğraflardaki taş sırası ve insan boyundan kestirildi.
- **Yer:** Merkez koordinatı yaklaşıktır; arazi ile yapı arasında birkaç metrelik kayma olabilir.
- **Adın kökeni:** Kubbeler arasına gerilen zincirden geldiği anlatılır; doğrulanmadı.

## Temsilî olanlar
- **Medresenin altı:** Cadde, ev, sokak, abbara, merdivenler ve çevredeki evler gerçek parselleri izlemez.
- **Bezeme:** Taç kapının kuşakları ve mukarnasları gerçek düzeni izler, desenleri çizimdir. Kitabe yerine geometrik bezeme kondu; yazı taklit edilmedi.
- **Kale:** Yeri ve yüksekliği arazi verisinden, sur ve burçların biçimi temsilîdir. Bitkiler rastgele dağıtıldı.

## Model (Aralık 2026, sıfırdan)
- **Plan:** Kat planlarından okunan ölçüler `docs/MARDIN-ARASTIRMA.md` içindedir. `yapi.ts` kütleyi katı/boşluk kutularıyla kurar, sonra kemer, tonoz, pandantif, mukarnas, basamak, silme ve zincirleri ekler.
- **Arazi:** `arazi.json` gerçek yükseklik verisidir: yakında 30 m, uzakta 320 m aralıklı. Kale kayalığı 30 m'lik veride yumuşadığı için oyunda dikleştirildi.
- **Uydu zemini:** EOxCloudless (cloudless.eox.at), EOX IT Services GmbH, Copernicus Sentinel verisi 2016, CC BY 4.0. Dokuları ve araziyi `scripts/mardin/varlik.py` üretir.
- **Taramalar:** Aşağı kent ve ahşap kapılar, bkz. `docs/TARAMALAR.md`. Kent taramasının araziye oturuşu yaklaşıktır (ortalama fark yaklaşık 10 m).
- **Ölçülmedi:** Gerçek telefon ve gözlükte kare hızı.
