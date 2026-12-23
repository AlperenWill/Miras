/** Görüş formu: alan sınırları ve denetim (saf). Sunucu ucu (api/gorus.js) aynı sınırları uygular. */
export const TURLER = ['Öneri', 'Hata', 'Beğeni', 'Bilgi düzeltmesi'] as const;
export const EN_AZ = 5, EN_COK = 2000, EN_COK_AD = 60;
export interface Gorus { tur: string; metin: string; ad: string; /** hangi oyun ya da sayfa */ yer: string; /** gizli tuzak alan: insanlar boş bırakır */ web: string }
export function denetle(g: Gorus): string | null {
  const n = g.metin.trim().length;
  if (n < EN_AZ) return `Lütfen en az ${EN_AZ} karakter yaz.`;
  if (n > EN_COK) return `En çok ${EN_COK} karakter yazabilirsin.`;
  return null;
}
export async function gonder(g: Gorus): Promise<'tamam' | 'kapali' | 'cok' | 'hata'> {
  try {
    const r = await fetch('/api/gorus', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(g) });
    // uç yoksa (yerel geliştirme) sunucu sayfayı döndürebilir: yalnız JSON yanıtına güven
    if (r.headers.get('content-type')?.includes('application/json')) { const j = (await r.json()) as { tamam?: boolean }; if (r.ok && j.tamam) return 'tamam'; if (r.status === 503) return 'kapali'; if (r.status === 429) return 'cok'; return 'hata'; }
    return 'kapali';
  } catch { return 'hata'; }
}
