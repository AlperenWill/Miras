import { useCallback, useEffect, useRef, useState } from 'react';
import { YorumKarti } from '../components/Yorumlar';
import { gezginSil, gezginleriAl, useGezgin, type Gezgin } from '../lib/gezgin';
import { GERI_SAAT, geriYukle, sil, silinenleriAl, yonet, yorumlariAl, type Silinen, type Yorum, type YonetSonuc } from '../lib/gorus';
import { KURUCU, oturumAc, yetkiYaz, yoneticileriAl, type Oturum, type OturumHata } from '../lib/yonetici';
import NotFound from './NotFound';

const ACILMADI: Record<Exclude<OturumHata, 'yetkisiz'>, string> = {
  kapali: "Firebase'de isimsiz giriş (Anonymous) kapalı. Adımlar docs/GORUS.md dosyasında.",
  kural: 'Firebase izin vermedi. Güncel firestore.rules henüz yayımlanmamış olabilir (docs/GORUS.md).',
  hata: 'Bağlanılamadı. İnternetini kontrol edip yeniden dene.',
};
const KURAL = 'Firebase bu işleme izin vermedi. Güncel firestore.rules henüz yayımlanmamış olabilir (docs/GORUS.md).';
const kalanYaz = (ms: number) => ms >= 3600e3 ? `${Math.floor(ms / 3600e3)} saat` : `${Math.max(1, Math.floor(ms / 60e3))} dakika`;
const DUGME = 'h-11 px-4 text-sm disabled:opacity-60', SEC = 'flex h-11 cursor-pointer items-center gap-2 px-1 text-sm font-medium', KUTU = 'h-5 w-5 accent-brand';

/** /yonetici — yalnız yönetici gezginlere açılır, başkası "sayfa bulunamadı" görür. Yetkiyi firestore.rules denetler; bu sayfa yalnız arayüzdür */
export default function YoneticiPage() {
  const gezgin = useGezgin(), son = useRef(0);
  const [oturum, setOturum] = useState<Oturum | null>(null), [hata, setHata] = useState<OturumHata | ''>('');
  const ac = useCallback(async () => {
    son.current = Date.now(); const s = await oturumAc();
    if ('hata' in s) { setHata(s.hata); if (s.hata !== 'hata') setOturum(null); } else { setHata(''); setOturum(s); }
  }, []);
  useEffect(() => {
    setOturum(null); setHata(''); ac(); const t = window.setInterval(ac, 45 * 60e3);   // Firebase belgesi bir saatte biter
    return () => clearInterval(t);
  }, [ac, gezgin]);
  /** Firebase isteği reddetti: oturum bir kez kendiliğinden yenilenir, hemen ardından yine reddedilirse kapanır */
  const yenile = useCallback(() => { if (Date.now() - son.current > 60e3) ac(); else { setOturum(null); setHata('kural'); } }, [ac]);
  if (hata === 'yetkisiz') return <NotFound />;
  if (!oturum && !hata) return <div role="status" aria-label="Yükleniyor" className="grid min-h-[40vh] place-items-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" /></div>;
  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <h1 className="mb-6 text-3xl font-semibold">Yönetici paneli</h1>
      {oturum ? <Panel oturum={oturum} yenile={yenile} /> : hata && <div className="card p-5 sm:p-6">
        <p role="alert" className="text-sm font-medium text-red-700">{ACILMADI[hata]}</p>
        <button type="button" onClick={() => { setHata(''); ac(); }} className={`btn-ghost mt-4 ${DUGME}`}>Yeniden dene</button>
      </div>}
    </div>
  );
}

function Panel({ oturum, yenile }: { oturum: Oturum; yenile: () => void }) {
  const { belge } = oturum;
  const [bekleyen, setBekleyen] = useState<Yorum[] | null>(null), [yayinda, setYayinda] = useState<Yorum[]>([]), [silinen, setSilinen] = useState<Silinen[]>([]), [secili, setSecili] = useState<string[]>([]), [is, setIs] = useState(false), [hata, setHata] = useState('');
  const oku = useCallback(async () => {
    setHata(''); try { const [b, y, s] = await Promise.all([yorumlariAl(undefined, undefined, false, belge), yorumlariAl(undefined, undefined, true, belge), silinenleriAl(belge)]); setBekleyen(b); setYayinda(y); setSilinen(s); setSecili((l) => l.filter((i) => [...b, ...y].some((q) => q.id === i))); }
    catch (e) { if (/\((401|403)\)/.test(String(e))) yenile(); else { setBekleyen((b) => b ?? []); setHata('Yorumlar yüklenemedi.'); } }
  }, [belge, yenile]);
  useEffect(() => { oku(); }, [oku]);
  const yap = async (islem: () => Promise<YonetSonuc>) => {
    setIs(true); setHata(''); const s = await islem();
    if (s === 'oturum') yenile(); else await oku();   // yarıda kalan toplu silmede liste de tazelenir
    if (s !== 'tamam') setHata(s === 'oturum' ? 'Oturum yenilendi. Yeniden dene.' : s === 'kural' ? KURAL : 'İşlem yapılamadı. Yeniden dene.');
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
    <Gezginler oturum={oturum} yenile={yenile} />
  </>;
}

/** Uygunsuz kullanıcı adı burada silinir (ad yeniden alınamaz). Kurucu, gezginlere yöneticilik verir ve geri alır */
function Gezginler({ oturum: { belge, kurucu }, yenile }: { oturum: Oturum; yenile: () => void }) {
  const [liste, setListe] = useState<Gezgin[]>([]), [yetkili, setYetkili] = useState<string[]>([]), [is, setIs] = useState(false), [hata, setHata] = useState('');
  useEffect(() => { Promise.all([gezginleriAl(200), yoneticileriAl(belge)]).then(([g, y]) => { setListe(g); setYetkili(y); }).catch(() => setHata('Gezginler yüklenemedi.')); }, [belge]);
  const yap = async (soru: string, islem: () => Promise<YonetSonuc>, bitti: () => void) => {
    if (!window.confirm(soru)) return;
    setIs(true); setHata(''); const s = await islem(); setIs(false);
    if (s === 'tamam') bitti(); else if (s === 'oturum') { yenile(); setHata('Oturum yenilendi. Yeniden dene.'); } else setHata(s === 'kural' ? KURAL : 'İşlem yapılamadı. Yeniden dene.');
  };
  return (
    <section aria-labelledby="gezginler" className="mb-10"><h2 id="gezginler" className="text-xl font-semibold">Gezginler ({liste.length})</h2>
      {kurucu && <p className="mt-1 text-sm text-ink-muted">Yönetici yaptığın gezgin, kayıt olduğu tarayıcıda bu paneli şifresiz açar.</p>}
      <p role="alert" className="text-sm font-medium text-red-700">{hata}</p>
      {liste.length ? <ul className="card mt-4 divide-y divide-line">{liste.map((g) => {
        const y = yetkili.includes(g.id), k = g.id === KURUCU;
        return (
        <li key={g.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2">
          <span className="min-w-0 break-words py-2"><strong>{g.ad}</strong> <span className="text-sm text-ink-muted">{g.sayi} yer{k ? ' · Kurucu' : y ? ' · Yönetici' : ''}</span></span>
          {!k && <span className="ml-auto flex gap-2">
            {kurucu && <button type="button" disabled={is} aria-label={y ? `${g.ad} adlı gezginin yöneticiliğini al` : `${g.ad} adlı gezgini yönetici yap`} className={`btn-ghost ${DUGME}`}
              onClick={() => yap(y ? `${g.ad} artık yönetici olmasın mı?` : `${g.ad} yönetici olsun mu? Yorumları onaylayıp silebilir, gezgin silebilir.`, () => yetkiYaz(g.id, !y, belge), () => setYetkili((l) => y ? l.filter((i) => i !== g.id) : [...l, g.id]))}>{y ? 'Yöneticiliği al' : 'Yönetici yap'}</button>}
            {!y && <button type="button" disabled={is} aria-label={`${g.ad} adlı gezgini sil`} className={`btn-ghost ${DUGME} !text-red-700`}
              onClick={() => yap(`${g.ad} kalıcı olarak silinsin mi? Bu ad bir daha alınamaz.`, () => gezginSil(g.id, belge), () => setListe((l) => l.filter((x) => x.id !== g.id)))}>Sil</button>}
          </span>}
        </li>);
      })}</ul> : !hata && <p className="mt-3 text-ink-muted">Kayıtlı gezgin yok.</p>}
    </section>);
}
