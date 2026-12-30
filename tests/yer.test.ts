/** Ortak "yer" motorunu kullanan her oyun: dosyaları tam mı, her durağa başlangıçtan yürüyerek ulaşılıyor mu? */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { Nav } from '../src/app/games/shared/yer/nav';
import type { Yer } from '../src/app/games/shared/yer/tur';

const kayit = [...readFileSync('src/app/pages/YerPage.tsx', 'utf8').matchAll(/^ {2}'([a-z-]+)': oyun\(\(\) => import\('\.\.\/(games\/[a-z-]+\/yer)'\)/gm)].map((m) => [m[1], m[2]] as const);
const moduller = import.meta.glob<{ default: Yer }>('../src/app/games/*/yer.ts');

/** Başlangıçtan yürünerek varılan hücreler: "i,j,kat yüksekliği" */
function erisim(nav: Nav, bas: number[]) {
  const { x0, z0, s, w, h } = nav.b, b = nav.yakin(bas[0], bas[2], bas[1], 2)!, i0 = Math.floor((b[0] - x0) / s), j0 = Math.floor((b[1] - z0) / s);
  const goz = (i: number, j: number, y: number) => nav.at(x0 + (i + 0.5) * s, z0 + (j + 0.5) * s, y, 0.5), g = new Map<number, number[]>(), q: [number, number, number][] = [[i0, j0, b[2]]];
  while (q.length) {
    const [i, j, y] = q.pop()!, k = j * w + i, v = g.get(k); if (v?.some((a) => Math.abs(a - y) < 0.05)) continue; if (v) v.push(y); else g.set(k, [y]);
    for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, t = j + c; if (u < 0 || t < 0 || u >= w || t >= h) continue; const n = goz(u, t, y); if (n !== null) q.push([u, t, n]); }
  }
  return (x: number, z: number, y: number | undefined, R: number) => { const n = Math.ceil(R / s), ci = Math.floor((x - x0) / s), cj = Math.floor((z - z0) / s); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * s <= R && g.get((cj + j) * w + ci + i)?.some((a) => y === undefined || Math.abs(a - y) < 2.2)) return true; return false; };
}

describe('yer oyunları', () => {
  it('kayıt listesi okunuyor', () => expect(kayit.length).toBeGreaterThan(25));
  it.each(kayit)('%s', async (id, yol) => {
    const yer = (await moduller[`../src/app/${yol}.ts`]()).default, kok = `public/yer/${id}/`; expect(yer.id).toBe(id);
    const J = JSON.parse(readFileSync(`${kok}yer.json`, 'utf8')); for (const ad of J.isikli) { expect(existsSync(`${kok}${ad}.glb`), ad).toBe(true); expect(existsSync(`${kok}${ad}-isik.webp`), `${ad} ışığı`).toBe(true); }
    for (const ad of J.uzak) expect(existsSync(`${kok}${ad}.glb`), ad).toBe(true);
    const nav = new Nav(new Uint8Array(readFileSync(`${kok}nav.bin`))), var_ = erisim(nav, J.bas);
    expect(new Set(yer.duraklar.map((d) => d.id)).size).toBe(yer.duraklar.length); expect(yer.duraklar.length).toBeGreaterThanOrEqual(6);
    for (const d of yer.duraklar) { expect.soft(var_(d.at[0], d.at[1], d.y, d.reach), `${id}: ${d.id}`).toBe(true); expect(d.source.url, d.id).toMatch(/^https?:\/\//); expect(d.text.length, d.id).toBeGreaterThan(40); }
    for (const [k, f] of Object.entries(yer.foto)) if (f) { expect(existsSync(`public/foto/${f.file}`), k).toBe(true); expect(f.license, k).toBeTruthy(); }
  });
});
