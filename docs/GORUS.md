# Görüş kutusu

Form ayrı bir sayfadır: `/gorus` (`src/app/pages/GorusPage.tsx`). Oyun bitince ve oyundan haritaya dönünce üstte "Deneyimlerinizi bizimle paylaşır mısınız?" daveti çıkar (`GorusDaveti.tsx`; zip oyunlarında `miras-ui.js`). Davetten gelince oyunun adı formda seçili olur. Gönderilen görüş `api/gorus.js` ucuna gider ve özel (private) bir Vercel Blob deposuna yazılır.

## Bir kez yapılacak kurulum

1. Vercel'de projeyi aç, **Storage** bölümüne gir, **Blob** deposu oluştur.
2. Erişim türünü **Private** seç. Sonradan değiştirilemez.
3. Depoyu bu projeye bağla ve projeyi yeniden yayımla (Redeploy).

Depo bağlanana kadar form "Görüş kutusu şu an kapalı" der; ziyaretçinin yazdığı silinmez, ama kaydedilmez de.

## Görüşleri okumak

Vercel'de **Storage → depo → Browser → `gorus/`**. Her görüş ayrı bir JSON dosyasıdır: zaman, konu, metin, yer, ad.

IP adresi ve tarayıcı bilgisi kaydedilmez. İstenmeyen ileti koruması basittir: gizli tuzak alan, aynı kaynak denetimi ve sunucu örneği başına 10 dakikada 5 görüş sınırı.

Kaynak: [Vercel Blob belgesi](https://vercel.com/docs/vercel-blob)
