/**
 * Aslanlı Yol aslanı: tek parça "yontulmuş" heykel.
 * Biçim bir uzaklık alanıyla (SDF) tanımlanır, Surface Nets ile üçgen ağına çevrilir.
 * Parçalar yumuşak birleşir (smin), göz ve ağız gerçek oyuk olarak kazınır; oyuklar ve bacak araları
 * köşe renginde koyulaşır (basit ortam kapanması). Yele ayrı ağdır: pul dokusu için silindirik UV taşır.
 * Yerel eksenler: +x başın yönü, y=0 heykelin ince taban taşının üstü, z yanlar.
 */
import * as THREE from 'three';

type P = [number, number, number];
const len3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** yumuşak birleşim */
const smin = (a: number, b: number, k: number) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };
/** yumuşak çıkarma: a'dan b'yi oy */
const ssub = (a: number, b: number, k: number) => -smin(-a, b, k);
const ell = (x: number, y: number, z: number, c: P, r: P) => {   // elipsoit (yaklaşık uzaklık)
  const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2];
  const k0 = len3(px, py, pz), k1 = len3(px / r[0], py / r[1], pz / r[2]);
  return k1 === 0 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
const rbox = (x: number, y: number, z: number, c: P, h: P, r: number) => {   // yuvarlatılmış kutu
  const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r;
  return len3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
};
const cap = (x: number, y: number, z: number, a: P, b: P, r: number) => {   // kapsül
  const pax = x - a[0], pay = y - a[1], paz = z - a[2], bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const h = clamp((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz), 0, 1);
  return len3(pax - bax * h, pay - bay * h, paz - baz * h) - r;
};

/** kuyruk: sağrıyı çevreleyen halka, sonra tabanda öne uzanır (xy düzleminde yol; kabartma +z yanında) */
const RUMP: P = [-1.6, 0.58, 0];
const TAIL: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let i = 0; i <= 14; i++) { const a = (100 + (i / 14) * 168) * (Math.PI / 180); out.push([RUMP[0] + 0.5 * Math.cos(a), RUMP[1] + 0.5 * Math.sin(a)]); }
  out.push([-1.3, 0.075], [-0.92, 0.075]);
  return out;
})();
const seg2 = (x: number, y: number, a: [number, number], b: [number, number]) => {
  const px = x - a[0], py = y - a[1], bx = b[0] - a[0], by = b[1] - a[1], h = clamp((px * bx + py * by) / (bx * bx + by * by), 0, 1);
  return Math.hypot(px - bx * h, py - by * h);
};

/** baş (ağız ve göz oyukları dahil). Fotoğraftaki gibi: kare, yüksekte tutulan baş; düz yüz, ağır kaş, iri açık ağız */
function lionHead(x: number, y: number, z: number): number {
  const az = Math.abs(z);
  let h = rbox(x, y, z, [1.42, 1.3, 0], [0.4, 0.4, 0.37], 0.12);
  h = smin(h, rbox(x, y, z, [1.76, 1.6, 0], [0.07, 0.065, 0.36], 0.04), 0.04);      // kaş çıkıntısı
  h = smin(h, rbox(x, y, z, [1.82, 1.4, 0], [0.06, 0.11, 0.17], 0.04), 0.05);       // yassı geniş burun
  h = smin(h, ell(x, y, az, [1.52, 1.24, 0.27], [0.28, 0.24, 0.13]), 0.06);         // yanaklar
  h = smin(h, rbox(x, y, z, [1.58, 0.87, 0], [0.24, 0.11, 0.31], 0.06), 0.06);      // alt çene
  h = smin(h, ell(x, y, az, [1.08, 1.68, 0.27], [0.1, 0.13, 0.07]), 0.04);          // küçük kulaklar
  h = ssub(h, ell(x, y, az, [1.15, 1.7, 0.33], [0.05, 0.08, 0.05]), 0.02);          // kulak çukuru
  // kükreyen ağız: önde tam genişlikte, köşelere doğru daralan derin oyuk
  h = ssub(h, ell(x, y, z, [1.98, 1.1, 0], [0.62, 0.15, 0.62]), 0.03);
  h = ssub(h, rbox(x, y, z, [1.9, 1.1, 0], [0.3, 0.11, 0.26], 0.05), 0.03);
  // gözler: kaşın altında, yüz köşesinde badem oyuk + göz küresi
  h = ssub(h, ell(x, y, az, [1.74, 1.5, 0.29], [0.11, 0.055, 0.11]), 0.02);
  h = Math.min(h, ell(x, y, az, [1.7, 1.5, 0.29], [0.06, 0.035, 0.07]));
  // köpek dişleri
  for (const s of [-1, 1]) {
    h = Math.min(h, cap(x, y, z, [1.75, 1.25, s * 0.22], [1.76, 1.13, s * 0.22], 0.032));
    h = Math.min(h, cap(x, y, z, [1.74, 0.95, s * 0.2], [1.75, 1.05, s * 0.2], 0.028));
  }
  return h;
}

/** yelesiz gövde (kuyruk kabartması hariç) */
function lionBody(x: number, y: number, z: number): number {
  const az = Math.abs(z);
  let d = rbox(x, y, z, [-0.55, 0.55, 0], [1.1, 0.55, 0.42], 0.3);                  // düz sırtlı uzun gövde
  d = smin(d, ell(x, y, z, RUMP, [0.58, 0.6, 0.47]), 0.2);                           // iri yuvarlak sağrı
  d = smin(d, ell(x, y, az, [-1.55, 0.52, 0.28], [0.5, 0.46, 0.22]), 0.12);          // but şişkinliği
  d = smin(d, ell(x, y, z, [0.55, 0.68, 0], [0.62, 0.62, 0.46]), 0.22);              // omuz, göğüs
  d = smin(d, cap(x, y, z, [0.35, 0.9, 0], [1.2, 1.25, 0], 0.4), 0.15);              // kalın boyun
  d = smin(d, ell(x, y, z, [1.05, 0.5, 0], [0.55, 0.48, 0.34]), 0.15);               // çene altındaki göğüs
  // ön bacaklar: omuzdan dirseğe, sonra tabanda öne; patiler çenenin altında yan yana
  d = smin(d, cap(x, y, az, [0.62, 0.62, 0.3], [0.48, 0.24, 0.32], 0.2), 0.1);
  d = smin(d, cap(x, y, az, [0.5, 0.19, 0.3], [1.85, 0.16, 0.27], 0.165), 0.08);
  d = smin(d, rbox(x, y, az, [1.98, 0.13, 0.27], [0.17, 0.13, 0.15], 0.08), 0.05);
  for (const t of [-0.1, -0.035, 0.035, 0.1]) d = smin(d, ell(x, y, az, [2.13, 0.1, 0.27 + t], [0.07, 0.095, 0.04]), 0.015);   // parmaklar
  // arka pati: butun altından öne
  d = smin(d, rbox(x, y, az, [-1.05, 0.11, 0.4], [0.26, 0.11, 0.13], 0.08), 0.06);
  for (const t of [-0.08, 0, 0.08]) d = smin(d, ell(x, y, az, [-0.8, 0.085, 0.4 + t], [0.07, 0.085, 0.045]), 0.015);
  return smin(d, lionHead(x, y, z), 0.1);
}

/** taş gövde: gövde + kuyruk kabartması (yüzeyi izleyen şerit) */
export function lionStone(x: number, y: number, z: number): number {
  const d = lionBody(x, y, z);
  let band = 1e9;
  for (let i = 0; i < TAIL.length - 1; i++) band = Math.min(band, seg2(x, y, TAIL[i], TAIL[i + 1]));
  const tip = ell(x, y, z, [-0.86, 0.09, 0.5], [0.14, 0.09, 0.09]);                   // kuyruk ucu püskülü
  const tail = Math.min(Math.max(d - 0.11, band - 0.075, 0.2 - z), tip);
  return Math.max(smin(d, tail, 0.02), -y);                                            // taban düz
}

/** yele arka sınırı: ensenin arkasından dirseğe doğru öne kıvrılır */
const maneRear = (y: number) => 0.0 + 0.95 * Math.max(0, 0.98 - y) ** 1.5;

/** yele: boyun, ense ve çene altını saran pullu kabartma. Başa yaklaştıkça incelip gövdeye karışır (keskin kesik yok). */
export function lionMane(x: number, y: number, z: number): number {
  const hd = lionHead(x, y, z), fade = clamp((hd - 0.03) / 0.14, 0, 1);
  // +0,012: inceldiği yerde taşın biraz içinde kalır (iki yüzey üst üste binip titreşmesin)
  const shell = lionBody(x, y, z) - (0.05 + 0.04 * clamp(x, 0, 1)) * fade + 0.012;
  const region = Math.max(maneRear(y) - x, 0.3 - y, x - 1.8, 0.01 - hd);
  return Math.max(shell, region);
}

/** yele UV'si: boyun ekseni çevresinde açı (24 pul bir tur, dikiş ensenin üstünde) ve eksen boyunca uzunluk */
const NECK_A: P = [0.35, 0.9, 0], NECK_D: P = (() => { const l = Math.hypot(0.85, 0.35); return [0.85 / l, 0.35 / l, 0]; })();
function maneUV(x: number, y: number, z: number): [number, number] {
  const px = x - NECK_A[0], py = y - NECK_A[1], t = px * NECK_D[0] + py * NECK_D[1];
  const down = -(px * -NECK_D[1] + py * NECK_D[0]);   // eksene dik, aşağı bakan bileşen
  return [(Math.atan2(z, down) / (2 * Math.PI)) * 3, (t - 0.8 * Math.max(0, 0.95 - y)) / 1.28];   // göğüste pullar aşağı akar
}

/** Naive Surface Nets: f < 0 içeri. Normaller alan eğiminden. */
export function surfaceNets(f: (x: number, y: number, z: number) => number, min: P, max: P, step: number) {
  const nx = Math.ceil((max[0] - min[0]) / step) + 1, ny = Math.ceil((max[1] - min[1]) / step) + 1, nz = Math.ceil((max[2] - min[2]) / step) + 1;
  const F = new Float32Array(nx * ny * nz), id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  // dar bant: 4×4×4'lük blokların merkezine bak; yüzeyden uzak bloklar tek değerle doldurulur
  const B = 4, reach = B * step * 0.87 * 1.6 + step;
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
    const ek = Math.min(bk + B, nz), ej = Math.min(bj + B, ny), ei = Math.min(bi + B, nx);
    const dc = f(min[0] + ((bi + ei - 1) / 2) * step, min[1] + ((bj + ej - 1) / 2) * step, min[2] + ((bk + ek - 1) / 2) * step);
    const far = Math.abs(dc) > reach;
    for (let k = bk; k < ek; k++) for (let j = bj; j < ej; j++) for (let i = bi; i < ei; i++)
      F[id(i, j, k)] = far ? dc : f(min[0] + i * step, min[1] + j * step, min[2] + k * step);
  }
  const cx = nx - 1, cy = ny - 1, cz = nz - 1, V = new Int32Array(cx * cy * cz).fill(-1), cid = (i: number, j: number, k: number) => i + cx * (j + cy * k);
  const pos: number[] = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const c = new Float32Array(8);
  for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
    let neg = 0;
    for (let n = 0; n < 8; n++) { c[n] = F[id(i + (n & 1), j + ((n >> 1) & 1), k + ((n >> 2) & 1))]; if (c[n] < 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (const [a, b] of E) {
      if ((c[a] < 0) === (c[b] < 0)) continue;
      const t = c[a] / (c[a] - c[b]);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; m++;
    }
    V[cid(i, j, k)] = pos.length / 3;
    pos.push(min[0] + (i + sx / m) * step, min[1] + (j + sy / m) * step, min[2] + (k + sz / m) * step);
  }
  const idx: number[] = [];
  const quad = (a: number, b: number, cc: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || cc < 0 || d < 0) return;
    if (flip) idx.push(a, d, cc, a, cc, b); else idx.push(a, b, cc, a, cc, d);
  };
  for (let k = 1; k < cz; k++) for (let j = 1; j < cy; j++) for (let i = 0; i < cx; i++) {   // x yönlü kenarlar
    const a = F[id(i, j, k)] < 0, b = F[id(i + 1, j, k)] < 0; if (a === b) continue;
    quad(V[cid(i, j - 1, k - 1)], V[cid(i, j, k - 1)], V[cid(i, j, k)], V[cid(i, j - 1, k)], a);
  }
  for (let k = 1; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 1; i < cx; i++) {   // y yönlü
    const a = F[id(i, j, k)] < 0, b = F[id(i, j + 1, k)] < 0; if (a === b) continue;
    quad(V[cid(i - 1, j, k - 1)], V[cid(i - 1, j, k)], V[cid(i, j, k)], V[cid(i, j, k - 1)], a);
  }
  for (let k = 0; k < cz; k++) for (let j = 1; j < cy; j++) for (let i = 1; i < cx; i++) {   // z yönlü
    const a = F[id(i, j, k)] < 0, b = F[id(i, j, k + 1)] < 0; if (a === b) continue;
    quad(V[cid(i - 1, j - 1, k)], V[cid(i, j - 1, k)], V[cid(i, j, k)], V[cid(i - 1, j, k)], a);
  }
  // normaller alan eğiminden; üçgen yönü normale uydurulur
  const nrm = new Float32Array(pos.length), e = step * 0.5;
  for (let v = 0; v < pos.length; v += 3) {
    const [x, y, z] = [pos[v], pos[v + 1], pos[v + 2]];
    const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), l = len3(gx, gy, gz) || 1;
    nrm[v] = gx / l; nrm[v + 1] = gy / l; nrm[v + 2] = gz / l;
  }
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, cc] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[cc] - pos[a], wy = pos[cc + 1] - pos[a + 1], wz = pos[cc + 2] - pos[a + 2];
    const fx = uy * wz - uz * wy, fy = uz * wx - ux * wz, fz = ux * wy - uy * wx;
    if (fx * (nrm[a] + nrm[b] + nrm[cc]) + fy * (nrm[a + 1] + nrm[b + 1] + nrm[cc + 1]) + fz * (nrm[a + 2] + nrm[b + 2] + nrm[cc + 2]) < 0) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; }
  }
  return { pos: new Float32Array(pos), nrm, idx };
}

/** Oyuk ve kıvrımlarda koyulaşan köşe rengi (iki adımlı ortam kapanması) */
function occlusion(f: (x: number, y: number, z: number) => number, pos: Float32Array, nrm: Float32Array, base: P) {
  const col = new Float32Array(pos.length);
  for (let v = 0; v < pos.length; v += 3) {
    let o = 0;
    for (const dd of [0.05, 0.14, 0.3]) o += clamp(f(pos[v] + nrm[v] * dd, pos[v + 1] + nrm[v + 1] * dd, pos[v + 2] + nrm[v + 2] * dd) / dd, 0, 1);
    const ao = 0.32 + 0.68 * Math.pow(o / 3, 1.4) * (0.82 + 0.18 * clamp(pos[v + 1] / 0.4, 0, 1));   // tabana yakın biraz koyu
    col[v] = base[0] * ao; col[v + 1] = base[1] * ao; col[v + 2] = base[2] * ao;
  }
  return col;
}

export type RawMesh = { pos: Float32Array; nrm: Float32Array; uv: Float32Array; col: Float32Array; idx: Uint32Array };
export type RawLion = { stone: RawMesh; mane: RawMesh };

function build(f: (x: number, y: number, z: number) => number, ao: (x: number, y: number, z: number) => number, min: P, max: P, step: number, uv: (x: number, y: number, z: number) => [number, number]): RawMesh {
  const { pos, nrm, idx } = surfaceNets(f, min, max, step), uvs = new Float32Array((pos.length / 3) * 2);
  for (let v = 0, w = 0; v < pos.length; v += 3, w += 2) [uvs[w], uvs[w + 1]] = uv(pos[v], pos[v + 1], pos[v + 2]);
  return { pos, nrm, uv: uvs, col: occlusion(ao, pos, nrm, [1, 1, 1]), idx: new Uint32Array(idx) };
}

/** Aslan ağlarının ham dizileri (Web Worker'da üretilir). hi: yakın görünüm (≈3,8 cm ızgara), değilse hafif sürüm. */
export function sculptLionRaw(hi: boolean): RawLion {
  const step = hi ? 0.038 : 0.085;
  // ortam kapanması gövde ve yelenin birleşimine göre: yele dibi ve gövde arası gölgelenir
  const both = (x: number, y: number, z: number) => Math.min(lionStone(x, y, z), lionMane(x, y, z));
  return {
    stone: build(lionStone, both, [-2.3, -0.05, -0.65], [2.3, 1.85, 0.65], step, (x, y, z) => [(x + z * 0.6) / 1.4, y / 1.4]),
    mane: build(lionMane, both, [-0.15, 0.2, -0.65], [1.9, 1.7, 0.65], step, maneUV),
  };
}

export function toGeometry(m: RawMesh) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(m.uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(m.col, 3));
  g.setIndex(m.pos.length / 3 > 65535 ? new THREE.BufferAttribute(m.idx, 1) : new THREE.BufferAttribute(Uint16Array.from(m.idx), 1));
  g.computeBoundingSphere();
  return g;
}

export function sculptLion(hi: boolean) {
  const r = sculptLionRaw(hi);
  return { stone: toGeometry(r.stone), mane: toGeometry(r.mane) };
}
