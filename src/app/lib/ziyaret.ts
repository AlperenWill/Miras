/**
 * Ziyaret sayacı: her yerin kaç kez açıldığı ve son açılış günü Firestore'da durur (ziyaretler/<yer adı>: sayi, son). Kişiye ait bilgi tutulmaz.
 * Aynı sekmede bir yer bir kez sayılır. Zip oyunlarında aynı sayımı public/miras-ui/miras-ui.js yapar. Kurallar: firestore.rules, docs/GORUS.md
 */
import { NORMAL_PLAYABLES, PLAYABLES, type Playable } from '../../data/playables';
import { FIREBASE_PROJE, KOK, belgeler, iste } from './gorus';
export interface Ziyaret { p: Playable; sayi: number; son: Date }
/** Adresten belge adı: 'oyun/efes?vr=1' → 'oyun-efes', 'x/index.html?mekan=perge' → 'x-perge' (miras-ui.js'teki ziyaretAdi ile aynı) */
export function ziyaretAdi(adres: string): string {
  const [yol, sorgu] = adres.split('?');
  return `${yol.replace('index.html', '')}-${new URLSearchParams(sorgu).get('mekan') ?? ''}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
/** Belge adı → yer; VR sürümü asıl yerin sayısına eklenir */
const YER = new Map(PLAYABLES.map((p) => [ziyaretAdi(p.path), NORMAL_PLAYABLES.find((n) => n.id === p.id.replace(/-vr$/, '')) ?? p]));
/** Geliştirme bilgisayarı ve otomatik testler sayılmaz */
const sayilir = () => !navigator.webdriver && !/^(localhost|127\.|\[::1\])/.test(location.hostname);
export async function ziyaretYaz(adres: string, proje = FIREBASE_PROJE, kok = KOK): Promise<void> {
  const ad = ziyaretAdi(adres), iz = `miras-ziyaret:${ad}`;
  if (!proje || !YER.has(ad) || !sayilir()) return;
  try {
    if (sessionStorage.getItem(iz)) return; sessionStorage.setItem(iz, '1');
    await iste(`${kok}${belgeler(proje)}:commit`, { writes: [{ transform: { document: `${belgeler(proje)}/ziyaretler/${ad}`, fieldTransforms: [{ fieldPath: 'sayi', increment: { integerValue: '1' } }, { fieldPath: 'son', setToServerValue: 'REQUEST_TIME' }] } }] });
  } catch { /* sayaç oyunu durdurmaz */ }
}
/** En çok gezilen yerler, çoktan aza */
export async function ziyaretleriAl(kac: number, proje = FIREBASE_PROJE, kok = KOK): Promise<Ziyaret[]> {
  const r = await iste(`${kok}${belgeler(proje)}:runQuery`, { structuredQuery: { from: [{ collectionId: 'ziyaretler' }], orderBy: [{ field: { fieldPath: 'sayi' }, direction: 'DESCENDING' }], limit: kac } });
  if (!r.ok) throw new Error(`ziyaretler okunamadı (${r.status})`);
  const m = new Map<string, Ziyaret>();
  for (const { document: b } of (await r.json()) as { document?: { name: string; fields: { sayi?: { integerValue?: string }; son?: { timestampValue?: string } } } }[]) {
    const p = b && YER.get(b.name.split('/').pop()!); if (!p) continue;
    const e = m.get(p.id) ?? { p, sayi: 0, son: new Date(0) }, son = new Date(b.fields.son?.timestampValue ?? 0);
    m.set(p.id, { p, sayi: e.sayi + Number(b.fields.sayi?.integerValue ?? 0), son: son > e.son ? son : e.son });
  }
  return [...m.values()].sort((a, b) => b.sayi - a.sayi);
}
