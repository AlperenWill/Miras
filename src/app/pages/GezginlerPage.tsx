import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { EnCokGezilen, gun } from '../components/EnCokGezilen';
import { gezginleriAl, kuyrukGonder, sade, useGezgin, type Gezgin } from '../lib/gezgin';

/** /gezginler — en çok gezenler ve en çok gezilen yerler */
export default function GezginlerPage() {
  const benim = useGezgin(), [liste, setListe] = useState<Gezgin[] | null>(null), [hata, setHata] = useState(false);
  useEffect(() => { let var_ = true; kuyrukGonder().then(() => gezginleriAl()).then((l) => { if (var_) { setListe(l.filter((g) => g.sayi > 0)); setHata(false); } }).catch(() => var_ && setHata(true)); return () => { var_ = false; }; }, [benim]);
  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold">Gezginlerimiz</h1>
        <p className="mt-2 text-ink-muted">En çok yer gezenler ve en çok gezilen yerler. Kayıt olmadan da bütün yerleri gezebilirsin.{!benim && <> Listeye girmek için <Link to="/giris" className="font-medium text-brand underline">giriş yap</Link>.</>}</p>
      </header>
      <section aria-labelledby="gezgin-baslik">
        <h2 id="gezgin-baslik" className="text-xl font-semibold">En çok gezenler</h2>
        {liste?.length ? <ol className="card mt-4 divide-y divide-line overflow-hidden">{liste.map((g, i) => (
          <li key={g.id} className={benim && g.id === sade(benim) ? 'bg-brand-50' : ''}>
            <details className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
                <span className="w-7 shrink-0 text-sm tabular-nums text-ink-muted">{i + 1}.</span>
                <span className="min-w-0 flex-1"><span className="block break-words font-semibold">{g.ad}</span><span className="block text-xs text-ink-muted">Son gezi: {gun(g.son)}</span></span>
                <span className="shrink-0 font-semibold tabular-nums">{g.sayi} yer</span>
                <ChevronDown size={18} className="shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <ul className="space-y-1 px-4 pb-4 pl-14 text-sm">{g.yerler.map(({ p, zaman }) => <li key={p.id} className="flex justify-between gap-3"><span className="min-w-0">{p.name}</span><time dateTime={zaman.toISOString()} className="shrink-0 text-ink-muted">{gun(zaman)}</time></li>)}</ul>
            </details>
          </li>))}</ol>
          : !hata && <p role={liste ? undefined : 'status'} className="mt-3 text-ink-muted">{liste ? 'Henüz gezgin yok. İlk sen ol.' : 'Yükleniyor…'}</p>}
        {hata && <p role="alert" className="mt-3 text-ink-muted">Liste yüklenemedi. Biraz sonra sayfayı yenile.</p>}
      </section>
      {(liste || hata) && <EnCokGezilen key={benim} />}
    </div>
  );
}
