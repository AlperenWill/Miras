# Gezginler: kayıt ve ziyaret sayımı

`/giris` sayfasında kullanıcı adıyla kayıt ve giriş (`GirisPage.tsx`, `KayitFormu.tsx`), `/gezginler` sayfasında en çok gezenler ve en çok gezilen yerler vardır (`GezginlerPage.tsx`, `EnCokGezilen.tsx`, `src/app/lib/gezgin.ts`). Kayıt olmadan bütün yerler gezilebilir; o geziler sayılmaz.

## Kayıt

Harita açılınca, giriş yapmamış ziyaretçiye kayıt penceresi çıkar (`KayitDaveti.tsx`). Kapatılınca aynı sekmede bir daha çıkmaz. Oyundan dönüşte yerine görüş daveti görünür.

Ad 3–35 karakterdir, baş harfleri kendiliğinden büyür (eski kayıtlarda da böyle görünür). Şifre yoktur. Kayıtta tarayıcı rastgele bir anahtar üretir ve saklar (`localStorage`, `miras-gezgin`). Her yazışta bu anahtardan üretilen bir kanıt gider, `firestore.rules` onu denetler. Bu yüzden:

- Alınan adı başka biri kullanamaz. Büyük-küçük harf ve Türkçe harf farkı ayrı ad sayılmaz ("Işık" ve "isik" aynıdır).
- Ad yalnız kaydın yapıldığı tarayıcıda çalışır. Tarayıcı verisi silinirse ad geri alınamaz.
- Çıkış yapan kişi aynı tarayıcıda adını yazarak yeniden girer. Ortak bilgisayarda başkası da bunu yapabilir.

Ad ve gezilen yerler sayfada görünür. Gezi tarihleri sayfada gösterilmez, ama sıralama için kayıtta tutulur ve veritabanından okunabilir. Uygunsuz ad `/yonetici` sayfasından silinir ve yeniden alınamaz (yöneticiler: `docs/GORUS.md`).

## Sayım

- Oyuna girmek ziyaret saymaz: o yerin görevlerinin en az yarısı bitmelidir (`ORAN`, `yeterli`). Bu arka plan kuralıdır, ekranda gösterilmez. React oyunlarında `Objective` bunu `done/total` ya da `ilerleme` ile, zip oyunlarında `MirasUI.objective()` ya da `MirasUI.progress()` ile bildirir.
- Denetim tarayıcıdadır; sunucu yalnız adın sahibini doğrular. Tarayıcıyı kurcalayan biri görev yapmadan sayım yazabilir.
- Kural gelmeden önce yazılmış ziyaretler silinmez.
- Gezginin sıralaması gezdiği farklı yer sayısına göredir. Aynı yeri yeniden gezmek tarihi yeniler, yerin toplam sayısını artırır.
- Bir yer aynı sekmede bir kez sayılır. VR sürümü asıl yer sayılır.
- Zip oyunları adresi kuyruğa bırakır (`miras-ui.js`); sayım siteye dönünce yazılır. Kişi siteye hiç dönmezse sonraki gelişinde o günün tarihiyle yazılır.
- Her ziyaret 3 yazma harcar; ücretsiz kota günde 20.000 yazmadır ([kaynak](https://firebase.google.com/docs/firestore/quotas)).

Kayıt ve sayım, yeni `firestore.rules` içeriği Firebase konsolunda yayımlanınca çalışır.
