import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { NORMAL_PLAYABLES, PLAYABLES } from '../../data/playables';
import { OKUL } from '../lib/okul';

const YER = NORMAL_PLAYABLES.length, IL = new Set(NORMAL_PLAYABLES.map((p) => p.province)).size, VR = new Set(PLAYABLES.filter((p) => p.vr).map((p) => p.id.replace(/-vr$/, ''))).size;

/** İlk kullanım tarihine göre sıralı; tarihler proje kayıtlarından */
const ARACLAR: [ad: string, is: string, surum: string, tarih: string][] = [
  ['GitHub', 'kod deposu', 'bulut', '9 Kasım 2026'],
  ['TypeScript', 'programlama dili', '5.6.3', '11 Kasım 2026'],
  ['React', 'arayüz', '18.3.1', '11 Kasım 2026'],
  ['Three.js', '3B grafik', '0.169', '11 Kasım 2026'],
  ['React Three Fiber / Drei', '3B sahneler', '8.17.10 / 9.114.0', '11 Kasım 2026'],
  ['Zustand', 'oyun durumu', '4.5.5', '11 Kasım 2026'],
  ['Vite', 'derleme', '5.4.10', '11 Kasım 2026'],
  ['Vitest', 'otomatik test', '2.1.4', '11 Kasım 2026'],
  ['Claude Code', 'yapay zekâ destekli kodlama', 'bulut', '11 Kasım 2026'],
  ['Tailwind CSS', 'görünüm', '3.4.14', '12 Kasım 2026'],
  ['React Router', 'sayfa geçişleri', '6.28.0', '12 Kasım 2026'],
  ['Vercel', 'yayın', 'bulut', '30 Kasım 2026'],
  ['Blender', '3B modelleme', '5.3.1', '17 Aralık 2026'],
  ['Python', 'Blender betikleri', '3.13', '17 Aralık 2026'],
  ['Firebase Firestore', 'yorumlar ve gezginler', 'bulut', '23 Aralık 2026'],
];
const UNESCO = ['İstanbul’un Tarihî Alanları', 'Cumalıkızık', 'Troya', 'Kapadokya', 'Çatalhöyük', 'Divriği', 'Afrodisias', 'Bergama', 'Efes', 'Pamukkale', 'Nemrut', 'Ani', 'Hattuşa', 'Mahmut Bey Camii', 'Diyarbakır Surları', 'Arslantepe', 'Safranbolu', 'Selimiye'];
const bag = 'font-medium text-brand underline';

const SORULAR: { s: string; c: React.ReactNode }[] = [
  { s: 'Koca Anadolu’yu tarayıcıya sığdıran bu projeyi kim yaptı?', c: <p><strong className="text-ink">{OKUL}</strong> yaptı! Rize’den yola çıktık, {IL} ilde {YER} tarihî yeri 3 boyutlu gezilebilir hâle getirdik. Bilet yok, kuyruk yok, indirme yok: haritayı aç, kapıdan gir.</p> },
  { s: 'Bu dünyayı kurmak için ne zaman yola çıkıldı, hangi araçlar kullanıldı?', c: (
    <>
      <p>Yolculuk <strong className="text-ink">Eylül 2026</strong>’da başladı! O günden bugüne koca bir alet çantası doldu; {ARACLAR.length} araç omuz omuza çalıştı.</p>
      <table className="mt-3 w-full text-left text-sm">
        <thead><tr className="border-b border-line text-ink"><th className="py-2 pr-2 font-semibold">Araç</th><th className="py-2 pr-2 font-semibold">Sürüm</th><th className="py-2 font-semibold">İlk kullanım</th></tr></thead>
        <tbody><tr className="border-b border-line align-top"><td className="py-2 pr-2"><span className="font-medium text-ink">Projenin başlangıcı</span><span className="block text-xs">fikir ve hazırlık</span></td><td className="py-2 pr-2">–</td><td className="py-2">Eylül 2026</td></tr>{ARACLAR.map(([ad, is, surum, tarih]) => <tr key={ad} className="border-b border-line align-top last:border-0"><td className="py-2 pr-2"><span className="font-medium text-ink">{ad}</span><span className="block text-xs">{is}</span></td><td className="py-2 pr-2">{surum}</td><td className="py-2">{tarih}</td></tr>)}</tbody>
      </table>
    </>) },
  { s: 'Dünyanın “insanlığın ortak mirası” dediği yerlerden kaçı burada?', c: (
    <>
      <p>Tam <strong className="text-ink">{UNESCO.length}</strong> tanesi! Türkiye’nin UNESCO Dünya Mirası Listesi’nde 22 alanı var; büyük çoğunluğunun içinde burada dolaşabilirsin:</p>
      <p className="mt-2">{UNESCO.join(', ')}.</p>
      <p className="mt-2">Kaynak: <a className={bag} href="https://whc.unesco.org/en/statesparties/tr" target="_blank" rel="noreferrer">UNESCO Türkiye sayfası</a> (Aralık 2026).</p>
    </>) },
  { s: 'Bu kadar yer nasıl ayakta duruyor, kaç teknik testten geçti?', c: <p>Her değişiklik bir sınavdan geçiyor! <strong className="text-ink">440’tan fazla otomatik test</strong> var ve hepsi başarılı. Eylül 2026’da başlayan projeyle birlikte testler de büyüdü. İl sınırlarından oyunların kurallarına kadar her şeyi denetliyorlar.</p> },
  { s: 'Sanal gerçeklik gözlüğünü takıp tarihin içine adım atabilir miyim?', c: <p>Evet, hem de neredeyse her yerde! {YER} yerin <strong className="text-ink">{VR} tanesinin VR sürümü</strong> var. Gözlüğünün tarayıcısında haritayı aç, VR modunu seç ve içeri gir.</p> },
  { s: 'Perde arkasında ne var: hangi dil, hangi 3B motor, hangi uygulamalar?', c: (
    <ul className="list-disc space-y-1 pl-5">
      <li><strong className="text-ink">Programlama dili:</strong> TypeScript. Modelleme betikleri Python.</li>
      <li><strong className="text-ink">3B kütüphanesi:</strong> Three.js ve React Three Fiber. Unity ya da Unreal yok; oyunlar doğrudan tarayıcıda çalışıyor!</li>
      <li><strong className="text-ink">Geliştirme ortamı:</strong> Claude Code (yapay zekâ destekli), Node.js ve GitHub.</li>
      <li><strong className="text-ink">Uygulamalar:</strong> modeller için Blender, yayın için Vercel, yorumlar ve gezginler için Firebase.</li>
    </ul>) },
  { s: 'Büyük gezginlerin adı bir yere yazılıyor mu?', c: <p>Yazılıyor, hem de baş köşeye! <Link className={bag} to="/gezginler">Gezginlerimiz</Link> sayfasında en çok yer gezenler ve gezdikleri yerler sıralanıyor. Gezi tarihleri sayfada gösterilmiyor. Sıralamaya girmek için <Link className={bag} to="/giris">kayıt olman</Link> yeterli.</p> },
  { s: 'Herkesin akın ettiği yerler hangileri, kaç kez gezildi?', c: <p>Cevap her gezintiyle değişiyor! Hangi yerin kaç kez gezildiğini <Link className={bag} to="/gezginler">En çok gezilen yerler</Link> listesinde anlık görebilirsin. Sayaca kayıtlı gezginlerin gezileri yazılıyor.</p> },
  { s: 'Kayıt olmadan gezebilir miyim?', c: <p>Elbette, bütün kapılar açık! Kayıt olursan gezilerin adına yazılır ve sıralamaya girersin. Şifre ya da e-posta istemiyoruz, bir kullanıcı adı yeter.</p> },
  { s: 'Dünya Mirası Sözleşmesi ne zaman ve kim tarafından kabul edildi?', c: <p>Sözleşme <strong className="text-ink">1972</strong>’de <strong className="text-ink">UNESCO</strong> tarafından kabul edildi. Kaynak: <a className={bag} href="https://whc.unesco.org/en/convention/" target="_blank" rel="noreferrer">UNESCO Dünya Mirası Sözleşmesi</a>.</p> },
  { s: 'Türkiye’de müzeleri ve kültür varlıklarını korumaktan kim sorumlu?', c: <p><strong className="text-ink">Kültür ve Turizm Bakanlığı</strong> sorumludur. Kaynak: <a className={bag} href="https://kvmgm.ktb.gov.tr/" target="_blank" rel="noreferrer">Kültür Varlıkları ve Müzeler Genel Müdürlüğü</a>.</p> },
  { s: 'Ebru sanatı hangi tür kültürel mirastır?', c: <p>Ebru <strong className="text-ink">somut olmayan kültürel mirastır</strong>. Bina gibi elle tutulan bir eser değil, kuşaktan kuşağa aktarılan bir gelenektir. 2014’te UNESCO listesine girdi. Kaynak: <a className={bag} href="https://ich.unesco.org/en/RL/ebru-turkish-art-of-marbling-00644" target="_blank" rel="noreferrer">UNESCO: Ebru</a>.</p> },
];

/** /sss — sıkça sorulan sorular ve projeyi yapan okul */
export default function SssPage() {
  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <h1 className="text-3xl font-semibold">Sıkça sorulan sorular</h1>
      <p className="mt-2 text-ink-muted">Miras. hakkında en çok merak edilenler.</p>
      <div className="card mt-6 divide-y divide-line">
        {SORULAR.map(({ s, c }, i) => (
          <details key={s} open={i === 0} className="group">
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 font-semibold sm:px-6 [&::-webkit-details-marker]:hidden"><span className="min-w-0 flex-1">{s}</span><ChevronDown size={20} aria-hidden className="shrink-0 text-ink-muted transition-transform group-open:rotate-180" /></summary>
            <div className="px-4 pb-5 text-ink-muted sm:px-6">{c}</div>
          </details>
        ))}
      </div>
      <p className="mt-6 text-sm text-ink-muted">Başka bir sorun mu var? <Link className={bag} to="/gorus">Görüş yaz</Link>.</p>
    </div>
  );
}
