/**
 * Kemerli duvar üreticisi: düz ya da eğri bir hat boyunca, kalınlığı olan ve kemer açıklıkları kesilmiş duvar.
 * Duvar, hat boyunca ince dikey şeritlerden kurulur (s: hat üzerindeki uzaklık, m). Her şeritte duvarın dolu kısmı
 * [y0, y1(s)] aralığından açıklıklar çıkarılarak bulunur; ön ve arka yüz, kemer içi (sofit), denizlik ve söve yüzleri eklenir.
 * UV dünya ölçeğindedir (u = s / uv[0], v = y / uv[1]): doku duvar boyunca kesintisiz tekrar eder.
 */
import * as THREE from 'three';

export interface Path { length: number; at: (s: number) => [number, number]; normal: (s: number) => [number, number] }
/** A'dan B'ye düz hat; normal hattın soluna bakar */
export function line(ax: number, az: number, bx: number, bz: number): Path {
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L;
  return { length: L, at: (s) => [ax + dx * s, az + dz * s], normal: () => [-dz, dx] };
}
/** (cx, cz) merkezli, r yarıçaplı yay; a0 → a1 açısı (radyan, +x'ten +z'ye). Normal merkeze bakar. */
export function arc(cx: number, cz: number, r: number, a0: number, a1: number): Path {
  const k = Math.sign(a1 - a0) || 1;
  return { length: Math.abs(a1 - a0) * r, at: (s) => { const a = a0 + (k * s) / r; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; },
    normal: (s) => { const a = a0 + (k * s) / r; return [-Math.cos(a), -Math.sin(a)]; } };
}

/** Açıklık: [s0, s1] arasında, yBot'tan başlayan; üstü ySpring'den çıkan `arches` adet eşit yarım daire kemer (aralarında sütun durur) */
export interface Opening { s0: number; s1: number; yBot: number; ySpring: number; arches?: number }
/** s noktasında açıklığın üst kenarı (kemer eğrisi) */
export function archTop(o: Opening, s: number): number {
  const n = o.arches ?? 1, w = (o.s1 - o.s0) / n, k = Math.min(n - 1, Math.max(0, Math.floor((s - o.s0) / w))), c = o.s0 + (k + 0.5) * w, r = w / 2;
  return o.ySpring + Math.sqrt(Math.max(0, r * r - (s - c) * (s - c)));
}
export interface WallOpts { y0: number; y1: number | ((s: number) => number); thick: number; openings?: Opening[]; step?: number; uv?: [number, number] }

export function archWall(path: Path, o: WallOpts): THREE.BufferGeometry {
  const top = typeof o.y1 === 'number' ? (() => o.y1 as number) : o.y1, h = o.thick / 2, [uw, uh] = o.uv ?? [4, 4];
  // yalnızca bu yükseklik bandına değen açıklıklar (aynı aralıkta üst üste iki kat kemer olabilir)
  const ops = (o.openings ?? []).filter((p) => p.yBot < top((p.s0 + p.s1) / 2) && p.ySpring + (p.s1 - p.s0) / (p.arches ?? 1) / 2 > o.y0);
  // örnek noktaları: düzenli adım + tüm açıklık ve kemer sınırları; kemer içinde daha sık
  const ss = new Set<number>([0, path.length]);
  for (let s = 0; s < path.length; s += o.step ?? 0.5) ss.add(s);
  for (const p of ops) { const n = p.arches ?? 1, w = (p.s1 - p.s0) / n; for (let k = 0; k <= n; k++) ss.add(p.s0 + k * w); const st = Math.min(0.25, w / 18); for (let s = p.s0; s < p.s1; s += st) ss.add(s); }
  const S = [...ss].filter((s) => s >= 0 && s <= path.length).sort((a, b) => a - b);
  const pos: number[] = [], uv: number[] = [];
  const P = (s: number, d: number, y: number): [number, number, number] => { const [x, z] = path.at(s), [nx, nz] = path.normal(s); return [x + nx * d, y, z + nz * d]; };
  const quad = (a: number[], b: number[], c: number[], d: number[], ua: number[], ub: number[], uc: number[], ud: number[]) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); uv.push(...ua, ...ub, ...uc, ...ua, ...uc, ...ud); };
  const face = (s0: number, s1: number, ya0: number, ya1: number, yb0: number, yb1: number) => {   // ön + arka yüz: s0'da [ya0, ya1], s1'de [yb0, yb1]
    for (const d of h > 0 ? [-h, h] : [0]) quad(P(s0, d, ya0), P(s1, d, yb0), P(s1, d, yb1), P(s0, d, ya1), [s0 / uw, ya0 / uh], [s1 / uw, yb0 / uh], [s1 / uw, yb1 / uh], [s0 / uw, ya1 / uh]);
  };
  const flat = (s0: number, s1: number, ya: number, yb: number) => h > 0 && quad(P(s0, -h, ya), P(s1, -h, yb), P(s1, h, yb), P(s0, h, ya), [s0 / uw, -h / uh], [s1 / uw, -h / uh], [s1 / uw, h / uh], [s0 / uw, h / uh]);   // yatay-ish kalınlık yüzü
  for (let i = 0; i < S.length - 1; i++) {
    const a = S[i], b = S[i + 1]; if (b - a < 1e-6) continue;
    const m = (a + b) / 2, ta = top(a), tb = top(b), op = ops.find((p) => m > p.s0 && m < p.s1);
    if (!op) { face(a, b, o.y0, ta, o.y0, tb); continue; }
    const ka = Math.min(archTop(op, a), ta), kb = Math.min(archTop(op, b), tb);
    if (op.yBot > o.y0) { const ya = Math.min(op.yBot, ta), yb = Math.min(op.yBot, tb); face(a, b, o.y0, ya, o.y0, yb); if (op.yBot < Math.min(ta, tb)) flat(a, b, op.yBot, op.yBot); }   // denizlik
    if (ka < ta || kb < tb) { const ya = Math.max(ka, o.y0), yb = Math.max(kb, o.y0); face(a, b, ya, ta, yb, tb); if (Math.max(ka, kb) > o.y0) flat(a, b, ya, yb); }   // kemer içi
  }
  for (const p of ops) for (const s of [p.s0, p.s1]) {   // söveler
    const y0 = Math.max(p.yBot, o.y0), y1 = Math.min(p.ySpring, top(s)); if (h === 0 || y1 <= y0 || s <= 0 || s >= path.length) continue;
    quad(P(s, -h, y0), P(s, h, y0), P(s, h, y1), P(s, -h, y1), [-h / uw, y0 / uh], [h / uw, y0 / uh], [h / uw, y1 / uh], [-h / uw, y1 / uh]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
}

/** Yuvarlak kemerli pencere camı (alt kenar merkezde değil: şeklin merkezi 0,0) */
export function archPane(w: number, h: number): THREE.ShapeGeometry {
  const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, -h / 2); s.lineTo(r, -h / 2); s.lineTo(r, h / 2 - r); s.absarc(0, h / 2 - r, r, 0, Math.PI, false); s.lineTo(-r, -h / 2);
  return new THREE.ShapeGeometry(s, 10);
}
