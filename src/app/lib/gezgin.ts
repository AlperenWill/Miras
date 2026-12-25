/**
 * Gezginler: şifresiz kayıt (yalnız kullanıcı adı) ve gezilen yerlerin sayımı. Firestore'da üç koleksiyon vardır:
 *   gezginler/<ad>          ad, sayi (farklı yer), yerler {yer: son ziyaret}, sonYer, kayit, son: herkes okur
 *   gezgin_anahtar/<ad>     kaydı yapan tarayıcının anahtarı: kimse okuyamaz; her yazışta ondan üretilen kanıt istenir, adı başkası bu yüzden kullanamaz
 *   ziyaretler/<yer>        sayi, son, gezgin (en son gezen)
 * Kurallar: firestore.rules · Anlatım: docs/GEZGINLER.md
 */
import { useSyncExternalStore } from 'react';
import { NORMAL_PLAYABLES, PLAYABLES, type Playable } from '../../data/playables';
import { FIREBASE_PROJE, KOK, basHarf, belgeler, iste, type YonetSonuc } from './gorus';

export const AD_EN_AZ = 3, AD_EN_COK = 35, YASAK = ['yonetici', 'admin', 'miras'];
export interface Gezgin { id: string; ad: string; sayi: number; son: Date; yerler: { p: Playable; zaman: Date }[] }
export interface Ziyaret { p: Playable; sayi: number; son: Date; gezgin: string }
export type Hesap = { ad: string; anahtar: string };
type Defter = { aktif: string; adlar: Record<string, Hesap> };

/** Büyük-küçük harf ve Türkçe harf farkı ayrı ad sayılmaz: "Işık" = "isik" (firestore.rules'taki sade ile aynı) */
export const sade = (ad: string) => ad.replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[ıİI]/g, 'i').replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u').toLowerCase();
export function adDenetle(ad: string): string | null {
  if (ad.length < AD_EN_AZ || ad.length > AD_EN_COK) return `Kullanıcı adı ${AD_EN_AZ}–${AD_EN_COK} karakter olmalı.`;
  if (!/^[A-Za-zÇĞİÖŞÜçğıöşü0-9_-]+$/.test(ad)) return 'Yalnız harf, rakam, - ve _ kullan. Boşluk olmaz.';
  return YASAK.includes(sade(ad)) ? 'Bu ad kullanılamaz.' : null;
}

/* ---- bu tarayıcıdaki hesaplar ---- */
/** Yönetici oturumunun yenileme belgesi (yonetici.ts); çıkışta silinir */
export const YONETICI_OTURUM = 'miras-yonetici';
const DEFTER = 'miras-gezgin', KUYRUK = 'miras-ziyaret-kuyruk', dinleyen = new Set<() => void>();
const oku = <T,>(k: string, bos: T): T => { try { return (JSON.parse(localStorage.getItem(k) ?? 'null') as T) ?? bos; } catch { return bos; } };
const yaz = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const defter = () => oku<Defter>(DEFTER, { aktif: '', adlar: {} });
const defterYaz = (d: Defter) => { const t = yaz(DEFTER, d); dinleyen.forEach((f) => f()); return t; };
export const aktifGezgin = (): Hesap | undefined => { const d = defter(); return d.adlar[d.aktif]; };
/** Giriş yapan gezginin adı; yoksa '' */
export const useGezgin = () => useSyncExternalStore((f) => { dinleyen.add(f); return () => { dinleyen.delete(f); }; }, () => basHarf(aktifGezgin()?.ad ?? ''));
/** Ad bu tarayıcıda daha önce alınmış mı? */
export const kayitliMi = (ad: string) => sade(ad) in defter().adlar;
/** Ad bu tarayıcıda kalır: aynı adı yazan yeniden girer */
export const cikis = () => { try { localStorage.removeItem(YONETICI_OTURUM); } catch { /* depolama kapalı */ } defterYaz({ ...defter(), aktif: '' }); };

const AN = 'REQUEST_TIME';
export const saat = (fieldPath: string) => ({ fieldPath, setToServerValue: AN });
const metin = (stringValue: string) => ({ stringValue });
export const commit = (writes: unknown[], proje: string, kok: string, belge = '') => iste(`${kok}${belgeler(proje)}:commit`, { writes }, belge);

const onalti = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
const rastgele = () => onalti(crypto.getRandomValues(new Uint8Array(24)));
const kanit = async (anahtar: string, an: string) => onalti(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(anahtar + an))));

/** Adın bu tarayıcıya ait olduğunu kanıtlayan yazma; aynı commit'teki öbür yazmalara izin verdirir */
export async function kanitYaz(h: Hesap, proje: string) {
  const an = rastgele();
  return { update: { name: `${belgeler(proje)}/gezgin_anahtar/${sade(h.ad)}`, fields: { an: metin(an), kanit: metin(await kanit(h.anahtar, an)) } }, updateMask: { fieldPaths: ['an', 'kanit'] }, updateTransforms: [saat('son')], currentDocument: { exists: true } };
}

/** Kayıt ya da giriş. 'dolu': adı başka biri almış */
export async function girisAd(ad: string, proje = FIREBASE_PROJE, kok = KOK): Promise<'tamam' | 'dolu' | 'kapali' | 'hata'> {
  const id = sade(ad), d = defter(), k = belgeler(proje);
  if (d.adlar[id]) return defterYaz({ ...d, aktif: id }) ? 'tamam' : 'hata';
  ad = basHarf(ad); const h = { ad, anahtar: rastgele() };
  // önce deftere yazılır: kayıt olup anahtar kaybolursa ad bir daha kullanılamaz
  if (!yaz(DEFTER, { ...d, adlar: { ...d.adlar, [id]: h } })) return 'hata';
  const geri = () => { yaz(DEFTER, d); };
  try {
    const r = await commit([
      { update: { name: `${k}/gezgin_anahtar/${id}`, fields: { anahtar: metin(h.anahtar), an: metin(''), kanit: metin('') } }, updateTransforms: [saat('son')], currentDocument: { exists: false } },
      { update: { name: `${k}/gezginler/${id}`, fields: { ad: metin(ad), sayi: { integerValue: '0' }, yerler: { mapValue: { fields: {} } }, sonYer: metin('') } }, updateTransforms: [saat('kayit'), saat('son')], currentDocument: { exists: false } },
    ], proje, kok);
    if (r.ok) { const y = defter(); defterYaz({ aktif: id, adlar: { ...y.adlar, [id]: h } }); return 'tamam'; }
    geri(); if (r.status === 409) return 'dolu';
    if (r.status !== 403) return 'hata';
    // kural reddetti: ad doluysa belge okunur; belge yoksa ad yönetici tarafından kapatılmıştır; okuma da yasaksa kurallar yayımlanmamıştır
    const v = await fetch(`${kok}${k}/gezginler/${id}`); return v.status === 403 ? 'kapali' : v.ok || v.status === 404 ? 'dolu' : 'hata';
  } catch { geri(); return 'hata'; }
}

/* ---- ziyaret yazma ---- */
/** Bir yer ancak görevlerinin en az yarısı bitince gezilmiş sayılır (arka plan kuralı, ekranda gösterilmez). public/miras-ui/miras-ui.js aynı oranı kullanır */
export const ORAN = 0.5;
export const yeterli = (done: number, total: number) => total > 0 && done / total >= ORAN;
/** Adresin karşılaştırma adı: 'oyun/efes?vr=1' → 'oyun-efes', 'x/index.html?mekan=perge' → 'x-perge' */
const adresAdi = (adres: string) => { const [yol, sorgu] = adres.split('?'); return `${yol.replace('index.html', '')}-${new URLSearchParams(sorgu).get('mekan') ?? ''}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
const asil = (p: Playable) => NORMAL_PLAYABLES.find((n) => n.id === p.id.replace(/-vr$/, '')) ?? p;
const YER = new Map(PLAYABLES.map((p) => [adresAdi(p.path), asil(p)])), YERID = new Map(NORMAL_PLAYABLES.map((p) => [p.id, p]));
/** Oyun adresi hangi yer? VR sürümü asıl yer sayılır */
export const yerBul = (adres: string) => YER.get(adresAdi(adres));

/** Bir ziyareti yazar. 'yok': gezgin silinmiş */
async function ziyaretGonder(h: Hesap, yer: string, proje: string, kok: string): Promise<'tamam' | 'yok' | 'hata' | 'red'> {
  const id = sade(h.ad), k = belgeler(proje), r = await fetch(`${kok}${k}/gezginler/${id}`);
  if (r.status === 404) return 'yok'; if (!r.ok) return r.status === 403 ? 'red' : 'hata';
  const eski = ((await r.json()) as Belge).fields.yerler?.mapValue?.fields ?? {};
  const s = await commit([
    await kanitYaz(h, proje),
    { update: { name: `${k}/gezginler/${id}`, fields: { sonYer: metin(yer) } }, updateMask: { fieldPaths: ['sonYer'] }, updateTransforms: [saat(`yerler.\`${yer}\``), saat('son'), ...(eski[yer] ? [] : [{ fieldPath: 'sayi', increment: { integerValue: '1' } }])], currentDocument: { exists: true } },
    { update: { name: `${k}/ziyaretler/${yer}`, fields: { gezgin: metin(h.ad) } }, updateMask: { fieldPaths: ['gezgin'] }, updateTransforms: [{ fieldPath: 'sayi', increment: { integerValue: '1' } }, saat('son')] },
  ], proje, kok);
  return s.ok ? 'tamam' : s.status === 403 ? 'red' : 'hata';
}
let suren: Promise<void> | null = null;
/** Bekleyen ziyaretleri yazar (zip oyunları adresini miras-ui.js ile kuyruğa bırakır). Aynı sekmede bir yer bir kez sayılır; giriş yoksa sayım yapılmaz */
export const kuyrukGonder = (proje = FIREBASE_PROJE, kok = KOK): Promise<void> => (suren ??= (async () => {
  const h = aktifGezgin(), l = oku<string[]>(KUYRUK, []); if (!l.length) return; yaz(KUYRUK, []); if (!h || !proje) return;
  const kalan: string[] = [];
  for (const adres of l) {
    const yer = yerBul(adres)?.id, iz = `miras-ziyaret:${sade(h.ad)}:${yer}`; if (!yer) continue;
    try {
      if (sessionStorage.getItem(iz)) continue;
      const s = await ziyaretGonder(h, yer, proje, kok);
      if (s === 'tamam') sessionStorage.setItem(iz, '1'); else if (s === 'hata') kalan.push(adres);
      else if (s === 'yok') { const d = defter(); delete d.adlar[sade(h.ad)]; defterYaz({ ...d, aktif: '' }); break; }
    } catch { kalan.push(adres); }
  }
  if (kalan.length) yaz(KUYRUK, [...oku<string[]>(KUYRUK, []), ...kalan].slice(-50));
})().finally(() => { suren = null; }));
export async function ziyaretYaz(adres: string): Promise<void> {
  if (!aktifGezgin() || !yerBul(adres)) return;
  yaz(KUYRUK, [...oku<string[]>(KUYRUK, []), adres].slice(-50)); await suren; return kuyrukGonder();
}

/* ---- listeler ---- */
type Alan = { stringValue?: string; integerValue?: string; timestampValue?: string; mapValue?: { fields?: Record<string, Alan> } };
type Belge = { name: string; fields: Record<string, Alan> };
const tarih = (a?: Alan) => new Date(a?.timestampValue ?? 0), ad_ = (b: Belge) => b.name.split('/').pop()!;
async function enCok(koleksiyon: string, kac: number, proje: string, kok: string): Promise<Belge[]> {
  const r = await iste(`${kok}${belgeler(proje)}:runQuery`, { structuredQuery: { from: [{ collectionId: koleksiyon }], orderBy: [{ field: { fieldPath: 'sayi' }, direction: 'DESCENDING' }], limit: kac } });
  if (!r.ok) throw new Error(`${koleksiyon} okunamadı (${r.status})`);
  return ((await r.json()) as { document?: Belge }[]).flatMap(({ document: b }) => b ?? []);
}
/** En çok farklı yer gezenler; eşitlikte bu sayıya önce ulaşan üstte */
export const gezginleriAl = async (kac = 20, proje = FIREBASE_PROJE, kok = KOK): Promise<Gezgin[]> => (await enCok('gezginler', kac, proje, kok)).map((b) => ({
  id: ad_(b), ad: basHarf(b.fields.ad?.stringValue ?? ''), sayi: Number(b.fields.sayi?.integerValue ?? 0), son: tarih(b.fields.son),
  yerler: Object.entries(b.fields.yerler?.mapValue?.fields ?? {}).flatMap(([y, z]) => { const p = YERID.get(y); return p ? [{ p, zaman: tarih(z) }] : []; }).sort((x, y) => +y.zaman - +x.zaman),
})).sort((a, b) => b.sayi - a.sayi || +a.son - +b.son);
/** En çok gezilen yerler, çoktan aza */
export const ziyaretleriAl = async (kac: number, proje = FIREBASE_PROJE, kok = KOK): Promise<Ziyaret[]> => (await enCok('ziyaretler', kac, proje, kok)).flatMap((b) => {
  const p = YERID.get(ad_(b)); return p ? [{ p, sayi: Number(b.fields.sayi?.integerValue ?? 0), son: tarih(b.fields.son), gezgin: basHarf(b.fields.gezgin?.stringValue ?? '') }] : [];
});
/** Yönetici: uygunsuz adı siler. Anahtar belgesi kaldığı için ad yeniden alınamaz */
export async function gezginSil(id: string, belge: string, proje = FIREBASE_PROJE, kok = KOK): Promise<YonetSonuc> {
  try { const r = await commit([{ delete: `${belgeler(proje)}/gezginler/${id}` }], proje, kok, belge); return r.ok ? 'tamam' : r.status === 401 ? 'oturum' : r.status === 403 ? 'kural' : 'hata'; } catch { return 'hata'; }
}
