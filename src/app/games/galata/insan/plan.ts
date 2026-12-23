/**
 * Meydandaki kalabalık (saf; test edilir): kim, nerede, ne yapıyor, ne giyiyor.
 * Yürüyenler tek, çift ya da çocuklu gruplardır; duranlar vitrine bakar, kuleyi çeker ya da sohbet eder; oturanlar kahvenin sandalyelerindedir.
 */
import { CAFE_TABLES, PLAZA_R, SHOPS, STREETS, cafeTablePos, dirOf, fromStreet, shopPose, streetById, type Street } from '../meydan';
import type { Klip } from './hareket';

import { AK, AKSAN, ALT, AYAK, HAREKET, SAC, TEN, TIPLER, UST, gezinti, mulberry, telefonlu, yolProgrami, type HareketAdi, type Kisi, type Yer, type Yol } from './kisi';
export { TIPLER, konum, yeniDurum, type Kisi, type Yol } from './kisi';

export function kalabalik(tohum = 31): Kisi[] {
  const r = mulberry(tohum), out: Kisi[] = [], sec = <T,>(a: readonly T[]) => a[(r() * a.length) | 0], say = TIPLER.map(() => 0);
  let sonUst: number[] = [];
  /** En az kullanılmış uygun gövde (tekrar yığılmasın) */
  const tipSec = (uygun: (t: (typeof TIPLER)[0], i: number) => boolean, degil: number[] = []) => { let b = -1, bv = Infinity; TIPLER.forEach((t, i) => { if (!uygun(t, i) || degil.includes(i)) return; const v = say[i] + r() * 1.6; if (v < bv) { bv = v; b = i; } }); say[b]++; return b; };
  const yetiskin = (t: (typeof TIPLER)[0]) => !t.cocuk;
  const ekle = (tip: number, k: Partial<Kisi> & { klip: Klip }) => {
    const T = TIPLER[tip]; let u = sec(UST); for (let i = 0; i < 12 && sonUst.includes(u); i++) u = sec(UST); sonUst = [u, ...sonUst].slice(0, 5); let al = sec(ALT); for (let i = 0; i < 8 && al === u; i++) al = sec(ALT); let ak = sec(AKSAN); for (let i = 0; i < 8 && ak === u; i++) ak = sec(AKSAN);
    const tel = k.klip === 'foto' || k.klip === 'telefon' || k.klip === 'yuruTelefon';
    out.push({ tip, olcek: T.cocuk ? 0.86 + r() * 0.2 : 0.965 + r() * 0.07, hiz: 0, faz: r(), x: 0, z: 0, yaw: 0, telefon: tel, canta: !T.cocuk && !T.yasli && !k.klip.startsWith('otur') && r() < 0.24, renk: [sec(TEN), T.yasli ? sec(AK) : sec(SAC), u, al, sec(AYAK), ak], ...k });
  };
  const rota = (A: Street, B: Street | null, lane: number, rho: number): Yol => {
    const pts: [number, number][] = [], la = (A.width / 2 - 2.1) * lane; pts.push(fromStreet(A, A.length - 3, la), fromStreet(A, PLAZA_R - 3, la * 0.6));
    if (B) {
      const b0 = A.bearing; let b1 = B.bearing; if (b1 - b0 > 180) b1 -= 360; if (b0 - b1 > 180) b1 += 360;
      const n = Math.max(2, Math.ceil(Math.abs(b1 - b0) / 12)); for (let i = 0; i <= n; i++) { const d = dirOf(b0 + ((b1 - b0) * i) / n); pts.push([d[0] * rho, d[1] * rho]); }
      const lb = (B.width / 2 - 2.1) * -lane; pts.push(fromStreet(B, PLAZA_R - 3, lb * 0.6), fromStreet(B, B.length - 3, lb));
    } else { const d = dirOf(A.bearing + (r() - 0.5) * 40); pts.push([d[0] * rho, d[1] * rho]); }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, L: cum[cum.length - 1] };
  };
  const yur = (tip: number): Klip => (TIPLER[tip].yasli ? 'yuruYasli' : r() < 0.13 && !TIPLER[tip].cocuk ? 'yuruTelefon' : TIPLER[tip].kadin || r() < 0.4 ? 'yuruRahat' : 'yuru');

  /** Yürüyen gruplar meydandan geçerken durur: kuleye bakar, fotoğraf çeker (grup birlikte durur) */
  const mola = (yol: Yol, hiz: number, uyeler: Kisi[]) => {
    const { cum, pts, L } = yol, ic = pts.map((p, i) => ({ s: cum[i], p })).filter((q) => Math.hypot(q.p[0], q.p[1]) < PLAZA_R - 2 && q.s > 2 && q.s < L - 2); if (!ic.length) return;
    const a = sec(ic), geri = r() < 0.5, s = geri ? 2 * L - a.s : a.s, i = pts.indexOf(a.p), n = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)];
    const yaw = Math.atan2(n[0] - o[0], n[1] - o[1]) + (geri ? Math.PI : 0), don = Math.atan2(-a.p[0], -a.p[1]) - yaw, D = Math.atan2(Math.sin(don), Math.cos(don));
    const isler = uyeler.map((k, j) => { const ad: HareketAdi = j || TIPLER[k.tip].cocuk || TIPLER[k.tip].yasli ? (r() < 0.5 ? 'goster' : 'bak') : 'foto'; if (telefonlu(ad)) k.telefon = true; return [...HAREKET[ad](r)]; }), top = (y: { sure: number }[]) => y.reduce((t, h) => t + h.sure, 0), sure = Math.max(...isler.map(top));
    uyeler.forEach((k, j) => { const kalan = sure - top(isler[j]); if (kalan > 0.01) isler[j].push({ klip: 'dur', sure: kalan }); k.prog = yolProgrami(L, hiz, k.klip, [{ s, don: D, yap: isler[j] }]); });
  };
  // sokaklar arasında yürüyen gruplar (Galip Dede daha kalabalık)
  const agirlik = ['galip-dede', 'galip-dede', 'galip-dede', 'hendek', 'hendek', 'camekan', 'kule-sokak', 'yuksek-kaldirim'];
  for (let i = 0; i < 27; i++) {
    const A = streetById(agirlik[i % agirlik.length]), dig = STREETS.filter((s) => s !== A), B = r() < 0.8 ? sec(dig) : null, yol = rota(A, B, r() < 0.5 ? -1 + r() * 0.8 : 0.2 + r() * 0.8, 12 + r() * 7), faz0 = r() * yol.L * 2;
    const tur = i % 5 === 4 ? 'aile' : i % 5 === 1 || i % 5 === 3 ? 'cift' : 'tek', a = tipSec(yetiskin), hiz = TIPLER[a].yasli ? 0.62 + r() * 0.12 : tur === 'aile' ? 0.85 + r() * 0.12 : 0.95 + r() * 0.3;
    ekle(a, { klip: yur(a), yol, hiz, faz: faz0, yan: tur === 'tek' ? 0 : -0.36 });
    if (tur !== 'tek') { const b = tur === 'aile' ? tipSec((t) => !!t.cocuk) : tipSec((t) => !t.cocuk && !!t.yasli === !!TIPLER[a].yasli, [a]); ekle(b, { klip: yur(b) === 'yuruTelefon' ? 'yuruRahat' : yur(b), yol, hiz, faz: faz0 + 0.12, yan: 0.36, }); }
    if (i % 2 === 0) mola(yol, hiz, out.slice(tur === 'tek' ? -1 : -2));
  }
  // kulenin çevresinde dolananlar
  for (let i = 0; i < 12; i++) { const a = tipSec(yetiskin), y = TIPLER[a].yasli; ekle(a, { klip: yur(a), rho: 11.5 + (i % 6) * 1.25 + r() * 0.5, hiz: (i % 2 ? -1 : 1) * (y ? 0.6 : 0.95 + r() * 0.35), faz: r() * 100 }); }

  // sabit duranlar birbirinin içine girmesin
  const yer: [number, number][] = CAFE_TABLES.map(cafeTablePos), bos = (x: number, z: number, d: number) => yer.every(([a, b], i) => Math.hypot(a - x, b - z) > (i < CAFE_TABLES.length ? Math.max(d, 1.7) : d));
  const dur = (tip: number, x: number, z: number, yaw: number, klip: Klip) => { yer.push([x, z]); ekle(tip, { klip, x, z, yaw }); };
  /** Duran kişi olduğu yerde donmaz: hareketini yapar, birkaç adım ötede sürdürür, geri döner. adaylar: denenecek yakın noktalar */
  const gez = (ad: (n: number) => HareketAdi, bakis: (x: number, z: number) => number, adaylar: [number, number][]) => {
    const k = out[out.length - 1], ben = yer.length - 1, Y: Yer[] = [{ x: k.x, z: k.z, yaw: k.yaw, yap: HAREKET[ad(0)](r) }];
    for (const [x, z] of adaylar) { if (Y.length > 2) break; const s = Y[Y.length - 1]; if (Math.hypot(x, z) < 11 || Math.hypot(x - s.x, z - s.z) < 0.8) continue;
      const ara = (p: Yer, q: { x: number; z: number }) => Array.from({ length: 9 }, (_, i) => [p.x + ((q.x - p.x) * i) / 8, p.z + ((q.z - p.z) * i) / 8] as [number, number]), yol = [...ara(s, { x, z }), ...ara({ ...s, x, z }, Y[0])];
      if (!yol.every(([a, b]) => yer.every(([p, q], i) => i === ben || Math.hypot(p - a, q - b) > (i < CAFE_TABLES.length ? 1.7 : 0.75)))) continue; yer.push([x, z]); Y.push({ x, z, yaw: bakis(x, z), yap: HAREKET[ad(Y.length)](r) }); }
    k.prog = gezinti(Y, TIPLER[k.tip].yasli ? 0.55 : 0.8, TIPLER[k.tip].yasli ? 'yuruYasli' : 'yuruRahat'); k.telefon = k.prog.isler.some((i) => i.klip === 'telefon');
  };
  // dükkân önünde bakanlar
  for (const [i, sh] of SHOPS.entries()) {
    if (i > 2 && i % 6) continue; const p = shopPose(sh), n = sh.kind === 'simit' ? 1 : r() < 0.55 ? 2 : 1, t: [number, number] = [-p.normal[1], p.normal[0]]; let once: number[] = [];
    for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * 0.85 + (r() - 0.5) * 0.25, dd = sh.kind === 'simit' ? 4.2 : 1.7 + r() * 0.6, x = p.pos[0] + p.normal[0] * dd + t[0] * o, z = p.pos[1] + p.normal[1] * dd + t[1] * o; if (!bos(x, z, 0.62)) continue; const a = tipSec(k ? () => true : yetiskin, once); once = [a];
      dur(a, x, z, Math.atan2(-p.normal[0], -p.normal[1]) + (r() - 0.5) * 0.5, 'dur');
      const tel = !TIPLER[a].cocuk && r() < 0.3, vit = () => Math.atan2(-p.normal[0], -p.normal[1]) + (r() - 0.5) * 0.5; gez((q) => (tel && q === 1 ? 'mesaj' : TIPLER[a].yasli || r() < 0.4 ? 'elArkada' : r() < 0.4 ? 'goster' : 'bak'), vit, [1.3, -1.3, 0.9, -0.9].map((q): [number, number] => [x + t[0] * q, z + t[1] * q])); }
  }
  // kuleye bakıp fotoğraf çekenler
  for (let i = 0, d0 = 0; i < 15 && d0 < 200; d0++) { const b = r() * 360, d = dirOf(b), rr = 12 + r() * 7.5, x = d[0] * rr, z = d[1] * rr; if (!bos(x, z, 1.1)) continue; const a = tipSec(() => true); dur(a, x, z, Math.atan2(-d[0], -d[1]) + (r() - 0.5) * 0.25, 'dur'); const cek = i % 3 !== 2 && !TIPLER[a].cocuk; gez((q) => (cek ? 'foto' : q % 2 ? 'goster' : 'bak'), (u, v) => Math.atan2(-u, -v) + (r() - 0.5) * 0.25, Array.from({ length: 12 }, () => { const e = r() * 6.28, R = 1.1 + r() * 2; return [x + Math.cos(e) * R, z + Math.sin(e) * R] as [number, number]; }).filter(([u, v]) => Math.hypot(u, v) < 20)); i++; }
  /** Son iki kişi sırayla konuşur */
  const sirayla = (konus: Klip, dinle: Klip) => { const [a, b] = out.slice(-2), s = [4 + r() * 3, 3 + r() * 3, 5 + r() * 2, 2.5 + r() * 2], f = r(); [a, b].forEach((k, j) => { k.prog = gezinti([{ x: k.x, z: k.z, yaw: k.yaw, yap: s.map((sure, i) => ({ klip: (i + j) % 2 ? dinle : konus, sure })) }], 1, 'yuru'); k.faz = f; }); };
  // sohbet eden ikililer
  for (let i = 0, d0 = 0; i < 6 && d0 < 200; d0++) { const d = dirOf(r() * 360), rr = 14 + r() * 6, x = d[0] * rr, z = d[1] * rr; if (!bos(x, z, 1.8)) continue; const y = r() * 6.28, a = tipSec(yetiskin), b = tipSec(yetiskin, [a]); dur(a, x + Math.sin(y) * 0.6, z + Math.cos(y) * 0.6, y + Math.PI, 'konus'); dur(b, x - Math.sin(y) * 0.6, z - Math.cos(y) * 0.6, y, 'dinle'); sirayla('konus', 'dinle'); i++; }
  // kahvenin dolu masalarında oturanlar: sandalyeler masanın iki yanında (Shopfronts.tsx: masa i, i*1.3 radyan döner)
  CAFE_TABLES.forEach((m, i) => { if (m.free) return; const [cx, cz] = cafeTablePos(m), ac = i * 1.3; let once: number[] = []; for (const s of [1, -1]) { const dx = Math.cos(ac) * s, dz = -Math.sin(ac) * s, a = tipSec((t) => !t.cocuk && !t.uzun, once); once = [a]; ekle(a, { klip: s > 0 ? 'oturKonus' : 'otur', x: cx + dx * 0.6, z: cz + dz * 0.6, yaw: Math.atan2(-dx, -dz), olcek: 1 }); } sirayla('oturKonus', 'otur'); });
  return out;
}

