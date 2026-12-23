import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EN_AZ, EN_COK, EN_COK_AD, TURLER, denetle, gonder, yorumlariAl } from '../src/app/lib/gorus';

const G = { tur: TURLER[1], metin: ' Kapı açılmıyor ', ad: 'Ada', yer: 'Galata Kulesi', web: '' };
const cevapla = (kod: number, veri: unknown = {}) => { const f = vi.fn(async (..._a: unknown[]) => new Response(JSON.stringify(veri), { status: kod })); vi.stubGlobal('fetch', f); return f; };
afterEach(() => vi.unstubAllGlobals());
describe('ziyaretçi yorumları', () => {
  it('kısa ve uzun metni reddeder', () => { expect(denetle({ ...G, metin: '  a ' })).toMatch(/en az/); expect(denetle({ ...G, metin: 'a'.repeat(EN_COK + 1) })).toMatch(/En çok/); expect(denetle(G)).toBeNull(); });
  it('yorumu hemen görünecek şekilde yazar', async () => {
    const f = cevapla(200); expect(await gonder(G, 'p')).toBe('tamam'); const w = JSON.parse((f.mock.calls[0] as [string, { body: string }])[1].body).writes[0];
    expect(w.update.fields).toMatchObject({ metin: { stringValue: 'Kapı açılmıyor' }, onay: { booleanValue: true } }); expect(w.update.name).toMatch(/^projects\/p\/.*\/yorumlar\/\d{13}-\d+$/);
  });
  it('yalnız gerçek başarıda tamam der; proje yoksa kapalı', async () => { cevapla(403); expect(await gonder(G, 'p')).toBe('hata'); cevapla(429); expect(await gonder(G, 'p')).toBe('cok'); const f = cevapla(200); expect(await gonder(G, '')).toBe('kapali'); await gonder({ ...G, web: 'x' }, 'p'); expect(f).not.toHaveBeenCalled(); });
  it('yorumları okur, boş sonucu ve hatayı ayırır', async () => {
    cevapla(200, [{ readTime: 'x' }]); expect(await yorumlariAl('p')).toEqual([]); cevapla(403); await expect(yorumlariAl('p')).rejects.toThrow();
    cevapla(200, [{ document: { name: 'a/b/yorumlar/1', fields: { metin: { stringValue: 'Güzel' }, zaman: { timestampValue: '2026-12-23T10:00:00Z' } } } }]); expect((await yorumlariAl('p'))[0]).toMatchObject({ id: '1', metin: 'Güzel', ad: '' });
  });
  it('sunucu kuralları formdaki sınırlarla aynı', () => { const k = readFileSync('firestore.rules', 'utf8'); for (const t of TURLER) expect(k).toContain(`'${t}'`); expect(k).toContain(`metin.size() >= ${EN_AZ}`); expect(k).toContain(`metin.size() <= ${EN_COK}`); expect(k).toContain(`ad.size() <= ${EN_COK_AD}`); });
});

describe('görüş daveti', () => {
  it('oyunun adresinden doğru yeri bulur', async () => {
    const { oyunBul, gorusAdresi } = await import('../src/app/lib/sonOyun'), { NORMAL_PLAYABLES } = await import('../src/data/playables');
    for (const p of NORMAL_PLAYABLES) expect(oyunBul('/' + p.path)?.id, p.path).toBe(p.id);
    expect(oyunBul('/bergama/')?.path).toBe('bergama/index.html'); expect(gorusAdresi('/yok')).toBe('/gorus'); expect(oyunBul('')).toBeUndefined();
  });
});
