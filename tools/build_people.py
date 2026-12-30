# Needs numpy and pillow. python tools/build_people.py <folder holding packs/people1 (women) and packs/people2 (men)> tools
import glob,os,sys; sys.path.insert(0,sys.argv[2]); from pack_models import *
# 'sit' is the body with both arms brought forward, to rest on a table; 'rest' is how high the wrists then are.
SIT={}
for s,x in (('L',1),('R',-1)): SIT.update({f'UpperArm.{s}':(x*.3,-.86,.42),f'LowerArm.{s}':(-x*.2,-.02,.95),f'Wrist.{s}':(-x*.45,-.08,.88)})
W=sys.argv[1]; m={}; sl={}; rest={}
for d,t in (('people1','w'),('people2','m')):
    for p in sorted(glob.glob(W+f'/packs/{d}/glTF/*.gltf')):
        k=t+os.path.basename(p)[:-5]; sl[k]={}; m[k]=model(p,'Idle' if 1 else None,0,('pistol','sword','gun'),sl[k]); J={}; m[k][0]['sit']=model(p,'Idle',0,('pistol','sword','gun'),sl[k],SIT,J)[0]['body']; rest[k]=(J['Wrist.L'][1]+J['Wrist.R'][1])/2; print(k,'shoulder',J['UpperArm.L'].round(2),'elbow',J['LowerArm.L'].round(2),'wrist',J['Wrist.L'].round(2),J['Wrist.R'].round(2))
        print(k,m[k][1].round(2),[(a,len(v[0])//3) for a,v in m[k][0].items()],'head',m[k][0]['head'][0].min(0).round(2),m[k][0]['head'][0].max(0).round(2)); print('   ',sl[k])
m.pop('mSwat')
for k in m:
    if k not in ('mWorker','wWorker','mSpacesuit','wSciFi','mAdventurer','wCasual'): m[k][0].pop('legs'); m[k][0].pop('body')
pack(m,W+'/people.bin',sl,rest)
