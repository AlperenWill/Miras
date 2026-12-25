import { create } from 'zustand';
import { NORMAL_PLAYABLES, PLAYABLES, type Playable } from '../data/playables';
import { REGION_OF_PROVINCE } from '../data/regions';
import { SECIM } from './secim';

const KEY = 'miras-vr-mod';
const read = () => { if (SECIM) return false; try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };

/** Haritadaki VR modu: açıkken yalnızca `vrOnly` (VR'a özel) oyunlar görünür. Oyundan dönünce korunur (sessionStorage). */
export const useVrMode = create<{ on: boolean; toggle: () => void }>()((set, get) => ({
  on: read(),
  toggle: () => {
    const on = !get().on;
    try { sessionStorage.setItem(KEY, on ? '1' : '0'); } catch { /* yok say */ }
    set({ on });
  },
}));

export interface Visible {
  list: Playable[];
  byId: Map<string, Playable>;
  provinces: Set<string>;
  regions: Set<string>;
  inProvince: (p: string) => Playable[];
}

const build = (list: Playable[]): Visible => ({
  list,
  byId: new Map(list.map((p) => [p.id, p])),
  provinces: new Set(list.map((p) => p.province)),
  regions: new Set(list.map((p) => REGION_OF_PROVINCE[p.province])),
  inProvince: (prov) => list.filter((p) => p.province === prov),
});

const ALL = build(NORMAL_PLAYABLES);   // VR'a özel sürümler normal haritada yok
const VR = build(PLAYABLES.filter((p) => p.vrOnly));   // VR modu: yalnızca VR'a özel oyunlar

export const visibleFor = (vr: boolean) => (vr ? VR : ALL);
export const useVisible = () => visibleFor(useVrMode((s) => s.on));
