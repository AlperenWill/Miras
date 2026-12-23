import { afterEach, describe, expect, it, vi } from 'vitest';
import { TURLER, denetle, gonder } from '../src/app/lib/gorus';

const put = vi.fn(async (..._a: unknown[]) => ({})); vi.mock('@vercel/blob', () => ({ put: (...a: unknown[]) => put(...a) }));
// @ts-expect-error sunucu ucu düz JavaScript
import { POST } from '../api/gorus.js';
const G = { tur: TURLER[1], metin: 'Kapı açılmıyor', ad: 'Ada', yer: 'Galata Kulesi', web: '' };
let ip = 0; const iste = (g: unknown, h: Record<string, string> = {}): Promise<Response> => POST(new Request('https://ornek.test/api/gorus', { method: 'POST', body: typeof g === 'string' ? g : JSON.stringify(g), headers: { 'x-forwarded-for': `10.0.0.${++ip}`, ...h } }));

afterEach(() => { put.mockClear(); vi.unstubAllGlobals(); });
describe('görüş formu', () => {
  it('kısa ve uzun metni reddeder', () => { expect(denetle({ ...G, metin: '  a ' })).toMatch(/en az/); expect(denetle({ ...G, metin: 'a'.repeat(2001) })).toMatch(/En çok/); expect(denetle(G)).toBeNull(); });
  it('uç görüşü özel depoya yazar, IP yazmaz', async () => { const r = await iste(G); expect(r.status).toBe(200); const [ad, govde, o] = put.mock.calls[0] as [string, string, { access: string }]; expect(ad).toMatch(/^gorus\//); expect(o.access).toBe('private'); expect(JSON.parse(govde)).toMatchObject({ tur: 'Hata', metin: G.metin, ad: 'Ada' }); expect(govde).not.toContain('10.0.0'); });
  it('bozuk, boş, yabancı kaynaklı ve bot iletileri kaydetmez', async () => { expect((await iste('{')).status).toBe(400); expect((await iste('null')).status).toBe(400); expect((await iste({ ...G, metin: ' ' })).status).toBe(400); expect((await iste(G, { origin: 'https://baska.test' })).status).toBe(403); expect((await iste({ ...G, web: 'x' })).status).toBe(200); expect((await iste('x'.repeat(20000))).status).toBe(413); expect(put).not.toHaveBeenCalled(); });
  it('aynı adresten arka arkaya gelenleri sınırlar', async () => { const h = { 'x-forwarded-for': '9.9.9.9' }; for (let i = 0; i < 5; i++) expect((await iste(G, h)).status).toBe(200); expect((await iste(G, h)).status).toBe(429); });
  it('depo yoksa 503 döner ve form başarı göstermez', async () => { put.mockRejectedValueOnce(new Error('No token found')); const r = await iste(G); expect(r.status).toBe(503); vi.stubGlobal('fetch', async () => r); expect(await gonder(G)).toBe('kapali'); vi.stubGlobal('fetch', async () => new Response('<html>', { headers: { 'content-type': 'text/html' } })); expect(await gonder(G)).toBe('kapali'); });
});

describe('görüş daveti', () => {
  it('oyunun adresinden doğru yeri bulur', async () => {
    const { oyunBul, gorusAdresi } = await import('../src/app/lib/sonOyun'), { NORMAL_PLAYABLES } = await import('../src/data/playables');
    for (const p of NORMAL_PLAYABLES) expect(oyunBul('/' + p.path)?.id, p.path).toBe(p.id);
    expect(oyunBul('/bergama/')?.path).toBe('bergama/index.html'); expect(gorusAdresi('/yok')).toBe('/gorus'); expect(oyunBul('')).toBeUndefined();
  });
});
