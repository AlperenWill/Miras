import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { Yayilim } from '../src/app/games/shared/insan/yayilim';
import { yerlestir } from '../src/app/games/shared/insan/yerlestir';
import { konum, yeniDurum } from '../src/app/games/galata/insan/kisi';
import { PLAYABLES } from '../src/data/playables';

// oyunlardaki gibi gövde payı 0,35 m; 40 × 40 m alan, ortasından duvar geçer (kapısı z 0'da)
const acik = (x: number, z: number, pay = 0) => Math.abs(x) < 20 - pay && Math.abs(z) < 20 - pay && !(Math.abs(x - 6) < 0.4 + pay && Math.abs(z) > 1.5 - pay);
const kur = () => { const Y = new Yayilim([0, 0, 0], (p, x, z) => { for (let i = 1; i <= 20; i++) if (!acik(p[0] + ((x - p[0]) * i) / 20, p[1] + ((z - p[1]) * i) / 20, 0.35)) return null; return 0; }); while (!Y.ilerle(() => true)); return Y; };
describe('ziyaretçiler', () => {
  it('kişiler yürünebilir alandan çıkmaz ve duvardan geçmez', () => {
    const L = yerlestir(kur(), { x: 0, z: 0 }, [{ x: 12, y: 1, z: 8 }, { x: -10, y: 1, z: -8 }, { x: 2, y: 1, z: 14 }], 'medium'), o = yeniDurum(); expect(L.length).toBeGreaterThan(3);
    for (const k of L) for (let t = 0; t < 240; t += 0.25) { konum(k, t, o); if (!acik(o.x, o.z)) throw new Error(`${o.x.toFixed(2)},${o.z.toFixed(2)} t=${t}`); }
  });
  it('herkes hareket eder: poz değiştirir ya da yürür', () => {
    const o = yeniDurum(); for (const k of yerlestir(kur(), { x: 0, z: 0 }, [], 'medium')) { const g = new Set<string>(); let yol = 0, x = NaN, z = 0; for (let t = 0; t < 200; t += 0.5) { konum(k, t, o); g.add(o.klip); if (x === x) yol += Math.hypot(o.x - x, o.z - z); x = o.x; z = o.z; } expect(g.size).toBeGreaterThan(1); expect(yol).toBeGreaterThan(3); }
  });
  it('oyunlar arasında aynı kişiler yinelenmez', () => {
    const Y = kur(), ilk = new Set(Array.from({ length: 12 }, (_, i) => { const k = yerlestir(Y, { x: 0, z: 0 }, [], 'low', `/oyun/yer${i}`)[0]; return `${k.tip}-${k.renk.join()}`; })); expect(ilk.size).toBeGreaterThan(9);
  });
  it('three.js kullanan her paketli oyun ziyaretçi betiğini yükler', () => {
    expect(existsSync('public/miras-insan/insan.js')).toBe(true);
    for (const p of PLAYABLES.filter((q) => q.kind === 'static' && !q.path.startsWith('kusadasi') && !q.path.startsWith('sanliurfa-vr'))) expect(readFileSync(`public/${p.path.split('?')[0]}`, 'utf8'), p.id).toContain('miras-insan/insan.js');
  });
});
