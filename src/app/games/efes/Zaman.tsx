/** Kart içi "zaman penceresi": bugün ayakta kalan parça koyu, yıkılmış bölümler "O gün"de tamamlanır. Çizimler şematiktir. */
import { useState } from 'react';

type Cizim = { bugun: string; ogun: string; metin: [string, string] };
const k = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
/** Sütun sırası: x0'dan başlayarak n sütun, taban y, boy h */
const sutun = (x0: number, ara: number, n: number, y: number, h: number, w = 5, atla: number[] = []) =>
  Array.from({ length: n }, (_, i) => (atla.includes(i) ? '' : k(x0 + i * ara, y - h, w, h) + k(x0 + i * ara - 2, y - h - 3, w + 4, 3) + k(x0 + i * ara - 2, y - 3, w + 4, 3))).join('');
const ucgen = (x: number, y: number, w: number, h: number) => `M${x} ${y}l${w / 2} ${-h}l${w / 2} ${h}z`;

export const CIZIM: Record<string, Cizim> = {
  odeon: {
    bugun: [0, 1, 2, 3, 4, 5].map((i) => k(50 + i * 9, 122 - i * 9, 200 - i * 18, 7)).join('') + k(40, 131, 220, 5),
    ogun: k(34, 48, 8, 83) + k(258, 48, 8, 83) + ucgen(24, 46, 252, 30) + sutun(70, 38, 5, 74, 22, 4),
    metin: ['Yarım daire biçimli oturma sıraları kaldı; çatı çoktan yok.', 'Üstü örtülü küçük bir salon: meclis toplanır, müzik dinlenir, söz söylenirdi.'],
  },
  trajan: {
    bugun: k(40, 128, 220, 8) + sutun(96, 24, 5, 128, 38, 5) + k(90, 80, 114, 7) + sutun(118, 54, 2, 80, 26, 5) + ucgen(110, 51, 74, 18),
    ogun: sutun(50, 24, 2, 128, 38, 5) + sutun(216, 24, 2, 128, 38, 5) + k(42, 80, 46, 7) + k(206, 80, 52, 7) + sutun(60, 20, 2, 80, 26, 5) + sutun(214, 20, 2, 80, 26, 5) + k(50, 44, 50, 7) + k(196, 44, 50, 7) + 'M150 84a5 5 0 1 0 .1 0zM144 95h12l3 33h-18z',
    metin: ['Yalnızca orta bölüm ayağa kaldırıldı; parçalar birleştirildiği için cephe gerçekte olduğundan alçaktır.', 'Ortadaki nişte imparatorun büyük heykeli duruyordu; su onun ayağının dibinden havuza akardı.'],
  },
  hadrian: {
    bugun: k(60, 126, 180, 10) + k(74, 60, 12, 66) + k(214, 60, 12, 66) + sutun(116, 62, 2, 126, 63, 7) + k(68, 50, 56, 10) + k(176, 50, 56, 10) + 'M122 58a28 28 0 0 1 56 0h-9a19 19 0 0 0-38 0z',
    ogun: 'M60 46h64a28 28 0 0 1 52 0h64L150 8z',
    metin: ['İki sütun, iki dört köşe destek ve ortadaki kemer ayakta. Üst frizde görülenler kopyadır, asılları müzede.', 'Kemerin üstünde üçgen bir alınlık vardı; arkadaki küçük odada imparatorun heykelinin durduğu düşünülür.'],
  },
  celsus: {
    bugun: k(40, 132, 220, 7) + sutun(52, 27, 8, 132, 46, 6) + k(44, 78, 212, 8) + sutun(79, 27, 6, 78, 36, 5) + k(70, 32, 160, 6) + ucgen(74, 30, 42, 12) + ucgen(129, 30, 42, 14) + ucgen(184, 30, 42, 12),
    ogun: k(62, 20, 176, 112) + 'M52 20h196L150 4z',
    metin: ['Cephe 1970’lerde kendi taşlarıyla yeniden dikildi; arkadaki salonun yalnız alt duvarları kaldı.', 'Cephenin arkasında örtülü bir salon vardı; rulolar duvardaki dolap nişlerinde saklanırdı. Celsus’un lahdi hâlâ yapının altındadır.'],
  },
  tiyatro: {
    bugun: [0, 1, 2, 3, 4, 5, 6].map((i) => `M${40 - i * 4} ${118 - i * 14}q110 ${26 - i} 220 0l4 -9q-114 ${27 - i} -228 0z`).join('') + k(92, 118, 116, 18),
    ogun: sutun(98, 18, 7, 116, 24, 4) + k(92, 82, 116, 6) + sutun(98, 18, 7, 82, 20, 4) + k(92, 52, 116, 6) + sutun(98, 18, 7, 52, 16, 4) + k(92, 27, 116, 6),
    metin: ['Oturma yeri ve sahne binasının alt katı ayakta.', 'Sahne binası zamanla üç kata çıktı, heykellerle süslendi. Yaklaşık 25.000 kişi burada oyun izler, toplantı yapardı.'],
  },
  arkadiane: {
    bugun: 'M150 60L282 138H18z' + [0, 1, 3, 5].map((i) => k(24 + i * 20, 128 - i * 11, 6 - i * .6, 14 - i)).join('') + [0, 2, 4].map((i) => k(270 - i * 20, 118 - i * 9, 6 - i * .6, 22 - i * 2)).join(''),
    ogun: [0, 1, 2, 3, 4, 5].map((i) => k(24 + i * 20, 72 - i * 3, 6 - i * .6, 62 - i * 9) + k(270 - i * 20, 72 - i * 3, 6 - i * .6, 62 - i * 9)).join('') + 'M8 72L142 54V48L8 54zM292 72L158 54V48L292 54z' + 'M144 58h12v-14l-6 -6l-6 6z',
    metin: ['Sütun dipleri kaldı; cadde bugün çayırda biter, deniz kilometrelerce uzakta.', 'İki yanı örtülü geniş cadde limana inerdi. Geceleri kandillerle aydınlatıldığı yazılır.'],
  },
};

export function zaman(ad: keyof typeof CIZIM) {
  return function Zaman() {
    const [eski, setEski] = useState(false), c = CIZIM[ad];
    return (
      <div className="mt-2 rounded-2xl bg-black/5 p-3">
        <svg viewBox="0 0 300 144" className="w-full" role="img" aria-label={eski ? 'Yapının Roma dönemindeki hâli, şema' : 'Yapının bugünkü hâli, şema'}>
          <path d={c.ogun} fill="#b5603c" style={{ opacity: eski ? 0.8 : 0, transition: 'opacity .7s' }} />
          <path d={c.bugun} fill="#6b6256" />
        </svg>
        <div className="mt-2 flex gap-2">
          {['Bugün', 'O gün'].map((t, i) => <button key={t} onClick={() => setEski(!!i)} aria-pressed={eski === !!i} className={`h-11 flex-1 rounded-xl text-sm font-semibold ring-1 ${eski === !!i ? 'bg-[#7d5a34] text-white ring-transparent' : 'bg-white ring-black/10'}`}>{t}</button>)}
        </div>
        <p className="mt-2 text-sm" aria-live="polite">{c.metin[eski ? 1 : 0]}</p>
      </div>
    );
  };
}
