import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useGezgin } from '../lib/gezgin';
import { KayitFormu } from './KayitFormu';

const IZ = 'miras-kayit-daveti';
const gorulmus = () => { try { return !!sessionStorage.getItem(IZ); } catch { return false; } };

/** Harita açılınca çıkan kayıt penceresi: giriş yapmamış ziyaretçiye, sekme başına bir kez */
export function KayitDaveti() {
  const ad = useGezgin(), [acik, setAcik] = useState(() => !ad && !gorulmus()), kutu = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (acik && !kutu.current?.open) kutu.current?.showModal(); }, [acik]);
  if (!acik) return null;
  const kapat = () => { try { sessionStorage.setItem(IZ, '1'); } catch { /* depolama kapalı: pencere yeniden çıkar */ } setAcik(false); };
  return (
    <dialog ref={kutu} onClose={kapat} aria-labelledby="kayit-daveti" className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-2xl border border-line bg-white p-5 text-ink shadow-xl backdrop:bg-ink/45 sm:p-7">
      <button type="button" onClick={kapat} aria-label="Pencereyi kapat" className="float-right -mr-2 -mt-2 grid h-11 w-11 place-items-center rounded-xl text-ink-muted hover:bg-slate-50 hover:text-ink"><X size={20} /></button>
      {ad ? (
        <>
          <h2 id="kayit-daveti" className="break-words text-2xl font-semibold leading-tight">Hoş geldin, {ad}</h2>
          <p className="mt-2 text-ink-muted">Gezdiğin her yer artık adına yazılıyor. İlk durağın neresi?</p>
          <button type="button" onClick={kapat} className="btn-primary mt-5 h-11 w-full px-5">Haritaya geç</button>
        </>) : (
        <>
          <h2 id="kayit-daveti" className="text-2xl font-semibold leading-tight">Binlerce yıllık Anadolu seni bekliyor. Adını gezginlerin arasına yaz!</h2>
          <p className="mt-2 text-ink-muted">Çatalhöyük’ten Ayasofya’ya, gezdiğin her yer senin adınla sayılsın.</p>
          <KayitFormu className="mt-4" />
          <button type="button" onClick={kapat} className="btn-ghost mt-3 h-11 w-full px-5 text-sm">Kayıt olmadan gez</button>
        </>)}
    </dialog>
  );
}
