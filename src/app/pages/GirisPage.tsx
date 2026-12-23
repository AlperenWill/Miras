import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Map } from 'lucide-react';
import { AD_EN_COK, adDenetle, cikis, girisAd, useGezgin } from '../lib/gezgin';

const HATA = { dolu: 'Bu adı başka biri almış. Başka bir ad dene.', kapali: 'Kayıt şu an kapalı.', hata: 'Giriş yapılamadı. İnternetini kontrol edip yeniden dene.' };

/** /giris — kullanıcı adıyla giriş; girişten sonra aynı yerde hesap ve çıkış */
export default function GirisPage() {
  const benim = useGezgin();
  return (
    <div className="mx-auto max-w-md animate-fade-up lg:pt-10">
      <h1 className="break-words text-3xl font-semibold">{benim ? `Merhaba, ${benim}` : 'Giriş yap'}</h1>
      {benim ? (
        <section className="card mt-6 p-5 sm:p-6" aria-label="Hesabın">
          <p>Gezdiğin yerler <Link to="/gezginler" className="font-medium text-brand underline">Gezginlerimiz</Link> listesine yazılıyor.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Link to="/harita" className="btn-primary h-11 px-4 text-sm"><Map size={16} aria-hidden /> Haritayı aç</Link><button type="button" onClick={cikis} className="btn-ghost h-11 px-4 text-sm">Çıkış yap</button></div>
        </section>) : <Giris />}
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
    <form onSubmit={gir} noValidate className="card mt-6 p-5 sm:p-6">
      <label className="block text-sm font-medium">Kullanıcı adın
        <input value={ad} onChange={(e) => { setAd(e.target.value); setHata(''); }} maxLength={AD_EN_COK} autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={!!hata} aria-describedby="gezgin-hata gezgin-not" className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-4 text-base font-normal" />
      </label>
      <p id="gezgin-hata" role="alert" className="mt-2 min-h-[1.25rem] text-sm font-medium text-red-700">{hata}</p>
      <button type="submit" disabled={bekle} className="btn-primary mt-1 h-11 w-full px-5 disabled:opacity-60">{bekle ? 'Giriliyor…' : 'Giriş yap'}</button>
      <p id="gezgin-not" className="mt-3 text-xs text-ink-muted">Şifre yok; aldığın adı başkası alamaz. Adın ve gezdiğin yerler herkese görünür, gerçek adını ve soyadını yazma. Ad bu tarayıcıya bağlıdır: başka cihazda ya da tarayıcı verisi silinince kullanılamaz. Gezi zamanın kayıtta tutulur, sayfada gösterilmez.</p>
    </form>
  );
}
