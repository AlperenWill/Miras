import { Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';

const BalikligolGame = lazy(() => import('../games/balikligol/BalikligolGame'));

/** /oyun/balikligol — bağımsız oyun; kodu ayrı bir parça olarak yalnızca bu sayfada indirilir */
export default function BalikligolPage() {
  const navigate = useNavigate();
  return (
    <Suspense fallback={<div className="fixed inset-0 grid place-items-center bg-[#e8e4d9] text-slate-700" role="status">Balıklıgöl'e gidiliyor…</div>}>
      <BalikligolGame onExit={() => navigate('/harita')} />
    </Suspense>
  );
}
