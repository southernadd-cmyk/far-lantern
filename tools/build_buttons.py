# Cuts the clay button shapes out of the photographs and colours them: python tools/build_buttons.py <art folder>
import sys,os,numpy as np,cv2
from PIL import Image
ART=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets','clay')
# picture, the box it lies in, and whether it stands on end
SHAPES={'a':(2,(244,174,302,334),True),'b':(2,(604,42,668,178),True),'c':(2,(84,346,146,484),True)}
TINTS={'plain':'#1c5a68','yellow':'#ffcf3f','cyan':'#5ff0ff','white':'#ffffff','pink':'#ff9ed2'}
for n,(pic,box,turn) in SHAPES.items():
    a=np.asarray(Image.open(os.path.join(ART,f'buttons-{pic}.png')).convert('RGB').crop(box)).astype('float32')
    if turn: a=np.rot90(a,-1).copy() # the shadow side ends up underneath
    a=cv2.resize(a,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC).clip(0,255)
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=((g-r)/40+.6).clip(0,1); m=cv2.GaussianBlur(m,(0,0),2.2); m=(m>.5).astype('uint8')
    k,L,st,_=cv2.connectedComponentsWithStats(m); i=1+st[1:,4].argmax(); m=(L==i).astype('uint8'); inv=1-m; k,L,st,_=cv2.connectedComponentsWithStats(inv); m=np.where((inv>0)&(st[L,4]<6000),1,m).astype('float32')
    m=((cv2.GaussianBlur(m,(0,0),2.5)-.5)*3+.4).clip(0,1); ys,xs=np.where(m>.05); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; a,m=a[y0:y1,x0:x1],m[y0:y1,x0:x1]
    lum=cv2.GaussianBlur(a.mean(2),(0,0),1); mid=np.median(lum[m>.9]); rel=lum/mid
    a_=cv2.resize(rel,(480,176),interpolation=cv2.INTER_AREA); mm=cv2.resize(m,(480,176),interpolation=cv2.INTER_AREA)
    # lit from above, with a thick lower edge, whichever way up it was photographed
    big=np.pad(mm,14); soft=cv2.GaussianBlur(big,(0,0),7); lit=(np.roll(soft,-7,0)-np.roll(soft,7,0))[14:-14,14:-14]; a_=1+(cv2.GaussianBlur(a_,(0,0),1.5)-1)*.45
    rim=(1-cv2.erode(np.pad((mm>.5).astype('uint8'),14),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))[14:-14,14:-14]).astype('float32'); rim=cv2.GaussianBlur(rim,(0,0),1.2)[...,None]
    for t,h in TINTS.items():
        c=np.array([int(h[i:i+2],16) for i in (1,3,5)],'float32'); on=t!='plain'; q=(a_-np.maximum(-lit,0)*(.45 if on else .6))[...,None]
        rgb=c*q; rgb=rgb+(255-rgb)*(np.maximum(lit,0)[...,None]*(.5 if on else .3)).clip(0,1)
        if on: rgb=rgb*(1-rim)+(np.array([255,253,242],'float32') if t!='white' else np.array([7,25,31],'float32'))*rim # the chosen one has a pale rim as well
        f=os.path.join(OUT,f'button-{n}-{t}.webp'); Image.fromarray(np.dstack([rgb,mm*255]).clip(0,255).astype('uint8')).save(f,quality=86,method=6); print(n,t,os.path.getsize(f)//1024,'KB',end='; ')
