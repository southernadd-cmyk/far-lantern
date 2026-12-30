# Needs numpy, pillow and opencv. python tools/build_planets.py <folder of clay pictures> [names]
# Cuts the clay planets, town planets, stars and townscapes out of the planets-<n>.png pictures.
import os,sys; import numpy as np, cv2; from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/'); ART=sys.argv[1]; ONLY=sys.argv[2:]
# Plain balls: picture, middle, radius. They are cut as true circles.
BALLS={'garden-1':(5,597,304,40),'garden-2':(5,72,406,44),'garden-3':(1,432,165,26),
 'gas-1':(2,295,160,51),'gas-2':(4,156,103,59),'gas-3':(4,377,101,57),'gas-4':(4,264,244,55),'gas-5':(4,375,369,56),'gas-6':(3,244,218,70),'gas-7':(4,83,250,56),'gas-8':(4,98,408,45),
 'rock-1':(3,633,384,57),'rock-2':(4,697,87,40),'rock-3':(6,373,416,37),'rock-4':(5,567,73,29),
 'ocean-1':(2,511,82,44),'ocean-2':(2,576,213,49),'ocean-3':(4,558,153,45),'ocean-4':(4,619,406,48),'ocean-5':(5,689,100,47),'ocean-6':(1,235,278,45),
 'lava-1':(5,165,290,42),'lava-2':(2,370,279,57),
 'ice-1':(2,243,291,54),'ice-2':(5,72,100,47),'ice-3':(3,141,118,37),'ice-4':(5,708,380,48),'ice-5':(1,187,408,34),
 'desert-1':(2,241,428,43),'desert-2':(5,577,432,43),'desert-3':(6,186,334,43),'desert-4':(3,274,383,37),'desert-5':(5,211,97,34)}
# Everything else: picture, and a box around it. Rings, towers and lumps are kept.
SHAPES={'gas-r1':(3,(14,268,194,424)),'gas-r2':(3,(564,100,726,232)),'garden-4':(6,(350,204,444,306)),'garden-5':(6,(466,328,600,478)),'garden-6':(6,(576,146,660,240)),'lava-3':(5,(258,156,500,406)),
 
 'city-7':(21,(20,4,748,508)),'city-8':(22,(20,4,748,508)),'city-9':(23,(20,4,748,508)),'city-10':(24,(20,4,748,508)),'city-11':(25,(20,4,748,508)),'garden-7':(26,(20,4,748,508)),'garden-8':(27,(20,4,748,508)),'garden-9':(28,(20,4,748,508)),'garden-10':(30,(20,4,748,508)),'garden-11':(31,(20,4,748,508)),'garden-12':(32,(20,4,748,508)),'earth':(33,(20,4,748,508)),'ocean-7':(34,(20,4,748,508)),'ocean-8':(35,(20,4,748,508)),'garden-13':(36,(20,4,748,508)),'garden-14':(37,(20,4,748,508)),'ocean-9':(38,(20,4,748,508)),'ice-6':(39,(20,4,748,508)),'ocean-10':(40,(20,4,748,508)),
 'ice-7':(42,(20,4,748,508)),'garden-15':(43,(20,4,748,508)),'ocean-11':(44,(20,4,748,508)),'city-12':(46,(20,4,748,508)),'city-13':(47,(20,4,748,508)),'city-14':(49,(20,4,748,508)),'ocean-12':(56,(20,4,748,508)),'city-20':(78,(20,4,748,508)),'city-21':(79,(20,4,748,474)),'rock-5':(74,(20,4,748,508)),'city-19':(77,(20,4,748,508)),'city-18':(73,(20,4,748,460)),'garden-21':(64,(20,4,748,508)),'city-16':(67,(20,4,748,508)),'city-17':(68,(20,4,748,508)),'ocean-13':(59,(20,4,748,508)),'garden-17':(60,(20,4,748,508)),'garden-18':(61,(20,4,748,508)),'garden-19':(62,(20,4,748,508)),'garden-20':(63,(20,4,748,508)),'city-15':(50,(20,4,748,508)),
 'city-2':(13,(180,20,585,455)),'city-3':(20,(205,45,560,440)),'city-4':(9,(145,72,625,480)),'city-5':(15,(168,28,600,478)),'city-6':(12,(98,30,664,466)),'city-1':(17,(255,155,565,502))}
HULL=['ocean-12'] # pink lumps on the rim, which would be taken for backdrop
ROUND=['garden-13','garden-7','garden-17','garden-18','garden-19','garden-20']
OVAL={'city-19':((357,275),(318,322),0),'city-18':((371,252),(392,390),0),'city-17':((361,254),(470,425),0)} # pink clay on top: the ball itself, middle and size, is kept whole # dark undersides, which would be taken for shadow
def pinks(a): # how much each spot is backdrop, in light or in shadow
    a=np.maximum(a.astype('float32'),1); h=cv2.cvtColor((a/255).clip(0,1),cv2.COLOR_RGB2HSV); hue,s,v=h[...,0],h[...,1],h[...,2]; m=((hue-322)/6).clip(0,1)*((353-hue)/5).clip(0,1)*((s-.30)/.1).clip(0,1); dark=((hue-335)/5).clip(0,1)*((s-.6)/.06).clip(0,1)*((.7-v)/.08).clip(0,1)*((v-.16)/.06).clip(0,1)
    H,W=v.shape; Y,X=np.mgrid[-1:1:H*1j,-1:1:W*1j]; B=np.stack([np.ones_like(X),X,Y,X*X,Y*Y,X*Y],-1).astype('float32'); c=a/a.sum(-1,keepdims=True); keep=m>.7; st=max(1,H*W//60000) # and whatever has the backdrop's own tint thereabouts
    if keep.mean()<.04: return np.maximum(m,dark)
    for _ in range(4): k=np.linalg.lstsq(B[keep][::st],c[keep][::st],rcond=None)[0]; d=np.abs(c-B@k).sum(-1); keep=(m>.7)&(d<.05)
    return np.maximum(np.maximum(m,dark),((.06-d)/.02).clip(0,1)*((v-.2)/.06).clip(0,1))
def blacks(a): # the same, for pictures taken on black
    h=cv2.cvtColor((a/255).clip(0,1).astype('float32'),cv2.COLOR_RGB2HSV); return ((.4-h[...,2])/.05).clip(0,1)*np.maximum(((.4-h[...,1])/.1).clip(0,1),((.09-h[...,2])/.03).clip(0,1))
def grab(n): return np.asarray(Image.open(os.path.join(ART,f'planets-{n}.png')).convert('RGB')).astype('float32')
def save(rgb,al,name,big):
    H,W=al.shape; k=big/max(H,W); im=np.dstack([rgb,al*255]); 
    if k>1: im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4); b=cv2.GaussianBlur(im,(0,0),2.2); im[...,:3]+=(im[...,:3]-b[...,:3])*.7
    else: im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    f=ROOT+name+'.webp'; Image.fromarray(im.clip(0,255).astype('uint8')).save(f,quality=82,method=3); print(name,im.shape[1],im.shape[0],os.path.getsize(f)//1024,'KB')
want=lambda n: not ONLY or n in ONLY
for n,(p,x,y,r) in BALLS.items():
    if not want(n): continue
    a=grab(p); bad=pinks(a); Y,X=np.mgrid[0:512,0:768]
    z=np.s_[y-r-14:y+r+15,x-r-14:x+r+15]; YY,XX,b=Y[z],X[z],bad[z]
    def fit(R,cx,cy): d=np.hypot(XX-cx,YY-cy); inn=d<R; out=(d>=R)&(d<R+4); return (1-b[inn]).sum()-6*b[inn].sum()-1.2*(1-b[out]).sum(),float(R),cx,cy
    best=max(fit(r+q,x+dx,y+dy) for q in range(-5,6,2) for dx in range(-6,7,3) for dy in range(-6,7,3)) # settle the circle on the clay itself: roughly, then closely
    for _ in range(2): _s,R,cx,cy=best; best=max(fit(R+q,cx+dx,cy+dy) for q in (-1,0,1) for dx in (-1,0,1) for dy in (-1,0,1))
    _,R,cx,cy=best; R-=.8; k=4; m=int(R+3); q=cv2.resize(a[cy-m:cy+m+1,cx-m:cx+m+1],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); c=(m+.5)*k-.5; YY,XX=np.mgrid[0:q.shape[0],0:q.shape[1]]; D=np.hypot(XX-c,YY-c); al=((R*k-D)/3+.5).clip(0,1); g=np.where(D>.84*R*k,(.84*R*k+(D-.84*R*k)*.5)/np.maximum(D,1),1); q=cv2.remap(q,((XX-c)*g+c).astype('float32'),((YY-c)*g+c).astype('float32'),cv2.INTER_LINEAR); # the rim is stretched from just inside, where no pink shines on it
    e=int(c-R*k); q,al=q[e:-e or None,e:-e or None],al[e:-e or None,e:-e or None]; save(q,al.astype('float32'),'clay/planet-'+n,340 if r<40 else 420)
def cut(a,pk,fill=260,hull=False,ball=False,oval=None):
    k=3; pk=cv2.resize(pk.astype('float32'),None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC).clip(0,1); a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC).clip(0,255); m=(cv2.GaussianBlur(pk,(0,0),2)<.4).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))); n,L,st,_=cv2.connectedComponentsWithStats(m); m=(L==1+st[1:,4].argmax()).astype('uint8')
    n,L,st,_=cv2.connectedComponentsWithStats(1-m); rim=np.unique(np.r_[L[0],L[-1],L[:,0],L[:,-1]]); m=np.where((m==0)&(st[L,4]<fill*k*k)&~np.isin(L,rim),1,m)
    if hull: q=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len); m=cv2.fillPoly(m*0,[cv2.convexHull(q)],1)
    if oval: (x,y),(w,h),g=oval; m=cv2.ellipse(m,((x*k,y*k),(w*k,h*k),g),1,-1)
    if ball: q=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len); (x,y),(w,h),g=cv2.fitEllipse(cv2.convexHull(q)); m=cv2.ellipse(m,((x,y),(w*.955,h*.955),g),1,-1)
    al=((cv2.GaussianBlur(m.astype('float32'),(0,0),2)-.5)*2.4+.2).clip(0,1)
    near=1-cv2.dilate(1-(al>.6).astype('uint8'),np.ones((9,9))); g=cv2.GaussianBlur(np.dstack([a*near[...,None],near]).astype('float32'),(0,0),4); fix=g[...,:3]/np.maximum(g[...,3:],.02); edge=np.clip(pk*2.5,0,1)[...,None]*(1-near[...,None]); return a*(1-edge)+fix*edge,al
for n,(p,(x0,y0,x1,y1)) in SHAPES.items():
    if not want(n): continue
    A=grab(p); a,al=cut(A[y0:y1,x0:x1],(blacks if A[:9].mean()<70 else pinks)(A)[y0:y1,x0:x1],1e9 if p>20 else 260,n in HULL,n in ROUND,OVAL.get(n)); ys,xs=np.where(al>.1); s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1]; save(a[s],al[s],'clay/planet-'+n,600 if n[:4]=='city' else 500)
# The little star, in the colours real stars come in.
if want('star'):
    A=grab(2); z=np.s_[250:298,488:526]; hue=cv2.cvtColor(A[z]/255,cv2.COLOR_RGB2HSV)[...,0]; a,al=cut(A[z],np.maximum(((28-hue)/6).clip(0,1),((hue-60)/6).clip(0,1))); ys,xs=np.where(al>.1); s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1]; a,al=a[s],al[s]; l=a.max(-1)/np.median(a.max(-1)[al>.9])
    for n,c in {'blue':(158,200,255),'white':(240,242,246),'yellow':(255,206,92),'orange':(255,160,84),'red':(232,98,72)}.items(): save(np.array(c,'float32')*(l[...,None]**1.1),al,'clay/star-'+n,120)
# Whole scenes, with the pink backdrop changed for a clay sky. solid: from this line down, nothing is backdrop.
for n,(p,solid,sky) in {'title':(19,402,'ocean'),'town-desert':(10,300,'lava'),'town-ocean':(16,512,'ice'),'land-bushes':(29,236,'garden'),'land-volcano':(45,512,'gas'),'town-hill':(48,512,'garden'),'town-rocks':(51,512,'desert'),'town-light':(57,512,'ocean'),'town-grey':(82,512,'ocean'),'town-moor':(83,512,'gas'),'town-reef':(70,372,'ice'),'town-yellow':(72,420,'lava'),'orbit':(41,512,'rock'),'town-red':(54,335,'lava')}.items():
    if not want(n): continue
    a=grab(p); k=2; big=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4).clip(0,255); pb=cv2.resize(pinks(a).astype('float32'),None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC).clip(0,1); m=(cv2.GaussianBlur(pb,(0,0),1.6)<.45).astype('uint8'); body=np.zeros_like(m); body[solid*k:]=1
    if n=='town-red': body=cv2.fillPoly(body*0,[np.array([(110,335),(40,385),(14,412),(16,512),(752,512),(750,402),(690,335)])*k],1)
    if n=='town-moor': m[420*k:,736*k:]=0 # a dark corner of the backdrop
    if n=='town-reef': body=cv2.circle(body,(367*k,104*k),29*k,1,-1) # a coral moon, near the backdrop's own pink
    m=np.maximum(m,body); q,L,st,_=cv2.connectedComponentsWithStats(m); m=((L>0)&(st[L,4]>(20000 if p<70 else 900))).astype('uint8'); q,L,st,_=cv2.connectedComponentsWithStats(1-m); m=np.where((m==0)&(st[L,4]<(9000 if n=='town-red' else 500)),1,m)
    al=((cv2.GaussianBlur(m.astype('float32'),(0,0),1.6)-.5)*2.2+.22).clip(0,1); al=np.maximum(al,cv2.erode(body,np.ones((7,7)))); near=cv2.erode((al>.6).astype('uint8'),np.ones((9,9))); g=cv2.GaussianBlur(np.dstack([big*near[...,None],near]).astype('float32'),(0,0),4); e=(pb*2.5).clip(0,1)[...,None]*(1-near[...,None]); big=big*(1-e)+g[...,:3]/np.maximum(g[...,3:],.02)*e
    h=cv2.cvtColor((big/255).clip(0,1).astype('float32'),cv2.COLOR_RGB2HSV)[...,0]; w=cv2.GaussianBlur(cv2.dilate((al<.5).astype('uint8'),np.ones((25,25))).astype('float32'),(0,0),4)*((h-305)/12).clip(0,1); w=w*(1-cv2.GaussianBlur(body.astype('float32'),(0,0),2)); big=big*(1-w[...,None])+(big.mean(-1)*.8*w)[...,None]*np.array([1,1.03,1.05]) # no pink shine left along the skyline
    s=np.asarray(Image.open(ROOT+f'rooms/sky-{sky}.webp').convert('RGB').resize((1536,1024),3)).astype('float32'); out=big*al[...,None]+s*(1-al[...,None]); out=cv2.resize(out,(1152,768),interpolation=cv2.INTER_AREA); f=ROOT+f'rooms/{n}.webp'; Image.fromarray(out.clip(0,255).astype('uint8')).save(f,quality=82,method=3); print(n,os.path.getsize(f)//1024,'KB')
# Pink clay on pink: the backdrop stays, as a dusk sky that darkens upwards.
for n,(p,floor) in {'town-castles':(52,250),'town-candy':(53,330),'land-pink':(55,350),'land-pebbles':(65,310),'land-mushrooms':(69,330),'town-moons':(66,410),'town-pools':(71,360),'town-street':(75,330),'town-towers':(76,200),'town-works':(80,400),'town-pipes':(81,400)}.items():
    if not want(n): continue
    a=cv2.resize(grab(p),(1152,768),interpolation=cv2.INTER_LANCZOS4).clip(0,255); w=cv2.GaussianBlur(cv2.erode(pinks(a).astype('float32'),np.ones((3,3))),(0,0),1.2); y=(1-np.arange(768)/(floor*1.5)).clip(0,1)[:,None]**.7; t=(w*y)[...,None]; out=a*(1-t+t*np.array([.34,.42,.66])); f=ROOT+f'rooms/{n}.webp'; Image.fromarray(out.clip(0,255).astype('uint8')).save(f,quality=82,method=3); print(n,os.path.getsize(f)//1024,'KB')
# The green world: the view from orbit, and a globe rolled from the same clay.
if want('orbit-green'):
    a=grab(58); big=cv2.resize(a,(1152,768),interpolation=cv2.INTER_LANCZOS4).clip(0,255); v=cv2.GaussianBlur(big.max(-1),(0,0),2); q,L=cv2.connectedComponents((v<62).astype('uint8')); m=cv2.morphologyEx((L==L[60,1100]).astype('uint8'),cv2.MORPH_OPEN,np.ones((5,5))); w=cv2.GaussianBlur(m.astype('float32'),(0,0),1.5)[...,None]
    s=np.asarray(Image.open(ROOT+'rooms/sky-garden.webp').convert('RGB').resize((1152,768),3)).astype('float32'); f=ROOT+'rooms/orbit-green.webp'; Image.fromarray((big*(1-w)+s*w).clip(0,255).astype('uint8')).save(f,quality=82,method=3); print('orbit-green',os.path.getsize(f)//1024,'KB')
if want('garden-16'):
    a=grab(58); N=500; Y,X=np.mgrid[-1:1:N*1j,-1:1:N*1j].astype('float32'); r=np.hypot(X,Y); z=np.sqrt((1-r*r).clip(0,1)); k=np.where(r>1e-3,np.arcsin(r.clip(0,1))/np.maximum(r,1e-3)/1.5708,.6366); q=cv2.remap(a,(238+X*k*203).astype('float32'),(302+Y*k*203).astype('float32'),cv2.INTER_CUBIC); q=q*(.42+.75*(z*.75-X*.2-Y*.4).clip(0,1.2))[...,None]*1.25; save(q,((1-r)*N/4+.2).clip(0,1),'clay/planet-garden-16',500)
# The hand with the keys, for the start of a new journey. Its sleeve runs off the right of the picture.
if want('keys'):
    A=np.asarray(Image.open(os.path.join(ART,'keys.png')).convert('RGB')).astype('float32'); z=np.s_[170:490,230:768]; a,al=cut(A[z],pinks(A)[z],20); ys,xs=np.where(al>.1); s=np.s_[ys.min():ys.max()+1,xs.min():]; save(a[s],al[s],'clay/keys',900)
# The Far Lantern, burning low and burning bright: two tall halves of one picture, each with its night sky carried out to both sides.
for n,(x0,x1) in {'lantern-lit':(3,378),'lantern-dark':(389,765)}.items():
    if not want(n): continue
    a=np.asarray(Image.open(os.path.join(ART,'tower-2.webp')).convert('RGB')).astype('float32')[2:508,x0:x1]; H,w=a.shape[:2]; W=round(H*768/265); L=(W-w)//2; R=W-w-L; big=np.pad(a,((0,0),(L,R),(0,0)),mode='edge'); reach=60; m=cv2.copyMakeBorder(a,0,0,reach,reach,cv2.BORDER_REFLECT_101)
    soft=np.median(np.concatenate([a[:380,:14],a[:380,-14:]],1),1); soft=np.vstack([soft,np.repeat(soft[-1:],H-380,0)]); soft=cv2.GaussianBlur(np.repeat(soft[:,None],3,1),(0,0),26); far=np.repeat(soft[:,1:2],W,1)
    side=lambda s: cv2.GaussianBlur(np.repeat(np.median(s,1)[:,None],3,1),(0,0),9)[:,1:2]; E,F=side(a[:,:16]),side(a[:,-16:]); F[395:]=F[394]; xx=np.arange(W); near=np.exp(-(np.maximum(L-xx,xx-(L+w-1)).clip(0)/170)**2)[None,:,None]; far=far*(1-near)+np.where((xx<W/2)[None,:,None],E,F)*near; X=np.arange(W); d=np.maximum(L-X,X-(L+w-1)).clip(0); far=far*(1-.35*(d/L)**1.5)[None,:,None]
    rng=np.random.default_rng(7) # little clay stars, like the ones in the picture
    for _ in range(190): cx,cy,r=rng.uniform(0,W),rng.uniform(0,H*.93),rng.uniform(.8,2.1); col=np.array([(236,214,190),(214,226,236),(240,190,150)][rng.integers(3)])*rng.uniform(.45,.95); q=np.zeros((H,W),'uint8'); cv2.circle(q,(int(cx*8),int(cy*8)),int(r*8),255,-1,cv2.LINE_AA,3); far+=(col-far)*(q[...,None]/255)
    big[:,L-reach:L+w+reach]=m; k=(1-(d/reach)).clip(0,1); k=(k*k*(3-2*k))[None,:,None]; out=big*k+far*(1-k)
    ice=np.asarray(Image.open(ROOT+'rooms/land-ice.webp').convert('RGB')).astype('float32')[470:]; ice=cv2.resize(ice,(W,H//3)); ice=ice.mean(-1,keepdims=True)/255; ice=(ice**1.25)*np.array([96,138,172],'float32')*(.62 if n[-1]=='k' else .8); top=H*.865+np.sin(X*.011+1)*9+np.sin(X*.031)*4+np.abs(X-W/2)**1.5*-.0011; Y=np.arange(H)[:,None]; g=((Y-top[None])/2.5+.5).clip(0,1)[...,None]; full=np.zeros((H,W,3),'float32'); full[H-len(ice):]=ice; rim=np.exp(-((Y-top[None]-3)/5)**2)[...,None]*np.array([26,38,48]); full=full*(.55+.45*((Y-top[None])/50).clip(0,1))[...,None]+rim; out=out*(1-g)+full*g # the ice it stands on, in front of its feet
    out=cv2.resize(out.astype('float32'),(2086,720),interpolation=cv2.INTER_LANCZOS4); b=cv2.GaussianBlur(out,(0,0),1.6); out+=(out-b)*.5; f=ROOT+f'rooms/{n}.webp'; Image.fromarray(out.clip(0,255).astype('uint8')).save(f,quality=82,method=3); print(n,os.path.getsize(f)//1024,'KB')
# Pictures used whole, as they came: only made larger and a little crisper.
for n,p in {'shelf-long':'shelf-long','shelf-round':'shelf-round','town-geese':'geese-1','town-geese-2':'geese-2','town-geese-3':'geese-3','town-bales':'bales-1','town-bales-2':'bales-2','town-bales-3':'bales-3','town-bales-4':'bales-4',**{f'town-library-{i}':f'library-{i}' for i in range(1,6)},**{f'town-barn-{i}':f'barn-{i}' for i in range(1,8)},**{f'town-cottage-{i}':f'cottage-{i}' for i in range(1,9)},**{f'town-coats-{i}':f'coats-{i}' for i in range(1,8)},**{f'town-brick-{i}':f'brick-{i}' for i in range(1,8)},'town-gloves':'gloves',**{f'town-dog-{i}':f'dog-{i}' for i in range(1,4)},**{f'town-noon-{i}':f'noon-{i}' for i in range(1,6)},**{f'town-{k}-{i}':f'{k}-{i}' for k,n in (('one',4),('scorch',4),('grove',6),('table',4),('press',3),('sheds',4),('patch',14),('shingle',9)) for i in range(1,n+1)},**{f'town-toast-{i}':f'hills-{i}' for i in range(1,7)},**{f'town-stall-{i}':f'stall-{i}' for i in range(1,6)},**{f'town-hall-{i}':f'hall-{i}' for i in range(1,6)},**{f'town-mud-{i}':f'mud-{i}' for i in range(1,9)},**{f'town-orchard-{i}':f'orchard-{i}' for i in range(1,9)},**{f'town-pigment-{i}':f'pigment-{i}' for i in range(1,6)},**{f'town-seafarm-{i}':f'seafarm-{i}' for i in range(1,10)},**{f'town-boatyard-{i}':f'boatyard-{i}' for i in range(1,5)},'town-cafe':'dining-1','town-cafe-2':'dining-2'}.items():
    if not want(n): continue
    a=np.asarray(Image.open(os.path.join(ART,p+'.png')).convert('RGB')).astype('float32'); r=np.where(a.max(-1).mean(1)>24)[0]; t,b=r[0],r[-1]+1; m=4 if b-t<512 else 0; t+=m; b-=m; w=round((b-t)*1.5); a=a[t:b,(768-w)//2:(768-w)//2+w] # without any black bars
    a=cv2.resize(a,(1152,768),interpolation=cv2.INTER_LANCZOS4); a+=(a-cv2.GaussianBlur(a,(0,0),1.4))*.5; f=ROOT+f'rooms/{n}.webp'; Image.fromarray(a.clip(0,255).astype('uint8')).save(f,quality=80,method=3); print(n,os.path.getsize(f)//1024,'KB')
