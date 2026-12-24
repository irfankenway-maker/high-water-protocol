# Records every line in src/sim/lines.js with the free Kokoro voices and packs them: public/audio/voices.bin (mp3 pieces) and voices.json (where each one is, and how long).
# python3 tools/voices.py KOKORO_FOLDER   (needs kokoro-onnx, soundfile, numpy, ffmpeg; the folder holds the model and voices-v1.0.bin)
import sys, os, json, subprocess, tempfile, pathlib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = pathlib.Path(sys.argv[1]); ROOT = pathlib.Path(__file__).resolve().parent.parent
only = sys.argv[2:]  # speakers to record again; the rest is kept
K = Kokoro(str(next(D.glob('kokoro*.onnx'))), str(D / 'voices-v1.0.bin'))
L = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import {VOICE,CALLS} from './src/sim/lines.js'; process.stdout.write(JSON.stringify([VOICE,CALLS]))"], cwd=ROOT))
RADIO = 'highpass=f=320,lowpass=f=3600,acompressor=threshold=-24dB:ratio=5:makeup=6,asoftclip=type=tanh,loudnorm=I=-18:TP=-2'
EAR = 'highpass=f=170,lowpass=f=6200,acompressor=threshold=-22dB:ratio=4:makeup=5,loudnorm=I=-18:TP=-2'
MASK = 'highpass=f=240,lowpass=f=2700,acompressor=threshold=-26dB:ratio=7:makeup=8,asoftclip=type=tanh,loudnorm=I=-17:TP=-2'
DEEP = 'asetrate=24000*{p},aresample=24000,atempo={t},highpass=f=90,lowpass=f=5200,acompressor=threshold=-24dB:ratio=5:makeup=6,aecho=0.8:0.5:22:0.18,loudnorm=I=-17:TP=-2'
SEA = 'highpass=f=130,lowpass=f=4600,acompressor=threshold=-24dB:ratio=5:makeup=6,aecho=0.8:0.4:35:0.14,loudnorm=I=-17:TP=-2'
# who: voice or a blend of two, speed, language, sound
WHO = {
    'ops': ('bf_emma', 1.06, 'en-gb', RADIO), 'mei': ({'af_kore': .7, 'af_nicole': .3}, 1.12, 'en-us', EAR), 'dev': ('am_michael', 1.12, 'en-us', EAR),
    'rask': ('am_onyx', 1.0, 'en-us', DEEP.format(p=.9, t=1.08)), 'voss': ('bm_george', 1.0, 'en-gb', DEEP.format(p=.94, t=1.04)),
    'wall': ('am_onyx', .98, 'en-us', DEEP.format(p=.84, t=1.12)), 'mortar': ('bm_lewis', 1.02, 'en-gb', DEEP.format(p=.93, t=1.05)), 'keeper': ('bm_daniel', 1.08, 'en-gb', DEEP.format(p=1.0, t=1.02)), 'hawk': ({'bm_fable': .6, 'bm_george': .4}, .94, 'en-gb', DEEP.format(p=.96, t=1.0)), 'blade': ('am_fenrir', 1.16, 'en-us', DEEP.format(p=.98, t=1.06)),
    'ferry': ({'am_onyx': .5, 'bm_lewis': .5}, .9, 'en-gb', DEEP.format(p=.8, t=1.14)), 'r1': ('am_puck', 1.2, 'en-us', SEA), 'r2': ({'bm_daniel': .6, 'am_adam': .4}, 1.18, 'en-gb', SEA),
    'yard': ('af_sarah', .96, 'en-us', 'highpass=f=420,lowpass=f=3000,acompressor=threshold=-26dB:ratio=6:makeup=7,aecho=0.8:0.6:90|180:0.35|0.18,asoftclip=type=tanh,loudnorm=I=-17:TP=-2'),
    'dir': ({'bf_isabella': .6, 'bf_alice': .4}, .98, 'en-gb', 'highpass=f=90,acompressor=threshold=-22dB:ratio=3:makeup=4,aecho=0.8:0.5:60|130:0.18|0.09,loudnorm=I=-17:TP=-2'), 'kes': ('am_adam', 1.14, 'en-us', RADIO),
    's1': ('am_eric', 1.22, 'en-us', MASK), 's2': ({'am_fenrir': .6, 'am_onyx': .4}, 1.2, 'en-us', MASK),
}
def voice(v):
    if isinstance(v, str): return v
    return sum(K.get_voice_style(k) * w for k, w in v.items())
jobs = {}
for k, (w, t) in L[0].items(): jobs[k] = (w, t)
for w, G in L[1].items():
    for k, T in G.items():
        for i, t in enumerate(T):
            for s in ({'foe': ['s1', 's2'], 'sea': ['r1', 'r2']}.get(w, [w])): jobs[f'{s}.{k}.{i}'] = (s, t)
A = ROOT / 'public/audio'; old, blob = {}, b''
if only and (A / 'voices.json').exists(): old = json.loads((A / 'voices.json').read_text()); blob = (A / 'voices.bin').read_bytes()
out, idx = bytearray(), {}
with tempfile.TemporaryDirectory() as tmp:
    for k, (w, t) in jobs.items():
        if only and w not in only and k in old: a, n, s = old[k]; idx[k] = [len(out), n, s]; out += blob[a:a + n]; continue
        v, sp, lang, fx = WHO[w]; t = t.replace('’', "'")
        x, sr = K.create(t, voice=voice(v), speed=sp, lang=lang); q = np.where(np.abs(x) > .012)[0]; x = x[max(0, q[0] - 600):q[-1] + 2400] if len(q) else x
        a, b = f'{tmp}/a.wav', f'{tmp}/b.mp3'; sf.write(a, x, sr)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', a, '-af', fx + ',afade=t=in:d=0.02', '-ar', '24000', '-ac', '1', '-b:a', '48k', '-write_xing', '0', '-map_metadata', '-1', b], check=True)
        m = open(b, 'rb').read(); idx[k] = [len(out), len(m), round(len(x) / sr, 2)]; out += m
(A / 'voices.bin').write_bytes(out); (A / 'voices.json').write_text(json.dumps(idx, separators=(',', ':'))); print(len(idx), 'lines', len(out) // 1024, 'KB', round(sum(q[2] for q in idx.values())), 's')
