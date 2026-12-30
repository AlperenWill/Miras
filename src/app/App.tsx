import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import SourcesPage from './pages/SourcesPage';
import SettingsPage from './pages/SettingsPage';
import GorusPage from './pages/GorusPage';
import GezginlerPage from './pages/GezginlerPage';
import GirisPage from './pages/GirisPage';
import SssPage from './pages/SssPage';
import NotFound from './pages/NotFound';
import { YERLER } from './pages/YerPage';
const YoneticiPage = lazy(() => import('./pages/YoneticiPage'));
const MapPage = lazy(() => import('./pages/MapPage'));
const MonumentPage = lazy(() => import('./pages/MonumentPage'));
const GalataPage = lazy(() => import('./pages/GalataPage'));
const KizKulesiPage = lazy(() => import('./pages/KizKulesiPage'));
const YerebatanPage = lazy(() => import('./pages/YerebatanPage'));
const AyasofyaPage = lazy(() => import('./pages/AyasofyaPage'));
const TopkapiPage = lazy(() => import('./pages/TopkapiPage'));
const NemrutPage = lazy(() => import('./pages/NemrutPage'));
const KapalicarsiPage = lazy(() => import('./pages/KapalicarsiPage'));
const DolmabahcePage = lazy(() => import('./pages/DolmabahcePage'));
const KapadokyaPage = lazy(() => import('./pages/KapadokyaPage'));
const CumalikizikPage = lazy(() => import('./pages/CumalikizikPage'));
const SeytanPage = lazy(() => import('./pages/SeytanPage'));
const MunzurPage = lazy(() => import('./pages/MunzurPage'));
const YuzenAdaPage = lazy(() => import('./pages/YuzenAdaPage'));
const SumelaPage = lazy(() => import('./pages/SumelaPage'));
const SagalassosPage = lazy(() => import('./pages/SagalassosPage'));
const DiyarbakirSurPage = lazy(() => import('./pages/DiyarbakirSurPage'));
const BalikligolPage = lazy(() => import('./pages/BalikligolPage'));
const MardinPage = lazy(() => import('./pages/MardinPage'));
const HasankeyfPage = lazy(() => import('./pages/HasankeyfPage'));
const TilloPage = lazy(() => import('./pages/TilloPage'));
const CizrePage = lazy(() => import('./pages/CizrePage'));
const OylumPage = lazy(() => import('./pages/OylumPage'));
const ArslantepePage = lazy(() => import('./pages/ArslantepePage'));
const AhlatPage = lazy(() => import('./pages/AhlatPage'));
const CifteMinareliPage = lazy(() => import('./pages/CifteMinareliPage'));
const MamaHatunPage = lazy(() => import('./pages/MamaHatunPage'));
const HarputPage = lazy(() => import('./pages/HarputPage'));
const MalazgirtPage = lazy(() => import('./pages/MalazgirtPage'));
const TuzlucaPage = lazy(() => import('./pages/TuzlucaPage'));
const ZeugmaPage = lazy(() => import('./pages/ZeugmaPage'));
const MeydanMedresePage = lazy(() => import('./pages/MeydanMedresePage'));
const AdadaPage = lazy(() => import('./pages/AdadaPage'));
const GaziantepKalePage = lazy(() => import('./pages/GaziantepKalePage'));
const KyzikosPage = lazy(() => import('./pages/KyzikosPage'));
const SekaPage = lazy(() => import('./pages/SekaPage'));
const JustinianusPage = lazy(() => import('./pages/JustinianusPage'));
const ErtugrulPage = lazy(() => import('./pages/ErtugrulPage'));
const VizeAyasofyaPage = lazy(() => import('./pages/VizeAyasofyaPage'));
const RakocziPage = lazy(() => import('./pages/RakocziPage'));
const YalovaKoskPage = lazy(() => import('./pages/YalovaKoskPage'));
const AniPage = lazy(() => import('./pages/AniPage'));
const IshakPasaPage = lazy(() => import('./pages/IshakPasaPage'));
const AkdamarPage = lazy(() => import('./pages/AkdamarPage'));

const Loading = () => (
  <div className="grid min-h-[50vh] place-items-center text-ink-muted" role="status">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" />
  </div>
);

/** Yeniden yapılan Ege oyunlarının eski adresleri: kayıtlı bağlantılar yeni oyuna gider */
const ESKI: Record<string, string> = {
  'oyun/pamukkale': 'hierapolis', 'germiyan-sokagi': 'germiyan-sokagi', afrodisias: 'afrodisias', didyma: 'didyma', kusadasi: 'kusadasi-guvercinada', bergama: 'bergama',
  smyrna: 'izmir-agora', alacati: 'alacati', aigai: 'aigai', bodrum: 'bodrum-kalesi', myndos: 'myndos', 'usak-ataturk-evi': 'usak-ataturk-evi',
};

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="harita" element={<MapPage />} />
          <Route path="anit/:id" element={<MonumentPage />} />
          <Route path="oyun/galata-kulesi" element={<GalataPage />} />
          <Route path="oyun/kiz-kulesi" element={<KizKulesiPage />} />
          <Route path="oyun/yerebatan" element={<YerebatanPage />} />
          <Route path="oyun/ayasofya" element={<AyasofyaPage />} />
          <Route path="oyun/topkapi" element={<TopkapiPage />} />
          <Route path="oyun/nemrut" element={<NemrutPage />} />
          <Route path="oyun/kapalicarsi" element={<KapalicarsiPage />} />
          <Route path="oyun/dolmabahce" element={<DolmabahcePage />} />
          <Route path="oyun/kapadokya" element={<KapadokyaPage />} />
          {Object.entries(ESKI).map(([yol, id]) => <Route key={yol} path={yol} element={<Navigate to={`/oyun/${id}`} replace />} />)}
          <Route path="oyun/cumalikizik" element={<CumalikizikPage />} />
          <Route path="oyun/seytan-kalesi" element={<SeytanPage />} />
          <Route path="oyun/munzur" element={<MunzurPage />} />
          <Route path="oyun/yuzen-adalar" element={<YuzenAdaPage />} />
          <Route path="oyun/bandirma" element={<Navigate to="/oyun/bandirma-vapuru" replace />} />
          <Route path="oyun/sumela" element={<SumelaPage />} />
          {Object.entries(YERLER).map(([id, Sayfa]) => <Route key={id} path={`oyun/${id}`} element={<Sayfa />} />)}
          <Route path="oyun/sagalassos" element={<SagalassosPage />} />
          <Route path="oyun/diyarbakir-sur" element={<DiyarbakirSurPage />} />
          <Route path="oyun/balikligol" element={<BalikligolPage />} />
          <Route path="oyun/mardin" element={<MardinPage />} />
          <Route path="oyun/hasankeyf" element={<HasankeyfPage />} />
          <Route path="oyun/tillo" element={<TilloPage />} />
          <Route path="oyun/cizre" element={<CizrePage />} />
          <Route path="oyun/oylum" element={<OylumPage />} />
          <Route path="oyun/arslantepe" element={<ArslantepePage />} />
          <Route path="oyun/ahlat" element={<AhlatPage />} />
          <Route path="oyun/cifte-minareli" element={<CifteMinareliPage />} />
          <Route path="oyun/mama-hatun" element={<MamaHatunPage />} />
          <Route path="oyun/harput" element={<HarputPage />} />
          <Route path="oyun/malazgirt" element={<MalazgirtPage />} />
          <Route path="oyun/tuzluca" element={<TuzlucaPage />} />
          <Route path="oyun/zeugma" element={<ZeugmaPage />} />
          <Route path="oyun/meydan-medrese" element={<MeydanMedresePage />} />
          <Route path="oyun/adada" element={<AdadaPage />} />
          <Route path="oyun/gaziantep-kalesi" element={<GaziantepKalePage />} />
          <Route path="oyun/kyzikos" element={<KyzikosPage />} />
          <Route path="oyun/seka" element={<SekaPage />} />
          <Route path="oyun/justinianus" element={<JustinianusPage />} />
          <Route path="oyun/ertugrul" element={<ErtugrulPage />} />
          <Route path="oyun/vize-ayasofya" element={<VizeAyasofyaPage />} />
          <Route path="oyun/rakoczi" element={<RakocziPage />} />
          <Route path="oyun/yalova-kosk" element={<YalovaKoskPage />} />
          <Route path="oyun/ani" element={<AniPage />} />
          <Route path="oyun/ishakpasa" element={<IshakPasaPage />} />
          <Route path="oyun/akdamar" element={<AkdamarPage />} />
          <Route path="kaynakca" element={<SourcesPage />} />
          <Route path="gezginler" element={<GezginlerPage />} />
          <Route path="giris" element={<GirisPage />} />
          <Route path="sss" element={<SssPage />} />
          <Route path="gorus" element={<GorusPage />} />
          <Route path="yonetici" element={<YoneticiPage />} />
          <Route path="ayarlar" element={<SettingsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
