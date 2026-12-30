/**
 * Bilgi kartındaki "Dinle" düğmesi. Ses önceden üretilmiş dosyadır (scripts/ses_uret.py), tarayıcının okuma sesi kullanılmaz.
 * Kendiliğinden başlamaz; kart kapanınca susar. O metnin sesi yoksa düğme görünmez.
 */
import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { useSettings } from '../hud/settings';
import { sesAnahtari } from './anahtar';
import liste from './liste.json';

const VAR = new Set((liste as string).split(' '));
export function Dinle({ baslik, metin }: { baslik: string; metin: string }) {
  const k = sesAnahtari(baslik, metin), [calan, setCalan] = useState(false), ses = useRef<HTMLAudioElement | null>(null);
  const volume = useSettings((s) => s.volume);
  useEffect(() => { if (ses.current) ses.current.volume = volume; }, [volume]);
  useEffect(() => () => { ses.current?.pause(); ses.current = null; setCalan(false); }, [k]);
  if (!VAR.has(k)) return null;
  const bas = () => {
    if (calan) { ses.current?.pause(); setCalan(false); return; }
    const a = ses.current ??= new Audio(`${import.meta.env.BASE_URL}ses/${k}.m4a`);
    a.volume = volume; a.currentTime = 0; a.onended = a.onerror = () => setCalan(false);
    setCalan(true); a.play().catch(() => setCalan(false));
  };
  return <button onClick={bas} aria-pressed={calan} className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-semibold ring-1 ring-black/10">{calan ? <Square size={12} /> : <Play size={13} />} {calan ? 'Durdur' : 'Dinle'}</button>;
}
