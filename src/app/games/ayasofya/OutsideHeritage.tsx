/**
 * Ayasofya — dış mekânın tarihî ekleri (kodla, dosya yok). `Outside.tsx` içinden yalnızca avludayken çizilir.
 *  - Büyük payandalar: kuzey ve güneydeki dört ana payanda + dört ara payanda, dış modeldeki ince payandaları içine alır.
 *  - Timpanon dış yüzü: büyük kemerin içindeki duvarın dışı sıvalı, 7 + 5 pencere açıklığı iç mekânla aynı yerde.
 *  - III. Ahmed Çeşmesi (1728/29), I. Mahmud Sıbyan Mektebi (1740'lar), Muvakkithane (19. yy).
 *  - Türbe bahçesi: dış modeldeki üç sekizgen türbenin çevresinde çim, servi ve basit mezar taşları.
 * Konumlar yaklaşıktır (README: v17 dış). Padişah türbelerinin kendisi dış modelde vardı; burada çevreleri düzenlendi.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { Alem, sbox, scyl, type Mats } from '../topkapi/kit';
import { ARCH_Y, R, TYMP_Z, tympanumWindows } from './hagia';
import { weatherMaterial } from './outsideWeather';
import type { Tree } from './walk';

const Y = new THREE.Vector3(0, 1, 0);
/** Sıvalı yüzey: doku yok, renk ve eskime dünya koordinatından (outsideWeather.ts) */
function plasterMat(spall: number) {
  return weatherMaterial(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), { spall });
}

/* ---------- payandalar ---------- */
/** Payanda kesiti (d: duvardan dışa uzaklık, y: yükseklik): taban kaidesi, dik dış yüz, setli eğik sırt */
function buttressShape(depth: number, foot: number, top: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(depth + 0.35, 0); s.lineTo(depth + 0.35, 1.1); s.lineTo(depth, 1.3);   // kaide
  s.lineTo(depth, foot); s.lineTo(depth - 0.5, foot + 0.4);                                         // dik yüz + set
  s.lineTo(1.6, top - 1.2); s.lineTo(1.6, top); s.lineTo(0, top); s.lineTo(0, 0);                  // eğik sırt, duvara bitişik başlık
  return s;
}
/** Kuzey–güney payandaları. Gerçekte ana ayakların dışındaki payandalar yan nef çatısının üstüne kadar yükselen
 *  çok kalın kütlelerdir; modeldeki 5,6 m genişlikli ince eğik levhalar gerçeğe göre küçük kalıyordu. Ölçüler yaklaşık. */
const BUTTRESSES = [
  { x: 19.5, w: 8.4, depth: 9.2, foot: 8, top: 31 },    // ana payanda (modelde x 16,7–22,3; duvardan 7 m, 27 m yükseklik)
  { x: 30.8, w: 5.2, depth: 6.6, foot: 5.5, top: 20 },  // ara payanda (modelde x 28–33)
] as const;
const WALL_Z = 34.5;   // modelde yan nef dış duvarı
function Buttresses({ low }: { low: boolean }) {
  const meshes = useMemo(() => {
    const mat = plasterMat(0.85), cap = weatherMaterial(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), { spall: 0.2 }), out: THREE.Object3D[] = [];
    for (const b of BUTTRESSES) {
      const g = new THREE.ExtrudeGeometry(buttressShape(b.depth, b.foot, b.top), { depth: b.w, bevelEnabled: false });
      // sırt başlığı: eğik yüzü örten sıvalı şerit (kesit düzleminde; dışa-yukarı 0,11 m kaldırılır)
      const dx = 1.6 - (b.depth - 0.5), dy = b.top - 1.2 - (b.foot + 0.4), len = Math.hypot(dx, dy);
      const capG = new THREE.BoxGeometry(len + 0.3, 0.22, b.w + 0.3);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        // kesit x → dünya ±z (duvardan dışa), uzatma z → dünya x
        const grp = new THREE.Group(); grp.rotation.y = sz > 0 ? -Math.PI / 2 : Math.PI / 2;
        grp.position.set(sz > 0 ? sx * b.x + b.w / 2 : sx * b.x - b.w / 2, 0, sz * WALL_Z);
        const o = new THREE.Mesh(g, mat); o.castShadow = !low; o.receiveShadow = true; grp.add(o);
        const c = new THREE.Mesh(capG, cap); c.rotation.z = Math.atan2(dy, dx);
        c.position.set((b.depth - 0.5 + 1.6) / 2 + (dy / len) * 0.11, (b.foot + 0.4 + b.top - 1.2) / 2 - (dx / len) * 0.11, b.w / 2); grp.add(c);
        out.push(grp);
      }
    }
    return out;
  }, [low]);
  return <>{meshes.map((o, i) => <primitive key={i} object={o} />)}</>;
}

/* ---------- timpanon dış yüzü ---------- */
/** Büyük kemerin içindeki duvarın dış yüzü: sıvalı, iç mekândaki 7 + 5 pencereyle aynı açıklıklar (yalnız dıştan görünür) */
function TympanumSkins() {
  const { geo, mat } = useMemo(() => {
    const W = 12.2, a0 = Math.acos(W / R), s = new THREE.Shape();
    s.moveTo(-W, 23.8); s.lineTo(W, 23.8); s.absarc(0, ARCH_Y, R, a0, Math.PI - a0, false); s.lineTo(-W, 23.8);
    for (const w of tympanumWindows().filter((t) => t.pos[2] > 0)) {   // pencere: 1,7 m genişlik, alt kenar y − 1,55, yuvarlak kemerli
      const h = new THREE.Path(), x = w.pos[0], y0 = w.pos[1] - 1.55, sp = y0 + 3.1 - 0.85;
      h.moveTo(x - 0.85, y0); h.lineTo(x + 0.85, y0); h.lineTo(x + 0.85, sp); h.absarc(x, sp, 0.85, 0, Math.PI, false); h.lineTo(x - 0.85, y0);
      s.holes.push(h);
    }
    return { geo: new THREE.ShapeGeometry(s, 10), mat: plasterMat(0.4) };
  }, []);
  return <>{[-1, 1].map((sz) => <mesh key={sz} geometry={geo} material={mat} position={[0, 0, sz * (TYMP_Z + 0.43)]} rotation-y={sz > 0 ? 0 : Math.PI} receiveShadow />)}</>;
}

/* ---------- III. Ahmed Çeşmesi ---------- */
/** Sebil şebekesi: koyu iç boşluk üstünde yaldızlı bronz kafes (canvas) */
function latticeTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#2b2a24'; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = '#a88f55'; g.lineWidth = 5;
  g.strokeRect(0, 0, 64, 64);
  g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 64); g.moveTo(0, 32); g.lineTo(64, 32); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 14, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 4); return t;
}
/** Kare plan, köşelerde dört yuvarlak sebil (bronz şebekeli), her yüzde bir çeşme nişi, yazı kuşağı, geniş saçak,
 *  kurşun örtü üzerinde beş küçük kubbe. Ölçüler (yaklaşık 10 × 10 m) fotoğraflardan kestirildi; ayrıntılar stilizedir. */
export const AHMED_FOUNTAIN = { x: 66, z: -58, rot: 0.3, half: 5 } as const;
function AhmedFountain({ m }: { m: Mats }) {
  const M = useMemo(() => ({
    marble: new THREE.MeshStandardMaterial({ color: '#efe8da', roughness: 0.35 }),
    niche: new THREE.MeshStandardMaterial({ color: '#d8cdb6', roughness: 0.5 }),
    band: new THREE.MeshStandardMaterial({ color: '#2e5a52', roughness: 0.4 }),
    bronze: new THREE.MeshStandardMaterial({ map: latticeTex(), roughness: 0.5, metalness: 0.5 }),
    eave: new THREE.MeshStandardMaterial({ color: '#cfc3a6', roughness: 0.7, side: THREE.DoubleSide }),
  }), []);
  const H = 6.4, h = AHMED_FOUNTAIN.half;
  return (
    <group position={[AHMED_FOUNTAIN.x, 0, AHMED_FOUNTAIN.z]} rotation-y={AHMED_FOUNTAIN.rot}>
      <mesh geometry={sbox(2 * h + 3, 0.4, 2 * h + 3)} material={m.stone} position={[0, 0.2, 0]} receiveShadow />
      <mesh geometry={sbox(2 * h - 1.2, H, 2 * h - 1.2)} material={M.marble} position={[0, 0.4 + H / 2, 0]} castShadow receiveShadow />
      {/* köşe sebilleri: yuvarlak gövde + bronz şebeke + üstte küçük kubbe */}
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => (
        <group key={`${sx}${sz}`} position={[sx * (h - 1.1), 0.4, sz * (h - 1.1)]}>
          <mesh geometry={scyl(1.75, 1.85, H, 20)} material={M.marble} position={[0, H / 2, 0]} castShadow />
          <mesh material={M.bronze} position={[0, 3, 0]}><cylinderGeometry args={[1.8, 1.8, 3.2, 20, 1, true]} /></mesh>
          {[1.6, 4.8].map((y) => <mesh key={y} material={M.marble} position={[0, y, 0]}><cylinderGeometry args={[1.9, 1.9, 0.25, 20]} /></mesh>)}
        </group>
      ))}
      {/* dört yüzde çeşme nişi + ayna taşı + tekne */}
      {[0, 1, 2, 3].map((k) => (
        <group key={k} rotation-y={(k * Math.PI) / 2}>
          <group position={[0, 0.4, h - 0.6]}>
            <mesh geometry={sbox(3.6, 4.8, 0.35)} material={M.marble} position={[0, 2.4, 0.1]} />
            <mesh geometry={sbox(2.6, 3.6, 0.2)} material={M.niche} position={[0, 2.1, 0.3]} />
            <mesh material={M.niche} position={[0, 3.9, 0.3]} rotation-x={Math.PI / 2}><cylinderGeometry args={[1.3, 1.3, 0.2, 16, 1, false, -Math.PI / 2, Math.PI]} /></mesh>
            <mesh geometry={sbox(2.2, 0.55, 0.7)} material={M.marble} position={[0, 0.28, 0.6]} />
            <mesh material={m.gold} position={[0, 1.4, 0.45]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.05, 0.05, 0.3, 6]} /></mesh>
          </group>
          {/* yazı kuşağı: koyu yeşil zemin + altın şerit (yazı üretilmedi) */}
          <mesh geometry={sbox(2 * h - 1.4, 0.9, 0.12)} material={M.band} position={[0, 0.4 + H - 0.9, h - 0.6 + 0.02]} />
          <mesh geometry={sbox(2 * h - 1.4, 0.06, 0.14)} material={m.gold} position={[0, 0.4 + H - 0.42, h - 0.6 + 0.02]} />
        </group>
      ))}
      {/* geniş saçak (kenarı yukarı kalkık) + kurşun örtü + beş küçük kubbe */}
      <mesh material={M.eave} position={[0, 0.4 + H + 0.35, 0]} rotation-y={Math.PI / 4}><cylinderGeometry args={[(h + 2.6) * Math.SQRT2, (h - 0.6) * Math.SQRT2, 0.7, 4, 1, true]} /></mesh>
      <mesh material={m.lead} position={[0, 0.4 + H + 0.75, 0]} rotation-y={Math.PI / 4} castShadow><cylinderGeometry args={[(h - 0.4) * Math.SQRT2, (h + 2.6) * Math.SQRT2, 0.5, 4]} /></mesh>
      <group position={[0, 0.4 + H + 1, 0]}>
        <mesh geometry={scyl(2, 2.1, 1, 16)} material={M.marble} position={[0, 0.5, 0]} />
        <mesh material={m.lead} position={[0, 1, 0]} castShadow><sphereGeometry args={[2.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <Alem y={3} s={0.6} m={m} />
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => (
          <group key={`${sx}${sz}`} position={[sx * (h - 1.1), 0, sz * (h - 1.1)]}>
            <mesh material={m.lead}><sphereGeometry args={[1.15, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
            <Alem y={1.05} s={0.35} m={m} />
          </group>
        ))}
      </group>
    </group>
  );
}

/* ---------- sıbyan mektebi ve muvakkithane ---------- */
/** I. Mahmud Sıbyan Mektebi: yüksek kaide üzerinde tek katlı taş yapı, demir parmaklıklı pencereler, geniş saçaklı kurşun kırma çatı.
 *  Konum yaklaşık: avlunun güneyinde, şadırvanın yakınında. */
export const MEKTEP = { x: -84, z: 67, w: 13, d: 7 } as const;
function Mektep({ m }: { m: Mats }) {
  const { w, d } = MEKTEP, H = 4.6, B = 1.4;
  const wins = useMemo(() => {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 1.7, 0.12), m.window, 12), bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1.7, 0.05), m.iron, 60), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1); let k = 0, b = 0;
    const put = (x: number, z: number, a: number) => { q.setFromAxisAngle(Y, a); im.setMatrixAt(k++, M4.compose(new THREE.Vector3(x, B + 2.2, z), q, one));
      for (let i = 0; i < 5; i++) { const o = new THREE.Vector3(-0.44 + i * 0.22, 0, 0.1).applyQuaternion(q); bars.setMatrixAt(b++, M4.compose(new THREE.Vector3(x + o.x, B + 2.2, z + o.z), q, one)); } };
    for (let i = 0; i < 5; i++) { put(-w / 2 + 1.8 + i * (w - 3.6) / 4, -d / 2 - 0.02, Math.PI); if (i !== 2) put(-w / 2 + 1.8 + i * (w - 3.6) / 4, d / 2 + 0.02, 0); }
    for (const s of [-1, 1]) put(s * (w / 2 + 0.02), 0, s * Math.PI / 2);
    im.count = k; bars.count = b; return [im, bars];
  }, [m.window, m.iron, w, d]);
  return (
    <group position={[MEKTEP.x, 0, MEKTEP.z]}>
      <mesh geometry={sbox(w + 0.8, B, d + 0.8)} material={m.stone} position={[0, B / 2, 0]} castShadow receiveShadow />
      <mesh geometry={sbox(w, H, d)} material={m.stone} position={[0, B + H / 2, 0]} castShadow receiveShadow />
      <mesh geometry={sbox(w + 0.5, 0.35, d + 0.5)} material={m.marble} position={[0, B + H, 0]} />
      {wins.map((o, i) => <primitive key={i} object={o} />)}
      {/* giriş: kuzey yüzde merdiven + kapı */}
      <mesh geometry={sbox(2.2, 2.9, 0.15)} material={m.woodDark} position={[w / 2 - 2.2, B + 1.45, -d / 2 - 0.05]} />
      {[0, 1, 2].map((i) => <mesh key={i} geometry={sbox(2.8, 0.45, 0.5)} material={m.stone} position={[w / 2 - 2.2, 0.23 + i * 0.45, -d / 2 - 1.4 + i * 0.45]} />)}
      {/* geniş saçak + kurşun kırma çatı */}
      <mesh material={m.wood} position={[0, B + H + 0.25, 0]}><boxGeometry args={[w + 2.6, 0.14, d + 2.6]} /></mesh>
      <mesh material={m.lead} position={[0, B + H + 1.15, 0]} rotation-y={Math.PI / 4} scale={[(w + 2.6) / Math.SQRT2, 1.75, (d + 2.6) / Math.SQRT2]} castShadow><coneGeometry args={[1, 1, 4, 1]} /></mesh>
    </group>
  );
}
/** Muvakkithane (vakit belirleme odası): küçük kubbeli kare oda, avluya bakan yarım daire çıkıntı, duvarda güneş saati.
 *  Konum yaklaşık: binanın güneybatı köşesinin önünde. */
export const MUVAKKIT = { x: -51, z: 64, half: 3 } as const;
function Muvakkithane({ m }: { m: Mats }) {
  const h = MUVAKKIT.half, H = 4.4;
  return (
    <group position={[MUVAKKIT.x, 0, MUVAKKIT.z]}>
      <mesh geometry={sbox(2 * h + 0.6, 0.5, 2 * h + 0.6)} material={m.stone} position={[0, 0.25, 0]} receiveShadow />
      <mesh geometry={sbox(2 * h, H, 2 * h)} material={m.stone} position={[0, 0.5 + H / 2, 0]} castShadow receiveShadow />
      {/* avluya (kuzeye) bakan yarım daire cumba, üç pencere */}
      <mesh material={m.stone} position={[0, 0.5 + H / 2, -h]} castShadow><cylinderGeometry args={[2.2, 2.2, H, 16, 1, false, Math.PI / 2, Math.PI]} /></mesh>
      {[-0.7, 0, 0.7].map((a) => <mesh key={a} geometry={sbox(0.9, 1.6, 0.1)} material={m.window} position={[Math.sin(a) * 2.22, 2.9, -h - Math.cos(a) * 2.22]} rotation-y={-a} />)}
      <mesh material={m.marble} position={[0, 0.5 + H + 0.15, -h]}><cylinderGeometry args={[2.45, 2.45, 0.3, 16, 1, false, Math.PI / 2, Math.PI]} /></mesh>
      <mesh geometry={sbox(2 * h + 0.5, 0.3, 2 * h + 0.5)} material={m.marble} position={[0, 0.5 + H + 0.15, 0]} />
      {/* kubbe + alem */}
      <mesh geometry={scyl(2.2, 2.3, 0.8, 16)} material={m.stone} position={[0, 0.5 + H + 0.7, 0]} />
      <mesh material={m.lead} position={[0, 0.5 + H + 1.1, 0]} castShadow><sphereGeometry args={[2.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Alem y={0.5 + H + 3.3} s={0.45} m={m} />
      {/* batı duvarında mermer güneş saati (gnomon) */}
      <mesh geometry={sbox(0.1, 1.4, 1.4)} material={m.marble} position={[-h - 0.06, 3.4, 0]} />
      <mesh material={m.iron} position={[-h - 0.35, 3.6, 0]} rotation-z={0.6}><boxGeometry args={[0.6, 0.04, 0.04]} /></mesh>
    </group>
  );
}

/* ---------- türbe bahçesi ---------- */
/** Dış modeldeki üç sekizgen türbenin (II. Selim, III. Murad, III. Mehmed) merkezleri; hangisinin hangisi olduğu doğrulanmadı */
export const TURBES: [number, number][] = [[8, 57], [28, 58], [48, 57]];
/** Türbe bahçesindeki serviler (mezarlıklarda geleneksel) — Outside.tsx'teki ağaç çizimine eklenir */
export const HERITAGE_TREES: Tree[] = (() => {
  const out: Tree[] = []; let sd = 23; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (const [x] of TURBES) for (const dx of [-11, 11]) out.push({ x: x + dx * 0.9 + (r() - 0.5) * 1.5, z: 71 + r() * 4, kind: 'servi', s: 0.95 + r() * 0.3 });
  for (let x = -8; x < 62; x += 6.5 + r() * 3) out.push({ x, z: 80 + r() * 3, kind: r() < 0.3 ? 'cinar' : 'servi', s: 0.9 + r() * 0.35 });
  out.push({ x: -64, z: 70, kind: 'cinar', s: 1.1 }, { x: -100, z: 70, kind: 'cinar', s: 1.05 });
  return out;
})();
/** Türbelerin çevresinde çim ve basit mezar taşları (başı sarıklı/fesli şahideler yerine sade dikdörtgen taşlar) */
function TurbeGarden({ low }: { low: boolean }) {
  const { lawn, stones } = useMemo(() => {
    const g = new THREE.PlaneGeometry(76, 34, 38, 17), p = g.attributes.position, col: number[] = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const v = Math.sin(p.getX(i) * 0.31) * Math.cos(p.getY(i) * 0.47) * 0.5 + Math.sin(p.getX(i) * 0.9 + p.getY(i) * 0.7) * 0.3; c.setRGB(0.8 + v * 0.12, 0.95 + v * 0.06, 0.72 + v * 0.05); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const lawn = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#7f9a5c', roughness: 0.97, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1 }));
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(26, 0.01, 64); lawn.receiveShadow = true;
    const n = low ? 24 : 60, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.38, 1, 0.14).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#d9d3c4', roughness: 0.7 }), n), M4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    let sd = 7, k = 0; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let t = 0; t < n * 6 && k < n; t++) {
      const x = -6 + r() * 66, z = 66 + r() * 12;
      if (TURBES.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 10.5)) continue;
      const hgt = 0.7 + r() * 0.7; q.setFromAxisAngle(Y, (r() - 0.5) * 0.4).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), (r() - 0.5) * 0.12));
      im.setMatrixAt(k++, M4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, hgt, 1)));
    }
    im.count = k; im.castShadow = !low; im.receiveShadow = true;
    return { lawn, stones: im };
  }, [low]);
  return <><primitive object={lawn} /><primitive object={stones} /></>;
}

/** Binanın çevresindeki taş meydan: düz bej zemin yerine bina eteğinde açık kireçtaşı döşeme (yalnız renk) */
function Plaza() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cfc6b4', roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1 }), []);
  return <mesh rotation-x={-Math.PI / 2} position={[3.5, 0.005, 0]} material={mat} receiveShadow><planeGeometry args={[121, 98]} /></mesh>;
}

export function OutsideHeritage({ m, low }: { m: Mats; low: boolean }) {
  return (
    <group>
      <Plaza />
      <Buttresses low={low} />
      <TympanumSkins />
      <AhmedFountain m={m} />
      <Mektep m={m} />
      <Muvakkithane m={m} />
      <TurbeGarden low={low} />
    </group>
  );
}
