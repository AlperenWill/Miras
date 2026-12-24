/**
 * Kaynağı olmayan paketli (zip) oyunlara ziyaretçi ekler. Tek dosya olarak derlenir: node scripts/insan-paket.mjs → public/miras-insan/insan.js
 *  - Oyunun renderer'ı three.js'in __THREE_DEVTOOLS__ kancasıyla yakalanır; sahne ve kamera render çağrısından okunur.
 *  - Oyuncunun çevresindeki örgülerin salt okunur bir kopyası (aynı köşe verisi) çarpışma için kullanılır; oyunun nesneleri değişmez.
 *  - İnsanlar oyunun sahnesine tek bir grup olarak eklenir; ışını geçirir, oyunun tıklamalarına karışmaz.
 *  - Oyunun kendi kişileri (rehber, esnaf) için `mirasKisi` (oyunKisisi.ts), three.js kullanmayan Kuşadası için `mirasKoseler` (koseler.ts) sunar.
 * Oyun takılıyorsa çizim çözünürlüğünü de kademeli küçültür (akici).
 * Herhangi bir hata olursa insanlar kapanır, oyun sürer.
 */
import * as THREE from 'three';
import { InsanSahnesi } from '../../galata/insan/Kalabalik';
import { konum, yeniDurum } from '../../galata/insan/kisi';
import { collideReady, groundAt, kokVer, tryStep } from '../collide';
import type { Ziyaretci } from '../yer/ziyaretci';
import { Yayilim } from './yayilim';
import { yerlestir } from './yerlestir';
import { oyunKare, oyunKaldir, yaninda } from './oyunKisisi';
import './koseler';

type Cizici = { isWebGLRenderer?: boolean; xr?: { isPresenting: boolean }; getPixelRatio?: () => number; setPixelRatio?: (v: number) => void; render: (s: THREE.Scene, c: THREE.Camera) => void };
const W = window as unknown as { __THREE_DEVTOOLS__?: EventTarget; __ziyaret?: Ziyaretci[]; __ziyaretBak?: [number, number, number] }, Q = new URLSearchParams(location.search), DEBUG = Q.has('debug');
const not = (m: string) => { if (DEBUG) (W as unknown as { __zNot: string }).__zNot = m; };
// r159 öncesi three.js (şehir atlasları) köşe verisinde bu alanı bekler
if (!('updateRange' in THREE.BufferAttribute.prototype)) Object.defineProperty(THREE.BufferAttribute.prototype, 'updateRange', { get: () => ({ offset: 0, count: -1 }) });
const YARICAP = 60, UZAKLAS = 70, tier = Q.get('q') === 'low' || matchMedia('(pointer: coarse)').matches ? 'low' : 'medium';
let sahne: THREE.Scene | null = null, kapali = false, sonraki = 0, kur: Generator<void> | null = null, S: InsanSahnesi | null = null, L: Ziyaretci[] = [], isik: THREE.Group | null = null;
const merkez = new THREE.Vector3(), goz = new THREE.Vector3(), kure = new THREE.Sphere();

/** Su yüzeyleri (yatay, mavi-yeşil düzlem): insanlar üstünde durmaz, altına inmez */
let sular: THREE.Mesh[] = []; const isin = new THREE.Raycaster(), hsl = { h: 0, s: 0, l: 0 }, kutu = new THREE.Box3();
function suMu(m: THREE.Mesh, y: THREE.BufferGeometry) {
  const M = m.material as THREE.MeshStandardMaterial; if (/water|deniz|\bsu\b|\bsea\b/i.test(`${m.name} ${M.name}`)) return true;
  if (!M.color) return false; kutu.setFromBufferAttribute(y.attributes.position as THREE.BufferAttribute).applyMatrix4(m.matrixWorld); const w = kutu.max.x - kutu.min.x, d = kutu.max.z - kutu.min.z; if (kutu.max.y - kutu.min.y > 0.6 || Math.min(w, d) < 1.2) return false;
  const c = M.color; new THREE.Color(c.r, c.g, c.b).getHSL(hsl); return hsl.h > 0.42 && hsl.h < 0.64 && hsl.s > 0.25;
}
const suda = (x: number, z: number, y: number) => { isin.set(goz2.set(x, y + 1.5, z), ASAGI); isin.far = 1.53; return isin.intersectObjects(sular, false).length > 0; };
const goz2 = new THREE.Vector3(), ASAGI = new THREE.Vector3(0, -1, 0), bak = new THREE.Vector3(), goz3 = new THREE.Vector3();

/** Oyunun three.js sürümü (149–187) bizimkinden farklı olabilir: çizicinin beklediği, bizde olmayan yöntemler oyunun kendi sınıflarından alınır */
function tamamla(s: THREE.Scene) {
  const ekle = (bizim: object, onun: object | null | undefined) => { for (let p = onun; p && p !== Object.prototype; p = Object.getPrototypeOf(p) as object) for (const ad of Object.getOwnPropertyNames(p)) if (!(ad in bizim)) Object.defineProperty(bizim, ad, { ...Object.getOwnPropertyDescriptor(p, ad)!, configurable: true }); };
  let m: THREE.Mesh | null = null, t: THREE.Texture | null = null; s.traverse((o) => { const q = o as THREE.Mesh, M = q.material as THREE.MeshStandardMaterial | undefined; if (q.isMesh) m ??= q; if (M?.map) t ??= M.map; }); if (!m) return; const q = m as THREE.Mesh;
  ekle(THREE.Matrix4.prototype, q.matrixWorld); ekle(THREE.Vector3.prototype, q.position); ekle(THREE.Object3D.prototype, Object.getPrototypeOf(s) as object); ekle(THREE.BufferGeometry.prototype, Object.getPrototypeOf(q.geometry) as object); ekle(THREE.BufferAttribute.prototype, Object.getPrototypeOf(q.geometry.attributes.position) as object);
  if (t) ekle(THREE.Texture.prototype, Object.getPrototypeOf(t) as object);
  if (!('updateRanges' in THREE.Texture.prototype)) Object.defineProperties(THREE.Texture.prototype, { mipmapsAutoUpdate: { value: true, writable: true }, updateRanges: { get: () => [] }, clearUpdateRanges: { value: () => {} } });   // r176 ve sonrası
  if (!('encoding' in THREE.Texture.prototype)) Object.defineProperty(THREE.Texture.prototype, 'encoding', { get(this: THREE.Texture) { return this.colorSpace === THREE.SRGBColorSpace ? 3001 : 3000; } });   // r152 öncesi
}
/** Yakındaki katı örgülerin çarpışma kopyası */
function* ayna(kaynak: THREE.Scene): Generator<void, THREE.Group> {
  const g = new THREE.Group(), liste: THREE.Mesh[] = [], gorunur = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
  kaynak.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m as THREE.SkinnedMesh).isSkinnedMesh && m.geometry?.attributes?.position && gorunur(m)) liste.push(m); });
  for (const m of liste) {
    const G = m.geometry, I = m as THREE.InstancedMesh, P = G.attributes.position; if (P.count < 3) continue;
    if (!G.boundingSphere) G.computeBoundingSphere();
    if (!I.isInstancedMesh) { kure.copy(G.boundingSphere!).applyMatrix4(m.matrixWorld); if (!(kure.radius >= 0.25) || Math.hypot(kure.center.x - merkez.x, kure.center.z - merkez.z) - kure.radius > YARICAP) continue; }
    const y = new THREE.BufferGeometry(); y.setAttribute('position', P); if (G.index) y.setIndex(new THREE.BufferAttribute((G.index.array as Uint16Array).slice(), 1)); y.setDrawRange(G.drawRange.start, G.drawRange.count); y.boundingSphere = G.boundingSphere!.clone();
    if (P.count > 60) (y as unknown as { computeBoundsTree: () => void }).computeBoundsTree();
    const n = I.isInstancedMesh ? new THREE.InstancedMesh(y, undefined, I.count) : new THREE.Mesh(y); if (I.isInstancedMesh) (n as THREE.InstancedMesh).instanceMatrix = I.instanceMatrix; n.material = Array.isArray(m.material) ? m.material[0] : m.material; n.userData.noCollide = m.userData.noCollide; n.matrixAutoUpdate = n.matrixWorldAutoUpdate = false; n.matrixWorld.copy(m.matrixWorld); if (!I.isInstancedMesh && !Array.isArray(m.material) && suMu(m, y)) { n.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); sular.push(n); } else g.add(n); yield;
  }
  return g;
}
function* hazirla(s: THREE.Scene): Generator<void> {
  merkez.copy(goz); goz3.copy(goz); sular = []; const g = yield* ayna(s); kokVer(g); not(`ayna ${g.children.length}`); yield; if (!collideReady()) return;
  // gözün altındaki zemin: birinci ya da üçüncü kişi kamerası; açılıştaki kuşbakışı kamerada bekle
  let y: number | null = null; for (let d = 0; d <= 5 && y === null; d += 1) y = groundAt(merkez.x, merkez.z, merkez.y - 1 - d); not(`göz ${merkez.toArray().map((v) => v.toFixed(1))} zemin ${y}`); if (y === null || merkez.y - y > 5.5 || merkez.y - y < 0.9) return; yield;
  const Y = new Yayilim([merkez.x, merkez.z, y], (p, x, z) => { const q = { x: p[0], y: p[2], z: p[1] }; return tryStep(q, x - p[0], z - p[1]) && !suda(q.x, q.z, q.y) ? q.y : null; });
  while (!Y.ilerle(() => performance.now() < son)) yield;
  not(`göz ${merkez.toArray().map((v) => v.toFixed(1))} zemin ${y} alan ${Y.boyut}`); if (Y.boyut < 40) return; const K = yerlestir(Y, merkez, [], tier, location.pathname + (Q.get('mekan') ?? '')); const D = yeniDurum(), Z = K.filter((k) => { konum(k, son / 1000, D); return !yaninda(D.x, D.z); }); if (!Z.length) return;
  L = Z; S = new InsanSahnesi(L, false); s.add(S.grup); if (DEBUG) { W.__ziyaret = L; (W as unknown as { __zGrup: THREE.Group }).__zGrup = S.grup; }
  let I = 0; s.traverse((o) => { if ((o as THREE.Light).isLight && o.visible) I += (o as THREE.Light).intensity; }); if (I < 0.3 && !s.environment) { isik = new THREE.Group(); const d = new THREE.DirectionalLight('#ffeccf', 1.8); d.position.set(40, 60, 30); isik.add(new THREE.HemisphereLight('#dfe9f2', '#8a7a64', 1.9), d); s.add(isik); }
}
let son = 0, onceki = 0; const isinsiz = () => { /* oyunun ışın testleri insanları görmez */ };
function kaldir() { S?.grup.removeFromParent(); S?.birak(); isik?.removeFromParent(); S = null; isik = null; L = []; kur = null; kokVer(null); }

function kare(s: THREE.Scene, c: THREE.PerspectiveCamera) {
  const t = performance.now(); if (s !== sahne) { let n = 0; s.traverse((o) => { if ((o as THREE.Mesh).isMesh) n++; }); if (n < 8) return; if (sahne) kaldir(); sahne = s; tamamla(s); sonraki = t + 1500; }
  const xr = c.matrixWorld.elements; goz.set(xr[12], xr[13], xr[14]); const ub = Math.hypot(xr[8], xr[10]) || 1; bak.set(-xr[8] / ub, 0, -xr[10] / ub);
  if (S) {
    if (Math.hypot(goz.x - merkez.x, goz.z - merkez.z) > UZAKLAS || Math.abs(goz.y - merkez.y) > 25) { kaldir(); sonraki = t + 1000; return; }   // başka bölüme geçti
    for (const o of S.grup.children) if (o.raycast !== isinsiz) o.raycast = isinsiz;
    const b = DEBUG && W.__ziyaretBak; if (b) { const k = L[b[0] % L.length], d = konum(k, t / 1000, yeniDurum()), a = d.yaw + b[2]; c.position.set(d.x + Math.sin(a) * b[1], d.y + 1.6, d.z + Math.cos(a) * b[1]); c.lookAt(d.x, d.y + 1.05, d.z); c.updateMatrixWorld(); }
    c.updateMatrixWorld(); S.kare(t / 1000, c); return;
  }
  if (!kur) { if (t < sonraki) return; kur = hazirla(s); }
  son = t + Math.max(3, Math.min(40, (t - onceki) * 0.15)); onceki = t; do { if (kur.next().done) { kur = null; kokVer(null); sonraki = t + 4000; break; } } while (performance.now() < son);
}
/** Kare hızı iki ölçümde de 26'nın altındaysa çözünürlük dörtte bir küçülür (en çok üç kez, en az 0,5). ?q= verilmişse karışmaz */
function akici(r: Cizici) {
  let once = 0, sure = 0, n = 0, kotu = 0, kez = 0, bekle = 8000;
  return () => {
    const t = performance.now(), dt = t - once; if (dt < 4) return; once = t;   // aynı karedeki ikinci çizim sayılmaz
    if (dt > 1000 || document.hidden || r.xr?.isPresenting) { sure = n = 0; return; }
    if (bekle > 0) { bekle -= dt; return; }
    sure += dt; n++; if (sure < 2500) return; const hiz = (n * 1000) / sure; sure = n = 0; if (hiz >= 26) { kotu = 0; return; }
    if (++kotu < 2 || kez >= 3 || !r.getPixelRatio || !r.setPixelRatio) return; const v = r.getPixelRatio(); kotu = 0; kez++; bekle = 3000; if (v > 0.5) r.setPixelRatio(Math.max(0.5, v * 0.75));
  };
}
function sar(r: Cizici) {
  const olc = Q.has('q') ? null : akici(r);
  const asil = r.render; r.render = function (this: Cizici, s, c) {
    olc?.();
    if (!kapali && s?.isScene && (c as THREE.PerspectiveCamera)?.isPerspectiveCamera) try { kare(s, c as THREE.PerspectiveCamera); } catch (e) { kapali = true; try { kaldir(); } catch { /* oyun sürsün */ } console.warn('ziyaretçiler kapatıldı', e); }
    const oyunda = s?.isScene && (c as THREE.PerspectiveCamera)?.isPerspectiveCamera && oyunKare(s, c, tamamla);
    if (!oyunda && (!S || s !== sahne)) return asil.call(this, s, c);
    try { return asil.call(this, s, c); } catch (e) { kapali = true; kaldir(); oyunKaldir(true); console.warn('ziyaretçiler kapatıldı', e); return asil.call(this, s, c); }
  };
}
const kanca = (W.__THREE_DEVTOOLS__ ??= new EventTarget()); kanca.addEventListener('observe', (e) => { const r = (e as CustomEvent<Cizici>).detail; if (r?.isWebGLRenderer) sar(r); });
