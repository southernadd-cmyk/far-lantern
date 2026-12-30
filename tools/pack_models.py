# GLB files -> one small file: JSON header, then for each part int16 positions, int8 normals, uint8 colours, uint16 indices.
# Colours are baked from the texture. Skinned models are posed from a named animation, with the head as a part of its own.
import json,struct,sys,io,os
import numpy as np
from PIL import Image
def load(p):
    if p.endswith('.gltf'):
        import base64; j=json.load(open(p)); return j,base64.b64decode(j['buffers'][0]['uri'].split(',',1)[1]),os.path.dirname(p)
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; bn=b[o+8:] if o<len(b) else b''; return j,bn,os.path.dirname(p)
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,b,i):
    a=j['accessors'][i]; n=NC[a['type']]; d=np.dtype(CT[a['componentType']]); v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or d.itemsize*n
    if st==d.itemsize*n: r=np.frombuffer(b,d,a['count']*n,o).reshape(-1,n)
    else: r=np.stack([np.frombuffer(b,d,n,o+k*st) for k in range(a['count'])])
    r=r.astype('f8')
    if a.get('normalized'): r/=np.iinfo(d).max
    return r
def M(t,q,s):
    x,y,z,w=q; m=np.eye(4); m[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(s); m[:3,3]=t; return m
def tex(j,b,d,i):
    im=j['images'][j['textures'][i]['source']]
    if 'bufferView' in im: v=j['bufferViews'][im['bufferView']]; o=v.get('byteOffset',0); f=io.BytesIO(b[o:o+v['byteLength']])
    else: f=os.path.join(d,im['uri'].replace('%20',' '))
    return np.asarray(Image.open(f).convert('RGB'))
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.power(np.maximum(c,1e-9),1/2.4)-.055)
def model(p,anim=None,at=.0,skip=(),slots=None,aim=None,joints=None):
    # aim: bone -> the way it should point, in the order given. joints: filled with where every bone ends up.
    j,b,d=load(p); N=j['nodes']; T=[(n.get('translation',[0,0,0]),n.get('rotation',[0,0,0,1]),n.get('scale',[1,1,1])) for n in N]
    if anim:
        an=[a for a in j.get('animations',[]) if a['name'].split('|')[-1].lower()==anim.lower()]
        if not an: raise SystemExit(f"{p}: no {anim} in {[a['name'] for a in j.get('animations',[])]}")
        for c in an[0]['channels']:
            s=an[0]['samplers'][c['sampler']]; ts=acc(j,b,s['input'])[:,0]; k=int(np.argmin(abs(ts-ts[-1]*at))); out=acc(j,b,s['output']); k=k*3+1 if s.get('interpolation')=='CUBICSPLINE' else k; n=c['target']['node']; q=list(T[n]); q[{'translation':0,'rotation':1,'scale':2}[c['target']['path']]]=out[k]; T[n]=tuple(q)
    fix={}; G=[None]*len(N); par={c:i for i,n in enumerate(N) for c in n.get('children',[])}
    def g(i):
        if G[i] is None: L=fix[i] if i in fix else np.array(N[i]['matrix']).reshape(4,4).T if 'matrix' in N[i] else M(*T[i]); G[i]=g(par[i])@L if i in par else L
        return G[i]
    for bone,way in (aim or {}).items():
        i=next(k for k,n in enumerate(N) if n.get('name')==bone); c=N[i]['children'][0]; a=g(c)[:3,3]-g(i)[:3,3]; a/=np.linalg.norm(a); w=np.array(way,float); w/=np.linalg.norm(w)
        v=np.cross(a,w); K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); R=np.eye(4); R[:3,:3]=np.eye(3)+K+K@K/(1+a@w); W=g(i).copy(); at0=W[:3,3].copy(); W=R@W; W[:3,3]=at0; fix[i]=np.linalg.inv(g(par[i]))@W; G=[None]*len(N)
    if joints is not None: joints.update({n.get('name'):g(i)[:3,3] for i,n in enumerate(N)})
    parts={'body':[],'head':[],'eye':[],'legs':[]}; neck=None
    for i,n in enumerate(N):
        if 'mesh' not in n or any(s in n.get('name','').lower() for s in skip): continue
        for q in j['meshes'][n['mesh']]['primitives']:
            A=q['attributes']; P=acc(j,b,A['POSITION']); Q=acc(j,b,A['NORMAL']); I=acc(j,b,q['indices'])[:,0].astype(int); mt=j['materials'][q['material']] if 'material' in q else {}; pb=mt.get('pbrMetallicRoughness',{}); col=np.tile(np.array(pb.get('baseColorFactor',[1,1,1,1])[:3]),(len(P),1)); col=srgb(col)
            if 'baseColorTexture' in pb and 'TEXCOORD_0' in A:
                t=tex(j,b,d,pb['baseColorTexture']['index']); uv=acc(j,b,A['TEXCOORD_0'])%1; tr=I.reshape(-1,3)
                # one colour per triangle, taken at its middle, so gradients stay but seams do not bleed
                col=col*t[(uv[:,1]*(t.shape[0]-1)).astype(int),(uv[:,0]*(t.shape[1]-1)).astype(int)]/255
            if slots is not None:
                mn=mt.get('name','?'); slots.setdefault(mn,'#%02x%02x%02x'%tuple(int(round(x*255)) for x in srgb(np.array(pb.get('baseColorFactor',[1,1,1,1])[:3])))); col=np.zeros((len(P),3)); col[:,0]=list(slots).index(mn)/255
            isH=np.zeros(len(P),bool)
            if 'skin' in n:
                sk=j['skins'][n['skin']]; ib=acc(j,b,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); J=np.array([g(k)@ib[x] for x,k in enumerate(sk['joints'])]); w=acc(j,b,A['WEIGHTS_0']); jn=acc(j,b,A['JOINTS_0']).astype(int); w=w/np.maximum(w.sum(1,keepdims=True),1e-9); X=np.einsum('vk,vkab->vab',w,J[jn]); hs=[x for x,k in enumerate(sk['joints']) if 'head' in N[k].get('name','').lower() or any('head' in N[a].get('name','').lower() for a in anc(par,k))]; isH=(w*np.isin(jn,hs)).sum(1)>.5
                hn=[k for k in sk['joints'] if N[k].get('name','').lower().startswith('head')]; neck=g(hn[0])[:3,3] if hn else neck
            else: X=np.tile(g(i),(len(P),1,1))
            P=np.einsum('vab,vb->va',X[:,:3,:3],P)+X[:,:3,3]; Q=np.einsum('vab,vb->va',X[:,:3,:3],Q); Q/=np.maximum(np.linalg.norm(Q,axis=1,keepdims=True),1e-9); tr=I.reshape(-1,3); h=isH[tr].sum(1)>1
            leg=slots is not None and any(z in n.get('name','') for z in ('Feet','Legs','Pants')); eye=slots is not None and mt.get('name')=='Eye'
            for k,sel in ((('eye',h),) if eye else (('head',h),))+((('legs',~h),) if leg else (('body',~h),)):
                f=tr[sel].ravel()
                if len(f): parts[k].append((P[f],Q[f],np.clip(np.round(col[f]*255),0,255)))
    return {k:[np.concatenate(z) for z in zip(*v)] for k,v in parts.items() if v},neck
def anc(par,k):
    r=[]
    while k in par: k=par[k]; r.append(k)
    return r
def pack(models,out,slots={},rest={}):
    head={}; blob=bytearray()
    for name,(parts,neck) in models.items():
        P=np.concatenate([v[0] for v in parts.values()]); lo,hi=P.min(0),P.max(0); s=float(abs(P).max())/32767 or 1; h={'s':s,'lo':lo.round(3).tolist(),'hi':hi.round(3).tolist(),'p':{}}
        if name in slots: h['m']=slots[name]
        if name in rest: h['rest']=round(float(rest[name]),4)
        if neck is not None: h['neck']=np.round(neck,4).tolist()
        for k,(p,q,c) in parts.items():
            V=np.concatenate([np.round(p/s),np.round(q*30)*4,c],1).astype('i4'); u,ix=np.unique(V,axis=0,return_inverse=True); ix=ix.ravel()
            tri=ix.reshape(-1,3); tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])]; assert len(u)<65536,name
            while len(blob)%4: blob.append(0)
            h['p'][k]=[len(blob),len(u),tri.size]; blob+=u[:,:3].astype('<i2').tobytes()+u[:,3:6].astype('i1').tobytes()+u[:,6:9].astype('u1').tobytes()+tri.astype('<u2').tobytes()
        head[name]=h
    H=json.dumps(head,separators=(',',':')).encode(); H+=b' '*(-len(H)%4); open(out,'wb').write(struct.pack('<I',len(H))+H+blob); print(out,len(models),'models',(4+len(H)+len(blob))//1024,'K')
