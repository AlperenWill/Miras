# Ziyaretçi yorumları

`/gorus` sayfasında yorum formu ve yorumların listesi vardır (`GorusPage.tsx`, `Gorus.tsx`, `Yorumlar.tsx`). Oyun bitince ve oyundan haritaya dönünce üstte "Deneyimlerinizi bizimle paylaşır mısınız?" daveti çıkar (`GorusDaveti.tsx`; zip oyunlarında `miras-ui.js`). Davetten gelince oyunun adı formda seçili olur.

Yer, listeden değil haritadan seçilir: **Haritadan seç** düğmesi ana haritanın aynısını tam ekran açar (`YerSec.tsx`, `/3d/?sec=1`). Orada "Oyna" yerine "Seç" yazar; seçilen yer forma döner, yazılan metin kaybolmaz (`src/state/secim.ts`).

Formda ad sorulmaz: giriş yapan kişinin gezgin adı otomatik yazılır, giriş yoksa yorum "Ziyaretçi" olarak görünür. Ad en çok 35 karakterdir.

Yorumlar Firebase Firestore'da durur. Vercel erişimi gerekmez.

## Bir kez yapılacak kurulum

1. [Firebase konsolunda](https://console.firebase.google.com/) Google hesabınla yeni proje oluştur. Analytics gerekmez.
2. **Firestore Database** bölümünde veritabanı oluştur. Bölge olarak Avrupa (`eur3`), kip olarak **üretim (production)** seç.
3. **Rules (Kurallar)** sekmesine `firestore.rules` dosyasının içeriğini yapıştır ve yayımla.
4. Proje ayarlarındaki **Project ID** değerini `src/app/lib/gorus.ts` içindeki `FIREBASE_PROJE` alanına yaz. Bu değer gizli değildir.

5. Yönetici girişini kur (aşağıda).

Proje kimliği boşken form "Yorumlar şu an kapalı" der ve yazılanı kaydetmez.

## Yönetici girişini kurmak

Şifre yoktur. Kurucu, gezgin adı `AlperenWL` olan kayıttır (`KURUCU`, `src/app/lib/yonetici.ts` ve `firestore.rules`). Kişi adının bu tarayıcıdaki anahtarını kanıtlar; Firebase'in isimsiz hesabı o tarayıcıya iki saatlik bir yönetici oturumu bağlar. Yetkiyi her istekte `firestore.rules` denetler.

1. **Authentication → Sign-in method**: **Anonymous** yöntemini aç.
2. **Authentication → Settings → User actions**: **Enable create (sign-up)** açık olsun. Kapalıyken isimsiz hesabın açılmaması beklenir; bu resmî belgede doğrulanmadı.
3. **Project settings → General → Web API Key** değeri `src/app/lib/gorus.ts` içindeki `FIREBASE_ANAHTAR` alanında olmalı. Bu anahtar projeyi tanıtır, yetki vermez ([kaynak](https://firebase.google.com/docs/projects/api-keys)).
4. Sitenin yeni sürümü yayına çıkınca **Firestore → Rules** sekmesine `firestore.rules` içeriğini yapıştır ve yayımla.
5. Eski şifreli girişten kalan `yonetici@…` kullanıcısı ve **Email/Password** yöntemi artık kullanılmaz; silinebilir.

### Yönetici yapmak

Kurucu, `/yonetici` sayfasındaki **Gezginler** bölümünden bir gezgine **Yönetici yap** der. O kişi kayıt olduğu tarayıcıda siteye girince menüde **Yönetici paneli** satırını görür ve şifresiz girer. Yönetici yorumları onaylar, gizler, siler ve gezgin siler; başkasına yetki veremez, kurucuyu ve öbür yöneticileri silemez. **Yöneticiliği al** denince açık oturumu da o anda geçersiz olur.

### Güvenlik ve sınırları

- Yönetici olmayan kişi `/yonetici` adresinde "sayfa bulunamadı" görür; menüde ve sayfalarda panelin adı geçmez. Sayfanın kodu yine de herkese açık JavaScript dosyalarındadır, bu yüzden asıl kilit kurallardır.
- Yöneticilik tarayıcıdaki anahtara bağlıdır. Yöneticinin tarayıcısını kullanan herkes panele girebilir; ortak bilgisayarda yönetici adıyla kayıt olma.
- Kurucunun tarayıcı verisi silinirse ad geri alınamaz. O zaman yeni bir adla kayıt olunur, `KURUCU` ile `firestore.rules` içindeki ad değiştirilip kurallar yeniden yayımlanır.
- `vercel.json` sitenin başka sitelerde çerçeve içinde açılmasını engeller ve `/yonetici` sayfasını arama motorlarına kapatır.

## Onaylamak, gizlemek ve silmek

Menüdeki **Yönetici paneli** satırı (yalnız yöneticide görünür) `/yonetici` sayfasını açar. Yeni yorum `onay: false` ile gelir ve onaylanana kadar yalnız yönetici görür. Yayındaki yorum gizlenebilir ya da silinebilir. Kutularla birden çok yorum seçilip birlikte silinebilir.

Silinen yorum hemen siteden kalkar ve 24 saat **Silinenler** bölümünde durur. **Geri yükle** onu eski durumuna (yayında ya da bekliyor) döndürür; beğenileri korunur. 24 saati dolan yorum artık geri yüklenemez ve yönetici sayfası bir sonraki açılışta onu veritabanından siler; zamanlanmış bir görev yoktur.

`firestore.rules` değişince Firebase konsolunda **Firestore → Rules** sekmesinden yeniden yayımlanmalıdır. Yoksa silme ve geri yükleme "Firebase bu işleme izin vermedi" der.

Yetkiyi sayfa değil `firestore.rules` denetler. Oturum kendiliğinden yenilenir.

## Beğeni

Her tarayıcı bir yorumu bir kez beğenebilir ve beğenisini geri alabilir. "En çok beğenilenler" bölümü en çok beğeni alan 3 yorumu gösterir. Ziyaretçi hesabı olmadığı için bu sınır tarayıcı defterindedir (`localStorage`): defteri silen biri yeniden beğenebilir. Kural yalnız sayının birer birer değişmesini zorunlu kılar.

## Sınırlar

- Ücretsiz kota günde 50.000 okuma ve 20.000 yazmadır ([kaynak](https://firebase.google.com/docs/firestore/quotas)). Sayfa her açılışta en çok son 100 yorumu okur; en çok beğenilenler de bu 100 yorum içinden seçilir.
- İstenmeyen ileti koruması basittir: gizli tuzak alan, alan sınırları ve yönetici onayı. Kişi başına gönderim sınırı yoktur.
