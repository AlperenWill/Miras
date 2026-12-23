# Şırnak Cizre — Kırmızı Medrese: "Tuğla Tuğla" (kısa oyun)

Rota: `oyun/cizre` · Kod: `src/app/games/cizre/` (`site.ts` veri, yürüme ve örgü görevi, `yapi.ts` kütleler, `CizreModels.tsx` sahne, `CizreGame.tsx` oyun) · Test: `tests/cizre.test.ts` · Derinlik: kısa. Aralık 2026'da sıfırdan yapıldı.

## Oyun
- **Sahne:** Oyuncu sokaktan doğudaki giriş eyvanına çıkar; avlu, batı eyvanı, üç kubbeli mescit, köşe odaları, sekizgen oda ve dışarıdan inilen mezar odası gezilir. Çevredeki kent yalnızca manzaradır.
- **Örgüyü tamamla:** Üç tezgâhta (avlu cephesi, mescidin kubbe geçişi, güneydoğu odasının kubbesi) beşer eksik tuğla 45°'lik adımlarla çevrilir: düz sıra, V örgü, halka örgü.
- **Hedef:** 3 tezgâh ve 7 durak (10).

## Kaynaklarda bulunanlar
- **Plan:** Oda, kemer ve duvar ölçüleri Orhan Cezmi Tuncer'in 1973 rölövesinden ölçüldü. [Tuncer (PDF)](https://acikerisim.fsm.edu.tr/xmlui/bitstream/handle/11352/1662/Tun%C3%A7er.pdf?sequence=1&isAllowed=y)
- **Yer:** İç kalede, Dağ Kapı'nın yanında; batı duvarı bazalt surun üstüne oturur. Harita noktası yapının OpenStreetMap'teki yerine taşındı (eski nokta yaklaşık 550 m uzaktaydı).
- **Mezar odası:** Yedi mezar taşı; okunan tarihler 1498–1533 arasında. [Şengül 2014, Kebikeç 38](https://www.kebikec.org/sayi-38/makale/242-cizre-kirmizi-medrese-mimari-iktidar-ve-tarih) · [PDF](https://kebikecdergi.files.wordpress.com/2015/01/bitti_08_birgulsengul_kirmizimedrese.pdf)
- **Mihrap:** Başlığında Zilhicce 686 (1288) tarihi var; büyük olasılıkla devşirme (Şengül).
- **Onarımlar:** 2007 ve 2020 sonrası. [Bengütürk](https://www.benguturk.com/kultur-sanat/cizre-restore-edilen-tarihi-yapilariyla-ziyaretcilerini-bekliyor-110855h)
- **Görünüm:** [Kültür Müdürlüğü](https://sirnak.ktb.gov.tr/TR-372121/kirmizi-medrese.html), [Kültür Portalı](https://kulturportali.gov.tr/turkiye/sirnak/gezilecekyer/kirmizi-medrese), [Cizre TSO](https://cizretso.org/fotogaleriler/cizre-kirmizi-medrese/), [Kuveyt Türk](https://www.kuveytturk.com.tr/ozel-bankacilik/blog/mekanlarandsergiler/cizrenin-ilmi-hafizasi-kirmizi-medrese) ve [Yeni Şafak](https://www.yenisafak.com/kultur-sanat/molla-ahmed-cizirnin-kirmizi-medresesi-535577) fotoğraflarına bakıldı. Fotoğraflar siteye konmadı.

## Belirsiz ve çelişen
- **Yapım tarihi:** Şengül, Mîr II. Şeref'in kenti geri aldığı 1498–1499 sonrasını önerir; başka kaynaklar 1508'i ya da 14. yüzyılı verir. Kart tartışmayı söyler.
- **Melayê Cizîrî:** Mezarlardan biri halk arasında onun sayılır; adı okunabilen taşların hiçbirinde geçmez.
- **Sekizgen oda:** Münazara salonu olduğu aktarımdır.

## Temsilî olanlar
- Bütün yükseklikler (fotoğraftan tahmin), eksik tuğlaların ve tezgâhların yeri.
- Mezar taşlarının sırası, avlu döşemesindeki dama deseni, saksılar ve ağaçların yeri.
- Çevredeki binaların kat sayısı ve rengi, Hz. Nuh Camii'nin minareleri.

## Gerçek veri
- **Arazi:** AWS Terrain Tiles. **Yollar ve binalar:** © OpenStreetMap katkıcıları (ODbL). **Uydu:** Sentinel-2 cloudless, EOX (2016, CC BY 4.0).

## Model notları
- Eksenler yapıya göredir; yapı kuzeyden yaklaşık 20° dönüktür. Mezar odası ile sekizgen oda üst üstedir: hangisinde yürüneceğini `kat.alt` tutar.
- PC, telefon boyutu ve VR benzeticisinde denendi. Performans gerçek telefonda ve gözlükte ölçülmedi.
