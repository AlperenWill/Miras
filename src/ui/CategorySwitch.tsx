import { useDockLift } from './useDockLift';

const CATEGORIES = [
  { id: 'tarih', label: 'Tarih', open: true },
  { id: 'kultur', label: 'Kültür', open: false },
  { id: 'populer', label: 'Popüler', open: false },
] as const;

/**
 * Sağ alttaki kategori seçici. Şimdilik yalnızca Tarih açık (tüm oyunlar tarih oyunu);
 * Kültür ve Popüler gri ve tıklanamaz, yanlarında açıklama yazısı yok.
 */
export function CategorySwitch() {
  // Alt panel sağ köşeye uzanıyorsa (telefon, dar pencere) seçici panelin üstüne çıkar.
  const lift = useDockLift((r) => r.right > window.innerWidth - 260);
  return (
    <div className="cat-switch" role="group" aria-label="Kategori" style={lift ? { bottom: `${lift + 8}px` } : undefined}>
      {CATEGORIES.map((c) => (
        <button key={c.id} type="button" className={c.open ? 'is-on' : ''} disabled={!c.open} aria-pressed={c.open}>
          {c.label}
        </button>
      ))}
    </div>
  );
}
