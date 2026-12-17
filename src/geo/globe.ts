import { projection, toWorld } from './projection';

/**
 * Dünya küresi. Haritanın düz düzlemi (Türkiye merkezli eşit uzaklıklı izdüşüm, bkz. scripts/build-neighbors.mjs)
 * gerçek ölçekli bir küreye sarılır: düz düzlemde merkezden r uzaklıktaki nokta kürede r yay uzunluğundadır.
 * Türkiye'nin altındaki küçük bir alan düz bırakılır (kesik derinliği ≈ 8 birim, küre yarıçapı ≈ 384): Türkiye
 * haritası, il yükseklikleri ve oyun noktaları düz kalır, küre dışarıdan bakınca tam yuvarlak görünür.
 */
const CENTER: [number, number] = [35.2, 38.96];
export const [GLOBE_X, GLOBE_Z] = toWorld(...CENTER);
/** Merkezdeki Mercator ölçeğine eşit küre yarıçapı (dünya birimi) */
export const GLOBE_R = projection().scale() / Math.cos((CENTER[1] * Math.PI) / 180);
/** Düz düzlemdeki dünya diskinin yarıçapı: karşı kutup bu uzaklıkta */
export const WORLD_R = Math.PI * GLOBE_R;

/** Düz tepenin küreyle kesiştiği yarıçap: Türkiye (merkezden ≤ ~60) bunun epey içinde kalır */
const CUT = 80;
const DEPTH = GLOBE_R - Math.sqrt(GLOBE_R * GLOBE_R - CUT * CUT);
/** Küre merkezinin yüksekliği (düz tepe y = 0) */
export const GLOBE_CENTER_Y = -(GLOBE_R - DEPTH);
const BLEND = 6;   // düz tepe ile küre arasındaki yumuşak geçiş genişliği

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
}

/** Düz düzlemde merkeze uzaklık r → kesit profili [yatay yarıçap, yükseklik] */
function profile(r: number): [number, number] {
  const phi = Math.min(r / GLOBE_R, Math.PI);
  const rs = GLOBE_R * Math.sin(phi), ys = GLOBE_R * Math.cos(phi) + GLOBE_CENTER_Y;
  const w = smooth((r - 60) / 80);   // Türkiye çevresinde yatay ölçek birebir kalır
  return [r + w * (rs - r), smin(ys, 0, BLEND)];
}

/** Düz düzlemdeki (x, z) noktasını küre yüzeyine, yüzeyin h birim üstüne taşır. out: [x, y, z, nx, ny, nz] */
export function onGlobe(x: number, z: number, h: number, out: number[] = []): number[] {
  const dx = x - GLOBE_X, dz = z - GLOBE_Z;
  const r = Math.hypot(dx, dz);
  const c = r > 1e-9 ? dx / r : 1, s = r > 1e-9 ? dz / r : 0;
  const [rho, y] = profile(r);
  const a = profile(Math.max(0, r - 0.5)), b = profile(r + 0.5);
  let nr = -(b[1] - a[1]), ny = b[0] - a[0];
  const len = Math.hypot(nr, ny) || 1;
  nr /= len; ny /= len;
  out[0] = GLOBE_X + c * (rho + nr * h);
  out[1] = y + ny * h;
  out[2] = GLOBE_Z + s * (rho + nr * h);
  out[3] = c * nr; out[4] = ny; out[5] = s * nr;
  return out;
}
