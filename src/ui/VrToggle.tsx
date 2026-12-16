import { useStore } from '../state/store';
import { useVrMode } from '../state/vrMode';
import { useDockLift } from './useDockLift';

/** Sol alttaki VR modu düğmesi. Telefonda alt panelin hemen üstünde durur. */
export function VrToggle() {
  const on = useVrMode((s) => s.on);
  const toggle = useVrMode((s) => s.toggle);
  const lift = useDockLift((r) => r.left < 190);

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
