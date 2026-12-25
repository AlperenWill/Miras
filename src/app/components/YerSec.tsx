import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { PLAYABLE_BY_ID } from '../../data/playables';

/** Haritadan yer seçme penceresi: ana haritanın aynısı, "Oyna" yerine "Seç" düğmesiyle (src/state/secim.ts) */
export function YerSec({ onSec, onKapat }: { onSec: (yer: string) => void; onKapat: () => void }) {
  const cerceve = useRef<HTMLIFrameElement>(null), kapat = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const mesaj = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== cerceve.current?.contentWindow || e.data?.type !== 'miras:yer-sec') return;
      const p = PLAYABLE_BY_ID.get(String(e.data.id)); if (p) onSec(p.name);
    };
    const tus = (e: KeyboardEvent) => { if (e.key === 'Escape') onKapat(); };
    addEventListener('message', mesaj); addEventListener('keydown', tus);
    return () => { removeEventListener('message', mesaj); removeEventListener('keydown', tus); };
  }, [onSec, onKapat]);
  useEffect(() => {
    const once = document.activeElement as HTMLElement | null, kaydir = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; kapat.current?.focus();
    return () => { document.body.style.overflow = kaydir; once?.focus?.(); };
  }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="yer-sec" className="fixed inset-0 z-[1200] flex flex-col bg-white">
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
        <h2 id="yer-sec" className="min-w-0 truncate text-lg font-semibold">Haritadan yer seç</h2>
        <button ref={kapat} type="button" onClick={onKapat} aria-label="Haritayı kapat" className="btn-ghost h-11 w-11 !p-0"><X size={20} /></button>
      </div>
      <iframe ref={cerceve} src={`${import.meta.env.BASE_URL}3d/?sec=1`} title="Yer seçme haritası" className="block min-h-0 w-full flex-1 border-0" />
    </div>, document.body);
}
