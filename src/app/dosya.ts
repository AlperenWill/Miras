/**
 * Oyun dosyalarının indirilmesi (scripts/dosya-eklentisi.mjs ile birlikte çalışır; geliştirmede devre dışıdır):
 *  - adrese klasörün sürümü eklenir (?v=), böylece tarayıcı dosyayı bir kez indirir
 *  - .glb ve .bin için sıkıştırılmış .gz kopyası alınıp burada açılır; olmazsa asıl dosya indirilir
 */
declare const __DOSYA_SURUM__: Record<string, string> | undefined;
const SURUM: Record<string, string> = typeof __DOSYA_SURUM__ === 'undefined' ? {} : __DOSYA_SURUM__;

export function surumlu(adres: string, surum = SURUM, kok = typeof location === 'undefined' ? '' : location.origin): string {
  const yol = adres.startsWith(`${kok}/`) ? adres.slice(kok.length) : adres; if (yol[0] !== '/' || yol[1] === '/' || yol.includes('?')) return adres;
  const p = yol.split('/'), v = surum[p[1] === 'yer' ? `yer/${p[2]}` : p[1]];
  return v ? `${adres}?v=${v}` : adres;
}
/** .gz yanıtını açar. Sunucu Content-Encoding verdiyse tarayıcı zaten açmıştır; bir daha açılmaz (nav.bin'in kendisi de gzip'tir) */
export async function ac(r: Response): Promise<Response> {
  if (r.headers.get('content-encoding')) return r;
  const b = await r.arrayBuffer(), u = new Uint8Array(b, 0, Math.min(2, b.byteLength)); if (u[0] !== 0x1f || u[1] !== 0x8b) return new Response(b);
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')));
}
export function dosyaKur() {
  if (!Object.keys(SURUM).length) return;
  const asil = window.fetch.bind(window), acilir = typeof DecompressionStream !== 'undefined';
  window.fetch = async (girdi: RequestInfo | URL, ayar?: RequestInit) => {
    const adres = typeof girdi === 'string' ? girdi : girdi instanceof URL ? girdi.href : girdi.method === 'GET' ? girdi.url : '', a = surumlu(adres), m = /\.(glb|bin)\?v=/.exec(a); if (a === adres && !m) return asil(girdi, ayar);
    if (m && acilir) try { const r = await asil(a.replace('?v=', '.gz?v='), ayar); if (r.ok && !r.headers.get('content-type')?.includes('text/html')) return await ac(r); } catch { /* asıl dosyaya düş */ }
    return asil(a, ayar);
  };
}
