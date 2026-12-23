/** Paketli (zip) oyunların ziyaretçi betiği: src/app/games/shared/insan/paket.ts → public/miras-insan/insan.js. İnsan kodu değişince yeniden çalıştır. */
import { build } from 'esbuild';
const bos = { name: 'bos', setup(b) {   // React bileşenleri pakette kullanılmaz
  b.onResolve({ filter: /^(react|react\/jsx-runtime|@react-three\/fiber)$/ }, (a) => ({ path: a.path, namespace: 'bos' }));
  b.onLoad({ filter: /.*/, namespace: 'bos' }, () => ({ contents: 'const f=()=>{};export{f as useEffect,f as useMemo,f as useRef,f as useState,f as useFrame,f as useThree,f as jsx,f as jsxs,f as Fragment};export default f;', loader: 'js' }));
} };
const r = await build({ entryPoints: ['src/app/games/shared/insan/paket.ts'], outfile: 'public/miras-insan/insan.js', bundle: true, minify: true, format: 'iife', target: 'es2020', jsx: 'automatic', plugins: [bos], metafile: true, legalComments: 'none',
  define: { 'import.meta.env.BASE_URL': 'MIRAS_KOK', 'import.meta.env.DEV': 'false' }, banner: { js: '/* Miras. — ziyaretçiler (scripts/insan-paket.mjs ile üretilir) */\nvar MIRAS_KOK=new URL("..",document.currentScript.src).href;' } });
console.log('insan.js', Math.round(Object.values(r.metafile.outputs)[0].bytes / 1024) + ' KB');
