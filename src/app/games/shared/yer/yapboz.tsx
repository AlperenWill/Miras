/** Kart içi etkinlik: parçaları karışmış bir resmi (mozaik, çini, duvar resmi) iki parçayı yer değiştirerek onarma */
import { useState } from 'react';

const KOK = `${import.meta.env.BASE_URL}yer/`;

/** 0…n-1 sırasının hiçbir parçası yerinde kalmayan karışığı */
export function karistir(n: number, r: () => number = Math.random): number[] {
  const D = Array.from({ length: n }, (_, i) => i);
  // Sattolo: tek çevrim, bu yüzden her parça yerinden oynar
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * i); [D[i], D[j]] = [D[j], D[i]]; }
  return D;
}
export const degistir = (D: number[], a: number, b: number) => D.map((v, i) => (i === a ? D[b] : i === b ? D[a] : v));

export function yapboz({ resim, kol, sat, oran, soru, son }: { /** public/yer/ altındaki dosya */ resim: string; kol: number; sat: number; /** en / boy */ oran: number; soru: string; son: string }) {
  return function Yapboz() {
    const [D, setD] = useState(() => karistir(kol * sat)), [sec, setSec] = useState<number | null>(null), bitti = D.every((v, i) => v === i);
    const dokun = (i: number) => { if (bitti) return; if (sec === null) setSec(i); else { if (sec !== i) setD(degistir(D, sec, i)); setSec(null); } };
    return (
      <div className="mt-2 rounded-2xl bg-black/5 p-3">
        <p className="text-sm font-semibold" aria-live="polite">{bitti ? son : soru}</p>
        <div className={`mt-2 grid overflow-hidden rounded-md ${bitti ? '' : 'gap-0.5'}`} style={{ gridTemplateColumns: `repeat(${kol}, 1fr)`, aspectRatio: oran }}>
          {D.map((v, i) => (
            <button key={i} onClick={() => dokun(i)} disabled={bitti} aria-label={`${i + 1}. yer${v === i ? ', doğru' : ''}`} aria-pressed={sec === i} className={`relative min-h-0 min-w-0 ${sec === i ? 'z-10 ring-4 ring-[#1f1b17]' : ''}`}
              style={{ backgroundImage: `url(${KOK}${resim})`, backgroundSize: `${kol * 100}% ${sat * 100}%`, backgroundPosition: `${((v % kol) / Math.max(1, kol - 1)) * 100}% ${(Math.floor(v / kol) / Math.max(1, sat - 1)) * 100}%` }} />
          ))}
        </div>
      </div>
    );
  };
}
