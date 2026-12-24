/** Ziyaretçiler: kıyıda balıkları izleyenler, gezen aileler, avluda oturanlar */
import type { Walker } from '../shared/Crowd';
import { blocked, type V2 } from './site';
const south: V2[] = [[18, 26.6], [46, 29.4], [74, 32.4], [94, 34]], east: V2[] = [[107, -12], [107.5, 14], [104, 32], [101, 52]], park: V2[] = [[-4, 34], [-24, 52], [-34, 61]];
const L: Walker[] = [
  { id: 'k1', at: [33.4, 24.6], yaw: 0, act: 'gaze', target: [33, -0.4, 19], tip: 0, giysi: { ust: 0xe8e2d6, alt: 0x3f4a5a, sac: 0x2b1d14 } },
  { id: 'k2', at: [34.6, 24.9], yaw: 0, act: 'photo', target: [38, 0, 17], tip: 3, giysi: { ust: 0x6c5a86, aksan: 0xe7ddea } },
  { id: 'k3', at: [66, 28.6], yaw: 0, act: 'photo', target: [66, 6, 5], tip: 4, giysi: { ust: 0x2f6f8f, alt: 0x2f2c2b, sac: 0x17110d } },
  { id: 'k4', at: [53, 27], yaw: 0, talk: true, tip: 1, giysi: { ust: 0xa33f35, alt: 0x3b4152, sac: 0x1c1410 } },
  { id: 'k5', at: [54.2, 26.9], yaw: 0, talk: true, tip: 7, giysi: { ust: 0x2f5d57, aksan: 0xf2efe6 } },
  { id: 'y1', at: south[0], yaw: 0, path: [...south, ...[...south].reverse().slice(1, -1)], group: 'a', tip: 8, giysi: { ust: 0x5b7b57, alt: 0x4c4136, sac: 0x1f1510 }, speed: 0.9 },
  { id: 'y2', at: [18, 27.7], yaw: 0, path: [...south, ...[...south].reverse().slice(1, -1)].map(([x, z]): V2 => [x, z + 1.1]), group: 'a', tip: 3, giysi: { ust: 0x7a4b5c, aksan: 0xd9c7e4 }, speed: 0.9 },
  { id: 'd1', at: east[0], yaw: 0, path: [...east, ...[...east].reverse().slice(1, -1)], tip: 0, giysi: { ust: 0xd8d3c6, alt: 0x31343c, sac: 0x2a2019 }, speed: 1.05 },
  { id: 'd2', at: [111.5, 4], yaw: 1.4, talk: true, tip: 4, giysi: { ust: 0x394f73, alt: 0x26272b, sac: 0x120d0a } },
  { id: 'd3', at: [112.7, 4.4], yaw: -1.6, talk: true, tip: 1, giysi: { ust: 0xc7a24a, alt: 0x4a4038, sac: 0x241811 } },
  { id: 'p1', at: park[0], yaw: 0, path: [...park, park[1]], tip: 3, giysi: { ust: 0x3f4f74, aksan: 0xefe7da }, speed: 0.8 },
  { id: 'h1', at: [-24, 9.4], yaw: 2.8, act: 'gaze', target: [-20, -0.4, 4], tip: 8, giysi: { ust: 0xf0eee8, alt: 0x2d3340, sac: 0x7a7672 } },
  { id: 'a1', at: [25.6, 122], yaw: -1.5, act: 'gaze', target: [34, 0, 120], tip: 0, giysi: { ust: 0x7f3540, alt: 0x2f3440, sac: 0x20150f } },
  { id: 'a2', at: [40, 133], yaw: 0, talk: true, tip: 7, giysi: { ust: 0x7c6a45, aksan: 0xe5e0d2 } },
  { id: 'a3', at: [41.2, 133.1], yaw: 0, talk: true, tip: 4, giysi: { ust: 0x486a4a, alt: 0x3a3530, sac: 0x18100b } },
  { id: 'm1', at: [63.5, -15.5], yaw: -1, act: 'photo', target: [71, 5, -21], tip: 1, giysi: { ust: 0xc9c2b2, alt: 0x3c4250, sac: 0x2b1f17 } },
];
export const PEOPLE = L.filter((w) => !blocked(w.at[0], w.at[1], 0.2) && (w.path ?? []).every(([x, z]) => !blocked(x, z, 0.2)));
