/**
 * Tek dünya: meydan, uzak şehir ve kule katları bir kez kurulur, bölüm değişince yeniden kurulmaz; yalnızca görünürlükleri ve
 * yükseklikleri değişir. Player her karede konumu hesapladıktan sonra `yerlestir`i çağırır; böylece kapıdan ve merdivenden
 * geçerken bölüm, kat ve görüntü aynı karede değişir (kararma ve boş kare yok).
 */
import * as THREE from 'three';
import type { Chapter } from './store';
import { katY, ustte, type Merdiven } from './basamak';
import { spiralPos } from './floors';

/** Kule modelindeki açıklıklar: salon = 8. kat kemerleri ve sarmal boşluğu, kapi = giriş kapısı (TowerExterior kesme gölgelendiricisi) */
export const uSalon = { value: 0 }, uKapi = { value: 0 }, /** 7. kattayken kulenin o hizadaki gövdesi çizilmez: pencerelerden gerçek şehir görünür */ uGovde = { value: 0 };
export const dunya = {
  disari: null as THREE.Object3D | null, uzak: null as THREE.Object3D | null, teras: null as THREE.Object3D | null, fon: null as THREE.Object3D | null,
  katlar: new Map<number, THREE.Object3D>(),
  /** Gizliyken kalabalık, trafik ve su hesaplanmasın */
  disariAcik: true, uzakAcik: true,
};
/** Bu durumda dışarısı (meydan) ve uzak şehir görünür mü? */
export function gorunen(ch: Chapter, kat: number, m: Merdiven | null, x: number, z: number) {
  const icte = ch === 'kat', sarmal = icte && kat === 7 && (m?.tur === 'sarmal' || Math.hypot(x - spiralPos[0], z - spiralPos[1]) < 2.4);
  const uzak = ch === 'giris' || ch === 'teras' || ch === 'son' || sarmal;
  return { disari: uzak || ch === 'meydan' || (icte && (kat === 0 || (m?.tur === 'duz' && m.alt <= 0))), uzak, salon: uzak && ch !== 'giris' };
}
/** Hangi katlar görünür (merdiven boşluklarından komşu katlar da) */
export function gorunenKatlar(ch: Chapter, kat: number): [number, number] | null {
  if (ch === 'meydan') return [0, 0];
  if (ch === 'teras' || ch === 'son') return [7, 8];
  return ch === 'kat' ? [kat - 1, kat + 1] : null;
}
const IC = new THREE.Color('#d9e6ef');
export function yerlestir(scene: THREE.Scene, ch: Chapter, kat: number, m: Merdiven | null, eye: { x: number; y: number; z: number }) {
  const D = dunya, g = gorunen(ch, kat, m, eye.x, eye.z), K = gorunenKatlar(ch, kat), ust = ch === 'teras' || ch === 'son' || (ch === 'kat' && ustte(kat));
  D.disariAcik = g.disari; D.uzakAcik = g.uzak;
  if (D.disari) D.disari.visible = g.disari;
  if (D.uzak) D.uzak.visible = g.uzak;
  if (D.teras) D.teras.visible = g.salon;
  if (D.fon) { D.fon.visible = ch === 'kat' && !g.disari; D.fon.position.y = eye.y - 1.62; }
  D.katlar.forEach((o, n) => { o.visible = !!K && n >= K[0] && n <= K[1]; if (o.visible) o.position.y = katY(n, ust); });
  uSalon.value = g.salon && D.katlar.has(8) ? 1 : 0; uKapi.value = D.katlar.has(0) ? 1 : 0; uGovde.value = ch === 'kat' && kat === 7 ? 1 : 0;
  if (scene.fog instanceof THREE.Fog) { scene.fog.near = g.uzak ? 350 : 70; scene.fog.far = g.uzak ? 4300 : 560; }
  if (g.disari) scene.background = null; else if (ch === 'kat') scene.background = IC;
}
