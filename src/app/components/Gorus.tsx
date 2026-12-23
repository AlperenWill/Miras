import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Send } from 'lucide-react';
import { NORMAL_PLAYABLES } from '../../data/playables';
import { EN_COK, EN_COK_AD, TURLER, WEB3FORMS_ANAHTARI, denetle, gonder, type Gorus as Veri } from '../lib/gorus';

const BOS: Veri = { tur: TURLER[0], metin: '', ad: '', yer: '', web: '' };
const YERLER = [...NORMAL_PLAYABLES].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
const HATA = { kapali: 'Görüş kutusu şu an kapalı, görüşün gönderilmedi. Yazdıkların burada duruyor; daha sonra yeniden dene.', cok: 'Kısa sürede çok görüş gönderildi. Birkaç dakika sonra yeniden dene.', hata: 'Görüşün gönderilemedi. İnternetini kontrol edip yeniden dene.' };
const ALAN = 'w-full rounded-xl border border-line bg-white px-3 text-base text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20';

/** Görüş formu (/gorus sayfası). yer: baştan seçili gelen yer */
export function Gorus({ yer = '' }: { yer?: string }) {
  const [g, setG] = useState({ ...BOS, yer }), [durum, setDurum] = useState<'yaz' | 'gidiyor' | 'tamam'>('yaz'), [hata, setHata] = useState('');
  const koy = (k: keyof Veri) => (e: { target: { value: string } }) => { setG({ ...g, [k]: e.target.value }); setHata(''); };
  const yolla = async (e: React.FormEvent) => {
    e.preventDefault(); const h = denetle(g); if (h) { setHata(h); document.getElementById('gorus-metin')?.focus(); return; }
    setDurum('gidiyor'); const s = await gonder(g); if (s === 'tamam') { setDurum('tamam'); setG(BOS); } else { setDurum('yaz'); setHata(HATA[s]); }
  };
  return (
    <section className="card p-5 sm:p-6">
      {durum === 'tamam' ? (
        <div role="status">
          <p className="flex items-center gap-2 font-medium text-brand"><Check size={18} /> Görüşün bize ulaştı, teşekkürler.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Link to="/harita" className="btn-primary h-11 px-5">Haritaya git</Link><button className="btn-ghost h-11 px-4" onClick={() => setDurum('yaz')}>Bir görüş daha yaz</button></div>
        </div>
      ) : (
        <form onSubmit={yolla} noValidate>
          <fieldset><legend className="mb-2 text-sm font-medium">Konu</legend>
            <div className="flex flex-wrap gap-2">{TURLER.map((t) => (
              <label key={t} className={`flex h-11 cursor-pointer items-center rounded-xl border px-4 text-sm font-medium transition focus-within:ring-2 focus-within:ring-brand/30 ${g.tur === t ? 'border-brand bg-brand-50 text-brand' : 'border-line text-ink-muted hover:text-ink'}`}><input type="radio" name="tur" value={t} checked={g.tur === t} onChange={koy('tur')} className="sr-only" />{t}</label>))}</div>
          </fieldset>
          <label className="mt-4 block text-sm font-medium">Görüşün
            <textarea id="gorus-metin" rows={5} maxLength={EN_COK} value={g.metin} onChange={koy('metin')} aria-invalid={!!hata} aria-describedby="gorus-hata" className={`${ALAN} mt-2 resize-y py-2.5 font-normal`} />
          </label>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">Hangi yer? <span className="font-normal text-ink-muted">(isteğe bağlı)</span>
              <select value={g.yer} onChange={koy('yer')} className={`${ALAN} mt-2 h-11 font-normal`}><option value="">Sitenin geneli</option>{YERLER.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</select>
            </label>
            <label className="block text-sm font-medium">Adın <span className="font-normal text-ink-muted">(isteğe bağlı)</span>
              <input value={g.ad} onChange={koy('ad')} maxLength={EN_COK_AD} autoComplete="nickname" className={`${ALAN} mt-2 h-11 font-normal`} />
            </label>
          </div>
          <input value={g.web} onChange={koy('web')} name="web" tabIndex={-1} autoComplete="off" aria-hidden className="absolute h-0 w-0 opacity-0" />
          <p id="gorus-hata" role="alert" className="mt-3 min-h-[1.25rem] text-sm font-medium text-red-700">{hata}</p>
          <button type="submit" disabled={durum === 'gidiyor'} className="btn-primary mt-1 h-11 px-5 disabled:opacity-60"><Send size={16} /> {durum === 'gidiyor' ? 'Gönderiliyor…' : 'Gönder'}</button>
          {WEB3FORMS_ANAHTARI && <p className="mt-3 text-xs text-ink-muted">Görüşün <a className="underline underline-offset-2" href="https://web3forms.com/privacy" target="_blank" rel="noreferrer">Web3Forms</a> servisiyle e-posta olarak iletilir. Servis, görüşünü ve IP adresini saklayabilir.</p>}
        </form>
      )}
    </section>
  );
}
