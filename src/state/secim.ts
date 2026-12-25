import type { Playable } from '../data/playables';

/** Yer seçme modu: görüş formu haritayı /3d/?sec=1 ile açar. Oyun başlamaz, seçilen yer üst sayfaya bildirilir (src/app/components/YerSec.tsx) */
export const SECIM = typeof window !== 'undefined' && window.parent !== window && new URLSearchParams(location.search).has('sec');
export const yerBildir = (p: Playable) => window.parent.postMessage({ type: 'miras:yer-sec', id: p.id }, location.origin);
