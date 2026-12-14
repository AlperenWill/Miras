import { useEffect, useState } from 'react';
import { useStore } from '../state/store';
import { useVrMode } from '../state/vrMode';

/** Sol alttaki VR modu düğmesi. Telefonda alt panelin hemen üstünde durur. */
export function VrToggle() {
  const on = useVrMode((s) => s.on);
  const toggle = useVrMode((s) => s.toggle);
  const [lift, setLift] = useState(0);

  useEffect(() => {
    let ro: ResizeObserver | null = null;
    let seen: Element | null = null;
    // Alt panel düğmenin altına giriyorsa (telefon, dar pencere) düğme panelin üstüne çıkar.
    const fit = () => {
      const dock = document.querySelector('.dock');
      if (!dock) return setLift(0);
      const r = dock.getBoundingClientRect();
      setLift(r.left < 190 ? window.innerHeight - r.top : 0);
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
  }, []);

  return (
    <button
      className={`vr-toggle${on ? ' is-on' : ''}`}
      style={lift ? { bottom: `${lift + 8}px` } : undefined}
      aria-pressed={on}
      title={on ? 'VR modunu kapat: tüm oyunlar' : 'VR modu: yalnızca VR oyunları'}
      onClick={() => { toggle(); useStore.getState().goHome(); }}
    >
      🥽 {on ? 'VR modu açık' : 'VR modu'}
    </button>
  );
}
