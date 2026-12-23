import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NORMAL_PLAYABLES, PLAYABLES } from '../src/data/playables';
import { ziyaretAdi, ziyaretYaz, ziyaretleriAl } from '../src/app/lib/ziyaret';

const ortam = (host = 'miras.app', webdriver = false) => {
  const d = new Map<string, string>(), f = vi.fn(async (..._a: unknown[]) => new Response('{}'));
  vi.stubGlobal('sessionStorage', { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => d.set(k, v) });
  vi.stubGlobal('location', { hostname: host }); vi.stubGlobal('navigator', { webdriver }); vi.stubGlobal('fetch', f); return f;
};
afterEach(() => vi.unstubAllGlobals());
describe('ziyaret sayacı', () => {
  it('her yerin adı ayrı, kurala uygun ve zip oyunlarındaki adla aynı', () => {
    const kaynak = readFileSync('public/miras-ui/miras-ui.js', 'utf8').match(/function ziyaretAdi[^\n]+/)![0], zip = new Function(`${kaynak}; return ziyaretAdi;`)() as (y: string, s: string) => string;
    expect(new Set(NORMAL_PLAYABLES.map((p) => ziyaretAdi(p.path))).size).toBe(NORMAL_PLAYABLES.length);
    for (const p of PLAYABLES) { const [y, s = ''] = p.path.split('?'); expect(ziyaretAdi(p.path)).toMatch(/^[a-z0-9-]{2,80}$/); expect(zip(`/${y}`, `?${s}`)).toBe(ziyaretAdi(p.path)); }
  });
  it('bir yeri sekmede bir kez sayar; bilinmeyen adresi, geliştirme bilgisayarını ve robotu saymaz', async () => {
    let f = ortam(); await ziyaretYaz('/oyun/efes'); await ziyaretYaz('/oyun/efes'); await ziyaretYaz('/oyun/yok'); expect(f).toHaveBeenCalledTimes(1);
    f = ortam('localhost'); await ziyaretYaz('/oyun/efes'); expect(f).not.toHaveBeenCalled(); f = ortam('miras.app', true); await ziyaretYaz('/oyun/efes'); expect(f).not.toHaveBeenCalled();
  });
  it('VR sayısını asıl yere ekler, çoktan aza sıralar, bilinmeyen kaydı atar', async () => {
    const b = (ad: string, n: number, son: string) => ({ document: { name: `x/ziyaretler/${ad}`, fields: { sayi: { integerValue: String(n) }, son: { timestampValue: son } } } });
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify([b('oyun-efes', 5, '2026-12-23T10:00:00Z'), b('sahte', 99, '2026-12-23T10:00:00Z'), b('anit-ankara-anitkabir', 4, '2026-12-23T10:00:00Z'), b('anit-ankara-anitkabir-vr', 3, '2026-12-24T10:00:00Z')])));
    expect((await ziyaretleriAl(10, 'p')).map((z) => [z.p.id, z.sayi, z.son.getUTCDate()])).toEqual([['anitkabir', 7, 24], ['efes', 5, 23]]);
  });
});
