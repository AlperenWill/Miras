/**
 * Oyunun yönettiği kişi (rehber, esnaf, nöbetçi): oyun her karede `RigState` yazar, gövde ve hareket galata/insan modellerinden gelir.
 * `yaw` oyunların kamerasıyla aynıdır (0 = -z yönü); insan modelleri +z'ye baktığı için çizerken yarım tur eklenir.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { Insanlar } from '../../galata/insan/Kalabalik';
import { yuruyus, type Klip } from '../../galata/insan/hareket';
import { AK, AKSAN, ALT, AYAK, GIZLI, SAC, TEN, TIPLER, UST, mulberry, type Kisi } from '../../galata/insan/kisi';

export interface RigState {
  x: number; y: number; z: number; yaw: number; speed: number; talking: boolean;
  /** Gösterilen hedef (kişiyle aynı koordinat uzayında); null = gösterme */ point: THREE.Vector3 | null;
  /** varsa dururken yapılan hareket */ klip?: Klip; /** varsa yürüme biçimi */ yuru?: Klip; gizli?: boolean;
}
export const newRig = (x = 0, z = 0, yaw = 0): RigState => ({ x, y: 0, z, yaw, speed: 0, talking: false, point: null });

const aci = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), yum = (u: number) => u * u * (3 - 2 * u);
const KARIS = 0.35, EN_AZ = 0.25, GOSTER = 4.2, ARA = 10;   // sn: poz karışması, bir pozun en kısa süresi, kolun kalkık kaldığı süre, yeniden gösterme aralığı

/** RigState'i insan pozuna çevirir. Yürüyüş fazı gerçekten alınan yoldan hesaplanır, ayak kaymaz. */
export function canli(rig: { current: RigState }, yuru: Klip = 'yuru', faz = 0): NonNullable<Kisi['canli']> {
  const s = { t: 0, x: rig.current.x, z: rig.current.z, yol: 0, klip: 'dur' as Klip, t0: -9, klip2: 'dur' as Klip, yol2: 0, faz2: 0, hedef: null as THREE.Vector3 | null, hedefT: 0, don: 0 };
  const fazi = (k: Klip, t: number) => (k === 'isaret' ? Math.min(0.999, Math.max(0, t - s.t0) / GOSTER) : t / 6 + faz);
  return (t, o) => {
    const r = rig.current, dt = Math.max(0, Math.min(0.1, t - s.t)), D = Math.hypot(r.x - s.x, r.z - s.z); s.t = t;
    if (D < 1) s.yol += D; s.x = r.x; s.z = r.z;
    if (r.point !== s.hedef) { s.hedef = r.point; s.hedefT = t; }
    const iste: Klip = r.speed > 0.25 ? r.yuru ?? yuru : r.point && (t - s.hedefT) % ARA < GOSTER ? 'isaret' : r.talking ? 'konus' : r.klip ?? 'dur';
    if (iste !== s.klip && t - s.t0 > EN_AZ) { s.klip2 = s.klip; s.yol2 = s.yol; s.faz2 = fazi(s.klip, t); s.klip = iste; s.t0 = t; }
    // gösterirken gövde hedefe döner (en çok ~63°): kol dümdüz öne uzanır
    const ister = r.point && !yuruyus(s.klip) ? Math.max(-1.1, Math.min(1.1, aci(Math.atan2(-(r.point.x - r.x), -(r.point.z - r.z)) - r.yaw))) : 0; s.don += (ister - s.don) * (1 - Math.exp(-dt * 5));
    o.x = r.x; o.y = r.gizli ? GIZLI : r.y; o.z = r.z; o.yaw = r.yaw + Math.PI + s.don; o.yol = s.yol; o.klip = s.klip; o.faz = fazi(s.klip, t);
    const u = (t - s.t0) / KARIS; if (u < 1) { o.pay = 1 - yum(Math.max(0, u)); o.klip2 = s.klip2; o.yol2 = s.yol2; o.faz2 = s.faz2; }
  };
}

/** Giysi renkleri; verilmeyenler rastgele ama tohuma bağlı seçilir */
export interface Kiyafet { ten?: number; sac?: number; ust?: number; alt?: number; ayak?: number; aksan?: number }
export function kisi(tip: number, rig: { current: RigState }, k: Kiyafet = {}, tohum = 1, yuru?: Klip): Kisi {
  const r = mulberry(tohum * 7919 + tip), sec = (a: readonly number[]) => a[(r() * a.length) | 0], T = TIPLER[tip];
  const renk = [k.ten ?? sec(TEN), k.sac ?? sec(T.yasli ? AK : SAC), k.ust ?? sec(UST), k.alt ?? sec(ALT), k.ayak ?? sec(AYAK), k.aksan ?? sec(AKSAN)];
  return { tip, olcek: T.cocuk ? 1 : 0.97 + r() * 0.06, hiz: 0, faz: r(), x: 0, z: 0, yaw: 0, klip: 'dur', telefon: false, canta: false, renk, canli: canli(rig, yuru ?? (T.yasli ? 'yuruYasli' : 'yuruRahat'), r()) };
}

/** Rehberler. Giysiler günümüz giysisidir; dönem kıyafeti canlandırması değildir. */
export const REHBER = {
  elif: { tip: 3, ust: 0x3f5f7f, alt: 0x2b2f3a, ayak: 0x5a3a26, aksan: 0x7a2e3a, ten: 0xe0b28e },
  can: { tip: 0, ust: 0xf04448, alt: 0x2b3445, ayak: 0xe4e0d8, sac: 0x3b2a20, ten: 0xe2b48d },
  hasan: { tip: 6, ust: 0x2c5a4a, alt: 0x4b4d53, ayak: 0x6b3d22, aksan: 0x39424e, ten: 0xd6a47e },
} as const;
export function Rehber({ rig, kim, shadows = false }: { rig: { current: RigState }; kim: keyof typeof REHBER; shadows?: boolean }) {
  const kisiler = useMemo(() => { const { tip, ...k } = REHBER[kim]; return [kisi(tip, rig, k, 1, 'yuru')]; }, [rig, kim]);
  return <Insanlar kisiler={kisiler} shadows={shadows} />;
}
