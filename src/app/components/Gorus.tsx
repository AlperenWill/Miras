import { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, MapPin, Send } from 'lucide-react';
import { EN_COK, denetle, gonder, type Gorus as Veri } from '../lib/gorus';
import { useGezgin } from '../lib/gezgin';
import { YerSec } from './YerSec';

const BOS: Veri = { metin: '', ad: '', yer: '', web: '' };
const HATA = { kapali: 'Yorumlar şu an kapalı, yorumun gönderilmedi. Yazdıkların burada duruyor; daha sonra yeniden dene.', cok: 'Kısa sürede çok yorum gönderildi. Birkaç dakika sonra yeniden dene.', hata: 'Yorumun gönderilemedi. İnternetini kontrol edip yeniden dene.' };
const ALAN = 'w-full rounded-xl border border-line bg-white px-3 text-base text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20';

/** Görüş formu (/gorus sayfası). yer: baştan seçili gelen yer. Ad sorulmaz: giriş yapanın gezgin adı, yoksa "Ziyaretçi" görünür */
export function Gorus({ yer = '' }: { yer?: string }) {
  const gezgin = useGezgin();
  const [g, setG] = useState({ ...BOS, yer }), [durum, setDurum] = useState<'yaz' | 'gidiyor' | 'tamam'>('yaz'), [hata, setHata] = useState('');
  // harita penceresi gezinme geçmişine yazılır: telefonda geri tuşu sayfadan çıkmaz, pencereyi kapatır
  const konum = useLocation(), git = useNavigate(), harita = !!(konum.state as { harita?: boolean } | null)?.harita;
  const kapat = useCallback(() => git(-1), [git]), sec = useCallback((y: string) => { setG((e) => ({ ...e, yer: y })); kapat(); }, [kapat]);
  const koy = (k: keyof Veri) => (e: { target: { value: string } }) => { setG({ ...g, [k]: e.target.value }); setHata(''); };
  const yolla = async (e: React.FormEvent) => {
    e.preventDefault(); const h = denetle(g); if (h) { setHata(h); document.getElementById('gorus-metin')?.focus(); return; }
    setDurum('gidiyor'); const s = await gonder({ ...g, ad: gezgin }); if (s === 'tamam') { setDurum('tamam'); setG(BOS); } else { setDurum('yaz'); setHata(HATA[s]); }
  };
  return (
    <section className="card p-5 sm:p-6">
      {durum === 'tamam' ? (
        <div role="status">
          <p className="flex items-center gap-2 font-medium text-brand"><Check size={18} /> Teşekkürler. Yorumun onaylanınca bu sayfada görünecek.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Link to="/harita" className="btn-primary h-11 px-5">Haritaya git</Link><button className="btn-ghost h-11 px-4" onClick={() => setDurum('yaz')}>Bir yorum daha yaz</button></div>
        </div>
      ) : (
        <form onSubmit={yolla} noValidate>
          <label className="block text-sm font-medium">Yorumun
            <textarea id="gorus-metin" rows={5} maxLength={EN_COK} value={g.metin} onChange={koy('metin')} aria-invalid={!!hata} aria-describedby="gorus-hata" className={`${ALAN} mt-2 resize-y py-2.5 font-normal`} />
          </label>
          <div role="group" aria-labelledby="gorus-yer" className="mt-4">
            <p id="gorus-yer" className="text-sm font-medium">Hangi yer? <span className="font-normal text-ink-muted">(isteğe bağlı)</span></p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <p role="status" className="flex min-h-11 min-w-0 flex-1 basis-48 items-center gap-2 break-words rounded-xl border border-line px-3 py-2"><MapPin size={16} className="shrink-0 text-ink-muted" aria-hidden />{g.yer || 'Sitenin geneli'}</p>
              <button type="button" onClick={() => git(konum.pathname + konum.search, { state: { harita: true } })} className="btn-ghost h-11 px-4">{g.yer ? 'Değiştir' : 'Haritadan seç'}</button>
              {g.yer && <button type="button" onClick={() => setG({ ...g, yer: '' })} className="btn-ghost h-11 px-4">Kaldır</button>}
            </div>
          </div>
          {harita && <YerSec onSec={sec} onKapat={kapat} />}
          <p className="mt-4 break-words text-sm text-ink-muted">Yorumun <strong className="text-ink">{gezgin || 'Ziyaretçi'}</strong> adıyla görünür.{!gezgin && <> Kendi adınla yazmak için <Link to="/giris" className="font-medium text-brand underline">giriş yap</Link>.</>}</p>
          <input value={g.web} onChange={koy('web')} name="web" tabIndex={-1} autoComplete="off" aria-hidden className="absolute h-0 w-0 opacity-0" />
          <p id="gorus-hata" role="alert" className="mt-3 min-h-[1.25rem] text-sm font-medium text-red-700">{hata}</p>
          <button type="submit" disabled={durum === 'gidiyor'} className="btn-primary mt-1 h-11 px-5 disabled:opacity-60"><Send size={16} /> {durum === 'gidiyor' ? 'Gönderiliyor…' : 'Gönder'}</button>
          <p className="mt-3 text-xs text-ink-muted">Yorumun ve adın, onaylandıktan sonra bu sayfada herkese açık görünür. Telefon, adres gibi kişisel bilgi yazma.</p>
        </form>
      )}
    </section>
  );
}
