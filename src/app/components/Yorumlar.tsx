import { useEffect, useState } from 'react';
import { FIREBASE_PROJE, yorumlariAl, type Yorum } from '../lib/gorus';

/** Onaylanmış ziyaretçi yorumları, en yeni önce */
export function Yorumlar() {
  const [liste, setListe] = useState<Yorum[] | null>(null), [hata, setHata] = useState(false);
  useEffect(() => { let var_ = true; if (FIREBASE_PROJE) yorumlariAl().then((l) => var_ && setListe(l)).catch(() => var_ && setHata(true)); else setListe([]); return () => { var_ = false; }; }, []);
  return (
    <section aria-labelledby="yorumlar-baslik" className="mt-10">
      <h2 id="yorumlar-baslik" className="text-xl font-semibold">Ziyaretçi yorumları</h2>
      {hata ? <p role="alert" className="mt-3 text-ink-muted">Yorumlar yüklenemedi. İnternetini kontrol edip sayfayı yenile.</p>
        : !liste ? <p role="status" className="mt-3 text-ink-muted">Yorumlar yükleniyor…</p>
        : !liste.length ? <p className="mt-3 text-ink-muted">Henüz yorum yok. İlk yorumu sen yaz.</p>
        : <ul className="mt-4 grid gap-3">{liste.map((y) => (
          <li key={y.id} className="card p-5">
            <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-ink-muted"><span className="font-semibold text-ink">{y.ad || 'Ziyaretçi'}</span><time dateTime={y.zaman.toISOString()}>{y.zaman.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</time></p>
            <p className="mt-2 whitespace-pre-line break-words">{y.metin}</p>
            <p className="mt-3 text-xs font-medium text-ink-muted">{y.tur}{y.yer && ` · ${y.yer}`}</p>
          </li>))}</ul>}
    </section>
  );
}
