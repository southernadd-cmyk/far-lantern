# Needs numpy and pillow. python tools/build_clay.py <folder of clay pictures> <screens.json>
# Cuts the clay frogs and TV-heads from their blue backgrounds, gives each of the twenty their own colours and screen, and writes assets/clay/*.webp.
# screens.json is [[name, picture name, picture data], ...] in the order of TELLIES in js/folk.mjs.
import base64,json,os,sys; import numpy as np; from PIL import Image,ImageDraw,ImageFilter,ImageChops
SRC=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/clay')
def whole(q): # keep the largest shape and trim to it
    m=np.asarray(q.split()[3].resize((q.width//4,q.height//4)))>90; L=np.zeros(m.shape,int); best=(0,0); n=0
    for y,x in zip(*np.nonzero(m)):
        if L[y,x]: continue
        n+=1; st=[(y,x)]; L[y,x]=n; c=0
        while st:
            u,v=st.pop(); c+=1
            for i,j in ((u+1,v),(u-1,v),(u,v+1),(u,v-1)):
                if 0<=i<m.shape[0] and 0<=j<m.shape[1] and m[i,j] and not L[i,j]: L[i,j]=n; st.append((i,j))
        best=max(best,(c,n))
    k=Image.fromarray(((L==best[1])*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).resize(q.size); q=q.copy(); q.putalpha(ImageChops.multiply(q.split()[3],k)); return q
def cut(f,low=512,hat=False): # at twice the size it came
    im=Image.open(os.path.join(SRC,f)).convert('RGB').resize((1536,1024),Image.LANCZOS); a=np.asarray(im).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    A=np.clip((34-(b-np.maximum(r,g*.9)))/26,0,1); m=Image.fromarray((A*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1)); ImageDraw.Draw(m).rectangle((0,low*2,1536,1024),fill=0)
    if hat: t=Image.new('L',m.size,255); q=ImageDraw.Draw(t); q.rectangle((0,0,1536,70),fill=0); q.ellipse((632,6,914,150),fill=255); m=ImageChops.multiply(m,t.filter(ImageFilter.GaussianBlur(1.5))) # the picture stops short of the hat's tip
    im=Image.fromarray(np.dstack([r,g,np.minimum(b,np.maximum(r,g))]).astype('uint8')).convert('RGBA'); im.putalpha(m); return im
def tint(im,parts): # parts: (mask 0 to 1, (turn of hue, times colour, times light))
    r=np.asarray(im); h=np.asarray(Image.fromarray(r[...,:3]).convert('HSV')).astype(float); base=r[...,:3].astype(float); out=base.copy()
    for m,c in parts:
        if not c: continue
        q=h.copy(); q[...,0]=((h[...,0]*360/255+c[0])%360)*255/360; q[...,1]=np.clip(h[...,1]*c[1],0,255); q[...,2]=np.clip(h[...,2]*c[2],0,255); new=np.asarray(Image.fromarray(q.astype('uint8'),'HSV').convert('RGB')).astype(float)
        w=np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)[...,None]/255; out=out*(1-w)+new*w
    q=Image.fromarray(out.clip(0,255).astype('uint8')).convert('RGBA'); q.putalpha(im.split()[3]); return q
def hsv(im): h=np.asarray(im.convert('RGB').convert('HSV')).astype(float); return h[...,0]*360/255,h[...,1],h[...,2]
def grid(im): return np.mgrid[0:im.height,0:im.width]/np.array([im.height,im.width]).reshape(2,1,1)
def frog(im,look,top,low):
    H,S,V=hsv(im); y,x=grid(im); hat,skin,vest=look; red=((H<17)|(H>325))&(S>55)&(y<top); brown=((H<34)|(H>340))&(S>45)&(y>low)&(x>.18)&(x<.82)&(V<150)&~red
    return tint(im,[(red,hat),(brown,vest),((H>=32)&(H<100)&(S>40)&~brown,skin)])
def warm(im,h): # the light in the rooms is lamplight
    a=np.asarray(im).astype(float); a[...,:3]*=[1,.94,.85]; im=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA'); return im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
sizes={}
def save(im,name,h): im=warm(im.crop(im.getbbox()),h); im.save(os.path.join(OUT,name+'.webp'),quality=82,method=6,alpha_quality=90); sizes[name]=round(im.width/im.height,3)
A=whole(cut('clay-frog.png',503,True)).crop((280,0,1176,1006)); B=whole(cut('clay-frogs-2.png',484)); B=B.crop(B.getbbox())
sheet=cut('clay-frog-poses.webp'); C=[whole(sheet.crop((a*2,y*2,b*2,z*2))) for a,b,y,z in ((600,745,12,212),(176,304,12,212),(454,584,12,212),(612,746,322,500))]; C=[q.crop(q.getbbox()) for q in C]; h=max(q.height for q in C)
FROGS=[('a',None,None,None),('b',(265,.55,.8),(12,1.05,1.05),(250,.7,.9)),('a',(210,.5,.7),(-12,.45,1.05),(200,.6,.8)),('b',None,None,None),('a',(285,.6,.75),(8,1.1,1.1),(300,.6,.9)),('c',(45,.85,1.1),(30,.85,1.05),(170,.7,1)),('a',(130,.45,.6),(25,.9,.8),(0,.3,.7)),('b',(175,.7,.75),(-22,1,1.05),(30,1.1,1.2)),('c',None,None,None),('c',(100,.5,.75),(-8,.55,1),(210,.7,1.1))]
for i,(k,*look) in enumerate(FROGS):
    if k=='c':
        for n,q in enumerate(C): save(frog(q,look,.5,.42),f'frog{i}-{n}',round(400*q.height/h))
    else: save(frog(A if k=='a' else B,look,.45 if k=='a' else .36,.69 if k=='a' else .62),f'frog{i}',600)
# TV-heads: the screen as a leaning four-sided shape, the hands, and the parts to leave brown, all in the full picture.
TV=[dict(f='tv-head.png',low=482,q=[(268,161),(471,158),(476,315),(270,318)],rad=34,hands=[(278,450,50,32),(484,445,46,34)],keep=[(500,181,24),(509,276,24)],rim=[(259,152),(480,146),(487,324),(264,331)],line=342),
    dict(f='tv-head-2.png',low=398,q=[(273,128),(472,127),(476,292),(281,296)],rad=60,hands=[(274,376,33,22),(448,374,25,23)],keep=[],rim=None,line=315)]
def screen(q,data,t):
    b=base64.b64decode(data); c=[tuple(b[i*3:i*3+3]) for i in range(4)]; im=Image.new('RGB',(32,32)); im.putdata([c[(b[12+i//4]>>(6-2*(i%4)))&3] for i in range(1024)]); w,h,n=512,392,352
    p=Image.new('RGB',(w,h),im.getpixel((0,0))); p.paste(im.resize((n,n),Image.NEAREST),((w-n)//2,(h-n)//2)); y,x=np.mgrid[0:h,0:w]; a=np.asarray(p)*((1-.12*((y//3)%2))*(1.03-.3*((x/w-.5)*2)**4-.3*((y/h-.5)*2)**4))[...,None]*.9+10
    p=Image.fromarray(a.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)).convert('RGBA'); m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rounded_rectangle((6,6,w-7,h-7),t['rad'],fill=255); p.putalpha(m.filter(ImageFilter.GaussianBlur(3))); X,Y=[],[]
    for (x,y),(u,v) in zip(t['q'],[(0,0),(w,0),(w,h),(0,h)]): x,y=x*2,y*2; X+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; Y+=[u,v]
    s=np.asarray(p.transform(q.size,Image.PERSPECTIVE,np.linalg.solve(np.array(X,float),np.array(Y,float)),Image.BICUBIC)).astype(float); s[...,:3]*=np.clip(np.asarray(q.convert('L')).astype(float)/34,.72,1.12)[...,None]; s=Image.fromarray(s.clip(0,255).astype('uint8'),'RGBA'); r=q.copy(); r.paste(s,(0,0),s); r.putalpha(q.split()[3]); return r
WEAR=[(None,None,None),((130,.55,.78),(270,.5,1.1),(40,.9,1.2)),((-28,.85,.9),(190,.6,1),(200,.7,.9)),((165,.5,.85),None,(20,1,1.3)),((50,.5,.85),(200,.25,.9),None),((290,.45,.85),(130,.5,.95),(45,1,1.4)),((0,.22,1.05),(195,.7,1.1),(0,1,1.1)),((-38,1,.82),(0,.15,.75),(215,.6,.9)),((100,.45,.8),(0,1.1,1.35),(265,.7,.9)),((190,.35,.6),(340,.7,.9),(45,.9,1.5))]
for t in TV: t['im']=whole(cut(t['f'],t['low']))
def shape(im,draw): m=Image.new('L',im.size,0); draw(ImageDraw.Draw(m)); return np.asarray(m)>127
for i,((case,suit,tie),(name,_,data)) in enumerate(zip(WEAR,json.load(open(sys.argv[2])))):
    t=TV[i%2]; im=t['im']; H,S,V=hsv(im); y=np.arange(1024)[:,None]/2; up=y<t['line']; x=np.arange(1536)[None,:]/2
    hands=shape(im,lambda d:[d.ellipse(((a-w)*2,(b-h)*2,(a+w)*2,(b+h)*2),fill=255) for a,b,w,h in t['hands']])&(S>62)&(H<64)&(V>50); keep=shape(im,lambda d:([d.ellipse(((a-w)*2,(b-w)*2,(a+w)*2,(b+w)*2),fill=255) for a,b,w in t['keep']],t['rim'] and d.polygon([(a*2,b*2) for a,b in t['rim']],fill=255)))
    red=((H<8)|(H>340))&(S>110)&~up&(x>330)&(x<430)&~hands; box=up&(S>70)&(H>14)&(H<70)&(V>30)&~keep; brown=~up&~hands&~red&((H<34)|(H>330))&(S>38)
    save(screen(tint(im,[(box|hands,case),(red,tie),(brown,suit)]),data,t),f'tv{i}',600)
# Small customers for the far tables.
two=cut('clay-frogs-2.png'); tv=cut('tv-head-2.png')
for n,(im,b) in enumerate(((two,(156,130,220,210)),(sheet,(324,322,436,500)),(two,(622,362,704,484)),(tv,(108,428,172,500)),(sheet,(176,322,304,500)))): q=whole(im.crop(tuple(v*2 for v in b))); save(q,f'small{n}',160)
print(json.dumps(sizes))
