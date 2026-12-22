#!/usr/bin/env python3
"""Kulenin çevresindeki gerçek işletmeleri oyunun sokaklarına yerleştirir → src/app/games/galata/dukkanlar.ts
Veri: Overture Maps "places" (2026-12-16.0, anonim S3). Ad, adres ve konum veriden; tür, verinin kategorisine bakılarak elle yazıldı (aşağıdaki listeler).
Oyunda her sokak kuleden çıkan düz bir çizgidir: dükkân, gerçek konumunun bu çizgiye izdüşümüne konur, aynı kaldırımdakiler
sıraları bozulmadan ADIM m aralıkla açılır. Kaldırım: kapı numarasının tekliği (Büyük Hendek, Kule, Camekan) ya da konum.
Çalıştırma: python scripts/galata_dukkanlar.py [places.json]   (pyarrow; places.json verilmezse S3'ten okunur)"""
import json, math, re, sys
LON, LAT = 28.97413, 41.02562
ADIM = 4.8
STREETS = {   # meydan.ts STREETS ile aynı: yön, uzunluk
    'hendek': (321, 105), 'galip-dede': (45, 105), 'yuksek-kaldirim': (100, 95), 'camekan': (158, 90), 'kule-sokak': (215, 90),
}
ODD_LEFT = {'hendek', 'kule-sokak', 'camekan'}
# ad (verideki) | tür | tabelada farklı yazılacaksa ad
SHOPS = {
    'hendek': """Birinciler Elektrik|elektrik
Gallant Galata|kafe
VAA Coffee Galata|kafe
Hezarfen Galata|kafe
Muma Aksesuar Galata|taki
Louvell|kafe
Rodinya Galata|kafe
Geruze|butik
Medi Hediyelik ve Aksesuar "Demirci Grup"|hediyelik|Medi Hediyelik
Asmalımescit Sanat Galerisi|galeri
Maddie's Cucina|restoran
Kahve Limanı Galata|kafe
Rose Papillon|kafe
Espressolab|kafe
Milota Cafe|kafe
Sirin Firin Bakery|firin|Şirin Fırın
Migros Jet|market
Viyana Kahvesi Galata|kafe
Galiva Coffee & Desserts|kafe
Galata Kebapçısı|restoran
Emir Elektromarket|elektrik
Yeşil Rize Büfe|bufe
Nata Lisboa - Galata|firin|Nata Lisboa
WuuxCoffee|kafe""",
    'kule-sokak': """Tower Pub|bar
Erit Art Gallery|galeri
Nardis Jazz Club|bar
Aşk Art Gallery|galeri
Galata iletisim|iletisim|Galata İletişim
Lagalugacılar|atolye
Dita Optik Lens|optik
Karma Atölye - Galata|hediyelik|Karma Atölye
I guru cafe lounge bar|kafe|I Guru Cafe
Nola Restaurant Istanbul|restoran
Ayla Bridal|butik
Imagine Kuafor|kuafor|Imagine Kuaför
Il Cortile|restoran
Ecole St. Pierre Hotel|otel
Foot Therapy Galata|kuafor""",
    'camekan': """Pepo's Galata|restoran
Dega Cam Sanat Atölyesi|cam
Otantik Cafe|kafe
Artena|taki
Galata Leather|deri
Ilkay Jewelry|taki|İlkay Jewelry
Soul of Anatolia|hediyelik
Linbutik Galata|butik
Mahal Art Galata|galeri
Kaft|butik
Oyalıda Yazma|dokuma
Cafe De Galata|kafe
Laröza Cafe|kafe
F&B Culture|kafe
Galata Kebab House|restoran
Atelier Du Français Galata|galeri|Atelier du Français
We Handmade|hediyelik
Postane|kafe
Lialucine Fine Jewellery|taki|Lialucine
Eftalya store|butik|Eftalya Store
Galata Konak Cafe|kafe""",
    'yuksek-kaldirim': """Kubilay Müzik Galata|muzik
Simge Muzik Aletleri|muzik|Simge Müzik Aletleri
Mua' Cafe|kafe
Ekrem Özkarpat Gitar Atölyesi|muzik
The GATE 1341 PUB & RESTORAN|bar|The Gate 1341
Mooshu.co|butik
Mr. Frog's Record Store|plak
Pop Up Coffee TR|kafe|Pop Up Coffee
Galata Pop Up Store|butik
Espas Kitap|kitap
Galata Art Smyrna Restaurant Cafe|restoran|Art Smyrna
Galata Pilavcısı|restoran
Gala Kokoreç|bufe
Art Nouveau Galata|otel
Lampistan|lamba
Oses Çiğ Köfte - Osman Usta|bufe|Oses Çiğ Köfte
Cesme Art Cafe|kafe|Çeşme Art Cafe
Galata Lily Cafe|kafe
Eleni Vintage Galata|antika|Eleni Vintage
tarihi eminönü midyecisi|bufe|Tarihi Eminönü Midyecisi
Galata Tower Cashmere House|dokuma|Cashmere House
İpek Klişe|atolye""",
    'galip-dede': """SOFIE|butik
Egono Galata|kafe
Güney Restaurant=Guney Restaurant|restoran|Güney Restaurant
Greatness Cafe|kafe
Galista Restaurant Bar|restoran
Hafiz Mustafa|tatli|Hafız Mustafa
Tadım Büfe|bufe
Maza Accessories|taki
Star Bufe|bufe|Star Büfe
Mundo Novo Coffee & Patisserie|kafe|Mundo Novo Coffee
Aktaş Sound|muzik
Galata 70 Leather|deri
Galata Towels|dokuma
World House Boutique Hotel|otel|World House Hotel
Sözmüzik aletleri|muzik|Söz Müzik Aletleri
Turkcell İletişim Merkezi|iletisim
LUXUS Galata|kuafor|Luxus Galata
Kolay Çerçeve|galeri
Amant Turc|galeri
Gratis|kozmetik
Yasemin Ozeri|butik|Yasemin Özeri
Galati Grand Bazaar|hediyelik
Tower Shop|hediyelik
Atlas Zimpara|atolye|Atlas Zımpara
An Bu An|hediyelik
Public Vintage Galata|antika|Public Vintage""",
}
# meydan halkası: oyundaki yön (derece); gerçek yönlerine en yakın boş yere (kaldırım 13° aralıklı)
RING = """Petek Büfe|bufe|338
Lavazza|kafe|351
Kule Dürüm|bufe|4
Saltbae Burger Galata|restoran|24|Saltbae Burger
Cafe Gündoğdu|kafe|117
Bendis Galata|taki|138
Kule Balik|restoran|173|Kule Balık
Ritim Galata|bar|186
Baklava by Galata|tatli|199
Göçmen Artisan Bakery Galata|firin|231|Göçmen Artisan Bakery
Sinek Store Galata|butik|244|Sinek Store
Mérida Coffee Galata|kafe|274|Mérida Coffee
Sensus Wine Boutique|sarap|288
Anemon Koleksiyon Galata Otel|otel|302|Anemon Galata"""


def load():
    if len(sys.argv) > 1: return json.load(open(sys.argv[1]))
    import pyarrow.compute as pc, pyarrow.dataset as ds
    from pyarrow.fs import S3FileSystem
    d = ds.dataset('overturemaps-us-west-2/release/2026-12-16.0/theme=places/type=place/', filesystem=S3FileSystem(anonymous=True, region='us-west-2'), format='parquet')
    x, y = pc.field('bbox', 'xmin'), pc.field('bbox', 'ymin')
    return d.to_table(filter=(x > LON - .0022) & (x < LON + .0022) & (y > LAT - .0017) & (y < LAT + .0017), columns=['names', 'confidence', 'addresses', 'bbox']).to_pylist()


by = {}
for p in load():
    n = (p['names'] or {}).get('primary'); b = p['bbox']
    x, z = (b['xmin'] - LON) * math.cos(math.radians(LAT)) * 111320, -(b['ymin'] - LAT) * 110574
    if n and math.hypot(x, z) < 140 and (n not in by or (p['confidence'] or 0) > by[n][2]): by[n] = (x, z, p['confidence'] or 0, ((p.get('addresses') or [{}])[0] or {}).get('freeform') or '')
STREET_RE = r'(Büyük ?[Hh]endek|Galata ?[Kk]ulesi|Camekan|Kule Ç|Galip ?[Dd]ede|Yüksek ?[Kk]ald|Lüleci|Tatar ?[Bb]eyi|Serdar|Şahkapısı|Fırçacı|Hacı Ali|Küçük ?[Hh]endek|Şahkulu Sokak)'


def address(a):
    """Kısa, okunur adres; sokak adı taşımayan veri boş döner"""
    a = re.sub(r'\s+', ' ', a.replace('\ufffc', ' ')).strip(' ,'); m = re.search(STREET_RE, a)
    if not m: return ''
    a = a[m.start():]; a = re.split(r',| Kat| KAT| D:| Daire| D/| Beyo| İç Kapı| Yiğitbaş|GALATA$', a)[0]; a = re.sub(r'Kule iş merkezi|kuledibi|Büyükhendek caddesi', lambda m: 'Büyük Hendek Cad.' if m[0][0] == 'B' else '', a).replace('Büyükhendek', 'Büyük Hendek').replace('Galipdede', 'Galip Dede').replace('Galatakulesi', 'Galata Kulesi').replace(' :2/a', ' No: 2/A').replace('–21', '')
    a = re.sub(r'\b(Cd|Cad)\b\.?|Caddesi', 'Cad.', a); a = re.sub(r'\bSk\b\.?|\bSok\b\.?|Sokak|Sokağı', 'Sok.', a); a = re.sub(r'\bÇk\b\.?', 'Çıkmazı', a)
    a = re.sub(r'\b[Nn][Oo]\s*[:.]?\s*:?\s*(?=\d)', 'No: ', a); a = re.sub(r'(Cad\.|Sok\.)\s+(?=\d)', r'\1 No: ', a); a = re.sub(r'\.+', '.', a); return re.sub(r'\s+', ' ', a).strip(' .,:-') if re.search(r'\d', a) else re.sub(r'\s+', ' ', a).strip(' ,')


def slug(s):
    s = s.replace('ı', 'i').replace('İ', 'i').lower(); s = ''.join({'ş': 's', 'ç': 'c', 'ğ': 'g', 'ö': 'o', 'ü': 'u', 'é': 'e', 'ç': 'c'}.get(c, c) for c in s); return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


rows = []
for st, txt in SHOPS.items():
    br, L = STREETS[st]; b = math.radians(br); dx, dz = math.sin(b), -math.cos(b); sides = {1: [], -1: []}
    for line in txt.splitlines():
        name, tur, *lab = line.split('|'); key = name.split('=')[-1]; x, z, _, adr = by[key]; ad = address(adr); s, t = x * dx + z * dz, x * -dz + z * dx
        num = re.search(r'No: (\d+)', ad); side = 1 if t > 0 else -1
        if st in ODD_LEFT and num: side = -1 if int(num[1]) % 2 else 1
        sides[side].append([s, lab[0] if lab else key, tur, ad])
    cap = int((L - 4 - 26.4) / ADIM) + 1
    for a, c in ((1, -1), (-1, 1)):                       # bir kaldırım dolduysa kalanı karşıya geçer
        while len(sides[a]) > cap: sides[a].sort(); sides[c].append(sides[a].pop())
    for side, li in sides.items():
        li.sort(); pos = [min(max(r[0], 26.4), L - 4) for r in li]
        for k in range(1, len(pos)): pos[k] = max(pos[k], pos[k - 1] + ADIM)
        lim = L - (12 if st == 'galip-dede' and side == 1 else 4)
        for k in range(len(pos) - 1, -1, -1): pos[k] = min(pos[k], lim - (len(pos) - 1 - k) * ADIM)
        assert not pos or pos[0] > 25.9, (st, side, len(pos), pos[0])
        rows += [(slug(n), n, t, st, round(p, 1), side, ad) for p, (_, n, t, ad) in zip(pos, li)]
for line in RING.splitlines():
    key, tur, br, *lab = line.split('|'); n = lab[0] if lab else key; rows.append((slug(n), n, tur, 'meydan', int(br), 1, address(by[key][3])))
assert len({r[0] for r in rows}) == len(rows)
q = lambda s: json.dumps(s, ensure_ascii=False)
out = ["/** ÜRETİLMİŞ DOSYA — scripts/galata_dukkanlar.py. Kulenin çevresindeki gerçek işletmeler: ad ve adres Overture Maps'ten (2026-12-16),",
       " *  sıra ve kaldırım gerçek konumdan; vitrin temsilîdir. [kimlik, ad, tür, sokak, konum (m; meydanda derece), kaldırım, adres] */",
       "import type { ShopKind } from './meydan';", 'export const DUKKANLAR: [string, string, ShopKind, string, number, 1 | -1, string][] = [']
out += [f"  [{q(r[0])}, {q(r[1])}, '{r[2]}', '{r[3]}', {r[4]}, {r[5]}, {q(r[6])}]," for r in rows] + ['];', '']
open('src/app/games/galata/dukkanlar.ts', 'w').write('\n'.join(out)); print(len(rows)); print('\n'.join(out[4:]))
