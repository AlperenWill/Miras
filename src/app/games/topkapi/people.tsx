/**
 * Topkapı — kalabalık: avluda, Divan'da, Harem'de ve Hazine'de duran, konuşan ve yürüyen kişiler. Gövdeler sitenin ortak insan modelleridir;
 * giysiler günümüz giysisidir, dönem kıyafeti canlandırması değildir. Düşük kademede "minTier" kişiler eklenmez.
 */
import { useMemo } from 'react';
import type { Kiyafet } from '../shared/insan/rehber';
import { Crowd } from '../shared/Crowd';
import { EXTRAS, type Role, type Zone } from './world';

/** Role uygun gövdeler (galata/insan/kisi.ts TIPLER) ve giysi rengi */
const ROLE: Record<Role, { tip: number[]; giysi?: Kiyafet }> = {
  muhafiz: { tip: [4], giysi: { ust: 0x23262e, alt: 0x23262e, ayak: 0x1b1b1d } }, vezir: { tip: [6, 1, 4] }, hizmetkar: { tip: [0, 8, 1] }, asci: { tip: [1, 0], giysi: { ust: 0xefe8da } },
  hanim: { tip: [9, 3, 5] }, aga: { tip: [4] }, katip: { tip: [1, 6] },
};
/** Herkes baştan kurulur, yalnızca bulunulan bölgedekiler çizilir: kapıdan geçince model yeniden yüklenmez */
export function Extras({ zone, low, player }: { zone: Zone; low: boolean; player: React.MutableRefObject<{ x: number; z: number }> }) {
  const list = useMemo(() => EXTRAS.filter((e) => !low || !e.minTier).map((e, i) => { const { tip, giysi } = ROLE[e.role]; return { ...e, tip: tip[i % tip.length], giysi }; }), [low]);
  return <Crowd list={list} player={player} cull={(e) => e.zone === zone} />;
}
