import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Gorus } from '../components/Gorus';
import { Yorumlar } from '../components/Yorumlar';
import { oyunBul } from '../lib/sonOyun';
import { PLAYABLES } from '../../data/playables';

/** /gorus — görüş formu ve ziyaretçi yorumları; ?oyun=<id> ya da ?adres=<oyunun adresi> (zip oyunları) ile gelinirse yer alanı dolu açılır */
export default function GorusPage() {
  const [q] = useSearchParams(), id = q.get('oyun') ?? oyunBul(q.get('adres') ?? '')?.id;
  const [yeni, setYeni] = useState(0);   // gönderilince liste yeniden okunur
  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold">Görüşünü yaz</h1>
        <p className="mt-2 text-ink-muted">Deneyimini anlat: ne hoşuna gitti, nerede hata gördün, ne eklensin?</p>
      </header>
      <Gorus key={id} yer={PLAYABLES.find((p) => p.id === id)?.name} onGonder={() => setYeni((n) => n + 1)} />
      <Yorumlar key={yeni} />
    </div>
  );
}
