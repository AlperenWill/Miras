/** Zeugma Mozaik Müzesi 3B: bina, üç kat, mozaikler (gerçek fotoğraflardan düzeltilmiş dokular), villa parçaları, Mars, karanlık oda, avlu */
import { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { Buf, face, noise, type Frame, type Hole, type P3 } from '../shared/archgeo';
import { chipped, Inst, pebble } from '../shared/stonekit';
import { leafMat, makeTree, type TreeSpec } from '../shared/trees';
import { rng } from '../shared/walkKit';
import { ic } from './isik';
import { marsGeo, oturanGeo, togaGeo } from './heykel';
import { ALT, AVLU, AVLU_SUTUN, BLOKLAR, CAMYOL, CATI, DEMETER, DIREK, DOSEMELER, DUVARLAR, KAPI, KOLON, MARS, MASA_GISE, MERDIVEN, PANO, PANO_MASA, PENCERE, SAKSI, SUTUN, TAVAN, TEPSI, TOGA, TURNIKE, UST, VEREV, ZEMIN, type Rect, type Resim } from './site';
const { PI, sin, cos, abs, hypot, max, min } = Math;
export const SUN_DIR = new THREE.Vector3(0.45, 0.72, 0.62).normalize();

const yol = (f: string) => `${import.meta.env.BASE_URL}zeugma/${f}.webp`;
export const PUZZLE_URL = yol('eros');

/* ---------- dokular ---------- */
function tuval(w: number, h: number, ciz: (g: CanvasRenderingContext2D, r: () => number) => void, tekrar = true, seed = 7) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d')!, rng(seed)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const karo = () => tuval(512, 512, (g, r) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 226 + r() * 16; g.fillStyle = `rgb(${v | 0},${(v - 6) | 0},${(v - 18) | 0})`; g.fillRect(i * 128, j * 128, 128, 128); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,238' : '170,154,128'},${0.05 + r() * 0.12})`; g.beginPath(); g.ellipse(i * 128 + r() * 128, j * 128 + r() * 128, 2 + r() * 12, 1 + r() * 4, r() * 3, 0, 7); g.fill(); } } g.strokeStyle = 'rgba(120,108,90,.55)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); } });
const panel = () => tuval(512, 512, (g, r) => { g.fillStyle = '#f0f0ee'; g.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const v = 236 + r() * 12; g.fillStyle = `rgb(${v | 0},${v | 0},${(v - 2) | 0})`; g.fillRect(i * 256 + 2, j * 128 + 2, 252, 124); } g.strokeStyle = 'rgba(96,100,106,.6)'; g.lineWidth = 2.5; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(0, j * 128); g.lineTo(512, j * 128); g.stroke(); } g.beginPath(); g.moveTo(1, 0); g.lineTo(1, 512); g.moveTo(257, 0); g.lineTo(257, 512); g.stroke(); });
/** Avlu: açık taş plaklar arasında çakıl şeritler */
const avluDoku = () => tuval(512, 512, (g, r) => { g.fillStyle = '#b9b2a4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 196 + r() * 22; g.fillStyle = `rgb(${v | 0},${(v - 5) | 0},${(v - 17) | 0})`; g.fillRect(i * 112 + 2, j * 128 + 2, 108, 124); } g.fillStyle = '#857c6e'; g.fillRect(450, 0, 62, 512); for (let i = 0; i < 900; i++) { const v = 100 + r() * 110; g.fillStyle = `rgb(${v | 0},${(v - 6) | 0},${(v - 16) | 0})`; g.beginPath(); g.ellipse(452 + r() * 58, r() * 512, 2.5 + r() * 4, 2 + r() * 3, r() * 3, 0, 7); g.fill(); } });
/** Arka duvardaki büyük manzara: çıplak tepeler ve Fırat (temsilî çizim) */
const manzara = () => tuval(2048, 320, (g, r) => { const q = g.createLinearGradient(0, 0, 0, 180); q.addColorStop(0, '#7f9fba'); q.addColorStop(1, '#dfe2dc'); g.fillStyle = q; g.fillRect(0, 0, 2048, 320);
  [[120, 34, 0.0034, '#b3a98f'], [150, 40, 0.0052, '#a8946f'], [184, 34, 0.0075, '#b09a6c']].forEach(([y, a, f, c], k) => { g.fillStyle = c as string; g.beginPath(); g.moveTo(0, 320); for (let x = 0; x <= 2048; x += 4) g.lineTo(x, (y as number) - (a as number) * noise(x * (f as number) + k * 31) - 7 * noise(x * 0.03 + k)); g.lineTo(2048, 320); g.fill(); });
  const s = g.createLinearGradient(0, 200, 0, 262); s.addColorStop(0, '#6f97a6'); s.addColorStop(1, '#3f6f86'); g.fillStyle = s; g.beginPath(); g.moveTo(0, 214); for (let x = 0; x <= 2048; x += 8) g.lineTo(x, 200 + 9 * noise(x * 0.004)); for (let x = 2048; x >= 0; x -= 8) g.lineTo(x, 252 + 16 * noise(x * 0.005 + 9)); g.fill();
  g.fillStyle = '#a68f62'; g.beginPath(); g.moveTo(0, 320); for (let x = 0; x <= 2048; x += 6) g.lineTo(x, 262 + 16 * noise(x * 0.006 + 40)); g.lineTo(2048, 320); g.fill();
  for (let i = 0; i < 5200; i++) { const x = r() * 2048, y = 96 + r() * 224; if (y > 196 && y < 266) continue; g.fillStyle = `rgba(${r() < 0.5 ? '70,66,38' : '222,206,168'},${0.08 + r() * 0.2})`; g.beginPath(); g.ellipse(x, y, 1 + r() * 7, 0.8 + r() * 2, 0, 0, 7); g.fill(); } }, false, 3);
/** Üst kattaki aşınmış geometrik zemin (temsilî desen) */
const ovalDoku = () => tuval(1024, 740, (g, r) => { g.fillStyle = '#d9cfb8'; g.fillRect(0, 0, 1024, 740); const D = '#3d3f42', K = '#8d5443', S = '#b99b5c'; g.lineWidth = 14; g.strokeStyle = D; g.strokeRect(24, 24, 976, 692); g.lineWidth = 6; g.strokeRect(52, 52, 920, 636);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const x = 113 + i * 100, y = 120 + j * 100, c = (i + j) % 2; g.save(); g.translate(x, y); g.strokeStyle = D; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke(); g.fillStyle = c ? K : S; g.rotate(PI / 4); g.fillRect(-20, -20, 40, 40); g.strokeRect(-20, -20, 40, 40); g.fillStyle = '#e9e1cd'; g.fillRect(-7, -7, 14, 14); g.restore(); }
  for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '60,54,46' : '250,244,230'},.14)`; g.fillRect(((r() * 256) | 0) * 4, ((r() * 185) | 0) * 4, 3, 3); }
  for (let i = 0; i < 9; i++) { const x = r() * 1024, y = r() < 0.5 ? r() * 200 : 540 + r() * 200, R = 50 + r() * 100; g.fillStyle = '#c3b59b'; g.beginPath(); for (let k = 0; k < 18; k++) { const a = (k / 18) * 6.283, q = R * (0.7 + 0.5 * r()); g.lineTo(x + cos(a) * q * 1.3, y + sin(a) * q); } g.fill(); } }, false, 12);
const ETIKET: [Resim | 'mars' | 'oturan', string, string][] = [['poseidon', 'Poseidon', 'Okeanos ve Tethys ile'], ['akhilleus', 'Akhilleus', 'Skyros adasında'], ['firat', 'Fırat', 'Nehir tanrısı'], ['kahvalti', 'Kahvaltıdaki Kadınlar', 'Menandros\'un oyunundan'], ['satyros', 'Satyros ve Antiope', ''], ['okeanos', 'Okeanos ve Tethys', ''], ['avlu', 'Geometrik zemin', ''], ['musalar', 'Musalar', 'Yemek odası'], ['beyaz', 'Hamam mozaiği', ''], ['dionysos', 'Dionysos\'un alayı', ''], ['europa', 'Europa\'nın kaçırılışı', ''], ['cingene', '"Çingene Kızı"', ''], ['mars', 'Mars', 'Bronz'], ['theonoe', 'Theonoe', ''], ['metiochos', 'Metiokhos ve Parthenope', ''], ['fresk1', 'Duvar resimleri', '']];
const etiketDoku = () => tuval(1024, 1024, (g) => { g.fillStyle = '#17181a'; g.fillRect(0, 0, 1024, 1024); ETIKET.forEach(([, a, b], i) => { const x = (i % 2) * 512, y = (i >> 1) * 128; g.fillStyle = '#f2ede2'; g.font = '600 38px system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillText(a, x + 30, y + (b ? 46 : 64), 450); if (b) { g.fillStyle = '#b9b0a0'; g.font = '26px system-ui, sans-serif'; g.fillText(b, x + 30, y + 90, 450); } }); }, false);
const yazi = () => tuval(2048, 128, (g) => { g.clearRect(0, 0, 2048, 128); g.fillStyle = '#4a4f56'; g.font = '700 104px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ZEUGMA MOZAİK MÜZESİ', 1024, 68, 2000); }, false);
const kentDoku = () => tuval(256, 256, (g, r) => { g.fillStyle = '#ddd6c8'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.fillStyle = r() < 0.3 ? '#8e98a0' : '#6d777f'; g.fillRect(i * 42 + 11, j * 42 + 10, 20, 22); } });

const REN = ['poseidon', 'akhilleus', 'kahvalti', 'satyros', 'avlu', 'musalar', 'firat', 'dionysos', 'europa', 'okeanos', 'aedikula', 'eros', 'cingene', 'yildiz', 'beyaz', 'apsis', 'metiochos', 'theonoe', 'fresk1', 'fresk2', 'parca'] as const;
export function useMats() {
  const t = useTexture([...REN.map(yol), `${import.meta.env.BASE_URL}mardin/kesme.webp`]);
  return useMemo(() => { t.forEach((q) => { q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 8; q.needsUpdate = true; }); const tas = t[REN.length]; tas.wrapS = tas.wrapT = THREE.RepeatWrapping;
    const S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o }), img = Object.fromEntries(REN.map((r, i) => [r, t[i]])) as Record<Resim, THREE.Texture>; img.oval = ovalDoku();
    const res = Object.fromEntries(Object.entries(img).map(([k, m]) => [k, ic({ map: m, ...(k === 'apsis' ? { alphaTest: 0.4 } : {}) }, { guc: k === 'cingene' ? 0.62 : 0.66 })])) as unknown as Record<Resim, THREE.MeshBasicMaterial>;
    return { img, res,
      karo: ic({ map: karo(), color: '#b9b0a0' }), duvar: ic({ color: '#76808c' }, { leke: 0.1 }), tavan: ic({ color: '#565e69' }), kara: ic({ color: '#2b2b2f' }), kolon: ic({ color: '#6b7683' }, { leke: 0.08 }),
      antik: ic({ color: '#b3a383' }, { leke: 0.5 }), sutun: ic({ color: '#bcaf94' }, { leke: 0.4 }), kaide: ic({ color: '#a89d88' }, { leke: 0.25 }), beyaz: ic({ color: '#bebbb5' }), cakil: ic({ color: '#9a8c70' }, { leke: 0.6 }), siyah: ic({ color: '#232427' }), tahta: ic({ color: '#8a5a34' }, { leke: 0.2 }), tunc: ic({ color: '#4a4538' }, { leke: 0.9, guc: 1.1 }), mermer: ic({ color: '#a59d8d' }, { leke: 0.35 }), kup: ic({ color: '#7f8488' }),
      manzara: ic({ map: manzara() }, { guc: 0.8 }), etiket: new THREE.MeshBasicMaterial({ map: etiketDoku() }), isikli: new THREE.MeshBasicMaterial({ color: '#fff3da' }), serit: new THREE.MeshBasicMaterial({ color: '#e8b86a' }),
      cam: new THREE.MeshBasicMaterial({ color: '#b9d3d2', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), camyol: new THREE.MeshBasicMaterial({ color: '#8fd0a4', transparent: true, opacity: 0.4, depthWrite: false }),
      panel: S({ map: panel(), roughness: 0.6 }), avlu: S({ map: avluDoku() }), cati: S({ color: '#c9cbc9' }), sacak: S({ color: '#eceeed', emissive: '#dfe3e6', emissiveIntensity: 0.28, roughness: 0.55, side: THREE.DoubleSide }), celik: S({ color: '#d5d8da', roughness: 0.45, metalness: 0.3 }), koyu: S({ color: '#4b5157' }), pencere: new THREE.MeshStandardMaterial({ color: '#9fb7c1', transparent: true, opacity: 0.3, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide }), disCam: S({ color: '#6f8792', roughness: 0.2, metalness: 0.2 }),
      saksi: S({ color: '#8e4a36' }), dTas: S({ color: '#cbbd9f' }), dMermer: S({ color: '#d6cebd' }), yazi: new THREE.MeshBasicMaterial({ map: yazi(), transparent: true, depthWrite: false }), asfalt: S({ color: '#9a9a90' }), kent: S({ map: kentDoku() }), yaprak: leafMat() };
  }, [t]);
}
export type Mats = ReturnType<typeof useMats>;

/* ---------- yardımcılar ---------- */
const kutu = (b: Buf, r: Rect, y0: number, y1: number, s = 5, alt = false) => b.box((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, y0, y1 - y0, (r.x1 - r.x0) / 2, (r.z1 - r.z0) / 2, 1, 0, s, alt);
/** Yivli gövde; burgu: toplam dönüş (radyan) */
function yivli(b: Buf, x: number, z: number, y0: number, h: number, r: number, n = 18, burgu = 0) {
  const K = n * 3, J = burgu ? 14 : 1, R = (k: number) => r * (k % 3 === 0 ? 1 : 0.9), P = (k: number, j: number): P3 => { const a = (k / K) * 2 * PI + (burgu * j) / J, q = R(k) * (1 - (0.13 * j) / J); return [x + sin(a) * q, y0 + (h * j) / J, z + cos(a) * q]; };
  for (let j = 0; j < J; j++) for (let k = 0; k < K; k++) { const a = ((k + 0.5) / K) * 2 * PI + (burgu * j) / J; b.quad(P(k, j), P(k + 1, j), P(k + 1, j + 1), P(k, j + 1), [sin(a), 0, cos(a)], [0, 0, 1, 0, 1, 1, 0, 1]); }
}
function sutun(b: Buf, x: number, z: number, y: number, h: number, r: number, tip: 'dor' | 'korint' | 'burgu', kirik = false) {
  b.box(x, z, y, 0.14, r * 1.45, r * 1.45); b.lathe(x, z, [[r * 1.4, y + 0.14], [r * 1.42, y + 0.2], [r * 1.15, y + 0.26], [r * 1.22, y + 0.31], [r * 1.02, y + 0.37]], 20);
  const bas = tip === 'dor' ? 0.34 : 0.62, H = kirik ? h : h - bas; yivli(b, x, z, y + 0.37, H - 0.37, r, 18, tip === 'burgu' ? 2.4 : 0); const R = r * 0.87, t = y + H;
  if (kirik) { b.lathe(x, z, [[R, t - 0.02], [R * 0.6, t + 0.09], [0, t + 0.03]], 9); return; }
  if (tip === 'dor') { b.lathe(x, z, [[R, t], [R * 1.08, t + 0.05], [R, t + 0.08], [R * 1.4, t + 0.2]], 20); b.box(x, z, t + 0.2, 0.14, R * 1.5, R * 1.5, 1, 0, 5, true); return; }
  b.lathe(x, z, [[R, t], [R * 0.98, t + 0.3], [R * 1.35, t + 0.5]], 16); b.box(x, z, t + 0.5, 0.12, R * 1.55, R * 1.55, 1, 0, 5, true);
  for (const [n, y0, hh, o] of [[8, t, 0.24, 0], [8, t + 0.14, 0.3, PI / 8]]) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + o, s = sin(a), c = cos(a), P = (u: number, q: number, yy: number): P3 => [x + s * q + c * u, y0 + yy, z + c * q - s * u], w = R * 0.36; b.quad(P(-w, R * 1.02, 0), P(w, R * 1.02, 0), P(w * 0.8, R * 1.16, hh * 0.8), P(-w * 0.8, R * 1.16, hh * 0.8), [s, 0.1, c], [0, 0, 1, 0, 1, 1, 0, 1]); b.quad(P(-w * 0.8, R * 1.16, hh * 0.8), P(w * 0.8, R * 1.16, hh * 0.8), P(w * 0.4, R * 1.5, hh * 0.86), P(-w * 0.4, R * 1.5, hh * 0.86), [s * 0.4, 1, c * 0.4], [0, 0, 1, 0, 1, 1, 0, 1]); }
}
const G = ({ g, m, noCast }: { g: THREE.BufferGeometry; m: THREE.Material; noCast?: boolean }) => <mesh geometry={g} material={m} userData={{ noCast }} />;
/** Yatay resim: üst kenarı -z yönünde */
const yatay = (w: number, d: number) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); return g; };

/* ---------- iç mekân ---------- */
const DELIK: Hole[] = [{ c: KAPI.c, w: KAPI.w, h: KAPI.h, y0: 0, kind: 'düz' }, ...PENCERE.map((c) => ({ c, w: 5.4, y0: 1.1, h: 6.9, kind: 'düz' as const }))];
/** Korkuluklar: [x0,z0,x1,z1,y0,(y1)] */
const KORKULUK: number[][] = [[-17, 4.6, -7, 4.6, 0], [-7, 4.6, -7, 8.6, 0], [-7, 8.6, -3, 8.6, 0], [-3, 8.6, -3, 4.6, 0], [-3, 4.6, 13.8, 4.6, 0], [13.8, 4.6, 13.8, 7.2, 0], [13.8, 7.2, 16, 7.2, 0], [16, 4.6, 29.5, 4.6, 0], [-17, 4.6, -17, 16.4, 0], [29.5, 7.2, 29.5, 8.5, 0], [29.5, 8.5, 34, 8.5, 0], [34, 8.5, 34, 16.4, 0],
  [-8.5, -0.25, 24.7, -0.25, UST], [-8.5, -16.6, -8.5, -0.25, UST], [24.7, -16.6, 24.7, -0.25, UST], [-17, 4.6, 29.5, 4.6, UST], [29.5, 7.2, 29.5, 16.4, UST], [-17, 4.6, -17, 16.4, UST], ...MERDIVEN.map((m) => [m.x0, m.z1, m.x1, m.z1, m.a, m.b]), [16, 4.68, 29.5, 4.68, 0, UST], [16, 4.68, 29.5, 4.68, ALT, 0]];
function kabuk() {
  const B = { karo: new Buf(), duvar: new Buf(), tavan: new Buf(), kara: new Buf(), kolon: new Buf(), cam: new Buf(), tahta: new Buf(), siyah: new Buf(), beyaz: new Buf(), isikli: new Buf(), serit: new Buf(), camyol: new Buf(), manzara: new Buf(), kup: new Buf() };
  for (const d of DOSEMELER) { const y = d.y, k = y === ALT ? 0.3 : 0.42; B.karo.quad([d.x0, y, d.z0], [d.x1, y, d.z0], [d.x1, y, d.z1], [d.x0, y, d.z1], [0, 1, 0], [d.x0 / 2.8, d.z0 / 2.8, d.x1 / 2.8, d.z0 / 2.8, d.x1 / 2.8, d.z1 / 2.8, d.x0 / 2.8, d.z1 / 2.8]); if (y > ALT) { const u = new Buf(); u.box((d.x0 + d.x1) / 2, (d.z0 + d.z1) / 2, y - k, k - 0.004, (d.x1 - d.x0) / 2, (d.z1 - d.z0) / 2, 1, 0, 5, true); B.tavan.p.push(...u.p); B.tavan.n.push(...u.n); B.tavan.u.push(...u.u); } }
  // dış duvarların iç yüzü ve tavan
  face(B.duvar, { o: [0, -16.58], u: [1, 0], n: [0, 1] }, -42, 58, 0, TAVAN, []); face(B.duvar, { o: [0, 16.42], u: [1, 0], n: [0, -1] }, -33.4, 49.6, 0, TAVAN, DELIK, 0.4); face(B.duvar, { o: [57.98, 0], u: [0, 1], n: [-1, 0] }, -16.6, 5, 0, TAVAN, []);
  const [VA, VB] = VEREV, verevX = (z: number) => VA[0] + ((VB[0] - VA[0]) * (z - VA[1])) / (VB[1] - VA[1]) + 0.6; B.tavan.flat([[verevX(-16.6), -16.6], [58, -16.6], [58, 16.4], [verevX(16.4), 16.4]], TAVAN, 5, true); for (let x = -30.6; x < 58; x += 4.25) B.kara.box(x, -0.1, TAVAN - 0.5, 0.5, 0.12, 16.4, 1, 0, 5, true); for (const z of [-11, -4, 2.4, 10.5]) B.siyah.box(12.5, z, TAVAN - 0.72, 0.1, 44.5, 0.05, 1, 0, 5, true);
  const spot = (x: number, y: number, z: number) => { B.siyah.box(x, z, y - 0.24, 0.24, 0.07, 0.07); B.isikli.box(x, z, y - 0.27, 0.03, 0.055, 0.055, 1, 0, 5, true); };
  for (let x = -30; x < 57; x += 3.2) for (const z of [-11, -4, 2.4, 10.5]) if (x < 50 || z > 0) spot(x, TAVAN - 0.72, z); for (let x = -29; x < 57; x += 3.2) for (const z of [-13, -7, 0.8, 3]) if (x < -9 || x > 25 || z > 0) spot(x, UST - 0.42, z); for (const x of [-28, -23.5, -19]) spot(x, UST - 0.42, 12);
  for (const w of DUVARLAR) if (w.k === 'ic' || w.k === 'kara') (w.k === 'ic' ? B.duvar : B.kara).box((w.x0 + w.x1) / 2, (w.z0 + w.z1) / 2, w.y0, w.y1 - w.y0, max(abs(w.x1 - w.x0), w.t) / 2, max(abs(w.z1 - w.z0), w.t) / 2);
  B.kara.box(54, -9.2, UST + 3.6, 0.1, 4, 7.5, 1, 0, 5, true); for (const [x, z, a, c] of [[50.2, -4.2, 0.02, 2.2], [51.4, -3.4, 0.02, 1.6], [53.1, -5, 0.02, 1.5], [54.8, -3.4, 0.02, 1.5], [57.8, -4.2, 0.02, 2.2], [55, -6.75, 2.6, 0.02]]) B.serit.box(x, z, UST, 0.04, a, c);
  for (const b of BLOKLAR) B.kolon.box((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, b.y0, b.y1 - b.y0, (b.x1 - b.x0) / 2, (b.z1 - b.z0) / 2); for (const y of [0, UST]) for (const z of [7.8, 10]) { B.siyah.box(-20.6, z, y, 2.3, 0.03, 0.82); for (const s of [-0.37, 0.37]) B.kup.box(-20.63, z + s, y + 0.02, 2.18, 0.03, 0.36); } for (const [x, z] of KOLON) B.kolon.box(x, z, ALT, TAVAN - ALT, 0.4, 0.4);
  // korkuluk: cam, turuncu tutamak
  for (const [x0, z0, x1, z1, a, b = a] of KORKULUK) { const L = hypot(x1 - x0, z1 - z0), n = max(1, Math.round(L / 1.5)), P = (t: number, h: number): P3 => [x0 + (x1 - x0) * t, a + (b - a) * t + h, z0 + (z1 - z0) * t], N: P3 = [(z1 - z0) / L, 0, -(x1 - x0) / L]; B.cam.quad(P(0, 0.08), P(1, 0.08), P(1, 0.98), P(0, 0.98), N, [0, 0, 1, 0, 1, 1, 0, 1]);
    const e = 0.035, Q = (t: number, h: number, s: number): P3 => { const p = P(t, h); return [p[0] + N[0] * s, p[1], p[2] + N[2] * s]; }; for (const [h0, s0, h1, s1, nn] of [[1.05, -e, 1.05, e, [0, 1, 0]], [0.99, -e, 0.99, e, [0, -1, 0]], [0.99, e, 1.05, e, N], [0.99, -e, 1.05, -e, [-N[0], 0, -N[2]]]] as [number, number, number, number, P3][]) B.tahta.quad(Q(0, h0, s0), Q(1, h0, s0), Q(1, h1, s1), Q(0, h1, s1), nn, [0, 0, 1, 0, 1, 1, 0, 1]);
    for (let i = 0; i <= n; i++) { const p = P(i / n, 0); B.siyah.box(p[0], p[2], p[1], 0.99, 0.018, 0.018); } }
  for (const m of MERDIVEN) { const n = Math.round((m.b - m.a) / 0.178), d = (m.x1 - m.x0) / n; for (let i = 0; i < n; i++) B.karo.box(m.x0 + (i + 0.5) * d, 5.9, m.a + ((m.b - m.a) * (i + 0.5)) / n - 0.16, 0.16, d / 2 + 0.02, 1.27, 1, 0, 2.8, true); for (const z of [4.72, 7.12]) { const P = (t: number, h: number): P3 => [m.x0 + (m.x1 - m.x0) * t, m.a + (m.b - m.a) * t + h, z]; B.siyah.quad(P(0, -0.34), P(1, -0.34), P(1, 0.06), P(0, 0.06), [0, 0, 1], [0, 0, 1, 0, 1, 1, 0, 1]); B.siyah.quad(P(0, -0.34), P(1, -0.34), P(1, 0.06), P(0, 0.06), [0, 0, -1], [0, 0, 1, 0, 1, 1, 0, 1]); } }
  for (const c of CAMYOL) { const y0 = c.y > 1 ? UST : 0; kutu(B.camyol, c, y0 + 0.02, c.y); for (const z of [c.z0, c.z1]) B.siyah.box((c.x0 + c.x1) / 2, z, c.y - 0.05, 0.055, (c.x1 - c.x0) / 2, 0.03); for (const x of [c.x0, c.x1]) B.siyah.box(x, (c.z0 + c.z1) / 2, c.y - 0.05, 0.055, 0.03, (c.z1 - c.z0) / 2); }
  B.manzara.quad([-6, 2.3, -16.5], [33.3, 2.3, -16.5], [33.3, 9, -16.5], [-6, 9, -16.5], [0, 0, 1], [0, 0, 1, 0, 1, 1, 0, 1]);
  kutu(B.kup, MASA_GISE, 0, 1.05); kutu(B.siyah, { x0: MASA_GISE.x0 - 0.05, x1: MASA_GISE.x1 + 0.08, z0: MASA_GISE.z0 - 0.08, z1: MASA_GISE.z1 + 0.08 }, 1.05, 1.1); for (const [x, z] of TURNIKE) { B.kup.box(x, z, 0, 0.98, 0.11, 0.55); B.siyah.box(x + 0.35, z, 0.82, 0.04, 0.26, 0.02); }
  for (const [x, z, y, a, c] of [[-3, 1.9, 0, 0.9, 0.22], [27, 1.9, 0, 0.9, 0.22], [39, -3, 0, 0.9, 0.22], [22, 14.6, ALT, 0.9, 0.22], [33, -3, UST, 0.9, 0.22], [-15, -3, UST, 0.9, 0.22]]) { B.siyah.box(x, z, y + 0.3, 0.12, a, c, 1, 0, 5, true); for (const s of [-0.7, 0.7]) B.siyah.box(x + s * a, z, y, 0.3, 0.04, c * 0.8); }
  B.siyah.box(55, -14.4, UST, 0.9, 1.9, 0.02); B.beyaz.box(MARS.x, MARS.z, ALT, 0.9, 0.55, 0.55); B.beyaz.box(DEMETER[0], DEMETER[1], 0, 0.32, 0.62, 0.62);
  return Object.fromEntries(Object.entries(B).map(([k, b]) => [k, b.geo()])) as Record<keyof typeof B, THREE.BufferGeometry>;
}
/** Eser kaideleri, çerçeveler, ip engeller, bilgi levhaları */
function eserler() {
  const kaide = new Buf(), siyah = new Buf(), et = new Buf(), sut = new Buf(), cakil = new Buf(), panel = (id: string, x: number, y: number, z: number, f = 1) => { const i = ETIKET.findIndex((e) => e[0] === id); if (i < 0) return; siyah.box(x, z, y, 0.86, 0.03, 0.03); const u0 = (i % 2) / 2 + 0.004, u1 = u0 + 0.49, v1 = 1 - (i >> 1) / 8 - 0.004, v0 = v1 - 0.117, a = 0.42, P = (s: number, t: number): P3 => [x + s * a * f, y + 0.86 + t * 0.14, z + (0.09 - t * 0.17) * f]; et.quad(P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), [0, 0.7, 0.6], [u0, v0, u1, v0, u1, v1, u0, v1]); siyah.quad(P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), [0, -0.7, -0.6], [0, 0, 1, 0, 1, 1, 0, 1]); };
  for (const m of ZEMIN) { kutu(kaide, { x0: m.x - m.w / 2 - 0.12, x1: m.x + m.w / 2 + 0.12, z0: m.z - m.d / 2 - 0.12, z1: m.z + m.d / 2 + 0.12 }, m.y, m.y + m.h - 0.012); if (m.r === 'oval') continue; const e = 0.2, X = [m.x - m.w / 2 - e, m.x + m.w / 2 + e], Z = [m.z - m.d / 2 - e, m.z + m.d / 2 + e]; for (const x of X) for (const z of Z) siyah.box(x, z, m.y, 0.5, 0.016, 0.016); for (const z of Z) siyah.box(m.x, z, m.y + 0.47, 0.014, m.w / 2 + e, 0.007); for (const x of X) siyah.box(x, m.z, m.y + 0.47, 0.014, 0.007, m.d / 2 + e); panel(m.r, m.x + min(1.6, m.w * 0.3), m.y, Z[1] + 0.02); }
  for (const p of PANO) { if (p.r === 'apsis' || p.egim) continue; const c = cos(p.ry), s = sin(p.ry); siyah.box(p.x - s * 0.05, p.z - c * 0.05, p.y - p.h / 2 - 0.06, p.h + 0.12, p.w / 2 + 0.06, 0.04, c, -s); }
  panel('dionysos', 47.4, UST, -15.9); panel('europa', 40, UST, -14.6); panel('cingene', 53.4, UST, -14.1); panel('mars', -4, 0, 8.25, -1); panel('metiochos', -11, UST, -15.9); panel('fresk1', 1.4, 0, -11.9);
  { const e = PANO.find((p) => p.r === 'europa')!; for (const s of [-1.6, 1.6]) siyah.box(e.x + s, e.z - 0.2, UST, 3, 0.05, 0.05); siyah.box(e.x, e.z + 0.12, UST, 0.18, e.w / 2 + 0.1, 0.1); }
  for (const s of SUTUN) sutun(sut, s.x, s.z, s.y, s.h, s.r, s.tip, s.h < 3.5); for (const [a, b] of [[6, 9], [12, 15]]) sut.box((a + b) / 2, -14.5, 4.1, 0.45, (b - a) / 2 + 0.4, 0.34, 1, 0, 5, true);
  sut.box(MARS.x, MARS.z, ALT + 0.9, 0.2, 0.4, 0.4); yivli(sut, MARS.x, MARS.z, ALT + 1.1, MARS.ust - ALT - 1.6, 0.27, 16, 3.4); sut.lathe(MARS.x, MARS.z, [[0.24, MARS.ust - 0.5], [0.36, MARS.ust - 0.2]], 16); sut.box(MARS.x, MARS.z, MARS.ust - 0.2, 0.16, 0.38, 0.38, 1, 0, 5, true);
  kutu(kaide, TEPSI, UST, UST + TEPSI.h); kutu(cakil, { x0: TEPSI.x0 + 0.12, x1: TEPSI.x1 - 0.12, z0: TEPSI.z0 + 0.12, z1: TEPSI.z1 - 0.12 }, UST + 0.1, UST + TEPSI.h + 0.02); kutu(cakil, { x0: 1.4, x1: 7.4, z0: 8.4, z1: 14.4 }, ALT, ALT + 0.14);
  siyah.box((PANO_MASA.x0 + PANO_MASA.x1) / 2, (PANO_MASA.z0 + PANO_MASA.z1) / 2, 0.78, 0.07, 1.1, 1.1, 1, 0, 5, true); for (const x of [PANO_MASA.x0 + 0.1, PANO_MASA.x1 - 0.1]) for (const z of [PANO_MASA.z0 + 0.1, PANO_MASA.z1 - 0.1]) siyah.box(x, z, 0, 0.78, 0.05, 0.05);
  return { kaide: kaide.geo(), siyah: siyah.geo(), et: et.geo(), sut: sut.geo(), cakil: cakil.geo() };
}
/** Antik duvarlar: kenarları kırık bloklar, düzensiz üst sıra; arka duvarın taş kuşağı */
function bloklar() { const r = rng(91), out: { p: P3; s: P3; r: P3 }[][] = [[], [], []];
  const dizi = (x0: number, z0: number, x1: number, z1: number, y0: number, h: number, t: number, duz = false) => { const L = hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, k = 0.42, n = max(1, Math.round(h / k)); for (let j = 0; j < n; j++) { let s = -r() * 0.4; while (s < L) { const w = 0.55 + r() * 0.5, a = max(0, s), b = min(L, s + w); s += w; if (b - a < 0.16) continue; if (!duz && j >= n - 2 && j > 0 && r() < (j === n - 1 ? 0.55 : 0.2)) continue; const m = (a + b) / 2; out[(r() * 3) | 0].push({ p: [x0 + ux * m, y0 + (j + 0.5) * (h / n), z0 + uz * m], s: [(b - a) * 1.03, (h / n) * 1.04, t * (0.92 + r() * 0.12)], r: [0, -Math.atan2(uz, ux) + (r() - 0.5) * 0.03, 0] }); } } };
  for (const w of DUVARLAR) if (w.k === 'antik') dizi(w.x0, w.z0, w.x1, w.z1, w.y0, w.y1 - w.y0, w.t, w.y1 > 2.5); dizi(4.4, -16.4, 33.2, -16.4, 0, 3.2, 0.34); return out; }

export function Ic({ m, low }: { m: Mats; low: boolean }) {
  const K = useMemo(kabuk, []), E = useMemo(eserler, []), blok = useMemo(bloklar, []), tasG = useMemo(() => [1, 2, 3].map((s) => chipped(s, 0.07)), []), H = useMemo(() => ({ mars: marsGeo(), otur: oturanGeo(), cakil: pebble(4) }), []);
  const cakil = useMemo(() => { const r = rng(17); return Array.from({ length: low ? 260 : 700 }, (_, i) => { const a = i % 2, x = a ? TEPSI.x0 + 0.2 + r() * (TEPSI.x1 - TEPSI.x0 - 0.4) : 1.5 + r() * 5.8, z = a ? TEPSI.z0 + 0.2 + r() * (TEPSI.z1 - TEPSI.z0 - 0.4) : 8.5 + r() * 5.8, s = 0.06 + r() * 0.09; return { p: [x, (a ? UST + TEPSI.h : ALT + 0.12) + 0.03, z] as P3, s: [s, s * 0.7, s] as P3, r: [r() * 3, r() * 3, 0] as P3 }; }); }, [low]);
  return <group userData={{ noCast: true }}>
    {(Object.keys(K) as (keyof typeof K)[]).map((k) => <G key={k} g={K[k]} m={m[k]} />)}
    <G g={E.kaide} m={m.kaide} /><G g={E.siyah} m={m.siyah} /><G g={E.et} m={m.etiket} /><G g={E.sut} m={m.sutun} /><G g={E.cakil} m={m.cakil} />
    {tasG.map((g, i) => <Inst key={i} geo={g} mat={m.antik} list={blok[i]} />)}<Inst geo={H.cakil} mat={m.cakil} list={cakil} />
    {ZEMIN.map((z) => <Yatik key={z.r} m={m.res[z.r]} w={z.w} d={z.d} p={[z.x, z.y + z.h, z.z]} />)}
    {([['parca', 29, -10.8, 1.7, 1.5], ['yildiz', 31.6, -10.6, 1.6, 1.6], ['aedikula', 29.2, -8.6, 1.3, 1.6], ['theonoe', 31.6, -8.5, 2, 1.5]] as [Resim, number, number, number, number][]).map(([r, x, z, w, d]) => <Yatik key={r} m={m.res[r]} w={w} d={d} p={[x, UST + TEPSI.h + 0.1, z]} />)}
    {PANO.map((p, i) => <mesh key={i} position={[p.x, p.y, p.z]} rotation={[-(p.egim ?? 0), p.ry, 0, 'YXZ']} material={m.res[p.r]}><planeGeometry args={[p.w, p.h]} /></mesh>)}
    <mesh geometry={H.mars} material={m.tunc} position={[MARS.x, MARS.ust, MARS.z]} rotation={[0, PI, 0]} />
    <mesh geometry={H.otur} material={m.mermer} position={[DEMETER[0], 0.42, DEMETER[1]]} rotation={[0, 0.5, 0]} />
  </group>;
}
function Yatik({ m, w, d, p }: { m: THREE.Material; w: number; d: number; p: P3 }) { const g = useMemo(() => yatay(w, d), [w, d]); return <mesh geometry={g} material={m} position={p} />; }
/** Onarım masasındaki dokuz parça */
export function MasaPano({ m, rot }: { m: Mats; rot: number[] }) {
  const g = useMemo(() => rot.map((_, i) => { const q = yatay(0.6, 0.6), u = q.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, ((i % 3) + u.getX(k)) / 3, (2 - Math.floor(i / 3) + u.getY(k)) / 3); return q; }), [rot.length]);   // eslint-disable-line
  const bitti = rot.every((r) => r === 0), a = bitti ? 0.6 : 0.66; return <group position={[(PANO_MASA.x0 + PANO_MASA.x1) / 2, 0.862, (PANO_MASA.z0 + PANO_MASA.z1) / 2]} userData={{ noCast: true }}>{rot.map((r, i) => <mesh key={i} geometry={g[i]} material={m.res.eros} position={[((i % 3) - 1) * a, 0, (Math.floor(i / 3) - 1) * a]} rotation={[0, (-r * PI) / 2, 0]} />)}</group>;
}

/* ---------- dış ---------- */
const TOP: TreeSpec = { h: 1.5, r: 0.07, card: 0.42, bark: '#7d6a50', cols: ['#4f7338', '#5c8040', '#466a34'], blobs: [[0, 2.15, 0, 0.72, 0.66]] };
/** Avlu saçağının kesiti (z → y): bina üstünden avluya kıvrılan geniş örtü */
const sacakY = (z: number) => { const t = (z - 16) / 27; return 11.6 + 1.5 * sin(t * PI * 0.8) - 4.6 * t * t; };
function dis() {
  const p = new Buf(), cati = new Buf(), koyu = new Buf(), cam = new Buf(), sac = new Buf(), cel = new Buf(), av = new Buf(), dc = new Buf(), sak = new Buf(), tas = new Buf(), top = new Buf(), [A, B] = VEREV, L = hypot(B[0] - A[0], B[1] - A[1]), u: [number, number] = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], F = (o: [number, number], uu: [number, number], n: [number, number]): Frame => ({ o, u: uu, n });
  face(p, F([0, 16.82], [1, 0], [0, 1]), B[0], 58.2, 0, CATI, DELIK, 0.3, undefined, 4); face(p, F([0, -16.8], [1, 0], [0, -1]), A[0], 58.2, 0, CATI, [], 0, undefined, 4); face(p, F([58.2, 0], [0, 1], [1, 0]), -16.8, 16.82, 0, CATI, [], 0, undefined, 4); face(p, F(A, u, [-u[1], u[0]]), 0, L, 0, CATI, [], 0, undefined, 4);
  cati.flat([A, [58.2, -16.8], [58.2, 16.82], B], CATI); cati.flat([A, [58.2, -16.8], [58.2, 16.82], B], TAVAN + 0.2, 5, true); koyu.box(12, 16.9, CATI - 0.3, 0.35, 46.4, 0.1); koyu.box(12, 16.88, 0, 0.35, 46, 0.06);
  for (const h of DELIK) { if (h.c === KAPI.c) continue; cam.quad([h.c - h.w / 2, h.y0!, 16.6], [h.c + h.w / 2, h.y0!, 16.6], [h.c + h.w / 2, h.y0! + h.h, 16.6], [h.c - h.w / 2, h.y0! + h.h, 16.6], [0, 0, 1], [0, 0, 1, 0, 1, 1, 0, 1]); for (let i = 0; i <= 3; i++) koyu.box(h.c - h.w / 2 + (i * h.w) / 3, 16.6, h.y0!, h.h, 0.035, 0.05); for (const y of [0.33, 0.66]) koyu.box(h.c, 16.6, h.y0! + h.h * y, 0.06, h.w / 2, 0.05); }
  for (const s of [-1, 1]) koyu.box(KAPI.c + (s * KAPI.w) / 2, 16.75, 0, KAPI.h, 0.07, 0.2); koyu.box(KAPI.c, 16.75, KAPI.h - 0.1, 0.14, KAPI.w / 2, 0.2, 1, 0, 5, true); p.box(KAPI.c, 18, KAPI.h + 0.1, 0.35, KAPI.w / 2 + 0.8, 1.3, 1, 0, 4, true);
  const N = 14, z0 = 16.4, z1 = 43; for (let i = 0; i < N; i++) { const a = z0 + ((z1 - z0) * i) / N, b = z0 + ((z1 - z0) * (i + 1)) / N, ya = sacakY(a), yb = sacakY(b), n: P3 = [0, b - a, ya - yb]; for (const [d, s] of [[0.22, 1], [0, -1]]) sac.quad([-48, ya + d, a], [48, ya + d, a], [48, yb + d, b], [-48, yb + d, b], [0, n[1] * s, n[2] * s], [0, 0, 1, 0, 1, 1, 0, 1]); for (const x of [-48, 48]) sac.quad([x, ya, a], [x, yb, b], [x, yb + 0.22, b], [x, ya + 0.22, a], [x, 0, 0], [0, 0, 1, 0, 1, 1, 0, 1]); for (const [x] of DIREK) cel.quad([x, ya - 0.35, a], [x, yb - 0.35, b], [x, yb, b], [x, ya, a], [1, 0, 0], [0, 0, 1, 0, 1, 1, 0, 1]), cel.quad([x - 0.1, ya - 0.35, a], [x - 0.1, yb - 0.35, b], [x - 0.1, yb, b], [x - 0.1, ya, a], [-1, 0, 0], [0, 0, 1, 0, 1, 1, 0, 1]), cel.quad([x - 0.1, ya - 0.35, a], [x, ya - 0.35, a], [x, yb - 0.35, b], [x - 0.1, yb - 0.35, b], [0, -1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); }
  for (const [x, z] of DIREK) cel.lathe(x, z, [[0.2, 0], [0.2, sacakY(z) - 0.2]], 14);
  av.quad([AVLU.x0 - 8, 0, 16.8], [AVLU.x1 + 12, 0, 16.8], [AVLU.x1 + 12, 0, 45], [AVLU.x0 - 8, 0, 45], [0, 1, 0], [-10.5, 3, 11.3, 3, 11.3, 8, -10.5, 8]);
  // çevre zemini: binanın altı açık kalır, yoksa alt katın üstünü örter
  const U = 1600, zem = new Buf(); zem.flat([[-U, -U], [U, -U], [U, -16.7], [-U, -16.7]], -0.06); zem.flat([[-U, 16.7], [U, 16.7], [U, U], [-U, U]], -0.06); zem.flat([[58.1, -16.7], [U, -16.7], [U, 16.7], [58.1, 16.7]], -0.06); zem.flat([[-U, -16.7], [A[0], -16.7], [B[0], 16.7], [-U, 16.7]], -0.06);
  // karşı bina (gezilmez)
  face(p, F([0, 45], [1, 0], [0, -1]), -46, 46, 0, 9.5, Array.from({ length: 9 }, (_, i) => ({ c: -40 + i * 10, w: 7, y0: 0.8, h: 5.6, kind: 'düz' as const })), 0.35, dc, 4); for (const s of [-1, 1]) face(p, F([46 * s, 45], [0, 1], [s, 0]), 0, 22, 0, 9.5, [], 0, undefined, 4); cati.box(0, 56, 9.5, 0.4, 46.3, 11.3);
  for (const [x, z] of SAKSI) { sak.lathe(x, z, [[0.62, 0], [0.92, 0.75], [1, 0.8], [1, 0.92], [0.86, 0.92]], 20); top.lathe(x, z, [[0.88, 0.84], [0, 0.88]], 16); }
  for (const [x, z] of AVLU_SUTUN) { tas.box(x, z, 0, 0.35, 0.5, 0.5); sutun(tas, x, z, 0.35, 3.6, 0.27, 'burgu'); }
  { const [x, z] = TOGA, P = (s: number, t: number, y: number, r: number): P3 => [x + s * r, y, z + t * r]; for (const [s, t, a, b] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) sac.quad(P(s, t, 0, 0.8), P(a, b, 0, 0.8), P(a, b, 2, 0.52), P(s, t, 2, 0.52), [(s + a) / 2, 0.15, (t + b) / 2], [0, 0, 1, 0, 1, 1, 0, 1]); sac.box(x, z, 1.98, 0.03, 0.52, 0.52); }
  return { panel: p.geo(), cati: cati.geo(), koyu: koyu.geo(), pencere: cam.geo(), sacak: sac.geo(), celik: cel.geo(), avlu: av.geo(), disCam: dc.geo(), saksi: sak.geo(), dTas: tas.geo(), toprak: top.geo(), zemin: zem.geo() };
}
export function Dis({ m, low }: { m: Mats; low: boolean }) {
  const D = useMemo(dis, []), toga = useMemo(togaGeo, []), agac = useMemo(() => makeTree(TOP, low ? 60 : 150, 5), [low]);
  const kent = useMemo(() => { const r = rng(33); return Array.from({ length: 150 }, () => { const a = r() * 2 * PI, d = 120 + r() * 420, h = 9 + r() * 22; return { p: [cos(a) * d, h / 2 - 0.2, sin(a) * d] as P3, s: [12 + r() * 14, h, 12 + r() * 12] as P3, r: [0, r() * 0.6, 0] as P3 }; }); }, []), kutuG = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  return <group>
    {(['panel', 'cati', 'koyu', 'sacak', 'celik', 'avlu', 'disCam', 'saksi', 'dTas'] as const).map((k) => <G key={k} g={D[k]} m={m[k]} noCast={k === 'avlu'} />)}<G g={D.toprak} m={m.koyu} noCast /><G g={D.pencere} m={m.pencere} noCast />
    <G g={D.zemin} m={m.asfalt} noCast />
    <Inst geo={kutuG} mat={m.kent} list={kent} noCast />
    <mesh position={[KAPI.c + 1, 6.3, 16.9]} material={m.yazi} userData={{ noCast: true }}><planeGeometry args={[16, 1]} /></mesh>
    <mesh geometry={toga} material={m.dMermer} position={[TOGA[0], 2.1, TOGA[1]]} />
    {SAKSI.map(([x, z], i) => <mesh key={i} geometry={agac} material={m.yaprak} position={[x, 0.8, z]} rotation={[0, i * 1.7, 0]} />)}
  </group>;
}
