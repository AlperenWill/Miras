import { Link } from 'react-router-dom';
import { Map, MapPin, Play } from 'lucide-react';
import { PHOTOS } from '../monuments/anitkabir/photos';
import type { Photo } from '../games/shared/photo';
import { NORMAL_PLAYABLES as PLAYABLES, playableUrl, type Playable } from '../../data/playables';
import { OKUL } from '../lib/okul';
import { displayProvince } from '../../data/regions';

/** Oyunun bağlantısı: uygulama içi oyunlar router ile, public/ altındakiler doğrudan */
function playHref(p: Playable) {
  return p.kind === 'route' ? `/${p.path}` : playableUrl(p, import.meta.env.BASE_URL);
}

/** Tavsiye edilen oyun: projedeki yerel fotoğrafla büyük kart (Wikimedia Commons; künye kartın altında). */
function FeaturedGame({ p, photo }: { p: Playable; photo?: Photo }) {
  const img = photo && `${import.meta.env.BASE_URL}foto/${photo.file}`;
  const inner = (
    <>
      <div className="relative aspect-[4/3] bg-slate-100">
        {img ? <img src={img} alt={`${p.name} — gerçek fotoğraf`} className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
          : <span className="absolute inset-0 grid place-items-center text-ink-muted"><MapPin size={40} strokeWidth={1.5} aria-hidden /></span>}
      </div>
      <div className="flex items-center gap-4 p-5">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-ink-muted">Tavsiye edilen</p>
          <p className="mt-1 text-xl font-semibold">{p.name}</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-ink-muted"><MapPin size={14} strokeWidth={1.75} aria-hidden /> {displayProvince(p.province)} · {p.blurb}</p>
        </div>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ink text-white transition-colors group-hover:bg-black" aria-hidden><Play size={18} fill="currentColor" /></span>
      </div>
    </>
  );
  const cls = 'group block overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-colors hover:border-ink/20';
  return (
    <>
      {p.kind === 'route'
        ? <Link to={playHref(p)} className={cls} aria-label={`${p.name}: ${p.title} — oyna`}>{inner}</Link>
        : <a href={playHref(p)} className={cls} aria-label={`${p.name}: ${p.title} — oyna`}>{inner}</a>}
      {photo && (
        <p className="mt-2 text-xs text-ink-muted">
          Fotoğraf: <a className="underline-offset-2 hover:underline" href={photo.page} target="_blank" rel="noreferrer">{photo.author}, {photo.license}</a> · Wikimedia Commons
        </p>
      )}
    </>
  );
}

/** Ana sayfada önerilen oyunlar. Şimdilik yalnızca en güçlü örnek: Anıtkabir. */
const RECOMMENDED_IDS: { id: string; photo?: Photo }[] = [{ id: 'anitkabir', photo: PHOTOS.mozole }];
const RECOMMENDED = RECOMMENDED_IDS.flatMap(({ id, photo }) => {
  const p = PLAYABLES.find((x) => x.id === id);
  return p ? [{ p, photo }] : [];
});

export default function Home() {
  const provinces = new Set(PLAYABLES.map((p) => p.province)).size;
  return (
    <div className="animate-fade-up">
      <section className="grid items-center gap-8 pb-12 pt-4 sm:pt-10 lg:grid-cols-2 lg:gap-12" aria-labelledby="tavsiye">
        <div>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">Türkiye’nin tarihi yerlerini haritada bul, 3D oyunla gez</h1>
          <p className="mt-4 max-w-xl text-lg text-ink-muted">{PLAYABLES.length} oynanabilir yer, {provinces} il. Haritada bir bölge seç, ile yaklaş, kırmızı noktaya dokun.</p>
          <Link to="/harita" className="btn-primary mt-8 h-12 w-full px-6 text-base sm:w-auto">
            <Map size={20} strokeWidth={1.75} /> Haritayı Aç
          </Link>
        </div>
        <div>
          <h2 id="tavsiye" className="sr-only">Tavsiye edilen</h2>
          {RECOMMENDED.map(({ p, photo }) => <FeaturedGame key={p.id} p={p} photo={photo} />)}
        </div>
      </section>

      <section className="card mt-8 p-5 sm:p-7">
        <h2 className="text-lg font-semibold">Nasıl oynanır?</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { t: 'Bölgeyi seç', d: 'Haritada renkli bir bölgeye dokun.' },
            { t: 'İli ve yeri seç', d: 'İle yaklaş, kırmızı noktaya ya da alttaki listeden bir yere dokun.' },
            { t: 'Oyna', d: 'Karttaki “Oyna” ile oyunu aç. Oyundan çıkınca haritaya dönersin.' },
          ].map(({ t, d }, i) => (
            <li key={t} className="rounded-xl border border-line bg-canvas p-4">
              <span className="text-sm text-ink-muted">{i + 1}. adım</span>
              <p className="mt-1 font-semibold">{t}</p>
              <p className="mt-1 text-sm text-ink-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>
      <p className="mt-8 text-center text-sm text-ink-muted">Bu proje <strong className="font-semibold text-ink">{OKUL}</strong> tarafından hazırlandı. <Link to="/sss" className="font-medium text-brand underline">Sıkça sorulan sorular</Link></p>
    </div>
  );
}
