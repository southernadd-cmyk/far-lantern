# Needs numpy and pillow. python tools/build_places.py <folder holding packs/space and packs/station> tools. Writes folk3.bin (assets/people/visitors.bin) and places.bin
import glob,os,sys,colorsys; sys.path.insert(0,sys.argv[2]); from pack_models import *
W=sys.argv[1]; SP=[f for f in glob.glob(W+'/packs/space/**/*.glb',recursive=True)]; at={os.path.basename(f)[:-4]:f for f in SP}; m={}
for new,old in {'suitFrog':'Astronaut-0D54W8yfrA','suitBee':'Astronaut-OgeSH89Nmx','suitFlamingo':'Astronaut','gloopTall':'Enemy Flying','gloopBig':'Enemy Large','gloopSmall':'Enemy Small'}.items():
    j,_,_=load(at[old]); a=[x['name'].split('|')[-1] for x in j['animations']]; m[new]=model(at[old],next((x for x in a if x.lower()=='idle'),next((x for x in a if 'idle' in x.lower()),a[0])),0,('pistol','gun')); P=np.concatenate([v[0] for v in m[new][0].values()]); print(new,a[:4],'neck',m[new][1],P.min(0).round(2),P.max(0).round(2),{k:(v[0].min(0).round(2).tolist(),v[0].max(0).round(2).tolist()) for k,v in m[new][0].items()},[x.get('name') for x in j['nodes'] if 'mesh' in x])
pack(m,W+'/folk3.bin'); m={}
for new,old in {'base':'Base Large','dome':'Geodesic Dome','houseTall':'House Cylinder','houseLong':'House Long','houseOpen':'House Open','houseL':'Building L','stand':'House Single Support','house':'House Single','solar':'Solar Panel Ground','solars':'Solar Panel Structure','antenna':'Roof Antenna','radar':'Roof Radar','rover1':'Rover','rover2':'Rover-WRd1piJOfh','rover3':'Round Rover','crate':'Pickup Crate','jar':'Pickup Jar','lava1':'Tree Lava','lava2':'Tree Lava-9gRfmVKx9W','ice1':'Tree Floating','ice2':'Tree Floating-tj2fePl8Eu','ice3':'Bush-RfUP3gXj69','sand1':'Tree Spikes','sand2':'Tree Light','sand3':'Tree Spikes-a6Vo1seJw9','sand4':'Grass','rock1':'Tree Swirl','rock2':'Bush','rock3':'Plant-s0joFFrQoy','green1':'Tree Blob','green2':'Tree Spiral','green3':'Plant-VwXvoIpCHP','green4':'Grass-Db4UVcNWnF','boulder1':'Rock Large-li0YBlBEMz','boulder2':'Rock Large','boulder3':'Rock-R2UjZAX3By','mech1':'Mech-D5wW2jDO42','mech2':'Mech-4UvIHxnoSR'}.items():
    an=None
    if new.startswith('mech'): j,_,_=load(at[old]); an=next(x['name'].split('|')[-1] for x in j['animations'] if 'idle' in x['name'].lower())
    q=model(at[old],an); 
    if an: q=({'body':[np.concatenate(z) for z in zip(*q[0].values())]},None)
    P=q[0]['body'][0]; lo,hi=P.min(0),P.max(0)
    if new[:2] in ('ho','ba','do','an','ra','ro','so'): q[0]['body'][0]=P-np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])
    m[new]=q
def tone(c): # the station kit's lilac becomes the game's sea green; its orange stays
    c=c.copy(); l=c@np.array([.3,.5,.2]); cold=c[:,2]>=c[:,0]-4; c[cold]=np.stack([l*.62,l*.86,l*.86],1)[cold]*1.04; return np.clip(np.round(c),0,255)
for n in 'floor floor-detail floor-panel wall wall-banner wall-window wall-window-banner wall-pillar wall-pillar-banner wall-detail wall-door-wide-banner door-double-closed computer computer-wide computer-system computer-screen display-wall display-wall-wide container container-tall container-wide container-flat skip-rocks table-display-planet chair-cushion-headrest chair-armrest structure rail pipe-ring-colored balcony-rail-center bed-single'.split():
    p=model(W+'/packs/station/Models/GLB format/'+n+'.glb')[0]; m['s-'+n]=({k:[v[0],v[1],tone(v[2])] for k,v in p.items()},None); P=p['body'][0]; print(n,P.min(0).round(2).tolist(),P.max(0).round(2).tolist())
pack(m,W+'/places.bin')
for k,v in m.items():
    if k[:2]!='s-': P=v[0]['body'][0]; print(k,P.min(0).round(1).tolist(),P.max(0).round(1).tolist(),len(P)//3,end='; ')
