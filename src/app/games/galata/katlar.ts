/**
 * Kat yükleyici: katlar arka planda, oyunu durdurmadan hazırlanır (indirme → çözme → gölgelendirici derleme → dokuların karelere
 * yayılmış yüklenmesi) ve hazır olunca dünyaya girer. Oyuncunun katı ve komşuları her zaman hazır tutulur; bellek sınırı aşılınca
 * en uzaktaki kat boşaltılır.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KAT_URL, dokularHazir } from './katTextures';
import { giydir } from './katMalzeme';
import { dunya } from './dunya';
import { kuleBekle } from './acilis';

interface Kat { kok: THREE.Group; birak: () => void }
const yuklu = new Map<number, Kat>(), bekleyen = new Map<number, Promise<void>>();
let ortam: { gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera; enCok: number } | null = null, istenen = 0, /** asansörün gideceği kat: oyuncu varana kadar boşaltılmaz */ hedef: number | null = null, sira: Promise<void> = Promise.resolve();
const gltf = new GLTFLoader(), bmp = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none' });
const kare = () => new Promise<void>((r) => { let t: ReturnType<typeof setTimeout>; const id = requestAnimationFrame(() => { clearTimeout(t); r(); }); t = setTimeout(() => { cancelAnimationFrame(id); r(); }, 100); });   // gizli sekmede kare gelmez

async function resim(url: string, mip: boolean) {
  const t = new THREE.Texture(await bmp.loadAsync(url) as unknown as HTMLImageElement); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.needsUpdate = true; return t;
}
async function kur(n: number): Promise<Kat> {
  const O = ortam!, [g, isik, yans] = await Promise.all([gltf.loadAsync(`${KAT_URL}kat-${n}.glb`), resim(`${KAT_URL}kat-${n}-isik.webp`, true), resim(`${KAT_URL}kat-${n}-yansima.webp`, false)]);
  isik.channel = 1; yans.wrapS = THREE.RepeatWrapping; await kare();
  const kok = new THREE.Group(); kok.add(g.scene); kok.visible = false; kok.name = `kat${n}`; const mats = giydir(g.scene, n, isik, yans);
  await dokularHazir(); O.scene.add(kok);
  const dokular = new Set<THREE.Texture>([isik, yans]); for (const m of mats) { const t = (m as THREE.MeshBasicMaterial).map; if (t) dokular.add(t); }
  await O.gl.compileAsync(kok, O.camera, O.scene).catch(() => {});
  for (const t of dokular) { await kare(); O.gl.initTexture(t); }
  await kare();
  return { kok, birak: () => { kok.removeFromParent(); kok.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); mats.forEach((m) => m.dispose()); for (const t of [isik, yans]) { (t.image as ImageBitmap).close?.(); t.dispose(); } } };
}
/** Oyuncunun katına yakınlık sırasıyla bellekte tutulacak katlar */
const yakin = (n: number) => [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].sort((a, b) => Math.abs(a - n) - Math.abs(b - n)).slice(0, ortam?.enCok ?? 0);
/** Katı hazırlar; zaten hazırsa hemen döner. Yüklemeler sıraya girer (aynı anda tek kat), `once` olan öne geçer. */
export function katHazirla(n: number, once = false): Promise<void> {
  if (n < -1 || n > 8 || !ortam) return Promise.resolve();
  if (once) hedef = n;
  if (yuklu.has(n)) return Promise.resolve();
  const b = bekleyen.get(n); if (b) return once ? b.then(() => (yuklu.has(n) ? undefined : katHazirla(n, true))) : b;   // sıradayken vazgeçilmiş olabilir
  const is = async () => { if (!once) await kuleBekle(); const O = ortam; if (!O || yuklu.has(n) || (!once && n !== hedef && !yakin(istenen).includes(n))) return; const k = await kur(n); if (ortam !== O) { k.birak(); return; } yuklu.set(n, k); dunya.katlar.set(n, k.kok); bosalt(); };
  const p = (once ? is() : sira.then(is)).finally(() => bekleyen.delete(n)); if (!once) sira = p.catch(() => {});
  bekleyen.set(n, p); return p;
}
export const katVar = (n: number) => yuklu.has(n);
function bosalt() {
  while (ortam && yuklu.size > ortam.enCok) { const uzak = [...yuklu.keys()].filter((k) => k !== hedef).sort((a, b) => Math.abs(b - istenen) - Math.abs(a - istenen))[0]; if (uzak === undefined || Math.abs(uzak - istenen) < 2) return; yuklu.get(uzak)!.birak(); yuklu.delete(uzak); dunya.katlar.delete(uzak); }
}
/** Oyuncunun katı değişti: önce o kat ve komşuları, bellek yetiyorsa sonra ötekiler */
export function katOdakla(n: number) {
  istenen = n; if (!ortam) return;
  void katHazirla(n, true).catch(() => {});
  yakin(n).forEach((k) => { katHazirla(k).catch(() => {}); });
}
export function katlariBaslat(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, enCok: number) {
  const O = (ortam = { gl, scene, camera, enCok }); katOdakla(0);
  return () => { if (ortam === O) ortam = null; yuklu.forEach((k, n) => { k.birak(); dunya.katlar.delete(n); }); yuklu.clear(); bekleyen.clear(); sira = Promise.resolve(); };
}
