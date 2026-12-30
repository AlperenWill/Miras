/** Oyunların veri dosyalarındaki bütün kart metinleri (başlık + metin). Ses üretimi ve ses testi aynı listeyi kullanır. */
import { sesAnahtari } from '../src/app/games/shared/ses/anahtar';
export interface Kart { k: string; baslik: string; metin: string; oyun: string }
export async function kartlar(): Promise<Kart[]> {
  const M = import.meta.glob(['../src/app/games/**/*.ts', '!**/*.test.ts', '!**/*.d.ts']) as Record<string, () => Promise<unknown>>;
  const R = new Map<string, Kart>();
  for (const [f, yukle] of Object.entries(M)) {
    let m: unknown; try { m = await yukle(); } catch { continue; }   // yalnız tarayıcıda çalışan dosyalar (kart metni içermez)
    const gez = (o: Record<string, unknown> | null, d: number) => {
      if (!o || typeof o !== 'object' || d > 5 || ArrayBuffer.isView(o) || 'isObject3D' in o) return;
      const b = o.name ?? o.title;
      if (typeof o.text === 'string' && typeof b === 'string') { const k = sesAnahtari(b, o.text); R.set(k, { k, baslik: b, metin: o.text, oyun: f.split('/games/')[1].split('/')[0] }); }
      for (const v of Object.values(o)) if (v && typeof v === 'object') gez(v as Record<string, unknown>, d + 1);
    };
    gez(m as Record<string, unknown>, 0);
  }
  return [...R.values()];
}
