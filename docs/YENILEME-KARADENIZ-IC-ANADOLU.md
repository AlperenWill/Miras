# Karadeniz ve İç Anadolu yenilemesi

Amaç: iki bölgedeki 34 yeri (Karadeniz 19, İç Anadolu 15) Galata Kulesi düzeyine çıkarmak. VR girişleri aynı yerlerin ikinci kaydıdır, ayrıca sayılmadı.

Tarih: 22.12.2026. Her yerin duraklarına oyunun içinden ekran görüntüsüyle bakıldı; her durağa yürünebildiği testle denetlendi. Oyunlar elle baştan sona oynanmadı ve gerçek telefonda denenmedi.

## Ölçüt (Galata'da yapılanlar)

- Yapı gerçek plan, ölçü ve fotoğrafa göre Blender'da modellenir; ışığı pişirilir.
- Uygun taramalar (yalnızca CC0 ve CC BY) kullanılır, yapanın adı `docs/TARAMALAR.md` dosyasına yazılır.
- Çevre dolu ve tekrarsızdır; bulanık ya da boş ufuk kalmaz.
- Kapı ve merdivenler yürüyerek, kararma olmadan geçilir.
- Telefonda dikey ekranda denenir. Her yer ayrı PR olur.

## Yapılanlar

Yerlerin 32'si Blender'da baştan kuruldu ve ortak motora geçti (`docs/YER-MOTORU.md`). Sümela ayrı bir oyundur (`docs/SUMELA.md`). Anıtkabir'in modeli zaten ayrıntılıydı; ona çevredeki kent ve ufuk eklendi. Kapadokya'daki balon oyunu ayrı bir nokta olarak duruyor.

Eski oyunların kodu, görevleri ve zip klasörleri (`saha-defteri-*`, `konya-kayip-miras`) kaldırıldı; git geçmişindedir.

| Yer | Rota kimliği | Durak | Temsilî olanlar |
|---|---|---|---|
| Amasra (Bartın) | `amasra` | 9 | Yarımadanın ölçüsü, evler, caminin planı ve kabartmaların yeri temsilîdir. |
| Amasya (Amasya · Yeşilırmak) | `amasya` | 8 | Gerçekte mezarlar nehirden yaklaşık 100 m yukarıdadır; burada yol kısaltıldı. Evlerin sayısı, konağın içi ve köprü temsilîdir. Fotoğraflardan ve yayımlanmış ölçülerden modellendi. |
| Bandırma Vapuru (Samsun · Doğu Park) | `bandirma-vapuru` | 7 | Müzedeki gemi, aslının ölçülerine göre 2001’de yapılmış kopyadır. Gövde bu ölçülerle modellendi; iç düzen, eşya ve park temsilîdir. |
| Bayburt Kalesi (Bayburt) | `bayburt` | 9 | Tarih bilgisi kaynaklardan alındı. Kale gerçekte çok daha büyüktür; sur çizgisi, burçlar ve içerideki yapılar temsilîdir. |
| Cacabey Medresesi (Kırşehir) | `cacabey` | 9 | Plan ve tarih kaynaktan alındı. Oda ölçüleri, yükseklikler, eşyalar ve çevre temsilîdir. |
| Giresun Adası (Giresun) | `giresun` | 8 | Kalıntıların yeri ve planı temsilîdir. Ada gerçekte kıyıdan 1,6 km açıktadır; burada kent daha yakın çizildi. Argonot gemisi efsaneyi anlatmak içindir. |
| İşhan Kilisesi (Artvin · Yusufeli) | `ishan` | 10 | Dış ölçüler kaynaktan. Yükseklikler, yan bölmeler, giriş yapıları, resimler ve köy temsilîdir. |
| Kerkenes Dağı (Yozgat) | `kerkenes` | 8 | Uzaklıklar kısaltıldı: gerçek surlar yaklaşık 7 km. Duvar yükseklikleri, idoller ve harita çizimi temsilîdir. |
| Prusias ad Hypium (Düzce · Konuralp) | `konuralp` | 10 | Bilgiler haber ve makalelerden alındı. Ölçüler, buluntuların yeri ve biçimi, mozaiğin deseni temsilîdir. |
| Mahmut Bey Camii (Kastamonu · Kasaba köyü) | `mahmutbey` | 7 | Tarih ve UNESCO bilgisi kaynaktan alındı. Ölçüler, kalem işi desenleri, mahfil ve köy temsilîdir. |
| Mudurnu (Bolu) | `mudurnu` | 11 | Yapıların birbirine uzaklığı, dükkânlar, konaklar, yükseklikler ve vadi temsilîdir. |
| Odunpazarı (Eskişehir · Osmanlı mahallesi) | `odunpazari` | 8 | Sokağın eğimi ve genişliği gerçek sokağın taramasından ölçüldü (headfinger, CC BY 4.0). Evler ve külliye Blender’da kuruldu; evler temsilîdir, külliye sokağa yaklaştırıldı. |
| Safranbolu (Karabük · Osmanlı kenti) | `safranbolu` | 9 | Hükümet Konağı gerçek taramadır. Öteki yapılar Blender’da kuruldu: sokakların yönü gerçeğe benzer, aralar kısaltıldı; han ve ev içi temsilîdir. |
| Santa Harabeleri (Gümüşhane) | `santa` | 8 | Mahallelerin, evlerin ve kiliselerin yeri ile planı temsilîdir. |
| Sinop Tarihî Cezaevi (Sinop · Karadeniz kıyısı) | `sinop-cezaevi` | 8 | Sur ve avlu düzeni fotoğraflara göre; bina planı, oda sayısı ve eşyalar temsilîdir. Eski cezaevi 1997’de kapatıldı, bugün müzedir. |
| Tios Antik Kenti (Zonguldak · Filyos) | `tios` | 11 | Yerleşim, uzaklıklar ve yapıların biçimi temsilîdir. Kriptanın bilgisi tek bir habere dayanır. |
| Yazmacılar Hanı (Tokat) | `tokat` | 10 | Odaların kullanımı, donanım, desenler ve çevre temsilîdir. Han restore edildi; 2019’dan beri otel olarak kullanılıyor. |
| Trabzon Ayasofya (Trabzon · 13. yüzyıl) | `trabzon-ayasofya` | 8 | Yapı ve bahçe Blender’da kuruldu. Plan gerçeğe uyar; ölçülerin bir bölümü yaklaşıktır, freskler temsilîdir. |
| Yason Burnu (Ordu · Perşembe) | `yason` | 6 | Kilisenin dışı ve çevresindeki çim gerçek taramadır (ihafotogrametri, CC BY 4.0). İçerisi yazılı tanıma göre modellendi; fener ve kıyı temsilîdir. |
| Zilkale (Rize · Çamlıhemşin) | `zilkale` | 7 | Surların düzeni yayımlanmış plana göre, ölçüler tahminî. Köprü ve serender bölgeden örnek yapılardır; asıl yerinde kalenin yanında değildir. |
| Hattuşa (Çorum · Boğazkale · MÖ 1650–1200) | `hattusa` | 10 | Kent gerçekte kilometrelerce yayılır ve Yazılıkaya yaklaşık 2 km uzaktadır; burada yapılar yürünebilsin diye birbirine yaklaştırıldı. Aslanlı Kapı geçidi ile Kral Kapısı kabartması kaynaklardaki ölçülerdedir; kabartmalar sadeleştirilmiş yeniden modellerdir, tarama değildir. |
| Divriği Ulu Camii ve Darüşşifası (Sivas · Divriği · 1228) | `divrigi` | 11 | Kuzey kapı gerçek taramadır: “Mosque Gates of Paradise”, rmark, CC BY 4.0 (Sketchfab). Geri kalan yapı ölçülere ve fotoğraflara göre modellendi; batı kapılarının oymaları, eşyalar ve oda düzeni sadeleştirilmiş bir canlandırmadır. |
| Karatay Medresesi (Konya · Karatay · 1251) | `karatay` | 7 | Orta mekân (12 × 12,10 m) ve giriş bölümü (7,60 × 7,60 m) TDV İslâm Ansiklopedisi’ndeki ölçülerledir. Yükseklikler, yan odalar, çini desenleri ve vitrindeki eserler sadeleştirilmiş bir canlandırmadır. |
| Mevlâna Müzesi (Konya · Karatay · 1274) | `mevlana` | 9 | Semahane 17,5 × 17,5 metredir. Bölümlerin sırası TDV İslâm Ansiklopedisi’ne göredir; öteki ölçüler, desenler, eşyalar ve sandukaların sayısı sadeleştirilmiş bir canlandırmadır. Çevredeki kent temsilîdir. |
| Göreme Açık Hava Müzesi (Nevşehir · Göreme · 4–13. yüzyıl) | `goreme` | 8 | Vadi, GeopilotXYZ’nin fotogrametri taramasıdır; Meryem Ana Kilisesi’nin içi ve fresk dokuları andrea.notarstefano ile JaminWolfe taramalarından gelir (CC BY 4.0). Öteki kiliselerin planı sadeleştirildi, vadideki yerleri yaklaşıktır. Kiliselerin dizilişi gerçek müzeyle birebir değildir. |
| Ihlara Vadisi (Aksaray · Güzelyurt) | `ihlara` | 7 | Gerçek vadi 14 km’dir; burada 170 metrelik bir bölümde toplandı ve duvarlar 55 metre yapıldı. Kiliselerin yeri ve ölçüsü temsilîdir. Freskli kilisenin içi JaminWolfe’un taramasıdır; öteki duvarlardaki fresk dokusu bu taramadan ve andrea.notarstefano’nun Göreme taramasından kesildi (CC BY 4.0), o kiliselerin kendi resimleri değildir. |
| Gümüşler Manastırı (Niğde · Gümüşler · 8–12. yüzyıl) | `gumusler` | 8 | Avlunun ölçüsü ve odaların hangi yönde olduğu Anadolu Ajansı haberinden alındı. Oda ölçüleri ve eşyalar temsilîdir. Duvarlardaki fresk dokusu JaminWolfe ve andrea.notarstefano’nun Ihlara ve Göreme taramalarından kesildi (CC BY 4.0); Gümüşler’in kendi resimleri değildir. |
| Çatalhöyük (Konya · Çumra · MÖ 7400–6200) | `catalhoyuk` | 7 | Bu, kazılmış hâlin değil yaşayan köyün canlandırmasıdır. Ev düzeni kazı projesinin anlatımına göre kuruldu; evlerin dizilişi, eşyalar ve duvar resimleri temsilîdir. |
| Kültepe – Kaniş (Kayseri · Kocasinan) | `kultepe` | 7 | Sokak, ev ve saray planları temsilîdir. Saray küçültüldü, höyük ile aşağı kentin arası kısaltıldı. |
| Çeşnigir Köprüsü (Kırıkkale · Köprüköy) | `cesnigir` | 6 | Uzunluk, genişlik, göz sayısı ve ana açıklık kaynaktan alındı. Öteki gözlerin ölçüsü, kıyı ve çevre temsilîdir. |
| Manazan Mağaraları (Karaman · Taşkale) | `manazan` | 7 | Beş kat ve kat adları kaynaktan alındı. Oda planı, ölçüler ve merdivenler temsilîdir. Üst iki kata çıkılmaz. |
| Yer Altı Tuz Şehri (Çankırı · Balıbağı) | `cankiri-tuz-magarasi` | 7 | Derinlik, alan, sıcaklık, eşek ve kafe kaynaklardan alındı. Galeri planı, ölçüler ve heykeller temsilîdir. |

## Kullanılabilir taramalar

Hepsi Sketchfab'da CC BY olarak işaretli ve indirmeye açık. Küçük görsellerine bakıldı; dosyalar henüz açılmadı.

| Yer | Model | Yapan | Üçgen | Kullanım |
|---|---|---|---|---|
| Sümela | https://sketchfab.com/3d-models/sumela-manastiri-7cb7d110bf224807b05a81607deeea1c | GeopilotXYZ | 1,34 M | manastır ve kaya yüzü |
| Sümela | https://sketchfab.com/3d-models/sumela-monastery-trebizond-turkey-ed2ddfbc785c40cf9dc882961a7511a0 | Azad Balabanian | 100 b | aynı yer, hafif |
| Divriği | https://sketchfab.com/3d-models/mosque-gates-of-paradise-5c36439161d6428e9e0089636f228a32 | rmark | 5,2 M | taç kapı |
| Göreme | https://sketchfab.com/3d-models/goreme-ack-hava-muzesi-kapadokya-nevsehir-c9a3f745da944741babf3ff157a8384d | GeopilotXYZ | 1 M | açık hava müzesi |
| Göreme | https://sketchfab.com/3d-models/goreme-muzesi-kapadokya-muzenin-bir-bolumu-dba61489cb3c4800a40960cd966fff56 | GeopilotXYZ | 5,2 M | müzenin bir bölümü |
| Göreme | https://sketchfab.com/3d-models/goreme-valley-church-meryem-ana-1266277c02b2440fbc7f45e848030e9c | andrea.notarstefano | 99 b | freskli kilise içi |
| Göreme | https://sketchfab.com/3d-models/goreme-valley-church-11-saint-eustache-59534c416655438a8d61fc606081afd8 | andrea.notarstefano | 7 b | freskli kilise içi |
| Ihlara | https://sketchfab.com/3d-models/ihlara-valley-rock-cut-church-6th-century-ce-8db8e4d054eb4dd199294da9469bf183 | JaminWolfe | 436 b | freskli kaya kilisesi (hangisi olduğu yazmıyor) |
| Gümüşler | https://sketchfab.com/3d-models/gumusler-monastery-d6f8fae36f99455380593507dcce85ab | sundai | 52 b | incelendi: blok tarzı, kullanılmayacak |
| Çatalhöyük | https://sketchfab.com/3d-models/catalhoyuk-building-52-71747d55bf4f45aca3593ef48f8de3bc | Alicia Walsh | 2,5 M | 52 numaralı ev, canlandırma |
| Odunpazarı | https://sketchfab.com/3d-models/ottoman-houses-from-curukcuhoca-odunpazari-022198d7744a47ddaa60dd3ba1cda9a6 | headfinger | – | yalnız ölçü alındı; tarama yakından yırtık göründüğü için oyundan çıkarıldı |
| Safranbolu | https://sketchfab.com/3d-models/safranbolu-kent-tarih-muzesi-eski-hukumet-konag-8c6bb3e481e14adca0ecacf64149d855 | okansafak | 655 b | Eski Hükümet Konağı |
| Safranbolu | https://sketchfab.com/3d-models/public-water-tap-in-safranbolu-turkiye-8c42d2709fba4c97b0b50d64a105652c | fadilah a | 632 b | çeşme |
| Yason | https://sketchfab.com/3d-models/yason-kilisesi-424ac61155f745e5aebb920f08885ec2 | ihafotogrametri | 68 b | kilisenin tamamı |
| Bandırma | https://sketchfab.com/3d-models/bandrma-vapuru-056250c643634288b72cc0160781ae94 | Batuhan13 | 18 b | gemi modeli (tarama değil) |
| Anıtkabir | https://sketchfab.com/3d-models/anitkabir-aslan-heykeli-ec2b23bf6f7c4c148a374e669fdf4a6a | Ali Can Meydan | 10 b | aslan heykeli |

Yalnız biçim için: Cacabey (dokusuz) https://sketchfab.com/3d-models/cacabey-cami-54366ed487a74523b2b7e4e72aa5ac57

Diğer yerlerde adı arayarak uygun model bulunamadı; bunlar Blender'da yapılacak. Elenenler: "Amasra" (logo), "Mevlana" (kolye), "Sinop" (Brezilya'daki kent), NC/ND lisanslı taramalar. Çatalhöyük'ün UC San Diego arşivindeki modellerinden bakılan biri CC BY-NC: https://library.ucsd.edu/dc/object/bb94919549

## Bulunan ölçü ve plan bilgileri

Arama özetlerinden alındı; kaynağın kendisi açılıp doğrulanmadı. Modellemeden önce her yerin kaynağı okunacak.

- **Mevlana:** semahane 17,50 × 17,50 m, dört fil ayağı üstünde kubbe. Külliye planı: https://islamansiklopedisi.org.tr/mevlana-kulliyesi
- **Çeşnigir:** yaklaşık 110 m uzun, 6 m geniş, 12 göz (3'ü üstte tahliye gözü), orta açıklık 18,60 m. https://kureansiklopedi.com/tr/detay/cesnigir-koprusu-7f5c9
- **Hattuşa:** Aslanlı Kapı geçişi 3,05 m (içte 3,23 m); Kral Kapısı kabartması 2,25 m. https://madainproject.com/gates_of_ancient_hattusa
- **Amasya:** Büyük Kral Mezarı 15 m yüksek, 8 m geniş, 6 m derin. https://www.hurriyet.com.tr/seyahat/kral-kaya-mezarlarina-ziyaretci-akini-40935404
- **Kültepe:** Warşama Sarayı 100 × 110 m (kazı başkanının basın açıklaması); tam planı yok. https://www.ntv.com.tr/galeri/yerel-haberler/77-yildir-kaziliyor-sarayin-altindan-saray-cikti-1702466
- **Çankırı Tuz Mağarası:** yaklaşık 150 m derinde, 18.000 m². https://kureansiklopedi.com/tr/detay/cankiri-tuz-magarasi-bf8cc
- **Manazan:** beş kat; kum kale, at meydanı, ölüler meydanı. https://kureansiklopedi.com/tr/detay/manazan-magaralari-2eed8
- **Gümüşler:** kayaya oyulmuş açık avlu; kuzeyde dört destekli kapalı Yunan haçı planlı kilise. https://kureansiklopedi.com/tr/detay/gumusler-manastiri-0e5b4
- **Ihlara:** kanyon en çok 150 m derin; Ağaçaltı ve Yılanlı kiliseleri. https://en.wikipedia.org/wiki/Ihlara_valley
- **Göreme:** Elmalı, Karanlık ve Çarıklı kiliseleri kapalı Yunan haçı planlı. https://kureansiklopedi.com/tr/detay/goreme-acik-hava-muzesi-d7e97
- **Sümela:** kaya kilisesi, şapeller, mutfak, kütüphane, ayazma, 72 odalı yapı, çok gözlü su kemeri. https://kulturenvanteri.com/en/yer/sumela-manastiri/
- **Zilkale:** dış surlar, orta surlar, iç kale. Planlı makale: https://www.ktu.edu.tr/dosyalar/karendergi_e06ab.pdf
- **Trabzon Ayasofya:** dört sütunlu kapalı haç, yüksek kasnaklı kubbe, üç yönde sundurma. https://islamansiklopedisi.org.tr/ayasofya-camii--trabzon
- **Karatay:** kubbeli orta avlu, düğümlü kûfî kuşak; ölçü bulunamadı. Makale: https://gcris.pau.edu.tr/bitstream/11499/28673/1/MIMARI_BAGLAMDA_KONYA_KARATAY_MEDRESESI.pdf
- **Divriği:** dört taç kapı; ölçü bulunamadı. Fotoğraf: https://archives.saltresearch.org/handle/123456789/91556
- **Sinop Cezaevi:** 13.000 m² alan; restorasyondan sonra müze. https://www.ntv.com.tr/yasam/sinop-tarihi-cezaevi-ve-muzesine-ziyaretci-akini-1700530

Kalan yerler için yeni web araması yapılmadı; eldeki kaynakları kendi `docs/` notlarında. OpenStreetMap bina planları alınamadı (sunucu yanıt vermedi).
