/** Kart içi etkinlik: kabartmaların arasında baş aşağı duran laleyi bul */
import { useState } from 'react';

const LALE = 'M32 60V38M32 54C24 52 19 46 18 38c8 1 13 6 14 12M32 54c8-2 13-8 14-16-8 1-13 6-14 12M32 38c-11 0-15-8-13-20l3-10 6 9 4-12 4 12 6-9 3 10c2 12-2 20-13 20z';

export function Lale() {
  const [ters] = useState(() => Math.floor(Math.random() * 12)), [sec, setSec] = useState<number | null>(null), buldu = sec === ters;
  return (
    <div className="mt-2 rounded-2xl bg-black/5 p-3">
      <div className="grid grid-cols-6 gap-1.5">
        {Array.from({ length: 12 }, (_, i) => (
          <button key={i} onClick={() => !buldu && setSec(i)} aria-label={`${i + 1}. kabartma${buldu && i === ters ? ', ters lale' : ''}`}
            className={`flex aspect-square items-center justify-center rounded-lg ring-1 ${buldu && i === ters ? 'bg-[#a63d33] text-white ring-transparent' : sec === i ? 'bg-black/10 ring-black/20' : 'bg-[#ece6d8] ring-black/10'}`}>
            <svg viewBox="0 0 64 64" className="h-4/5" style={{ transform: i === ters ? 'rotate(180deg)' : undefined }} aria-hidden><path d={LALE} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /></svg>
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm" aria-live="polite">{buldu ? 'Buldun. Gerçeği de küçücüktür; mahfili taşıyan sütunlardan birinde durur.' : sec === null ? 'On iki laleden biri baş aşağı. Dokunarak göster.' : 'Bu düz duruyor, başka birine bak.'}</p>
    </div>
  );
}
