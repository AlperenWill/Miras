/** İnsan modeli dosyası (scripts/blender/galata_insan.py çıktısı; saf): 3 ayrıntı düzeyi, kemik ağırlıkları, parça türleri */
import type { Tel } from './hareket';
export const PARCA = { ten: 0, sac: 1, ust: 2, alt: 3, ayak: 4, sabit: 5, aksan: 6, telefon: 7, canta: 8 } as const;
export interface Duzey { pos: Int16Array; nor: Int8Array; uv: Uint16Array; kemik: Uint8Array; agirlik: Uint8Array; index: Uint16Array }
export interface Insan { kemik: number[][]; boy: number; tel: Tel; duzey: Duzey[] }
export const OLCEK = 1 / 15000;
export function parseInsan(buf: ArrayBuffer): Insan {
  const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as { kemik: number[][]; boy: number; tel: Tel; lod: [number, number][] };
  let o = 4 + n; const al = <T,>(C: { new (b: ArrayBuffer, o: number, n: number): T; BYTES_PER_ELEMENT: number }, k: number) => { const a = new C(buf, o, k); o += Math.ceil((k * C.BYTES_PER_ELEMENT) / 4) * 4; return a; };
  return { kemik: h.kemik, boy: h.boy, tel: h.tel, duzey: h.lod.map(([v, i]) => ({ pos: al(Int16Array, v * 4), nor: al(Int8Array, v * 4), uv: al(Uint16Array, v * 2), kemik: al(Uint8Array, v * 4), agirlik: al(Uint8Array, v * 4), index: al(Uint16Array, i) })) };
}
