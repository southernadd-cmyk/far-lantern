# Needs numpy and pillow. python tools/build_clay_people.py <folder of clay pictures> [names]
# Cuts the clay people from their plain pink or blue backgrounds and writes assets/clay/<name>.webp. The backgrounds shade from corner to corner, so the shade is worked out first.
import os,sys; import numpy as np; from PIL import Image,ImageDraw,ImageFilter
SRC=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/clay'); PEOPLE=sys.argv[2:] or ['ottoline','pim','stamp','bram','tuppence','halloway','glazier','mina','sable']
def body(A): # the figure is the largest shape; anything apart from it is a speck
    m=np.asarray(Image.fromarray((A*255).astype('uint8')).resize((A.shape[1]//2,A.shape[0]//2)))>110; L=np.zeros(m.shape,int); best=(0,0); n=0
    for y,x in zip(*np.nonzero(m)):
        if L[y,x]: continue
        n+=1; st=[(y,x)]; L[y,x]=n; c=0
        while st:
            u,v=st.pop(); c+=1
            for i,j in ((u+1,v),(u-1,v),(u,v+1),(u,v-1)):
                if 0<=i<m.shape[0] and 0<=j<m.shape[1] and m[i,j] and not L[i,j]: L[i,j]=n; st.append((i,j))
        best=max(best,(c,n))
    return np.asarray(Image.fromarray(((L==best[1])*255).astype('uint8')).resize((A.shape[1],A.shape[0])).filter(ImageFilter.MaxFilter(7)))>0
def cut(f,fill=0):
    im=Image.open(f).convert('RGB'); a=np.asarray(im).astype(float); h,w,_=a.shape; y,x=np.mgrid[0:h,0:w]; u,v=x/w-.5,y/h-.5; P=np.stack([u*0+1,u,v,u*u,v*v,u*v,u**3,v**3,u*u*v,u*v*v],-1)
    near=np.zeros((h,w),bool); near[:h*3//4,:14]=near[:h*3//4,-14:]=near[:8,-90:]=near[:8,:60]=True
    for _ in range(9): B=P@np.linalg.lstsq(P[near],a[near],rcond=None)[0]; near=np.abs(a-B).max(-1)<13
    far=np.sqrt(((a-B)**2).sum(-1)); A=np.clip((far-16)/34,0,1)
    out=np.zeros((h,w),bool); out[0]=out[:,0]=out[:,-1]=True; clear=A<.95; out&=clear # only background that reaches the edge is taken away
    while True:
        n=out.copy(); n[1:]|=out[:-1]; n[:-1]|=out[1:]; n[:,1:]|=out[:,:-1]; n[:,:-1]|=out[:,1:]; n&=clear
        if (n==out).all(): break
        out=n
    hole=np.asarray(Image.fromarray(((far<11)*255).astype('uint8')).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(9)))>0 # and patches shut in by hair or a hat
    A=np.where(out|hole,A,1); A=np.where(body(A),A,0)
    if fill: # hair in shadow, as dark as the background: fill the notches between the strands
        g=np.pad(A,fill,mode='edge'); g=Image.fromarray((g*255).astype('uint8')).filter(ImageFilter.MaxFilter(fill)).filter(ImageFilter.MinFilter(fill)).filter(ImageFilter.GaussianBlur(1)); A=np.maximum(A,np.asarray(g)[fill:-fill,fill:-fill]/255)
    m=np.asarray(Image.fromarray((A*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype(float)/255; k=np.maximum(m,.25)[...,None]; c=np.where(m[...,None]<.99,(a-(1-k)*B)/k,a).clip(0,255)
    return Image.fromarray(np.dstack([c,m*255]).astype('uint8'),'RGBA')
# Two hats ran off the top of their pictures. Their crowns are finished here, in the colours and trim the picture already has.
UP=80
def shape(w,pts,soft=.6): # a smooth-edged shape, in the picture's own coordinates, reaching above its top edge
    m=Image.new('L',(w*4,(UP+24)*4)); ImageDraw.Draw(m).polygon([(x*4,(y+UP)*4) for x,y in pts],fill=255); return np.asarray(m.resize((w,UP+24),Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft))).astype(float)/255
def curve(*p): # through the points, rounding the corners off
    p=np.array(p,float)
    for _ in range(4): a,b=p[:-1],p[1:]; p=np.concatenate([p[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2),p[-1:]])
    return [tuple(q) for q in p]
def crown(n,q):
    a=np.asarray(q).astype(float); w=a.shape[1]; top=np.zeros((UP+24,w,4)); y,x=np.mgrid[-UP:24,0:w].astype(float); row=np.stack([np.convolve(np.pad(a[1:5,:,i].mean(0),4,mode='edge'),np.ones(9)/9,'valid') for i in range(3)],-1); rng=np.random.default_rng(4); grain=np.asarray(Image.fromarray(rng.integers(0,255,(UP+24,w),dtype='uint8')).filter(ImageFilter.GaussianBlur(.9))).astype(float)-127
    def lay(m,c): m=m[...,None]; k=m+top[...,3:]*(1-m); top[...,:3]=np.where(k>0,(c*m+top[...,:3]*top[...,3:]*(1-m))/np.maximum(k,1e-6),0); top[...,3:]=k
    if n=='stamp':
        r=row.copy(); r[:128]=row[128]; r[246:]=row[242]; at=np.clip(x-y*.477,0,w-1).astype(int); up=np.clip((-y)/70,0,1)[...,None]; side=np.clip((at-275)/50,0,1)[...,None]
        lay(shape(w,[(112,12)]+curve((112,8),(111,-1),(150,-22),(205,-46),(262,-62),(292,-66),(299,-50),(324,4))+[(324,12)]),r[at]*(1+.12*up)+side*np.array([12,16,30])+grain[...,None]*.03)
        lay(shape(w,curve((250,3),(268,-6),(290,-14),(316,-19))+[(325,8),(250,8)]),np.array([15,15,21])+np.clip((-y-6)/12,0,1)[...,None]*14)
        lay(shape(w,curve((305,5),(330,-4),(365,-8),(395,-5),(418,5))),row[np.clip(x,318,398).astype(int)]*1.04)
    else:
        cx,cy,R=383,133,188; d=np.hypot(x-cx,y-cy); r=row.copy(); good=np.r_[268:330,440:497]
        for i in range(3): r[:,i]=np.interp(np.arange(w),good,row[good,i])
        c=np.stack([np.asarray(Image.fromarray(np.tile(r[None,:,i],(9,1)).astype('uint8')).filter(ImageFilter.GaussianBlur(9)))[4] for i in range(3)],-1); arc=lambda R:[(cx+R*np.cos(v),cy+R*np.sin(v)) for v in np.linspace(-np.pi*.77,-np.pi*.23,90)]
        lay(shape(w,arc(R)),c[np.clip(x,0,w-1).astype(int)]*(1-.35*np.clip((d-R+22)/16,0,1))[...,None]+grain[...,None]*.16)
        v=np.arctan2(y-cy,x-cx)+np.pi/2; far=np.abs(np.pi/4-np.abs(v))*R; far=np.abs((far+62)%124-62); s=d-(R-7); right=v>0 # the trim carries on, copied from each side of the brim
        def take(P,D,N): X,Y=[np.clip(P[i]+D[i]*(far+4)+N[i]*s,0,(w if i==0 else a.shape[0])-1) for i in (0,1)]; return a[Y.astype(int),X.astype(int),:3]
        k=np.clip(v/.5+.5,0,1)[...,None]; gold=take((251,0),(-.655,.756),(-.756,-.655))*(1-k)+take((518,0),(.72,.694),(.694,-.72))*k
        gold=np.where(gold.max(-1,keepdims=True)<90,np.array([150,100,48]),gold)*(1-.3*np.clip(-s/8,0,1)**2)[...,None]; lay(shape(w,arc(R)+arc(R-14)[::-1],.5),gold)
    out=np.zeros((a.shape[0]+UP,w,4)); out[UP:]=a; m=np.clip((2.5-np.arange(-UP,24))/3,0,1)[:,None,None]; k=top[...,3:]*m; b=out[:UP+24]; al=k+b[...,3:]/255*(1-k); b[...,:3]=np.where(al>0,(top[...,:3]*k+b[...,:3]*b[...,3:]/255*(1-k))/np.maximum(al,1e-6),0); b[...,3:]=al*255
    return Image.fromarray(out.clip(0,255).astype('uint8'),'RGBA')
for n in PEOPLE:
    q=cut(os.path.join(SRC,n+'.png'),{'halloway':41}.get(n,0)); q=crown(n,q) if n in ('stamp','tuppence') else q; q=q.crop(q.split()[3].point(lambda v:255*(v>40)).getbbox()); a=np.asarray(q).astype(float); a[...,:3]*=[1,.95,.88]; q=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA'); k=600/(512 if n in ('stamp','tuppence') else q.height); q=q.resize((round(q.width*k),round(q.height*k)),Image.LANCZOS); q.save(os.path.join(OUT,n+'.webp'),quality=84,method=6,alpha_quality=92); print(n,q.size,os.path.getsize(os.path.join(OUT,n+'.webp')))
