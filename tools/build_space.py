# Needs numpy, pillow and opencv. python tools/build_space.py <folder of clay pictures>
# Makes the skies the clay stations stand in front of: the clay planet out of station-planet.webp, in the colours of each kind of world, over clay stars; and for ports on the ground, lumpy clay land.
import os,sys; import numpy as np, cv2; from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/rooms'); CLAY=OUT[:-5]+'clay'; W,H=1152,768
src=np.asarray(Image.open(os.path.join(sys.argv[1],'station-planet.webp')).convert('RGB')).astype('float32'); cx,cy,r=150,167,103
ball=cv2.resize(src[cy-r-6:cy+r+6,cx-r-6:cx+r+6],(640,640),interpolation=cv2.INTER_CUBIC); y,x=np.mgrid[0:640,0:640]; u,v=(x-320)/305,(y-320)/305; far=np.hypot(u,v)
hide=cv2.GaussianBlur(((v>u*-.25+.12)&(u>-.2)).astype('float32'),(0,0),14)[...,None]; ball=ball*(1-hide)+ball[::-1]*.72*hide; ball=ball.clip(0,255) # the station stands in front of one corner
hsv=cv2.cvtColor((ball/255).clip(0,1).astype('float32'),cv2.COLOR_RGB2HSV); warm=cv2.GaussianBlur((((hsv[...,0]<70)|(hsv[...,0]>330))&(hsv[...,1]>.25)).astype('float32'),(0,0),4)[...,None]; light=ball.max(-1,keepdims=True)/255
body=cv2.GaussianBlur(((1-far)/.02).clip(0,1).astype('float32'),(0,0),2)[...,None]
C=lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)],'float32')
# main colour, colour of the lumps, sky, land
KINDS={'garden':('#86b45c','#d8b46a','#0d2b2c','#6f8f4c'),'gas':('#e2b888','#c06a48','#231d33',None),'rock':('#a89a92','#7d6660','#151f2c','#8b7f78'),'ocean':('#4aa6cf','#d99a5c','#0b2436','#c9a877'),'lava':('#6b4a48','#ff8a3c','#251420','#5a3a36'),'ice':('#c9e2ec','#8fb6d8','#0f2238','#b9d2dc'),'desert':('#dba45e','#a85c3c','#1c2130','#c08a50')}
def lumps(n,seed): # a height map of thumbed clay
    g=np.random.default_rng(seed); z=np.zeros((H,W),'float32')
    for s,a in ((90,1.3),(34,.8),(13,.42),(5,.12)): q=cv2.GaussianBlur(g.normal(size=(H,W)).astype('float32'),(0,0),s); z+=a*s/18*q/q.std()
    return z
for i,(k,(main,lump,sky,land)) in enumerate(KINDS.items()):
    g=np.random.default_rng(i+3); Y,X=np.mgrid[0:H,0:W].astype('float32'); s=C(sky); glow=np.exp(-(((X-W*.62)/W/.55)**2+((Y-H*.42)/H/.6)**2))[...,None]; a=s*(.75+1.35*glow)
    for _ in range(230): # clay stars, the near ones out of focus
        px,py,q=g.random()*W,g.random()*H,g.random()**5*7+1.3; soft=.7+q*.3; x0,y0=int(px-q*3-4),int(py-q*3-4); x1,y1=int(px+q*3+5),int(py+q*3+5); x0,y0=max(0,x0),max(0,y0); d=np.hypot(X[y0:y1,x0:x1]-px,Y[y0:y1,x0:x1]-py); m=((q-d)/soft+.5).clip(0,1)[...,None]*(.45+.4*g.random()); shade=(1-.5*((X[y0:y1,x0:x1]-px)+(Y[y0:y1,x0:x1]-py))/q/2.4).clip(.4,1.3)[...,None]; col=C(lump) if g.random()<.24 else C('#dce6e4'); a[y0:y1,x0:x1]=a[y0:y1,x0:x1]*(1-m)+col*shade*m
    def save(a,name,to=OUT): f=os.path.join(to,name+'.webp'); Image.fromarray(a.clip(0,255).astype('uint8')).save(f,quality=80,method=6); print(name,os.path.getsize(f)//1024,'KB')
    save(a,'sky-'+k); bare=a.copy()
    b=light**(1.0 if k!='ice' else .8)*1.25; p=(C(main)*(1-warm)+C(lump)*warm)*b
    if k=='gas': band=(.5+.5*np.sin(v*11+.5*np.sin(u*4)))[...,None]; p=(C(main)*(1-band)+C(lump)*band*.9+C(main)*band*.1)*b
    if k=='lava': p+=warm*light*np.array([90,30,0])
    p=p.clip(0,255); save(cv2.resize(np.dstack([p,body*255]).astype('float32'),(440,440),interpolation=cv2.INTER_AREA),'planet-'+k,CLAY) # on its own, for scenes where it moves
    size=round(2*170*1.5); p,m=(cv2.resize(q.astype('float32'),(size,size),interpolation=cv2.INTER_AREA) for q in (p,body)); m=m[...,None]; x0,y0=round(24*1.5),round(-6*1.5); yy=max(0,-y0); a[y0+yy:y0+size,x0:x0+size]=a[y0+yy:y0+size,x0:x0+size]*(1-m[yy:])+p[yy:]*m[yy:]
    save(a,'space-'+k)
    if land:
        z=lumps(4,i+40); near=((Y-H*.56)/(H*.44)).clip(0,1); z=z*(.35+near*1.2); edge=H*.60+z[int(H*.6)]*1.6; gy,gx=np.gradient(z); L=(.62-gx*.55-gy*.8).clip(.12,1.35); L=cv2.GaussianBlur(L,(0,0),1.2); pits=(np.random.default_rng(i).random((H,W))>.9985).astype('float32'); L*=1-cv2.GaussianBlur(pits,(0,0),2.2)*9
        q=C(land)*L[...,None]*(.55+.5*near[...,None]); haze=np.exp(-near*7)[...,None]*.4; q=q*(1-haze)+s*2.4*haze; m=((Y-edge)/2.5+.5).clip(0,1)[...,None]; a=a*(1-m)+q*m
        rocks=sorted((g.random()**1.5,g.random()*W,g.random()) for _ in range(70)) # boulders, small and hazy far away, big and near at the bottom
        for f,px,q in rocks:
            r0=(7+44*f)*(.5+q*.9); py=H*.615+f*H*.36; rx,ry=r0*1.35,r0; x0,x1=int(max(0,px-rx*2)),int(min(W,px+rx*2)); y0,y1=int(max(0,py-ry*1.6)),int(min(H,py+ry*1.4))
            if x1-x0<4 or y1-y0<4: continue
            dx,dy=(X[y0:y1,x0:x1]-px)/rx,(Y[y0:y1,x0:x1]-py)/ry; w=.07*np.sin(dx*5+q*30)+.06*np.sin(dy*6+q*50)+.05*np.sin((dx+dy)*9+q*70); e=dx*dx+dy*dy+w
            sh=np.exp(-((dx-.35)**2*1.3+(dy-.75)**2*7))[...,None]*.55; p=a[y0:y1,x0:x1]*(1-sh); nz=np.sqrt((1-e).clip(0,1)); l=(.3+.5*nz-.34*dx-.5*dy+w*1.6).clip(.13,1.25)[...,None]; c=(C(land) if q<.6 else C(lump))*(.95+.2*q); c=c*l*(1-.45*np.exp(-f*5))+s*2.2*.45*np.exp(-f*5); m=((1-e)*r0/2.6).clip(0,1)[...,None]; a[y0:y1,x0:x1]=p*(1-m)+c*m
        save(a,'land-'+k)
