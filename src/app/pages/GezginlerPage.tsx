import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Map } from 'lucide-react';
import { EnCokGezilen, gun } from '../components/EnCokGezilen';
import { AD_EN_COK, adDenetle, cikis, gezginleriAl, girisAd, kuyrukGonder, sade, useGezgin, type Gezgin } from '../lib/gezgin';

const HATA = { dolu: 'Bu adı başka biri almış. Başka bir ad dene.', kapali: 'Kayıt şu an kapalı.', hata: 'Giriş yapılamadı. İnternetini kontrol edip yeniden dene.' };

/** /gezginler — kullanıcı adıyla giriş, en çok gezenler ve en çok gezilen yerler */
export default function GezginlerPage() {
  const benim = useGezgin(), [liste, setListe] = useState<Gezgin[] | null>(null), [hata, setHata] = useState(false);
  useEffect(() => { let var_ = true; kuyrukGonder().then(() => gezginleriAl()).then((l) => { if (var_) { setListe(l.filter((g) => g.sayi > 0)); setHata(false); } }).catch(() => var_ && setHata(true)); return () => { var_ = false; }; }, [benim]);
  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold">Gezginlerimiz</h1>
        <p className="mt-2 text-ink-muted">En çok yer gezenler ve en çok gezilen yerler. Kayıt olmadan da bütün yerleri gezebilirsin.</p>
      </header>
      {benim ? (
        <section className="card flex flex-wrap items-center justify-between gap-3 p-5" aria-label="Hesabın">
          <p className="min-w-0 break-words">Merhaba, <strong>{benim}</strong>. Gezdiğin yerler listeye yazılıyor.</p>
          <span className="flex flex-wrap gap-2"><Link to="/harita" className="btn-primary h-11 px-4 text-sm"><Map size={16} aria-hidden /> Haritayı aç</Link><button type="button" onClick={cikis} className="btn-ghost h-11 px-4 text-sm">Çıkış yap</button></span>
        </section>) : <Giris />}
      <section className="mt-10" aria-labelledby="gezgin-baslik">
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

function Giris() {
  const [ad, setAd] = useState(''), [hata, setHata] = useState(''), [bekle, setBekle] = useState(false);
  const gir = async (e: React.FormEvent) => {
    e.preventDefault(); const t = ad.trim(), d = adDenetle(t); if (d) { setHata(d); return; }
    setBekle(true); setHata(''); const s = await girisAd(t); setBekle(false); if (s !== 'tamam') setHata(HATA[s]);
  };
  return (
    <form onSubmit={gir} noValidate className="card p-5 sm:p-6">
      <label className="block text-sm font-medium">Kullanıcı adın
        <input value={ad} onChange={(e) => { setAd(e.target.value); setHata(''); }} maxLength={AD_EN_COK} autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={!!hata} aria-describedby="gezgin-hata gezgin-not" className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-4 text-base font-normal" />
      </label>
      <p id="gezgin-hata" role="alert" className="mt-2 min-h-[1.25rem] text-sm font-medium text-red-700">{hata}</p>
      <button type="submit" disabled={bekle} className="btn-primary mt-1 h-11 px-5 disabled:opacity-60">{bekle ? 'Giriliyor…' : 'Giriş yap'}</button>
      <p id="gezgin-not" className="mt-3 text-xs text-ink-muted">Şifre yok; aldığın adı başkası alamaz. Adın, gezdiğin yerler ve tarihleri herkese görünür, gerçek adını ve soyadını yazma. Ad bu tarayıcıya bağlıdır: başka cihazda ya da tarayıcı verisi silinince kullanılamaz.</p>
    </form>
  );
}
