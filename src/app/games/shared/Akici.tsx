/**
 * Akıcılık bekçisi: kare hızı düşükse önce pahalı efektleri kapatır, yetmezse çözünürlüğü indirir. Uygun kaliteyi cihaz için hatırlar, sonraki açılışta uygular.
 * Yalnız "Otomatik" kalitede çalışır. Yükleme takılmaları ve arka plandaki sekme sayılmaz. Canvas içinde: <Akici tier={tier} indir={indir} />
 * Ayrıca açılışı hızlandırır: gölgelendiricileri topluca ve paralel derletir (derleme), düşük kalitede 2048 pikselden büyük dokuları küçültür.
 */
import { useEffect, useMemo, useRef } from 'react';
import { DefaultLoadingManager, HalfFloatType, WebGLRenderTarget, type Camera, type Material, type Mesh, type Object3D, type Scene, type WebGLRenderer } from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { surumlu } from '../../dosya';
import { adaptive, dprFor, dprOlcekli, hafifSifirla, ogren, olcekKoy, olcekSimdi, useHafif, useSettings, type Tier } from './hud/settings';

// bütün oyunların yükleyicileri: dosya adresine sürüm ekle (bkz. dosya.ts)
DefaultLoadingManager.setURLModifier((a) => surumlu(a));

const PENCERE = 2.5, ALT_SINIR = 26, OLCEKLER = [0.75, 0.55], BIR_KAREDE = 4;
/**
 * three.js her malzemenin gölgelendiricisini ilk çizimde tek tek bekler; zayıf bilgisayarda bu, sayfayı saniyelerce dondurur.
 * Yeni malzemeler burada topluca derlemeye verilir, hazır olana kadar çizilmez. Bir grup beklerken yüklenenler ayrı grup olur; yoksa ilk çizimde bütün kuyruğu beklerler. Sahnenin geri kalanı ve sayfa çalışmaya devam eder.
 */
class Derleyici {
  private denendi = new WeakSet<Material>(); private sira: { O: Object3D[]; M: Set<Material> } | null = null; private acilacak: Material[] = []; private ilk = true; private bitti = false; private adim = BIR_KAREDE; private kare = 0; private hedef = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
  /** `efekt`: sahne ekran yerine son işlem hedefine çiziliyor (gölgelendirici buna göre değişir) */
  tara(gl: WebGLRenderer, scene: Scene, camera: Camera, efekt: boolean) {
    this.kare++;
    // hazır malzemeler karelere bölünerek açılır: hepsi birden açılırsa dokuların ve gölgelendiricilerin ilk kullanımı tek kareye yığılır. En çok 12 karede biter, uzarsa yapı yarım görünür
    this.acilacak.splice(0, gl.xr.isPresenting ? Infinity : this.adim).forEach((m) => { m.visible = true; });
    if (gl.xr.isPresenting) { this.siradakiniAc(gl); return; }
    if (this.sira) { const { O, M } = this.sira; this.sira = null; this.derle(gl, scene, camera, efekt, O, M); }
    if (this.kare > 300 && this.kare % 20) return;
    const O: Object3D[] = [], M = new Set<Material>(), P = gl.properties as unknown as { has(m: Material): boolean; get(m: Material): { currentProgram?: unknown } };
    scene.traverseVisible((o) => { const m = (o as Mesh).material; if (!m) return; let yeni = false; for (const q of Array.isArray(m) ? m : [m]) if (q.visible && !this.denendi.has(q) && !(P.has(q) && P.get(q).currentProgram)) { M.add(q); yeni = true; } if (yeni) O.push(o); });
    if (M.size < (this.kare > 300 ? 2 : 1)) return;
    // derleme bir sonraki karede: sis ve ışık etkilerle sonradan takılıyor, hemen derlenirse gölgelendirici bir kez daha ve bekleterek derlenir
    M.forEach((m) => { this.denendi.add(m); m.visible = false; }); this.sira = { O, M };
    if (this.ilk) gl.shadowMap.autoUpdate = false;   // gölge geçişinin kendi gölgelendiricisi de kuyruğun sonunu bekler
  }
  private derle(gl: WebGLRenderer, scene: Scene, camera: Camera, efekt: boolean, O: Object3D[], M: Set<Material>) {
    const P = gl.properties as unknown as { has(m: Material): boolean; get(m: Material): { currentProgram?: { isReady(): boolean } } }, ilk = this.ilk; this.ilk = false;
    const ac = () => { if (this.bitti) M.forEach((m) => { m.visible = true; }); else { this.acilacak.push(...M); this.adim = Math.max(BIR_KAREDE, Math.ceil(this.acilacak.length / 12)); } if (ilk) gl.shadowMap.autoUpdate = true; };
    const liste = { traverse: (f: (o: Object3D) => void) => O.forEach(f), traverseVisible: () => {} } as unknown as Object3D, eski = gl.getRenderTarget();
    if (efekt) gl.setRenderTarget(this.hedef);
    try { gl.compile(liste, camera, scene); } catch { ac(); return; } finally { if (efekt) gl.setRenderTarget(eski); }
    // compileAsync kullanılmaz: beklerken bir malzeme silinirse (kalite değişimi) hata verip hiç bitmiyor, sahnenin yarısı görünmez kalıyordu
    const son = performance.now() + 12000, hazir = (m: Material) => { const p = P.has(m) ? P.get(m).currentProgram : undefined; return !p || p.isReady(); };
    const bak = () => { if (performance.now() < son && ![...M].every(hazir)) setTimeout(bak, 30); else ac(); }; setTimeout(bak, 30);
  }
  /** Derlemeye verilmemiş grubu olduğu gibi açar (VR'a girişte ve oyundan çıkışta) */
  private siradakiniAc(gl: WebGLRenderer) { if (!this.sira) return; this.sira.M.forEach((m) => { m.visible = true; }); this.sira = null; if (this.ilk) { this.ilk = false; gl.shadowMap.autoUpdate = true; } }
  /** Oyundan çıkışta gizli malzeme bırakma: bazıları ortaktır, sonraki oyunda da görünmez kalırdı */
  birak(gl: WebGLRenderer) { this.bitti = true; this.siradakiniAc(gl); this.acilacak.splice(0).forEach((m) => { m.visible = true; }); this.hedef.dispose(); }
}

/** `dpr`: oyunun kendi çözünürlük aralığı varsa */
export function Akici({ tier, indir, dpr }: { tier: Tier; indir: () => void; dpr?: number | [number, number] }) {
  const gl = useThree((s) => s.gl), dahili = useThree((s) => s.internal), derleyici = useMemo(() => new Derleyici(), []);
  useMemo(() => { if (tier === 'low') gl.capabilities.maxTextureSize = Math.min(gl.capabilities.maxTextureSize, 2048); }, [gl, tier]);
  useEffect(() => () => derleyici.birak(gl), [derleyici, gl]);
  useFrame(({ scene, camera }) => derleyici.tara(gl, scene, camera, dahili.priority > 0));
  const secim = useSettings((s) => `${s.quality}${s.battery}`); useEffect(() => hafifSifirla, [secim]);
  const setDpr = useThree((s) => s.setDpr), S = useRef({ bekle: 5, t: 0, n: 0, kotu: 0 });
  useFrame((_, dt) => {
    const s = S.current; if (dt > 1 || document.hidden) { s.t = s.n = 0; return; }
    if (s.bekle > 0) { s.bekle -= dt; return; }
    s.t += dt; s.n++; if (s.t < PENCERE) return;
    const hiz = s.n / s.t; s.t = s.n = 0; if (hiz >= ALT_SINIR) { s.kotu = 0; return; }
    if (++s.kotu < 2 || !adaptive()) return;
    s.kotu = 0; s.bekle = 3;
    if (tier !== 'low' && !useHafif.getState().on) { ogren(tier === 'high' ? 'medium' : 'low', 1); indir(); return; }
    const o = OLCEKLER.find((v) => v < olcekSimdi() - 0.01); if (o) { olcekKoy(o); ogren('low', tier === 'low' ? o : 1); setDpr(dpr ? dprOlcekli(dpr) : dprFor(tier)); }
  });
  return null;
}
