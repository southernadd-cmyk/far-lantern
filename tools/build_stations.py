# Needs numpy, pillow and opencv. python tools/build_stations.py <folder of clay pictures> [names]
# Cuts the clay stations and ships off their pink backgrounds. All are trimmed, and the ships are turned to point right.
import os,sys; import numpy as np, cv2; from PIL import Image,ImageFilter
SRC=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/clay')
# areas to leave out, such as shadows and crumbs on the floor: outlines in the picture
DROP={'ship-thistle-1':[[(335,336),(410,336),(410,350),(335,350)]],
 
 'station-telescope':[[(0,418),(110,418),(118,446),(170,446),(170,430),(768,430),(768,512),(0,512)]],'station-dome':[[(0,474),(240,474),(256,496),(350,496),(360,474),(768,474),(768,512),(0,512)]],
 'station-hammer':[[(0,412),(768,412),(768,512),(0,512)]],'station-raft':[[(0,436),(395,436),(420,450),(425,434),(768,434),(768,512),(0,512)],[(0,0),(768,0),(768,6),(0,6)]],'station-tether':[[(0,505),(768,505),(768,512),(0,512)]],
 'station-three':[[(0,372),(490,372),(505,392),(526,392),(530,372),(768,372),(768,512),(0,512)]],'station-long':[[(0,398),(205,398),(208,413),(228,413),(230,398),(432,398),(438,421),(452,421),(455,398),(768,398),(768,512),(0,512)]],'station-island':[[(0,440),(335,440),(345,467),(362,467),(372,440),(768,440),(768,512),(0,512)]],
 'station-reef':[[(0,489),(768,489),(768,512),(0,512)]],'ship-wren-2':[[(395,411),(560,404),(622,391),(662,350),(768,300),(768,512),(0,512),(0,372),(128,382),(262,352),(300,384)]]}
# the undersides of the ships, traced by hand from left to right: what is below the line is shadow
UNDER={'ship-halberd-1':'0,280 37,272 38,290 48,297 48,310 55,325 70,334 90,337 110,333 120,322 130,316 200,335 275,356 275,365 280,385 295,402 320,410 345,408 362,400 370,388 384,379 400,383 450,397 500,411 550,423 600,434 640,441 650,447 663,446 664,442 710,443 715,432 735,430 735,415 741,408 741,395 768,395',
 'ship-drover-3':'0,395 25,392 42,392 50,395 60,420 75,440 95,456 115,457 137,455 138,465 150,472 175,473 190,467 190,457 255,455 260,462 290,460 296,447 318,430 325,425 345,436 375,446 400,449 430,444 465,445 470,455 485,459 492,455 490,440 498,425 505,415 530,425 550,428 600,425 625,435 655,440 660,427 645,416 675,411 700,400 725,375 740,340 768,335',
 'ship-packhorse-1':'0,262 45,259 70,278 95,290 108,287 115,288 135,312 200,330 300,353 400,372 500,388 550,390 600,387 650,373 685,353 702,341 720,328 728,310 768,305','ship-cathedral-1':'0,511 768,511',
 'ship-ox-6':'0,330 27,320 48,349 58,360 68,375 82,388 102,403 120,408 140,417 200,437 245,455 300,460 345,467 385,467 420,460 450,450 465,438 480,424 487,415 520,424 550,431 590,437 625,433 670,426 695,418 702,406 715,410 722,403 732,392 745,380 768,380',
 'ship-thistle-4':'0,440 232,436 240,434 290,418 318,408 345,402 355,409 362,410 378,402 400,397 418,402 402,441 406,448 412,445 440,407 462,404 476,446 482,447 491,405 520,409 533,405 545,428 550,427 553,420 565,430 575,431 590,433 590,424 602,411 625,428 655,432 690,428 712,405 724,370 768,370',
 'ship-magpie-1':'0,420 53,415 58,416 70,410 90,401 150,385 205,376 250,366 300,350 345,345 352,353 370,357 378,344 390,350 410,370 400,385 402,389 420,393 440,396 470,408 490,411 507,411 525,418 550,420 565,414 574,403 620,418 680,434 706,438 712,434 768,434',
 'ship-bellwether-5':'0,330 10,325 20,350 50,373 100,391 122,398 129,399 131,408 122,414 133,428 143,414 133,408 133,400 200,405 250,407 255,413 290,418 300,428 345,427 388,412 395,422 403,433 418,438 432,430 436,406 470,407 490,411 500,411 500,401 515,394 562,388 568,398 590,408 602,395 604,366 650,334 700,299 735,260 768,258',
 'ship-kestrel-7':'0,380 60,360 66,362 90,371 100,376 120,384 150,389 182,391 240,376 300,358 330,350 365,342 395,332 430,325 470,312 500,302 518,295 515,291 550,300 600,314 640,321 655,312 660,300 768,300',
 'ship-firetail-2':'0,295 52,291 107,315 145,304 155,320 200,331 215,328 235,350 265,369 285,373 300,371 320,348 350,360 425,386 500,411 600,428 690,436 705,425 715,402 768,400',
 'ship-tortoise-2':'0,418 95,418 157,418 222,405 230,417 260,422 305,421 316,412 330,402 377,409 380,436 390,456 430,461 480,459 492,453 515,435 510,420 485,400 530,394 575,382 583,394 602,399 607,409 630,418 675,418 705,402 712,395 768,395'}
for k,v in UNDER.items(): DROP[k]=[[tuple(map(int,q.split(','))) for q in v.split()]+[(768,512),(0,512)]]
DROP['ship-magpie-1'].append([(462,281),(500,299),(600,348),(655,386),(700,420),(712,430),(768,430),(768,100),(650,108),(528,207),(524,235),(497,255),(487,271),(464,268)])
# how dark a pink has to be before it counts as the model's underside and not as shadow on the background
DEEP={'station-castle':.5,'station-tether':.42,'station-spire':.6,'ship-wren-2':.55}
# cut out by colour as well: every deep pink that reaches the edge of the picture is background or shadow, and in the knots so is any seen through a loop
PINK={**{f'station-{n}':0 for n in 'theatre causeway terrace palace parade minarets liner tide-1 tide-2 tide-3 tide-4 umbrella-1'.split()},**{f'station-{n}':1 for n in 'knot-1 knot-2 knot-3 knot-4 tangle-1 tangle-2 tangle-3'.split()}}
# cut out by how pink each spot is beside the background, bright or dark: for black clay and deep shadows
HUE=[f'station-{n}' for n in 'goat-1 goat-2 goat-3 goat-4 umbrella-3 umbrella-5'.split()]
# black, brown and gold together: pink has more blue in it than green, and those have less
WARM=[f'station-kettle-{n}' for n in range(1,9)]+[f'station-fleece-{n}' for n in (2,3,5)]+[f'station-hull-{n}' for n in range(1,11)]+['station-read-1','station-post-3','station-post-4','station-post-8']+['station-clock-3','station-clock-4']
# pink things on pink: the background is whatever can be reached from a smooth patch of it without crossing an outline
FLOOD=['station-umbrella-2','station-umbrella-4']
# red things that belong to the model
KEEP={'station-theatre':[[(366,368),(362,300),(375,250),(400,215),(440,203),(480,215),(505,255),(512,310),(508,362),(480,372),(420,366)]]}
oval=lambda x,y,a,b:[(int(x+a*np.cos(k/18*np.pi)),int(y+b*np.sin(k/18*np.pi))) for k in range(36)]
KEEP['station-tangle-2']=[oval(204,230,154,155)]; KEEP['station-tangle-3']=[oval(385,256,207,205)]
# pictures that run off the edge are trimmed into an island
DROP.update({'station-kettle-1':[[(0,0),(28,0),(28,350),(12,400),(30,450),(90,490),(200,506),(200,512),(0,512)],[(768,0),(742,0),(742,340),(756,400),(735,450),(670,490),(560,506),(560,512),(768,512)]],
 'station-kettle-2':[[(0,0),(20,150),(0,240),(4,330),(22,395),(60,450),(130,492),(230,508),(230,512),(0,512)],[(768,0),(752,150),(768,240),(764,330),(746,395),(706,450),(636,492),(540,508),(540,512),(768,512)]],
 'station-kettle-4':[[(0,0),(146,0),(146,512),(0,512)],[(650,0),(768,0),(768,512),(606,512),(606,455),(622,400),(622,235),(650,215)]]})
# red clay on pink, which only an eye can tell apart
KEEP.update({'station-hull-2':[oval(653,103,74,34),[(217,60),(262,58),(266,100),(262,115),(216,112)]],'station-hull-3':[[(88,322),(170,365),(225,385),(262,430),(320,457),(350,440),(376,398),(376,385),(200,330)],[(515,385),(521,414),(580,404),(640,373),(684,335),(688,312),(600,330)]],
 'station-hull-5':[[(98,366),(128,424),(520,428),(600,404),(650,398),(690,330),(100,330)]],'station-hull-7':[[(487,300),(534,300),(526,323),(490,321)],[(37,268),(80,268),(72,297),(46,298)],[(262,180),(310,180),(310,206),(262,204)],[(389,176),(427,176),(427,194),(389,194)]],
 'station-hull-10':[[(163,381),(218,370),(218,407),(166,421)],[(373,350),(430,329),(431,361),(375,374)]],
 'station-read-3':[[(130,222),(165,190),(330,181),(600,193),(653,232),(662,250),(652,266),(654,330),(678,345),(668,362),(525,435),(497,437),(360,385),(142,318),(147,240)]],
 'station-post-6':[[(150,400),(150,330),(250,330),(288,215),(520,215),(530,330),(640,330),(642,436),(692,450),(696,462),(540,480),(180,482),(170,455)]],
 'station-read-2':[[(108,118),(250,135),(262,188),(318,188),(325,136),(455,136),(460,188),(500,182),(505,126),(660,110),(668,370),(690,440),(70,450),(92,370)]]})
DROP['station-post-2']=[[(300,403),(468,403),(468,450),(300,450)]]
DROP['station-read-3']=[[(380,490),(768,490),(768,512),(380,512)]]
DROP['station-fleece-6']=[[(40,414),(222,414),(290,432),(300,446),(40,460)],[(560,392),(768,392),(768,512),(560,512)]]
DROP['station-fleece-1']=[[(100,436),(352,436),(352,480),(100,480)],[(420,436),(700,436),(700,480),(420,480)]]
DROP['station-kettle-1'].append([(0,501),(768,501),(768,512),(0,512)]); KEEP['station-kettle-2']=[[(0,250),(100,240),(768,240),(768,512),(0,512)]]
DROP.update({'station-goat-1':[[(300,412),(400,437),(480,460),(545,470),(620,476),(620,512),(300,512)]],'station-umbrella-4':[[(712,345),(768,345),(768,425),(722,425),(722,398)]],'station-umbrella-5':[[(0,474),(48,474),(48,512),(0,512)]],'station-terrace':[[(0,330),(75,330),(75,385),(40,400),(38,440),(0,440)]],'station-palace':[[(0,0),(70,0),(70,375),(28,430),(28,512),(0,512)]],'station-parade':[[(712,150),(768,150),(768,370),(755,370),(740,285),(712,275)]],
 'station-minarets':[[(682,200),(768,200),(768,512),(640,512),(682,458)]],'station-tangle-1':[[(682,300),(768,300),(768,512),(600,512),(650,492),(682,440)]]})
# spare ships, for everybody else who flies about
OTHERS={'ship-thistle-1':'raider','ship-magpie-2':'jackal','ship-firetail-5':'hook','ship-tortoise-3':'brute','ship-halberd-2':'spear','ship-magpie-5':'finch','ship-kestrel-4':'patrol','ship-drover-1':'trader1','ship-drover-2':'trader2','ship-packhorse-6':'trader3'}
for k in OTHERS: DEEP[k]=.56
for k in 'read-2 read-3 read-4 read-5 post-1 post-2 post-5 post-6 post-7'.split(): DEEP['station-'+k]=.36
NAMES=[v for v in sys.argv[2:] if v!='--all'] or [*OTHERS]+[f'station-{n}' for n in 'grey long three telescope castle tether reef dome island hammer raft spire wand totem theatre causeway terrace palace parade minarets liner knot-1 knot-2 knot-3 knot-4 tangle-1 tangle-2 tangle-3 tangle-4 tide-1 tide-2 tide-3 tide-4 umbrella-1 umbrella-2 umbrella-3 umbrella-4 umbrella-5 goat-1 goat-2 goat-3 goat-4 kettle-1 kettle-2 kettle-3 kettle-4 kettle-5 kettle-6 kettle-7 kettle-8 fleece-1 fleece-2 fleece-3 fleece-4 fleece-5 fleece-6 hull-1 hull-2 hull-3 hull-4 hull-5 hull-6 hull-7 hull-8 hull-9 hull-10 hull-11 read-1 read-2 read-3 read-4 read-5 read-6 read-7 post-1 post-2 post-3 post-4 post-5 post-6 post-7 post-8 post-9 clock-1 clock-2 clock-3 clock-4'.split()]+['ship-'+s for s in 'wren-2 drover-3 heron-2 ox-6 thistle-4 magpie-1 bellwether-5 kestrel-7 firetail-2 tortoise-2 halberd-1 packhorse-1 cathedral-1'.split()]
def shade(a): # the plain background, worked out from what is left once the model is ignored
    h,w,_=a.shape; y,x=np.mgrid[0:h,0:w]; u,v=x/w-.5,y/h-.5; P=np.stack([u*0+1,u,v,u*u,v*v,u*v,u**3,v**3,u*u*v,u*v*v,v**4,u**4],-1); near=np.zeros((h,w),bool); near[:,:14]=near[:,-14:]=near[8:22]=True
    for _ in range(12): B=P@np.linalg.lstsq(P[near],a[near],rcond=None)[0]; near=np.abs(a-B).max(-1)<14
    return B
for n in NAMES:
    im=Image.open(next(f for e in ('.png','.webp') if os.path.exists(f:=os.path.join(SRC,n+e)))).convert('RGB'); a=np.asarray(im).astype(float); H,W=a.shape[:2]; B=shade(a).clip(1,255); size=(W*2,H*2)
    p=np.asarray(im.resize(size,Image.LANCZOS)).astype(float); b=cv2.resize(B,size)
    q=cv2.GaussianBlur(p,(0,0),1)/b; s=q.mean(-1); d=np.maximum(q[...,1]/np.maximum(q[...,0],.02),q[...,1]/np.maximum(q[...,2],.02)) # a shadow on pink is a deeper pink; anything else has more green in it than that
    if n[:4]=='ship': d=np.maximum(d,q[...,2]/np.maximum(q[...,0],.02)*.9) # purple hulls
    A=((d-1.1)/.14).clip(0,1); A=np.maximum(A,((DEEP.get(n,.68 if n[:4]!='ship' else .22)-s)/.08).clip(0,1))
    if n in UNDER: A=np.maximum(A,((.84-s)/.06).clip(0,1)); A=np.maximum(A,((.72-q[...,1]/np.maximum(q[...,0],.02))/.1).clip(0,1)*(q[...,0]>.8)) # bright red
    if n in OTHERS: # what is left of the shadow: smooth, deep pink
        h=cv2.cvtColor(p.clip(0,255).astype('uint8'),cv2.COLOR_RGB2HSV); m=((h[...,0]>161)&(h[...,0]<177)&(h[...,1]>120)).astype('uint8'); m=cv2.morphologyEx(cv2.medianBlur(m,9),cv2.MORPH_OPEN,np.ones((11,11))); k,L,st,_=cv2.connectedComponentsWithStats(m)
        for i in range(1,k):
            if st[i,4]<2500: m[L==i]=0
        A=np.maximum(A,((.72-q[...,1]/np.maximum(q[...,0],.02))/.1).clip(0,1)*(q[...,0]>.8)); m=cv2.dilate(m,np.ones((9,9))); A=np.where((m>0)&(d<1.14),0,A)
    if n in HUE+FLOOD:
        f=cv2.GaussianBlur(p,(0,0),1.2); c=(f[...,0]-f[...,1])/np.maximum(f[...,0],40); rim=np.zeros(c.shape,bool); rim[:,:24]=rim[:,-24:]=rim[:24]=True; rim&=c>.25; wall=n in FLOOD or n=='station-umbrella-5'; cb=np.full(c.shape,np.median(c[rim])) if wall else (b[...,0]-b[...,1])/b[...,0]
        if n=='station-umbrella-5': b=np.broadcast_to(np.median(p[rim],0),p.shape)
        A=(((.66 if n=='station-umbrella-5' else .74)*cb-c)/(.2*cb)).clip(0,1); A=np.maximum(A,((62-f[...,0])/14).clip(0,1)); k,L,st,_=cv2.connectedComponentsWithStats((A<.5).astype('uint8'))
        for i in range(1,k): # bone and horn with pink light on them
            if st[i,0]>3 and st[i,1]>3 and st[i,0]+st[i,2]<W*2-3 and st[i,1]+st[i,3]<H*2-3 and st[i,4]<30000 and np.median((c/cb)[L==i])<.8: A[cv2.dilate((L==i).astype('uint8'),np.ones((5,5)))>0]=1
    if n in WARM:
        f=cv2.GaussianBlur(p,(0,0),1.4); x=(f[...,2]-f[...,1])/np.maximum(f[...,0],40); rim=np.zeros(x.shape,bool); rim[:,:24]=rim[:,-24:]=rim[:40]=True; rim&=(x>.05)&((f[...,0]-f[...,1])/np.maximum(f[...,0],40)>.25); xb=np.median(x[rim]); print(n,'pink',round(float(xb),3))
        cb=np.median(((f[...,0]-f[...,1])/np.maximum(f[...,0],40))[rim]); c=(f[...,0]-f[...,1])/np.maximum(f[...,0],40)
        if n in ('station-kettle-4','station-kettle-5'): b=np.broadcast_to(np.median(p[rim],0),p.shape)
        A=((.3*xb-x)/(.3*xb)).clip(0,1)*(f[...,0]>70); A=np.maximum(A,((.58*cb-c)/(.15*cb)).clip(0,1)); A=np.maximum(A,((62-f[...,0])/14).clip(0,1)*((c<.5)|(f[...,0]<26)|('hull' not in n))); k,L,st,_=cv2.connectedComponentsWithStats((A<.5).astype('uint8'))
        A[cv2.dilate((st[:,4]<(150 if n[8:12] in ('hull','read','cloc') else 400))[L].astype('uint8'),np.ones((5,5)))>0]=1
        for i in range(1,k):
            if st[i,4]>=150 and n[8:12] in ('hull','read','cloc') and st[i,0]>3 and st[i,1]>3 and st[i,0]+st[i,2]<size[0]-3 and st[i,1]+st[i,3]<size[1]-3 and np.median(x[L==i])<.72*xb or 400<=st[i,4]<6000 and n[8:12] not in ('hull','read','cloc') and np.median(f[...,0][L==i])<.6*np.median(b[...,0]): A[cv2.dilate((L==i).astype('uint8'),np.ones((5,5)))>0]=1
    if 'goat' in n: # grey clay with pink light in its darker corners: fill the specks, and take the pink out below
        s1=(A>.5).astype('uint8'); near=lambda k: cv2.morphologyEx(s1,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))>0; A[near(9)|near(41)&(f[...,0]<.6*b[...,0])]=1
    if n in FLOOD:
        q8=cv2.bilateralFilter(cv2.resize(p.clip(0,255).astype('uint8'),(W,H),interpolation=cv2.INTER_AREA),7,14,5); lab=cv2.cvtColor(q8,cv2.COLOR_RGB2LAB).astype('float32'); dev=np.sqrt(np.maximum(cv2.blur(lab**2,(13,13))-cv2.blur(lab,(13,13))**2,0)).max(-1); c1=cv2.resize(c.astype('float32'),(W,H)); ok=(dev<2.2)&(c1>.7*cb[0,0]); M=np.zeros((H+2,W+2),'uint8')
        for y in range(6,H-6,6):
            for x in range(6,W-6,6):
                if ok[y,x] and not M[y+1,x+1]: cv2.floodFill(q8.copy(),M,(x,y),0,(2,2,2),(2,2,2),4|(255<<8)|cv2.FLOODFILL_MASK_ONLY)
        A=np.maximum(A*(cv2.resize(M[1:-1,1:-1],size)==0),cv2.GaussianBlur((cv2.resize(M[1:-1,1:-1],size,interpolation=cv2.INTER_LINEAR)<128).astype('float32'),(0,0),1.2))
        if n=='station-umbrella-2': x=cv2.GaussianBlur(p,(0,0),2); A*=1-((x[...,2]/np.maximum(x[...,0],1)<.66)&(c>.42)) # its shadow on the wall
    g=(A>.5).astype('uint8'); k,L,st,_=cv2.connectedComponentsWithStats(1-g)
    A[cv2.dilate((st[:,4]<60)[L].astype('uint8'),np.ones((5,5)))>0]=1
    for i in range(1,k): # holes in the model are filled, unless plain background shows through them
        if st[i,4]>=60 and n not in HUE+FLOOD+WARM and st[i,4]<(200000 if n[:4]=='ship' else 60000) and st[i,0]>0 and st[i,1]>0 and st[i,0]+st[i,2]<W*2 and not ((s[L==i]>.5)&(d[L==i]<1.12)).mean()>.6 or n=='station-reef' and 0<st[i,0]: A[cv2.dilate((L==i).astype('uint8'),np.ones((5,5)))>0]=1
    if n in PINK:
        h=cv2.cvtColor(p.clip(0,255).astype('uint8'),cv2.COLOR_RGB2HSV); m=((h[...,0]>160)&(h[...,0]<179)&(h[...,1]>95)).astype('uint8'); m=cv2.morphologyEx(cv2.medianBlur(m,5),cv2.MORPH_OPEN,np.ones((5,5))); k,L,st,_=cv2.connectedComponentsWithStats(m)
        for i in range(1,k):
            edge=st[i,0]<3 or st[i,1]<3 or st[i,0]+st[i,2]>W*2-3 or st[i,1]+st[i,3]>H*2-3
            if not (edge or PINK[n] and st[i,4]>250): m[L==i]=0
        A[cv2.dilate(m,np.ones((3,3)))>0]=0
    keep=np.zeros(A.shape,'uint8')
    for q in KEEP.get(n,()): cv2.fillPoly(keep,[np.array(q,'int32')*2],1); A[keep>0]=1
    for q in DROP.get(n,()): z=np.zeros(A.shape,'uint8'); cv2.fillPoly(z,[np.array(q,'int32')*2],1); A[z>0]=0
    k,L,st,_=cv2.connectedComponentsWithStats((A>.4).astype('uint8')); big=1+np.argmax(st[1:,4]); A[cv2.dilate((st[:,4]<90)[L].astype('uint8'),np.ones((5,5)))*(L!=big)>0]=0
    for i in range(1,k):
        if st[i,4]>=90 and i!=big and (st[i,4]<1500 and A[L==i].mean()<.75 or n[:4]=='ship' or st[i,4]<90 or st[i,0]<3 or st[i,1]<3 or st[i,0]+st[i,2]>W*2-3 or st[i,1]+st[i,3]>H*2-3): A[cv2.dilate((L==i).astype('uint8'),np.ones((5,5)))>0]=0
    if n[:4]=='ship': A*=cv2.dilate((L==big).astype('uint8'),np.ones((7,7)))
    A=cv2.GaussianBlur(np.minimum(A,cv2.erode(A,np.ones((3,3)))),(0,0),.9); K=np.maximum(A,.3)[...,None]; rgb=np.where(A[...,None]<.985,(p-(1-K)*b)/K,p)
    edge=(cv2.erode((A>.97).astype('uint8'),np.ones((7,7)))==0)[...,None]; dull=np.minimum(rgb[...,:1],np.maximum(rgb[...,1:2],rgb[...,2:3])*1.12); pinkish=(rgb[...,2:3]>rgb[...,1:2]*1.08)&edge; rgb[...,:1]=np.where(pinkish,dull,rgb[...,:1]) # pink light on the rim
    dusk=((1.16-d)/.1).clip(0,1)*((.62-s)/.12).clip(0,1); dusk=(cv2.GaussianBlur(dusk,(0,0),2)*(keep==0))[...,None]; dusk*=n not in HUE+FLOOD+WARM; dusk*=n[:4]!='ship' or n in ('ship-wren-2','ship-drover-3','ship-kestrel-7','ship-tortoise-2','ship-halberd-1'); grey=rgb.mean(-1,keepdims=True)*[.62,.74,.86]; rgb=rgb*(1-dusk)+grey*dusk # undersides that only look pink because of the light from below
    if 'goat' in n: rgb=(rgb@[.2,.45,.35])[...,None]*[.96,.99,1.04]
    q=Image.fromarray(np.dstack([rgb.clip(0,255),A*255]).astype('uint8'),'RGBA').filter(ImageFilter.UnsharpMask(1.6,50,2))
    ship=n[:4]=='ship'; q=q.crop(q.split()[3].point(lambda v:255*(v>40)).getbbox()); q.thumbnail((560,560) if n in OTHERS else (720,720) if ship else (960,720),Image.LANCZOS); f=n if not ship or '--all' in sys.argv else 'ship-'+OTHERS[n] if n in OTHERS else n[:-2]
    if ship and n not in ('ship-wren-2','ship-ox-6','ship-firetail-2','ship-halberd-1','ship-packhorse-1','ship-cathedral-1','ship-tortoise-3','ship-drover-1','ship-drover-2'): q=q.transpose(Image.FLIP_LEFT_RIGHT)
    q.save(os.path.join(OUT,f+'.webp'),quality=80,method=5,alpha_quality=85); print(f,q.size,os.path.getsize(os.path.join(OUT,f+'.webp'))//1024,'KB')
