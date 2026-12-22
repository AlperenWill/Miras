/**
 * Hangi dükkân hangi mağaza içi, cephe, renk ve tenteyle gösterilir (saf; test edilir). Amaç tekrarı önlemek:
 *   - aynı türün tasarımları eşit sayıda kullanılır; yan yana (ve olabildiğince karşılıklı) iki dükkânın içi, cephe rengi aynı olmaz
 *   - aynı içi kullanan dükkânlar ayna, ton, cephe biçimi ve renkle ayrılır; iç + ayna + cephe + renk bileşimi hiçbir iki dükkânda aynı değildir
 * Tür gerçektir, tasarımlar temsilîdir.
 */
import { SHOPS, type Shop } from './meydan';

/** Sıra, onden.webp karelerinin sırasıdır (6 sütun × 7 satır; scripts/galata_dukkan_paket.py IC ile aynı) */
export const IC = ['kafe', 'kafe2', 'restoran', 'bufe', 'firin', 'tatli', 'bar', 'market', 'otel', 'butik', 'dokuma', 'taki', 'hediyelik', 'galeri', 'muzik', 'kitap', 'antika', 'bakim', 'lamba', 'vitrin',
  'kafe3', 'kafe4', 'kafe5', 'restoran2', 'restoran3', 'butik2', 'butik3', 'deri', 'bufe2', 'hediyelik2', 'galeri2', 'taki2', 'muzik2', 'plak', 'optik', 'elektrik', 'atolye', 'kozmetik', 'firin2', 'sarap', 'dokuma2', 'otel2'] as const;
export const IC_SUTUN = 6, IC_SATIR = 7;
export type Tur = (typeof IC)[number];
export const CEPHE = ['klasik', 'modern', 'acik', 'kemer'] as const;
export type Cephe = (typeof CEPHE)[number];
export type StoreKind = Exclude<Shop['kind'], 'simit' | 'mevlevihane'>;
export const DUZEN: Record<StoreKind, [Tur[], Cephe[]]> = {
  kahve: [['kafe'], ['klasik']], kafe: [['kafe', 'kafe2', 'kafe3', 'kafe4', 'kafe5'], ['klasik', 'modern', 'kemer', 'acik']], restoran: [['restoran', 'restoran2', 'restoran3'], ['kemer', 'klasik', 'modern', 'acik']], bar: [['bar', 'sarap'], ['klasik', 'kemer']],
  bufe: [['bufe', 'bufe2'], ['acik', 'modern']], firin: [['firin', 'firin2'], ['klasik', 'modern']], tatli: [['tatli', 'firin2'], ['klasik', 'modern']], sarap: [['sarap'], ['kemer']], market: [['market'], ['modern', 'acik']], kozmetik: [['kozmetik'], ['modern']], otel: [['otel', 'otel2'], ['kemer', 'klasik']],
  butik: [['butik', 'butik2', 'butik3'], ['modern', 'klasik', 'kemer']], dokuma: [['dokuma', 'dokuma2'], ['klasik', 'kemer', 'acik']], deri: [['deri'], ['klasik', 'modern']], taki: [['taki', 'taki2'], ['klasik', 'modern', 'kemer']], hediyelik: [['hediyelik', 'hediyelik2'], ['acik', 'klasik']], galeri: [['galeri', 'galeri2'], ['modern', 'kemer', 'klasik']],
  cam: [['lamba'], ['kemer']], lamba: [['lamba'], ['klasik']], muzik: [['muzik', 'muzik2'], ['klasik', 'modern', 'kemer']], plak: [['plak'], ['modern']], kitap: [['kitap'], ['klasik']], antika: [['antika'], ['klasik', 'kemer']], optik: [['optik'], ['modern']], kuafor: [['bakim'], ['modern', 'klasik', 'kemer']],
  iletisim: [['vitrin'], ['modern', 'klasik']], elektrik: [['elektrik', 'vitrin'], ['klasik', 'modern']], atolye: [['atolye'], ['klasik', 'kemer', 'modern']],
};
export const BOYA = ['#3f6b52', '#7a5236', '#8f3a3c', '#4a6188', '#5a524c', '#a0764a', '#e4dccb', '#2f7480', '#a84f3c', '#7a8d74', '#b8a582', '#4c4e55', '#6a4a6a', '#c98a3a', '#355a4a', '#9a9f9c'];
export const TENTE = ['#b5343a', '#2f7d54', '#43598a', '#96592f', '#55555a', '#d07f3c', '#7a4a78', '#2f7f88'];
/** İç mekânın hafif renk tonu (aynı iç iki dükkânda tıpatıp aynı durmasın) */
export const TON = ['#ffffff', '#fff0dc', '#e8f1ff', '#ffe6e0', '#eaf6e6', '#f3e9ff'];

export const hashOf = (t: string) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
export const isStore = (s: Shop): s is Shop & { kind: StoreKind } => s.kind !== 'simit' && s.kind !== 'mevlevihane';
export interface Plan { sh: Shop & { kind: StoreKind }; ic: Tur; ayna: boolean; cephe: Cephe; boya: number; tente: number | null; ton: number; h: number }
/** Yan yana (aynı kaldırım) ya da karşılıklı duran dükkânlar */
export const yanYana = (a: Shop, b: Shop) => a.street === b.street && a.side === b.side && Math.abs(a.s - b.s) < (a.street === 'meydan' ? 24 : 10);
const karsi = (a: Shop, b: Shop) => a.street === b.street && a.street !== 'meydan' && a.side !== b.side && Math.abs(a.s - b.s) < 4;

export function dukkanPlani(shops: Shop[] = SHOPS): Plan[] {
  const L = shops.filter(isStore).sort((a, b) => (a.street < b.street ? -1 : a.street > b.street ? 1 : a.side - b.side || a.s - b.s)), out: Plan[] = [], say = new Map<string, number>(), n = (k: string) => say.get(k) ?? 0, art = (k: string) => say.set(k, n(k) + 1);
  /** En az cezalı seçenek; eşitlikte işletmenin kimliği belirler (her açılışta aynı) */
  const sec = <T,>(list: readonly T[], h: number, ceza: (x: T, i: number) => number) => { let best = 0, bv = Infinity; for (let k = 0; k < list.length; k++) { const i = (k + h) % list.length, v = ceza(list[i], i); if (v < bv - 1e-9) { bv = v; best = i; } } return best; };
  for (const sh of L) {
    const h = hashOf(sh.id), [ics, cs] = DUZEN[sh.kind], yan = out.filter((p) => yanYana(p.sh, sh)), kars = out.filter((p) => karsi(p.sh, sh)), sonuncu = yan[yan.length - 1];
    const ic = ics[sec(ics, h, (x) => n(x) + (yan.some((p) => p.ic === x) ? 100 : 0) + (kars.some((p) => p.ic === x) ? 30 : 0))];
    const ayna = n(ic) % 2 === 1, ton = n(ic) % TON.length;
    const cephe = cs[sec(cs, h >>> 5, (x) => n(`${ic}|${ayna}|${x}`) * 10 + n(`c${x}`) * 0.05 + (sonuncu?.cephe === x ? 6 : 0))];
    const boya = sec(BOYA, h >>> 8, (_, i) => n(`${ic}|${ayna}|${cephe}|${i}`) * 1000 + (yan.some((p) => p.boya === i) ? 200 : 0) + (kars.some((p) => p.boya === i) ? 40 : 0) + n(`${ic}b${i}`) * 5 + n(`b${i}`));
    const var_ = sh.kind === 'bufe' || (h >>> 11) % 5 < 2, tente = var_ ? sec(TENTE, h >>> 14, (_, i) => (yan.some((p) => p.tente === i) ? 100 : 0) + n(`t${i}`)) : null;
    for (const k of [ic, `${ic}|${ayna}|${cephe}`, `c${cephe}`, `${ic}|${ayna}|${cephe}|${boya}`, `${ic}b${boya}`, `b${boya}`, ...(tente === null ? [] : [`t${tente}`])]) art(k);
    out.push({ sh, ic, ayna, cephe, boya, tente, ton, h });
  }
  return out;
}
