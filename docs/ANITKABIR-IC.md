# Anıtkabir iç mekânları: Şeref Holü ve müze

Kod: `src/app/monuments/anitkabir/interior.ts` (veri, ölçüler, çarpışma), `AnitkabirInterior.tsx` (çizim), `interact.ts` (E ile etkileşim).

## Kaynaklardan alınanlar
- Şeref Holü'nün iki yanında dikdörtgen planlı, mermer zeminli, **dokuzar çapraz tonozla** örtülü galeriler var. Bölmeler siyah mermer şeritlerle ayrılır.
- Girişte eşiklerin ardından siyah mermerle çevrili enine kırmızı mermer dikdörtgenler **üç girişi** işaretler.
- Zemin kırmızı ağırlıklıdır. Türk halı ve kilim motifleri (koç boynuzu, "yaba") halı izlenimi verir.
- Yan duvarlar kaplan postu beyaz mermer ve yeşil mermerle kaplıdır. Kaynaklar, mermerin geldiği yer konusunda birbirini tutmuyor.
- Tavan 27 kirişlidir ve 16. yüzyıl halı ve kilim desenli mozaikle bezelidir.
- Yan duvarlarda altışar, toplam **12 bronz meşale** var.
- Girişin karşısında, büyük pencereli nişte tek parça, ~40 ton kırmızı mermer sembolik lahit durur. Taş Osmaniye'den getirilmiştir. Niş beyaz Afyon mermeriyle kaplıdır; pencere Ankara Kalesi'ne bakar.
- Mozolenin tören meydanına bakan cephesinde solda Gençliğe Hitabe, sağda Onuncu Yıl Nutku yazılıdır (taş üzerine altın varak).
- Müze Şeref Holü'nün altındadır; girişi Misak-ı Millî Kulesi'ndendir. Bölümleri:
  - **1. bölüm:** Atatürk'ün kişisel eşyaları.
  - **2. bölüm:** Panoramalar. Çanakkale 6 × 40 m, Sakarya 7 × 30 m, Büyük Taarruz 7 × 30 m; önlerinde maket alanı var.
  - **3. bölüm:** Panorama bölümünü çevreleyen koridordaki 18 tonozda Millî Mücadele ve inkılaplar.
  - **4. bölüm:** Atatürk'ün kitapları.

Bağlantılar:
- [Kültür ve Turizm Bakanlığı — Anıtkabir](https://www.ktb.gov.tr/TR-96392/anitkabir.html)
- [Anıtkabir — Anıt Blok Hakkında](https://www.anitkabir.tsk.tr/02_insaasi/anit_blok_hakkinda.html)
- [Vikipedi — Anıtkabir](https://tr.wikipedia.org/wiki/An%C4%B1tkabir_Komutanl%C4%B1%C4%9F%C4%B1)
- [Arkitera — Anıtkabir'in Mimari Gerçekleri](https://www.arkitera.com/haber/anitkabirin-mimari-gercekleri/)
- [Kültür Portalı — Atatürk ve Kurtuluş Savaşı Müzesi](https://www.kulturportali.gov.tr/turkiye/ankara/gezilecekyer/anitkabr-ataturk-ve-kurtulus-savasi-muzes)
- [Vikipedi — Atatürk ve Kurtuluş Savaşı Müzesi](https://tr.wikipedia.org/wiki/Atat%C3%BCrk_ve_Kurtulu%C5%9F_Sava%C5%9F%C4%B1_M%C3%BCzesi)
- [Anıtkabir — Müze Hakkında](https://www.anitkabir.tsk.tr/03_muzeler/muze_hakkinda.html)

- [Anıtkabir — Mimari Özellikleri](https://www.anitkabir.tsk.tr/02_insaasi/mimari_ozellikleri.html)
- [Anıtkabir — Tonozlu Galeriler](https://www.anitkabir.tsk.tr/03_muzeler/tonozlu_galeriler.html)
- [Anıtkabir — Çalışma Ofisi ve Özel Kitaplık](https://www.anitkabir.tsk.tr/03_muzeler/calisma_ofisi_ve_ataturk_ozel_kitapligi.html)
- [Atatürk Ansiklopedisi — Onuncu Yıl Nutku](https://ataturkansiklopedisi.gov.tr/detay/503/Onuncu-Y%C4%B1l-Nutku)

Aralık 2026'da sayfalar Firecrawl ile okundu. Karşılaştırmada düzeltilenler:
- Zafer, Barış, İnkılap ve Cumhuriyet kulelerinin yerleri.
- Aslanlar tek tek değil, iki yanda altışar **çift**; yol 12,8 m.
- Onuncu Yıl Nutku'nun yazıttaki cümleleri.
- 18 tonozun resmî başlıkları ve sırası (metinler bizim özetimizdir), panoların fotoğrafları.
- Foks 1. bölümden son bölüme (kitaplık) taşındı.
- Müze çıkışı Müdafaa-i Hukuk Kulesi'nden.

## Yaklaşık ya da temsilî olanlar
- Mozole Aralık 2026'da kaynak ölçüleri ve fotoğraflarla baştan kuruldu.
  - **Kaynaktan** ([Vikipedi — Anıtkabir](https://tr.wikipedia.org/wiki/An%C4%B1tkabir)): hol 18 m geniş, 27 kiriş, dört yanda 44 sütun ve tavanında 40 fresk paneli (kısa kenarda 7, uzun kenarda 13), ortadaki sütun aralığı daha geniş, galeriler 5 m yüksek ve dokuz çapraz tonozlu, her yanda yedi açıklık, lahit 3,45 m uzun, 1,62 m yüksek, altta 1,40 m, üstte 1,50 m geniş.
  - **Fotoğraftan tahmin:** holün uzunluğu (~41 m), revak derinliği, nişin ve büyük pencerenin ölçüleri, kaidenin eğimi, çörten ve küçük pencere aralıkları, meşale boyu, galeri pencereleri, fresk ve zemin desenlerinin ayrıntıları.
- Giriş, kullanıcının paylaştığı fotoğraflara göre kuruldu:
  - Kalın giriş duvarından üç derin geçit geçer: ortada büyük geçit (5,4 × 11,5 m), iki yanda dar geçitler (2,6 × 9 m). Aralarında iri payeler vardır. Ölçüler fotoğraftan tahmindir.
  - Geçitlerin tavanı kırmızı kasetlidir. Dış uçlarında açık duran bronz kafes kapılar vardır; cam yoktur.
  - Gençliğe Hitabe (solda) ve Onuncu Yıl Nutku (sağda) yan geçitlerin dış duvarlarına yazılıdır.
  - Gençliğe Hitabe tam metindir. Onuncu Yıl Nutku'ndan yalnızca açılış ve kapanış yazıldı. Onuncu Yıl metni Atatürk Ansiklopedisi ile karşılaştırıldı; Gençliğe Hitabe kaynakla karşılaştırılmadı.
  - Yazıların yeri kaynaklarda farklı anlatılıyor (giriş kapısının iki yanı ya da dış cephe); fotoğraf esas alındı.
- Müzenin plan düzeni temsilîdir. İlk bölüm Misak-ı Millî Kulesi'nin yanındaki galerili yapıda, öteki bölümler kaide içindedir.
  - Müze zemini meydanın 0,9 m altına alındı; 7 m'lik panoramalar ancak böyle sığıyor.
  - Bölümler arasında kapıdan "ışınlanılır".
- Panorama resimleri ve maketleri canlandırmadır.
- Panorama bölümü: girişten kitaplığa düz koridor, sol–sağ–sol üç yarım daire oda (Çanakkale, Sakarya, Büyük Taarruz). Oda düzeni temsilîdir; resimler gerçek panoramanın fotoğraflarından birleştirilip ışığı eşitlendi (`public/foto/anitkabir/pano/{canakkale,sakarya,taarruz}.jpg`).
- Şeref Holü camları boştur (levha ve gökyüzü resmi yok). Hol ile dış pencereler arasındaki yan galeriler sade ve yürünmezdir.
- Kule yüksekliği yaklaşıktır: resmî sayfa 7,2 m veriyor, model 11,5 m + çatı. Plan ölçüsünde de kaynaklar tutmuyor (12 × 14 m ya da 8,8 × 10,85 m).
- Aslanlı Yol başındaki heykel grupları (kadınlar İstiklal, erkekler Hürriyet Kulesi önünde) ve 26 basamaklı giriş merdiveni modellendi. Figür boyu, kaide ölçüsü, merdiven genişliği ve giriş kulelerinin 7,2 m yüksekliği fotoğraftan oranlandı; ölçülmüş değer değildir.
- Müze vitrinleri: Foks (kahverengi, sarkık kulaklı puanter) ve mareşal üniforması müze fotoğraflarına bakılarak yontuldu; bastonlar, sofra takımı, kişisel eşyalar, hediyeler ve sivil takım `vitrin.ts` / aynı betikte üretilen temsilî nesnelerdir, gerçek envanter parçalarının kopyası değildir.
- Aslan, heykeller, Foks ve kıyafetler `scripts/blender/heykeller_build.py` ile üretilir (yontu, normal, gölge ve traverten rengi tek dokuya pişer). Fotoğrafa bakılarak yapılan yorumdur, tarama değildir.
- Holün içindeki iki yazıt (Atatürk'ün 29 Ekim 1938 orduya mesajı, İnönü'nün 21 Kasım 1938 taziye mesajı) modellenmedi.
- 1. bölümdeki vitrin nesneleri ve Foks modeli temsilîdir.
- Mezar odası (sekizgen, piramidal örtülü) ziyarete kapalı olduğu için modellenmedi.
- Atatürk'ün araçları ayrı kulelerde sergileniyor: Cadillac 23 Nisan Kulesi'nde, 1934 Lincoln Barış Kulesi'nde. Bunlar henüz modellenmedi.

## Etkileşim
Kart, kapı geçişi ya da inceleme kendiliğinden açılmaz. Yaklaşınca alt ortada istem çıkar ("İncele: … E", "Müzeye gir · E"). Kart **E** tuşuyla ya da düğmeye dokununca açılır; Esc ya da E kapatır.
