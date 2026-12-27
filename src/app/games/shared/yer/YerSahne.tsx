/**
 * Yer oyunlarının sahnesi. Her şey scripts/blender/yer_pisir.py çıktısından gelir (public/yer/<id>/):
 *   yer.json, <yapı>.glb + <yapı>-isik.webp (ışık haritası), uzak*.glb ve arazi.glb (köşe ışığı), tarama*.glb (fotoğraf dokulu), serp.bin (ağaç ve ot), nav.bin, kroki.webp
 * Işık önceden hesaplandığı için yüzeyler ışıksız çizilir; parlak malzemelere bakışa bağlı gök yansıması eklenir. Lamba yalnız insanlar içindir.
 */
import { Doku } from '../doku';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { Sky, useGLTF } from '@react-three/drei';
import { rng, type Tier } from '../walkKit';
import { Clouds } from '../scenery';
import { SceneFog } from '../SceneFog';
import { Insanlar } from '../../galata/insan/Kalabalik';
import { ziyaretciY, ziyaretciler } from './ziyaretci';
import type { Nav } from './nav';
import type { V3, Tabela, Yer } from './tur';

export const KOK = `${import.meta.env.BASE_URL}yer/`;
/** scripts/yer_paket.py SCALE ile aynı */
const LIGHT_SCALE = 2;
export interface YerJson { bas: [number, number, number, number]; kroki: [number, number, number, number]; isikli: string[]; uzak: string[]; arazi: boolean; tarama: string[]; detay?: string[]; serp: boolean; gunes: V3 }
/** public/yer/doku içindeki dokular */
const DOKU = new Set('ahsap almasik andezit arnavut bazalt cakil cim cini cini-mozaik doseme eski-ahsap fresk-asi fresk-aziz fresk-kubbe fresk-tonoz hali kalem-isi kaya kerpic kesme kilim kirectasi kiremit koyutas kufi kum kumtasi kursun mermer mermer-doseme moloz parke sac seramik siva tas toprak traverten tuf tuf-oda tugla tuz'.split(' '));
/** Uzaktan tekrar eden deseni görünmesin diye iki ölçekte karıştırılanlar; sayı dokunun ortalama parlaklığı (doğrusal) */
const TEKRARSIZ: Record<string, number> = { cim: 0.075, kaya: 0.178, toprak: 0.145, kum: 0.47, tuf: 0.5, 'tuf-oda': 0.45, tuz: 0.64, cakil: 0.33 };
const PARLAK: Record<string, number> = { cini: 0.34, 'cini-mozaik': 0.3, mermer: 0.2, 'mermer-doseme': 0.24, altin: 0.7, bakir: 0.45, pirinc: 0.5, bronz: 0.3, cam: 0.7, parke: 0.1, demir: 0.12, kursun: 0.12, sac: 0.12, kufi: 0.25, koyu: 0.6 };
/** 'siva@e7d7a8': sıva dokusu bu renkle çarpılır */
/** 'kayalik': tek kayalar. Kaya dokusunu kullanır; UV'si metre cinsindendir, dokunun bir karesi KAYA_BOY metre olur */
const taban = (ad: string) => { const a = ad.split('@')[0]; return a === 'kayalik' ? 'kaya' : a; }, KAYA_BOY = 3.4;
export const zaman = { value: 0 };
const BOS: string[] = [];

function yaziDoku(s: string) { const c = document.createElement('canvas'); c.width = 768; c.height = 322; const g = c.getContext('2d')!; g.fillStyle = '#4a1f1c'; g.fillRect(0, 0, 768, 322); g.fillStyle = '#f1ece2'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = s.split('|'); let b = 78; do { g.font = `600 ${b}px system-ui, sans-serif`; b -= 4; } while (L.some((l) => g.measureText(l).width > 700) && b > 20); L.forEach((l, i) => g.fillText(l, 384, 161 + (i - (L.length - 1) / 2) * (b + 22))); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t; }
/** Bilgi tabelası: başlık, küçük yazıyla metin, sağ altta kaynak */
function tabelaDoku(t: Tabela) {
  const W = 1280, H = 768, K = 64, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.fillStyle = '#4a1f1c'; g.fillRect(0, 0, W, H); g.fillStyle = '#f1ece2'; g.textBaseline = 'top';
  const font = (k: number, b: number) => { g.font = `${k} ${b}px system-ui, sans-serif`; }, sigdir = (s: string, k: number, b: number) => { do font(k, b--); while (g.measureText(s).width > W - 2 * K && b > 20); };
  sigdir(t.baslik, 700, 72); g.fillText(t.baslik, K, 52); g.fillRect(K, 146, W - 2 * K, 3);
  let b = 52, L: string[]; do { font(400, b); L = ['']; for (const k of t.metin.split(' ')) { const s = `${L[L.length - 1]} ${k}`.trim(); if (g.measureText(s).width > W - 2 * K) L.push(k); else L[L.length - 1] = s; } b -= 2; } while (L.length * (b + 2) * 1.36 > 470 && b > 24);
  L.forEach((l, i) => g.fillText(l, K, 180 + i * (b + 2) * 1.36)); const kay = `Kaynak: ${t.kaynak}`; g.fillStyle = '#d9c9b0'; g.textAlign = 'right'; sigdir(kay, 400, 34); g.fillText(kay, W - K, H - 74);
  const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.flipY = false; d.anisotropy = 8; return d;
}
interface Secenek { map: THREE.Texture | null; isik?: THREE.Texture; kose?: boolean; renk: THREE.Color; gunes: V3; seffaf?: boolean }
/** Aynı düzleme düşen iki yüz titreşmesin: arkası dönük yüz birkaç mm, malzemesi daha geride olan (süs, ahşap, sıva, taş, moloz sırasıyla) milimetrenin altında geride çizilir */
const GERI = '{ vec4 w = modelMatrix * vec4(transformed, 1.0); float d = length(mvPosition.xyz), g = uKat * (0.0005 + 0.00006 * d) + (dot(mat3(modelMatrix) * normal, cameraPosition - w.xyz) < 0.0 ? 0.004 + 0.0004 * d : 0.0); vec4 q = projectionMatrix * vec4(mvPosition.xyz * (1.0 + g / d), 1.0); gl_Position.z = q.z / q.w * gl_Position.w; }';
const KATLAR = [/^(img:|hali|kilim|cini|fresk|kalem-isi|kufi|altin|turkuaz)/, /^(ahsap|koyuahsap|mermer$|cam|demir)/, /^(eski-ahsap|siva|beyaz|krem|kursun|kiremit|doseme|mermer-doseme|parke)/, /./];
/** Malzemenin geride kalma sırası; '@renk' çeşitleri de birbirinden ayrılır */
export const katSira = (ad: string) => { const [a, r] = ad.split('@'), k = /^moloz/.test(a) ? 4 : KATLAR.findIndex((q) => q.test(a)); return k + (r ? 0.1 + (parseInt(r, 16) % 9) * 0.1 : 0); };
/** Ada göre ışıksız malzeme: doku, ışık haritası, tekrarsız karışım, parlama, su */
function malzeme(ad: string, o: Secenek) {
  const su = ad === 'su' || ad === 'deniz', kayalik = ad.startsWith('kayalik'), lamba = ad.startsWith('isik-'), m = new THREE.MeshBasicMaterial({ name: ad, map: o.map, color: kayalik ? o.renk : ad.includes('@') ? new THREE.Color('#' + ad.split('@')[1]).multiplyScalar(1.3) : o.map ? '#ffffff' : o.renk, vertexColors: !!o.kose && !su && !lamba, side: ad.startsWith('ic-') ? THREE.FrontSide : THREE.DoubleSide });
  if (o.isik && !su && !lamba) { m.lightMap = o.isik; m.lightMapIntensity = Math.PI * LIGHT_SCALE; }
  if (lamba) { m.color.multiplyScalar(2.2); m.toneMapped = false; return m; }
  const te = o.map ? TEKRARSIZ[kayalik ? 'kaya' : ad] : undefined, pa = PARLAK[ad], G = `vec3(${o.gunes.map((v) => v.toFixed(3)).join(',')})`;
  m.onBeforeCompile = (s) => {
    if (!su) { s.uniforms.uKat = { value: katSira(ad) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uKat;').replace('#include <project_vertex>', `#include <project_vertex>\n${GERI}`); }
    if (te !== undefined) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `{ vec2 u = vMapUv${kayalik ? ` / ${KAYA_BOY}` : ''}; vec3 O = vec3(${te}); vec3 a = texture2D(map, u).rgb / O, b = texture2D(map, mat2(0.8, 0.6, -0.6, 0.8) * u * 0.31 + 0.37).rgb / O, c = texture2D(map, mat2(0.6, -0.8, 0.8, 0.6) * u * 0.083 + 0.71).rgb / O; float y = clamp(length(fwidth(u)) * 7.0, 0.0, 1.0); a = mix(a, vec3(dot(a, vec3(0.333))) , 0.3); vec3 t = mix(a, vec3(1.0), y * 0.8) * mix(vec3(1.0), b, 0.6) * mix(vec3(1.0), c, 0.6); diffuseColor.rgb *= t${o.kose || kayalik ? '' : ' * O'}; }`);
    if (pa || su) {
      s.uniforms.uT = zaman;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * normal);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn; uniform float uT;\nvec3 gokYansi(vec3 r) { return mix(vec3(0.30, 0.27, 0.22), mix(vec3(0.86, 0.90, 0.92), vec3(0.36, 0.55, 0.78), clamp(r.y * 1.3, 0.0, 1.0)), smoothstep(-0.05, 0.12, r.y)); }')
        .replace('#include <opaque_fragment>', su ? `{ vec3 V = normalize(cameraPosition - vWp); float dd = distance(cameraPosition, vWp), kk = 1.0 / (1.0 + dd * 0.012); vec2 p = vWp.xz; float tt = uT; vec2 g = vec2(0.0);
            for (int i = 0; i < 5; i++) { float f = 0.35 * pow(1.9, float(i)), an = float(i) * 2.1 + 0.4; vec2 d = vec2(cos(an), sin(an)); g += d * cos(dot(p, d) * f + tt * (0.6 + 0.35 * float(i)) + sin(dot(p.yx, d) * f * 0.6)) * 0.055; }
            vec3 N = normalize(vec3(-g.x * kk * ${ad === 'su' ? '0.45' : '1.0'}, 1.0, -g.y * kk * ${ad === 'su' ? '0.45' : '1.0'})), R = reflect(-V, N); R.y = abs(R.y); float F = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
            outgoingLight = mix(diffuseColor.rgb * (0.55 + 0.5 * N.x + 0.45), gokYansi(R) * 0.95, clamp(F, 0.0, 0.85)) + vec3(1.0, 0.92, 0.78) * pow(max(dot(R, normalize(${G})), 0.0), 260.0) * 1.6;
            float eg = smoothstep(0.06, 0.4, length(vWn.xz)); if (eg > 0.0) { vec2 ak = normalize(vWn.xz + 1e-5); float en = dot(p, vec2(-ak.y, ak.x)), dus = vWp.y * 0.8 + tt * 1.8, kp = 0.5 + 0.22 * sin(en * 7.0 + 1.7 * sin(dus * 0.7 + en * 2.3)) + 0.18 * sin(dus * 2.3 + 2.0 * sin(en * 4.1)) + 0.14 * sin(dus * 5.1 + en * 9.0);
              outgoingLight = mix(outgoingLight, mix(vec3(0.34, 0.49, 0.52), vec3(0.86, 0.91, 0.93), smoothstep(0.25, 0.95, kp)), eg); } }\n#include <opaque_fragment>`
          : `{ vec3 V = normalize(cameraPosition - vWp), N = normalize(vWn); if (dot(N, V) < 0.0) N = -N; vec3 R = reflect(-V, N); float F = pow(1.0 - max(dot(N, V), 0.0), 3.0), L = 1.0;
            #ifdef USE_LIGHTMAP
              L = clamp(dot(texture2D(lightMap, vLightMapUv).rgb, vec3(0.9)), 0.0, 1.2);
            #endif
            ${ad === 'koyu' ? 'L = step(abs(N.y), 0.5) * (0.2 + 0.8 * min(1.0, L * 3.0));' : ''} outgoingLight += (gokYansi(R) * ${['altin', 'bakir', 'pirinc', 'bronz'].includes(ad) ? 'diffuseColor.rgb * 2.0' : '1.0'}) * L * ${pa?.toFixed(3) ?? '0.0'} * (0.12 + 0.88 * F); }\n#include <opaque_fragment>`);
    }
  };
  m.customProgramCacheKey = () => `yer-${su ? ad : ''}-${te ?? ''}-${pa ?? ''}-${o.kose ? 1 : 0}-${kayalik}-${su ? G : ''}-${['altin', 'bakir', 'pirinc', 'bronz'].includes(ad)}`; return m;
}
const meshler = (o: THREE.Object3D) => { const L: THREE.Mesh[] = []; o.traverse((q) => { if ((q as THREE.Mesh).isMesh) L.push(q as THREE.Mesh); }); return L; };
const anizo = { v: 8 };
const hazir = (t: THREE.Texture, tekrar: boolean) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = anizo.v; t.wrapS = t.wrapT = tekrar ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; };

const BOS_YER: Pick<YerJson, 'isikli' | 'uzak' | 'arazi' | 'tarama'> = { isikli: [], uzak: [], arazi: false, tarama: [] };
/** Düşük kalitede yarı boy dokular (scripts/yer_kucuk.py) */
function Yapilar({ id, J, tier, tabela }: { id: string; J: YerJson; tier: Tier; tabela?: Yer['tabela'] }) {
  const adlar = useMemo(() => [...J.isikli, ...J.uzak, ...(J.arazi ? ['arazi'] : [])], [J]), G = useGLTF(adlar.map((a) => `${KOK}${id}/${a}.glb`), false, true), k = tier === 'low' ? '-kucuk' : '', ki = tier === 'high' ? '' : '-kucuk';
  const T = useGLTF(J.tarama.length ? J.tarama.map((a) => `${KOK}${id}/${a}.glb`) : BOS, false, true);
  // malzeme adları GLB'den okunur; yalnız gerekenler indirilir
  const gerek = useMemo(() => { const s = new Set<string>(); G.forEach((g) => meshler(g.scene).forEach((m) => { m.userData.ad ??= (m.material as THREE.Material).name; m.userData.renk ??= (m.material as THREE.MeshStandardMaterial).color.clone(); s.add(m.userData.ad as string); })); return [...new Set([...s].map(taban))].filter((a) => DOKU.has(a) || a.startsWith('img:')); }, [G]);
  const D = useLoader(Doku, gerek.map((a) => (a.startsWith('img:') ? `${KOK}${id}/${a.slice(4)}.webp` : `${KOK}doku/${a}${k}.webp`))), I = useLoader(Doku, J.isikli.map((a) => `${KOK}${id}/${a}-isik${ki}.webp`)), F = useLoader(Doku, J.tarama.map((a) => `${KOK}${id}/${a}${k}.webp`)), DT = useLoader(Doku, `${KOK}doku/tuf${k}.webp`);
  const mats = useMemo(() => {
    const out: THREE.Material[] = [], doku = new Map(gerek.map((a, i) => [a, hazir(D[i], !a.startsWith('img:') || a === 'img:nakis' || a.startsWith('img:d-'))]));
    G.forEach((g, i) => {
      const ad = adlar[i], isik = i < J.isikli.length ? hazir(I[i], false) : undefined, M = new Map<string, THREE.Material>(); if (isik) isik.channel = 1;
      meshler(g.scene).forEach((m) => { const n = m.userData.ad as string; let q = M.get(n); if (!q) { q = malzeme(n, { map: n.startsWith('yazi:#') && tabela?.[n.slice(6)] ? tabelaDoku(tabela[n.slice(6)]) : n.startsWith('yazi:') ? yaziDoku(n.slice(5)) : doku.get(taban(n)) ?? null, isik, kose: !isik, renk: m.userData.renk as THREE.Color, gunes: J.gunes }); M.set(n, q); out.push(q); } m.material = q; if (ad === 'arazi' || ad.startsWith('uzak')) m.renderOrder = 1; });
    });
    T.forEach((g, i) => { const map = hazir(F[i], false), q = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }), dt = J.detay?.includes(J.tarama[i]) ? hazir(DT, true) : null; q.onBeforeCompile = (s) => {
      if (dt) { s.uniforms.uDt = { value: dt }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <project_vertex>', '#include <project_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq; uniform sampler2D uDt;'); }
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb = pow(diffuseColor.rgb, vec3(0.85));${dt ? ' { vec3 n = abs(normalize(cross(dFdx(vWq), dFdy(vWq)))); float w = smoothstep(26.0, 3.0, distance(vWq, cameraPosition)); float a = dot(texture2D(uDt, vWq.xz * 0.42).rgb, vec3(0.333)), b = dot(texture2D(uDt, (n.x > n.z ? vWq.zy : vWq.xy) * 0.42).rgb, vec3(0.333)); diffuseColor.rgb *= mix(1.0, pow(mix(b, a, smoothstep(0.35, 0.75, n.y)) / 0.46, 1.5), w); }' : ''}`); };
      q.customProgramCacheKey = () => `yer-tarama${dt ? 'd' : ''}`; out.push(q); meshler(g.scene).forEach((m) => { m.material = q; }); });
    return out;
  }, [G, T, D, I, F, DT, J, adlar, gerek, tabela]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  return <>{G.map((g, i) => <primitive key={adlar[i]} object={g.scene} />)}{T.map((g, i) => <primitive key={J.tarama[i]} object={g.scene} />)}</>;
}

/** serp.bin: ağaçlar her zaman oyuncuya dönen kartlar (agac.webp 4 × 4), otlar çapraz kartlar (ot.webp 4 × 1) */
function Serpme({ id, tier }: { id: string; tier: Tier }) {
  const k = tier === 'low' ? '-kucuk' : '', buf = useLoader(THREE.FileLoader, `${KOK}${id}/serp.bin`, (l) => { l.setResponseType('arraybuffer'); }) as unknown as ArrayBuffer, [agac, ot] = useLoader(Doku, [`${KOK}doku/agac${k}.webp`, `${KOK}doku/ot${k}.webp`]);
  const obj = useMemo(() => {
    hazir(agac, false); hazir(ot, false); const [na, no] = new Uint32Array(buf, 0, 2), A = new Float32Array(buf, 8, na * 6), O = new Float32Array(buf, 8 + na * 24, no * 6), g = new THREE.Group(), m = new THREE.Matrix4(), c = new THREE.Color(), seyrek = tier === 'low' ? 2 : 1;
    const kur = (L: Float32Array, n: number, geo: THREE.BufferGeometry, mat: THREE.Material, sut: number, don: boolean) => {
      const k = Math.ceil(n / seyrek); if (!k) return; const im = new THREE.InstancedMesh(geo, mat, k), t = new Float32Array(k * 2), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
      for (let i = 0; i < k; i++) { const o = i * seyrek * 6, h = L[o + 3], tur = L[o + 4], b = L[o + 5]; t[i * 2] = tur % 4; t[i * 2 + 1] = Math.floor(tur / 4); if (don) m.compose(v.set(L[o], L[o + 1] - 0.06 * h, L[o + 2]), q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, i * 2.4), s.set(h, h, h)); else m.makeScale(i % 2 ? h : -h, h, 1).setPosition(L[o], L[o + 1] - 0.03 * h, L[o + 2]); im.setMatrixAt(i, m); im.setColorAt(i, c.setRGB(b, b, b * 0.97)); }
      geo.setAttribute('aTile', new THREE.InstancedBufferAttribute(t, 2)); im.frustumCulled = false; im.userData.sut = sut; g.add(im);
    };
    const mat = (map: THREE.Texture, R: number, doner: boolean) => { const q = new THREE.MeshBasicMaterial({ map, alphaTest: 0.36, side: THREE.DoubleSide }); q.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTile;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = (aTile + 0.004 + vec2(uv.x, 1.0 - uv.y) * 0.992) / vec2(4.0, ${R.toFixed(1)});`);
      if (doner) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', 'vec3 o = instanceMatrix[3].xyz; vec2 f = normalize(cameraPosition.xz - o.xz);\nvec4 mvPosition = viewMatrix * vec4(o + vec3(f.y, 0.0, -f.x) * position.x * instanceMatrix[0].x + vec3(0.0, position.y * instanceMatrix[1].y, 0.0), 1.0);\ngl_Position = projectionMatrix * mvPosition;'); }; q.customProgramCacheKey = () => `yer-kart${doner}`; return q; };
    kur(A, na, new THREE.PlaneGeometry(1, 1).translate(0, 0.475, 0), mat(agac, 4, true), 4, false);
    const P: number[] = [], U: number[] = [], I: number[] = []; [0, 1.05, 2.1].forEach((w, k) => { const p = new THREE.PlaneGeometry(1, 1).translate(0, 0.45, 0).rotateY(w), a = p.attributes.position, u = p.attributes.uv; for (let i = 0; i < 4; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); U.push(u.getX(i), u.getY(i)); } I.push(...[0, 2, 1, 2, 3, 1].map((q) => q + k * 4)); });
    const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); og.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); og.setIndex(I); kur(O, no, og, mat(ot, 1, false), 4, true);
    return g;
  }, [buf, agac, ot, tier]);
  useEffect(() => () => obj.children.forEach((o) => { const q = o as THREE.InstancedMesh; q.geometry.dispose(); (q.material as THREE.Material).dispose(); q.dispose(); }), [obj]);
  return <primitive object={obj} />;
}

function Sirtlar({ u, sis }: { u: NonNullable<Yer['ufuk']>; sis: string }) {
  const L = useMemo(() => u.sirt.map(([R, H, renk], s) => {
    const r = rng(40 + s * 13), f = Array.from({ length: 7 }, () => r() * 6.28), n = 300, P: number[] = [], C: number[] = [], I: number[] = [], col = new THREE.Color(renk), al = new THREE.Color(sis), t = u.taban ?? -40;
    const kis = (a: number) => (u.deniz ?? []).reduce((k, [a0, a1]) => { const o = (a0 + a1) / 2, y = (a1 - a0) / 2, d = Math.abs(Math.atan2(Math.sin(a - o), Math.cos(a - o))); return Math.min(k, THREE.MathUtils.smoothstep(d, y, y + 0.35)); }, 1);
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, h = H * (0.55 + 0.2 * Math.sin(a * 3 + f[0]) + 0.14 * Math.sin(a * 7 + f[1]) + 0.08 * Math.sin(a * 17 + f[2]) + 0.035 * Math.sin(a * 41 + f[3]) + 0.018 * Math.sin(a * 97 + f[4])) * kis(a); P.push(Math.sin(a) * R, t - 60, Math.cos(a) * R, Math.sin(a) * R, t + h - (1 - kis(a)) * 59, Math.cos(a) * R); C.push(al.r, al.g, al.b, col.r, col.g, col.b); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
  }), [u, sis]);
  return <>{L.map((g, i) => <mesh key={i} geometry={g} frustumCulled={false}><meshBasicMaterial vertexColors side={THREE.DoubleSide} fog={false} /></mesh>)}</>;
}
function Sis({ s }: { s: NonNullable<Yer['vadiSisi']> }) {
  const tex = useMemo(() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!, r = rng(5); for (let i = 0; i < 40; i++) { const x = 50 + r() * 156, y = 44 + r() * 40, q = 16 + r() * 32, d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, 'rgba(255,255,255,.22)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 128); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  const L = useMemo(() => { const r = rng(14), k = ([a, b]: [number, number]) => a + r() * (b - a); return Array.from({ length: s.n }, () => ({ x: k(s.x), y: k(s.y), z: k(s.z), s: s.s * (0.7 + r()), v: 0.4 + r() * 0.8 })); }, [s]), refs = useRef<(THREE.Sprite | null)[]>([]);
  // yakındaki bulut görüşü kapatmasın diye saydamlaşır
  useFrame(({ clock, camera }) => L.forEach((c, i) => { const q = refs.current[i]; if (!q) return; q.position.x = c.x + Math.sin(clock.elapsedTime * 0.02 * c.v + i) * 40; q.material.opacity = 0.6 * THREE.MathUtils.smoothstep(q.position.distanceTo(camera.position), 60, 150); q.visible = q.material.opacity > 0.01; }));
  return <>{L.map((c, i) => <sprite key={i} ref={(q) => { refs.current[i] = q; }} position={[c.x, c.y, c.z]} scale={[c.s, c.s * 0.34, 1]}><spriteMaterial map={tex} transparent depthWrite={false} fog={false} opacity={0.6} /></sprite>)}</>;
}
function Ziyaretciler({ yer, nav, J, tier }: { yer: Yer; nav: Nav; J: YerJson; tier: Tier }) {
  const L = useMemo(() => { const [a, b] = yer.insan ?? [4, 2]; return ziyaretciler(nav, yer.duraklar, [J.bas[0], J.bas[2], J.bas[1]], tier === 'low' ? [Math.ceil(a / 2), Math.ceil(b / 2)] : [a, b]); }, [yer, nav, J, tier]);
  return L.length ? <><hemisphereLight args={['#dfe9f2', '#8a7a64', 1.9]} /><directionalLight position={J.gunes} intensity={yer.kapali ? 0.6 : 2.1} color="#ffeccf" /><Insanlar kisiler={L} shadows={false} yer={(_k, x, z, y) => ziyaretciY(nav, x, z, y)} /></> : null;
}

/** Sıra: önce yürünen yer, o görününce uzak yapılar, ağaçlar ve insanlar */
function Sonra({ yakin, children }: { yakin: React.ReactNode; children: React.ReactNode }) {
  const [ac, setAc] = useState(false); return <><Suspense fallback={null}>{yakin}<Bitti f={setAc} /></Suspense>{ac && children}</>;
}
function Bitti({ f }: { f: (v: boolean) => void }) { const n = useRef(0); useFrame(() => { if (++n.current === 2) f(true); }); return null; }

export function YerDunya({ yer, J, nav, tier: simdi, canli, acildi }: { yer: Yer; J: YerJson; nav: Nav; tier: Tier; canli: { x: number; y: number; z: number }; acildi: () => void }) {
  // dokular başlangıç kalitesine göre seçilir: oyun sırasında kalite inince yeniden indirme olmaz
  const [tier] = useState(simdi), yakin = useMemo(() => ({ ...J, uzak: [] as string[] }), [J]), uzak = useMemo(() => ({ ...J, ...BOS_YER, uzak: J.uzak }), [J]); anizo.v = tier === 'high' ? 8 : tier === 'medium' ? 4 : 2;
  const h = yer.hava ?? { sis: '#d9e2e6', yakin: 120, uzak: 1400 }, g = J.gunes; useFrame(({ clock }) => { zaman.value = clock.elapsedTime; });
  return (
    <group>
      {yer.kapali ? <color attach="background" args={[yer.kapali]} /> : <Sky sunPosition={[g[0] * 1000, g[1] * 1000, g[2] * 1000]} turbidity={h.bulanik ?? 3.4} rayleigh={h.rayleigh ?? 1.1} mieCoefficient={0.005} mieDirectionalG={0.85} distance={4000} />}
      <SceneFog args={[yer.kapali ?? h.sis, h.yakin, h.uzak]} />
      {!yer.kapali && h.bulut !== false && simdi !== 'low' && <Clouds />}
      {yer.ufuk && <Sirtlar u={yer.ufuk} sis={h.sis} />}
      {yer.vadiSisi && <Sis s={yer.vadiSisi} />}
      <Sonra yakin={<><Yapilar id={yer.id} J={yakin} tier={tier} tabela={yer.tabela} /><Bitti f={acildi} />{yer.ek?.({ nav, canli })}</>}>
        {!!J.uzak.length && <Suspense fallback={null}><Yapilar id={yer.id} J={uzak} tier={tier} /></Suspense>}
        {J.serp && <Suspense fallback={null}><Serpme id={yer.id} tier={tier} /></Suspense>}
        <Ziyaretciler yer={yer} nav={nav} J={J} tier={tier} />
      </Sonra>
    </group>
  );
}
