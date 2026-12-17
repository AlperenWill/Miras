import * as THREE from 'three';
import { HALL } from './interior';

/**
 * Prosedürel taş malzemesi: doku dosyası indirilmez (0 bayt). Standart PBR malzemenin shader'ına
 * dünya koordinatına bağlı gürültü ve taş sırası derzleri eklenir; aynı malzeme InstancedMesh ile
 * binlerce parçada paylaşılır. Dünya koordinatı kullanıldığı için UV açmaya da gerek kalmaz.
 */
type Variant = 'stone' | 'kilim' | 'grass' | 'paving' | 'hall' | 'mosaic' | 'tiger' | 'gallery' | 'redmarble' | 'pgranite';

const NOISE = /* glsl */ `
  varying vec3 vWPos;
  float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const BODY: Record<Variant, string> = {
  // traverten: iki oktav gürültü + yatay derzler
  stone: /* glsl */ `
    // traverten: iri, düzgün kesilmiş bloklar; blok başına ton farkı, yatay damar (traverten katmanları), ince gözenekler
    float rowH = 0.9, row = floor(vWPos.y / rowH), u = vWPos.x + vWPos.z;
    float off = h3(vec3(row, 7.0, 1.0)) * 3.0, bl = 2.0 + h3(vec3(row, 3.0, 5.0)) * 1.4;
    float bid = floor((u + off) / bl), tone = h3(vec3(bid, row, 11.0));
    diffuseColor.rgb *= (0.94 + 0.08 * tone) * mix(vec3(1.0), vec3(1.02, 1.0, 0.96), step(0.6, tone));
    float n = vnoise(vec3(u * 0.7, vWPos.y * 3.0, tone * 20.0)) * 0.5 + vnoise(vWPos * 1.3) * 0.5;
    diffuseColor.rgb *= 0.95 + 0.07 * smoothstep(0.3, 0.8, n);
    diffuseColor.rgb *= 1.0 - 0.14 * smoothstep(0.74, 0.86, vnoise(vWPos * 9.0)) - 0.08 * smoothstep(0.8, 0.9, vnoise(vWPos * 23.0));   // traverten gözenekleri
    float j = max(smoothstep(0.97, 1.0, abs(fract(vWPos.y / rowH) * 2.0 - 1.0)), smoothstep(0.988, 1.0, abs(fract((u + off) / bl) * 2.0 - 1.0)));
    diffuseColor.rgb *= 1.0 - 0.16 * j;
    // sahte ortam kapanması: zemine ve kaide tabanına yakın taş koyulaşır
    diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 3.2, min(abs(vWPos.y + 0.2), abs(vWPos.y - FLOORY))));
    // gece projektörü: emissive ışık taş dokusunu korur ve yukarı doğru söner
    totalEmissiveRadiance *= (0.65 + 0.55 * n) * (1.0 - 0.3 * j) * mix(1.3, 0.55, clamp((vWPos.y - 6.7) / 17.0, 0.0, 1.0));
  `,
  // İnönü'nün mezar taşı: cilalı pembe granit (koyu ve açık benekler)
  pgranite: /* glsl */ `
    float a = vnoise(vWPos * 90.0), b = vnoise(vWPos * 140.0 + 5.0), c = vnoise(vWPos * 4.0);
    vec3 col = mix(vec3(0.84, 0.56, 0.50), vec3(0.93, 0.68, 0.62), c);
    col = mix(col, vec3(0.22, 0.16, 0.15), smoothstep(0.76, 0.84, a) * 0.7);
    col = mix(col, vec3(0.95, 0.90, 0.86), smoothstep(0.78, 0.86, b) * 0.6);
    diffuseColor.rgb = col;
  `,
  // Tören Meydanı: açık traverten zemin, içte dikdörtgen bordür ve soluk kilim desenleri
  kilim: /* glsl */ `
    // fotoğraflardaki gibi: açık krem-gri küçük kare taşlar (1,2 m), ince gri derz; her 4 taşta bir koyu küçük haç/X kakma
    vec2 c = vWPos.xz / 1.2, id = floor(c), f = fract(c) - 0.5;
    float pick = h3(vec3(id, 1.0));
    vec3 cream = vec3(0.88, 0.85, 0.79), black = vec3(0.30, 0.29, 0.28);
    vec3 col = cream * (0.94 + 0.1 * pick);
    float inside = step(abs(vWPos.x), 52.0) * step(abs(vWPos.z), 30.0);
    col *= 1.0 - 0.28 * step(0.47, max(abs(f.x), abs(f.y)));                    // derz
    vec2 cc = vWPos.xz / 4.8 - 0.5, cf = fract(cc) - 0.5;                        // taş köşelerine oturan motifler
    vec2 ca = abs(cf) * 4.8;
    float xm = step(abs(ca.x - ca.y), 0.09) * step(ca.x + ca.y, 0.9);            // küçük X
    float pl = step(min(ca.x, ca.y), 0.07) * step(max(ca.x, ca.y), 0.42);         // küçük haç
    col = mix(col, black, inside * clamp(mod(floor(cc.x) + floor(cc.y), 2.0) < 0.5 ? xm : pl, 0.0, 1.0) * 0.75);
    // meydan ortasında büyük kilim madalyonu: çift çerçeve, iç içe baklavalar, kilim kancaları
    vec2 q = abs(vWPos.xz); float med = max(q.x, q.y), dm = q.x + q.y;
    vec3 mr = vec3(0.48, 0.11, 0.09), mb = vec3(0.12, 0.11, 0.11);
    col = mix(col, cream, step(med, 9.0));
    col = mix(col, mr, step(abs(med - 8.6), 0.35));
    col = mix(col, mb, step(abs(med - 7.7), 0.14));
    col = mix(col, mr, step(dm, 6.2) * step(4.9, dm));
    col = mix(col, mb, step(abs(dm - 3.7), 0.22));
    col = mix(col, mr, step(dm, 2.1));
    col = mix(col, cream, step(dm, 0.8));
    col = mix(col, mb, clamp(step(abs(q.x - 4.4), 0.3) * step(q.y, 1.1) + step(abs(q.y - 4.4), 0.3) * step(q.x, 1.1), 0.0, 1.0) * step(med, 7.0));
    col = mix(col, mb, step(abs(q.x - 6.6), 0.25) * step(abs(q.y - 6.6), 0.25));   // köşe motifleri
    float border = max(abs(vWPos.x) - 54.0, abs(vWPos.z) - 32.0);
    col = mix(col, vec3(0.62, 0.55, 0.45), step(0.0, border) * step(border, 1.2));
    diffuseColor.rgb = col * (0.93 + 0.1 * vnoise(vWPos * 1.7));
  `,
  // Şeref Holü zemini (fotoğraflara göre): iri düzensiz levhalar halinde parlak kırmızı-kahve breş mermer, beyaz damar, gri lekeler;
  // yan kenarlarda boyuna siyah / kırmızı şeritler, krem çizgiler. (orta hol z ±8)
  hall: /* glsl */ `
    vec3 black = vec3(0.05, 0.05, 0.06), cream = vec3(0.86, 0.80, 0.68);
    float az = abs(vWPos.z);
    vec2 sl = vec2(vWPos.x / 2.6, vWPos.z / 1.7); float row = floor(sl.y); sl.x += h3(vec3(row, 1.0, 2.0)) * 5.0;
    vec2 sid = vec2(floor(sl.x), row); float pk = h3(vec3(sid, 3.0)), pk2 = h3(vec3(sid, 9.0));
    vec3 col = mix(vec3(0.34, 0.10, 0.08), vec3(0.52, 0.20, 0.17), pk);
    col = mix(col, vec3(0.40, 0.15, 0.14), step(0.7, pk2) * 0.7);
    col = mix(col, vec3(0.30, 0.26, 0.26), step(0.95, pk) * 0.8);                 // seyrek gri levhalar
    float cl = vnoise(vWPos * vec3(0.9, 0.9, 0.9)) * 0.6 + vnoise(vWPos * 3.1) * 0.4;
    col *= 0.78 + 0.5 * cl;
    float vein = smoothstep(0.02, 0.0, abs(vnoise(vWPos * vec3(0.7, 3.0, 0.7) + pk * 9.0) - 0.5));
    col = mix(col, vec3(0.80, 0.70, 0.66), vein * 0.28);                          // beyaz damar
    vec2 jf = abs(fract(sl) - 0.5); col *= 1.0 - 0.45 * smoothstep(0.485, 0.5, max(jf.x, jf.y * 0.99));  // levha derzi
    // kenar şeritleri
    float bz = az - 5.4, band = floor(bz / 0.62);
    float inBand = step(0.0, bz) * step(az, 7.6);
    vec3 bc = mod(band, 2.0) < 0.5 ? black : col * 0.9;
    col = mix(col, bc, inBand);
    col = mix(col, cream, inBand * step(0.57, fract(bz / 0.62)) * 0.9 * step(0.0, bz));
    col = mix(col, black, step(7.6, az) * step(az, 8.1));
    col *= 0.85;
    // girişte siyah-krem küçük haç kakmalar (orta hol, her 16 m'de bir)
    vec2 cx = vec2(mod(vWPos.x, 16.0) - 8.0, vWPos.z * 1.0); float cr = step(max(abs(cx.x), abs(cx.y)), 0.45) * step(min(abs(cx.x), abs(cx.y)), 0.14);
    col = mix(col, black, cr * step(az, 3.0) * 0.9);
    col = mix(col, cream, step(max(abs(cx.x), abs(cx.y)), 0.14) * step(az, 3.0) * 0.9);
    diffuseColor.rgb = col;
  `,
  // Yan galerilerin zemini: krem mermer, bölmeler arası siyah şerit ve koç boynuzu (bölme = 49,55 / 9 m)
  gallery: /* glsl */ `
    vec3 cream = vec3(0.86, 0.81, 0.71), black = vec3(0.08, 0.08, 0.09), red = vec3(0.52, 0.14, 0.12);
    float bx = fract((vWPos.x - BAY0) / BAYW), ex = min(bx, 1.0 - bx) * BAYW;
    vec3 col = cream;
    col = mix(col, black, step(ex, 0.45));
    vec2 c = vec2((bx - 0.5) * BAYW, abs(vWPos.z) - 14.35) / 3.0;
    float d = abs(c.x) + abs(c.y);
    col = mix(col, black, step(abs(d - 0.36), 0.035));
    col = mix(col, red, step(d, 0.16));
    vec2 g = abs(fract(vWPos.xz / 1.2) - 0.5);
    col *= 1.0 - 0.06 * step(0.48, max(g.x, g.y));
    col *= 0.9 + 0.16 * vnoise(vWPos * 1.1);
    diffuseColor.rgb = col;
  `,
  // Hol duvarı: iri, parlatılmış koyu gri-yeşil mermer levhalar; bulutlu zemin, ağ gibi beyaz damarlar, ince derz
  tiger: /* glsl */ `
    float y = vWPos.y - FLOORY, u = vWPos.x + vWPos.z;
    vec2 sl = vec2(u / 1.3, y / 2.2), sid = floor(sl);
    float tone = h3(vec3(sid, 7.0));
    vec3 col = mix(vec3(0.09, 0.12, 0.12), vec3(0.17, 0.21, 0.21), tone);
    col *= 0.8 + 0.35 * (vnoise(vWPos * 0.9 + tone * 7.0) * 0.6 + vnoise(vWPos * 3.5) * 0.4);
    float v1 = abs(vnoise(vec3(u * 1.4, y * 1.1, tone * 13.0) + vnoise(vWPos * 1.7) * 1.6) - 0.5);
    float v2 = abs(vnoise(vec3(u * 3.2, y * 2.6, tone * 5.0 + 3.0)) - 0.5);
    col = mix(col, vec3(0.72, 0.75, 0.73), clamp(smoothstep(0.012, 0.0, v1) * 0.6 + smoothstep(0.006, 0.0, v2) * 0.3, 0.0, 1.0));
    vec2 jf = abs(fract(sl) - 0.5); col *= 1.0 - 0.35 * smoothstep(0.492, 0.5, max(jf.x, jf.y));
    col = mix(col, vec3(0.80, 0.76, 0.66), step(y, 0.3) * step(-0.5, y));              // krem süpürgelik
    diffuseColor.rgb = col;
  `,
  // Şeref Holü tavanı: kilim motifli altın mozaik
  mosaic: /* glsl */ `
    // kahve-altın kirişli tavan; kırmızı zemin üzerinde krem rozet ve baklava (16. yy. kilim motifi)
    vec2 c = vWPos.xz / 2.4, f = fract(c) - 0.5;
    float d = abs(f.x) + abs(f.y);
    vec3 gold = vec3(0.78, 0.55, 0.16), brown = vec3(0.34, 0.20, 0.09), red = vec3(0.58, 0.13, 0.11);
    vec3 col = mix(brown, gold, 0.55 + 0.4 * vnoise(vWPos * 0.8));
    col = mix(col, red, step(d, 0.40) * step(0.14, d));
    col = mix(col, vec3(0.88, 0.80, 0.62), step(abs(d - 0.28), 0.025));
    col = mix(col, vec3(0.16, 0.27, 0.46), step(d, 0.12));                     // lacivert göbek (kilim)
    col = mix(col, vec3(0.88, 0.80, 0.62), step(d, 0.04));
    col = mix(col, vec3(0.20, 0.42, 0.40), step(abs(d - 0.44), 0.012));          // ince yeşil kontur
    col = mix(col, brown, step(0.47, max(abs(f.x), abs(f.y))));
    float t = h3(vec3(floor(vWPos.xz * 6.0), 5.0));
    diffuseColor.rgb = col * (0.82 + 0.3 * t);
    totalEmissiveRadiance = diffuseColor.rgb * 0.1;
  `,
  // sembolik lahit: tek parça kırmızı mermer — koyu şarap kırmızısı, kahve bulutlar, ince beyaz damar
  redmarble: /* glsl */ `
    float cl = vnoise(vWPos * 0.9) * 0.55 + vnoise(vWPos * 3.2) * 0.3 + vnoise(vWPos * 9.0) * 0.15;
    vec3 col = mix(vec3(0.36, 0.09, 0.08), vec3(0.62, 0.22, 0.18), cl);
    float vein = smoothstep(0.012, 0.0, abs(vnoise(vWPos * vec3(2.4, 5.5, 2.4) + vnoise(vWPos * 0.9) * 3.0) - 0.5));
    col = mix(col, vec3(0.85, 0.74, 0.68), vein * 0.4);
    diffuseColor.rgb = col;
  `,
  grass: /* glsl */ `
    float n = vnoise(vWPos * 0.05) * 0.55 + vnoise(vWPos * 0.6) * 0.3 + vnoise(vWPos * 4.0) * 0.15;
    diffuseColor.rgb *= 0.7 + 0.55 * n;
  `,
  // Aslanlı Yol: aralarında boşluk bırakılmış taş döşeme
  paving: /* glsl */ `
    vec2 g = abs(fract(vWPos.xz / vec2(1.6, 1.1) + vec2(floor(vWPos.z / 1.1) * 0.5, 0.0)) - 0.5);
    float joint = step(0.455, max(g.x, g.y));
    diffuseColor.rgb *= (0.86 + 0.22 * vnoise(vWPos * 1.3)) * (1.0 - 0.38 * joint);
  `,
};

/** Gölgelendiricilere gömülen sabitler (hol zemini ve duvar kuşağı için) */
export const SHADER_CONST = { FLOORY: HALL.floorY, BAY0: HALL.x0, BAYW: (HALL.x1 - HALL.x0) / HALL.bays };
/** Gerçek fotoğraf dokuları (Poly Haven, CC0). Dünya koordinatından üç yönlü (triplanar) örneklenir: UV gerekmez. */
// avg: renk dokusunun ölçülmüş lineer RGB ortalaması; bölününce yalnızca desen kalır, renk malzemeden gelir. bump: normal haritası gücü
type Photo = { file: string; scale: number; avg: string; mix: number; bump: number };
const PHOTO: Partial<Record<Variant, Photo>> = {
  paving: { file: 'rectangular_paving', scale: 0.14, avg: '0.218, 0.152, 0.092', mix: 0.7, bump: 1 },
  grass: { file: 'leafy_grass', scale: 0.05, avg: '0.324, 0.237, 0.104', mix: 0.8, bump: 1 },
};
const texCache: Record<string, THREE.Texture> = {};
function photoTexture(file: string, color = true) {
  if (texCache[file]) return texCache[file];
  const t = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}anitkabir/${file}`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8;
  return (texCache[file] = t);
}
const TRIPLANAR = /* glsl */ `
  uniform sampler2D uPhoto, uNor, uRough; varying vec3 vWNrm;
  vec3 triW(vec3 n){ vec3 w = pow(abs(n), vec3(4.0)); return w / (w.x + w.y + w.z); }
  vec3 triTex(sampler2D t, vec3 p, vec3 n, float s){
    vec3 w = triW(n);
    return texture2D(t, p.zy * s).rgb * w.x + texture2D(t, p.xz * s).rgb * w.y + texture2D(t, p.xy * s).rgb * w.z;
  }
  // üç yönlü normal haritası (whiteout karışımı): dünya uzayında kabartmalı yüzey normali
  vec3 triNor(vec3 p, vec3 n, float s, float k){
    vec3 w = triW(n);
    vec3 tx = texture2D(uNor, p.zy * s).xyz * 2.0 - 1.0, ty = texture2D(uNor, p.xz * s).xyz * 2.0 - 1.0, tz = texture2D(uNor, p.xy * s).xyz * 2.0 - 1.0;
    tx = vec3(tx.xy * k + n.zy, abs(tx.z) * n.x); ty = vec3(ty.xy * k + n.xz, abs(ty.z) * n.y); tz = vec3(tz.xy * k + n.xy, abs(tz.z) * n.z);
    return normalize(tx.zyx * w.x + ty.xzy * w.y + tz.xyz * w.z);
  }
`;
export function proceduralMaterial(variant: Variant, color: THREE.ColorRepresentation, opts: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...opts });
  const ph = PHOTO[variant];
  m.onBeforeCompile = (shader) => {
    if (ph) Object.assign(shader.uniforms, {
      uPhoto: { value: photoTexture(ph.file + '_Diffuse.jpg') },
      uNor: { value: photoTexture(ph.file + '_nor_gl.jpg', false) },
      uRough: { value: photoTexture(ph.file + '_Rough.jpg', false) },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;' + (ph ? '\nvarying vec3 vWNrm;' : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
        ${ph ? `vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wn = mat3(instanceMatrix) * wn;
        #endif
        vWNrm = normalize(mat3(modelMatrix) * wn);` : ''}
        vec4 wp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        vWPos = (modelMatrix * wp).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOISE + (ph ? TRIPLANAR : ''))
            .replace('#include <color_fragment>', '#include <color_fragment>\n' + (ph ? `vec3 phc = triTex(uPhoto, vWPos, normalize(vWNrm), ${ph.scale.toFixed(3)});
        diffuseColor.rgb *= mix(vec3(1.0), phc / vec3(${ph.avg}), ${ph.mix.toFixed(2)});
        ` : '') + BODY[variant].replace(/FLOORY/g, SHADER_CONST.FLOORY.toFixed(3)).replace(/BAY0/g, SHADER_CONST.BAY0.toFixed(3)).replace(/BAYW/g, SHADER_CONST.BAYW.toFixed(3)));
    if (ph) shader.fragmentShader = shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor * (0.55 + 0.9 * triTex(uRough, vWPos, normalize(vWNrm), ${ph.scale.toFixed(3)}).g), 0.05, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize((viewMatrix * vec4(triNor(vWPos, normalize(vWNrm), ${ph.scale.toFixed(3)}, ${ph.bump.toFixed(2)}), 0.0)).xyz);`);
  };
  m.customProgramCacheKey = () => 'anitkabir-' + variant;
  return m;
}

/** Sahnedeki tüm malzemeler tek yerde: az sayıda malzeme = az shader programı ve az durum değişimi */
export function createMaterials() {
  return {
    travertine: proceduralMaterial('stone', '#dcc8a8', { roughness: 0.78 }),
    travertineLight: proceduralMaterial('stone', '#eadcc4', { roughness: 0.75 }),
    travertineDark: proceduralMaterial('stone', '#c4ad8a', { roughness: 0.8 }),
    // sütunların arkasındaki gölgeli revak duvarı (fotoğraflardaki derin koyu aralıklar)
    portico: proceduralMaterial('stone', '#8a765c', { roughness: 0.85 }),
    // açık revak taşı: gölgede kalan iç yüzlere zeminden yansıyan sıcak ışık (sabit hafif öz ışık)
    revak: proceduralMaterial('stone', '#ecdfc8', { roughness: 0.75, emissive: '#5a4630', emissiveIntensity: 0.55 }),
    kilim: proceduralMaterial('kilim', '#ffffff', { roughness: 0.8 }),
    paving: proceduralMaterial('paving', '#d9ccb0'),
    grass: proceduralMaterial('grass', '#6f8a4a', { roughness: 1 }),
    roof: new THREE.MeshStandardMaterial({ color: '#b9a888', roughness: 0.85 }),
    bronze: new THREE.MeshStandardMaterial({ color: '#2e2620', roughness: 0.38, metalness: 0.7 }),
    gold: new THREE.MeshStandardMaterial({ color: '#c9a23f', roughness: 0.55, metalness: 0.15 }),
    dark: new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 1 }),
    marble: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.5 }),
    redMarble: proceduralMaterial('redmarble', '#ffffff', { roughness: 0.2 }),
    granite: proceduralMaterial('stone', '#cdc9c3', { roughness: 0.35 }),
    pinkGranite: proceduralMaterial('pgranite', '#ffffff', { roughness: 0.3 }),
    tombWhite: new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: 0.6, emissive: '#fff8ee', emissiveIntensity: 0.12 }),
    brass: new THREE.MeshStandardMaterial({ color: '#c8a24a', roughness: 0.3, metalness: 0.85 }),
    rope: new THREE.MeshStandardMaterial({ color: '#7a1424', roughness: 0.8 }),
    ironBlack: new THREE.MeshStandardMaterial({ color: '#15151a', roughness: 0.55, metalness: 0.6 }),
    // aslan taşı: açık krem kalker, ince gözenek; yele pullu kabartma; ağız ve göz oyukları koyu
    lion: new THREE.MeshStandardMaterial({ vertexColors: true, color: '#efe7d8', roughness: 0.82, map: lionTex('stone'), bumpMap: lionTex('stoneBump'), bumpScale: 1.2, emissive: '#4a4234', emissiveIntensity: 0.22 }),
    lionMane: new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ece3d2', roughness: 0.86, map: lionTex('mane'), bumpMap: lionTex('maneBump'), bumpScale: 4, emissive: '#4a4234', emissiveIntensity: 0.22 }),
    lionDark: new THREE.MeshStandardMaterial({ color: '#4a4136', roughness: 0.95 }),
    treeDark: new THREE.MeshStandardMaterial({ color: '#3e5c38', roughness: 1, flatShading: true }),
    treeLight: new THREE.MeshStandardMaterial({ color: '#6f8f4e', roughness: 1, flatShading: true }),
    trunk: new THREE.MeshStandardMaterial({ color: '#5a4634', roughness: 1 }),
    steel: new THREE.MeshStandardMaterial({ color: '#d9dde0', roughness: 0.35, metalness: 0.8 }),
    flame: new THREE.MeshBasicMaterial({ color: '#ffb347' }),
    roofMetal: new THREE.MeshStandardMaterial({ color: '#8d99a4', roughness: 0.55, metalness: 0.35 }),
    asphalt: new THREE.MeshStandardMaterial({ color: '#77777a', roughness: 1 }),
    hallFloor: proceduralMaterial('hall', '#ffffff', { roughness: 0.14 }),
    mosaic: proceduralMaterial('mosaic', '#ffffff', { roughness: 0.5 }),
    hallWall: proceduralMaterial('stone', '#eee6d6', { roughness: 0.6 }),
    tiger: proceduralMaterial('tiger', '#ffffff', { roughness: 0.18 }),
    gallery: proceduralMaterial('gallery', '#ffffff', { roughness: 0.35 }),
    whiteMarble: new THREE.MeshStandardMaterial({ color: '#f1ede4', roughness: 0.3 }),
    glass: new THREE.MeshStandardMaterial({ color: '#cfe0e6', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false }),
    plaster: proceduralMaterial('stone', '#e9e2d4', { roughness: 0.9 }),
    museumFloor: proceduralMaterial('paving', '#b9ad98', { roughness: 0.5 }),
    // gündüz sönük, gece parlayan yüzeyler (ışık hesabı gerektirmez)
    bulb: new THREE.MeshBasicMaterial({ color: '#b9b4a6' }),
    windowGlow: new THREE.MeshBasicMaterial({ color: '#2a2622' }),
    hallWindow: new THREE.MeshBasicMaterial({ color: '#dfeaf2' }),
  };
}
export type Materials = ReturnType<typeof createMaterials>;

/**
 * Gece modu: mozole projektörle aydınlanmış gibi parlar (emissive; ek ışık maliyeti yok),
 * lambalar, pencereler ve galeriler yanar.
 */
export function applyNight(m: Materials, night: boolean) {
  for (const mat of [m.travertineLight, m.marble]) { mat.emissive.set(night ? '#ffcf8a' : '#000000'); mat.emissiveIntensity = night ? 0.34 : 0; }
  m.travertine.emissive.set(night ? '#ffb86a' : '#000000'); m.travertine.emissiveIntensity = night ? 0.12 : 0;
  m.kilim.emissive.set(night ? '#ffc98a' : '#000000'); m.kilim.emissiveIntensity = night ? 0.1 : 0;
  m.gold.emissive.set(night ? '#c98a2a' : '#000000'); m.gold.emissiveIntensity = night ? 0.6 : 0;
  for (const mat of [m.lion, m.lionMane]) mat.emissiveIntensity = night ? 0.1 : 0.22;
  m.revak.emissive.set(night ? '#ffcf8a' : '#5a4630'); m.revak.emissiveIntensity = night ? 0.3 : 0.55;
  m.hallWall.emissive.set('#ffd9a0'); m.hallWall.emissiveIntensity = night ? 0.3 : 0.03;
  m.bulb.color.set(night ? '#fff0c2' : '#b9b4a6');
  m.windowGlow.color.set(night ? '#ffc56e' : '#2a2622');
  m.hallWindow.color.set(night ? '#1b2440' : '#dfeaf2');
}

/** Aslan dokuları (tek sefer üretilir): taş gözenekleri ve yelenin balık pulu biçimli tutamları */
const _lion: Record<string, THREE.CanvasTexture> = {};
function lionTex(kind: 'stone' | 'stoneBump' | 'mane' | 'maneBump') {
  if (_lion[kind]) return _lion[kind];
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d')!, bump = kind.endsWith('Bump');
  let seed = kind.startsWith('mane') ? 7 : 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  if (kind.startsWith('stone')) {
    g.fillStyle = bump ? '#808080' : '#f4efe6'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 2600; i++) {   // gözenekler ve hafif lekeler
      const x = rnd() * N, y = rnd() * N, r = rnd() < 0.9 ? 0.6 + rnd() * 1.6 : 3 + rnd() * 6, big = r > 3;
      g.fillStyle = bump ? `rgba(30,30,30,${big ? 0.12 : 0.6})` : big ? 'rgba(200,185,160,0.10)' : 'rgba(150,135,110,0.45)';
      g.beginPath(); g.ellipse(x, y, r * (1 + rnd()), r, rnd() * 3, 0, 7); g.fill();
    }
  } else {
    // sıra sıra, yarım sıra kaydırılmış pul biçimli tutamlar: üstte açık, alt kenarda derin oluk
    g.fillStyle = bump ? '#9a9a9a' : '#efe7d8'; g.fillRect(0, 0, N, N);
    const cols = 8, rows = 8, w = N / cols, h = N / rows;
    for (let r = -1; r <= rows; r++) for (let k = -1; k <= cols; k++) {
      const x = k * w + (r % 2 ? w / 2 : 0) + w / 2, y = r * h;
      const grd = g.createLinearGradient(0, y, 0, y + h * 1.1);
      grd.addColorStop(0, bump ? '#f0f0f0' : '#f7f1e6'); grd.addColorStop(0.7, bump ? '#a0a0a0' : '#e6dccb'); grd.addColorStop(1, bump ? '#303030' : '#a89a84');
      g.fillStyle = grd; g.beginPath();
      g.moveTo(x - w * 0.52, y); g.quadraticCurveTo(x - w * 0.5, y + h * 0.95, x, y + h * 1.12); g.quadraticCurveTo(x + w * 0.5, y + h * 0.95, x + w * 0.52, y); g.closePath(); g.fill();
      g.strokeStyle = bump ? 'rgba(20,20,20,0.9)' : 'rgba(110,98,80,0.55)'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = bump ? 'rgba(60,60,60,0.5)' : 'rgba(140,128,108,0.3)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y + h * 0.15); g.lineTo(x, y + h * 0.85); g.stroke();   // tutam ortasındaki çizgi
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  if (!bump) t.colorSpace = THREE.SRGBColorSpace;
  if (!kind.startsWith('mane')) t.repeat.set(2, 2);   // yele UV'si zaten metre ölçekli (1,28 m = 8 pul)
  return (_lion[kind] = t);
}

let _flag: THREE.CanvasTexture | null = null;
/** Türk bayrağı (canvas ile çizilir; ay ve yıldız resmî oranlara yakın; ince kumaş dokuması) */
export function flagTexture() {
  if (_flag) return _flag;
  const c = document.createElement('canvas'); c.width = 900; c.height = 600;
  const g = c.getContext('2d')!; const G = 600;
  g.fillStyle = '#E30A17'; g.fillRect(0, 0, 900, 600);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0.5 * G, 300, 0.25 * G, 0, 7); g.fill();
  g.fillStyle = '#E30A17'; g.beginPath(); g.arc(0.5625 * G, 300, 0.2 * G, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath();
  const cx = 0.8475 * G - 0.125 * G + 0.02 * G, r = 0.125 * G;
  for (let i = 0; i < 10; i++) { const a = Math.PI + (i * Math.PI) / 5, rr = i % 2 ? r * 0.382 : r; g.lineTo(cx + Math.cos(a) * rr, 300 + Math.sin(a) * rr); }
  g.closePath(); g.fill();
  g.globalAlpha = 0.07; g.fillStyle = '#000';
  for (let y = 0; y < 600; y += 3) g.fillRect(0, y, 900, 1);
  for (let x = 0; x < 900; x += 3) g.fillRect(x, 0, 1, 600);
  _flag = new THREE.CanvasTexture(c); _flag.colorSpace = THREE.SRGBColorSpace; _flag.anisotropy = 8; return _flag;
}
