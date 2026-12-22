/**
 * Galata Kulesi — teras (8. kattan çıkılır; kule modelinin balkonu). 360° İstanbul.
 *
 * Tırmanışın ödülü manzaradır. Oyuncu balkonda kulenin çevresinde birinci şahıs yürür, serbestçe bakar ve
 * dört tarihi noktayı kendisi bulur; dürbünle (yakınlaştırma) bakıp tanır. Yönler gerçek koordinatlardan hesaplanır.
 * Yakın çevre oyunun başladığı meydan sahnesinin aynısıdır (aynı gündüz ışığı ve gökyüzü); ötesi uzak şehir katmanlarıdır.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { isWater, toLocal } from './panorama';
import { cityMapTexture } from './cityMap';
import { Skyline, Terrain, landHeight } from './Skyline';
import SquareScene from './SquareScene';
import OsmCity, { OSM_R, OsmTrees, cityCount, cityRadius } from './OsmCity';
import Roads from './Roads';

const SUN_BEARING = 250, SUN_ELEV = 4;   // ekim–kasım gün batımına yakın (yaklaşık)
const deg = Math.PI / 180;
export const SUN_DIR = new THREE.Vector3(Math.sin(SUN_BEARING * deg) * Math.cos(SUN_ELEV * deg), Math.sin(SUN_ELEV * deg), -Math.cos(SUN_BEARING * deg) * Math.cos(SUN_ELEV * deg));
const EXTENT = 9000;
const GROUND_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-zemin.jpg`;   // EXTENT m'lik kare, üst kenar kuzey
const NEAR_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-zemin-yakin.jpg`, NEAR_EXTENT = 4800;   // ≈1,2 m/px; sokaklar, ağaçlar
/** Gerçek binaların bittiği yerden (cihaza göre 2,3–4,3 km) sonrasını silüet halkaları doldurur */
const BAND_R1 = 4300, BAND_STEP = 120, BAND_H = 34;

/**
 * Silüet dokusu: bitişik nizam cepheler (krem/bej tonlar, pencere sıraları), kiremit çatı ve yer yer servi/ağaç; üstü saydam.
 * 1024 px = 360 m. Uzakta tek tek bina çizmek yerine bu şerit halkalar üst üste görünerek dolu bir şehir kütlesi verir.
 */
function bandTexture() {
  const W = 1024, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const tones = ['#efe6d6', '#e6d5bb', '#dcc6a6', '#f3ede2', '#d3c8b9', '#e9cfb6', '#cbbfae', '#e2d8c8'], tiles = ['#a8604a', '#b5714f', '#9a5a46', '#8f8a84'];
  const px = W / 360, pv = H / BAND_H;   // m → px (yatay, dikey)
  let x = 0;
  while (x < W) {
    const w = (8 + r() * 14) * px, h = (14 + r() * 12) * pv, top = H - h;   // 4 m'si gömülü → yerden 10–22 m
    if (r() < 0.07) { g.fillStyle = r() < 0.5 ? '#4f6340' : '#5d6e48'; g.beginPath(); g.ellipse(x + w / 2, H - 12 * pv, w / 2, 8 * pv, 0, 0, Math.PI * 2); g.fill(); g.fillRect(x, H - 12 * pv, w, 12 * pv); x += w; continue; }
    g.fillStyle = tones[Math.floor(r() * tones.length)]; g.fillRect(x, top, w + 1, h);
    g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(x, top, Math.max(1, px * 0.6), h);                 // komşu duvarla ek yeri
    g.fillStyle = 'rgba(55,62,72,.75)';
    for (let yy = top + 1.4 * pv; yy < H - 5 * pv; yy += 3.2 * pv) for (let xx = x + 1.2 * px; xx < x + w - 1.6 * px; xx += 3.4 * px) g.fillRect(xx, yy, 1.4 * px, 1.6 * pv);
    if (r() < 0.8) { g.fillStyle = tiles[Math.floor(r() * tiles.length)]; g.beginPath(); g.moveTo(x - 0.5 * px, top); g.lineTo(x + w * 0.25, top - 2.6 * pv); g.lineTo(x + w * 0.75, top - 2.6 * pv); g.lineTo(x + w + 0.5 * px, top); g.fill(); }
    if (r() < 0.04) { g.fillStyle = '#2f3b2c'; g.fillRect(x + w + 1 * px, H - 26 * pv, 2.2 * px, 26 * pv); g.beginPath(); g.ellipse(x + w + 2.1 * px, H - 26 * pv, 1.6 * px, 5 * pv, 0, 0, Math.PI * 2); g.fill(); }   // servi
    x += w;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
/** Uzak şehir: kuleyi çevreleyen iç içe silüet şeritleri (her 120 m'de bir); tepeleri izler, su ve anıt çevrelerinde boşluk bırakır */
function CityBands({ from }: { from: number }) {
  const { geo, mat } = useMemo(() => {
    const pos: number[] = [], uv: number[] = [], nrm: number[] = [];
    const tex = bandTexture();
    let ring = 0;
    const BAND_R0 = from + 60;
    for (let R = BAND_R0; R <= BAND_R1; R += BAND_STEP, ring++) {
      const seg = Math.ceil((2 * Math.PI * R) / 40), da = (2 * Math.PI) / seg, uOff = ring * 0.37;
      for (let i = 0; i < seg; i++) {
        const a0 = i * da + ring * 0.11, a1 = a0 + da, am = (a0 + a1) / 2;
        const p0 = [Math.cos(a0) * R, Math.sin(a0) * R], p1 = [Math.cos(a1) * R, Math.sin(a1) * R], pm = [Math.cos(am) * R, Math.sin(am) * R];
        if (isWater(p0[0], p0[1]) || isWater(p1[0], p1[1]) || isWater(pm[0], pm[1])) continue;
        if (KEEP_CLEAR.some(([cx, cz, rr]) => Math.hypot(pm[0] - cx, pm[1] - cz) < rr * 0.5)) continue;   // anıtın dibi açık, çevresi dolu
        const y0 = landHeight(p0[0], p0[1]) - 4, y1 = landHeight(p1[0], p1[1]) - 4, sc = 1 + (R - BAND_R0) / 6000;   // uzakta biraz yüksek (sis yutar)
        const u0 = (a0 * R) / 360 + uOff, u1 = (a1 * R) / 360 + uOff;
        // dik yamaçta bir sonraki halkaya kadar yükselen zemin görünmesin: şerit yokuş kadar uzar
        const rise = (a: number, y: number) => Math.max(0, landHeight(Math.cos(a) * (R + BAND_STEP), Math.sin(a) * (R + BAND_STEP)) - 4 - y);
        const h0 = BAND_H * sc + rise(a0, y0), h1 = BAND_H * sc + rise(a1, y1);
        // iki üçgen; yüz kuleye bakar (normal biraz yukarı: güneşe ters yönde de kararmasın)
        const v = [[p0[0], y0, p0[1], u0, 0], [p1[0], y1, p1[1], u1, 0], [p1[0], y1 + h1, p1[1], u1, 1], [p0[0], y0, p0[1], u0, 0], [p1[0], y1 + h1, p1[1], u1, 1], [p0[0], y0 + h0, p0[1], u0, 1]];
        for (const [x, y, z, u, w] of v) { pos.push(x, y, z); uv.push(u, w); nrm.push(-Math.cos(am) * 0.6, 0.8, -Math.sin(am) * 0.6); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    geo.computeBoundingSphere();
    return { geo, mat: new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide }) };
  }, [from]);
  useEffect(() => () => { geo.dispose(); mat.map?.dispose(); mat.dispose(); }, [geo, mat]);
  return <mesh geometry={geo} material={mat} />;
}

/** Şehir blokları anıtların çevresine konmaz (yerel m: x, z, yarıçap) */
const KEEP_CLEAR: [number, number, number][] = [
  [...toLocal([28.96403, 41.01611]), 120], [...toLocal([28.98008, 41.00854]), 90], [...toLocal([28.97684, 41.00539]), 120],
  [...toLocal([28.97197, 41.01702]), 80], [...toLocal([28.98339, 41.01153]), 160],
] as [number, number, number][];

const nearMonument = (x: number, z: number) => KEEP_CLEAR.some(([cx, cz, rr]) => Math.hypot(x - cx, z - cz) < rr * 0.8);

/** Su: kayan dalga normal haritası + gökyüzü yansıması (gökyüzü renklerinden küçük bir eşdikdörtgen doku); güneş parıltısı ışıktan gelir */
function waterTextures() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, img = g.createImageData(N, N);
  // dalga yüksekliği: döşenebilir sinüs toplamı → normal
  const H = (x: number, y: number) => { const u = (x / N) * Math.PI * 2, v = (y / N) * Math.PI * 2; return Math.sin(u * 3 + v * 2) * 0.5 + Math.sin(u * 7 - v * 5 + 1.3) * 0.25 + Math.sin(-u * 11 + v * 13 + 0.4) * 0.12 + Math.sin(u * 19 + v * 17 + 2.1) * 0.06; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = H(x + 1, y) - H(x - 1, y), dy = H(x, y + 1) - H(x, y - 1), l = Math.hypot(dx, dy, 0.35), i = (y * N + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (-dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (0.35 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const normal = new THREE.CanvasTexture(c); normal.wrapS = normal.wrapT = THREE.RepeatWrapping; normal.repeat.set(900, 900);
  const e = document.createElement('canvas'); e.width = 64; e.height = 32; const eg = e.getContext('2d')!, gr = eg.createLinearGradient(0, 0, 0, 32);
  gr.addColorStop(0, '#7fa9d2'); gr.addColorStop(0.47, '#dfe7ef'); gr.addColorStop(0.5, '#cfd8e0'); gr.addColorStop(1, '#55707f');
  eg.fillStyle = gr; eg.fillRect(0, 0, 64, 32);
  const env = new THREE.CanvasTexture(e); env.mapping = THREE.EquirectangularReflectionMapping; env.colorSpace = THREE.SRGBColorSpace;
  return { normal, env };
}
function Water() {
  const mat = useMemo(() => { const { normal, env } = waterTextures(); return new THREE.MeshStandardMaterial({ color: '#2c5d78', roughness: 0.2, metalness: 0.05, normalMap: normal, normalScale: new THREE.Vector2(0.3, 0.3), envMap: env, envMapIntensity: 0.45 }); }, []);
  useEffect(() => () => { mat.normalMap?.dispose(); mat.envMap?.dispose(); mat.dispose(); }, [mat]);
  useFrame((_, dt) => { const o = mat.normalMap!.offset; o.x = (o.x + dt * 0.004) % 1; o.y = (o.y + dt * 0.0025) % 1; });
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} material={mat}><planeGeometry args={[60000, 60000]} /></mesh>;
}

function Ships() {
  const ref = useRef<THREE.Group>(null!);
  const ships = useMemo(() => [[2000, -700, 0.3], [2100, -300, 1.4], [1300, 200, 2.6], [2400, 900, 0.9], [-300, 520, 1.6]] as const, []);
  useFrame(({ clock }) => ref.current.children.forEach((c, i) => { c.position.x = ships[i][0] + Math.sin(clock.elapsedTime * 0.02 + i) * 60; }));
  return (
    <group ref={ref}>
      {ships.map(([x, z, r], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}>
          <mesh position={[0, 3, 0]}><boxGeometry args={[46, 6, 11]} /><meshStandardMaterial color={i % 2 ? '#f2efe8' : '#3d4a56'} roughness={0.6} /></mesh>
          <mesh position={[-6, 8, 0]}><boxGeometry args={[16, 5, 9]} /><meshStandardMaterial color="#f5f3ee" roughness={0.6} /></mesh>
        </group>
      ))}
    </group>
  );
}

/** `eye`: kameranın kuleden en çok uzaklığı (giriş ekranında uzaktan dönülür); şehrin görünmeyen yüzleri buna göre atılır */
export default function TerracePanorama({ shadows, blocks, eye }: { shadows: boolean; blocks: number; eye?: number }) {
  const fallback = useMemo(() => cityMapTexture(EXTENT, blocks >= 1100 ? 2048 : 1024, OSM_R), [blocks]);
  // gerçek kuşbakışı zemin (binalar, parklar, sokaklar; scripts/galata_zemin.py); yüklenene kadar prosedürel doku
  const [real, setReal] = useState<THREE.Texture | null>(null), [near, setNear] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let dead = false; const made: THREE.Texture[] = [];
    const load = (url: string, set: (t: THREE.Texture) => void) => new THREE.TextureLoader().load(url, (t) => {
      made.push(t); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; if (!dead) set(t);
    });
    load(GROUND_URL, setReal); load(NEAR_URL, setNear);
    return () => { dead = true; made.forEach((t) => t.dispose()); };
  }, []);
  const ground = real ?? fallback;
  return (
    <group>
      {/* Yakın çevre: oyunun başladığı meydan sahnesinin aynısı (gökyüzü, güneş, sokaklar, dükkânlar, kalabalık, kule modeli).
          Sis terastan uzağı görecek kadar açılır. */}
      <SquareScene shadows={shadows} fog={[350, 4300]} />
      {/* Meydanın ötesi: kıyıya göre şehir dokusu, binalar, tarihi yapılar, deniz, gemiler */}
      <Terrain texture={ground} extent={EXTENT} near={near} nearExtent={NEAR_EXTENT} />
      <Water />
      <OsmCity max={cityCount(blocks)} skip={nearMonument} eye={eye} />
      <Roads blocks={blocks} />
      <OsmTrees max={blocks * 36} />
      {cityRadius(blocks) < BAND_R1 - 100 && <CityBands from={cityRadius(blocks)} />}
      <Skyline />
      <Ships />
    </group>
  );
}
