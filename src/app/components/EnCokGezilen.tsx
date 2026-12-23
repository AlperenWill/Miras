import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { playableUrl } from '../../data/playables';
import { displayProvince } from '../../data/regions';
import { ziyaretleriAl, type Ziyaret } from '../lib/ziyaret';

const ILK = 10, HEPSI = 300;
/** Ana sayfa: en çok gezilen yerler, ziyaret sayısı ve son ziyaret günü. Sayı yoksa ya da okunamazsa hiç görünmez */
export function EnCokGezilen() {
  const [liste, setListe] = useState<Ziyaret[]>([]), [hepsi, setHepsi] = useState(false), [hata, setHata] = useState(false);
  useEffect(() => { let var_ = true; ziyaretleriAl(ILK + 5).then((l) => var_ && setListe(l)).catch(() => { /* bölüm gizli kalır */ }); return () => { var_ = false; }; }, []);
  const ac = () => { setHata(false); ziyaretleriAl(HEPSI).then((l) => { setListe(l); setHepsi(true); }).catch(() => setHata(true)); };
  if (!liste.length) return null;
  const sinif = 'flex min-h-14 items-center gap-3 px-4 py-2 transition-colors hover:bg-canvas';
  return (
    <section className="card mt-8 p-5 sm:p-7" aria-labelledby="gezilen-baslik">
      <h2 id="gezilen-baslik" className="text-lg font-semibold">En çok gezilen yerler</h2>
      <ol className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line">
        {(hepsi ? liste : liste.slice(0, ILK)).map(({ p, sayi, son }, i) => {
          const ic = <>
            <span className="w-7 shrink-0 text-sm tabular-nums text-ink-muted">{i + 1}.</span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">{p.name}</span><span className="block text-sm text-ink-muted">{displayProvince(p.province)}</span></span>
            <span className="shrink-0 text-right"><span className="block font-semibold tabular-nums">{sayi.toLocaleString('tr-TR')} ziyaret</span><span className="block text-xs text-ink-muted">Son: {son.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</span></span>
          </>;
          return <li key={p.id}>{p.kind === 'route' ? <Link to={`/${p.path}`} className={sinif}>{ic}</Link> : <a href={playableUrl(p, import.meta.env.BASE_URL)} className={sinif}>{ic}</a>}</li>;
        })}
      </ol>
      {!hepsi && liste.length >= ILK && <button type="button" onClick={ac} className="btn-ghost mt-3 h-11 px-4 text-sm">Tümünü göster</button>}
      {hata && <p role="alert" className="mt-2 text-sm font-medium text-red-700">Liste yüklenemedi. Yeniden dene.</p>}
      <p className="mt-3 text-xs text-ink-muted">Sayılar, sayacın eklendiği günden itibarendir.</p>
    </section>
  );
}
