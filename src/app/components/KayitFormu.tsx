import { useId, useState } from 'react';
import { AD_EN_COK, adDenetle, girisAd, kayitliMi } from '../lib/gezgin';

const HATA = { dolu: 'Bu adı başka biri almış. Başka bir ad dene.', kapali: 'Kayıt şu an kapalı.', hata: 'İşlem tamamlanamadı. İnternetini kontrol edip yeniden dene.' };

/** Kullanıcı adıyla kayıt ya da giriş (şifre yok). Kayıt sayfasında ve haritanın açılışında kullanılır */
export function KayitFormu({ className = '' }: { className?: string }) {
  const [ad, setAd] = useState(''), [hata, setHata] = useState(''), [bekle, setBekle] = useState(false), [giris, setGiris] = useState(false), id = useId();
  const gonder = async (e: React.FormEvent) => {
    e.preventDefault(); const t = ad.trim(), d = adDenetle(t); if (d) { setHata(d); return; }
    if (giris && !kayitliMi(t)) { setHata('Bu ad bu tarayıcıda kayıtlı değil. Adını kontrol et ya da kayıt ol.'); return; }
    setBekle(true); setHata(''); const s = await girisAd(t); setBekle(false); if (s !== 'tamam') setHata(HATA[s]);
  };
  return (
    <form onSubmit={gonder} noValidate className={className}>
      <label className="block text-sm font-medium">{giris ? 'Kullanıcı adın' : 'Kendine bir gezgin adı seç'}
        <input value={ad} onChange={(e) => { setAd(e.target.value); setHata(''); }} maxLength={AD_EN_COK} autoComplete="off" autoCapitalize="words" spellCheck={false} aria-invalid={!!hata} aria-describedby={`${id}-hata ${id}-not`} className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-4 text-base font-normal" />
      </label>
      <p id={`${id}-hata`} role="alert" className="mt-2 min-h-[1.25rem] text-sm font-medium text-red-700">{hata}</p>
      <button type="submit" disabled={bekle} className="btn-primary mt-1 h-11 w-full px-5 disabled:opacity-60">{bekle ? 'Bekle…' : giris ? 'Giriş yap' : 'Kayıt ol'}</button>
      <p className="mt-2 text-center text-sm text-ink-muted">{giris ? 'Hesabın yok mu?' : 'Bu tarayıcıda kayıtlı mısın?'} <button type="button" onClick={() => { setGiris(!giris); setHata(''); }} className="min-h-[44px] px-1 font-medium text-brand underline">{giris ? 'Kayıt ol' : 'Giriş yap'}</button></p>
      <p id={`${id}-not`} className="mt-1 text-xs text-ink-muted">Şifre yok; aldığın adı başkası alamaz. Adın ve gezdiğin yerler herkese görünür, gerçek adını ve soyadını yazma. Ad bu tarayıcıya bağlıdır: başka cihazda ya da tarayıcı verisi silinince kullanılamaz. Gezi zamanın kayıtta tutulur, sayfada gösterilmez.</p>
    </form>
  );
}
