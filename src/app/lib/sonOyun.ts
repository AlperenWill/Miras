/** Son girilen oyun: haritaya dönünce "Deneyimlerinizi paylaşır mısınız?" daveti bununla çıkar. Zip oyunlarında aynı anahtarı miras-ui.js yazar. */
import { NORMAL_PLAYABLES, type Playable } from '../../data/playables';
const ANAHTAR = 'miras-son-oyun';
const duz = (a: string) => a.replace(/^\//, '').replace(/index\.html/, '').replace(/\/(?=$|\?)/, '');
/** Adres (yol + sorgu) hangi oyun? Önce tam eşleşme (?mekan=), sonra yalnız yol */
export function oyunBul(adres: string): Playable | undefined {
  const a = duz(adres), yol = a.split('?')[0], mekan = new URLSearchParams(a.split('?')[1]).get('mekan');
  const ayni = NORMAL_PLAYABLES.filter((p) => duz(p.path).split('?')[0] === yol);
  return ayni.find((p) => mekan && p.path.endsWith(`?mekan=${mekan}`)) ?? (ayni.length === 1 ? ayni[0] : undefined);
}
export const oyunYaz = (adres: string) => { try { sessionStorage.setItem(ANAHTAR, adres); } catch { /* gizli sekme */ } };
export const oyunOku = () => { try { return sessionStorage.getItem(ANAHTAR); } catch { return null; } };
export const oyunSil = () => { try { sessionStorage.removeItem(ANAHTAR); } catch { /* gizli sekme */ } };
/** Görüş sayfasının adresi; oyun biliniyorsa yer alanı dolu gelir */
export const gorusAdresi = (adres: string | null) => { const p = adres && oyunBul(adres); return p ? `/gorus?oyun=${p.id}` : '/gorus'; };
