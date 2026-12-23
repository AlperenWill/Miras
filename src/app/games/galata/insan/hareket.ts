/**
 * İnsan hareketleri (saf; React'a bağımlı değildir, test edilir). Her klip KARE karedir ve başa sarar.
 * Pozlar kemiklerin dünya yönleriyle tanımlanır; bu yüzden aynı klip boyu ve kilosu farklı her gövdeye uyar.
 * Kalça yüksekliği her karede basan ayağın tabanından çözülür (ayak yere gömülmez, havada kalmaz);
 * bir adım çevriminde alınan yol (adim) basan ayağın geriye kayışından ölçülür, yürüyen kişi kaymaz.
 */
import { Matrix4, Quaternion, Vector3 } from 'three';

export const KARE = 32;
export const KLIPLER = ['yuru', 'yuruRahat', 'yuruYasli', 'yuruTelefon', 'dur', 'arkada', 'telefon', 'foto', 'bak', 'konus', 'dinle', 'otur', 'oturKonus', 'isaret', 'kaldir', 'indir'] as const;
export type Klip = (typeof KLIPLER)[number];
export const yuruyus = (k: Klip) => k.startsWith('yuru');
/** Başa sarmayan geçiş klipleri: kaldir = eller aşağıda → telefon göz hizasında, indir = telefona bakarken → eller aşağıda */
const GECIS: Partial<Record<Klip, [Klip, Klip]>> = { kaldir: ['dur', 'foto'], indir: ['telefon', 'dur'] };
export const gecis = (k: Klip) => k in GECIS;
const yumusak = (u: number) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
/** scripts/blender/galata_insan.py KEMIK ile aynı sıra */
const ANA = [-1, 0, 1, 2, 3, 2, 2, 5, 6, 7, 8, 9, 10, 0, 0, 13, 14, 15, 16, 17, 18];
export const KEMIK_SAYISI = ANA.length;
export const TABAN = 0.022;   // ayakkabı tabanı dinlenme pozunda y = 0'ın bu kadar altında
const D = Math.PI / 180, TAU = Math.PI * 2;

/** Çevrimsel yumuşak eğri: (faz, derece) noktalarından */
function egri(pts: [number, number][], t: number) {
  const n = pts.length; let i = 0; while (i < n && pts[i][0] <= t) i++;
  const g = (k: number) => { const m = ((k % n) + n) % n; return [pts[m][0] + Math.floor(k / n), pts[m][1]]; }, p0 = g(i - 2), p1 = g(i - 1), p2 = g(i), p3 = g(i + 1);
  const u = (t - p1[0]) / (p2[0] - p1[0]), h = p2[0] - p1[0], m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * h, m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[1] + (u3 - u2) * m2;
}
// 0 = topuk teması. Yürüyüş çözümlemesindeki tipik eğriler (derece): kalça, diz ve ayağın yere göre açısı
const KALCA: [number, number][] = [[0, 27], [0.12, 22], [0.3, 6], [0.5, -12], [0.62, -4], [0.75, 18], [0.88, 30]];
const DIZ: [number, number][] = [[0, 4], [0.12, 16], [0.3, 7], [0.42, 6], [0.55, 24], [0.7, 60], [0.82, 42], [0.94, 6]];
const AYAK: [number, number][] = [[0, 18], [0.07, 1], [0.15, 0], [0.38, 0], [0.5, -22], [0.62, -52], [0.74, -24], [0.88, 8]];

interface Poz { kalcaYaw: number; kalcaRoll: number; kay: number; gogus: [number, number, number]; bas: [number, number, number]; kol: [number, number][]; onkol: ([number, number] | Vector3)[]; el: (Vector3 | null)[]; uyluk: [number, number][]; diz: number[]; ayak: number[]; parmak: number[]; /** telefon: göze göre bakış açısı aşağı (derece), uzaklık (kol boyu katı), yana kayma (m) */ tel?: [number, number, number] }
const V = (x: number, y: number, z: number) => new Vector3(x, y, z).normalize();
/** one: öne açı, yana: dışa açı (derece); s: +1 sol, -1 sağ */
const yon = (one: number, yana: number, s: number) => new Vector3(s * Math.sin(yana * D), -Math.cos(one * D) * Math.cos(yana * D), Math.sin(one * D) * Math.cos(yana * D));

function poz(k: Klip, t: number): Poz {
  const a = t * TAU, nefes = Math.sin(a) * 0.8;
  const P: Poz = { kalcaYaw: 0, kalcaRoll: 0, kay: 0, gogus: [2 + nefes, 0, 0], bas: [0, 0, 0], kol: [[2, 9], [2, 9]], onkol: [[14, 4], [14, 4]], el: [null, null], uyluk: [[1, 4], [1, 4]], diz: [2, 2], ayak: [0, 0], parmak: [0, 0] };
  if (yuruyus(k)) {
    const [adim, kolS, egik] = k === 'yuru' ? [1.18, 1, 3] : k === 'yuruRahat' ? [1.06, 0.7, 2] : k === 'yuruYasli' ? [0.84, 0.55, 11] : [1, 0.6, 5];
    for (const i of [0, 1]) {
      const f = (t + i * 0.5) % 1, c = Math.cos(f * TAU);
      P.uyluk[i] = [egri(KALCA, f) * adim, 1.5]; P.diz[i] = egri(DIZ, f) * (0.45 + 0.55 * adim); P.ayak[i] = egri(AYAK, f) * Math.min(1, adim); P.parmak[i] = f > 0.38 && f < 0.64 ? P.ayak[i] * 0.25 : P.ayak[i];
      P.kol[i] = [-19 * c * kolS - 2, 8]; P.onkol[i] = [-19 * c * kolS + 16 + (1 - c) * 9 * kolS, 3];
    }
    P.kalcaYaw = -5 * Math.cos(a) * adim; P.kalcaRoll = 2.4 * Math.sin(a); P.kay = 0.014 * Math.sin(a); P.gogus = [egik, 5.5 * Math.cos(a) * adim, -1.2 * Math.sin(a)]; P.bas = [k === 'yuruYasli' ? 4 : 0, 0, 0];
    if (k === 'yuruTelefon') { P.tel = [38, 0.6, -0.03]; P.bas = [24, -4, 0]; }
    if (k === 'yuruYasli') for (const i of [0, 1]) { const s = i ? -1 : 1; P.kol[i] = [-30, 16]; P.onkol[i] = V(-s * 0.78, -0.5, -0.34); }   // eller arkada
    return P;
  }
  // ayakta: ağırlık bir bacakta, yavaş salınım
  const sal = Math.sin(a); P.kay = 0.018 + 0.006 * sal; P.kalcaRoll = -2.2; P.uyluk = [[1, 3], [9, 7]]; P.diz = [1, 14]; P.ayak = [0, 0]; P.gogus = [1.5 + nefes, 2 * sal, 1.6]; P.bas = [2, 7 * Math.sin(a) + 3 * Math.sin(2 * a), 0];
  if (k === 'arkada') for (const i of [0, 1]) { const s = i ? -1 : 1; P.kol[i] = [-27, 17]; P.onkol[i] = V(-s * 0.8, -0.5, -0.32); }
  if (k === 'telefon') { P.tel = [40, 0.56, -0.03]; P.bas = [27, -4 + 2 * sal, 0]; P.kol[0] = [4, 9]; P.onkol[0] = [18, 2]; }
  if (k === 'foto') { P.tel = [12 - sal, 0.6, -0.04]; P.gogus = [-4, 0, 0]; P.bas = [-11 + sal, 0, 0]; P.kol[0] = [6, 10]; P.onkol[0] = [24, 2]; }   // tek elle, göz hizasında
  if (k === 'bak') { P.gogus = [-4 + nefes, 3 * sal, 0]; P.bas = [-27 + 3 * sal, 6 * Math.sin(a + 1), 0]; }
  if (k === 'isaret') { const e = yumusak((t - 0.08) / 0.16) * (1 - yumusak((t - 0.74) / 0.18)); P.kol[1] = [2 + 76 * e, 9 + 5 * e]; P.onkol[1] = [14 + 72 * e, 4 + 6 * e]; P.bas = [2 - 7 * e, -6 * e + 4 * sal * (1 - e), 0]; P.gogus = [1.5 + nefes, -5 * e, 1.6]; }   // sağ kolla gösterir
  if (k === 'konus') { const b = Math.sin(3 * a) * 0.5 + Math.sin(2 * a + 1) * 0.5; P.kol[1] = [20 + 8 * b, 12]; P.onkol[1] = V(0.12 - 0.2 * b, 0.1 + 0.28 * b, 0.9); P.kol[0] = [8 + 4 * Math.sin(2 * a), 10]; P.onkol[0] = V(-0.25, -0.35 + 0.2 * Math.sin(3 * a + 2), 0.85); P.bas = [3 + 5 * Math.sin(3 * a), 6 * sal, 2 * Math.sin(2 * a)]; P.gogus = [3, 3 * Math.sin(2 * a), 0]; }
  if (k === 'dinle') { P.bas = [4 + 5 * Math.max(0, Math.sin(3 * a)), 4 * sal, 4]; P.kol[0] = [10, 8]; P.onkol[0] = V(-0.6, 0.12, 0.72); P.kol[1] = [12, 8]; P.onkol[1] = V(0.62, 0.02, 0.76); }
  if (k === 'otur' || k === 'oturKonus') {
    P.kay = 0; P.kalcaRoll = 0; P.uyluk = [[82, 6], [83, 8]]; P.diz = [84, 74]; P.gogus = [4 + nefes, 2 * sal, 0]; P.bas = [5, 10 * sal, 0];
    for (const i of [0, 1]) { const s = i ? -1 : 1; P.kol[i] = [24, 10]; P.onkol[i] = V(-s * 0.3, -0.12, 0.94); }
    if (k === 'oturKonus') { const b = Math.sin(3 * a); P.kol[1] = [32 + 6 * b, 12]; P.onkol[1] = V(0.15, 0.35 + 0.25 * b, 0.86); P.bas = [3 + 5 * Math.sin(2 * a), 8 * sal, 0]; }
  }
  return P;
}

/** Gözlerin arası, baş ekleminden (dinlenme pozu, yaklaşık) */
const GOZ = new Vector3(0, 0.085, 0.1);
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
const eul = (one: number, yaw: number, roll: number) => new Quaternion().setFromAxisAngle(Y, yaw * D).multiply(new Quaternion().setFromAxisAngle(X, one * D)).multiply(new Quaternion().setFromAxisAngle(Z, roll * D));

/** Telefonun dinlenme pozundaki çerçevesi (galata_insan.py): bileğe göre merkezi, yukarı yönü, ekran yönü */
export type Tel = [number[], number[], number[]];
const v3 = (a: number[]) => new Vector3(a[0], a[1], a[2]);
const cerceve = (yukari: Vector3, ekran: Vector3) => new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(yukari.clone().cross(ekran), yukari, ekran));
/** Sağ kol: telefonun merkezi `hedef`e, ekranı `ekran` yönüne gelecek şekilde el, dirsek ve omuz çözülür (iki kemikli ters kinematik; dirsek aşağı-dışa) */
function telefonTut(R: Vector3[], omuz: Vector3, gogus: Quaternion, T: Tel, hedef: Vector3, ekran: Vector3, q: Quaternion[]) {
  const yukari = Y.clone().addScaledVector(ekran, -ekran.y).normalize(), el = cerceve(yukari, ekran).multiply(cerceve(v3(T[1]), v3(T[2])).invert());
  const bilek = hedef.clone().sub(v3(T[0]).applyQuaternion(el)), a = R[8].distanceTo(R[10]), b = R[10].distanceTo(R[12]), d = bilek.clone().sub(omuz), l = Math.min(d.length(), (a + b) * 0.995); d.normalize();
  const cosA = Math.max(-1, Math.min(1, (a * a + l * l - b * b) / (2 * a * l))), dis = new Vector3(-0.42, -1, -0.15).applyQuaternion(gogus); dis.addScaledVector(d, -dis.dot(d)).normalize();
  const ust = d.clone().multiplyScalar(cosA).addScaledVector(dis, Math.sqrt(1 - cosA * cosA)), on = d.clone().multiplyScalar(l).addScaledVector(ust, -a).normalize();
  const cevir = (k: number, c: number, y: Vector3) => gogus.clone().multiply(new Quaternion().setFromUnitVectors(R[c].clone().sub(R[k]).normalize(), y.clone().applyQuaternion(gogus.clone().invert())));
  q[8] = cevir(8, 10, ust); q[10] = cevir(10, 12, on); q[12] = el;
  // elin önkol ekseni çevresindeki dönüşünün yarısını önkol alır: bilek burulmaz
  const e = R[12].clone().sub(R[10]).normalize(), f = q[10].clone().invert().multiply(el), w = 2 * Math.atan2(new Vector3(f.x, f.y, f.z).dot(e), f.w), ac = Math.atan2(Math.sin(w), Math.cos(w));
  q[10].multiply(new Quaternion().setFromAxisAngle(e, ac * 0.55));
}

export interface Iskelet { q: Quaternion[]; p: Vector3[]; taban: number }
/** Bir karedeki kemik dönüşleri ve eklem konumları. kemik: dinlenme pozundaki eklemler (galata_insan.py) */
export function iskelet(kemik: number[][], k: Klip, t: number, tel?: Tel): Iskelet {
  const G = GECIS[k]; if (!G) return pozla(kemik, k, t, tel);
  const A = pozla(kemik, G[0], 0, tel), B = pozla(kemik, G[1], 0, tel), e = yumusak(t * KARE / (KARE - 1)), R = kemik.map((j) => new Vector3(j[0], j[1], j[2]));
  const q = A.q.map((x, i) => x.clone().slerp(B.q[i], e)), p = [A.p[0].clone().lerp(B.p[0], e).setY(0)]; for (let b = 1; b < ANA.length; b++) p[b] = R[b].clone().sub(R[ANA[b]]).applyQuaternion(q[ANA[b]]).add(p[ANA[b]]);
  return yereBas(R, q, p);
}
function pozla(kemik: number[][], k: Klip, t: number, tel?: Tel): Iskelet {
  const R = kemik.map((j) => new Vector3(j[0], j[1], j[2])), P = poz(k, t), q: Quaternion[] = [], p: Vector3[] = [];
  const dogrult = (b: number, c: number, d: Vector3) => new Quaternion().setFromUnitVectors(R[c].clone().sub(R[b]).normalize(), d.clone().normalize());
  const gogus = eul(P.gogus[0], P.gogus[1], P.gogus[2]), kalca = eul(k.startsWith('otur') ? -4 : P.gogus[0] * 0.25, P.kalcaYaw, P.kalcaRoll);
  q[0] = kalca; q[1] = kalca.clone().slerp(gogus, 0.5); q[2] = gogus; const bas = eul(P.bas[0], P.bas[1], P.bas[2]); q[3] = gogus.clone().slerp(bas, 0.45); q[4] = bas;
  for (const i of [0, 1]) {
    const s = i ? -1 : 1, ust = yon(P.kol[i][0], P.kol[i][1], s), o = P.onkol[i], on = o instanceof Vector3 ? o : yon(o[0], o[1], s), el = P.el[i];
    q[5 + i] = gogus; q[7 + i] = gogus.clone().multiply(dogrult(7 + i, 9 + i, ust)); q[9 + i] = gogus.clone().multiply(dogrult(9 + i, 11 + i, on)); q[11 + i] = el ? gogus.clone().multiply(dogrult(9 + i, 11 + i, el)) : q[9 + i];
    const u = P.uyluk[i]; q[13 + i] = dogrult(13 + i, 15 + i, yon(u[0], u[1], s)); q[15 + i] = dogrult(15 + i, 17 + i, yon(u[0] - P.diz[i], u[1] * 0.6, s));
    q[17 + i] = new Quaternion().setFromAxisAngle(X, -P.ayak[i] * D); q[19 + i] = new Quaternion().setFromAxisAngle(X, -P.parmak[i] * D);
  }
  p[0] = new Vector3(P.kay, 0, R[0].z);
  for (let b = 1; b < ANA.length; b++) {
    const a = ANA[b];
    if (b === 9 && tel && P.tel) {
      const bas4 = p[4].clone().add(GOZ.clone().applyQuaternion(bas)), [aci, uz0, yana] = P.tel, uz = uz0 * (R[8].distanceTo(R[10]) + R[10].distanceTo(R[12])), bak = new Vector3(yana, -Math.sin(aci * D) * uz, Math.cos(aci * D) * uz); telefonTut(R, p[8], gogus, tel, bas4.clone().add(bak), bak.clone().normalize().negate(), q);
    }
    p[b] = R[b].clone().sub(R[a]).applyQuaternion(q[a]).add(p[a]); }
  return yereBas(R, q, p);
}
/** Basan nokta (topuk, tarak ya da parmak ucu) yere değecek şekilde bütün iskeleti indirir */
function yereBas(R: Vector3[], q: Quaternion[], p: Vector3[]): Iskelet {
  let alt = Infinity; const v = new Vector3();
  for (const i of [0, 1]) {
    const A = 17 + i, T = 19 + i; alt = Math.min(alt, v.set(0, -TABAN - R[A].y, -0.045).applyQuaternion(q[A]).add(p[A]).y, v.set(0, -TABAN - R[T].y, 0).applyQuaternion(q[A]).add(p[T]).y, v.set(0, -TABAN - R[T].y, 0.05).applyQuaternion(q[T]).add(p[T]).y);
  }
  for (const w of p) w.y -= alt;
  return { q, p, taban: alt };
}
/** Çevrim başına alınan yol (m): basan ayağın kalçaya göre geriye kayışı */
export function adimBoyu(kemik: number[][], k: Klip) { const z = (t: number) => iskelet(kemik, k, t).p[17].z; return (z(0.14) - z(0.36)) / 0.22; }

/** Kemik matrisleri: her satır bir kare, kemik başına 3 texel (3×4 matris). yaz: hedef diziye sayı koyar */
export function kemikDokusu(kemik: number[][], yaz: (i: number, v: number) => void, tel?: Tel) {
  const m = new Matrix4(), bir = new Vector3(1, 1, 1), t = new Vector3(), W = KEMIK_SAYISI * 3 * 4;
  KLIPLER.forEach((k, ki) => {
    for (let f = 0; f < KARE; f++) {
      const { q, p } = iskelet(kemik, k, f / KARE, tel), row = (ki * KARE + f) * W;
      for (let b = 0; b < KEMIK_SAYISI; b++) {
        t.set(-kemik[b][0], -kemik[b][1], -kemik[b][2]).applyQuaternion(q[b]).add(p[b]); m.compose(t, q[b], bir); const e = m.elements, o = row + b * 12;
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) yaz(o + r * 4 + c, e[c * 4 + r]);
      }
    }
  });
}
