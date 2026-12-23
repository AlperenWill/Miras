# Ziyaretçi yorumları

`/gorus` sayfasında yorum formu ve yorumların listesi vardır (`GorusPage.tsx`, `Gorus.tsx`, `Yorumlar.tsx`). Oyun bitince ve oyundan haritaya dönünce üstte "Deneyimlerinizi bizimle paylaşır mısınız?" daveti çıkar (`GorusDaveti.tsx`; zip oyunlarında `miras-ui.js`). Davetten gelince oyunun adı formda seçili olur.

Yorumlar Firebase Firestore'da durur. Vercel erişimi gerekmez.

## Bir kez yapılacak kurulum

1. [Firebase konsolunda](https://console.firebase.google.com/) Google hesabınla yeni proje oluştur. Analytics gerekmez.
2. **Firestore Database** bölümünde veritabanı oluştur. Bölge olarak Avrupa (`eur3`), kip olarak **üretim (production)** seç.
3. **Rules (Kurallar)** sekmesine `firestore.rules` dosyasının içeriğini yapıştır ve yayımla.
4. Proje ayarlarındaki **Project ID** değerini `src/app/lib/gorus.ts` içindeki `FIREBASE_PROJE` alanına yaz. Bu değer gizli değildir.

5. Yönetici girişini kur (aşağıda).

Proje kimliği boşken form "Yorumlar şu an kapalı" der ve yazılanı kaydetmez.

## Yönetici girişini kurmak

Şifre koda ve depoya yazılmaz; Firebase Authentication tutar ve denetler. Aşağıdaki sırayı koru.

1. Konsolda **Authentication → Sign-in method**: **Email/Password** yöntemini aç.
2. **Authentication → Users → Add user**: e-posta `yonetici@miras-yorum.firebaseapp.com`, şifre olarak uzun ve başka yerde kullanmadığın bir şifre yaz. Bu adres yalnız hesabın adıdır, posta almaz.
3. **Authentication → Settings → User actions**: **Enable create (sign-up)** seçeneğini kapat.
4. **Project settings → General → Web API Key** değerini `src/app/lib/gorus.ts` içindeki `FIREBASE_ANAHTAR` alanına yaz. Bu anahtar projeyi tanıtır, yetki vermez ([kaynak](https://firebase.google.com/docs/projects/api-keys)).
5. **Firestore → Rules** sekmesine yeni `firestore.rules` içeriğini yapıştır ve yayımla. Bunu sitenin yeni sürümü yayına çıkınca yap: eski form yeni kurallarla, yeni form eski kurallarla yorum gönderemez.

Şifre unutulursa konsolda kullanıcıyı silip aynı adresle yeniden oluştur.

## Onaylamak, gizlemek ve silmek

`/gorus` sayfasının altındaki **Yönetici girişi** bağlantısı `/yonetici` sayfasını açar. Yeni yorum `onay: false` ile gelir ve onaylanana kadar yalnız yönetici görür. Yayındaki yorum gizlenebilir ya da silinebilir. Yetkiyi sayfa değil `firestore.rules` denetler. Oturum bellekte durur; sayfa yenilenince ya da yaklaşık bir saat sonra yeniden giriş gerekir.

## Beğeni

Her tarayıcı bir yorumu bir kez beğenebilir ve beğenisini geri alabilir. "En çok beğenilenler" bölümü en çok beğeni alan 3 yorumu gösterir. Ziyaretçi hesabı olmadığı için bu sınır tarayıcı defterindedir (`localStorage`): defteri silen biri yeniden beğenebilir. Kural yalnız sayının birer birer değişmesini zorunlu kılar.

## Ziyaret sayacı

Bir yer açılınca Firestore'da `ziyaretler/<yer adı>` belgesindeki `sayi` 1 artar ve `son` o anın saatini alır (`src/app/lib/ziyaret.ts`; zip oyunlarında `miras-ui.js`). Kim olduğu, IP adresi ya da konum kaydedilmez. Aynı sekmede bir yer bir kez sayılır; VR sürümü asıl yerin sayısına eklenir; `localhost` ve otomatik testler sayılmaz. Ana sayfadaki "En çok gezilen yerler" bölümü (`EnCokGezilen.tsx`) bu sayıları gösterir; sayı yoksa ya da okunamazsa bölüm gizli kalır.

Sayaç, yeni `firestore.rules` içeriği konsolda yayımlanınca çalışmaya başlar. Ziyaretçi hesabı olmadığı için bilerek sayı şişirilebilir; kural yalnız tek yazışta 1'den fazla artışı ve sayı düşürmeyi engeller.

## Sınırlar

- Ücretsiz kota günde 50.000 okuma ve 20.000 yazmadır ([kaynak](https://firebase.google.com/docs/firestore/quotas)). Sayfa her açılışta en çok son 100 yorumu okur; en çok beğenilenler de bu 100 yorum içinden seçilir.
- İstenmeyen ileti koruması basittir: gizli tuzak alan, alan sınırları ve yönetici onayı. Kişi başına gönderim sınırı yoktur.
