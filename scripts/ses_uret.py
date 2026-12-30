"""Kart seslerini üretir: public/ses/<özet>.m4a ve src/app/games/shared/ses/liste.json.
Kullanım: SES_LISTE=K.json npx vitest run tests/ses.test.ts ; python scripts/ses_uret.py K.json MODEL_KLASORU [parça/toplam]
MODEL: sherpa-onnx-supertonic-3-tts-int8-2026-05-11 (github.com/k2-fsa/sherpa-onnx, "tts-models" sürümü). Gerekenler: sherpa-onnx, numpy, ffmpeg.
Var olan dosya yeniden üretilmez; kartı kalmayan dosya silinir (parçasız çalıştırınca).
"""
import json, os, re, subprocess, sys
SES = 9          # M5: sakin erkek anlatıcı sesi
B = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz']
O = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan']
SIRA = {'bir': 'birinci', 'iki': 'ikinci', 'üç': 'üçüncü', 'dört': 'dördüncü', 'beş': 'beşinci', 'altı': 'altıncı', 'yedi': 'yedinci', 'sekiz': 'sekizinci', 'dokuz': 'dokuzuncu', 'on': 'onuncu', 'yirmi': 'yirminci',
        'otuz': 'otuzuncu', 'kırk': 'kırkıncı', 'elli': 'ellinci', 'altmış': 'altmışıncı', 'yetmiş': 'yetmişinci', 'seksen': 'sekseninci', 'doksan': 'doksanıncı', 'yüz': 'yüzüncü', 'bin': 'bininci'}
ROMA = {r: i + 1 for i, r in enumerate('I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI'.split())}
BIRIM = {'m²': 'metrekare', 'm³': 'metreküp', 'km²': 'kilometrekare', 'km': 'kilometre', 'cm': 'santimetre', 'mm': 'milimetre', 'kg': 'kilogram', 'm': 'metre', '°C': 'derece', '°': 'derece', 'dk': 'dakika'}

def sayi(n):
    if n == 0: return 'sıfır'
    P = []
    for b, ad in ((10**9, 'milyar'), (10**6, 'milyon'), (1000, 'bin')):
        q, n = divmod(n, b)
        if q: P += [] if ad == 'bin' and q == 1 else [sayi(q)]; P += [ad] if q else []
    y, n = divmod(n, 100)
    if y: P += [B[y]] if y > 1 else []; P += ['yüz'] if y else []
    return ' '.join(P + [x for x in (O[n // 10], B[n % 10]) if x])
def sirali(n): *a, s = sayi(n).split(); return ' '.join(a + [SIRA[s]])
def ekli(s, ek): return (s[:-1] + 'd' if s.endswith('dört') and ek[0] in 'aeıioöuü' else s) + ek

def oku(t):
    """Yazıyı okunuşa çevirir: sayılar, sıra sayıları, MÖ/MS, birimler, tireler."""
    t = t.replace('’', "'").replace('‘', "'").replace('…', '...').replace('×', ' çarpı ').replace('−', '-')
    t = re.sub(r'\bMÖ\b', 'milattan önce', t); t = re.sub(r'\bMS\b', 'milattan sonra', t); t = re.sub(r'\byy\.', 'yüzyıl', t)
    t = re.sub(r'\b([IVX]+)\.(?=[ –])', lambda m: sirali(ROMA[m[1]]) if m[1] in ROMA else m[0], t)
    t = re.sub(r'(?<=[a-zçğıöşü]) ([IVX]{2,}|V)\b', lambda m: ' ' + sayi(ROMA[m[1]]) if m[1] in ROMA else m[0], t)
    t = re.sub(r'\b0(\d)\.(\d\d)\b', lambda m: f'{B[int(m[1])]} {"sıfır " if m[2][0] == "0" else ""}{sayi(int(m[2]))}', t)
    t = re.sub(r'(\d)\.(?=\d{3}\b)', r'\1', t)
    t = re.sub(r'%\s?(\d)', r'yüzde \1', t)
    t = re.sub(r"(\d)\s?(m²|m³|km²|km|cm|mm|kg|dk|m|°C|°)(?![\wçğıöşü²³])", lambda m: f'{m[1]} {BIRIM[m[2]]}', t)
    t = re.sub(r'(\d+)\.?\s?[–-]\s?(\d+)', lambda m: f'{m[1] + ("." if m[0][len(m[1])] == "." else "")}{" ile " if int(m[1]) >= 100 else " "}{m[2]}', t)
    t = re.sub(r'(\d+),(\d+)', lambda m: f'{sayi(int(m[1]))} virgül {"sıfır " if m[2][0] == "0" and len(m[2]) > 1 else ""}{sayi(int(m[2]))}', t)
    t = re.sub(r'(\d+)\.(?=[ ,;–]+[a-zçğıöşü\d])', lambda m: sirali(int(m[1])), t)
    t = re.sub(r"(\d+)'([a-zçğıöşü]+)", lambda m: ekli(sayi(int(m[1])), m[2]), t)
    t = re.sub(r'(\d+)(?=[A-Za-zçğıöşü])', lambda m: sayi(int(m[1])) + ' ', t); t = re.sub(r'\d+', lambda m: sayi(int(m[0])), t)
    t = re.sub(r'\s*[(\[]([^)\]]*)[)\]]', r', \1,', t); t = re.sub(r'\s+[–—]\s+', ', ', t); t = t.replace('–', ' ').replace('—', ' ')
    t = re.sub('[“”"„«»*]', '', t)
    return re.sub(r'\s+', ' ', re.sub(r',\s*([,.;:!?])', r'\1', t)).strip()

def metin(k): b = oku(k['baslik']); return b + ('' if b[-1] in '.?!' else '.') + ' ' + oku(k['metin'])

if __name__ == '__main__':
    K = json.load(open(sys.argv[1], encoding='utf8')); M = os.path.join(sys.argv[2], ''); p, n = map(int, (sys.argv[3] if len(sys.argv) > 3 else '0/1').split('/'))
    D = 'public/ses'; os.makedirs(D, exist_ok=True)
    assert len({k['k'] for k in K}) == len(K)
    import numpy as np, sherpa_onnx as so
    t = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=2, supertonic=so.OfflineTtsSupertonicModelConfig(**{a: M + b for a, b in dict(
        duration_predictor='duration_predictor.int8.onnx', text_encoder='text_encoder.int8.onnx', vector_estimator='vector_estimator.int8.onnx', vocoder='vocoder.int8.onnx', tts_json='tts.json', unicode_indexer='unicode_indexer.bin', voice_style='voice.bin').items()}))))
    g = so.GenerationConfig(); g.sid = SES; g.num_steps = 10; g.speed = 0.97; g.silence_scale = 0.3; g.extra = {'lang': 'tr'}
    for i, k in enumerate(K):
        y = f'{D}/{k["k"]}.m4a'
        if i % n != p or os.path.exists(y): continue
        r = t.generate(metin(k), g); x = np.asarray(r.samples, np.float32)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(r.sample_rate), '-ac', '1', '-i', '-', '-af', 'highpass=f=70,loudnorm=I=-18:TP=-2:LRA=7,afade=t=in:d=0.02', '-ar', '24000', '-c:a', 'aac', '-b:a', '32k', '-movflags', '+faststart', y + '.tmp.m4a'], input=x.tobytes(), check=True)
        os.replace(y + '.tmp.m4a', y); print(i, k['oyun'], k['baslik'], flush=True)
    if n == 1:
        A = {k['k'] for k in K}
        for f in os.listdir(D):
            if f.split('.')[0] not in A: os.remove(f'{D}/{f}')
        json.dump(' '.join(sorted(A)), open('src/app/games/shared/ses/liste.json', 'w'))
