import json,math,numpy as np
from PIL import Image
from skimage import measure
from shapely.geometry import Polygon,Point,box
from shapely.ops import unary_union
d='/tmp/claude-0/s/335348175948/scratchpad/'
im=np.array(Image.open(d+'img/loader-logo.png').convert('RGBA')).astype(float)
a=np.pad(im[...,3]/255,3);g=np.pad(((im[...,1]>im[...,2]+20)&(im[...,3]>20)).astype(float),3)
cx,cy,R=155.4+3-.5+.5,125.32+3,152.81
def smooth(c,w=7,sig=3.0):
  c=c[:-1];n=len(c);k=np.arange(-w,w+1);g=np.exp(-k**2/(2*sig**2));g/=g.sum()
  s=sum(np.roll(c,-j,0)*q for j,q in zip(k,g))
  a=np.roll(c,-4,0)-c;b=c-np.roll(c,4,0)
  ang=np.abs(np.arctan2(a[:,0]*b[:,1]-a[:,1]*b[:,0],(a*b).sum(1)))
  corner=ang>.62
  near=np.array([corner[(i+np.arange(-6,7))%n].any() for i in range(n)])
  o=np.where(near[:,None],c,s);return np.vstack([o,o[:1]])
def polys(m):
  cs=[c for c in measure.find_contours(m,.5) if len(c)>12]
  ps=[Polygon([(x,y) for y,x in smooth(c)]).buffer(0) for c in cs];ps.sort(key=lambda p:-p.area);out=None
  for p in ps: out=p if out is None else out.symmetric_difference(p)
  return out
U=R/14.5
sc=lambda G:G.simplify(.12)
blue=polys(a*(1-np.clip(g*2,0,1))*(np.arange(a.shape[0])[:,None]>36) if False else np.where(np.arange(a.shape[0])[:,None]<37.5,a*(np.abs(np.arange(a.shape[1])[None]-cx)>16),a))
leaf=polys(np.where((np.arange(a.shape[0])[:,None]<37.2)&(np.abs(np.arange(a.shape[1])[None]-cx)<=16),a,0))
C=lambda u:Point(cx,cy).buffer(u*U,256)
# display->px /3 +3
D=lambda x,y:(x/3+3,y/3+3)
arm=Polygon([D(596,205),D(690,209),D(860,40),D(800,0),D(740,20)]).buffer(0)
arm=arm.intersection(blue)
drop=[p for p in (blue.geoms if hasattr(blue,'geoms') else [blue]) if p.contains(Point(cx,cy+4.5*U))]
drop=unary_union(drop);rest=blue.difference(drop)
r=rest.difference(arm)
rings=[drop,unary_union([r.intersection(C(9)),arm]).buffer(.02),r.intersection(C(12).difference(C(9))),r.difference(C(12))]
def norm(G):
  G=G.simplify(.035);out=[]
  for p in (G.geoms if hasattr(G,'geoms') else [G]):
    if p.geom_type!='Polygon' or p.area<2: continue
    f=lambda c:[[round((x-cx)/U,3),round((y-cy)/U,3)] for x,y in list(c.coords)[:-1]]
    out.append([f(p.exterior)]+[f(h) for h in p.interiors if Polygon(h).area>1])
  return out
data={'rings':[norm(x) for x in rings],'leaf':norm(leaf)}
json.dump(data,open(d+'work/emblem.json','w'),separators=(',',':'))
pth=lambda P:' '.join('M'+'L'.join(f'{x} {y}' for x,y in c)+'Z' for p in P for c in p)
cols=['#1996d4','#0b5f93','#e08a2a','#7a4fc0']
open(d+'work/emblem.html','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -14 32 30" width="800">'+''.join(f'<path fill="{c}" fill-rule="evenodd" d="{pth(r)}"/>' for c,r in zip(cols,data['rings']))+f'<path fill="#38833f" d="{pth(data["leaf"])}"/></svg>')
print([sum(len(c) for p in r for c in p) for r in data['rings']],len(open(d+'work/emblem.json').read()))
