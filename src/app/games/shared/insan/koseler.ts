/**
 * three.js kullanmayan paketli oyun (Kuşadası) için insan modeli: pozlanmış üçgenleri doğrudan oyunun köşe dizisine yazar.
 * Köşe başına 10 sayı: konum, normal, renk, 0. Oyunun yönü: yaw 0 = -z, artınca sağa döner.
 */
import { KARE, KEMIK_SAYISI, KLIPLER, adimBoyu, kemikDokusu, yuruyus, type Klip } from '../../galata/insan/hareket';
import { OLCEK, PARCA, parseInsan } from '../../galata/insan/model';
import { URL_I, koseRengi } from '../../galata/insan/Kalabalik';
import { kisi, newRig } from './rehber';
import { renkler, type KisiSecenek } from './oyunKisisi';

const ADIM = 10, dogrusal = (c: number) => [c >> 16, (c >> 8) & 255, c & 255].map((v) => Math.pow(v / 255, 2.2));
async function govde(tip: number) {
  const [buf, img] = await Promise.all([fetch(`${URL_I}k${tip}.bin`).then((r) => r.arrayBuffer()), new Promise<HTMLImageElement>((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = `${URL_I}k${tip}.webp`; })]);
  const I = parseInsan(buf), W = KEMIK_SAYISI * 12, M = new Float32Array(W * KLIPLER.length * KARE); kemikDokusu(I.kemik, (i, v) => { M[i] = v; }, I.tel);
  const adim: Partial<Record<Klip, number>> = {}; for (const k of KLIPLER) if (yuruyus(k)) adim[k] = adimBoyu(I.kemik, k);
  return { I, M, W, adim, duzey: I.duzey.slice(1).map((L) => ({ L, index: L.index.filter((_v, i, a) => L.nor[a[i - (i % 3)] * 4 + 3] < PARCA.telefon), doku: koseRengi(img, L.uv), P: new Float32Array((L.pos.length / 4) * 6) })) };
}
const govdeler = new Map<number, ReturnType<typeof govde>>();
(window as unknown as { mirasKoseler: unknown }).mirasKoseler = (o: KisiSecenek, tohum: number) => {
  if (!govdeler.has(o.tip)) govdeler.set(o.tip, govde(o.tip));
  const K = kisi(o.tip, { current: newRig() }, renkler(o), tohum), ton = K.renk.map(dogrusal); let G: Awaited<ReturnType<typeof govde>> | null = null; govdeler.get(o.tip)!.then((g) => { G = g; }).catch(() => {});
  let renk: Float32Array[] = [];
  return {
    /** Yazılacak sayı adedi (model inmediyse 0); uzak = az üçgenli düzey */
    boyut: (uzak: boolean) => (G ? G.duzey[uzak ? 1 : 0].index.length * ADIM : 0),
    /** faz: yürüyüşte alınan yol (m), ötekilerde tur sayısı */
    yaz(out: Float32Array, n: number, x: number, y: number, z: number, yaw: number, klip: Klip, faz: number, uzak: boolean) {
      if (!G) return n; const { L, index, P } = G.duzey[uzak ? 1 : 0], q = OLCEK * 32767 * K.olcek, a = Math.PI - yaw, s = Math.sin(a), c = Math.cos(a);
      const w = G.adim[klip] ? faz / (G.adim[klip]! * K.olcek) : faz, kare = Math.floor((((w % 1) + 1) % 1) * KARE), sat = (KLIPLER.indexOf(klip) * KARE + kare) * G.W, M = G.M, V = L.pos.length / 4;
      if (!renk.length) renk = G.duzey.map((d) => { const r = new Float32Array(d.doku.length); for (let i = 0; i < r.length / 3; i++) { const p = d.L.nor[i * 4 + 3], t = p === PARCA.aksan ? ton[5] : p === PARCA.sabit ? [1, 1, 1] : ton[p] ?? [1, 1, 1]; for (let k = 0; k < 3; k++) r[i * 3 + k] = Math.pow(Math.min(1, d.doku[i * 3 + k] * t[k] * 3), 1 / 2.2); } return r; });
      const R = renk[uzak ? 1 : 0];
      for (let v = 0; v < V; v++) {
        const px = (L.pos[v * 4] / 32767) * q, py = (L.pos[v * 4 + 1] / 32767) * q, pz = (L.pos[v * 4 + 2] / 32767) * q, nx = L.nor[v * 4] / 127, ny = L.nor[v * 4 + 1] / 127, nz = L.nor[v * 4 + 2] / 127; let top = 0, X = 0, Y = 0, Z = 0, A = 0, B = 0, C = 0;
        for (let i = 0; i < 2; i++) { const g = L.agirlik[v * 4 + i]; if (!g) continue; top += g; const m = sat + L.kemik[v * 4 + i] * 12, o3 = K.olcek; X += g * (M[m] * px + M[m + 1] * py + M[m + 2] * pz + M[m + 3] * o3); Y += g * (M[m + 4] * px + M[m + 5] * py + M[m + 6] * pz + M[m + 7] * o3); Z += g * (M[m + 8] * px + M[m + 9] * py + M[m + 10] * pz + M[m + 11] * o3); A += g * (M[m] * nx + M[m + 1] * ny + M[m + 2] * nz); B += g * (M[m + 4] * nx + M[m + 5] * ny + M[m + 6] * nz); C += g * (M[m + 8] * nx + M[m + 9] * ny + M[m + 10] * nz); }
        X /= top; Y /= top; Z /= top; A /= top; B /= top; C /= top; const j = v * 6; P[j] = x + X * c + Z * s; P[j + 1] = y + Y; P[j + 2] = z - X * s + Z * c; P[j + 3] = A * c + C * s; P[j + 4] = B; P[j + 5] = -A * s + C * c;
      }
      for (let i = 0; i < index.length; i++, n += ADIM) { const v = index[i], j = v * 6, k = v * 3; out[n] = P[j]; out[n + 1] = P[j + 1]; out[n + 2] = P[j + 2]; out[n + 3] = P[j + 3]; out[n + 4] = P[j + 4]; out[n + 5] = P[j + 5]; out[n + 6] = R[k]; out[n + 7] = R[k + 1]; out[n + 8] = R[k + 2]; out[n + 9] = 0; }
      return n;
    },
  };
};
