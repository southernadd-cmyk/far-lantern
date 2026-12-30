# Needs numpy and pillow. python tools/build_people.py <folder holding packs/people1 (women) and packs/people2 (men)> tools
import glob,os,sys; sys.path.insert(0,sys.argv[2]); from pack_models import *
W=sys.argv[1]; m={}; sl={}
for d,t in (('people1','w'),('people2','m')):
    for p in sorted(glob.glob(W+f'/packs/{d}/glTF/*.gltf')):
        k=t+os.path.basename(p)[:-5]; sl[k]={}; m[k]=model(p,'Idle' if 1 else None,0,('pistol','sword','gun'),sl[k])
        print(k,m[k][1].round(2),[(a,len(v[0])//3) for a,v in m[k][0].items()],'head',m[k][0]['head'][0].min(0).round(2),m[k][0]['head'][0].max(0).round(2)); print('   ',sl[k])
m.pop('mSwat')
for k in m:
    if k not in ('mWorker','wWorker','mSpacesuit','wSciFi','mAdventurer','wCasual'): m[k][0].pop('legs')
pack(m,W+'/people.bin',sl)
