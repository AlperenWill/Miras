/**
 * Ziyaretçi yorumları: alan sınırları, denetim, gönderme, okuma, beğeni ve yönetici işlemleri. Yorumlar Firebase Firestore'da durur; site ona tarayıcıdan
 * doğrudan (REST, anahtarsız) erişir. Kimin ne yazıp okuyabileceğini firestore.rules belirler. Kurulum: docs/GORUS.md
 */
/** Firebase proje kimliği (gizli değildir). Boşsa form ve liste "kapalı" der. */
export const FIREBASE_PROJE: string = 'miras-yorum';
/** Firebase web API anahtarı. Gizli değildir; projeyi tanıtır, yetki vermez. Boşsa yönetici girişi "kurulmadı" der. */
export const FIREBASE_ANAHTAR: string = 'AIzaSyA7CuQ3e3-dXXdtKTZvu2HG1eyO-Cd60XM';
/** Yönetici hesabı. Şifresi yalnız Firebase'de durur; firestore.rules aynı adresi arar */
export const YONETICI = 'yonetici@miras-yorum.firebaseapp.com';
export const EN_AZ = 5, EN_COK = 1000, EN_COK_AD = 40, SAYFA = 100, EN_BEGENILEN = 3;
export interface Gorus { metin: string; ad: string; /** hangi oyun ya da sayfa */ yer: string; /** gizli tuzak alan: insanlar boş bırakır */ web: string }
export interface Yorum { id: string; metin: string; ad: string; yer: string; zaman: Date; begeni: number }
export type Sonuc = 'tamam' | 'kapali' | 'cok' | 'hata';
export function denetle(g: Gorus): string | null {
  const n = g.metin.trim().length;
  if (n < EN_AZ) return `Lütfen en az ${EN_AZ} karakter yaz.`;
  if (n > EN_COK) return `En çok ${EN_COK} karakter yazabilirsin.`;
  return null;
}
export const KOK = 'https://firestore.googleapis.com/v1/';
export const belgeler = (proje: string) => `projects/${proje}/databases/(default)/documents`;
export const iste = (adres: string, govde: unknown, belge = '') => fetch(adres, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(belge && { Authorization: `Bearer ${belge}` }) }, body: JSON.stringify(govde) });

/** Belge adı ters zamanla başlar: ada göre artan sıra = en yeni yorum önce (ek dizin gerekmez) */
const yeniAd = () => `${9999999999999 - Date.now()}-${crypto.getRandomValues(new Uint32Array(2)).join('')}`;
export async function gonder(g: Gorus, proje = FIREBASE_PROJE, kok = KOK): Promise<Sonuc> {
  if (!proje) return 'kapali';
  if (g.web) return 'tamam';   // tuzak alanı dolduran bot: sessizce at
  const y = (s: string) => ({ stringValue: s.trim() }), d = belgeler(proje);
  try {
    const r = await iste(`${kok}${d}:commit`, { writes: [{
      update: { name: `${d}/yorumlar/${yeniAd()}`, fields: { metin: y(g.metin), ad: y(g.ad), yer: y(g.yer), onay: { booleanValue: false }, begeni: { integerValue: '0' } } },
      updateTransforms: [{ fieldPath: 'zaman', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false },
    }] });
    return r.ok ? 'tamam' : r.status === 429 ? 'cok' : 'hata';
  } catch { return 'hata'; }
}
type Alan = { stringValue?: string; timestampValue?: string; integerValue?: string };
/** Yorumlar, en yeni önce. onay: false olanları yalnız yönetici belgesiyle okunur */
export async function yorumlariAl(proje = FIREBASE_PROJE, kok = KOK, onay = true, belge = ''): Promise<Yorum[]> {
  const r = await iste(`${kok}${belgeler(proje)}:runQuery`, { structuredQuery: { from: [{ collectionId: 'yorumlar' }], where: { fieldFilter: { field: { fieldPath: 'onay' }, op: 'EQUAL', value: { booleanValue: onay } } }, limit: SAYFA } }, belge);
  if (!r.ok) throw new Error(`yorumlar okunamadı (${r.status})`);
  const l = (await r.json()) as { document?: { name: string; fields: Record<string, Alan> } }[];
  return l.flatMap(({ document: b }) => { if (!b) return []; const m = (k: string) => b.fields[k]?.stringValue ?? ''; return [{ id: b.name.split('/').pop()!, metin: m('metin'), ad: m('ad'), yer: m('yer'), zaman: new Date(b.fields.zaman?.timestampValue ?? 0), begeni: Number(b.fields.begeni?.integerValue ?? 0) }]; });
}
/** En çok beğeni alanlar; hiç beğenilmeyenler girmez, eşitlikte yeni olan önce gelir */
export const enBegenilen = (l: Yorum[]) => l.filter((y) => y.begeni > 0).sort((a, b) => b.begeni - a.begeni).slice(0, EN_BEGENILEN);

/** Beğeniyi 1 artırır ya da geri alır (yon: 1 | -1) */
export async function begen(id: string, yon: 1 | -1, proje = FIREBASE_PROJE, kok = KOK): Promise<boolean> {
  const d = belgeler(proje);
  try { return (await iste(`${kok}${d}:commit`, { writes: [{ transform: { document: `${d}/yorumlar/${id}`, fieldTransforms: [{ fieldPath: 'begeni', increment: { integerValue: String(yon) } }] }, currentDocument: { exists: true } }] })).ok; } catch { return false; }
}
const DEFTER = 'miras-begeni';
/** Bu tarayıcıda beğenilen yorumlar */
export const begendiklerim = (): string[] => { try { const l = JSON.parse(localStorage.getItem(DEFTER) ?? '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
export const begeniYaz = (l: string[]) => { try { localStorage.setItem(DEFTER, JSON.stringify(l)); } catch { /* depolama kapalı: beğeni yalnız bu açılışta hatırlanır */ } };

/** Yönetici girişi: şifreyi Firebase denetler. Dönen belge yaklaşık bir saat geçerlidir, yalnız bellekte tutulur */
export async function girisYap(sifre: string, anahtar = FIREBASE_ANAHTAR, kok = 'https://identitytoolkit.googleapis.com/v1/'): Promise<{ belge: string } | { hata: 'kapali' | 'sifre' | 'cok' | 'hata' }> {
  if (!anahtar) return { hata: 'kapali' };
  try {
    const r = await iste(`${kok}accounts:signInWithPassword?key=${anahtar}`, { email: YONETICI, password: sifre, returnSecureToken: true }), j = (await r.json()) as { idToken?: string; error?: { message?: string } }, m = j.error?.message ?? '';
    if (r.ok && j.idToken) return { belge: j.idToken };
    return { hata: m.startsWith('TOO_MANY') ? 'cok' : /^(INVALID_LOGIN|INVALID_PASSWORD|MISSING_PASSWORD)/.test(m) ? 'sifre' : /^(EMAIL_NOT_FOUND|OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED|CONFIGURATION_NOT_FOUND)/.test(m) ? 'kapali' : 'hata' };
  } catch { return { hata: 'hata' }; }
}
/** Yönetici işlemi: onayla, gizle ya da sil. Oturum bittiyse 'oturum' döner */
export async function yonet(id: string, islem: 'onayla' | 'gizle' | 'sil', belge: string, proje = FIREBASE_PROJE, kok = KOK): Promise<'tamam' | 'oturum' | 'hata'> {
  const d = belgeler(proje), name = `${d}/yorumlar/${id}`;
  try {
    const r = await iste(`${kok}${d}:commit`, { writes: [islem === 'sil' ? { delete: name } : { update: { name, fields: { onay: { booleanValue: islem === 'onayla' } } }, updateMask: { fieldPaths: ['onay'] }, currentDocument: { exists: true } }] }, belge);
    return r.ok ? 'tamam' : r.status === 401 || r.status === 403 ? 'oturum' : 'hata';
  } catch { return 'hata'; }
}
