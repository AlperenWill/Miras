import { Suspense, lazy, type ComponentType } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Yer } from '../games/shared/yer/tur';

const YerGame = lazy(() => import('../games/shared/yer/YerGame'));
const oyun = (al: () => Promise<{ default: Yer }>, metin: string): ComponentType => {
  const Icerik = lazy(async () => { const { default: yer } = await al(); return { default: ({ onExit }: { onExit: () => void }) => <YerGame yer={yer} onExit={onExit} /> }; });
  return function YerPage() {
    const navigate = useNavigate();
    return <Suspense fallback={<div className="fixed inset-0 grid place-items-center bg-[#e8e6e1] text-slate-700" role="status">{metin}</div>}><Icerik onExit={() => navigate('/harita')} /></Suspense>;
  };
};
/** Ortak "yer" motorunu kullanan oyunlar: /oyun/<id>. Metin src/app/games/<id>/yer.ts, model scripts/blender/yerler/<id>.py (kurallar: docs/YER-MOTORU.md) */
export const YERLER: Record<string, ComponentType> = {
  'divrigi': oyun(() => import('../games/divrigi/yer'), 'Divriği’ye gidiliyor…'),
  'karatay': oyun(() => import('../games/karatay/yer'), 'Karatay Medresesi’ne gidiliyor…'),
  'mevlana': oyun(() => import('../games/mevlana/yer'), 'Mevlâna Müzesi’ne gidiliyor…'),
  'goreme': oyun(() => import('../games/goreme/yer'), 'Göreme’ye gidiliyor…'),
  'ihlara': oyun(() => import('../games/ihlara/yer'), 'Ihlara’ya gidiliyor…'),
  'gumusler': oyun(() => import('../games/gumusler/yer'), 'Gümüşler’e gidiliyor…'),
  'catalhoyuk': oyun(() => import('../games/catalhoyuk/yer'), 'Çatalhöyük’e gidiliyor…'),
  'safranbolu': oyun(() => import('../games/safranbolu/yer'), 'Safranbolu’ya gidiliyor…'),
  'trabzon-ayasofya': oyun(() => import('../games/trabzonayasofya/yer'), 'Trabzon Ayasofya yükleniyor…'),
  'odunpazari': oyun(() => import('../games/odunpazari/yer'), 'Odunpazarı yükleniyor…'),
  'amasya': oyun(() => import('../games/amasya/yer'), 'Amasya yükleniyor…'),
  'zilkale': oyun(() => import('../games/zilkale/yer'), 'Zilkale yükleniyor…'),
  'sinop-cezaevi': oyun(() => import('../games/sinopcezaevi/yer'), 'Sinop Cezaevi yükleniyor…'),
  'bandirma-vapuru': oyun(() => import('../games/bandirma/yer'), 'Bandırma Vapuru yükleniyor…'),
  'yason': oyun(() => import('../games/yason/yer'), 'Yason Burnu yükleniyor…'),
  'kultepe': oyun(() => import('../games/kultepe/yer'), 'Kültepe – Kaniş yükleniyor…'),
  'cesnigir': oyun(() => import('../games/cesnigir/yer'), 'Çeşnigir Köprüsü yükleniyor…'),
  'manazan': oyun(() => import('../games/manazan/yer'), 'Manazan Mağaraları yükleniyor…'),
  'cankiri-tuz-magarasi': oyun(() => import('../games/cankirituz/yer'), 'Yer Altı Tuz Şehri’ne iniliyor…'),
  'mahmutbey': oyun(() => import('../games/mahmutbey/yer'), 'Kasaba köyüne gidiliyor…'),
  'cacabey': oyun(() => import('../games/cacabey/yer'), 'Cacabey Medresesi yükleniyor…'),
  'konuralp': oyun(() => import('../games/konuralp/yer'), 'Prusias ad Hypium yükleniyor…'),
  'bayburt': oyun(() => import('../games/bayburt/yer'), 'Bayburt Kalesi yükleniyor…'),
  'kerkenes': oyun(() => import('../games/kerkenes/yer'), 'Kerkenes Dağı yükleniyor…'),
  'aspendos': oyun(() => import('../games/aspendos/yer'), 'Aspendos Tiyatrosu yükleniyor…'),
  'perge': oyun(() => import('../games/perge/yer'), 'Perge yükleniyor…'),
  'kibyra': oyun(() => import('../games/kibyra/yer'), 'Kibyra yükleniyor…'),
  'pisidia-antiokheia': oyun(() => import('../games/antiokheia/yer'), 'Pisidia Antiokheiası yükleniyor…'),
  'egirdir-kalesi': oyun(() => import('../games/egirdir/yer'), 'Eğirdir Kalesi yükleniyor…'),
  'anavarza': oyun(() => import('../games/anavarza/yer'), 'Anavarza’ya gidiliyor…'),
  'varda-koprusu': oyun(() => import('../games/varda/yer'), 'Varda Köprüsü’ne gidiliyor…'),
  'tepebag': oyun(() => import('../games/tepebag/yer'), 'Tepebağ’a gidiliyor…'),
  'germanicia': oyun(() => import('../games/germanicia/yer'), 'Germanicia’ya gidiliyor…'),
  'eshab-i-kehf': oyun(() => import('../games/eshabikehf/yer'), 'Eshab-ı Kehf’e gidiliyor…'),
  'kahramanmaras-kalesi': oyun(() => import('../games/maraskalesi/yer'), 'Kahramanmaraş Kalesi’ne gidiliyor…'),
  'adada': oyun(() => import('../games/adada/yer'), 'Adada’ya gidiliyor…'),
  'sagalassos': oyun(() => import('../games/sagalassos/yer'), 'Sagalassos’a gidiliyor…'),
  'kremna': oyun(() => import('../games/kremna/yer'), 'Kremna yükleniyor…'),
  'side': oyun(() => import('../games/side/yer'), 'Side yükleniyor…'),
  'kizkalesi': oyun(() => import('../games/kizkalesi/yer'), 'Kızkalesi yükleniyor…'),
  'cennet-cehennem': oyun(() => import('../games/cennetcehennem/yer'), 'Cennet ve Cehennem yükleniyor…'),
  'soli-pompeipolis': oyun(() => import('../games/soli/yer'), 'Soli Pompeiopolis yükleniyor…'),
  'tios': oyun(() => import('../games/tios/yer'), 'Tios Antik Kenti yükleniyor…'),
  'amasra': oyun(() => import('../games/amasra/yer'), 'Amasra yükleniyor…'),
  'santa': oyun(() => import('../games/santa/yer'), 'Santa Harabeleri yükleniyor…'),
  'ishan': oyun(() => import('../games/ishan/yer'), 'İşhan Kilisesi yükleniyor…'),
  'mudurnu': oyun(() => import('../games/mudurnu/yer'), 'Mudurnu yükleniyor…'),
  'tokat': oyun(() => import('../games/tokat/yer'), 'Tokat Yazmacılar Hanı yükleniyor…'),
  'giresun': oyun(() => import('../games/giresun/yer'), 'Giresun Adası yükleniyor…'),
  'hattusa': oyun(() => import('../games/hattusa/yer'), 'Hattuşa’ya gidiliyor…'),
  'gobeklitepe': oyun(() => import('../games/gobeklitepe/yer'), 'Göbeklitepe yükleniyor…'),
  'aizanoi': oyun(() => import('../games/aizanoi/yer'), 'Aizanoi yükleniyor…'),
  'selimiye': oyun(() => import('../games/selimiye/yer'), 'Selimiye yükleniyor…'),
  'efes': oyun(() => import('../games/efes/yer'), 'Efes yükleniyor…'),
  'troya': oyun(() => import('../games/troya/yer'), 'Troya yükleniyor…'),
  'dara': oyun(() => import('../games/dara/yer'), 'Dara yükleniyor…'),
  'aydintepe': oyun(() => import('../games/aydintepe/yer'), 'Aydıntepe Yeraltı Şehri yükleniyor…'),
};
