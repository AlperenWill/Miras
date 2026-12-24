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

const PENCERE = 2.5, ALT_SINIR = 26, OLCEKLER = [0.75, 0.55];
/**
 * three.js her malzemenin gölgelendiricisini ilk çizimde tek tek bekler; zayıf bilgisayarda bu, sayfayı saniyelerce dondurur.
 * Yeni malzemeler burada topluca derlemeye verilir, hazır olana kadar çizilmez. Sahnenin geri kalanı ve sayfa çalışmaya devam eder.
 */
class Derleyici {
  private bekleyen = false; private kare = 0; private hedef = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
  /** `efekt`: sahne ekran yerine son işlem hedefine çiziliyor (gölgelendirici buna göre değişir) */
  tara(gl: WebGLRenderer, scene: Scene, camera: Camera, efekt: boolean) {
    if (this.bekleyen || gl.xr.isPresenting || (this.kare > 300 && this.kare % 20)) { this.kare++; return; }
    this.kare++;
    const O: Object3D[] = [], M = new Set<Material>(), P = gl.properties as unknown as { has(m: Material): boolean; get(m: Material): { currentProgram?: { isReady(): boolean } } };
    scene.traverseVisible((o) => { const m = (o as Mesh).material; if (!m) return; let yeni = false; for (const q of Array.isArray(m) ? m : [m]) if (q.visible && !(P.has(q) && P.get(q).currentProgram)) { M.add(q); yeni = true; } if (yeni) O.push(o); });
    if (M.size < 2) return;
    const liste = { traverse: (f: (o: Object3D) => void) => O.forEach(f), traverseVisible: () => {} } as unknown as Object3D, eski = gl.getRenderTarget();
    if (efekt) gl.setRenderTarget(this.hedef);
    try { gl.compile(liste, camera, scene); } catch { return; } finally { if (efekt) gl.setRenderTarget(eski); }
    this.bekleyen = true; M.forEach((m) => { m.visible = false; });
    // compileAsync kullanılmaz: beklerken bir malzeme silinirse (kalite değişimi) hata verip hiç bitmiyor, sahnenin yarısı görünmez kalıyordu
    const son = performance.now() + 12000, hazir = (m: Material) => { const p = P.has(m) ? P.get(m).currentProgram : undefined; return !p || p.isReady(); };
    const bak = () => { if (performance.now() < son && ![...M].every(hazir)) { setTimeout(bak, 30); return; } this.bekleyen = false; M.forEach((m) => { m.visible = true; }); }; setTimeout(bak, 30);
  }
  birak() { this.hedef.dispose(); }
}

/** `dpr`: oyunun kendi çözünürlük aralığı varsa */
export function Akici({ tier, indir, dpr }: { tier: Tier; indir: () => void; dpr?: number | [number, number] }) {
  const gl = useThree((s) => s.gl), dahili = useThree((s) => s.internal), derleyici = useMemo(() => new Derleyici(), []);
  useMemo(() => { if (tier === 'low') gl.capabilities.maxTextureSize = Math.min(gl.capabilities.maxTextureSize, 2048); }, [gl, tier]);
  useEffect(() => () => derleyici.birak(), [derleyici]);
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
