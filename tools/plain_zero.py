# Needs fonttools. python tools/plain_zero.py <Atkinson Hyperlegible Next .ttf> <out folder>: a regular and a bold, with no slash in the zeros.
import sys
from array import array
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
for name,w in (('AtkinsonNext',400),('AtkinsonNext-Bold',720)):
    f=instantiateVariableFont(TTFont(sys.argv[1]),{'wght':w}); g=f['glyf']['zero']; c=list(g.coordinates); e=list(g.endPtsOfContours); s=[0]+[x+1 for x in e[:-1]]
    box=lambda p:(min(x for x,_ in p),min(y for _,y in p),max(x for x,_ in p),max(y for _,y in p)); C=[c[a:b+1] for a,b in zip(s,e)]; k=max(range(3),key=lambda i:(lambda b:(b[2]-b[0])*(b[3]-b[1]))(box(C[i])))
    out=C[k]; O=box(out); I=box([p for i in range(3) if i!=k for p in C[i]]); fl=[x&1 for x in g.flags[s[k]:e[k]+1]]
    # one hole, the shape of the outside, filling the space the two halves had
    fit=lambda v,a,b,p,q:round(p+(v-a)*(q-p)/(b-a)); hole=[(fit(x,O[0],O[2],I[0],I[2]),fit(y,O[1],O[3],I[1],I[3])) for x,y in out][::-1]
    g.coordinates=GlyphCoordinates(out+hole); g.flags=array('B',fl+fl[::-1]); g.endPtsOfContours=[len(out)-1,2*len(out)-1]; g.numberOfContours=2; g.program.fromBytecode([]); f.save(f'{sys.argv[2]}/{name}.ttf')
