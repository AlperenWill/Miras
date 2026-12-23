import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { gorusAdresi, oyunSil } from '../lib/sonOyun';

/** Üstte çıkan davet: oyun bitince ve oyundan haritaya dönünce. Kapatılırsa bir sonraki oyuna kadar çıkmaz. */
export function GorusDaveti({ adres, className = 'fixed inset-x-3 top-[max(12px,env(safe-area-inset-top))]' }: { adres: string; className?: string }) {
  const [acik, setAcik] = useState(true);
  if (!acik) return null;
  return (
    <div role="status" onPointerDown={(e) => e.stopPropagation()} className={`${className} pointer-events-auto z-[60] mx-auto flex max-w-lg animate-fade-up items-center gap-1 rounded-2xl border border-line bg-white py-2 pl-3 pr-1 text-ink shadow-lg sm:pl-4`}>
      <p className="min-w-0 flex-1 text-sm font-medium leading-snug">Deneyimlerinizi bizimle paylaşır mısınız?</p>
      <Link to={gorusAdresi(adres)} onClick={oyunSil} className="btn-primary h-10 shrink-0 !px-3 text-sm">Görüş yaz</Link>
      <button type="button" onClick={() => { oyunSil(); setAcik(false); }} aria-label="Daveti kapat" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink-muted hover:bg-slate-50 hover:text-ink"><X size={18} /></button>
    </div>
  );
}
