/** Kart içi bilmece: önündeki yapı Troya'nın hangi katmanına ait? Doğru katman höyüğün kesitinde işaretlenir. */
import { useState } from 'react';

/** Alttan üste; tarihler yaklaşıktır, kaynaklara göre değişir */
export const KATMANLAR = [
  { n: 'I', era: 'MÖ 3000–2550', renk: '#7a5a42' }, { n: 'II', era: 'MÖ 2550–2300', renk: '#8d6a4c' }, { n: 'III–V', era: 'MÖ 2300–1750', renk: '#9c7b5a' },
  { n: 'VI', era: 'MÖ 1750–1300', renk: '#a98e6a' }, { n: 'VII', era: 'MÖ 1300–950', renk: '#b39c78' }, { n: 'VIII', era: 'MÖ 700–85', renk: '#c1ad8b' }, { n: 'IX', era: 'MÖ 85 – MS 500', renk: '#cfbf9f' },
];
export type Kat = 'I' | 'II' | 'III–V' | 'VI' | 'VII' | 'VIII' | 'IX';

export function katman(dogru: Kat, secenek: Kat[]) {
  return function Katman() {
    const [sec, setSec] = useState<Kat | null>(null), bildi = sec === dogru;
    return (
      <div className="mt-2 rounded-2xl bg-black/5 p-3">
        <p className="text-sm font-semibold" aria-live="polite">{bildi ? `Doğru: Troya ${dogru}` : sec ? `Troya ${sec} değil, bir daha dene` : 'Bu yapı hangi katmana ait?'}</p>
        <div className="mt-2 flex gap-2">
          {secenek.map((k) => <button key={k} onClick={() => setSec(k)} disabled={bildi} aria-pressed={sec === k} className={`h-11 flex-1 rounded-xl text-sm font-semibold ring-1 ${bildi && k === dogru ? 'bg-[#3f6b4f] text-white ring-transparent' : 'bg-white ring-black/10'}`}>Troya {k}</button>)}
        </div>
        {bildi && (
          <ol className="mt-2 flex flex-col-reverse overflow-hidden rounded-md text-xs">
            {KATMANLAR.map((k) => <li key={k.n} className={`flex justify-between px-2 py-0.5 ${k.n === dogru ? 'font-bold text-white' : 'text-black/80'}`} style={{ background: k.n === dogru ? '#3f6b4f' : k.renk + '66' }}><span>Troya {k.n}</span><span>{k.era}</span></li>)}
          </ol>
        )}
      </div>
    );
  };
}
