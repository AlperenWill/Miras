/**
 * Şehrin kuşbakışı dokusu (prosedürel): su maskesi (panorama.isWater) + karada sık çatı dokusu (kiremit, gri düz dam, beyaz),
 * sokak boşlukları ve yer yer yeşillik. Terasta uzak arazinin üstüne serilir: tek tek bina çizilemeyen uzaklıkta şehrin
 * "dolu" görünmesini sağlar. Kattaki İstanbul maketinin tablası da aynı dokuyu kullanır.
 * Ölçek: doku `extent` metrelik kareyi kaplar, merkez kule (0, 0). `clearR` içinde sahte çatı çizilmez (terasta orada gerçek binalar durur).
 */
import * as THREE from 'three';
import { isWater } from './panorama';

const cache = new Map<string, THREE.CanvasTexture>();
export function cityMapTexture(extent: number, size = 2048, clearR = 0) {
  const key = `${extent}:${size}:${clearR}`; const hit = cache.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d')!;
  let s = 97; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const m = size / extent, toW = (px: number) => (px / size - 0.5) * extent;
  // su maskesi (kaba ızgarada), sonra karayı doldur
  const M = 256, cell = size / M;
  const water: boolean[] = [];
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) water.push(isWater(toW((i + 0.5) * cell), toW((j + 0.5) * cell)));
  g.fillStyle = '#a49b90'; g.fillRect(0, 0, size, size);   // sokak / zemin tonu
  // uzaktan şehir krem-beyaz bir kütle, aralarda kiremit: ortalaması pembe değil açık bej kalsın
  const roofs = ['#a86a52', '#b6765a', '#9e5f49', '#d8d0c2', '#e4ddd0', '#cfc6b8', '#ece6da', '#d6d0c4', '#bdb4a7', '#c9c2b6', '#e0d4c0', '#b07c62'];
  const blk = Math.max(2, 15 * m);   // ~15 m'lik yapı adası
  for (let y = 0; y < size; y += blk * (0.9 + r() * 0.3)) {
    for (let x = 0; x < size; x += blk * (0.8 + r() * 0.5)) {
      const w = blk * (0.55 + r() * 0.5), h = blk * (0.55 + r() * 0.4);
      if (clearR && Math.hypot(toW(x), toW(y)) < clearR) continue;   // burada gerçek binalar var: zemin yalnız sokak tonu
      g.fillStyle = r() < 0.035 ? '#6f8156' : roofs[Math.floor(r() * roofs.length)];
      g.fillRect(x + r() * blk * 0.2, y + r() * blk * 0.2, w, h);
      if (r() < 0.5) { g.fillStyle = 'rgba(40,30,25,.18)'; g.fillRect(x + w * 0.5, y, Math.max(1, w * 0.06), h); }   // mahya / gölge
    }
  }
  // su: düz renk, kıyıda hafif açık şerit
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) if (water[j * M + i]) { g.fillStyle = '#3f6f88'; g.fillRect(i * cell - 0.5, j * cell - 0.5, cell + 1, cell + 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  cache.set(key, t); return t;
}
