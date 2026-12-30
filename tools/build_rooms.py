# Needs pillow. python tools/build_rooms.py <folder of clay pictures>. Writes assets/rooms/*.webp, a little larger and a little sharper.
import os,sys; from PIL import Image,ImageFilter
OUT=os.path.join(os.path.dirname(__file__),'../assets/rooms')
for n in 'market-farm market-mine market-works market-science market-port market-outpost shipyard gear cabin standing side-door crew story notice-board station-pier station-legs station-planet shipyard-hooks hangar'.split():
    i=Image.open(os.path.join(sys.argv[1],n+'.webp')).convert('RGB')
    if n=='cabin': i=i.crop((0,0,768,502)) # a scrap of lettering in the corner
    if n=='station-pier': i=i.crop((0,22,768,489)) # the black bars
    if n=='station-legs': i=i.crop((0,27,768,488))
    i=i.resize((1152,round(1152*i.height/i.width)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,70,2)); i.save(os.path.join(OUT,n+'.webp'),quality=80,method=6)
