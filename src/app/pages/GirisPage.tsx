import { Link } from 'react-router-dom';
import { Map } from 'lucide-react';
import { KayitFormu } from '../components/KayitFormu';
import { cikis, useGezgin } from '../lib/gezgin';

/** /giris — kullanıcı adıyla kayıt ve giriş; sonra aynı yerde hesap ve çıkış */
export default function GirisPage() {
  const benim = useGezgin();
  return (
    <div className="mx-auto max-w-md animate-fade-up lg:pt-10">
      <h1 className="break-words text-3xl font-semibold">{benim ? `Merhaba, ${benim}` : 'Gezginler arasına katıl'}</h1>
      {benim ? (
        <section className="card mt-6 p-5 sm:p-6" aria-label="Hesabın">
          <p>Gezdiğin yerler <Link to="/gezginler" className="font-medium text-brand underline">Gezginlerimiz</Link> listesine yazılıyor.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Link to="/harita" className="btn-primary h-11 px-4 text-sm"><Map size={16} aria-hidden /> Haritayı aç</Link><button type="button" onClick={cikis} className="btn-ghost h-11 px-4 text-sm">Çıkış yap</button></div>
        </section>) : <KayitFormu className="card mt-6 p-5 sm:p-6" />}
    </div>
  );
}
