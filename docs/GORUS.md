# Görüş kutusu

Form ayrı bir sayfadır: `/gorus` (`src/app/pages/GorusPage.tsx`). Oyun bitince ve oyundan haritaya dönünce üstte "Deneyimlerinizi bizimle paylaşır mısınız?" daveti çıkar (`GorusDaveti.tsx`; zip oyunlarında `miras-ui.js`). Davetten gelince oyunun adı formda seçili olur. Görüşlerin gideceği iki yol vardır.

## Yol 1: E-posta (Web3Forms, Vercel erişimi gerekmez)

`src/app/lib/gorus.ts` içindeki `WEB3FORMS_ANAHTARI` doluysa görüşler tarayıcıdan [Web3Forms](https://web3forms.com/) servisine, oradan anahtarın sahibinin e-postasına gider. Anahtar gizli değildir. Ücretsiz sınır ayda 250 görüştür. Servis görüşü ve gönderenin IP adresini saklayabilir ([açıklama](https://docs.web3forms.com/getting-started/faq)); form bunu ziyaretçiye söyler.

İptal etmek için `WEB3FORMS_ANAHTARI` değerini boşalt. Form kendiliğinden Yol 2'ye döner.

## Yol 2: Vercel Blob

Anahtar boşsa görüş `api/gorus.js` ucuna gider ve özel (private) bir Vercel Blob deposuna yazılır. Aşağıdaki bölümler yalnız bu yol içindir.

## Bir kez yapılacak kurulum

1. Vercel'de projeyi aç, **Storage** bölümüne gir, **Blob** deposu oluştur.
2. Erişim türünü **Private** seç. Sonradan değiştirilemez.
3. Depoyu bu projeye bağla ve projeyi yeniden yayımla (Redeploy).

Depo bağlanana kadar form "Görüş kutusu şu an kapalı" der; ziyaretçinin yazdığı silinmez, ama kaydedilmez de.

## Görüşleri okumak

Vercel'de **Storage → depo → Browser → `gorus/`**. Her görüş ayrı bir JSON dosyasıdır: zaman, konu, metin, yer, ad.

IP adresi ve tarayıcı bilgisi kaydedilmez. İstenmeyen ileti koruması basittir: gizli tuzak alan, aynı kaynak denetimi ve sunucu örneği başına 10 dakikada 5 görüş sınırı.

Kaynak: [Vercel Blob belgesi](https://vercel.com/docs/vercel-blob)
