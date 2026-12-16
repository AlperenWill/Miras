# Zil Kale — "Sisteki Kale" (kısa)

Rota: `/oyun/zilkale` (haritada Zil Kale; VR için haritadaki VR girişi, `?vr=1`). Hata ayıklama: `?debug` (`window.__zil`: `go(x,z)`, `look(yaw,pitch)`, `find(n)`, `state()`), kalite: `?q=low|medium|high`.

## Oynanış
- Birinci şahıs, serbest yürüyüş (joystick / WASD, sürükleyerek bak). Ortak arayüz: `shared/hud/Hud.tsx`.
- Sisli Fırtına Vadisi: serenderin yanından başla, tek kemerli taş köprüden dereyi geç, yamaçtaki patikadan kaleye çık (~120 m).
- Dört iz: serender, köprü, dış sur, ana burç. İz yanında **E** ile incelenir (kendiliğinden açılmaz). Her iz sisi biraz açar; dördünde vadi açılır, uzak sırtlar görünür.

## Dosyalar
- `site.ts`: saf veri (arazi, dere, köprü, sur/burç, patika, izler, sis uzaklığı). Test: `tests/zilkale.test.ts` (patikanın baştan sona yürünmesi dahil).
- `ZilModels.tsx`: zemin, dere, köprü, kale, serender ve ev, ladin ormanı, uzak sırtlar.
- `ZilKaleGame.tsx`: arayüz, hareket, sis, VR (`shared/xr/siteVR`).

Eski uzun sürüm (~400 m rota, hacimsel sis, tarih katmanı dönüşümü) kaldırıldı. Dönüşüm gölgelendiricisi Efes'te kullanıldığı için `shared/historyMorph.ts`'e taşındı.

## Dürüstlük notları
- Vadi stilizedir. Gerçek Zil Kale dereden ~380 m yukarıda; oyunda yokuş ~18 m'ye kısaltıldı.
- Kalenin yapım tarihi kesin bilinmiyor; genellikle 14.–15. yüzyıla tarihlenir. Sur ve burcun biçimi temsilîdir.
- Köprü Şenyuva tipi tek kemerli bir köprüdür, birebir kopyası değildir. Şenyuva'nın kitabesi 1946 selinde kayboldu.
- Gerçek telefonda ve gerçek VR gözlüğünde kare hızı ölçülmedi.

## Kaynaklar
- [Wikipedia — Zilkale](https://en.wikipedia.org/wiki/Zilkale)
- [Kültür Envanteri — Zilkale](https://kulturenvanteri.com/en/yer/zilkale/)
- [Wikipedia — Fırtına River bridges](https://en.wikipedia.org/wiki/F%C4%B1rt%C4%B1na_River_bridges)
- [Vikipedi — Serender](https://tr.wikipedia.org/wiki/Serender)
