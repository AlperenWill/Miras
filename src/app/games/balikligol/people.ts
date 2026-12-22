/** Ziyaretçiler: kıyıda balıkları izleyenler, gezen aileler, avluda oturanlar */
import type { Walker } from '../shared/Crowd';
import type { Palette } from '../kiz-kulesi/NPCController';
import { blocked, type V2 } from './site';
const P = (top: string, pants: string, hair: string, skin = '#d9a47c', extra: Partial<Palette> = {}): Palette => ({ skin, hair, top, pants, shoes: '#3b332c', ...extra });
const YAZMA = (c: string, dress: string): Palette => P(dress, dress, '#2a1d16', '#dcae88', { kaftan: dress, sash: dress, trim: dress, hat: 'yemeni', hatColor: c });
const south: V2[] = [[18, 26.6], [46, 29.4], [74, 32.4], [94, 34]], east: V2[] = [[107, -12], [107.5, 14], [104, 32], [101, 52]], park: V2[] = [[-4, 34], [-24, 52], [-34, 61]];
const L: Walker[] = [
  { id: 'k1', at: [33.4, 24.6], yaw: 0, act: 'gaze', target: [33, -0.4, 19], palette: P('#e8e2d6', '#3f4a5a', '#2b1d14') },
  { id: 'k2', at: [34.6, 24.9], yaw: 0, act: 'photo', target: [38, 0, 17], palette: YAZMA('#e7ddea', '#6c5a86') },
  { id: 'k3', at: [66, 28.6], yaw: 0, act: 'photo', target: [66, 6, 5], palette: P('#2f6f8f', '#2f2c2b', '#17110d') },
  { id: 'k4', at: [53, 27], yaw: 0, talk: true, palette: P('#a33f35', '#3b4152', '#1c1410') },
  { id: 'k5', at: [54.2, 26.9], yaw: 0, talk: true, palette: YAZMA('#f2efe6', '#2f5d57') },
  { id: 'y1', at: south[0], yaw: 0, path: [...south, ...[...south].reverse().slice(1, -1)], group: 'a', palette: P('#5b7b57', '#4c4136', '#1f1510'), speed: 0.9 },
  { id: 'y2', at: [18, 27.7], yaw: 0, path: [...south, ...[...south].reverse().slice(1, -1)].map(([x, z]): V2 => [x, z + 1.1]), group: 'a', palette: YAZMA('#d9c7e4', '#7a4b5c'), speed: 0.9 },
  { id: 'd1', at: east[0], yaw: 0, path: [...east, ...[...east].reverse().slice(1, -1)], palette: P('#d8d3c6', '#31343c', '#2a2019'), speed: 1.05 },
  { id: 'd2', at: [111.5, 4], yaw: 1.4, talk: true, palette: P('#394f73', '#26272b', '#120d0a') },
  { id: 'd3', at: [112.7, 4.4], yaw: -1.6, talk: true, palette: P('#c7a24a', '#4a4038', '#241811') },
  { id: 'p1', at: park[0], yaw: 0, path: [...park, park[1]], palette: YAZMA('#efe7da', '#3f4f74'), speed: 0.8 },
  { id: 'h1', at: [-24, 9.4], yaw: 2.8, act: 'gaze', target: [-20, -0.4, 4], palette: P('#f0eee8', '#2d3340', '#7a7672') },
  { id: 'a1', at: [25.6, 122], yaw: -1.5, act: 'gaze', target: [34, 0, 120], palette: P('#7f3540', '#2f3440', '#20150f') },
  { id: 'a2', at: [40, 133], yaw: 0, talk: true, palette: YAZMA('#e5e0d2', '#7c6a45') },
  { id: 'a3', at: [41.2, 133.1], yaw: 0, talk: true, palette: P('#486a4a', '#3a3530', '#18100b') },
  { id: 'm1', at: [63.5, -15.5], yaw: -1, act: 'photo', target: [71, 5, -21], palette: P('#c9c2b2', '#3c4250', '#2b1f17') },
];
export const PEOPLE = L.filter((w) => !blocked(w.at[0], w.at[1], 0.2) && (w.path ?? []).every(([x, z]) => !blocked(x, z, 0.2)));
