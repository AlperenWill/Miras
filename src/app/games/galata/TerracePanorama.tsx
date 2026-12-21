/**
 * Galata Kulesi — teras (8. kattan çıkılır; kule modelinin balkonu). 360° İstanbul.
 *
 * Tırmanışın ödülü manzaradır. Oyuncu balkonda kulenin çevresinde birinci şahıs yürür, serbestçe bakar ve
 * dört tarihi noktayı kendisi bulur; dürbünle (yakınlaştırma) bakıp tanır. Yönler gerçek koordinatlardan hesaplanır.
 * Yakın çevre oyunun başladığı meydan sahnesinin aynısıdır (aynı gündüz ışığı ve gökyüzü); ötesi uzak şehir katmanlarıdır.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { isWater, toLocal } from './panorama';
import { cityMapTexture } from './cityMap';
import { Skyline, Terrain, landHeight } from './Skyline';
import SquareScene, { MEYDAN_CITY_R } from './SquareScene';

const SUN_BEARING = 250, SUN_ELEV = 4;   // ekim–kasım gün batımına yakın (yaklaşık)
const deg = Math.PI / 180;
export const SUN_DIR = new THREE.Vector3(Math.sin(SUN_BEARING * deg) * Math.cos(SUN_ELEV * deg), Math.sin(SUN_ELEV * deg), -Math.cos(SUN_BEARING * deg) * Math.cos(SUN_ELEV * deg));
const EXTENT = 9000;
/** Tek tek bina (kutu) çizilen en uzak mesafe; ötesini silüet halkaları (CityBands) doldurur */
const CITY_FAR = 1500, BAND_R0 = 700, BAND_R1 = 4300, BAND_STEP = 120, BAND_H = 34;

/** Cephe dokusu: 4 sütun × 5 kat pencere (beyaz; örnek rengiyle çarpılır). Tekrarlanır: binanın boyuna göre kat/pencere sayısı artar. */
function facadeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  for (let f = 0; f < 5; f++) {
    g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, f * 25.6 + 23, 128, 2);   // kat silmesi
    for (let k = 0; k < 4; k++) { const x = 8 + k * 32, y = 5 + f * 25.6; g.fillStyle = '#4c5560'; g.fillRect(x, y, 16, 14); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 1, y + 14, 18, 2); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
/** Cephe UV'si dünya ölçüsünde: örnek ölçeğinden pencere sütunu (~3,5 m) ve kat (~3,2 m) sayısı → pencereler büyük binada büyümez */
function worldFacade(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
#if defined(USE_INSTANCING) && defined(USE_MAP)
      vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      float wd = abs(normal.x) > 0.5 ? sc.z : sc.x;
      vMapUv = vec2(uv.x * max(1.0, floor(wd / 3.5 + 0.5)) / 4.0, uv.y * max(1.0, floor(sc.y / 3.2 + 0.5)) / 5.0);
#endif`);
  };
  return m;
}
/**
 * Şehir dokusu: 3–6 katlı binalar (pencereli cephe, çoğunda kiremit kırma çatı). Gövde ve çatı ayrı InstancedMesh; tepeleri izler.
 * Cephe dokusu yan yüzlerde, düz damlarda dokusuz gri: yukarıdan bakınca damda pencere görünmez.
 */
export function City({ count, clearR = 0 }: { count: number; clearR?: number }) {
  const { body, roof } = useMemo(() => {
    const tex = facadeTexture(), side = worldFacade(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })), top = new THREE.MeshStandardMaterial({ color: '#b8ada0', roughness: 0.95 });
    const body = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), [side, side, top, top, side, side], count);
    const roof = new THREE.InstancedMesh(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.8 }), count);
    let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const tones = ['#f1e7d6', '#e9d6b8', '#e3c7a1', '#d9b28e', '#efe3cf', '#cfc3b3', '#e8c9b0'].map((c) => new THREE.Color(c));
    const tiles = ['#b06a50', '#bd7757', '#a65f48', '#c4866a', '#9c6a58'].map((c) => new THREE.Color(c));
    const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); let k = 0, rk = 0, guard = 0;
    const pos = new THREE.Vector3(), scl = new THREE.Vector3();
    const place = (x: number, z: number, w: number, dd: number, h: number, roofP: number) => {
      if (k >= count || isWater(x, z)) return;
      const y = landHeight(x, z) - 1;
      body.setMatrixAt(k, mat.compose(pos.set(x, y, z), q, scl.set(w, h, dd))); body.setColorAt(k, tones[Math.floor(r() * tones.length)]); k++;
      if (r() < roofP) { roof.setMatrixAt(rk, mat.compose(pos.set(x, y + h, z), q, scl.set(w * 1.06, 2.2 + r() * 1.6, dd * 1.06))); roof.setColorAt(rk, tiles[Math.floor(r() * tiles.length)]); rk++; }
    };
    while (k < count && guard++ < count * 25) {
      const d = 70 + Math.pow(r(), 0.75) * (CITY_FAR - 70), a = r() * Math.PI * 2, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (isWater(x, z)) continue;
      if (KEEP_CLEAR.some(([cx, cz, rr]) => Math.hypot(x - cx, z - cz) < rr)) continue;   // anıt yapıların çevresi açık
      if (d < clearR) continue;                                                           // kule çevresini meydan sahnesi (SquareScene) doldurur
      const yaw = Math.round(r() * 4) * (Math.PI / 2) + (r() - 0.5) * 0.4;
      q.setFromAxisAngle(up, yaw);
      if (d < 600) { place(x, z, 9 + r() * 10, 8 + r() * 8, 9 + r() * 10 + (d < 500 ? 4 : 0), 0.55); continue; }
      // uzakta yapı adası: 2–3 sütun × 2 sıra bitişik bina, ortak yön; binalar biraz büyür (en çok ×1,8) ama pencereler aynı boyda kalır
      const sz = Math.min(1.8, 1 + (d - 600) / 2000), cols = 2 + (r() * 2 | 0), cx = Math.cos(yaw), cz = -Math.sin(yaw);
      let off = 0;
      const ws = Array.from({ length: cols }, () => (9 + r() * 8) * sz), total = ws.reduce((p, v) => p + v, 0);
      for (let i = 0; i < cols; i++) {
        const u = off + ws[i] / 2 - total / 2; off += ws[i];
        for (const row of [-1, 1]) {
          const dd = (8 + r() * 5) * sz, v = row * dd * 0.5, h = (10 + r() * 11) * Math.sqrt(sz);
          place(x + cx * u - cz * v, z + cz * u + cx * v, ws[i], dd, h, 0.8);
        }
      }
    }
    for (const [m, n] of [[body, k], [roof, rk]] as const) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); }
    return { body, roof };
  }, [count, clearR]);
  useEffect(() => () => { for (const m of [body, roof]) { m.geometry.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose()); } }, [body, roof]);
  return <><primitive object={body} /><primitive object={roof} /></>;
}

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
function CityBands() {
  const { geo, mat } = useMemo(() => {
    const pos: number[] = [], uv: number[] = [], nrm: number[] = [];
    const tex = bandTexture();
    let ring = 0;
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
  }, []);
  useEffect(() => () => { geo.dispose(); mat.map?.dispose(); mat.dispose(); }, [geo, mat]);
  return <mesh geometry={geo} material={mat} />;
}

/** Şehir blokları anıtların çevresine konmaz (yerel m: x, z, yarıçap) */
const KEEP_CLEAR: [number, number, number][] = [
  [...toLocal([28.96403, 41.01611]), 120], [...toLocal([28.98008, 41.00854]), 90], [...toLocal([28.97684, 41.00539]), 120],
  [...toLocal([28.97197, 41.01702]), 80], [...toLocal([28.98339, 41.01153]), 160],
] as [number, number, number][];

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
  const ships = useMemo(() => [[1500, -900, 0.3], [2100, -300, 1.4], [1300, 200, 2.6], [2400, 900, 0.9], [-300, 520, 1.6]] as const, []);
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

export default function TerracePanorama({ shadows, blocks }: { shadows: boolean; blocks: number }) {
  const ground = useMemo(() => cityMapTexture(EXTENT, blocks >= 1100 ? 2048 : 1024), [blocks]);
  return (
    <group>
      {/* Yakın çevre: oyunun başladığı meydan sahnesinin aynısı (gökyüzü, güneş, sokaklar, dükkânlar, kalabalık, kule modeli).
          Sis terastan uzağı görecek kadar açılır. */}
      <SquareScene shadows={shadows} fog={[350, 4300]} />
      {/* Meydanın ötesi: kıyıya göre şehir dokusu, binalar, tarihi yapılar, deniz, gemiler */}
      <Terrain texture={ground} extent={EXTENT} />
      <Water />
      <City count={Math.round(blocks * 6)} clearR={MEYDAN_CITY_R + 12} />
      <CityBands />
      <Skyline />
      <Ships />
    </group>
  );
}
