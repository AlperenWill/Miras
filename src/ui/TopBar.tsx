import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { useStore } from '../state/store';
import { REGION_BY_ID, displayProvince } from '../data/regions';

export function TopBar() {
  const { level, region, province, site } = useStore();
  const muted = useStore((s) => s.muted);
  const st = useStore.getState();

  const crumbs: { label: string; onClick?: () => void }[] = [{ label: 'Türkiye', onClick: level !== 'country' ? st.goHome : undefined }];
  if (region) crumbs.push({ label: REGION_BY_ID[region].name, onClick: level !== 'region' ? () => st.selectRegion(region) : undefined });
  if (province) crumbs.push({ label: displayProvince(province), onClick: level === 'site' ? () => st.selectProvince(province) : undefined });
  if (site) crumbs.push({ label: site.name });

  return (
    <header className="topbar">
      <nav className="crumbs glass" aria-label="Konum">
        {level !== 'country' && (
          <button className="icon-btn" onClick={st.back} aria-label="Bir üst seviyeye dön (Esc)"><ArrowLeft size={18} strokeWidth={1.75} /></button>
        )}
        <ol>
          {crumbs.map((c, i) => (
            <li key={i}>
              {c.onClick ? <button onClick={c.onClick}>{c.label}</button> : <span aria-current="location">{c.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <div className="actions">
        <button className="icon-btn glass" onClick={st.toggleMute} aria-pressed={!muted} aria-label={muted ? 'Ambiyans sesini aç' : 'Ambiyans sesini kapat'}>
          {muted ? <VolumeX size={18} strokeWidth={1.75} /> : <Volume2 size={18} strokeWidth={1.75} />}
        </button>
      </div>
    </header>
  );
}
