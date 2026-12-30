import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NORMAL_PLAYABLES, PLAYABLES } from '../src/data/playables';
import { basHarf } from '../src/app/lib/gorus';
import { AD_EN_COK, AD_EN_AZ, adDenetle, aktifGezgin, cikis, girisAd, kuyrukGonder, sade, yerBul, ziyaretYaz } from '../src/app/lib/gezgin';

const depo = () => { const d = new Map<string, string>(); return { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => { d.set(k, v); } }; };
const cevapla = (kod: number) => { const f = vi.fn(async (..._a: unknown[]) => new Response(JSON.stringify({ name: 'x', fields: {} }), { status: kod })); vi.stubGlobal('fetch', f); return f; };
beforeEach(() => { vi.stubGlobal('localStorage', depo()); vi.stubGlobal('sessionStorage', depo()); });
afterEach(() => vi.unstubAllGlobals());
describe('gezginler', () => {
  it('ad kuralları ve aynı sayılan adlar', () => {
    expect(['Işık', 'ISIK', 'ışık', 'İSİK'].map(sade)).toEqual(Array(4).fill('isik'));
    expect(adDenetle('Ayşe_1')).toBeNull(); expect(adDenetle('a'.repeat(AD_EN_COK))).toBeNull(); for (const k of ['ab', 'a'.repeat(AD_EN_COK + 1), 'a b c', '<b>x', 'Admin', 'yönetici']) expect(adDenetle(k), k).toBeTruthy();
  });
  it('baş harfi büyütür, kimlik değişmez', async () => {
    expect(['ayşe', 'ışık', 'ibrahim', 'ali_can', 'ayşe nur', 'McX', '1a'].map(basHarf)).toEqual(['Ayşe', 'Işık', 'İbrahim', 'Ali_Can', 'Ayşe Nur', 'McX', '1a']);
    for (const a of ['ışık', 'ibrahim', 'çağla-su']) expect(sade(basHarf(a))).toBe(sade(a));
    const f = cevapla(200); await girisAd('ibrahim', 'p'); expect(aktifGezgin()?.ad).toBe('İbrahim'); expect((f.mock.calls[0] as [string, { body: string }])[1].body).toContain('"stringValue":"İbrahim"');
  });
  it('her yerin adresini bulur, VR sürümünü asıl yere bağlar; kimlikler kurala uyar', () => {
    for (const p of NORMAL_PLAYABLES) { expect(yerBul('/' + p.path)?.id).toBe(p.id); expect(p.id).toMatch(/^[a-z0-9-]{2,60}$/); }
    for (const p of PLAYABLES.filter((q) => q.vrOnly)) expect(yerBul('/' + p.path)?.id).toBe(p.id.replace(/-vr$/, ''));
    expect(yerBul('/afyon-kalesi/')?.id).toBe('afyon-kalesi'); expect(yerBul('/yok')).toBeUndefined();
  });
  it('dolu adı söyler ve iz bırakmaz; kendi adıyla yeniden girer', async () => {
    cevapla(409); expect(await girisAd('Ada', 'p')).toBe('dolu'); expect(localStorage.getItem('miras-gezgin')).toContain('"adlar":{}');
    cevapla(200); expect(await girisAd('Ada', 'p')).toBe('tamam'); cikis(); expect(aktifGezgin()).toBeUndefined();
    const f = cevapla(500); expect(await girisAd('ada', 'p')).toBe('tamam'); expect(f).not.toHaveBeenCalled(); expect(aktifGezgin()?.ad).toBe('Ada');
  });
  it('giriş yoksa sayım yapmaz; aynı sekmede bir kez yazar; ağ hatasında kuyrukta tutar', async () => {
    let f = cevapla(200); await ziyaretYaz('/oyun/efes'); expect(f).not.toHaveBeenCalled(); await girisAd('Ada', 'p');
    f = cevapla(500); await ziyaretYaz('/oyun/efes'); expect(localStorage.getItem('miras-ziyaret-kuyruk')).toContain('/oyun/efes');
    f = cevapla(200); await kuyrukGonder(); expect(f).toHaveBeenCalledTimes(2); await ziyaretYaz('/oyun/efes'); expect(f).toHaveBeenCalledTimes(2);
  });
  it('sunucu kuralları koddakiyle aynı', () => { const k = readFileSync('firestore.rules', 'utf8'); expect(k).toContain(`{${AD_EN_AZ},${AD_EN_COK}}$'`); expect(k).toContain("['yonetici', 'admin', 'miras']"); });
});
