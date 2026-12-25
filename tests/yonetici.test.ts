import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NORMAL_PLAYABLES } from '../src/data/playables';
import { ORAN, YONETICI_OTURUM, cikis, yeterli } from '../src/app/lib/gezgin';
import { KURUCU, oturumAc, yetkiYaz, yoneticiMi } from '../src/app/lib/yonetici';

const depo = new Map<string, string>();
const gir = (ad: string) => depo.set('miras-gezgin', JSON.stringify({ aktif: ad.toLowerCase(), adlar: { [ad.toLowerCase()]: { ad, anahtar: 'a'.repeat(48) } } }));
type Cagri = { adres: string; govde: string; baslik: Record<string, string> };
/** Adresin bir parçasına göre sahte cevap */
const ag = (kurallar: [string, number, unknown?][]) => {
  const l: Cagri[] = [];
  vi.stubGlobal('fetch', async (adres: string, o: { body?: unknown; headers?: Record<string, string> } = {}) => { l.push({ adres, govde: String(o.body ?? ''), baslik: o.headers ?? {} }); const k = kurallar.find(([p]) => adres.includes(p)); return new Response(JSON.stringify(k?.[2] ?? {}), { status: k?.[1] ?? 500 }); });
  return l;
};
beforeEach(() => { depo.clear(); vi.stubGlobal('localStorage', { getItem: (k: string) => depo.get(k) ?? null, setItem: (k: string, v: string) => { depo.set(k, v); }, removeItem: (k: string) => { depo.delete(k); } }); });
afterEach(() => vi.unstubAllGlobals());

describe('yönetici oturumu', () => {
  it('giriş yapmayana ve yetkisize hiç oturum açmaz', async () => {
    let l = ag([]); expect(await oturumAc('p')).toEqual({ hata: 'yetkisiz' }); expect(l).toHaveLength(0);
    gir('Ayse'); l = ag([['/yoneticiler/ayse', 404]]); expect(await oturumAc('p')).toEqual({ hata: 'yetkisiz' }); expect(l).toHaveLength(1);
  });
  it('kurucu şifresiz girer: anahtarını kanıtlar, anahtarın kendisini göndermez; sonraki açılışta kimliği yeniler', async () => {
    gir('AlperenWL'); let l = ag([['accounts:signUp', 200, { idToken: 'b1', refreshToken: 'y1', localId: 'u1' }], [':commit', 200]]);
    expect(await oturumAc('p')).toEqual({ belge: 'b1', kurucu: true }); const c = l.at(-1)!, w = JSON.parse(c.govde).writes;
    expect(c.baslik.Authorization).toBe('Bearer b1'); expect(w[0].update.name).toMatch(/gezgin_anahtar\/alperenwl$/); expect(w[1].update).toMatchObject({ name: expect.stringMatching(/yonetici_oturum\/u1$/), fields: { gezgin: { stringValue: KURUCU } } }); expect(c.govde).not.toContain('a'.repeat(48));
    l = ag([['token?', 200, { id_token: 'b2', refresh_token: 'y2', user_id: 'u1' }], [':commit', 200]]); expect(await oturumAc('p')).toEqual({ belge: 'b2', kurucu: true }); expect(l.some((x) => x.adres.includes('signUp'))).toBe(false);
    cikis(); expect(depo.has(YONETICI_OTURUM)).toBe(false);
  });
  it('yetki verilen gezgin kurucu sayılmaz; kapalı girişi ve yayımlanmamış kuralı ayırır', async () => {
    gir('Ayse'); const y: [string, number, unknown?] = ['/yoneticiler/ayse', 200], k: [string, number, unknown?] = ['accounts:signUp', 200, { idToken: 'b', localId: 'u' }];
    ag([y, k, [':commit', 200]]); expect(await oturumAc('p')).toEqual({ belge: 'b', kurucu: false });
    depo.delete(YONETICI_OTURUM); ag([y, ['accounts:signUp', 400, { error: { message: 'ADMIN_ONLY_OPERATION' } }]]); expect(await oturumAc('p')).toEqual({ hata: 'kapali' });
    ag([y, k, [':commit', 403]]); expect(await oturumAc('p')).toEqual({ hata: 'kural' });
    ag([['/yoneticiler/ayse', 500]]); await expect(yoneticiMi('ayse', 'p')).rejects.toThrow();
  });
  it('yetkiyi yazar ve siler', async () => {
    const l = ag([[':commit', 200]]); expect(await yetkiYaz('ayse', true, 'b', 'p')).toBe('tamam'); await yetkiYaz('ayse', false, 'b', 'p');
    expect(JSON.parse(l[0].govde).writes[0].update.name).toMatch(/yoneticiler\/ayse$/); expect(JSON.parse(l[1].govde).writes[0].delete).toMatch(/yoneticiler\/ayse$/);
  });
  it('kurallar aynı kurucuyu tanır; sitede herkese açık yönetici bağlantısı yok', () => {
    const k = readFileSync('firestore.rules', 'utf8'); expect(k.match(/== 'alperenwl'/g)).toHaveLength(2); expect(KURUCU).toBe('alperenwl'); expect(k).not.toContain('token.email');
    expect(readFileSync('src/app/pages/GorusPage.tsx', 'utf8')).not.toContain('yonetici');
  });
});

describe('ziyaret sayımı', () => {
  it('görevlerin yarısı bitmeden yer gezilmiş sayılmaz', () => { expect(yeterli(0, 0)).toBe(false); expect(yeterli(0, 6)).toBe(false); expect(yeterli(2, 5)).toBe(false); expect(yeterli(3, 6)).toBe(true); expect(yeterli(5, 5)).toBe(true); });
  it('zip oyunlarının ortak arayüzü aynı oranı kullanır, açılışta saymaz', () => {
    const js = readFileSync('public/miras-ui/miras-ui.js', 'utf8'); expect(js).toContain(`done / total >= ${ORAN}`); expect(js.match(/miras-ziyaret-kuyruk/g)).toHaveLength(1);
    expect(readFileSync('src/app/components/Layout.tsx', 'utf8')).not.toContain('ziyaretYaz');
  });
  it('her zip oyunu ilerlemesini bildirir', () => {
    const js = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = join(d, n); return n === 'vendor' || n === 'node_modules' ? [] : statSync(p).isDirectory() ? js(p) : /\.(js|html)$/.test(n) ? [p] : []; });
    const klasor = [...new Set(NORMAL_PLAYABLES.filter((p) => !/^(oyun|anit)\//.test(p.path)).map((p) => p.path.split('/')[0]))]; expect(klasor.length).toBeGreaterThan(10);
    for (const d of klasor) expect(js(join('public', d)).some((f) => /\.progress\?*\.?\(|objective\(.*total:/s.test(readFileSync(f, 'utf8'))), d).toBe(true);
  });
});
