/**
 * Bütün oyunların ziyaretçileri. GameVR köprüsüne verilen konum, zemin ve yürünebilirlik bilgisiyle yerlerini kendisi bulur;
 * oyunun ayrıca bir şey yapması gerekmez (istemeyen oyun `insan: false` verir). Yayılma karelere bölünür, oyunu dondurmaz.
 */
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Insanlar } from '../../galata/insan/Kalabalik';
import { konum, yeniDurum } from '../../galata/insan/kisi';
import { roamCollider } from '../route';
import { detectTier } from '../walkKit';
import type { GameVROpts } from '../xr/GameVR';
import type { Ziyaretci } from '../yer/ziyaretci';
import { Yayilim, type Adim } from './yayilim';
import { yerlestir } from './yerlestir';

const DEBUG = new URLSearchParams(location.search).has('debug'), W = window as unknown as { __ziyaret?: Ziyaretci[]; __ziyaretBak?: [number, number, number] };
export default function Ziyaret({ opts }: { opts: React.MutableRefObject<GameVROpts> }) {
  const [L, setL] = useState<Ziyaretci[] | null>(null), [isik, setIsik] = useState(false), scene = useThree((s) => s.scene), st = useRef({ y: null as Yayilim | null, t: 0, bitti: false });
  useFrame((_s, dt) => {
    const S = st.current, o = opts.current; if (S.bitti || (S.t += dt) < 1) return;
    const P = o.getPose(), C = roamCollider.impl?.ready() ? roamCollider.impl : null;
    if (!S.y) {
      if (!o.walkable(P.x, P.z)) { S.t = 0.5; return; }
      const bas: [number, number, number] = [P.x, P.z, o.ground(P.x, P.z)];
      const adim: Adim = C ? (p, x, z) => { const q = { x: p[0], y: p[2], z: p[1] }; return C.step(q, x - p[0], z - p[1]) ? q.y : null; }
        : (p, x, z) => { let y = p[2]; for (let i = 1; i <= 2; i++) { const u = p[0] + ((x - p[0]) * i) / 2, v = p[1] + ((z - p[1]) * i) / 2; if (!o.walkable(u, v)) return null; const h = o.ground(u, v); if (!Number.isFinite(h) || Math.abs(h - y) > 0.45) return null; y = h; } return y; };
      S.y = new Yayilim(bas, adim);
    }
    // oyuncu başka kata çıktıysa oyunun zemin bilgisi değişir: bulunan kadarıyla yetin
    const son = performance.now() + 4, kat = !C && Math.abs(o.ground(P.x, P.z) - S.y.bas[2]) > 2.5; if (!kat && !S.y.ilerle(() => performance.now() < son)) return;
    S.bitti = true; const Y = S.y; if (Y.boyut < 24) return;
    // sahnenin ışığı yoksa (pişmiş ışıklı modeller) insanlara ışık ver
    let I = 0; scene.traverse((q) => { if ((q as THREE.Light).isLight && q.visible) I += (q as THREE.Light).intensity; }); setIsik(I < 0.3);
    setL(yerlestir(Y, P, o.pickables?.() ?? [], detectTier(), location.pathname));
  });
  // ?debug: window.__ziyaret listesi; window.__ziyaretBak = [kişi, uzaklık, açı] kamerayı o kişinin önüne koyar
  useEffect(() => { if (L && DEBUG) W.__ziyaret = L; }, [L]);
  useFrame(({ camera, clock }) => { const b = DEBUG && W.__ziyaretBak; if (!b || !L) return; const k = L[b[0] % L.length], d = konum(k, clock.elapsedTime, yeniDurum()), a = d.yaw + b[2]; camera.position.set(d.x + Math.sin(a) * b[1], d.y + 1.6, d.z + Math.cos(a) * b[1]); camera.lookAt(d.x, d.y + 1.05, d.z); camera.updateMatrixWorld(); });
  return L?.length ? <>{isik && <><hemisphereLight args={['#dfe9f2', '#8a7a64', 1.9]} /><directionalLight position={[40, 60, 30]} intensity={1.8} color="#ffeccf" /></>}<Insanlar kisiler={L} shadows={false} /></> : null;
}
