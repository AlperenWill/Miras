/**
 * Ortak oyun ayarları (bütün oyunlarda geçerli, tarayıcıda saklanır).
 * Konya / Antalya oyunlarındaki ayarlar sayfasına benzer: grafik kalitesi, ses, ses seviyesi, sesli anlatım, bakış hassasiyeti.
 * Adresteki ?q=low|medium|high her zaman önceliklidir (test ve hata ayıklama için).
 */
import { useMemo } from 'react';
import { create } from 'zustand';

export type Quality = 'auto' | 'low' | 'medium' | 'high';
export type Tier = 'low' | 'medium' | 'high';
export interface GameSettings { quality: Quality; muted: boolean; volume: number; tts: boolean; sensitivity: number; battery: boolean; pointerLock: boolean }
const KEY = 'miras-oyun-ayarlari';
const DEFAULTS: GameSettings = { quality: 'auto', muted: false, volume: 0.8, tts: true, sensitivity: 1, battery: false, pointerLock: false };
function load(): GameSettings { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return DEFAULTS; } }

export const useSettings = create<GameSettings & { set: (p: Partial<GameSettings>) => void }>((set, get) => ({
  ...load(),
  set: (p) => { set(p); try { const { set: _s, ...rest } = { ...get(), ...p }; void _s; localStorage.setItem(KEY, JSON.stringify(rest)); } catch { /* gizli sekme: yalnız bu oturum */ } },
}));

/** Adresle sabitlenmiş kalite (?q=) */
export const urlQuality = (): Tier | null => { const q = new URLSearchParams(location.search).get('q'); return q === 'low' || q === 'medium' || q === 'high' ? q : null; };
const SIRA: Tier[] = ['low', 'medium', 'high'];
/** Ekran kartının adına göre çıkılabilecek en yüksek kalite. Çekirdek sayısı yetmez: 8 iş parçacıklı dizüstülerin çoğunda kart işlemciye gömülüdür */
export function gpuTier(ad: string): Tier {
  if (/SwiftShader|llvmpipe|Basic Render|Mali-[4T]|Adreno \(TM\) [1-5]\d\d|PowerVR|\bHD Graphics|UHD Graphics(?! 7)|\bGMA\b|Radeon(\(TM\))? (HD|R[2-5]\b)|Vega [23]\b|GeForce (GT|MX\d*|[2-9]\d\d(M|A)?)\b(?! ?X)/i.test(ad)) return 'low';
  if (/Intel(?!.*\bArc\b.*[AB]\d{3})|Radeon(\(TM\))?( Vega \d+)? Graphics|Radeon(\(TM\))? (Vega|\d{3}M\b)|GeForce GTX? ?[4-9]\d\d/i.test(ad)) return 'medium';
  return 'high';
}
let kart: Tier | null = null;
function kartKademesi(): Tier {
  if (kart) return kart;
  try {
    const gl = document.createElement('canvas').getContext('webgl'), ek = gl?.getExtension('WEBGL_debug_renderer_info');
    kart = gl ? gpuTier(String(gl.getParameter(ek ? ek.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) : 'low'; gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { kart = 'medium'; }
  return kart;
}
/** Bu cihazda takılma görüldüyse öğrenilen kalite ve çözünürlük ölçeği; bir hafta sonra yeniden denenir */
const OGRENILEN = 'miras-akicilik', HAFTA = 7 * 864e5;
interface Ogrenilen { t: Tier; o: number; g: number }
function ogrenilen(): Ogrenilen | null { try { const d = JSON.parse(localStorage.getItem(OGRENILEN) ?? 'null') as Ogrenilen | null; return d && SIRA.includes(d.t) && d.o > 0.4 && d.o <= 1 && Date.now() - d.g < HAFTA ? d : null; } catch { return null; } }
export function ogren(t: Tier, o: number) { try { localStorage.setItem(OGRENILEN, JSON.stringify({ t, o, g: Date.now() })); } catch { /* gizli sekme */ } }
/** Cihaza göre otomatik kalite: bellek, çekirdek, ekran kartı ve önceki takılmalar */
export function autoTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 3 || (nav.hardwareConcurrency ?? 8) <= 4) return 'low';
  const L: Tier[] = [matchMedia('(pointer: coarse)').matches ? 'medium' : 'high', kartKademesi(), ogrenilen()?.t ?? 'high'];
  return SIRA[Math.min(...L.map((t) => SIRA.indexOf(t)))];
}
/** Başlangıç kalitesi: adres > kullanıcı seçimi > pil tasarrufu > otomatik */
export function initialTier(s: GameSettings = useSettings.getState()): Tier { return urlQuality() ?? (s.battery ? 'low' : s.quality !== 'auto' ? s.quality : autoTier()); }
/** Kare hızı düşünce kademeyi otomatik indirme yalnız "Otomatik"te açık */
export const adaptive = (s: GameSettings = useSettings.getState()) => !urlQuality() && !s.battery && s.quality === 'auto';

/** Çözünürlük ölçeği: en düşük kalitede de takılıyorsa Akici küçültür */
const olcek = { v: null as number | null };
const olcekAl = () => (adaptive() ? (olcek.v ??= ogrenilen()?.o ?? 1) : 1);
export const olcekKoy = (v: number) => { olcek.v = v; };
export const olcekSimdi = olcekAl;
/** Canvas dpr değeri: verilen aralığı çözünürlük ölçeğiyle çarpar */
export function dprOlcekli(d: number | [number, number]): number | [number, number] { const k = olcekAl(); return k === 1 ? d : Array.isArray(d) ? Math.min(d[1], Math.max(d[0], window.devicePixelRatio || 1)) * k : d * k; }
export const dprFor = (t: Tier) => dprOlcekli(t === 'high' ? [1, 2] : t === 'medium' ? [1, 1.5] : [0.75, 1]);

/**
 * Oyun sırasında takılınca açılır (Akici). Sahne yeniden kurulmaz: kademe değişse bütün dokular ve gölgelendiriciler baştan yüklenir, oyun saniyelerce donar.
 * Son işlem yalnız ucuz geçişlere iner. Düşük kademe bir sonraki açılışta uygulanır (ogren).
 */
export const useHafif = create(() => ({ on: false }));
export const hafiflet = () => useHafif.setState({ on: true });
/** Oyundan çıkınca ya da kalite seçimi değişince */
export const hafifSifirla = () => { olcek.v = null; useHafif.setState({ on: false }); };

/** Oyunun kalitesi: menüdeki seçimi hemen uygular; `hafiflet` yalnız Otomatik'te takılınca çağrılır (Akici) */
export function useTier(): [Tier, () => void] {
  const s = useSettings(), secim = `${s.quality}${s.battery}`;
  return [useMemo(() => initialTier(useSettings.getState()), [secim]), hafiflet];   // eslint-disable-line react-hooks/exhaustive-deps
}
