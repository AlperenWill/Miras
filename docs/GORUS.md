# Ziyaretçi yorumları

`/gorus` sayfasında yorum formu ve onaylanmış yorumların listesi vardır (`GorusPage.tsx`, `Gorus.tsx`, `Yorumlar.tsx`). Oyun bitince ve oyundan haritaya dönünce üstte "Deneyimlerinizi bizimle paylaşır mısınız?" daveti çıkar (`GorusDaveti.tsx`; zip oyunlarında `miras-ui.js`). Davetten gelince oyunun adı formda seçili olur.

Yorumlar Firebase Firestore'da durur. Vercel erişimi gerekmez.

## Bir kez yapılacak kurulum

1. [Firebase konsolunda](https://console.firebase.google.com/) Google hesabınla yeni proje oluştur. Analytics gerekmez.
2. **Firestore Database** bölümünde veritabanı oluştur. Bölge olarak Avrupa (`eur3`), kip olarak **üretim (production)** seç.
3. **Rules (Kurallar)** sekmesine `firestore.rules` dosyasının içeriğini yapıştır ve yayımla.
4. Proje ayarlarındaki **Project ID** değerini `src/app/lib/gorus.ts` içindeki `FIREBASE_PROJE` alanına yaz. Bu değer gizli değildir.

Proje kimliği boşken form "Yorumlar şu an kapalı" der ve yazılanı kaydetmez.

## Yorum onaylamak ve silmek

Konsolda **Firestore Database → yorumlar**. Yeni yorum `onay: false` ile gelir ve sitede görünmez. Yayımlamak için `onay` değerini `true` yap. Kaldırmak için belgeyi sil.

## Sınırlar

- Ücretsiz kota günde 50.000 okuma ve 20.000 yazmadır ([kaynak](https://firebase.google.com/docs/firestore/quotas)). Sayfa her açılışta en çok 50 yorum okur.
- İstenmeyen ileti koruması basittir: gizli tuzak alan, alan sınırları ve elle onay. Kişi başına gönderim sınırı yoktur.
