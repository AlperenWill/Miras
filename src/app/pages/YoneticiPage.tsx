import { useCallback, useEffect, useState } from 'react';
import { YorumKarti } from '../components/Yorumlar';
import { gezginSil, gezginleriAl, type Gezgin } from '../lib/gezgin';
import { GERI_SAAT, geriYukle, girisYap, sil, silinenleriAl, yonet, yorumlariAl, type Silinen, type Yorum, type YonetSonuc } from '../lib/gorus';

const GIRIS_HATA = { kapali: 'Yönetici girişi henüz kurulmadı. Adımlar docs/GORUS.md dosyasında.', sifre: 'Şifre yanlış.', cok: 'Çok fazla deneme yapıldı. Birkaç dakika sonra yeniden dene.', hata: 'Giriş yapılamadı. İnternetini kontrol edip yeniden dene.' };
const KURAL = 'Firebase bu işleme izin vermedi. Güncel firestore.rules henüz yayımlanmamış olabilir (docs/GORUS.md).';
const kalanYaz = (ms: number) => ms >= 3600e3 ? `${Math.floor(ms / 3600e3)} saat` : `${Math.max(1, Math.floor(ms / 60e3))} dakika`;
const DUGME = 'h-11 px-4 text-sm disabled:opacity-60', SEC = 'flex h-11 cursor-pointer items-center gap-2 px-1 text-sm font-medium', KUTU = 'h-5 w-5 accent-brand';

/** /yonetici — yorum onayı. Yetkiyi firestore.rules denetler; bu sayfa yalnız arayüzdür. Oturum bellekte durur, sayfa yenilenince kapanır */
export default function YoneticiPage() {
  const [belge, setBelge] = useState(''), [sifre, setSifre] = useState(''), [hata, setHata] = useState(''), [bekle, setBekle] = useState(false);
  const girisEt = async (e: React.FormEvent) => {
    e.preventDefault(); if (!sifre) { setHata('Şifreni yaz.'); return; }
    setBekle(true); setHata(''); const s = await girisYap(sifre); setBekle(false); setSifre(''); if ('belge' in s) setBelge(s.belge); else setHata(GIRIS_HATA[s.hata]);
  };
  const cik = useCallback((neden = '') => { setBelge(''); setHata(neden); }, []);
  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <header className="mb-6 flex items-center justify-between gap-3"><h1 className="text-3xl font-semibold">Yorum yönetimi</h1>{belge && <button type="button" onClick={() => cik()} className={`btn-ghost ${DUGME}`}>Çıkış yap</button>}</header>
      {belge ? <Panel belge={belge} cik={cik} /> : (
        <form onSubmit={girisEt} noValidate className="card max-w-sm p-5 sm:p-6">
          <label className="block text-sm font-medium">Yönetici şifresi
            <input type="password" value={sifre} onChange={(e) => { setSifre(e.target.value); setHata(''); }} autoComplete="current-password" aria-invalid={!!hata} aria-describedby="giris-hata" className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3 text-base font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
          </label>
          <p id="giris-hata" role="alert" className="mt-3 min-h-[1.25rem] text-sm font-medium text-red-700">{hata}</p>
          <button type="submit" disabled={bekle} className="btn-primary mt-1 h-11 px-5 disabled:opacity-60">{bekle ? 'Giriliyor…' : 'Giriş yap'}</button>
        </form>)}
    </div>
  );
}

function Panel({ belge, cik }: { belge: string; cik: (neden?: string) => void }) {
  const [bekleyen, setBekleyen] = useState<Yorum[] | null>(null), [yayinda, setYayinda] = useState<Yorum[]>([]), [silinen, setSilinen] = useState<Silinen[]>([]), [secili, setSecili] = useState<string[]>([]), [is, setIs] = useState(false), [hata, setHata] = useState('');
  const oku = useCallback(async () => {
    setHata(''); try { const [b, y, s] = await Promise.all([yorumlariAl(undefined, undefined, false, belge), yorumlariAl(undefined, undefined, true, belge), silinenleriAl(belge)]); setBekleyen(b); setYayinda(y); setSilinen(s); setSecili((l) => l.filter((i) => [...b, ...y].some((q) => q.id === i))); }
    catch (e) { if (/\((401|403)\)/.test(String(e))) cik('Oturum kapandı ya da hesabın yetkisi yok. Yeniden giriş yap.'); else { setBekleyen((b) => b ?? []); setHata('Yorumlar yüklenemedi.'); } }
  }, [belge, cik]);
  useEffect(() => { oku(); }, [oku]);
  const yap = async (islem: () => Promise<YonetSonuc>) => {
    setIs(true); setHata(''); const s = await islem();
    if (s === 'oturum') { cik('Oturum kapandı. Yeniden giriş yap.'); return; }
    if (s === 'tamam') await oku(); else setHata(s === 'kural' ? KURAL : 'İşlem yapılamadı. Yeniden dene.');
    setIs(false);
  };
  const silSor = (l: Yorum[]) => { if (window.confirm(`${l.length === 1 ? 'Bu yorum' : `Seçilen ${l.length} yorum`} silinsin mi? ${GERI_SAAT} saat içinde Silinenler bölümünden geri yükleyebilirsin.`)) yap(() => sil(l, belge)); };
  const liste = (id: string, baslik: string, bos: string, l: Yorum[], ana: 'onayla' | 'gizle') => {
    const sec = l.filter((y) => secili.includes(y.id)), hepsi = sec.length === l.length;
    return (
    <section aria-labelledby={id} className="mb-10"><h2 id={id} className="text-xl font-semibold">{baslik} ({l.length})</h2>
      {l.length ? <>
        <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-2">
          <label className={SEC}><input type="checkbox" checked={hepsi} disabled={is} ref={(e) => { if (e) e.indeterminate = !!sec.length && !hepsi; }} onChange={() => setSecili((s) => [...s.filter((i) => !l.some((y) => y.id === i)), ...(hepsi ? [] : l.map((y) => y.id))])} className={KUTU} /> Tümünü seç</label>
          {!!sec.length && <button type="button" disabled={is} onClick={() => silSor(sec)} className={`btn-ghost ${DUGME} !text-red-700`}>Seçilenleri sil ({sec.length})</button>}
        </div>
        <ul className="mt-3 grid gap-3">{l.map((y) => <YorumKarti key={y.id} y={y}>
          <label className={SEC}><input type="checkbox" checked={secili.includes(y.id)} disabled={is} onChange={() => setSecili((s) => s.includes(y.id) ? s.filter((i) => i !== y.id) : [...s, y.id])} aria-label={`${y.ad || 'Ziyaretçi'} yorumunu seç`} className={KUTU} /> Seç</label>
          <button type="button" disabled={is} onClick={() => silSor([y])} className={`btn-ghost ${DUGME} !text-red-700`}>Sil</button>
          <button type="button" disabled={is} onClick={() => yap(() => yonet(y.id, ana, belge))} className={`${ana === 'onayla' ? 'btn-primary' : 'btn-ghost'} ${DUGME}`}>{ana === 'onayla' ? 'Onayla' : 'Gizle'}</button>
        </YorumKarti>)}</ul></> : <p className="mt-3 text-ink-muted">{bos}</p>}
    </section>);
  };
  if (!bekleyen) return <p role="status" className="text-ink-muted">Yorumlar yükleniyor…</p>;
  return <>
    <p role="alert" className="text-sm font-medium text-red-700">{hata}</p>
    {hata && <button type="button" onClick={oku} className={`btn-ghost my-3 ${DUGME}`}>Yeniden yükle</button>}
    {liste('bekleyen', 'Onay bekleyenler', 'Onay bekleyen yorum yok.', bekleyen, 'onayla')}
    {liste('yayinda', 'Yayında', 'Yayında yorum yok.', yayinda, 'gizle')}
    <section aria-labelledby="silinen" className="mb-10"><h2 id="silinen" className="text-xl font-semibold">Silinenler ({silinen.length})</h2>
      <p className="mt-1 text-sm text-ink-muted">Silinen yorum {GERI_SAAT} saat burada durur, sonra geri yüklenemez.</p>
      {silinen.length ? <ul className="mt-4 grid gap-3">{silinen.map((y) => <YorumKarti key={y.id} y={y}>
        <span className="flex h-11 items-center text-sm text-ink-muted">{kalanYaz(y.kalan)} kaldı</span>
        <button type="button" disabled={is} onClick={() => yap(() => geriYukle(y, belge))} className={`btn-ghost ${DUGME}`}>Geri yükle</button>
      </YorumKarti>)}</ul> : <p className="mt-3 text-ink-muted">Son {GERI_SAAT} saatte silinen yorum yok.</p>}
    </section>
    <Gezginler belge={belge} cik={cik} />
  </>;
}

/** Uygunsuz kullanıcı adını silmek için; silinen ad yeniden alınamaz */
function Gezginler({ belge, cik }: { belge: string; cik: (neden?: string) => void }) {
  const [liste, setListe] = useState<Gezgin[]>([]), [hata, setHata] = useState('');
  useEffect(() => { gezginleriAl(200).then(setListe).catch(() => setHata('Gezginler yüklenemedi.')); }, []);
  const sil = async (g: Gezgin) => {
    if (!window.confirm(`${g.ad} kalıcı olarak silinsin mi? Bu ad bir daha alınamaz.`)) return;
    setHata(''); const s = await gezginSil(g.id, belge);
    if (s === 'oturum') cik('Oturum kapandı. Yeniden giriş yap.'); else if (s === 'hata') setHata('Silinemedi. Yeniden dene.'); else setListe((l) => l.filter((x) => x.id !== g.id));
  };
  return (
    <section aria-labelledby="gezginler" className="mb-10"><h2 id="gezginler" className="text-xl font-semibold">Gezginler ({liste.length})</h2>
      <p role="alert" className="text-sm font-medium text-red-700">{hata}</p>
      {liste.length ? <ul className="card mt-4 divide-y divide-line">{liste.map((g) => <li key={g.id} className="flex items-center justify-between gap-3 px-4 py-2"><span className="min-w-0 break-words"><strong>{g.ad}</strong> <span className="text-sm text-ink-muted">{g.sayi} yer</span></span><button type="button" onClick={() => sil(g)} aria-label={`${g.ad} adlı gezgini sil`} className={`btn-ghost ${DUGME} !text-red-700`}>Sil</button></li>)}</ul> : !hata && <p className="mt-3 text-ink-muted">Kayıtlı gezgin yok.</p>}
    </section>);
}
