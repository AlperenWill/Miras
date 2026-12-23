/**
 * Vite eklentisi: /public altındaki oyun dosyalarını hızlı açtırır.
 *  - .glb ve .bin dosyalarının yanına derlemede .gz kopyası yazar (Vercel bu türleri kendisi sıkıştırmaz; kopya 3–4 kat küçüktür). Tarayıcıda src/app/dosya.ts açar.
 *  - Klasör içeriğinin özetini koda verir (__DOSYA_SURUM__). Adrese ?v=özet eklenir; içerik değişmedikçe dosya yeniden indirilmez (vercel.json).
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const dosyalar = (d) => readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap((e) => (e.isDirectory() ? dosyalar(join(d, e.name)) : [join(d, e.name)]));
/** React oyunlarının klasörleri: 'yer' alt klasörleriyle, kendi index.html'i olan bağımsız oyunlar hariç */
export function klasorler(kok) {
  return readdirSync(kok).filter((a) => statSync(join(kok, a)).isDirectory() && !existsSync(join(kok, a, 'index.html')))
    .flatMap((a) => (a === 'yer' ? readdirSync(join(kok, a)).map((b) => `yer/${b}`) : [a]));
}
export function dosyaEklentisi() {
  const kok = resolve('public'); let cikis = 'dist', derleme = false;
  return {
    name: 'miras-dosya',
    config(_c, { command }) {
      derleme = command === 'build'; const S = {};
      if (derleme) for (const k of klasorler(kok)) { const h = createHash('sha1'); for (const f of dosyalar(join(kok, k))) h.update(f.slice(kok.length)).update(readFileSync(f)); S[k] = h.digest('hex').slice(0, 8); }
      return { define: { __DOSYA_SURUM__: JSON.stringify(S) } };
    },
    configResolved(c) { cikis = resolve(c.root, c.build.outDir); },
    closeBundle() { if (derleme) for (const k of klasorler(kok)) for (const f of dosyalar(join(cikis, k))) if (/\.(glb|bin)$/.test(f)) writeFileSync(`${f}.gz`, gzipSync(readFileSync(f), { level: 9 })); },
  };
}
