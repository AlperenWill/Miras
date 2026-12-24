/**
 * Kapalıçarşı — kalabalık simülasyonu (saf ajan mantığı).
 *
 * NEDEN SOKAK GRAFI ÜZERİNDE AJAN?
 *   500+ kişi için kuvvet tabanlı (sosyal kuvvet) bir model O(n²) ya da uzamsal ızgara ister; mobilde pahalı. Çarşıda insanlar zaten
 *   sokak boyunca akar: her ajan bir sokak kenarında 1B konumla (t) + şerit kaydırmasıyla (lane) temsil edilir. Güncelleme O(n).
 *
 * AJAN MATEMATİĞİ (her karede, dt saniye):
 *   konum   p = A + d·t + n·lane          (A: kenarın başı, d: birim yön, n: sola dik birim vektör)
 *   ilerleme t ← t + s·v·dt               (s = ±1 yön; v ~ 1,0–1,5 m/sn)
 *   kavşak: t uç noktayı aşınca bağlı kenarlardan biri seçilir; ağırlıklar: düz devam 2, dönüş 1, geri dönüş 0,15 (çıkmazda 1)
 *   vitrin: yürürken her saniye p=0,06 olasılıkla duvara yakın şeride kayıp 2–6 sn durur ve dükkâna döner
 *   sohbet: p=0,02 olasılıkla aynı kenarda 2 m içindeki biriyle birlikte 3–5 sn durur, yüz yüze bakarlar
 *   oyuncudan kaçınma: oyuncu 1,4 m içindeyse şerit oyuncudan uzağa kayar (1,6 m/sn) ve hız yarıya iner
 *   yönelim: yaw ← yaw + Δ·(1 − e^(−10·dt)) (ani dönüş yok)
 *
 * ÇİZİM: BazaarGame › CrowdView; ajanlar ortak insan modelleriyle çizilir (shared/insan/rehber.tsx).
 */
import { rng, type Layout, type V2 } from './ProceduralStreetGenerator';

export interface Agent { e: number; s: 1 | -1; t: number; lane: number; laneTo: number; v: number; state: 0 | 1 | 2; timer: number; x: number; z: number; yaw: number; partner: number }
export interface Crowd { agents: Agent[]; adj: Map<number, number[]>; edges: { a: number; b: number; A: V2; B: V2; d: V2; n: V2; len: number; w: number }[] }

export function createCrowd(L: Layout, n: number, seed: number): Crowd {
  const r = rng(seed ^ 0x9e3779b9), edges = L.edges.filter((e) => e.b >= 0).map((e) => {
    const A = L.nodes[e.a]!, B = L.nodes[e.b]!, len = Math.hypot(B.x - A.x, B.z - A.z), d: V2 = [(B.x - A.x) / len, (B.z - A.z) / len];
    return { a: e.a, b: e.b, A: [A.x, A.z] as V2, B: [B.x, B.z] as V2, d, n: [-d[1], d[0]] as V2, len, w: e.w };
  });
  const adj = new Map<number, number[]>(); edges.forEach((e, k) => { for (const nd of [e.a, e.b]) adj.set(nd, [...(adj.get(nd) ?? []), k]); });
  const total = edges.reduce((s, e) => s + e.len * e.w, 0), agents: Agent[] = [];
  for (let i = 0; i < n; i++) {
    // yoğunluk sokak alanıyla orantılı (geniş ana caddede daha kalabalık)
    let x = r() * total, k = 0; while (k < edges.length - 1 && x > edges[k].len * edges[k].w) { x -= edges[k].len * edges[k].w; k++; }
    const e = edges[k], lane = (r() - 0.5) * (e.w - 1.0);
    agents.push({ e: k, s: r() < 0.5 ? 1 : -1, t: r() * e.len, lane, laneTo: lane, v: 0.95 + r() * 0.55, state: 0, timer: 0, x: 0, z: 0, yaw: 0,  partner: -1 });
  }
  const c = { agents, adj, edges }; stepCrowd(c, 0, null, r); return c;
}
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export function stepCrowd(c: Crowd, dt: number, player: V2 | null, r: () => number = Math.random) {
  const { agents, edges, adj } = c;
  for (let i = 0; i < agents.length; i++) {
    const a = agents[i], e = edges[a.e];
    if (a.state !== 0) { a.timer -= dt; if (a.timer <= 0) { a.state = 0; a.partner = -1; } }
    let v = a.state === 0 ? a.v : 0;
    if (player) {   // oyuncudan kaçınma: şerit kaydır, yavaşla
      const dx = player[0] - a.x, dz = player[1] - a.z, d = Math.hypot(dx, dz);
      if (d < 1.4) { const side = dx * e.n[0] + dz * e.n[1] > 0 ? -1 : 1; a.laneTo = Math.max(-(e.w / 2 - 0.4), Math.min(e.w / 2 - 0.4, a.lane + side * 0.8)); v *= 0.5; }
    }
    if (a.state === 0 && dt > 0) {
      if (r() < 0.06 * dt) { a.state = 1; a.timer = 2 + r() * 4; a.laneTo = Math.sign(a.lane || 1) * (e.w / 2 - 0.55); }   // vitrine bak (şeride yavaşça kayar)
      else if (r() < 0.02 * dt) {   // sohbet: aynı kenarda yakın biri
        for (let j = 0; j < agents.length; j++) { const b = agents[j]; if (j === i || b.e !== a.e || b.state !== 0 || Math.abs(b.t - a.t) > 2) continue; a.state = b.state = 2; a.timer = b.timer = 3 + r() * 2; a.partner = j; b.partner = i; break; }
      }
    }
    a.t += a.s * v * dt;
    if ((a.s > 0 && a.t > e.len) || (a.s < 0 && a.t < 0)) {   // kavşak (yalnızca gidiş yönündeki uç): sonraki kenarı seç
      const node = a.s > 0 ? e.b : e.a, opts = adj.get(node) ?? [a.e], w = opts.map((k) => (k === a.e ? (opts.length === 1 ? 1 : 0.15) : Math.abs(edges[k].d[0] * e.d[0] + edges[k].d[1] * e.d[1]) > 0.9 ? 2 : 1));
      let x = r() * w.reduce((p, q) => p + q, 0), k = 0; while (k < opts.length - 1 && x > w[k]) { x -= w[k]; k++; }
      const ne = edges[opts[k]], px = a.x, pz = a.z; a.e = opts[k]; a.s = ne.a === node ? 1 : -1;
      // süreklilik: mevcut konumu yeni kenarın eksenine izdüşür (dik dönüşte sıçrama olmaz), şerit hedefi sonra yavaşça daralır
      a.t = (px - ne.A[0]) * ne.d[0] + (pz - ne.A[1]) * ne.d[1]; a.lane = (px - ne.A[0]) * ne.n[0] + (pz - ne.A[1]) * ne.n[1];
      a.laneTo = Math.max(-(ne.w / 2 - 0.5), Math.min(ne.w / 2 - 0.5, a.laneTo));
    }
    { const m = 0.8 * dt, dl = a.laneTo - a.lane; a.lane += Math.abs(dl) < m ? dl : Math.sign(dl) * m; }   // şerit değişimi en çok 0,8 m/sn
    const E = edges[a.e]; a.x = E.A[0] + E.d[0] * a.t + E.n[0] * a.lane; a.z = E.A[1] + E.d[1] * a.t + E.n[1] * a.lane;
    const want = a.state === 1 ? Math.atan2(-E.n[0] * Math.sign(a.lane), -E.n[1] * Math.sign(a.lane)) : a.state === 2 && a.partner >= 0 ? Math.atan2(-(agents[a.partner].x - a.x), -(agents[a.partner].z - a.z)) : Math.atan2(-E.d[0] * a.s, -E.d[1] * a.s);
    a.yaw += wrap(want - a.yaw) * (dt > 0 ? 1 - Math.exp(-10 * dt) : 1);
  }
}
