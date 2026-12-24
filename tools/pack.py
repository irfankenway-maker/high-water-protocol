"""Takes the bodies, movements, guns and sounds this game needs out of Cold Entry's packed files (same owner, CC0 sources). python3 tools/pack.py COLD_ENTRY"""
import json, sys, os, re
src = sys.argv[1]+'/public/'; J = json.load(open(src+'data/people.json')); big = open(src+'data/people.bin', 'rb').read(); files = {}
BODY = ['s1', 's2', 's3', 'a5', 'a10']; GUN = ['falk41', 'auto12', 'battle', 'falk7', 'pistol']; EXTRA = ['rifle', 'carbine.dot', 'carbine.hider', 'carbine.holo', 'carbine.grip', 'carbine.can', 'bang']
want = [b+i for b in BODY for i in '01']+[k for k in J['mesh'] if k.split('.')[0] in GUN and '.' in k]+EXTRA
out = bytearray(); mesh = {}
def put(b):
    while len(out) % 4: out.append(0)
    o = len(out); out.extend(b); return o
for k in want:
    e = J['mesh'][k]; d = big
    if 'f' in e: d = files.setdefault(e['f'], open(src+f"data/people/{e['f']}.bin", 'rb').read())
    n = e['n']; g = {'n': n}; g['i'] = [put(d[e['i'][0]:e['i'][0]+e['i'][1]*2]), e['i'][1]]; g['p'] = [put(d[e['p'][0]:e['p'][0]+n*6]), e['p'][1]]; g['nrm'] = put(d[e['nrm']:e['nrm']+n*4]); g['u'] = [put(d[e['u'][0]:e['u'][0]+n*4]), e['u'][1]]
    for q in 'bwmt':
        if q in e: g[q] = put(d[e[q]:e[q]+n*4])
    mesh[k] = g
m = len(J['keep']); clips = {}
for k, (o, n, v, loop) in J['clips'].items():
    if k in ('scared', 'cower', 'look', 'down'): continue
    size = n*m*8+n*6; clips[k] = [put(big[o:o+size]), n, v, loop]
json.dump({**{k: v for k, v in J.items() if k not in ('mesh', 'clips', 'people')}, 'people': {k: J['people'][k] for k in BODY}, 'mesh': mesh, 'clips': clips}, open('public/data/people.json', 'w'), separators=(',', ':')); open('public/data/people.bin', 'wb').write(out); print(len(out)//1024, 'KB', J.keys())
S = json.load(open(src+'audio/sounds.json')); b = open(src+'audio/sounds.bin', 'rb').read(); o = bytearray(); T = {}
for k, L in S.items():
    if k in 'open push latch burst lock pick lamp nvgon nvgoff tie tape click kick house dread car hush9 hushp skull varga heavy'.split(): continue
    T[k] = []
    for a, n in L: T[k].append([len(o), n]); o.extend(b[a:a+n])
json.dump(T, open('public/audio/sounds.json', 'w'), separators=(',', ':')); open('public/audio/sounds.bin', 'wb').write(o); print(len(o)//1024, 'KB sounds')
