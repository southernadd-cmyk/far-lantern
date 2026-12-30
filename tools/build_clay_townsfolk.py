# Needs numpy, pillow and opencv. python tools/build_clay_townsfolk.py <folder of clay pictures>
# Cuts the townsfolk out of the group pictures at the waist and writes assets/clay/town<n>.webp. Some wear the same blue as the background, so the outline is found by colour and edge together.
import json,os,sys; import numpy as np, cv2; from PIL import Image,ImageFilter
SRC=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/clay')
BLUE,YELLOW,RED=(165,235,70),(25,64,178),(340,374,172) # clothes: hue from, hue to, and how strong a colour
# picture, box round the figure down to the waist, and how to turn the colour of the clothes (degrees, times colour, times light, how far down to start, which clothes) or None
FOLK=[('townsfolk-1.webp',(28,86,214,312),(35,.9,1)),('townsfolk-1.webp',(210,96,396,312),(-170,.75,1)),('townsfolk-1.webp',(386,20,596,300),None),('townsfolk-1.webp',(604,206,738,366),(60,.8,1)),
 ('townsfolk-2.png',(68,234,204,386),None),('townsfolk-2.png',(190,238,306,388),(150,.7,1.1)),('townsfolk-2.png',(302,226,434,388),None),('townsfolk-2.png',(430,214,598,396),None),('townsfolk-2.png',(588,194,716,382),None),
 ('townsfolk-3.png',(384,200,520,372),None),('townsfolk-3.png',(524,254,616,360),None),
 ('townsfolk-4.webp',(32,72,190,322),(-60,.7,1)),('townsfolk-4.webp',(206,62,374,324),(140,.75,.95)),('townsfolk-4.webp',(384,44,562,300),None),('townsfolk-4.webp',(576,68,736,306),(-85,.7,1)),
 ('townsfolk-5.png',(144,124,290,350),None),('townsfolk-5.png',(278,136,394,358),None),('townsfolk-5.png',(382,98,503,345),None),('townsfolk-5.png',(494,128,624,350),None),
 ('townsfolk-6.png',(66,74,216,364),None),('townsfolk-6.png',(218,88,343,350),None),('townsfolk-6.png',(341,94,517,376),None),('townsfolk-6.png',(500,64,670,340),(150,.7,.9,.52)),
 ('townsfolk-7.png',(40,186,182,398),None),('townsfolk-7.png',(214,200,380,396),None),('townsfolk-7.png',(412,192,574,398),(-75,.65,1,.5)),('townsfolk-7.png',(586,100,726,340),None),
 ('townsfolk-8.png',(284,116,384,244),None),
 ('townsfolk-9.png',(78,52,362,480),None),('townsfolk-9.png',(410,26,696,492),None),('townsfolk-10.png',(138,54,374,488),(55,.65,.8,.3,YELLOW)),('townsfolk-10.png',(402,64,662,498),None),
 ('townsfolk-11.png',(130,86,350,478),(165,.65,.8,.45,YELLOW)),('townsfolk-11.png',(414,62,632,480),None),('townsfolk-12.png',(206,8,414,420),(125,.6,.75,.45,YELLOW)),('townsfolk-12.png',(388,94,582,470),(150,.55,.75,.45,RED))]
# Gaps between arm and body that are too thin to find, and bits of whoever stands next to them: outlines in the group picture.
DROP={30:[[(229,205),(238,222),(236,240),(226,250),(212,262),(207,262),(222,240),(228,222)]],0:[[(92,268),(95,272),(95,290),(92,312),(86,312),(84,296),(86,282),(90,270)]],1:[[(262,312),(254,312),(258,298),(262,296)],[(343,292),(341,312),(349,312)]],2:[[(437,254),(431,268),(427,285),(427,300),(437,300),(438,280),(438,262)],[(537,248),(545,262),(549,285),(552,300),(541,300),(538,285),(537,262)]],
 11:[[(75,288),(87,290),(86,298),(80,318),(79,322),(70,322),(74,305)],[(155,282),(160,292),(160,322),(154,322),(156,305)]],12:[[(258,275),(262,283),(261,296),(255,310),(252,324),(247,324),(255,300)],[(338,262),(342,272),(343,300),(347,312),(342,324),(340,310),(340,295),(337,285)]],14:[[(618,262),(622,270),(621,290),(621,306),(613,306),(614,285)],[(682,268),(685,280),(685,306),(682,306),(683,285)]],
 16:[[(384,130),(394,130),(394,232),(386,232)]],17:[[(382,165),(388,165),(388,225),(382,225)],[(500,160),(503,160),(503,235),(488,235),(491,206),(496,190)]],18:[[(494,128),(502,128),(502,200),(494,210)]],
 21:[[(509,94),(517,94),(517,215),(509,215)],[(341,94),(346,94),(346,150),(341,150)],[(504,184),(517,182),(517,218),(503,218)]],34:[[(405,150),(414,150),(414,240),(403,240)]],35:[[(388,94),(409,94),(409,150),(400,172),(388,172)]],
 22:[[(500,110),(510,110),(511,150),(508,165),(506,184),(500,192)]]}
def shade(a): # the plain background, worked out from the picture's upper edge and sides
    h,w,_=a.shape; y,x=np.mgrid[0:h,0:w]; u,v=x/w-.5,y/h-.5; P=np.stack([u*0+1,u,v,u*u,v*v,u*v,u**3,v**3,u*u*v,u*v*v],-1); near=np.zeros((h,w),bool); near[:h*3//4,:10]=near[:h*3//4,-10:]=near[:10]=True
    for _ in range(9): B=P@np.linalg.lstsq(P[near],a[near],rcond=None)[0]; near=np.abs(a-B).max(-1)<11
    return B
def cut(f,box,drop=()):
    im=Image.open(os.path.join(SRC,f)).convert('RGB'); full=np.asarray(im).astype(float); B=shade(full); a,b,c,d=box; k=4 if d-b<300 else 2; size=((c-a)*k,(d-b)*k); part=im.crop(box).resize(size,Image.LANCZOS).filter(ImageFilter.UnsharpMask(3,70,2)); p=np.asarray(part); back=np.asarray(Image.fromarray(B.clip(0,255).astype('uint8')).crop(box).resize(size,Image.BICUBIC)).astype(float); far=np.sqrt(((p-back)**2).sum(-1)); far=cv2.GaussianBlur(far,(0,0),1.5)
    m=np.full(far.shape,cv2.GC_PR_BGD,'uint8'); m[far>30]=cv2.GC_PR_FGD; m[far>75]=cv2.GC_FGD; m[cv2.erode((far<9).astype('uint8'),np.ones((9,9)))>0]=cv2.GC_BGD
    q=cv2.GaussianBlur(p,(0,0),3).astype(float)/np.maximum(back,20); m[cv2.erode(((np.ptp(q,axis=-1)<.075)&(q.mean(-1)>.68)).astype('uint8'),np.ones((9,9) if back[0,0,2]>back[0,0,0] else (4,4)))>0]=cv2.GC_BGD # background with somebody's shadow on it
    gone=np.zeros(far.shape,'uint8'); [cv2.fillPoly(gone,[np.array([((x-a)*k,(y-b)*k) for x,y in s],'int32')],1) for s in drop]; m[gone>0]=cv2.GC_BGD
    # what is left of the background is flat, so take its shade away before looking for the outline
    flat=(128+(p-back)*.5).clip(0,255).astype('uint8'); s=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(flat[...,::-1].copy(),m,None,*s,5,cv2.GC_INIT_WITH_MASK); g=((m==1)|(m==3)).astype('uint8')
    g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((5,5))); n,L,st,_=cv2.connectedComponentsWithStats(g); g=(L==1+np.argmax(st[1:,4])).astype('uint8'); n,L,st,_=cv2.connectedComponentsWithStats(1-g) # one piece, with no pinholes
    for i in range(1,n):
        if st[i,4]<500 or far[L==i].mean()>24 and np.median(np.ptp(q[L==i],axis=-1))>.09: g[L==i]=1
    g[gone>0]=0
    if back[0,0,0]>back[0,0,2] and box[0] not in (382,412): # the last of the pink, except on the pink space suit and the purple hair
        h=cv2.cvtColor(p,cv2.COLOR_RGB2HSV); g[cv2.medianBlur(((h[...,0]>160)&(h[...,0]<(179 if box[0] in (138,402,130,414,206,388) else 174))&(h[...,1]<138)&(h[...,2]>170)).astype('uint8'),7)>0]=0
    A=cv2.GaussianBlur(cv2.erode(g,np.ones((3,3))).astype(float),(0,0),1.3); K=np.maximum(A,.3)[...,None]; rgb=np.where(A[...,None]<.99,(p-(1-K)*back)/K,p).clip(0,255); return Image.fromarray(np.dstack([rgb,A*255]).astype('uint8'),'RGBA')
def dress(q,c):
    if not c: return q
    a=np.asarray(q); h=np.asarray(Image.fromarray(a[...,:3]).convert('HSV')).astype(float); H=h[...,0]*360/255; lo,hi,s=c[4] if len(c)>4 else BLUE; w=((((H>lo)&(H<hi))|(H<hi-360))&(h[...,1]>s)).astype('uint8'); w[:round(len(w)*(c[3] if len(c)>3 else 0))]=0; w=cv2.GaussianBlur(cv2.medianBlur(w*255,7).astype(float),(0,0),1.5)[...,None]/255
    n=h.copy(); n[...,0]=((H+c[0])%360)*255/360; n[...,1]=(h[...,1]*c[1]).clip(0,255); n[...,2]=(h[...,2]*c[2]).clip(0,255); n=np.asarray(Image.fromarray(n.astype('uint8'),'HSV').convert('RGB')).astype(float); return Image.fromarray(np.dstack([a[...,:3]*(1-w)+n*w,a[...,3]]).astype('uint8'),'RGBA')
ONLY=[int(v) for v in sys.argv[2:]] # some numbers, to do just those
for i,(f,box,c) in enumerate(FOLK):
    if ONLY and i not in ONLY: continue
    q=dress(cut(f,box,DROP.get(i,())),c); q=q.crop(q.split()[3].point(lambda v:255*(v>40)).getbbox()); a=np.asarray(q).astype(float); a[...,:3]*=[1,.95,.88]; q=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA'); q=q.resize((round(q.width*560/q.height),560),Image.LANCZOS); q.save(os.path.join(OUT,f'town{i}.webp'),quality=82,method=6,alpha_quality=90)
