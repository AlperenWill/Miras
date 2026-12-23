/**
 * Ziyaretçi yorumları: alan sınırları, denetim, gönderme ve okuma. Yorumlar Firebase Firestore'da durur; site ona tarayıcıdan
 * doğrudan (REST, anahtarsız) erişir. Kimin ne yazıp okuyabileceğini firestore.rules belirler. Kurulum: docs/GORUS.md
 */
/** Firebase proje kimliği (gizli değildir). Boşsa form ve liste "kapalı" der. */
export const FIREBASE_PROJE: string = 'miras-yorum';
export const TURLER = ['Öneri', 'Hata', 'Beğeni', 'Bilgi düzeltmesi'] as const;
export const EN_AZ = 5, EN_COK = 1000, EN_COK_AD = 40, SAYFA = 50;
export interface Gorus { tur: string; metin: string; ad: string; /** hangi oyun ya da sayfa */ yer: string; /** gizli tuzak alan: insanlar boş bırakır */ web: string }
export interface Yorum { id: string; tur: string; metin: string; ad: string; yer: string; zaman: Date }
export type Sonuc = 'tamam' | 'kapali' | 'cok' | 'hata';
export function denetle(g: Gorus): string | null {
  const n = g.metin.trim().length;
  if (n < EN_AZ) return `Lütfen en az ${EN_AZ} karakter yaz.`;
  if (n > EN_COK) return `En çok ${EN_COK} karakter yazabilirsin.`;
  return null;
}
const KOK = 'https://firestore.googleapis.com/v1/';
const belgeler = (proje: string) => `projects/${proje}/databases/(default)/documents`;
const iste = (adres: string, govde: unknown) => fetch(adres, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(govde) });

/** Belge adı ters zamanla başlar: ada göre artan sıra = en yeni yorum önce (ek dizin gerekmez) */
const yeniAd = () => `${9999999999999 - Date.now()}-${crypto.getRandomValues(new Uint32Array(2)).join('')}`;
export async function gonder(g: Gorus, proje = FIREBASE_PROJE, kok = KOK): Promise<Sonuc> {
  if (!proje) return 'kapali';
  if (g.web) return 'tamam';   // tuzak alanı dolduran bot: sessizce at
  const y = (s: string) => ({ stringValue: s.trim() }), d = belgeler(proje);
  try {
    const r = await iste(`${kok}${d}:commit`, { writes: [{
      update: { name: `${d}/yorumlar/${yeniAd()}`, fields: { tur: y(g.tur), metin: y(g.metin), ad: y(g.ad), yer: y(g.yer), onay: { booleanValue: true } } },
      updateTransforms: [{ fieldPath: 'zaman', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false },
    }] });
    return r.ok ? 'tamam' : r.status === 429 ? 'cok' : 'hata';
  } catch { return 'hata'; }
}
type Alan = { stringValue?: string; timestampValue?: string };
/** Yorumlar, en yeni önce. Konsolda onay: false yapılan yorum gizlenir */
export async function yorumlariAl(proje = FIREBASE_PROJE, kok = KOK): Promise<Yorum[]> {
  const r = await iste(`${kok}${belgeler(proje)}:runQuery`, { structuredQuery: { from: [{ collectionId: 'yorumlar' }], where: { fieldFilter: { field: { fieldPath: 'onay' }, op: 'EQUAL', value: { booleanValue: true } } }, limit: SAYFA } });
  if (!r.ok) throw new Error(`yorumlar okunamadı (${r.status})`);
  const l = (await r.json()) as { document?: { name: string; fields: Record<string, Alan> } }[];
  return l.flatMap(({ document: b }) => { if (!b) return []; const m = (k: string) => b.fields[k]?.stringValue ?? ''; return [{ id: b.name.split('/').pop()!, tur: m('tur'), metin: m('metin'), ad: m('ad'), yer: m('yer'), zaman: new Date(b.fields.zaman?.timestampValue ?? 0) }]; });
}
