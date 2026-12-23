/** Görüş formu: alan sınırları, denetim ve gönderme. Sunucu ucu (api/gorus.js) aynı sınırları uygular. */
/**
 * Web3Forms erişim anahtarı (gizli değildir, sitede görünmesi beklenir). Doluysa görüşler anahtarın sahibinin e-postasına gider;
 * boşsa /api/gorus ucuna (Vercel Blob) gider. İptal etmek için boşalt. Ayrıntı: docs/GORUS.md
 */
export const WEB3FORMS_ANAHTARI: string = '';
export const TURLER = ['Öneri', 'Hata', 'Beğeni', 'Bilgi düzeltmesi'] as const;
export const EN_AZ = 5, EN_COK = 2000, EN_COK_AD = 60;
export interface Gorus { tur: string; metin: string; ad: string; /** hangi oyun ya da sayfa */ yer: string; /** gizli tuzak alan: insanlar boş bırakır */ web: string }
export function denetle(g: Gorus): string | null {
  const n = g.metin.trim().length;
  if (n < EN_AZ) return `Lütfen en az ${EN_AZ} karakter yaz.`;
  if (n > EN_COK) return `En çok ${EN_COK} karakter yazabilirsin.`;
  return null;
}
type Sonuc = 'tamam' | 'kapali' | 'cok' | 'hata';
async function epostaya(g: Gorus, anahtar: string): Promise<Sonuc> {
  if (g.web) return 'tamam';   // tuzak alanı dolduran bot: sessizce at
  try {
    const yer = g.yer || 'Sitenin geneli';
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: anahtar, subject: `Miras görüş · ${g.tur} · ${yer}`, from_name: 'Miras görüş formu', Konu: g.tur, Yer: yer, Ad: g.ad.trim() || '-', message: g.metin.trim() }) });
    if (r.status === 429) return 'cok';
    const j = (await r.json()) as { success?: boolean }; return r.ok && j.success ? 'tamam' : 'hata';
  } catch { return 'hata'; }
}
export async function gonder(g: Gorus, anahtar = WEB3FORMS_ANAHTARI): Promise<Sonuc> {
  if (anahtar) return epostaya(g, anahtar);
  try {
    const r = await fetch('/api/gorus', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(g) });
    // uç yoksa (yerel geliştirme) sunucu sayfayı döndürebilir: yalnız JSON yanıtına güven
    if (r.headers.get('content-type')?.includes('application/json')) { const j = (await r.json()) as { tamam?: boolean }; if (r.ok && j.tamam) return 'tamam'; if (r.status === 503) return 'kapali'; if (r.status === 429) return 'cok'; return 'hata'; }
    return 'kapali';
  } catch { return 'hata'; }
}
