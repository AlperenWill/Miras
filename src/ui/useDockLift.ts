import { useEffect, useState } from 'react';

/**
 * Alt panel (.dock) düğmenin altına giriyorsa düğmenin ne kadar yukarı çıkması gerektiğini verir.
 * `overlaps` panelin dikdörtgenine bakıp çakışma olup olmadığını söyler.
 */
export function useDockLift(overlaps: (r: DOMRect) => boolean) {
  const [lift, setLift] = useState(0);
  useEffect(() => {
    let ro: ResizeObserver | null = null;
    let seen: Element | null = null;
    const fit = () => {
      const dock = document.querySelector('.dock');
      if (!dock) return setLift(0);
      const r = dock.getBoundingClientRect();
      setLift(overlaps(r) ? window.innerHeight - r.top : 0);
    };
    const watch = () => {
      const dock = document.querySelector('.dock');
      if (dock !== seen) { ro?.disconnect(); seen = dock; if (dock) { ro = new ResizeObserver(fit); ro.observe(dock); } }
      fit();
    };
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(document.querySelector('.ui') ?? document.body, { childList: true });
    window.addEventListener('resize', fit);
    return () => { ro?.disconnect(); mo.disconnect(); window.removeEventListener('resize', fit); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return lift;
}
