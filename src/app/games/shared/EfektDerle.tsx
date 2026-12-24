/**
 * Son işlem geçişlerinin (gölge yumuşatma, ışıma, renk) gölgelendiricilerini önceden ve paralel derletir; hazır olana kadar efektli çizim bekler.
 * Yoksa three.js hepsini ilk karede tek tek bekler ve sayfa o sırada donar. Sahnenin malzemelerini Akici.tsx derletir.
 * Kullanım: <EffectComposer ref={efektRef}>…</EffectComposer><EfektDerle efekt={efektRef} />
 */
import { useLayoutEffect, type RefObject } from 'react';
import { BufferGeometry, Camera, Float32BufferAttribute, HalfFloatType, Material, Mesh, Scene, WebGLRenderTarget } from 'three';
import { useThree } from '@react-three/fiber';
import type { EffectComposer } from 'postprocessing';

const EN_COK = 8000;   // ms; bu sürede hazır olmazsa eskisi gibi çizilir

/** Geçişin içindeki tam ekran malzemeleri: doğrudan alan, dörtgenin malzemesi ya da alt geçiş (ışımanın bulanıklığı) */
function malzemeler(o: object, M: Set<Material>, derinlik = 0) {
  for (const v of Object.values(o)) {
    if (!v || typeof v !== 'object') continue;
    if (v instanceof Material) M.add(v); else if ((v as Mesh).material instanceof Material) M.add((v as Mesh).material as Material);
    else if (derinlik < 3 && (Array.isArray(v) || 'renderToScreen' in v || 'blendMode' in v)) malzemeler(v, M, derinlik + 1);
  }
}

export function EfektDerle({ efekt }: { efekt: RefObject<EffectComposer | null> }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera);
  useLayoutEffect(() => {   // useEffect ilk çizimden sonra çalışabiliyor, o zaman geç kalır
    const E = efekt.current; if (!E) return;
    const ciz = E.render; let saat = 0; const ac = () => { clearTimeout(saat); E.render = ciz; };
    E.render = () => {};
    saat = window.setTimeout(() => {   // geçişler kendi efektlerinde kurulur: bir sonraki turda hepsi hazırdır
      const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); geo.setAttribute('uv', new Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
      const hedef = new WebGLRenderTarget(1, 1, { type: HalfFloatType }), ekran = new Scene(), ara = new Scene(), kamera = new Camera(), eski = gl.getRenderTarget(), tum = new Set<Material>();
      for (const p of E.passes) { const M = new Set<Material>(); malzemeler(p, M); M.forEach((m) => { tum.add(m); (p.renderToScreen ? ekran : ara).add(new Mesh(geo, m)); }); }
      const son = performance.now() + EN_COK, P = gl.properties as unknown as { has(m: Material): boolean; get(m: Material): { currentProgram?: { isReady(): boolean } } };
      try { gl.setRenderTarget(null); gl.compile(ekran, kamera); gl.setRenderTarget(hedef); gl.compile(ara, kamera); } catch { ac(); return; } finally { gl.setRenderTarget(eski); hedef.dispose(); }
      const bak = () => { if (performance.now() < son && [...tum].some((m) => P.has(m) && P.get(m).currentProgram?.isReady() === false)) saat = window.setTimeout(bak, 30); else { geo.dispose(); ac(); } };
      bak();
    }, 0);
    return ac;
  }, [efekt, gl, scene, camera]);   // sahne ya da kamera değişince zincir yeniden kurulur
  return null;
}
