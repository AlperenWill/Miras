import { Link, useSearchParams } from 'react-router-dom';
import { Gorus } from '../components/Gorus';
import { Yorumlar } from '../components/Yorumlar';
import { oyunBul } from '../lib/sonOyun';
import { PLAYABLES } from '../../data/playables';

/** /gorus — görüş formu ve ziyaretçi yorumları; ?oyun=<id> ya da ?adres=<oyunun adresi> (zip oyunları) ile gelinirse yer alanı dolu açılır */
export default function GorusPage() {
  const [q] = useSearchParams(), id = q.get('oyun') ?? oyunBul(q.get('adres') ?? '')?.id;
  return (
    <div className="relative">
    <Link to="/yonetici" className="absolute -top-3 right-0 z-10 inline-flex h-11 items-center px-2 text-xs text-ink-muted hover:text-ink">Yönetici girişi</Link>
    <div className="relative mx-auto max-w-2xl animate-fade-up">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold">Görüşünü yaz</h1>
        <p className="mt-2 text-ink-muted">Deneyimini anlat: ne hoşuna gitti, nerede hata gördün, ne eklensin?</p>
      </header>
      <Gorus key={id} yer={PLAYABLES.find((p) => p.id === id)?.name} />
      <Yorumlar />
    </div>
    </div>
  );
}
