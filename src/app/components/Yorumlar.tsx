import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { FIREBASE_PROJE, begen, begendiklerim, begeniYaz, enBegenilen, yorumlariAl, type Yorum } from '../lib/gorus';

/** Tek yorum kartı; alt satıra beğeni ya da yönetici düğmeleri gelir */
export function YorumKarti({ y, children }: { y: Yorum; children?: React.ReactNode }) {
  return (
    <li className="card flex flex-col p-5">
      <p className="break-words text-sm font-semibold">{y.ad || 'Ziyaretçi'}</p>
      <p className="mt-2 whitespace-pre-line break-words">{y.metin}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2"><span className="text-xs font-medium text-ink-muted">{y.yer}</span><span className="flex flex-wrap gap-2">{children}</span></div>
    </li>
  );
}

/** Onaylanan ziyaretçi yorumları (children: üstteki form): geniş ekranda sağda küçük en çok beğenilenler, altta hepsi yan yana (en yeni önce) */
export function Yorumlar({ children }: { children: React.ReactNode }) {
  const [liste, setListe] = useState<Yorum[] | null>(null), [ust, setUst] = useState<string[]>([]), [hata, setHata] = useState(false), [benim, setBenim] = useState(begendiklerim), [giden, setGiden] = useState(''), [uyari, setUyari] = useState('');
  useEffect(() => { let var_ = true; if (FIREBASE_PROJE) yorumlariAl().then((l) => { if (var_) { setListe(l); setUst(enBegenilen(l).map((y) => y.id)); } }).catch(() => var_ && setHata(true)); else setListe([]); return () => { var_ = false; }; }, []);
  const tikla = async (y: Yorum) => {
    if (giden) return; const geri = benim.includes(y.id), yon = geri ? -1 : 1; setGiden(y.id); setUyari('');
    if (await begen(y.id, yon)) { const b = geri ? benim.filter((i) => i !== y.id) : [...benim, y.id]; setBenim(b); begeniYaz(b); setListe((l) => l && l.map((q) => q.id === y.id ? { ...q, begeni: Math.max(0, q.begeni + yon) } : q)); }
    else setUyari('Beğenin kaydedilemedi. Biraz sonra yeniden dene.');
    setGiden('');
  };
  const kalp = (y: Yorum) => { const b = benim.includes(y.id); return (
      <button type="button" onClick={() => tikla(y)} aria-pressed={b} aria-disabled={giden === y.id} aria-label={`Beğen, ${y.begeni} beğeni`} className={`flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-medium transition ${b ? 'border-brand bg-brand-50 text-brand' : 'border-line text-ink-muted hover:text-ink'}`}><Heart size={16} fill={b ? 'currentColor' : 'none'} aria-hidden /> {y.begeni}</button>); };
  const kart = (y: Yorum) => <YorumKarti key={y.id} y={y}>{kalp(y)}</YorumKarti>;
  // küçük kart: uzun yorumun tamamı aşağıdaki listede
  const kucuk = (y: Yorum) => (
    <li key={y.id} className="flex items-center gap-3 px-3 py-2 text-sm">
      <div className="min-w-0 flex-1"><p className="truncate font-semibold">{y.ad || 'Ziyaretçi'}</p><p className="line-clamp-3 break-words text-ink-muted">{y.metin}</p></div>{kalp(y)}
    </li>);
  // sıra sayfa açılınca belirlenir; beğenince kartlar parmağın altından kaymaz
  const enler = (liste ?? []).filter((y) => ust.includes(y.id)).sort((a, b) => ust.indexOf(a.id) - ust.indexOf(b.id));
  return (
    <>
    <div className="relative mx-auto max-w-2xl">
      {children}
      <p role="alert" className="mb-10 text-sm font-medium text-red-700">{uyari}</p>
      {!!enler.length && <section aria-labelledby="begenilen-baslik" className="mb-10 min-[1440px]:absolute min-[1440px]:left-full min-[1440px]:top-[92px] min-[1440px]:mb-0 min-[1440px]:ml-6 min-[1440px]:w-[220px] min-[1680px]:ml-12 min-[1680px]:w-[280px]"><h2 id="begenilen-baslik" className="text-base font-semibold">En çok beğenilenler</h2><ul className="card mt-2 divide-y divide-line">{enler.map(kucuk)}</ul></section>}
    </div>
      <section aria-labelledby="yorumlar-baslik">
        <h2 id="yorumlar-baslik" className="text-xl font-semibold">Ziyaretçi yorumları</h2>
        {hata ? <p role="alert" className="mt-3 text-ink-muted">Yorumlar yüklenemedi. İnternetini kontrol edip sayfayı yenile.</p>
          : !liste ? <p role="status" className="mt-3 text-ink-muted">Yorumlar yükleniyor…</p>
          : !liste.length ? <p className="mt-3 text-ink-muted">Henüz yorum yok. İlk yorumu sen yaz.</p>
          : <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{liste.map(kart)}</ul>}
      </section>
    </>
  );
}
