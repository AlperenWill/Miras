/**
 * Paketli (zip) oyunların kendi kişileri: oyun eskiden kutu ve kürelerden kurduğu figür yerine boş bir grup verir, insan modeli o grubu izler.
 *   const k = window.mirasKisi(grup, { tip: 3, ust: '#639a89' });  k.konus = true;  k.klip = 'otur';
 * Grup oyunun üç boyutlu sahnesinde +z'ye bakar; yürüyüş grubun aldığı yoldan anlaşılır. Grup ya da üst öğesi görünmezse kişi de çizilmez.
 */
import * as THREE from 'three';
import { InsanSahnesi } from '../../galata/insan/Kalabalik';
import type { Klip } from '../../galata/insan/hareket';
import type { Kisi } from '../../galata/insan/kisi';
import { kisi, newRig, type Kiyafet, type RigState } from './rehber';

type Renk = number | string;
export type KisiSecenek = { tip: number; /** elinde telefon var */ telefon?: boolean } & { [k in keyof Kiyafet]?: Renk };
/** Oyunun yazdığı durum; klip: dururken yapılan hareket */
export interface OyunKisisi { klip?: Klip; /** yürürken kullanılan klip */ yuru?: Klip; konus: boolean; /** taşınıyor (tekne, tahta): yer değiştirse de yürümez */ sabit?: boolean }
interface Kayit { grup: THREE.Object3D; kisi: Kisi; rig: { current: RigState }; d: OyunKisisi; t: number; ilk: boolean }

export const sayi = (r: Renk) => (typeof r === 'string' ? parseInt(r.slice(1), 16) : r);
export const renkler = (o: KisiSecenek): Kiyafet => Object.fromEntries(Object.entries(o).filter(([k, v]) => k !== 'tip' && k !== 'telefon' && v !== undefined).map(([k, v]) => [k, sayi(v as Renk)]));
const hepsi: Kayit[] = []; let S: InsanSahnesi | null = null, icinde: Kayit[] = [], kapali = false; const DEBUG = new URLSearchParams(location.search).has('debug');
const isinsiz = () => { /* oyunun ışın testleri insanları görmez */ };

(window as unknown as { mirasKisi: unknown }).mirasKisi = (grup: THREE.Object3D, o: KisiSecenek): OyunKisisi => {
  const d: OyunKisisi = { konus: false }, rig = { current: newRig() };
  hepsi.push({ grup, rig, d, t: 0, ilk: true, kisi: { ...kisi(o.tip, rig, renkler(o), hepsi.length + 1), telefon: !!o.telefon } }); return d;
};
/** (x, z) oyunun bir kişisinin üstünde mi: ziyaretçiler oraya konmaz */
export const yaninda = (x: number, z: number) => icinde.some((k) => Math.hypot(k.rig.current.x - x, k.rig.current.z - z) < 1);
export function oyunKaldir(kapat = false) { S?.grup.removeFromParent(); S?.birak(); S = null; icinde = []; kapali ||= kapat; }

function izle(k: Kayit, t: number) {
  const r = k.rig.current, dt = (t - k.t) / 1000; k.grup.updateWorldMatrix(true, false); const e = k.grup.matrixWorld.elements, D = Math.hypot(e[12] - r.x, e[14] - r.z);
  if (dt > 0.004) { const v = D < 1 && dt < 0.5 ? D / dt : 0; r.speed += (v - r.speed) * Math.min(1, dt * 8); k.t = t; }   // aynı karedeki ikinci çizim hızı bozmaz
  r.x = e[12]; r.y = e[13]; r.z = e[14]; const a = Math.atan2(e[8], e[10]) - Math.PI, f = Math.atan2(Math.sin(a - r.yaw), Math.cos(a - r.yaw)); r.yaw += k.ilk || dt > 0.5 || k.d.sabit ? f : dt > 0 ? f * (1 - Math.exp(-dt * 8)) : 0; k.ilk = false;   // oyunlar yolun ucunda bir anda döner
  r.talking = k.d.konus; r.klip = k.d.klip; r.yuru = k.d.yuru; if (k.d.sabit) r.speed = 0;
  r.gizli = false; for (let p: THREE.Object3D | null = k.grup; p; p = p.parent) if (!p.visible) r.gizli = true;
}
const kok = (o: THREE.Object3D) => { while (o.parent) o = o.parent; return o; };
/** Her çizimden önce: sahnedeki kişileri günceller; çizilecek kişi varsa true */
export function oyunKare(s: THREE.Scene, c: THREE.Camera, tamamla: (s: THREE.Scene) => void): boolean {
  if (kapali || !hepsi.length) return false;
  try {
    const t = performance.now(), L = hepsi.filter((k) => kok(k.grup) === s);
    if (!L.length) { if (S?.grup.parent === s) oyunKaldir(); return false; }
    for (const k of L) izle(k, t);
    if (!S || S.grup.parent !== s || L.length !== icinde.length || L.some((k, i) => k !== icinde[i])) { oyunKaldir(); tamamla(s); icinde = L; S = new InsanSahnesi(L.map((k) => k.kisi), false); s.add(S.grup); }
    for (const o of S.grup.children) if (o.raycast !== isinsiz) o.raycast = isinsiz;
    const b = DEBUG && (window as unknown as { __kisiBak?: [number, number, number] }).__kisiBak;   // ?debug: kamera [kişi, uzaklık, açı]
    if (b) { const r = L[b[0] % L.length].rig.current; r.gizli = false; const a = r.yaw + Math.PI + b[2]; c.position.set(r.x + Math.sin(a) * b[1], r.y + 1.6, r.z + Math.cos(a) * b[1]); c.lookAt(r.x, r.y + 1, r.z); }
    c.updateMatrixWorld(); S.kare(t / 1000, c); return true;
  } catch (e) { oyunKaldir(true); console.warn('kişiler kapatıldı', e); return false; }
}
