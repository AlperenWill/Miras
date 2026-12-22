"""Diyarbakır — uydu zemini, gerçek ufuk ve zemin/tuğla dokuları.
Girdi klasörü: yakin.jpg, genis.jpg (EOX Sentinel-2 cloudless 2016, CC BY 4.0; WMS, EPSG:4326), dem10/<x>_<y>.png (AWS Terrain Tiles, terrarium z10), <ad>_diff.jpg (Poly Haven, CC0)
Çalıştırma: python -I scripts/diyarbakir/arazi.py <girdi> <public/diyarbakir> <src/app/games/diyarbakirsur/ufuk.json>"""
import base64, json, math, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
IN, OUT, JS = sys.argv[1:4]; LA, LO = 37.9110, 40.2310; KX = 111320 * math.cos(math.radians(LA)); KZ = 110950
rd = lambda f: np.asarray(Image.open(f).convert('RGB'), np.float32) / 255
def save(n, a, w, q=82): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')).resize(w if isinstance(w, tuple) else (w, w), Image.LANCZOS).save(f'{OUT}/{n}.webp', quality=q, method=6)
# uydu: kırmızı-turuncu tonu yumuşat, koyuları aç
for n, w in (('yakin', 2048), ('genis', 1536)):
    a = rd(f'{IN}/{n}.jpg'); l = (a @ np.array([.3, .59, .11], np.float32))[..., None]; a = l + (a - l) * .92; a = a * np.array([.92, 1.0, 1.0]); a = np.clip(a, 0, 1) ** .92; save('uydu' if n == 'yakin' else 'uydu-genis', a, w, 84)
# zemin ve tuğla dokuları
def lum(a): return a @ np.array([.3, .59, .11], np.float32)
def tone(a, mean, sat=1.): l = lum(a)[..., None]; a = l + (a - l) * sat; return a * (np.array(mean, np.float32) / a.mean((0, 1)))
P = lambda n: rd(f'{IN}/{n}_diff.jpg')
save('cim', tone(P('leafy_grass'), (.30, .36, .15), .75), 1024); save('toprak', tone(P('red_laterite_soil_stones'), (.47, .345, .255), .8), 1024); save('kaya', tone(P('rock_face'), (.40, .385, .37), .35), 1024); save('asfalt', tone(P('asphalt_02'), (.36, .355, .35), .6), 512)
# ufuk: merkez (610, 900) çevresinde kutupsal gerçek arazi; uzaklık sıkıştırılır, açılar korunur
Z = 10; n = 2 ** Z; X0, Y0 = 623, 392; big = np.zeros((7 * 256, 7 * 256), np.float32)
for i in range(7):
    for j in range(7): p = np.asarray(Image.open(f'{IN}/dem10/{X0 + i}_{Y0 + j}.png').convert('RGB'), float); big[j * 256:j * 256 + 256, i * 256:i * 256 + 256] = p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768
cx, cz = 610, 900; NA, R = 240, np.r_[1200:3000:150, np.geomspace(3000, 75000, 44)]; a = np.arange(NA) / NA * 2 * np.pi; r, th = np.meshgrid(R, a); x, z = cx + np.cos(th) * r, cz + np.sin(th) * r; lon, lat = LO + x / KX, LA - z / KZ
u = ((lon + 180) / 360 * n - X0) * 256 - .5; v = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - Y0) * 256 - .5; H = map_coordinates(gaussian_filter(big, .7), [v, u], order=1, mode='nearest') - 650 - r ** 2 / (2 * 6371000) * .87
json.dump({'cx': cx, 'cz': cz, 'na': NA, 'r': [round(float(q)) for q in R], 'h': base64.b64encode(np.round(H * 10).clip(-32000, 32000).astype('<i2').tobytes()).decode()}, open(JS, 'w')); print('ufuk', H.shape, H.min(), H.max(), 'en yüksek yön', np.degrees(a[np.unravel_index(H.argmax(), H.shape)[0]]))
