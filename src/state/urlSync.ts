import { REGIONS, REGION_OF_PROVINCE } from '../data/regions';
import type { RegionId } from '../data/types';
import { loadRegionSites } from '../data/heritage';
import { useStore, type Store } from './store';

/**
 * Harita durumu ↔ adres satırı.
 * Bölge, il ya da yer seçildiğinde adres güncellenir (?bolge=karadeniz&il=rize&yer=zil-kale);
 * bu adresle açılan harita doğrudan o noktaya gider. QR kodları bu adreslerden üretilir.
 * Harita /harita sayfasında iframe içinde çalıştığı için adres üst sayfaya da iletilir.
 */

const TR: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', i̇: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const slugify = (s: string) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => TR[c] ?? c)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const PROVINCE_BY_SLUG: Record<string, string> = Object.fromEntries(
  Object.keys(REGION_OF_PROVINCE).flatMap((p) => {
    const keys = [slugify(p)];
    if (p === 'Afyon') keys.push('afyonkarahisar');
    return keys.map((k) => [k, p]);
  }),
);
const REGION_IDS = new Set<string>(REGIONS.map((r) => r.id));

type Nav = Pick<Store, 'level' | 'region' | 'province' | 'site'>;

/** Haritanın şu anki durumunu sorgu dizgesine çevirir ('' = genel görünüm). */
export function toSearch(s: Nav): string {
  const q = new URLSearchParams();
  if (s.level !== 'country' && s.region) q.set('bolge', s.region);
  if ((s.level === 'province' || s.level === 'site') && s.province) q.set('il', slugify(s.province));
  if (s.level === 'site' && s.site) q.set('yer', s.site.id);
  const str = q.toString();
  return str ? `?${str}` : '';
}

export interface Target { region: RegionId | null; province: string | null; site: string | null }

/** Sorgu dizgesini hedefe çevirir; tanınmayan değerler yok sayılır. */
export function parseSearch(search: string): Target {
  const q = new URLSearchParams(search);
  const il = q.get('il');
  const province = il ? PROVINCE_BY_SLUG[slugify(il)] ?? null : null;
  const b = q.get('bolge');
  const region = province ? REGION_OF_PROVINCE[province] : b && REGION_IDS.has(slugify(b)) ? (slugify(b) as RegionId) : null;
  return { region, province, site: q.get('yer') };
}

async function apply(t: Target) {
  const st = useStore.getState();
  if (!t.region) return;
  if (!st.seenIntro) st.dismissIntro();
  if (t.site) {
    const all = await loadRegionSites(t.region);
    const site = all.find((x) => x.id === t.site && (!t.province || x.province === t.province));
    if (site) return useStore.getState().selectSite(site);
  }
  if (t.province) st.selectProvince(t.province);
  else st.selectRegion(t.region);
}

let started = false;
export function startUrlSync() {
  if (started || typeof window === 'undefined') return;
  started = true;

  const publish = (search: string) => {
    if (search === location.search) return;
    history.replaceState(history.state, '', location.pathname + search + location.hash);
    if (window.parent !== window) window.parent.postMessage({ type: 'miras:harita-adres', search }, location.origin);
  };

  void apply(parseSearch(location.search)).finally(() => {
    let last = toSearch(useStore.getState());
    publish(last);
    useStore.subscribe((s) => {
      const next = toSearch(s);
      if (next !== last) publish((last = next));
    });
  });
}
