import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { playableUrl } from '../../data/playables';
import { displayProvince } from '../../data/regions';
import { ziyaretleriAl, type Ziyaret } from '../lib/gezgin';

const ILK = 10, HEPSI = 300;
export const gun = (t: Date) => t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
/** Kayıtlı gezginlerin en çok gezdiği yerler; "Tümünü göster" her yerin sayısını açar */
export function EnCokGezilen() {
  const [liste, setListe] = useState<Ziyaret[] | null>(null), [kac, setKac] = useState(ILK), [hata, setHata] = useState(false);
  useEffect(() => { let var_ = true; ziyaretleriAl(kac).then((l) => { if (var_) { setListe(l); setHata(false); } }).catch(() => var_ && setHata(true)); return () => { var_ = false; }; }, [kac]);
  const sinif = 'flex min-h-14 items-center gap-3 px-4 py-2 transition-colors hover:bg-canvas';
  return (
    <section className="mt-10" aria-labelledby="gezilen-baslik">
      <h2 id="gezilen-baslik" className="text-xl font-semibold">En çok gezilen yerler</h2>
      {liste?.length ? <ol className="card mt-4 divide-y divide-line overflow-hidden">
        {liste.map(({ p, sayi, son, gezgin }, i) => {
          const ic = <>
            <span className="w-7 shrink-0 text-sm tabular-nums text-ink-muted">{i + 1}.</span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">{p.name}</span><span className="block text-sm text-ink-muted">{displayProvince(p.province)}</span><span className="block break-words text-xs text-ink-muted">Son: {gezgin}, {gun(son)}</span></span>
            <span className="shrink-0 font-semibold tabular-nums">{sayi.toLocaleString('tr-TR')} kez</span>
          </>;
          return <li key={p.id}>{p.kind === 'route' ? <Link to={`/${p.path}`} className={sinif}>{ic}</Link> : <a href={playableUrl(p, import.meta.env.BASE_URL)} className={sinif}>{ic}</a>}</li>;
        })}
      </ol> : !hata && <p role={liste ? undefined : 'status'} className="mt-3 text-ink-muted">{liste ? 'Henüz gezilen yer yok.' : 'Yükleniyor…'}</p>}
      {hata && <p role="alert" className="mt-3 text-ink-muted">Liste yüklenemedi. Biraz sonra sayfayı yenile.</p>}
      {kac === ILK && liste?.length === ILK && <button type="button" onClick={() => setKac(HEPSI)} className="btn-ghost mt-3 h-11 px-4 text-sm">Tümünü göster</button>}
    </section>
  );
}
