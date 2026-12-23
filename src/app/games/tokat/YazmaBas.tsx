/** Baskı tezgâhındaki etkinlik: kalıp seç, bez üstüne bas (karakalem), sonra içini boya (elvan). Serbesttir; doğru ya da yanlış yoktur. Motifler temsilîdir. */
import { useState } from 'react';

const donme = (n: number, f: (i: number) => JSX.Element) => Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${(360 / n) * i})`}>{f(i)}</g>);
const MOTIF = {
  gul: { ad: 'Gül', ciz: (d: string) => <>{donme(8, () => <path d="M0-14C-13-24-11-42 0-44 11-42 13-24 0-14Z" fill={d} />)}{donme(5, () => <path d="M0-4C-9-10-8-20 0-21 8-20 9-10 0-4Z" fill={d} />)}<circle r="5" fill="#241c18" /></> },
  nar: { ad: 'Nar', ciz: (d: string) => <><path d="M0-24C22-24 32-8 28 10 24 28 12 36 0 36S-24 28-28 10C-32-8-22-24 0-24Z" fill={d} /><path d="M-10-24-14-42-4-32 0-44 4-32 14-42 10-24Z" fill={d} /><path d="M0-14C10-8 12 14 0 28-12 14-10-8 0-14Z" fill="#fff6" />{[-6, 4, 14].map((y) => <circle key={y} cy={y} r="3" fill="#241c18" />)}</> },
  yaprak: { ad: 'Yaprak', ciz: (d: string) => <>{donme(4, () => <><path d="M0-6C-16-18-14-38 0-46 14-38 16-18 0-6Z" fill={d} /><path d="M0-8V-40M0-18l-7-6M0-18l7-6M0-28l-6-5M0-28l6-5" fill="none" /></>)}<circle r="6" fill={d} /></> },
};
type M = keyof typeof MOTIF;
const RENK = [['#b2322b', 'Kırmızı'], ['#dba63c', 'Sarı'], ['#2b3f70', 'Lacivert'], ['#3f7a43', 'Yeşil']] as const;
const BOS = '#efe6d2';
const Desen = ({ m, renk }: { m: M; renk: string }) => <g stroke="#241c18" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">{MOTIF[m].ciz(renk)}</g>;

export default function YazmaBas() {
  const [bez, setBez] = useState<({ m: M; renk: string } | null)[]>(() => Array(9).fill(null)), [alet, setAlet] = useState<M | string>('gul');
  const kalip = alet in MOTIF, dolu = bez.filter(Boolean).length, boyali = bez.filter((b) => b && b.renk !== BOS).length;
  const uygula = (i: number) => setBez((B) => B.map((b, j) => (j !== i ? b : kalip ? { m: alet as M, renk: BOS } : b && { ...b, renk: alet })));
  const dugme = (k: string, ad: string, ic: JSX.Element) => (
    <button key={k} onClick={() => setAlet(k)} aria-label={ad} aria-pressed={alet === k} className={`grid h-12 w-12 place-items-center rounded-xl bg-white ring-2 ${alet === k ? 'ring-[#a8322c]' : 'ring-black/10'}`}>{ic}</button>
  );
  return (
    <div className="mt-2 rounded-2xl bg-black/5 p-3">
      <p className="text-sm font-semibold" aria-live="polite">{dolu < 9 && kalip ? 'Kalıbı seç, beze bas: önce karakalem' : boyali < 9 ? 'Boyayı seç, motiflerin içini doldur: elvan' : 'Yazman hazır, ipe asılabilir'}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {(Object.keys(MOTIF) as M[]).map((m) => dugme(m, `${MOTIF[m].ad} kalıbı`, <svg viewBox="-50 -50 100 100" className="h-9 w-9"><Desen m={m} renk="#a87a4c" /></svg>))}
        {RENK.map(([r, ad]) => dugme(r, `${ad} boya`, <span className="h-7 w-7 rounded-full" style={{ background: r }} />))}
      </div>
      <svg viewBox="0 0 340 340" className="mx-auto mt-3 w-full max-w-[300px] touch-manipulation rounded-md">
        <rect width="340" height="340" fill={BOS} /><rect x="9" y="9" width="322" height="322" fill="none" stroke="#241c18" strokeWidth="5" /><rect x="17" y="17" width="306" height="306" fill="none" stroke="#a8322c" strokeWidth="3" strokeDasharray="8 5" />
        {bez.map((b, i) => (
          <g key={i} transform={`translate(${70 + (i % 3) * 100} ${70 + Math.floor(i / 3) * 100})`} onClick={() => uygula(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); uygula(i); } }} role="button" tabIndex={0} aria-label={`${i + 1}. göz: ${b ? MOTIF[b.m].ad : 'boş'}`} style={{ cursor: 'pointer' }}>
            <rect x="-49" y="-49" width="98" height="98" fill="transparent" />{b ? <Desen {...b} /> : <circle r="4" fill="#241c18" opacity={0.25} />}
          </g>
        ))}
      </svg>
      {dolu > 0 && <button onClick={() => setBez(Array(9).fill(null))} className="mt-2 h-9 rounded-full bg-white px-3.5 text-xs font-semibold ring-1 ring-black/10">Yeni bez ser</button>}
    </div>
  );
}
