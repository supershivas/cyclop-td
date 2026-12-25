"""Cyclopéen : génère tous les sprites -> atlas.png + atlas.js (index + image en data URI)."""
import math, random, json, base64, io, sys
from PIL import Image, ImageDraw
OUT = sys.argv[1]
C = dict(
 ink='#14110f', bleu0='#2f3b4e', bleu1='#4d6380', bleu2='#7690b0', bleu3='#a5bcd4',
 cuir0='#3a2a1e', cuir1='#5e4430', cuir2='#86654a', peau='#c79a78',
 gris0='#2c322b', gris1='#465044', gris2='#66705d', gris3='#8b9480',
 bois0='#2b2019', bois1='#49372a', bois2='#6d5440', bois3='#94775a',
 fer0='#26282b', fer1='#4b4f54', fer2='#7f858a', fer3='#b9bdbd',
 toile0='#4a4031', toile1='#75664c', toile2='#a08e6b', toile3='#c4b48e',
 feu0='#6e2413', feu1='#c2481a', feu2='#f0912b', feu3='#ffd979', feu4='#fff6d6',
 fum0='#25211f', fum1='#3d3733', fum2='#5c544d', fum3='#837a70',
 boue0='#1d1712', boue1='#33281e', boue2='#4d3d2d', boue3='#6b563f',
 eau1='#4a5a60', eau2='#7d9094', eau3='#b4c3c2', gaz0='#5f6428',gaz1='#8c8f3c',gaz2='#b9b45a',rouge0='#5a1c1a',rouge1='#96302a',rouge2='#c4503f',nuit0='#1d2433',nuit1='#2e3a52',nuit2='#4a5a78',vert0='#1f2a1c',vert1='#33422a',vert2='#4d5e38',vert3='#6f7f4a',sap0='#16211f',sap1='#243530',sap2='#385046',nei1='#a9b6bf',nei2='#d5dde0',nei3='#f1f4f3',bet0='#3e3c39',bet1='#5f5c57',bet2='#827e76',bet3='#a8a398',vio0='#33204a',vio1='#6b43a0',vio2='#a27fd6',jau0='#6a4a0c',jau1='#c8931c',jau2='#f3cf5a',cya0='#0e4648',cya1='#1f8f8c',cya2='#6bd3c6',ver0='#6d0f12',ver1='#c8272a',ver2='#f2695a',cre0='#8d7f60',cre1='#d9cca6',cre2='#f8f1d8',azu0='#1b2f66',azu1='#3a62c4',azu2='#86a8f2',kak0='#3a3420',kak1='#6b6038',kak2='#978a58',blanc='#ece6d8', noir='#0c0a09', sang='#5b2420')
def rgb(n, a=255):
    h = n if n[0]=='#' else C[n]; return (int(h[1:3],16), int(h[3:5],16), int(h[5:7],16), a)
B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def bay(x,y): return (B4[y&3][x&3]+.5)/16
frames = {}   # nom -> liste d'images
groups = []   # (groupe, nom, légende, fps)
def add(group, name, legend, imgs, fps=0):
    frames[name] = imgs; groups.append((group, name, legend, fps))
def new(w,h=None): return Image.new('RGBA',(w,h or w),(0,0,0,0))
def outline(im, col='ink'):
    o = im.copy(); w,h = im.size; p = im.load(); q = o.load()
    for y in range(h):
        for x in range(w):
            if p[x,y][3]==0 and any(0<=x+a<w and 0<=y+b<h and p[x+a,y+b][3]==255 for a,b in((1,0),(-1,0),(0,1),(0,-1))):
                q[x,y]=rgb(col)
    return o
# ---- formes orientées : la lumière reste en haut à gauche quelle que soit la direction
def shapes(size, ang, L, ol=True):
    im = new(size); p = im.load(); c=(size-1)/2; ca,sa=math.cos(ang),math.sin(ang)
    for s in L:
        kind,cx,cy = s[0],s[1],s[2]
        wx,wy = cx*ca-cy*sa, cx*sa+cy*ca
        for y in range(size):
            for x in range(size):
                X,Y = x-c, y-c; u = X*ca+Y*sa; v = -X*sa+Y*ca
                if kind=='e':
                    rx,ry,ramp = s[3],s[4],s[5]
                    if ((u-cx)/rx)**2+((v-cy)/ry)**2<=1:
                        k = ((X-wx)+(Y-wy))/(rx+ry)
                        p[x,y]=rgb(ramp[2] if k<-.26 else ramp[0] if k>.34 else ramp[1])
                elif kind=='l':   # segment : x1,y1,x2,y2,ép,couleur
                    x1,y1,x2,y2,t,col = s[1:7]; dx,dy=x2-x1,y2-y1
                    k=max(0,min(1,((u-x1)*dx+(v-y1)*dy)/(dx*dx+dy*dy+1e-6)))
                    if math.hypot(u-x1-k*dx,v-y1-k*dy)<=t: p[x,y]=rgb(col)
    return outline(im) if ol else im
UNI = {'fr':dict(coat=('bleu0','bleu1','bleu2'),helm=('bleu1','bleu2','bleu3'),crest='bleu3',pack=('cuir0','cuir1','cuir2')),
       'f14':dict(coat=('nuit0','nuit1','nuit2'),helm=('rouge0','rouge1','rouge2'),crest='nuit0',pack=('cuir0','ink','cuir1'),leg=('rouge0','rouge1','rouge2')),
       'f15':dict(coat=('nuit0','nuit1','nuit2'),helm=('nuit1','bleu1','bleu2'),crest='nuit0',pack=('cuir0','ink','cuir1'),leg=('nuit0','bleu0','bleu1')),
       'de':dict(coat=('gris0','gris1','gris2'),helm=('gris0','gris1','gris3'),crest='gris1',pack=('cuir0','cuir1','cuir1'))}
def debout(u, ang, ph, tool='rifle', sw=0):
    U=UNI[u]; s=math.sin(ph*math.pi/2)*2.6 if ph is not None else 0
    G_=U.get('leg',('ink','cuir0','cuir1')); L=[('e',s,-1.9,2.3,1.5,G_),('e',-s,1.9,2.3,1.5,G_),
       ('e',-2.7,0,2.2,3.1,U['pack']),('e',0,0,2.7,4.9,U['coat'])]
    if tool=='rifle': L+=[('l',.5,3.9,7.6,1.6,.62,'bois2'),('l',5,2.4,8.4,1.4,.5,'fer2'),('e',3.4,2.7,1.1,1.1,('peau',)*3)]
    if tool=='pelle': L+=[('l',1,3.4,6+sw,1-sw*.5,.62,'bois3'),('e',7.2+sw,.6-sw*.5,1.7,1.7,('fer1','fer2','fer3')),('e',3.2,2.4,1.1,1.1,('peau',)*3)]
    L+=[('e',.7,0,2.9,2.7,U['helm']),('l',-1.2,0,2.6,0,.45,U['crest'])]
    return shapes(20,ang,L)
def couche(u, ang, ph, tool='rifle'):
    U=UNI[u]; s=math.sin(ph*math.pi/2)*1.8
    L=[('e',-8.4+s,-2.2,1.8,1.3,('ink','cuir0','cuir1')),('e',-8.4-s,2.2,1.8,1.3,('ink','cuir0','cuir1')),
       ('l',-7+s,-2,-2.5,-1.3,1.15,U['leg'][0] if 'leg' in U else U['coat'][0]),('l',-7-s,2,-2.5,1.3,1.15,U['leg'][1] if 'leg' in U else U['coat'][1]),
       ('e',-.2,0,4,2.9,U['coat']),('e',-1,0,2.2,2.1,U['pack']),
       ('l',2,-2.4,5.4+s,-3.6,.9,U['coat'][1]),('l',2,2.4,5.4-s,3.4,.9,U['coat'][1])]
    if tool: L+=[('l',3,3.3,10.4,2.4,.6,'bois2'),('l',8,2.7,11,2.4,.5,'fer2')]
    L+=[('e',4.6,0,2.7,2.5,U['helm']),('l',3,0,6.4,0,.45,U['crest'])]
    return shapes(26,ang,L)
def mort(u, ang, v):
    U=UNI[u]; a,b,c,d=[(-3.6,3.4,-4.6,3),( -1.4,4.6,-4,-1),(-3,2,-2.4,5)][v]
    return shapes(26,ang,[('l',-2,-1,-8.6,a,1.1,U.get('leg',U['coat'])[0]),('l',-2,1,-8,b,1.1,U.get('leg',U['coat'])[1 if 'leg' in U else 0]),
       ('e',-8.8,a,1.5,1.2,('ink','cuir0','cuir0')),('e',-8.2,b,1.5,1.2,('ink','cuir0','cuir0')),
       ('l',2,-2,6,c,.9,U['coat'][1]),('l',2,2,5,d+2,.9,U['coat'][1]),
       ('e',0,0,3.8,2.7,(U['coat'][0],U['coat'][0],U['coat'][1])),('e',.8,.6,1.3,1.1,(U['coat'][1],)*3),
       ('e',5,.3,1.7,1.6,('cuir0','cuir1','peau')),('e',8.6,-3 if v else 3,2.3,2.1,(U['helm'][0],U['helm'][0],U['helm'][1]))])
D=[k*math.pi/4 for k in range(8)]
D16=[k*math.pi/8 for k in range(16)]   # ce qui est lourd tourne lentement : seize positions, sinon il saute de l'une à l'autre
G='Le poilu'
add(G,'fr_marche','Marche et course, 8 directions',[debout('fr',a,p) for a in D for p in range(4)],8)
add(G,'fr_rampe','Ramper, 8 directions',[couche('fr',a,p) for a in D for p in range(4)],6)
add(G,'fr_pelle','Creuser, 8 directions',[debout('fr',a,None,'pelle',s) for a in D for s in(-1.5,.5,2)],5)
add(G,'fr_mort','Tombés',[mort('fr',D[k],k%3) for k in range(8)])
def porte(u,ang,ph):
    U=UNI[u]; s=math.sin(ph*math.pi/2)*2.2; G_=U.get('leg',('ink','cuir0','cuir1'))
    return shapes(26,ang,[('e',s,-1.9,2.3,1.5,G_),('e',-s,1.9,2.3,1.5,G_),('e',0,0,2.7,4.9,U['coat']),('e',2,0,2.8,2.6,U['helm']),('l',.4,0,3.6,0,.45,U['crest']),
      ('l',-2.6,-3,-2.2,-9.6,1.2,G_[1]),('e',-2.4,.5,2.2,5,U['coat']),('e',-2.6,1.4,1.2,1.4,('sang','sang','blanc')),('e',-2.8,6.6,1.9,1.9,('cuir0','cuir1','peau')),('l',-1.6,3.5,1.6,7.5,.7,U['coat'][1])])
def blesse(u,f):
    U=UNI[u]; G_=U.get('leg',('ink','cuir0','cuir1'))
    return shapes(26,.35,[('l',-2,-1,-8.6,-3,1.2,G_[0]),('l',-2,1,-8,2.6,1.2,G_[1]),('e',0,0,3.8,2.8,U['coat']),('e',-3.4,1.6,1.9,1.5,('sang','blanc','blanc')),('l',2,2,4.6,5.4 if f else 3,.8,U['coat'][1]),('l',2,-2,(6 if f else 3.4),(-6.6 if f else -5.6),.9,U['coat'][2]),('e',6.4 if f else 3.6,-7.2 if f else -6.2,1,1,('peau',)*3),('e',5,0,1.9,1.8,('cuir1','peau','peau')),('e',5.4,.1,2,.7,('blanc','blanc','blanc'))])
add(G,'fr_porte','Porter un blessé, 8 directions',[porte('fr',a,p) for a in D for p in range(4)],6)
add(G,'fr_blesse','Blessé qui appelle',[blesse('fr',f) for f in range(2)],2)
G='1914, pantalon rouge'
add(G,'f14_marche','Marche et course, 8 directions',[debout('f14',a,p) for a in D for p in range(4)],8)
add(G,'f14_rampe','Ramper, 8 directions',[couche('f14',a,p) for a in D for p in range(4)],6)
add(G,'f14_pelle','Creuser, 8 directions',[debout('f14',a,None,'pelle',s) for a in D for s in(-1.5,.5,2)],5)
add(G,'f14_porte','Porter un blessé, 8 directions',[porte('f14',a,p) for a in D for p in range(4)],6)
add(G,'f14_mort','Tombés',[mort('f14',D[k],k%3) for k in range(8)])
add(G,'f14_blesse','Blessé qui appelle',[blesse('f14',f) for f in range(2)],2)
G='1915, képi couvert de bleu'
add(G,'f15_marche','Marche et course, 8 directions',[debout('f15',a,p) for a in D for p in range(4)],8)
add(G,'f15_rampe','Ramper, 8 directions',[couche('f15',a,p) for a in D for p in range(4)],6)
add(G,'f15_pelle','Creuser, 8 directions',[debout('f15',a,None,'pelle',s) for a in D for s in(-1.5,.5,2)],5)
add(G,'f15_porte','Porter un blessé, 8 directions',[porte('f15',a,p) for a in D for p in range(4)],6)
add(G,'f15_mort','Tombés',[mort('f15',D[k],k%3) for k in range(8)])
add(G,'f15_blesse','Blessé qui appelle',[blesse('f15',f) for f in range(2)],2)
G='En face'
add(G,'de_marche','Sentinelle, 8 directions',[debout('de',a,p) for a in D for p in range(4)],6)
add(G,'de_rampe','Couché, 8 directions',[couche('de',a,p) for a in D for p in range(4)],6)
add(G,'de_mort','Tombés',[mort('de',D[k],(k+1)%3) for k in range(8)])
def nid(on):
    im=new(34,40); d=ImageDraw.Draw(im); random.seed(4)
    for col,(x,r) in enumerate([(6,15),(11,17),(16,15)]):
        for y in range(20-r,20+r-4,7):
            yy=y+(col%2)*3
            d.rectangle([x,yy,x+4,yy+6],fill=rgb('toile1')); d.line([x,yy,x,yy+5],fill=rgb('toile2')); d.line([x+4,yy,x+4,yy+6],fill=rgb('toile0')); d.point([x,yy+6],fill=(0,0,0,0))
    if on:
        d.rectangle([2,18,17,21],fill=rgb('fer1')); d.line([2,18,17,18],fill=rgb('fer3')); d.rectangle([17,16,24,23],fill=rgb('fer0')); d.ellipse([20,24,27,31],fill=rgb('gris1')); d.ellipse([21,25,25,29],fill=rgb('gris3'))
        d.ellipse([18,5,28,15],fill=rgb('fer1')); d.ellipse([18,6,25,13],fill=rgb('feu3' if on==1 else 'fer0'))
        if on==1: d.ellipse([19,7,23,11],fill=rgb('feu4'))
    else:
        for _ in range(40):
            x,y=random.randrange(5,24),random.randrange(6,34); d.rectangle([x,y,x+random.randrange(3),y+1],fill=rgb(random.choice(['fum0','boue1','boue2','toile0'])))
        d.line([10,14,20,24],fill=rgb('fer1'))
    return outline(im)
add(G,'nid','Nid de mitrailleuse : actif, détruit, servant touché',[nid(1),nid(0),nid(2)])
# ---- arbres
def arbre(seed, burnt=False):
    random.seed(seed); im=new(64); d=ImageDraw.Draw(im); segs=[]
    def br(x,y,a,l,t):
        if l<4: return
        x2,y2=x+math.cos(a)*l,y+math.sin(a)*l; segs.append((x,y,x2,y2,t))
        for k in range(2 if random.random()<.8 else 3): br(x2,y2,a+random.uniform(-.75,.75),l*random.uniform(.55,.8),t-1)
    n=random.randint(4,5); o=random.random()*6
    for i in range(n): br(31,31,o+i*6.283/n+random.uniform(-.3,.3),random.uniform(8,12),3)
    for x,y,a,b,t in segs: d.line([x+5,y+6,a+5,b+6],fill=(8,6,5,110),width=max(1,t))
    A,Bc,Cc=('fum0','fum1','feu0') if burnt else ('bois0','bois1','bois2')
    for x,y,a,b,t in segs: d.line([x,y,a,b],fill=rgb(A),width=max(1,t+(t>1)))
    for x,y,a,b,t in segs: d.line([x,y,a,b],fill=rgb(Bc),width=max(1,t-1))
    for x,y,a,b,t in segs:
        if t>1: d.line([x-1,y-1,a-1,b-1],fill=rgb(Cc))
    d.ellipse([27,27,35,35],fill=rgb(A)); d.ellipse([28,28,34,34],fill=rgb(Bc)); d.ellipse([29,29,32,32],fill=rgb(Cc))
    return im
G='Bois mort'
add(G,'arbre','Arbres sur pied',[arbre(s) for s in(3,8,21,34)])
add(G,'arbre_brule','Arbres calcinés',[arbre(s,True) for s in(3,8,21,34)])
def souche(v):
    im=new(14); d=ImageDraw.Draw(im); random.seed(v)
    for i in range(6): a=i+v; d.line([6,6,6+math.cos(a)*6,6+math.sin(a)*6],fill=rgb('bois0'),width=2)
    d.ellipse([2,2,10,10],fill=rgb('bois1')); d.ellipse([3,3,9,9],fill=rgb('bois3')); d.ellipse([5,5,7,7],fill=rgb('bois2')); return im
add(G,'souche','Souches',[souche(1),souche(2)])
# ---- effets
def blob(size, pts, ramp, seed, holes=0.):
    random.seed(seed); im=new(size); p=im.load()
    ph=[(random.random()*6,random.randint(3,7),random.uniform(.03,.1)) for _ in range(3)]
    for y in range(size):
        for x in range(size):
            f=0
            for cx,cy,r in pts:
                dx,dy=x-cx,y-cy; a=math.atan2(dy,dx); rr=r*(1+sum(m*math.sin(k*a+o) for o,k,m in ph))
                if rr>0: f=max(f,1-math.hypot(dx+rr*.18,dy+rr*.18)/rr)
            if f>0 and f>holes*bay(x,y):
                p[x,y]=rgb(ramp[max(0,min(len(ramp)-1,int(f*len(ramp)*1.15+(bay(x,y)-.5)*1.1)))])
    return im
def explosion():
    out=[]; random.seed(5); pts0=[(i*.698+random.uniform(-.25,.25),random.uniform(.6,1),random.uniform(.38,.6)) for i in range(9)]
    R=[('feu3','feu4','feu4'),('feu1','feu2','feu3','feu4'),('feu0','feu1','feu2','feu3'),('boue1','feu0','feu1','feu2'),
       ('boue0','boue1','feu0','feu1'),('fum0','boue1','boue2','boue2'),('fum0','fum1','boue2'),('fum1','fum2')]
    for f in range(8):
        g=[7,13,18,21,23,24,25,25][f]
        pts=[(32+math.cos(a)*g*d*.62,32+math.sin(a)*g*d*.62,g*s) for a,d,s in pts0]+[(32,32,g*.7)]
        im=blob(64,pts,R[f],7,[0,0,0,.15,.3,.5,.75,.95][f]); d=ImageDraw.Draw(im); random.seed(9)
        if 0<f<7:
            for _ in range(26):
                a=random.uniform(0,6.283); l=random.uniform(.6,1.25)*g; x,y=32+math.cos(a)*l,32+math.sin(a)*l
                d.rectangle([x,y,x+random.randrange(2),y+random.randrange(2)],fill=rgb(random.choice(['boue1','boue2','boue3','feu2' if f<4 else 'boue0'])))
        out.append(im)
    return out
G='Feu, obus, fumée'
add(G,'explosion','Explosion d’obus',explosion(),12)
def gerbe(f):
    im=new(32); d=ImageDraw.Draw(im); random.seed(3); g=[4,8,12,14,15][f]
    for _ in range([20,34,34,22,10][f]):
        a=random.uniform(0,6.283); l=g*random.uniform(.55,1); x,y=16+math.cos(a)*l,16+math.sin(a)*l
        d.rectangle([x,y,x+(f<3),y+(f<2)],fill=rgb(random.choice(['eau1','eau2','eau3','boue2'])))
    return im
add(G,'gerbe','Gerbe d’eau et de boue',[gerbe(f) for f in range(5)],10)
def feu(f):
    r=random.Random(f+11); pts=[(10+r.uniform(-4,4),12+r.uniform(-4,4),r.uniform(3,5.5)) for _ in range(4)]+[(10+r.uniform(-1,1),7+r.uniform(-2,2),3)]
    return blob(20,pts,('feu0','feu1','feu2','feu3','feu4'),f)
add(G,'feu','Flammes',[feu(f) for f in range(6)],9)
add(G,'fumee','Fumée : du plus dense au plus clair',[blob(32,[(16,16,r)],('fum1','fum2','fum3'),i+2,h) for i,(r,h) in enumerate([(7,0),(10,.25),(12,.55),(13,.85)])],4)
add(G,'vapeur','Fumée noire de bois',[blob(32,[(16,16,r)],('fum0','fum1','fum2'),i+6,h) for i,(r,h) in enumerate([(6,0),(9,.3),(12,.6),(13,.9)])],4)
def star(f):
    im=new(15); d=ImageDraw.Draw(im); n=[6,4,7][f]
    d.line([7-n,7,7+n,7],fill=rgb('feu3')); d.line([7,7-n,7,7+n],fill=rgb('feu3')); d.ellipse([5,5,9,9],fill=rgb('feu3')); d.ellipse([6,6,8,8],fill=rgb('feu4')); return im
add(G,'fusee','Fusée éclairante',[star(f) for f in range(3)],8)
def impact(f):
    im=new(9); d=ImageDraw.Draw(im); r=random.Random(f)
    for _ in range(9-f*2): a=r.uniform(0,6.283); l=1+f*1.4; d.point([4+math.cos(a)*l,4+math.sin(a)*l],fill=rgb(r.choice(['boue3','toile2','boue2'])))
    if f==0: d.rectangle([3,3,5,5],fill=rgb('toile2'))
    return im
add(G,'impact','Impact de balle',[impact(f) for f in range(3)],10)
def rond(f):
    im=new(9,7); ImageDraw.Draw(im).ellipse([4-f*2,3-f,4+f*2,3+f],outline=rgb('eau3' if f<2 else 'eau2')); return im
add(G,'goutte','Goutte sur l’eau',[rond(f) for f in range(3)],7)
# ---- no man's land
def barb(v, down=False):
    r=random.Random(v*7+down); im=new(20,16); d=ImageDraw.Draw(im)
    if not down:
        for x in(3,16): d.line([x-2,13,x+1,3],fill=rgb('bois0'),width=1); d.line([x+2,13,x-1,3],fill=rgb('bois2'),width=1)
    prev=None
    for k in range(3 if not down else 2):
        o=r.random()*6; pts=[(x,8+(k-1)*2.6+math.sin(x*.75+o)*(3.1 if not down else 1.4)) for x in range(20)]
        d.line(pts,fill=rgb(['fer1','fer2','fer1'][k]))
        for x in range(1,20,4): X,Y=pts[x]; d.point([(X,Y-1),(X+1,Y+1)],fill=rgb('fer3' if not down else 'fer2'))
    return im
G='No man’s land'
add(G,'barbele','Barbelés dressés',[barb(v) for v in range(4)])
add(G,'barbele_bas','Barbelés écrasés ou coupés',[barb(v,True) for v in range(3)])
def cheval():
    return shapes(38,.3,[('l',-6,-3,-13,-9,1.1,'cuir0'),('l',-5,3,-14,5,1.1,'cuir0'),('l',5,-3,9,-11,1.1,'cuir0'),('l',5,4,11,9,1.1,'cuir0'),
      ('e',-1,0,9,5,('bois0','bois1','bois2')),('l',7,0,13,-3,2.2,'bois1'),('e',14,-4,3.4,1.9,('bois0','bois1','bois2')),('l',6,-1.5,12,-4.5,.6,'ink'),('l',-9,0,-15,-1,.8,'ink')])
def roue():
    im=new(20); d=ImageDraw.Draw(im); d.ellipse([1,1,18,18],outline=rgb('bois0'),width=3); d.ellipse([2,2,17,17],outline=rgb('bois2'))
    for i in range(6): a=i*math.pi/3+.2; d.line([9.5,9.5,9.5+math.cos(a)*7,9.5+math.sin(a)*7],fill=rgb('bois2'))
    d.ellipse([7,7,12,12],fill=rgb('bois1')); return im
def croix():
    im=new(14,18); d=ImageDraw.Draw(im); d.rectangle([6,2,7,16],fill=rgb('bois2')); d.rectangle([2,6,11,7],fill=rgb('bois2')); d.line([6,2,6,16],fill=rgb('bois3')); d.line([2,6,11,6],fill=rgb('bois3')); return outline(im)
def caisse():
    im=new(16,13); d=ImageDraw.Draw(im); d.rectangle([1,1,14,11],fill=rgb('bois2')); [d.line([1,y,14,y],fill=rgb('bois1')) for y in(4,8)]; d.line([1,1,14,1],fill=rgb('bois3')); d.rectangle([3,1,4,11],fill=rgb('bois1')); d.rectangle([11,1,12,11],fill=rgb('bois1')); return outline(im)
def casque(u):
    return shapes(11,-.6,[('e',0,0,3.6,3.1,UNI[u]['helm']),('l',-2,0,2.4,0,.45,UNI[u]['crest'])])
def fusil():
    return shapes(20,.5,[('l',-7,0,3,0,.9,'bois2'),('l',2,0,8,0,.5,'fer2')],False)
def echelle():
    im=new(12,22); d=ImageDraw.Draw(im); [d.rectangle([x,1,x+1,20],fill=rgb('bois2')) for x in(2,8)]; [d.line([2,y,9,y],fill=rgb('bois3')) for y in range(3,20,4)]; return outline(im)
def sacs(v):
    im=new(34,13); d=ImageDraw.Draw(im)
    for row in(0,1):
        for i in range(4):
            x=1+i*8+(row*3 if not v else (1-row)*3); y=1+row*5
            if x>26: continue
            d.rounded_rectangle([x,y,x+7,y+5],2,fill=rgb('toile1')); d.line([x+1,y+1,x+5,y+1],fill=rgb('toile2')); d.line([x+1,y+5,x+6,y+5],fill=rgb('toile0'))
    return outline(im)
for n,l,f in(('cheval','Cheval mort',[cheval()]),('roue','Roue de caisson',[roue()]),('croix','Croix de bois',[croix()]),('caisse','Caisse de munitions',[caisse()]),
  ('casque','Casques perdus',[casque('fr'),casque('de')]),('fusil','Fusil',[fusil()]),('echelle','Échelle de tranchée',[echelle()]),('sacs','Sacs de terre',[sacs(0),sacs(1)])): add(G,n,l,f)

# ---- décors lourds, abris, objets, avion
def rect(im,box,c,hi=None,lo=None):
    d=ImageDraw.Draw(im); d.rectangle(box,fill=rgb(c)); x0,y0,x1,y1=box
    if hi: d.line([x0,y0,x1,y0],fill=rgb(hi)); d.line([x0,y0,x0,y1],fill=rgb(hi))
    if lo: d.line([x0,y1,x1,y1],fill=rgb(lo)); d.line([x1,y0,x1,y1],fill=rgb(lo))
def cagna(v):
    im=new(46,34); d=ImageDraw.Draw(im); r=random.Random(5+v)
    for i in range(6):
        y=2+i*5
        if v==2 and i in(1,2,4): continue
        x0,x1=(2,43) if v<2 else (r.randint(2,14),r.randint(24,43))
        rect(im,[x0,y,x1,y+4],'bois1','bois3','bois0')
        for _ in range(4): x=r.randint(x0+1,x1-3); d.line([x,y+2,x+3,y+2],fill=rgb('bois2'))
    for _ in range([70,46,24][v]):
        x,y=r.randint(6,38),r.randint(5,27); d.rectangle([x,y,x+r.randint(1,3),y+1],fill=rgb(r.choice(['boue1','boue2','boue3','boue2'])))
    if v<2:
        for x in(1,38): rect(im,[x,1,x+6,6],'toile1','toile2','toile0'); rect(im,[x,27,x+6,32],'toile1','toile2','toile0')
    if v==1: d.ellipse([24,9,34,18],fill=rgb('noir')); d.line([22,8,30,14],fill=rgb('bois3'))
    return outline(im)
def char():
    im=new(34,46)
    for x in(2,25):
        rect(im,[x,2,x+6,43],'fer0','fer1','noir')
        for y in range(4,43,4): ImageDraw.Draw(im).line([x+1,y,x+5,y],fill=rgb('fer1'))
    rect(im,[9,7,24,38],'gris1','gris2','gris0'); rect(im,[11,32,22,37],'gris0','gris1'); d=ImageDraw.Draw(im)
    d.ellipse([10,14,23,27],fill=rgb('gris0')); d.ellipse([11,14,22,25],fill=rgb('gris2')); d.ellipse([12,15,19,21],fill=rgb('gris3')); d.rectangle([16,3,17,14],fill=rgb('fer1')); d.point([(16,y) for y in range(3,14)],fill=rgb('fer2'))
    for x,y in((12,30),(20,10),(21,29),(10,9)): d.rectangle([x,y,x+1,y+1],fill=rgb('feu0'))
    return outline(im)
def canon():
    im=new(26,40); d=ImageDraw.Draw(im)
    for x in(1,20): rect(im,[x,15,x+4,29],'bois1','bois3','bois0')
    rect(im,[5,21,20,23],'fer1','fer2'); rect(im,[4,16,21,18],'bleu1','bleu2','bleu0'); rect(im,[11,2,14,25],'fer1','fer3','fer0'); d.line([11,24,7,38],fill=rgb('bleu0'),width=2); d.line([14,24,18,38],fill=rgb('bleu0'),width=2)
    return outline(im)
def charrette():
    im=new(42,28)
    for i in range(4): rect(im,[8,5+i*4,30,8+i*4],'bois2','bois3','bois1')
    for y in(1,22): rect(im,[11,y,25,y+3],'bois1','bois2','bois0')
    d=ImageDraw.Draw(im); d.line([31,8,40,9],fill=rgb('bois2')); d.line([31,18,40,16],fill=rgb('bois2')); d.rectangle([13,8,18,13],fill=rgb('noir'))
    return outline(im)
def puits():
    im=new(22); d=ImageDraw.Draw(im); d.ellipse([1,1,20,20],fill=rgb('fum2')); d.ellipse([2,2,17,17],fill=rgb('fum3')); d.ellipse([5,5,16,16],fill=rgb('noir')); d.ellipse([7,8,14,15],fill=rgb('eau1')); d.rectangle([0,10,21,11],fill=rgb('bois2'))
    for i in range(8): a=i*.785; d.point([10.5+math.cos(a)*8.5,10.5+math.sin(a)*8.5],fill=rgb('fum0'))
    return outline(im)
def poteau():
    im=new(40,24); d=ImageDraw.Draw(im); d.line([4,20,34,8],fill=rgb('bois0'),width=3); d.line([4,19,34,7],fill=rgb('bois2')); d.line([24,2,33,18],fill=rgb('bois1'),width=2)
    for x,y in((25,3),(28,8),(32,16)): d.rectangle([x,y,x+1,y+1],fill=rgb('eau3'))
    d.line([33,17,38,22],fill=rgb('fer1')); return outline(im)
def panneau():
    im=new(24,18); d=ImageDraw.Draw(im); d.rectangle([11,9,12,16],fill=rgb('bois1')); rect(im,[2,2,20,9],'bois2','bois3','bois1'); d.line([4,5,15,5],fill=rgb('noir')); d.line([4,7,11,7],fill=rgb('noir')); d.polygon([(20,2),(23,5),(20,9)],fill=rgb('bois2')); return outline(im)
def tonneau():
    im=new(14); d=ImageDraw.Draw(im); d.ellipse([1,1,12,12],fill=rgb('bois1')); d.ellipse([2,2,10,10],fill=rgb('bois3')); d.ellipse([3,3,10,10],fill=rgb('bois2')); d.line([3,6,10,6],fill=rgb('bois1')); return outline(im)
def meule(): return blob(30,[(15,15,12)],('toile0','toile1','toile2','toile3'),4)
def buisson(v): return blob(22,[(8,9,6),(14,12,6),(10,15,5)],('bois0','boue1','gris0','gris1'),v,.3)
def tombe():
    im=new(12,20); d=ImageDraw.Draw(im); d.rectangle([2,7,9,18],fill=rgb('boue3')); d.rectangle([3,8,9,18],fill=rgb('boue2')); rect(im,[2,1,9,6],'fum2','fum3','fum1'); return outline(im)
def obusvide(v):
    im=new(16,12); d=ImageDraw.Draw(im); r=random.Random(v)
    for i in range(5): x,y=r.randint(1,11),r.randint(1,8); d.rectangle([x,y,x+3,y+1],fill=rgb('feu2')); d.point([x,y],fill=rgb('feu3')); d.point([x+3,y+1],fill=rgb('feu0'))
    return outline(im)
def cloche():
    im=new(22); d=ImageDraw.Draw(im); d.ellipse([1,3,18,20],fill=rgb('feu0')); d.ellipse([2,3,16,17],fill=rgb('cuir2')); d.ellipse([4,5,13,14],fill=rgb('toile2')); d.ellipse([7,8,11,12],fill=rgb('cuir1')); d.line([14,14,18,19],fill=rgb('noir')); return outline(im)
G='Décors'
add(G,'cagna','Abri de rondins : intact, touché, effondré',[cagna(v) for v in range(3)])
for n,l,f in(('char','Char abandonné',[char()]),('canon','Canon de 75',[canon()]),('charrette','Charrette',[charrette()]),('puits','Puits',[puits()]),('cloche','Cloche tombée',[cloche()]),('poteau','Poteau télégraphique',[poteau()]),('panneau','Panneau',[panneau()]),
 ('tonneau','Tonneau',[tonneau()]),('meule','Meule de foin',[meule()]),('buisson','Ronces',[buisson(1),buisson(6)]),('tombe','Tombe',[tombe()]),('douilles','Douilles',[obusvide(1),obusvide(5)])): add(G,n,l,f)
def avion(a,fr=0):
    L=[('l',-22,0,14,0,2.6,'toile1'),('l',-21,-.6,12,-.6,.9,'toile2'),('l',-22,-8,-22,8,1.9,'toile1'),('l',-26,0,-21,0,1,'gris0')]
    L+=[('l',6,-25,6,25,4.2,'gris1'),('l',4.6,-25,4.6,25,1,'gris2'),('l',9,-25,9,25,.6,'gris0')]
    for y in(-18,18): L+=[('e',6,y,r,r,(c,c,c)) for r,c in((3.6,'#c22e20'),(2.5,'#fbf4e2'),(1.3,'#2f55a8'))] if fr else [('l',3,y,9,y,1.1,'blanc'),('l',6,y-3,6,y+3,1.1,'blanc')]
    L+=[('e',0,0,2.6,2.2,('cuir0','cuir1','cuir2')),('l',11,0,16,0,2.8,'fer1'),('l',17,-7,17,7,.6,'bois3')]
    return shapes(62,a,L)
add('Événements','avion','Biplan, 8 directions',[avion(a) for a in D])
add('Pouvoirs','avion_fr','Avion d’appui français',[avion(D[2],1)])
def gaz(k): return blob(36,[(18,18,[11,14,15,16][k])],('gaz0','gaz1','gaz2'),k+20,[.35,.55,.75,.95][k])
add('Événements','gaz','Nappe de gaz',[gaz(k) for k in range(4)],4)
def o_pans(d): d.rectangle([2,4,13,12],fill=rgb('blanc')); d.line([2,12,13,12],fill=rgb('toile2')); d.rectangle([7,5,8,11],fill=rgb('feu1')); d.rectangle([5,7,10,8],fill=rgb('feu1'))
def o_pin(d): d.rectangle([4,5,11,13],fill=rgb('bleu1')); d.rectangle([4,5,6,13],fill=rgb('bleu2')); d.rectangle([6,2,9,4],fill=rgb('bois2')); d.line([3,4,12,9],fill=rgb('cuir2'))
def o_cis(d): d.line([3,2,9,9],fill=rgb('fer3'),width=2); d.line([12,2,6,9],fill=rgb('fer2'),width=2); d.line([6,9,3,14],fill=rgb('bois3'),width=2); d.line([9,9,12,14],fill=rgb('bois3'),width=2)
def o_pla(d): d.polygon([(3,2),(12,2),(13,9),(8,14),(7,14),(2,9)],fill=rgb('fer2')); d.line([3,2,12,2],fill=rgb('fer3')); d.line([3,3,3,9],fill=rgb('fer3')); d.rectangle([6,5,9,6],fill=rgb('noir'))
def o_mas(d): d.ellipse([3,2,12,11],fill=rgb('toile1')); d.ellipse([4,4,7,7],fill=rgb('eau3')); d.ellipse([8,4,11,7],fill=rgb('eau3')); d.rectangle([6,9,9,14],fill=rgb('fer1')); d.line([6,11,9,11],fill=rgb('fer2'))
def o_fum(d): d.rectangle([5,6,10,14],fill=rgb('gris2')); d.line([5,6,5,14],fill=rgb('gris3')); d.rectangle([5,9,10,10],fill=rgb('blanc')); d.ellipse([4,1,8,5],fill=rgb('fum3')); d.ellipse([7,0,12,5],fill=rgb('fum2'))
def o_let(d): d.rectangle([1,4,14,12],fill=rgb('toile3')); d.line([1,4,7,9],fill=rgb('toile1')); d.line([14,4,8,9],fill=rgb('toile1')); d.rectangle([11,5,13,7],fill=rgb('feu1'))
def ob(fn): im=new(16); fn(ImageDraw.Draw(im)); return outline(im)
for n,l,f in(('o_pansement','Pansement : un cœur',o_pans),('o_pinard','Bidon de pinard : course rapide',o_pin),('o_cisailles','Cisailles : barbelés coupés net',o_cis),('o_plaque','Plaque de blindage : encaisse un coup',o_pla),('o_masque','Masque à gaz',o_mas),('o_fumigene','Fumigène : part seul quand on te repère',o_fum),('o_lettre','Lettre à rapporter',o_let)): add('Objets',n,l,[ob(f)])
# ---- fronts : végétation, béton, roche, ville
def feuillu(v):
    r=random.Random(40+v); im=new(58); d=ImageDraw.Draw(im); pts=[(27+math.cos(a)*r.uniform(8,13),27+math.sin(a)*r.uniform(8,13),r.uniform(7,11)) for a in [i*.9+r.random() for i in range(7)]]+[(27,27,12)]
    for x,y,q in pts: d.ellipse([x-q+5,y-q+6,x+q+5,y+q+6],fill=(8,10,6,120))
    for k,(x,y,q) in enumerate(pts): im.alpha_composite(blob(58,[(x,y,q)],('vert0','vert1','vert2','vert3'),v*9+k,.12))
    d=ImageDraw.Draw(im)
    for _ in range(46): a,l=r.uniform(0,6.283),r.uniform(0,17); x,y=27+math.cos(a)*l,27+math.sin(a)*l; d.point([x,y],fill=rgb(r.choice(['vert3','vert0','vert2'])))
    return im
def sapin(v,snow=False):
    r=random.Random(70+v); im=new(44); d=ImageDraw.Draw(im); R=[17,14,16][v]
    d.polygon([(21+5+math.cos(i*.3926)*(R if i%2 else R*.62),21+6+math.sin(i*.3926)*(R if i%2 else R*.62)) for i in range(16)],fill=(8,10,12,120))
    for q,(l,c,h) in enumerate([(1,'sap0','sap1'),(.76,'sap1','sap2'),(.5,'sap1','sap2'),(.26,'sap2','vert2')]):
        n=18-q*3; o=r.random()
        for i in range(n):
            a=o+i*6.283/n; e=R*l*r.uniform(.85,1.08); x,y=21+math.cos(a)*e,21+math.sin(a)*e
            lit=math.cos(a)+math.sin(a)<-.1; col=(('nei3' if lit else 'nei1') if snow and r.random()<.72 else (h if lit else c))
            d.line([21+math.cos(a)*e*.2,21+math.sin(a)*e*.2,x,y],fill=rgb(col),width=2 if q<3 else 1)
    d.ellipse([20,20,22,22],fill=rgb('nei3' if snow else 'vert3')); return im
def haie(v):
    r=random.Random(90+v); return blob(34,[(5+i*4,17+r.uniform(-2,2),r.uniform(4,6.5)) for i in range(7)],('vert0','vert1','vert2','vert3'),v+90,.15).crop((0,7,34,27))
def herbes(v,cols,n):
    r=random.Random(v+120); im=new(14); d=ImageDraw.Draw(im)
    for _ in range(9): x,y=r.randint(1,12),r.randint(4,12); d.line([x,y,x+r.randint(-1,1),y-r.randint(2,3)],fill=rgb(r.choice(['vert1','vert2','vert3'])))
    for _ in range(n): x,y=r.randint(1,11),r.randint(1,9); d.rectangle([x,y,x+1,y+1],fill=rgb(cols[1])); d.point([x,y],fill=rgb(cols[2])); d.point([x+1,y+1],fill=rgb(cols[0]))
    return im
def rocher(v):
    r=random.Random(v+7); pts=[(15,14,11),(9+v*3,17,8),(21-v*2,18,8)]; im=blob(32,pts,('bet0','bet1','bet2','bet3'),v+30); d=ImageDraw.Draw(im)
    for _ in range(5): x,y=r.randint(8,22),r.randint(8,22); d.line([x,y,x+r.randint(2,5),y+r.randint(-3,3)],fill=rgb('bet0'))
    return outline(im)
def blockhaus(v):
    im=new(50,38); r=random.Random(3+v); rect(im,[2,3,47,35],'bet1','bet3','bet0'); rect(im,[6,6,43,30],'bet2','bet3','bet1'); d=ImageDraw.Draw(im)
    for y in(12,18,24): d.line([7,y,42,y],fill=rgb('bet1'))
    d.rectangle([14,33,35,34],fill=rgb('noir'))
    for _ in range(26): x,y=r.randint(7,42),r.randint(7,29); d.point([x,y],fill=rgb(r.choice(['bet0','bet3','boue2'])))
    if v>=1:
        d.ellipse([28,8,38,16],fill=rgb('bet0')); d.ellipse([30,9,36,14],fill=rgb('noir')); d.line([20,6,26,18],fill=rgb('noir')); d.line([26,18,22,30],fill=rgb('noir'))
    if v==2:
        for _ in range(9): x,y=r.randint(3,38),r.randint(4,28); d.polygon([(x,y),(x+r.randint(5,9),y+r.randint(-2,2)),(x+r.randint(3,8),y+r.randint(4,7))],fill=rgb(r.choice(['bet0','noir','bet3'])))
        for x in(10,19,31,40): d.line([x,8,x+3,1],fill=rgb('fer1'))
    return outline(im)
def tourelle(v):
    im=new(42); d=ImageDraw.Draw(im); d.ellipse([1,1,40,40],fill=rgb('bet0')); d.ellipse([2,2,38,38],fill=rgb('bet2')); d.ellipse([7,7,34,34],fill=rgb('fer0')); d.ellipse([7,7,33,33],fill=rgb('fer1')); d.ellipse([9,9,29,29],fill=rgb('fer2')); d.ellipse([12,12,22,21],fill=rgb('fer3'))
    for i in range(12): a=i*.5236; d.point([20.5+math.cos(a)*16,20.5+math.sin(a)*16],fill=rgb('noir'))
    for x in(16,23): d.rectangle([1,x,14,x+2],fill=rgb('fer0')); d.line([1,x,14,x],fill=rgb('fer2'))
    if v: d.polygon([(8,12),(22,18),(33,10),(25,24),(32,33),(18,26),(9,31),(15,21)],fill=rgb('noir')); d.line([10,14,20,20],fill=rgb('feu0'))
    return outline(im)
def mortier(v):
    im=new(32,34); d=ImageDraw.Draw(im); r=random.Random(v)
    for i in range(8): a=i*.785; x,y=15+math.cos(a)*11,17+math.sin(a)*12; rect(im,[int(x)-3,int(y)-2,int(x)+3,int(y)+2],'toile1','toile2','toile0')
    d.ellipse([7,9,23,26],fill=rgb('boue1'))
    if not v: rect(im,[9,14,21,24],'gris0','gris1'); d.rectangle([12,6,17,20],fill=rgb('fer1')); d.line([12,6,12,20],fill=rgb('fer3')); d.ellipse([12,4,17,9],fill=rgb('noir'))
    else:
        for _ in range(26): x,y=r.randint(6,23),r.randint(8,25); d.rectangle([x,y,x+r.randint(1,3),y+1],fill=rgb(r.choice(['noir','fum0','fer1','feu0'])))
    return outline(im)
def tente():
    im=new(48,36); d=ImageDraw.Draw(im); d.polygon([(3,4),(44,4),(44,17),(3,17)],fill=rgb('toile3')); d.polygon([(3,18),(44,18),(44,32),(3,32)],fill=rgb('toile1')); d.line([3,17,44,17],fill=rgb('blanc'))
    for x in(13,34): d.line([x,4,x,32],fill=rgb('toile2'))
    d.rectangle([18,6,29,15],fill=rgb('blanc')); d.rectangle([22,7,25,14],fill=rgb('rouge1')); d.rectangle([19,9,28,12],fill=rgb('rouge1')); return outline(im)
def drapeau(f):
    im=new(20,24); d=ImageDraw.Draw(im); d.line([4,2,4,22],fill=rgb('bois3'),width=2); w=[0,1,0,-1][f]
    for i,c in enumerate(('bleu1','blanc','rouge1')): d.rectangle([6+i*4,3+(w if i else 0),9+i*4,11+(w if i else 0)],fill=rgb(c))
    return outline(im)
def peniche():
    im=new(74,24); d=ImageDraw.Draw(im); d.polygon([(2,12),(10,3),(66,3),(72,8),(72,16),(66,21),(10,21)],fill=rgb('bois1')); d.polygon([(8,12),(13,6),(63,6),(68,9),(68,15),(63,18),(13,18)],fill=rgb('bois0')); d.line([10,3,66,3],fill=rgb('bois3')); rect(im,[48,7,60,17],'toile1','toile2','toile0')
    for x in(20,29,38): d.line([x,6,x,18],fill=rgb('bois2'))
    return outline(im)
def debris(v):
    im=new(18,14); d=ImageDraw.Draw(im); r=random.Random(v)
    if v==0: d.line([2,10,15,4],fill=rgb('bois2'),width=2); d.line([3,4,12,11],fill=rgb('bois1'),width=2)
    if v==1: rect(im,[2,3,14,10],'fer1','fer2','fer0'); [d.line([x,3,x,10],fill=rgb('fer2')) for x in(4,7,10,13)]
    if v==2: d.ellipse([5,4,12,10],fill=rgb('fer2')); d.ellipse([6,5,11,9],fill=rgb('fer0'))
    if v==3: d.rectangle([5,3,8,9],fill=rgb('cuir1')); d.rectangle([5,8,12,10],fill=rgb('cuir0')); d.line([5,3,5,8],fill=rgb('cuir2'))
    if v==4: d.polygon([(3,4),(12,2),(14,9),(5,11)],fill=rgb('toile3')); [d.line([5,y,11,y-1],fill=rgb('toile1')) for y in(5,7,9)]
    if v==5: d.line([2,11,11,4],fill=rgb('bois2')); d.ellipse([10,1,15,6],fill=rgb('fer1'))
    if v==6: d.rounded_rectangle([3,3,13,10],2,fill=rgb('cuir1')); d.line([3,6,13,6],fill=rgb('cuir0')); d.rectangle([7,6,8,8],fill=rgb('fer3'))
    if v==7:
        for _ in range(7): x,y=r.randint(2,13),r.randint(2,10); d.rectangle([x,y,x+2,y+1],fill=rgb('rouge1')); d.point([x,y],fill=rgb('rouge2'))
    return outline(im)
def corbeau(f):
    im=new(14); d=ImageDraw.Draw(im)
    if f==0: d.ellipse([4,5,10,9],fill=rgb('noir')); d.ellipse([8,4,11,7],fill=rgb('ink')); d.point([12,6],fill=rgb('feu2')); d.point([6,6],fill=rgb('nuit1'))
    if f==1: d.ellipse([4,5,10,9],fill=rgb('noir')); d.ellipse([9,7,12,10],fill=rgb('ink')); d.point([12,10],fill=rgb('feu2'))
    if f==2: d.polygon([(0,4),(6,6),(13,3),(8,9),(6,9)],fill=rgb('noir')); d.point([7,10],fill=rgb('ink'))
    if f==3: d.polygon([(2,10),(6,5),(12,10),(7,8)],fill=rgb('noir'))
    return im
def rat(f):
    im=new(12,8); d=ImageDraw.Draw(im); d.ellipse([3,2,8,5],fill=rgb('cuir1')); d.ellipse([7,2,10,5],fill=rgb('cuir2')); d.line([0,3+f,3,4],fill=rgb('peau')); return outline(im)
def ombre():
    im=new(18,12); ImageDraw.Draw(im).ellipse([1,1,16,10],fill=(8,6,5,95)); return im
def reverbere():
    im=new(16,30); d=ImageDraw.Draw(im); d.line([7,8,9,28],fill=rgb('fer0'),width=2); d.ellipse([3,2,11,9],fill=rgb('fer1')); d.ellipse([5,3,9,7],fill=rgb('eau2')); return outline(im)
G='Fronts'
for n,l,f in(('feuillu','Arbres en feuilles, Ardennes',[feuillu(v) for v in range(3)]),('sapin','Sapins',[sapin(v) for v in range(3)]),('sapin_neige','Sapins sous la neige, Vosges',[sapin(v,True) for v in range(3)]),('haie','Haies',[haie(v) for v in range(3)]),
 ('coquelicot','Coquelicots, Somme',[herbes(v,('rouge0','rouge1','rouge2'),5) for v in range(3)]),('touffe','Touffes d’herbe',[herbes(v+5,('vert1','vert2','vert3'),0) for v in range(3)]),('rocher','Rochers',[rocher(v) for v in range(3)]),
 ('blockhaus','Blockhaus, Passchendaele : intact, touché, détruit',[blockhaus(v) for v in range(3)]),('tourelle','Tourelle de Douaumont : intacte, détruite',[tourelle(0),tourelle(1)]),('peniche','Péniche, canal d’Ypres',[peniche()]),('reverbere','Réverbère, Ypres',[reverbere()]),
 ('debris','Débris du quotidien',[debris(v) for v in range(8)])): add(G,n,l,f)
# ---- ambiances
def sapin_nuit(v):
    r=random.Random(170+v); im=new(48); d=ImageDraw.Draw(im); R=[20,16,18][v]
    d.polygon([(24+7+math.cos(i*.3926)*(R if i%2 else R*.62),24+8+math.sin(i*.3926)*(R if i%2 else R*.62)) for i in range(16)],fill=(4,8,24,150))
    for q,(l,c,h) in enumerate([(1,'#0b1a33','#1d3a5c'),(.76,'#122745','#2d5478'),(.5,'#1a3658','#4a7ba0'),(.26,'#2d5478','#a9cde6')]):
        n=18-q*3; o=r.random()
        for i in range(n):
            a=o+i*6.283/n; e=R*l*r.uniform(.85,1.08); x,y=24+math.cos(a)*e,24+math.sin(a)*e
            d.line([24+math.cos(a)*e*.2,24+math.sin(a)*e*.2,x,y],fill=h if math.cos(a)+math.sin(a)<-.1 else c,width=2 if q<3 else 1)
    d.ellipse([22,22,25,25],fill='#dcecff'); return im
def feuillage_(v,cols,graine,braise=0):
    r=random.Random(graine+v); im=new(54); d=ImageDraw.Draw(im); pts=[(25+math.cos(a)*r.uniform(7,12),25+math.sin(a)*r.uniform(7,12),r.uniform(5,9)) for a in [i*.9+r.random() for i in range(7)]]+[(25,25,10)]
    for x,y,q in pts: d.ellipse([x-q+5,y-q+6,x+q+5,y+q+6],fill=(10,5,2,120))
    for x,y,q in pts:
        for dx,dy,f,c in((0,0,1,cols[0]),(-.12,-.12,.84,cols[1]),(-.26,-.26,.56,cols[2])): d.ellipse([x+q*dx-q*f,y+q*dy-q*f,x+q*dx+q*f,y+q*dy+q*f],fill=c)
    for _ in range(60): a,l=r.uniform(0,6.283),r.uniform(0,18); d.point([25+math.cos(a)*l,25+math.sin(a)*l],fill=r.choice(cols))
    if braise:                                   # un houppier déjà charbonné, le bord encore rouge
        q=im.load()
        for y in range(1,53):
            for x in range(1,53):
                if q[x,y][3]==255 and (q[x+1,y][3]<255 or q[x,y+1][3]<255) and r.random()<.62: q[x,y]=r.choice([(196,62,16,255),(255,122,34,255),(120,34,12,255)])
    return im
def barque(v):
    im=new(52,26); d=ImageDraw.Draw(im); d.ellipse([5,7,50,25],fill=(30,20,10,90)); d.polygon([(2,12),(10,3),(38,3),(49,12),(38,21),(10,21)],fill='#23465a' if v else '#7c2f22'); d.polygon([(6,12),(12,6),(37,6),(44,12),(37,18),(12,18)],fill='#4a3522'); d.polygon([(10,12),(14,8),(35,8),(39,12),(35,16),(14,16)],fill='#6f5234')
    for x in(16,25,34): d.rectangle([x,7,x+2,17],fill='#a5824f')
    d.line([2,12,10,3],fill='#f0e4c4'); d.line([10,3,38,3],fill='#f0e4c4'); return outline(im)
def oyat(v):
    r=random.Random(210+v); im=new(18); d=ImageDraw.Draw(im)
    for _ in range(14): a=r.uniform(-2.7,-.2); l=r.uniform(4,8); d.line([9,11,9+math.cos(a)*l,11+math.sin(a)*l],fill=r.choice(['#5d6b35','#7f8d47','#a3ad63','#cbc98a']))
    return im
def pin(v):
    r=random.Random(230+v); im=new(40); d=ImageDraw.Draw(im); d.ellipse([12,16,38,34],fill=(50,35,15,110)); d.line([8,26,24,17],fill='#4d3521',width=3)
    for i in range(9): x,y,q=19+r.uniform(-3,12),14+r.uniform(-6,8),r.uniform(4,6); d.ellipse([x-q,y-q,x+q,y+q],fill='#2e4a2c')
    for i in range(9): x,y,q=17+r.uniform(-3,11),12+r.uniform(-6,7),r.uniform(2,4); d.ellipse([x-q,y-q,x+q,y+q],fill=r.choice(['#47683a','#5f8246']))
    return im
def petit_(v,g):
    r=random.Random(250+v+len(g)*9); im=new(16); d=ImageDraw.Draw(im)
    if g=='fougere':
        for i in range(8): a=i*.785+r.random()*.4; d.line([8,8,8+math.cos(a)*6,8+math.sin(a)*6],fill=r.choice(['#1c4456','#2f6474','#5b96a0']))
    if g=='coquillage':
        for _ in range(2+v): x,y=r.randint(2,12),r.randint(2,12); d.ellipse([x,y,x+2,y+2],fill=r.choice(['#fff6e2','#e9b9a0','#d8cfc0'])); d.point([x+2,y+2],fill='#8d7043')
    if g=='bois_flotte': d.line([1,10,13,4+v*2],fill='#5e4a33',width=3); d.line([1,9,13,3+v*2],fill='#b7a487'); d.line([8,7,10,1],fill='#8f7a5c')
    if g=='cendre':
        for _ in range(9): d.point([r.randint(1,14),r.randint(1,14)],fill=r.choice(['#0a0605','#8d8076','#c8bdb0','#ff8a2e']))
        for _ in range(3): x,y=r.randint(2,11),r.randint(2,11); d.rectangle([x,y,x+2,y+1],fill='#ff6a1e'); d.point([x+1,y],fill='#ffd36a')
    return im
def boule(v,cols,R,graine,ombre=(20,14,6,120)):         # un houppier rond et serré : peuplier, saule, platane de nuit
    r=random.Random(graine+v); n=R*2+14; im=new(n); d=ImageDraw.Draw(im); c=R+3
    d.ellipse([c-R+7,c-R+8,c+R+7,c+R+8],fill=ombre); d.ellipse([c-R,c-R,c+R,c+R],fill=cols[0])
    for i in range(R*9):
        a,l=r.uniform(0,6.283),R*math.sqrt(r.random())*.95; x,y=c+math.cos(a)*l,c+math.sin(a)*l; t=(c-x+c-y)/R*.5+r.uniform(-.3,.3)
        q=r.choice([1,1.6]); d.ellipse([x-q,y-q,x+q,y+q],fill=cols[2] if t>.42 else cols[1] if t>-.15 else cols[0])
    return im
def saule(v):                                             # un têtard : une tête d'où partent les rejets
    r=random.Random(300+v); im=new(44); d=ImageDraw.Draw(im); d.ellipse([12,13,42,42],fill=(20,24,20,90))
    for i in range(22): a=i*.2856+r.uniform(-.1,.1); l=r.uniform(11,17); d.line([20,20,20+math.cos(a)*l,20+math.sin(a)*l],fill=r.choice(['#4f5b3c','#6e7a4e','#8f9a66']),width=r.choice([1,2]))
    d.ellipse([15,15,25,25],fill='#3d3022'); d.ellipse([16,16,22,22],fill='#7a6247'); return im
def moyette(v):                                           # des gerbes dressées en faisceau
    r=random.Random(320+v); im=new(30); d=ImageDraw.Draw(im); d.ellipse([6,8,29,29],fill=(50,30,8,110))
    for i in range(34): a=r.uniform(0,6.283); l=r.uniform(7,11.5); d.line([14,14,14+math.cos(a)*l,14+math.sin(a)*l],fill=r.choice(['#8a5a1c','#c08a2e','#e6b950','#f7dc86']),width=1)
    d.ellipse([10,10,18,18],fill='#f2cf6e'); d.ellipse([12,12,16,16],fill='#a8742a'); return outline(im)
def beton_(v):
    im=new(34,30); d=ImageDraw.Draw(im); d.rectangle([5,7,33,29],fill=(10,12,16,110)); d.polygon([(2,4),(26,2),(29,22),(6,25)],fill='#5d6470'); d.polygon([(3,4),(25,3),(27,17),(6,20)],fill='#9aa3b0'); d.line([3,4,25,3],fill='#dfe7f0')
    d.line([10,4,14,12,11,19],fill='#4a505c'); 
    for i in range(3): d.line([27,8+i*5,32,6+i*6],fill='#7a3d24')
    return outline(im)
def petit2(v,g):
    r=random.Random(400+v+len(g)*13); im=new(18); d=ImageDraw.Draw(im); R=r.randint
    if g=='epi':
        for i in range(11): x=R(2,15); y=R(8,16); h=R(5,8); d.line([x,y,x+R(-1,1),y-h],fill=r.choice(['#a8742a','#d6a53e','#f0cd6c'])); d.point([x,y-h],fill='#fff0b0')
    if g=='bleuet':
        for i in range(4+v): x,y=R(2,14),R(2,14); d.line([x,y+1,x,y+3],fill='#3f5a2a'); d.rectangle([x-1,y-1,x+1,y+1],fill=r.choice(['#4a6fd8','#f4f0e0','#e8c83a'])); d.point([x,y],fill='#22306a')
    if g=='pavot':
        for i in range(7+v%3): x,y=R(2,15),R(2,15); d.point([x+1,y+2],fill='#2f4a1e'); d.rectangle([x-1,y-1,x+1,y+1],fill=r.choice(['#e0261a','#f4452c','#b81612'])); d.point([x-1,y-1],fill='#ff8a66'); d.point([x,y],fill='#2a0a08')
    if g=='feuille':
        for i in range(12): x,y=R(1,15),R(1,15); d.rectangle([x,y,x+R(0,1),y+1],fill=r.choice(['#c8541c','#e88a2a','#f2b843','#8f3214']))
    if g=='roseau':
        for i in range(11): x=R(2,15); h=R(7,13); d.line([x,16,x+R(-2,2),16-h],fill=r.choice(['#54623a','#7d8a50','#a9ad6e'])); 
        for i in range(4): x=R(3,14); y=R(2,7); d.rectangle([x,y,x+1,y+3],fill='#6b3d22')
    if g=='nenuphar':
        for i in range(3): x,y=R(1,11),R(1,11); d.pieslice([x,y,x+6,y+5],30,330,fill=r.choice(['#3f6a4a','#5a8a5e'])); 
        x,y=R(4,12),R(4,12); d.rectangle([x,y,x+2,y+2],fill='#ffd0dc'); d.point([x+1,y+1],fill='#fff6c0')
    if g=='brique':
        for i in range(6): x,y=R(1,13),R(1,14); d.rectangle([x,y,x+3,y+1],fill=r.choice(['#a4482c','#7c3322','#c9704a','#b9a98c'])); d.point([x+3,y+2],fill='#3a2018')
    if g=='givre':
        for i in range(9): x,y=R(1,15),R(1,15); d.point([x,y],fill='#ffffff'); d.point([x+1,y],fill='#cfe0ee')
        for i in range(3): x,y=R(3,13),R(3,13); d.line([x-2,y,x+2,y],fill='#e8f2fa'); d.line([x,y-2,x,y+2],fill='#e8f2fa')
    if g=='piquet': d.line([1,9,16,8+v%2],fill='#8a8478'); [d.rectangle([x,6,x+1,12],fill='#5a4630') for x in(2,8,14)]; [d.point([x,6],fill='#c0a988') for x in(2,8,14)]
    if g=='craie':
        for i in range(5): x,y=R(1,12),R(1,13); d.rectangle([x,y,x+3,y+2],fill='#fffaf0'); d.line([x,y+3,x+3,y+3],fill='#a89aa8')
    if g=='flaque': d.ellipse([1,4,16,13],fill='#241a14'); d.ellipse([2,5,14,11],fill='#4a4038'); d.line([5,7,10,6],fill='#a09a94')
    if g=='fanion': d.line([8,3,8,15],fill='#3a2d20'); d.polygon([(9,3),(15,5),(9,8)],fill='#f0e8d0' if v%2 else '#c8302a')
    return im
# ---- héros : plus grands que les hommes, une couleur à eux seuls, un objet qu'on reconnaît de loin
def capitaine(a,ph,tir=0):
    s=math.sin(ph*math.pi/2)*2.6 if ph is not None else 0; r=[0,-1.2,0][tir] if tir else 0
    L=[('e',s,-2.1,2.6,1.7,('#5a1712','#8e2a1e','#b8402c')),('e',-s,2.1,2.6,1.7,('#5a1712','#8e2a1e','#b8402c')),('e',-1.6,0,3.6,6.2,('#0d1530','#1b2850','#2f437a')),('e',.4+r,0,3,5.4,('#16224a','#2a3d74','#4a63a8')),
       ('l',-3.4,-4.4,2.2,4.6,.7,'#d9a93a')]
    L+=[('l',1,4.4,6.4+r,3.2,1.1,'#2a3d74'),('l',6+r,3.2,10.4+r,2.8,.7,'#15151a'),('e',6.2+r,3.2,1.2,1.2,('#c98f68',)*3)]
    L+=[('l',1,-4.8,5.4,-6.4,1,'#2a3d74'),('l',5.4,-6.4,13,-9.4,.55,'#e6ecf2'),('e',5.4,-6.4,1.1,1.1,('#d9a93a',)*3)]
    L+=[('e',.9+r,0,3.3,3.1,('#7d1a14','#c22e20','#ea5a3c')),('e',3.3+r,0,1.5,2.5,('#0b0b10','#15151a','#2a2a33')),('l',-.4+r,-2.4,-.4+r,2.4,.5,'#f0c955')]
    return shapes(32,a,L)
def tireuse(a,ph,tir=0):
    s=math.sin(ph*math.pi/2)*2.4 if ph is not None else 0; r=[0,-1.8,0][tir] if tir else 0
    L=[('e',s,-1.9,2.4,1.5,('#1d1a14','#3a3324','#554b34')),('e',-s,1.9,2.4,1.5,('#1d1a14','#3a3324','#554b34')),('e',-2.4,0,4,5.6,('#1f3a22','#33592f','#568a45')),('e',r,0,2.8,4.8,('#294a2a','#417038','#6da554')),('l',-6,1.6,-9.4,3.4+s*.5,.9,'#c22e20')]
    L+=[('l',1+r,3.6,6+r,1.4,1,'#417038'),('l',.6+r,-3.4,4+r,.4,1,'#417038'),('l',.6+r,.9,9+r,.9,.8,'#6b4526'),('l',8+r,.9,15.4+r,.9,.55,'#c9d2da'),('l',4.6+r,.2,8+r,.2,.6,'#15151a'),('e',6+r,1.3,1.1,1.1,('#d8a07a',)*3)]
    L+=[('e',.6+r,0,3.2,3,('#1f3a22','#417038','#7cb860')),('e',2.2+r,0,1.5,1.7,('#8a4a24','#d8a07a','#f0c09a')),('l',-3.4+r,-1.2,-3.4+r,1.2,.7,'#c22e20')]
    return shapes(36,a,L)
def dynamiteur(a,ph,tir=0):
    s=math.sin(ph*math.pi/2)*2.6 if ph is not None else 0; b=[0,3.5][tir] if ph is None else 0
    L=[('e',s,-2,2.5,1.6,('#3a2414','#5a3a1e','#7a5230')),('e',-s,2,2.5,1.6,('#3a2414','#5a3a1e','#7a5230')),('e',-2.8,0,3,4.6,('#5a1410','#9a2418','#d8301e')),('e',0,0,3.2,5.6,('#7a3e14','#c8762a','#f0a850'))]
    L+=[('l',-2.6,-4,2.6,3.6,1,'#5a3a1e'),('l',.8,-4.6,5,-5,1,'#c8762a'),('e',5.4,-5,1.2,1.2,('#6b4526',)*3)]
    L+=[('l',.8,4.4,4+b,5.8,1.1,'#c8762a'),('e',4.6+b,5.8,1.3,1.3,('#6b4526',)*3)]
    if ph is not None or not tir: L+=[('l',5,5.8,9.6,5.8,1.2,'#d8301e'),('l',9.8,5.8,11.6,5,.4,'#e8d8b0'),('e',12,4.8,1.2,1.2,('#ffb52e','#ffd860','#fffbe0'))]
    L+=[('l',-3.6,-2.6,-1,-1.6,.9,'#3a2a5a'),('l',-4,0,-1,0,.9,'#3a2a5a'),('l',-3.6,2.6,-1,1.6,.9,'#3a2a5a'),('e',.5,0,3.2,3.1,('#2a1c46','#4a3678','#7a62b8')),('l',1.9,-3,1.9,3,.9,'#5a3a1e'),('e',2.5,-1.4,1.2,1.2,('#2f9ab8','#7ad8e8','#d8faff')),('e',2.5,1.4,1.2,1.2,('#2f9ab8','#7ad8e8','#d8faff'))]
    return shapes(36,a,L)
def infirmiere(a,ph,tir=0):
    s=math.sin(ph*math.pi/2)*2.4 if ph is not None else 0; r=[0,-1,0][tir] if tir else 0
    L=[('e',s,-1.9,2.4,1.5,('#1a1a22','#33333f','#4a4a58')),('e',-s,1.9,2.4,1.5,('#1a1a22','#33333f','#4a4a58')),('e',-2,0,4.4,6,('#163a6e','#2a62b0','#62a0e8')),('e',.8,0,2.6,4,('#b8c4d8','#eef2fa','#ffffff'))]
    L+=[('e',-2.6,5.4,2.8,2.2,('#b8c4d8','#fffaf0','#ffffff')),('e',-2.6,5.4,1.3,1.1,('#e0342a',)*3)]
    L+=[('l',1,-4.2,6+r,-2,1,'#2a62b0'),('e',6.4+r,-1.8,1.2,1.2,('#a8683c',)*3),('e',8.2+r,-1.6,1.7,1.9,('#b8c4d8','#eef2fa','#ffffff'))]
    L+=[('e',-.4+r,0,3.7,3.5,('#a8b8d4','#e8eef8','#ffffff')),('e',2.2+r,0,1.7,2.1,('#4a2a1a','#8a5230','#a8683c')),('l',1.2+r,-2,1.2+r,2,.6,'#2a1a2e'),('l',-1.3+r,-1.1,.2+r,0,.6,'#e0342a'),('l',-1.3+r,1.1,.2+r,0,.6,'#e0342a'),('l',-1.2+r,0,0+r,0,.6,'#e0342a')]
    return shapes(32,a,L)
def costaud(a,ph,tir=0):
    s=math.sin(ph*math.pi/2)*3 if ph is not None else 0; r=0 if ph is not None else (6 if tir else 1.5); q=-s*.5
    L=[('e',s,-2.8,3.2,2,('#2a1a12','#4a3020','#6b4526')),('e',-s,2.8,3.2,2,('#2a1a12','#4a3020','#6b4526')),('e',-1,0,4.6,8.2,('#3a6a94','#6aa4c8','#a8d8ec')),('l',-3.6,-5,2.4,6,1,'#6b4526')]
    L+=[('l',1,7,5+r,6.4,2,'#6aa4c8'),('e',7+r,6,2.7,2.7,('#a05430','#e09a6c','#ffcf9c')),('l',1,-7,5+q,-6.6,2,'#6aa4c8'),('e',7+q,-6.4,2.7,2.7,('#a05430','#e09a6c','#ffcf9c'))]
    L+=[('e',3.6,0,2.6,3.2,('#8a3410','#d8641e','#ff9a44')),('e',.6,0,3.9,3.8,('#2a4a6e','#4a7aa0','#a8d8ec')),('l',-2.4,0,3.2,0,.6,'#a8d8ec'),('e',2.6,0,.9,.9,('#ffd860',)*3)]
    return shapes(40,a,L)
def buste(q):                                            # portraits de face, 44 x 48, lumière en haut à gauche
    im=new(44,48); d=ImageDraw.Draw(im); R=d.rectangle; E=d.ellipse; P=d.polygon; L=d.line
    peau,peau2,peau3=('#e2a77c','#c4835a','#f4c79c')
    if q=='capitaine':
        P([(3,47),(5,37),(14,32),(30,32),(39,37),(41,47)],fill='#1b2850'); P([(5,47),(7,38),(15,33),(21,33),(17,47)],fill='#2f437a')
        P([(17,32),(27,32),(25,40),(19,40)],fill='#8e2a1e'); R([20,33,23,46],fill='#16224a')
        for y in(38,42,46): R([18,y,19,y+1],fill='#f0c955'); R([25,y,26,y+1],fill='#f0c955')
        for x in(6,33): R([x,36,x+5,38],fill='#d9a93a'); L([x,39,x+5,39],fill='#8a6420')
        L([9,34,30,47],fill='#6b4526',width=3); L([9,33,30,46],fill='#9a6a3c')
        R([13,15,31,31],fill=peau); R([15,30,29,34],fill=peau2); R([28,16,31,31],fill=peau2); R([14,16,18,24],fill=peau3); R([11,20,13,25],fill=peau2); R([31,20,33,25],fill=peau2)
        for x in(17,25): R([x,20,x+3,22],fill='#fbf4e2'); R([x+1,20,x+2,22],fill='#2a3d74')
        L([16,18,20,18],fill='#3a2415',width=2); L([24,18,28,18],fill='#3a2415',width=2); R([21,21,23,26],fill=peau3); R([22,26,24,26],fill=peau2)
        P([(14,29),(18,26),(22,27),(26,26),(30,29),(27,30),(22,28),(17,30)],fill='#4a2e1a'); L([16,28,21,27],fill='#7a5030'); L([20,31,24,31],fill='#8a4a34')
        P([(12,14),(13,4),(31,4),(33,14)],fill='#b8281c'); P([(13,13),(14,4),(20,4),(19,13)],fill='#e04a34'); R([12,3,32,5],fill='#7d1a14'); R([12,11,33,13],fill='#d9a93a'); R([12,13,33,14],fill='#8a6420'); P([(10,15),(34,15),(31,18),(14,18)],fill='#15151a'); L([14,15,26,15],fill='#4a4a58')
    else:
        P([(2,47),(5,37),(14,32),(30,32),(39,37),(42,47)],fill='#294a2a'); P([(4,47),(7,38),(15,33),(20,34),(16,47)],fill='#417038')
        E([7,4,37,38],fill='#294a2a'); E([7,4,31,34],fill='#417038'); E([9,5,24,24],fill='#5c9448')
        E([12,11,33,33],fill='#16280f'); R([14,15,31,29],fill=peau); R([16,29,29,32],fill=peau2); R([28,16,31,29],fill=peau2); R([15,17,18,25],fill=peau3)
        P([(13,17),(15,11),(24,10),(32,14),(32,20),(28,15),(20,15),(15,21)],fill='#8a3a1a'); P([(14,17),(17,12),(23,11),(18,16)],fill='#c2602c'); L([13,20,12,30],fill='#8a3a1a',width=3); L([12,21,11,29],fill='#c2602c')
        for x in(17,25): R([x,20,x+3,22],fill='#fbf4e2'); R([x+1,20,x+2,22],fill='#3a7a48'); L([x,19,x+3,19],fill='#3a2415')
        R([21,22,23,25],fill=peau3); R([22,25,24,25],fill=peau2); L([19,28,25,28],fill='#a8483a'); L([20,29,24,29],fill='#d07a62'); R([27,24,29,24],fill='#d07a62')
        P([(8,36),(14,31),(30,31),(36,36),(30,40),(14,40)],fill='#c22e20'); P([(9,36),(14,32),(24,32),(16,38)],fill='#ea5a3c'); P([(27,39),(33,37),(36,47),(30,47)],fill='#9c2016')
        L([38,47,33,20],fill='#4a2e1a',width=4); L([37,47,32,20],fill='#8a5a32'); L([33,24,30,6],fill='#c9d2da',width=2); R([31,17,35,26],fill='#15151a'); L([32,18,32,24],fill='#6a7480')
    return outline(im)
for q,l in(('capitaine','Portrait du capitaine'),('tireuse','Portrait de la tireuse')): add('Héros','p_'+q,l,[buste(q)])
def objet(q):
    im=new(26); d=ImageDraw.Draw(im)
    if q=='fumigene': d.rectangle([9,12,15,24],fill='#4f5b3c'); d.rectangle([9,12,11,24],fill='#7d8a50'); d.rectangle([9,15,15,16],fill='#f0e8d0'); d.rectangle([10,9,14,11],fill='#8d939d'); [d.ellipse(b,fill=c) for b,c in(((9,3,19,12),'#8d939d'),((14,0,25,10),'#aab0b9'),((5,1,14,9),'#c7ccd4'),((12,1,20,7),'#eef1f4'))]
    if q=='parachute': d.pieslice([2,0,23,21],180,360,fill='#f0e8d0'); d.pieslice([9,0,16,21],180,360,fill='#c22e20'); d.line([2,10,10,17],fill='#8a8478'); d.line([23,10,15,17],fill='#8a8478'); d.rectangle([8,16,17,24],fill='#8a5a32'); d.rectangle([8,16,17,17],fill='#c08a52'); d.line([12,16,12,24],fill='#5a3a1e')
    if q=='cle': d.line([6,20,17,9],fill='#8d939d',width=4); d.line([5,19,16,8],fill='#d6dde4'); d.ellipse([13,2,23,12],fill='#8d939d'); d.ellipse([14,3,20,9],fill='#d6dde4'); d.polygon([(18,7),(20,0),(25,6)],fill=(0,0,0,0)); d.ellipse([3,18,9,24],fill='#6b4526')
    return outline(im)
for q,l in(('fumigene','Pot fumigène'),('parachute','Colis parachuté'),('cle','Clé du génie')): add('Pouvoirs',q,l,[objet(q)])
G='Héros'
for n,l,f in(('capitaine','Le capitaine',capitaine),('tireuse','La tireuse d’élite',tireuse),('dynamiteur','Le dynamiteur',dynamiteur),('infirmiere','L’infirmière',infirmiere),('costaud','Le costaud',costaud)):
    add(G,'h_'+n+'_marche',l+' : marche, 8 directions',[f(a,p) for a in D for p in range(4)],8)
    add(G,'h_'+n+'_tir',l+' : visée, tir, 8 directions',[f(a,None,t) for a in D for t in range(2)],3)
G='Ambiances'
for n,l,f in(('peuplier','Peupliers du soir',[boule(v,('#5a5220','#8f8330','#e0bd58'),[10,11,9][v],500) for v in range(3)]),('saule','Saules têtards',[saule(v) for v in range(3)]),('roux','Hêtres d’automne',[feuillage_(v,[('#7a2c10','#b84a18','#ee8a34'),('#8a3a10','#cf6a1c','#f6b04a'),('#6a1f12','#a03218','#dc6232')][v],520) for v in range(3)]),
 ('platane','Platanes de nuit',[boule(v,('#06090f','#0f1722','#223244'),[13,14,12][v],540,(0,0,4,150)) for v in range(3)]),('ete','Chênes d’été',[feuillage_(v,[('#1f4a1c','#3f7f2c','#8cc652'),('#24521f','#4c8c30','#a6d45e'),('#1c4424','#347436','#74b45a')][v],560) for v in range(3)]),
 ('moyette','Moyettes de blé',[moyette(v) for v in range(3)]),('bloc_beton','Blocs de béton',[beton_(0),beton_(1)])): add(G,n,l,f)
for n in('epi','bleuet','pavot','feuille','roseau','nenuphar','brique','givre','piquet','craie','flaque','fanion'): add(G,n,'Sol : '+n,[petit2(v,n) for v in range(4)])
for n,l,f in(('sapin_nuit','Sapins au clair de lune',[sapin_nuit(v) for v in range(3)]),('roussi','Arbres roussis',[feuillage_(v,('#0d0908','#1f1511','#33221a'),60,1) for v in range(3)]),('pin','Pins couchés par le vent',[pin(v) for v in range(3)]),('barque','Barques',[barque(0),barque(1)]),('oyat','Oyats',[oyat(v) for v in range(4)]),
 ('fougere','Fougères de nuit',[petit_(v,'fougere') for v in range(3)]),('coquillage','Coquillages',[petit_(v,'coquillage') for v in range(3)]),('bois_flotte','Bois flotté',[petit_(v,'bois_flotte') for v in range(3)]),('cendre','Cendres et braises',[petit_(v,'cendre') for v in range(4)])): add(G,n,l,f)
G='Missions'
add(G,'mortier','Mortier à saboter : intact, détruit',[mortier(0),mortier(1)]); add(G,'tente','Poste de secours',[tente()]); add(G,'drapeau','Objectif',[drapeau(f) for f in range(4)],6)
G='Vie du champ de bataille'
add(G,'corbeau','Corbeau : posé, picore, vol',[corbeau(f) for f in range(4)],4); add(G,'rat','Rat',[rat(0),rat(1)],6); add(G,'ombre','Ombre portée',[ombre()])

# ---- tower defense : défenses françaises et types d'ennemis
G='Défenses'
def poste(v):
    im=new(44); d=ImageDraw.Draw(im); n=[7,10,14][v]
    for i in sorted(range(n),key=lambda i:math.sin((i-(n-1)/2)*.46)):
        a=(i-(n-1)/2)*.46; x,y=21+math.cos(a)*15,21+math.sin(a)*15; rect(im,[int(x)-3,int(y)-3,int(x)+3,int(y)+2],'toile1','toile2','toile0')
    if v==2: rect(im,[4,12,9,30],'bois1','bois3','bois0')
    return outline(im)
def a_mitr(a): return shapes(34,a,[('l',-6,-4,0,0,.8,'fer0'),('l',-6,4,0,0,.8,'fer0'),('l',5,0,1,0,.8,'fer0'),('l',-4,0,3,0,1.7,'fer1'),('l',3,0,11,0,1.5,'fer2'),('l',10,0,14,0,.7,'fer3'),('l',0,2,0,6,1,'feu2')])
def a_canon(a): return shapes(50,a,[('l',-19,-2,-2,-1,1,'bleu0'),('l',-19,2,-2,1,1,'bleu0'),('l',-4,-8,4,-8,2,'bois1'),('l',-3,-8.6,3,-8.6,.8,'bois3'),('l',-4,8,4,8,2,'bois1'),('l',-3,7.4,3,7.4,.8,'bois3'),('l',2,-6.5,2,6.5,1.4,'bleu1'),('l',-6,0,9,0,2,'fer1'),('l',2,-.6,19,-.6,1.2,'fer3'),('l',2,.6,19,.6,1.1,'fer1')])
def a_crap(a): return shapes(30,a,[('e',-2,0,6,6,('bois0','bois1','bois2')),('l',-4,0,6,0,3,'fer0'),('l',-3,-.8,6,-.8,1.8,'fer2'),('e',6.5,0,1.8,2.2,('noir',)*3)])
def a_proj(a): return shapes(30,a,[('e',-2,0,4,4,('fer0','fer1','fer1')),('l',-3,-5,-3,5,1,'fer0'),('l',-1,0,4,0,4.6,'fer1'),('l',5.5,-3.6,5.5,3.6,1.5,'feu3'),('l',5.8,-2,5.8,2,1,'feu4')])
for n,l,f in(('a_mitrailleuse','Mitrailleuse Hotchkiss',a_mitr),('a_canon','Canon de 75',a_canon),('a_crapouillot','Crapouillot',a_crap),('a_projecteur','Projecteur',a_proj)): add(G,n,l+', 16 directions',[f(a) for a in D16])
add(G,'a_poste','Sacs de terre, trois niveaux',[poste(v) for v in range(3)])
def fougasse():
    im=new(18,14); d=ImageDraw.Draw(im); d.ellipse([2,3,15,12],fill=rgb('boue2')); d.ellipse([4,3,12,9],fill=rgb('boue3')); d.rectangle([7,2,10,6],fill=rgb('fer1')); d.point([8,2],fill=rgb('feu2')); return outline(im)
add(G,'a_mine','Fougasse',[fougasse()])
G='Assaillants'
# Chaque type a sa silhouette, son outil et sa teinte : on doit le nommer d'un coup d'œil.
def troupe(t,a,p,lance=0):
    q=math.sin(p*math.pi/2)*2.2
    T={'sapeur':('jau',1),'grenadier':('vio',1.08),'officier':('cre',1),'flamme':('ver',1.12),'mitrailleur':('cya',1.05),'cuirasse':('fer',1.42)}
    n,k=T[t]; R=tuple(n+str(i) for i in((1,2,3) if n=='fer' else (0,1,2))); H=('gris1','gris2','gris3')
    def e(x,y,rx,ry,r): return ('e',x*k,y*k,rx*k,ry*k,r)
    def l(x,y,X,Y,w,c): return ('l',x*k,y*k,X*k,Y*k,w*k,c)
    L=[e(q,-1.9,2.3,1.5,('ink','cuir0','cuir1')),e(-q,1.9,2.3,1.5,('ink','cuir0','cuir1'))]
    if t=='officier': L+=[e(-3.6,0,3.6,4.8,('ver0','ver1','ver1')),e(0,0,2.5,4.5,R),l(1,-4,8.6,-5.4,.55,'blanc'),l(1,4,4.6,3.4,.9,R[1]),e(1,0,3,2.7,('noir','gris0','gris2')),l(3.2,-2,3.2,2,.7,'jau2'),l(-.8,-2.3,-.8,2.3,.7,'ver1')]
    if t=='sapeur': L+=[e(-3.4,0,2.6,3.8,('bois0','bois2','bois3')),e(0,0,2.8,5,R),l(1,4,5.4,1.6,1,R[1]),l(1,-4,5.4,-1.6,1,R[1]),l(4.6,-.9,9.4,2.8,.7,'fer3'),l(4.6,.9,9.4,-2.8,.7,'fer3'),e(4.8,0,1.3,1.3,('fer0','fer1','fer3')),e(.7,0,2.9,2.7,H)]
    if t=='grenadier': L+=[e(-2.8,0,2.2,3.2,('cuir0','cuir1','cuir2')),e(0,0,2.8,4.9,R),e(.6,5.4,2.4,2.2,('toile0','toile2','toile3')),e(.6,-5.4,2.4,2.2,('toile0','toile2','toile3'))]+([l(1,3.4,7.4,3.2,1,R[1])] if lance else [l(1,3.4,5.4,4.6,1,R[1]),l(5,4.6,8.8,5.4,.6,'bois3'),e(9.4,5.6,1.5,1.4,('fer0','fer2','fer3'))])+[e(.7,0,2.9,2.7,R),l(-1.2,0,2.6,0,.6,'blanc')]
    if t=='flamme': L+=[e(-4,-2.2,3,2.4,('fer0','fer2','fer3')),e(-4,2.2,3,2.4,('fer0','fer2','fer3')),l(-5,-2,-5,2,.6,'jau2'),e(0,0,2.8,4.8,R),l(-1,4,10,2.2,.9,'fer1'),l(1,-3.4,5.6,.6,1,R[1]),e(10.4,2.2,1.6,1.4,('feu2','feu3','feu4')),e(.8,0,3,2.8,('noir','cuir0','cuir1')),l(2.6,-1.2,2.6,-1,.7,'blanc'),l(2.6,1,2.6,1.2,.7,'blanc')]
    if t=='mitrailleur': L+=[e(-3.2,0,2.4,3.6,('toile0','toile1','toile2')),e(0,0,2.8,4.9,R),l(-2,3,7,3,1.9,'fer0'),l(-1,2.6,11.4,2.6,.8,'fer3'),l(6,3,9,6,.6,'fer1'),l(6,3,9,0,.6,'fer1'),e(1,5.6,1.8,1.4,('jau0','jau1','jau2')),l(1,-3.4,4.4,1.2,1,R[1]),e(.6,-.4,2.9,2.7,R)]
    if t=='cuirasse': L+=[e(-.4,0,3,5,('gris0','gris1','gris2')),e(2.4,0,1.9,5.9,('fer0','fer2','fer3')),l(3,-4,3,4,.6,'blanc'),l(1,5,8,4,.7,'fer1'),e(.2,0,3.2,3.1,('fer0','fer1','fer3')),l(2.4,-1.8,2.4,1.8,.7,'noir')]
    return shapes(34 if k>1.3 else 28,a,L)
for t,l in(('sapeur','Sapeur'),('grenadier','Grenadier'),('officier','Officier'),('flamme','Lance-flammes'),('mitrailleur','Mitrailleur'),('cuirasse','Cuirassé')): add(G,'e_'+t,l+', 8 directions',[troupe(t,a,p) for a in D for p in range(4)],6)
add(G,'e_grenadier_lance','Grenadier : lancer',[troupe('grenadier',a,0,1) for a in D])
def cavalier(a,p):
    s=math.sin(p*math.pi/2)*3
    return shapes(38,a,[('l',5,-2.5,9+s,-4,.9,'bois0'),('l',5,2.5,9-s,4,.9,'bois0'),('l',-7,-2.5,-11+s,-4,.9,'bois0'),('l',-7,2.5,-11-s,4,.9,'bois0'),('e',-1,0,9.8,4,('bois1','bois3','toile3')),('l',7,0,12,0,2,'bois3'),('e',13.5,0,3,1.7,('bois1','bois3','toile3')),('l',6,0,11,0,.6,'ink'),('l',-10,0,-15,s*.3,.8,'ink'),
      ('e',-1.5,0,2.8,4.9,('azu0','azu1','azu2')),('e',-.8,0,2.6,2.5,('noir','cuir0','cuir2')),('l',-.8,-1.6,-.8,1.6,.6,'jau2'),('l',-4,5,14,5.4,.6,'bois3'),('l',14,5.4,17,5.4,.8,'fer3'),('l',9,6.8,13,6.8,1.1,'blanc'),('l',9,8.4,12,8.4,.8,'ver1')])
add(G,'e_cavalier','Uhlan, 8 directions',[cavalier(a,p) for a in D for p in range(4)],8)
def tank(a,p):
    o=p*1.5; L=[('l',-17,-9,17,-9,3.4,'fer0'),('l',-17,9,17,9,3.4,'fer0')]
    for y in(-11,11):
        for k in range(-5,6): L.append(('l',k*3.2+o,y,k*3.2+o,y,.8,'fer2'))
    L+=[('l',-13,0,13,0,8.6,'gris0'),('l',-12,-1.4,12,-1.4,6.6,'gris1'),('l',-8,-3,8,-3,3,'gris2'),('l',14,0,25,0,1.5,'fer1'),('l',14,-.6,25,-.6,.6,'fer3'),('e',0,0,5,4.4,('gris0','gris1','gris3')),('l',-10,3,-6,3,1.1,'blanc'),('l',-8,1.4,-8,4.6,1.1,'blanc'),('l',4,-8,9,-10,.8,'fer2'),('l',4,8,9,10,.8,'fer2')]
    return shapes(62,a,L)
add(G,'e_char','Char d’assaut, 16 directions',[tank(a,p) for a in D16 for p in range(2)],4)
# ---- les géants, un par fin de grande mission
def chenille(L,x0,x1,y,w,o,c0='fer0',c1='fer2',pas=3.4):
    L.append(('l',x0,y,x1,y,w,c0)); n=int((x1-x0)/pas)
    for k in range(n): L.append(('l',x0+1+k*pas+o,y-w*.62,x0+1+k*pas+o,y+w*.62,.7,c1))
def croix_(x,y,r): return [('l',x-r,y,x+r,y,r*.5,'blanc'),('l',x,y-r,x,y+r,r*.5,'blanc'),('l',x-r*.8,y,x+r*.8,y,r*.24,'noir'),('l',x,y-r*.8,x,y+r*.8,r*.24,'noir')]
def markv(a,p):
    L=[]; chenille(L,-28,28,-14,4.6,p*1.7,'fer0','kak2'); chenille(L,-28,28,14,4.6,p*1.7,'fer0','kak2')
    L+=[('l',-22,0,20,0,10,'kak0'),('l',-21,-1.4,19,-1.4,8,'kak1'),('l',-15,-4,10,-4,3,'kak2')]
    for s in(-1,1): L+=[('l',-5,s*19,7,s*19,4,'kak0'),('l',-4,s*18.6,6,s*18.6,2.8,'kak1'),('l',6,s*20,20,s*21.5,1.5,'fer1'),('l',6,s*19.6,20,s*21,.6,'fer3')]
    L+=[('l',12,-5,12,5,3,'kak0'),('l',12,-4,12,4,1.8,'kak2'),('l',14.4,-2.4,14.4,-1,.8,'noir'),('l',14.4,1,14.4,2.4,.8,'noir'),('l',-20,-9,-20,9,1.8,'bois2')]+croix_(-8,0,4.4)
    return shapes(78,a,L)
def kwagen(a,p):
    L=[]; chenille(L,-40,40,-20,5.6,p*2,'noir','fer2',4); chenille(L,-40,40,20,5.6,p*2,'noir','fer2',4)
    L+=[('l',-32,0,32,0,16,'gris0'),('l',-31,-2,31,-2,13.4,'gris1'),('l',-26,-7,20,-7,4,'gris2'),('l',34,0,41,0,7,'gris0'),('l',34,-1,40,-1,5,'gris2')]
    for s in(-1,1):
        for x in(-13,13): L+=[('e',x,s*23,8,6,('gris0','gris1','gris3')),('l',x+4,s*25,x+21,s*27,1.8,'fer0'),('l',x+4,s*24.6,x+21,s*26.4,.7,'fer3')]
    L+=[('e',20,0,7,6.4,('fer0','gris1','gris3')),('e',20,0,3,2.8,('noir','fer1','fer3')),('e',2,-5,4.6,4.2,('fer0','gris1','gris3')),('e',-24,6,3.4,3.2,('noir','noir','fer1')),('e',-24,-6,3.4,3.2,('noir','noir','fer1')),('l',-34,-12,-34,12,1.4,'ver1')]+croix_(-9,3,6)
    return shapes(108,a,L)
def colosse(a):
    L=[]
    for y in(-31,-18,18,31): chenille(L,-56,56,y,6,0,'noir','fer1',5)
    L+=[('l',-44,0,44,0,28,'fer0'),('l',-43,-2,43,-2,25,'gris0'),('l',-40,-4,40,-4,21,'gris1'),('l',-34,-14,28,-14,6,'gris2'),('l',52,0,62,0,14,'fer0'),('l',52,-1,60,-1,11,'fer1'),('l',60,-9,60,9,1.4,'ver1')]
    for x in range(-40,48,11): L+=[('e',x,25,1,1,('fer3',)*3),('e',x,-26,1,1,('fer3',)*3)]
    for s in(-1,1):
        for x in(-30,30): L+=[('e',x,s*33,10,8,('fer0','gris1','gris3')),('l',x+5,s*35,x+26,s*38,2.2,'fer0'),('l',x+5,s*34.4,x+26,s*37.2,.8,'fer3')]
    for y in(-11,0,11): L+=[('e',-42,y,4.6,4.4,('noir','fer0','fer2')),('e',-42,y,2.6,2.4,('noir',)*3)]
    L+=[('l',-20,-24,-20,24,1.3,'ver1'),('l',-23,-24,-23,24,.8,'blanc')]+croix_(33,0,8)
    return shapes(150,a,L)
add(G,'e_beute','Mark V capturé, 16 directions',[markv(a,p) for a in D16 for p in range(2)],4)
add(G,'e_kwagen','K-Wagen, 16 directions',[kwagen(a,p) for a in D16 for p in range(2)],4)
add(G,'e_colosse','Le Colosse, 16 directions',[colosse(a) for a in D16])
add(G,'e_colosse_t','Tourelle du Colosse',[shapes(84,a,[('l',10,-4,38,-4,2.6,'fer0'),('l',10,4,38,4,2.6,'fer0'),('l',10,-4.6,38,-4.6,1,'fer3'),('l',10,3.4,38,3.4,1,'fer3'),('e',0,0,17,15,('fer0','gris0','gris2')),('e',-2,-1,11,9.6,('gris0','gris1','gris3')),('e',-5,-3,4,3.6,('noir','fer1','fer3')),('l',8,-9,8,9,1.2,'ver1')]) for a in D16])
def camion(a): return shapes(44,a,[('l',-9,-6,-6,-6,1.6,'fer0'),('l',-9,6,-6,6,1.6,'fer0'),('l',8,-6,11,-6,1.6,'fer0'),('l',8,6,11,6,1.6,'fer0'),('l',-11,0,3,0,6.4,'toile0'),('l',-10,-1,2,-1,5.2,'toile1'),('l',-10,-2.6,2,-2.6,2.2,'toile2'),('l',-8,-5,-8,5,.6,'toile0'),('l',-3,-5,-3,5,.6,'toile0'),('l',6,0,9,0,5,'bleu0'),('l',6,-.8,9,-.8,4,'bleu1'),('l',10,-3.6,10,3.6,.8,'bleu3'),('l',12,0,14.5,0,3,'bleu0'),('l',15,-2.4,15.6,-2.4,1,'feu4'),('l',15,2.4,15.6,2.4,1,'feu4')])
add('Défenses','camion','Camion, 8 directions',[camion(a) for a in D])

def brule_(im):
    o=im.copy(); q=o.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r,g_,b_,a_=q[x,y]
            if a_: m=(r+g_+b_)/3; q[x,y]=(int(8+m*.34),int(7+m*.29),int(6+m*.25),a_)
    return o
for n in('beute','kwagen'): add(G,'ep_'+n,'Épave, 8 directions',[brule_(im) for im in frames['e_'+n][::4]])
add(G,'ep_colosse','Épave, 8 directions',[brule_(im) for im in frames['e_colosse'][::2]])
# ---- animations : en joue, tir, recharge, lancer, chute
def tireur(u,a,p):
    U=UNI[u]; G_=U.get('leg',('ink','cuir0','cuir1')); r=[0,-1.3,0][p]
    L=[('e',-1.8,-2.2,2.3,1.5,G_),('e',.8,2,2.1,1.5,G_),('e',-2.7+r,0,2.2,3.1,U['pack']),('e',r,0,2.7,4.9,U['coat'])]
    if p<2: L+=[('l',1+r,3.4,5.6+r,1.2,1,U['coat'][1]),('l',.6+r,-3.2,3.4+r,.4,1,U['coat'][1]),('l',1.6+r,.9,8.8+r,.9,.62,'bois2'),('l',7+r,.9,11+r,.9,.5,'fer3'),('e',5.6+r,1.2,1.1,1.1,('peau',)*3)]
    else: L+=[('l',1,3.4,4,2.6,1,U['coat'][1]),('l',1.6,-2,8.2,-.2,.62,'bois2'),('l',6.6,-.6,10,.3,.5,'fer3'),('e',3.8,1.5,1.2,1.1,('peau',)*3),('l',3.4,.2,3.6,2,.5,'fer3')]
    L+=[('e',.7+r,0,2.9,2.7,U['helm']),('l',-1.2+r,0,2.6+r,0,.45,U['crest'])]
    return shapes(26,a,L)
def lanceur(u,a,p):
    U=UNI[u]; G_=U.get('leg',('ink','cuir0','cuir1'))
    L=[('e',-2.4,-2,2.4,1.5,G_),('e',2,2,2.3,1.5,G_),('e',-2.7,0,2.2,3.1,U['pack']),('e',0,0,2.7,4.9,U['coat'])]
    L+=[('l',0,4,-5.4,6.4,1,U['coat'][1]),('e',-6.6,6.8,1.5,1.4,('fer0','fer1','fer2')),('l',1,-3.6,6,-4.6,.9,U['coat'][1])] if p==0 else [('l',1,3.8,7.6,3.4,1,U['coat'][1]),('e',8.4,3.4,1.1,1.1,('peau',)*3),('l',0,-3.8,-3.6,-5,.9,U['coat'][1])]
    return shapes(26,a,L+[('e',.7+p,0,2.9,2.7,U['helm']),('l',-1.2+p,0,2.6+p,0,.45,U['crest'])])
def chute(u,a,p):
    U=UNI[u]; G_=U.get('leg',('ink','cuir0','cuir1')); k=[0,2.4,4.4][p]
    L=[('l',-1-k*.4,-1.5,-3-k*1.2,-2.6,1.2,G_[1]),('l',-1-k*.4,1.5,-2.4-k*1.3,2.8,1.2,G_[1]),('e',-k*.2,0,2.7+k*.3,4.9-k*.5,U['coat']),
       ('l',0,-3.6,1.5-k*.3,-8+k*.5,1,U['coat'][1]),('l',0,3.6,2.4-k*.2,8-k*.4,1,U['coat'][1]),('e',1.6+k*.8,.4,1.8,1.7,('cuir0','cuir1','peau')),('e',1+k*1.5,-.6*k,2.8,2.6,U['helm'])]
    if p<2: L.append(('l',5+k,4+k,9+k,8,.55,'bois2'))
    return shapes(30,a,L)
G='Animations'
for u,l in(('fr','Poilu'),('f14','Pantalon rouge'),('f15','Poilu en képi'),('de','Allemand')):
    add(G,u+'_tir',l+' : en joue, tir, recharge',[tireur(u,a,p) for a in D for p in range(3)],3)
    add(G,u+'_lance',l+' : lancer de grenade',[lanceur(u,a,p) for a in D for p in range(2)],3)
add(G,'de_chute','Chute',[chute('de',a,p) for a in D for p in range(3)],6)
def bouche(a,p):
    q=[1,.62][p]; return shapes(23,a,[('e',2.6*q,0,4.6*q,1.8*q,('feu2','feu3','feu4')),('l',0,0,7.4*q,-3*q,.8,'feu3'),('l',0,0,7.4*q,3*q,.8,'feu3'),('e',1,0,1.7*q,1.3*q,('feu4',)*3)],False)
add(G,'bouche','Flamme de bouche',[bouche(a,p) for a in D for p in range(2)],8)
# ---- unités mobiles
G='Unités mobiles'
def m_auto(a,p):
    o=p*1.4; L=[]
    for x in(-9,8):
        for y in(-7,7): L+=[('l',x-2.6,y,x+2.6,y,1.7,'ink'),('l',x-1.6+o,y,x-1+o,y,1.5,'fer1')]
    L+=[('l',-10,0,6,0,6,'bleu0'),('l',-10,-1,5,-1,4.8,'bleu1'),('l',-9,-3,3,-3,1.8,'bleu2'),('l',7,0,14,0,4,'bleu0'),('l',7,-.8,13,-.8,3,'bleu1'),('l',8,-2,12,-2,.7,'bleu3'),('l',15,-3.6,15.6,-3.6,1,'feu4'),('l',15,3.6,15.6,3.6,1,'feu4'),('l',-12,0,-12,0,3,'cuir1')]
    return shapes(44,a,L)
add(G,'m_auto','Auto-mitrailleuse, 16 directions',[m_auto(a,p) for a in D16 for p in range(2)],6)
add(G,'m_tourelle','Tourelle de l’auto-mitrailleuse',[shapes(32,a,[('l',4,0,12.5,0,1,'fer1'),('l',4,-.5,12.5,-.5,.5,'fer3'),('e',0,0,5,4.8,('bleu0','bleu1','bleu3')),('e',-1.4,-.6,1.8,1.7,('ink','bleu0','bleu0'))]) for a in D16])
def m_char(a,p):
    o=p*1.5; L=[('l',-15,-8,13,-8,3,'fer0'),('l',-15,8,13,8,3,'fer0')]
    for y in(-9.6,9.6):
        for k in range(-5,5): L.append(('l',k*3+o,y,k*3+o,y,.8,'fer2'))
    L+=[('l',-13,0,11,0,7.6,'bleu0'),('l',-12,-1.2,10,-1.2,6,'bleu1'),('l',-9,-3.4,6,-3.4,2.2,'bleu2'),('l',13,0,19,0,1.6,'bleu0'),('l',18,0,22,0,.8,'fer2'),
        ('e',-3,0,3.4,3,('ink','bleu0','bleu2')),('l',4,6,15,8,1.4,'fer0'),('l',5,5.6,16,7.6,.7,'fer3'),('l',-3,-8,1,-10.5,.8,'fer3'),('l',-10,2.4,-6,2.4,1.2,'blanc'),('l',-10,3.4,-6,3.4,.6,'rouge1'),('l',-10,1.4,-6,1.4,.6,'bleu2')]
    return shapes(54,a,L)
add(G,'m_char','Char Schneider, 16 directions',[m_char(a,p) for a in D16 for p in range(2)],4)
# ---- icônes 24 px
def ico(fn):
    im=new(24); fn(ImageDraw.Draw(im)); return outline(im)
b,b1,b0,w,m,f2,f1=[rgb(x) for x in('bleu3','bleu2','bleu1','blanc','bois3','fer3','fer2')]
def i_deb(d): d.ellipse([9,2,14,7],fill=b); d.rectangle([8,6,15,6],fill=b1); d.rectangle([9,8,14,15],fill=b1); d.rectangle([7,9,8,14],fill=b0); d.rectangle([15,9,16,14],fill=b0); d.rectangle([9,16,10,21],fill=b0); d.rectangle([13,16,14,21],fill=b0)
def i_cou(d): d.ellipse([16,10,21,15],fill=b); d.rectangle([15,14,21,14],fill=b1); d.rectangle([7,13,15,17],fill=b1); d.rectangle([2,16,8,18],fill=b0); d.rectangle([14,17,19,18],fill=b0)
def i_pel(d): d.line([19,3,10,12],fill=m,width=2); d.line([16,2,21,7],fill=m,width=2); d.polygon([(9,10),(13,14),(8,20),(3,20),(3,15)],fill=f2); d.line([4,19,10,13],fill=f1)
def i_gre(d): d.ellipse([5,8,17,21],fill=f1); d.line([11,8,11,20],fill=rgb('fer1')); d.line([6,14,16,14],fill=rgb('fer1')); d.rectangle([9,5,13,8],fill=f2); d.line([13,5,18,9],fill=m,width=2); d.arc([14,1,20,7],0,360,fill=rgb('feu3'))
def i_eng(d):
    for i in range(8): a=i*math.pi/4; d.line([11.5,11.5,11.5+math.cos(a)*9,11.5+math.sin(a)*9],fill=w,width=4)
    d.ellipse([5,5,18,18],fill=w); d.ellipse([9,9,14,14],fill=(0,0,0,0))
def i_coeur(d): d.polygon([(4,9),(8,5),(12,9),(16,5),(20,9),(20,12),(12,20),(4,12)],fill=rgb('feu1')); d.rectangle([7,8,9,9],fill=rgb('feu3'))
def i_vide(d): d.polygon([(4,9),(8,5),(12,9),(16,5),(20,9),(20,12),(12,20),(4,12)],fill=rgb('fum1'))
def grenade(f): return shapes(11,f*math.pi/4,[('e',0,0,2.6,2,('fer0','fer1','fer3')),('l',2,0,4,0,.7,'toile3')],True)
add('Feu, obus, fumée','grenade','Grenade lancée',[grenade(f) for f in range(4)],10)
def o_car(d):
    for x in(3,7,11): d.rectangle([x,5,x+1,13],fill=rgb('feu2')); d.line([x,5,x,13],fill=rgb('feu3')); d.point([x,4],fill=rgb('fer3')); d.point([x+1,4],fill=rgb('cuir1'))
    d.rectangle([2,11,13,12],fill=rgb('cuir1'))
def o_gre(d): d.ellipse([3,5,12,14],fill=rgb('fer1')); d.ellipse([4,6,8,10],fill=rgb('fer2')); d.line([7,6,7,13],fill=rgb('fer0')); d.line([4,10,11,10],fill=rgb('fer0')); d.rectangle([6,2,9,5],fill=rgb('fer3')); d.line([9,3,13,5],fill=rgb('toile3'))
for n,l,f in(('o_cartouches','Cartouches de Lebel',o_car),('o_grenade','Grenades',o_gre)): add('Objets',n,l,[ob(f)])
def i_tir(d): d.ellipse([4,4,19,19],outline=rgb('blanc'),width=2); [d.rectangle(q,fill=rgb('blanc')) for q in([11,1,12,7],[11,16,12,22],[1,11,7,12],[16,11,22,12])]; d.rectangle([10,10,13,13],fill=rgb('feu1'))
G='Interface'
def i_bar(d):
    for x,y in((4,4),(13,2),(9,11),(17,12)): d.ellipse([x,y,x+5,y+7],fill=f2); d.polygon([(x,y+2),(x+2,y-2),(x+5,y+2)],fill=rgb('feu2'))
def i_ligne(d): d.line([(3,16),(7,16),(7,9),(13,9),(13,16),(20,16)],fill=w,width=3); d.line([(4,5),(4,8)],fill=f2,width=2); d.line([(18,8),(18,11)],fill=f2,width=2)
def i_fort(d):
    d.rectangle([4,9,19,20],fill=w); d.rectangle([10,14,13,20],fill=rgb('ink'))
    for x in(4,10,16): d.rectangle([x,5,x+3,9],fill=w)
def i_pont(d): d.rectangle([2,8,21,11],fill=w); d.arc([4,10,19,28],180,360,fill=w,width=3); d.rectangle([2,11,4,18],fill=w); d.rectangle([19,11,21,18],fill=w); d.rectangle([2,20,21,21],fill=rgb('bleu3'))
def i_convoi(d): d.rectangle([2,7,13,16],fill=w); d.polygon([(14,10),(18,10),(21,13),(21,16),(14,16)],fill=f2); d.ellipse([4,14,9,19],fill=w,outline=rgb('ink')); d.ellipse([14,14,19,19],fill=w,outline=rgb('ink'))
def etoile_(d,c): d.polygon([(11.5+(9.5 if i%2==0 else 4)*math.sin(i*math.pi/5),12-(9.5 if i%2==0 else 4)*math.cos(i*math.pi/5)) for i in range(10)],fill=c)
def i_etoile(d): etoile_(d,(245,183,49,255))
def i_etoile0(d): etoile_(d,rgb('fer1'))
def i_plein(d):
    for x,y,a,b in((3,3,1,1),(20,3,-1,1),(3,20,1,-1),(20,20,-1,-1)): d.line([(x+6*a,y),(x,y),(x,y+6*b)],fill=w,width=3)
def i_niveau(d): d.polygon([(12,3),(20,12),(15,12),(15,20),(9,20),(9,12),(4,12)],fill=(63,150,72,255))
def i_ordre(d): d.line([(6,3),(6,21)],fill=rgb('bois1'),width=2); d.polygon([(8,3),(20,7),(8,12)],fill=rgb('rouge1')); d.ellipse([2,19,11,22],fill=rgb('boue1'))
def i_poing(d): d.rectangle([5,8,18,18],fill=w); [d.rectangle([x,5,x+2,11],fill=w) for x in(5,9,13,16)]; [d.line([x,6,x,11],fill=rgb('ink')) for x in(8,12,15)]; d.rectangle([3,12,10,15],fill=f2); d.rectangle([8,18,16,21],fill=rgb('bleu3'))
def i_vag(d): d.polygon([(4,3),(4,20),(12,12)],fill=w); d.polygon([(12,3),(12,20),(20,12)],fill=w)
for n,l,fn in(('i_debout','Debout',i_deb),('i_couche','À plat ventre',i_cou),('i_pelle','Pelle',i_pel),('i_tir','Tirer',i_tir),('i_grenade','Lancer une grenade',i_gre),('i_barrage','Tir d’artillerie',i_bar),('i_vague','Lancer la vague',i_vag),('i_poing','Coup de poing',i_poing),('i_plein','Plein écran',i_plein),('i_ordre','Envoyer',i_ordre),('i_niveau','Niveau suivant',i_niveau),('i_ligne','Tenir la tranchée',i_ligne),('i_fort','Forteresse',i_fort),('i_pont','Ponts',i_pont),('i_convoi','Convoi',i_convoi),('i_etoile','Étoile',i_etoile),('i_etoile0','Étoile à gagner',i_etoile0),('i_reglages','Réglages',i_eng),('i_vie','Blessures',i_coeur),('i_vie0','Blessure reçue',i_vide)): add(G,n,l,[ico(fn)])
def oeil(k):
    im=new(15,9); d=ImageDraw.Draw(im); c=[rgb('fum3'),rgb('feu3'),rgb('feu2'),rgb('feu1')][k]
    if k==0: d.line([2,4,5,6],fill=c); d.line([5,6,9,6],fill=c); d.line([9,6,12,4],fill=c)
    else: d.ellipse([1,1,13,7],fill=c); d.ellipse([5,1,9,7],fill=rgb('noir')); d.point([6,3],fill=rgb('blanc'))
    return outline(im)
add(G,'oeil','Œil : caché, soupçonné, presque vu, repéré',[oeil(k) for k in range(4)])
# ---- assemblage
for n in('sacs','barbele','barbele_bas','haie','echelle','char','canon','mortier','peniche','cagna','blockhaus','tente','charrette'): frames[n]=[im.transpose(Image.TRANSPOSE) for im in frames[n]]
W=1024; flat=[(n,i,im) for n,l in frames.items() for i,im in enumerate(l)]
order=sorted(flat,key=lambda t:-t[2].size[1]); x=y=rowh=0; pos={}
for n,i,im in order:
    w_,h_=im.size
    if x+w_>W: x=0; y+=rowh; rowh=0
    pos[n,i]=(x,y,w_,h_); x+=w_; rowh=max(rowh,h_)
H=y+rowh; at=new(W,H)
for n,i,im in flat: at.paste(im,pos[n,i][:2])
buf=io.BytesIO(); at.save(buf,'PNG',optimize=True); open(OUT+'/atlas.png','wb').write(buf.getvalue())
# matières de sol : rampe sombre -> clair, lue par le moteur de terrain
MAT=[('Boue',['#17110d','#241b14','#33271c','#443426','#574432','#6d5741','#857052']),
 ('Herbe morte',['#17160f','#232317','#323220','#42412a','#555236','#6a6545','#807a58']),
 ('Pierre',['#1f1c1b','#35302d','#4d4641','#6a615a','#877c72','#a59a8d','#c2b8a8']),
 ('Planches',['#1a130e','#2b2019','#3d2e23','#53402f','#6d5440','#876a50','#a38463']),
 ('Gravats',['#1c1816','#302925','#463c35','#5e5148','#7a6a5d','#968574','#b09f8c']),
 ('Terre brûlée',['#0c0a09','#141110','#1e1917','#2a2420','#39302a','#4a3f37','#5d5046']),
 ('Écorce',['#120d0a','#211812','#33261d','#49372a','#604a39','#7a604a','#957a5f']),
 ('Neige',['#3d4650','#5b6672','#7d8994','#a0abb3','#bfc8cc','#d9dfe0','#eef1f0'])]
EAU=['#222a2b','#2c3738','#384648','#46575a','#627679','#93a6a6']
# palettes de terrain propres à chaque front (boue, herbe), sinon celles du dessus
FR={'somme':[['#2a231a','#433a2b','#5f5440','#7e7259','#9e9277','#c0b698','#e0d9c0'],['#20240f','#313817','#474f22','#5f682f','#7b833f','#989d56','#b6b674']],
 'verdun':[['#141210','#211e1b','#302c27','#423c35','#565045','#6d6659','#878072'],['#151610','#20221a','#2e3026','#3e4033','#505242','#666754','#7f7f6a']],
 'passchendaele':[['#130f0b','#1f1912','#2d251a','#3d3323','#50442f','#67593e','#827250'],['#14170f','#1f2418','#2d3322','#3d442d','#50573a','#676d4a','#81865e']],
 'ypres':[['#1a1311','#2a201c','#3d2f29','#523f36','#6a5246','#856a5b','#a18676'],['#171a12','#24291b','#353b27','#484e34','#5f6443','#7a7d57','#96976f']],
 'ardennes':[['#1c140c','#2d2114','#43321f','#5b452c','#755b3b','#92754f','#af9268'],['#141d0f','#1f2d16','#2f4220','#41592b','#577139','#728a4b','#90a563']],
 'vosges':[['#191a1c','#28292b','#3a3a3b','#4f4e4c','#676561','#827f78','#9f9b92'],['#141a18','#1f2825','#2e3933','#3f4b42','#535f52','#6c7665','#878f7d']]}
json_={'fronts':FR,'frames':{n:[pos[n,i] for i in range(len(l))] for n,l in frames.items()},'groupes':groups,'matieres':MAT,'eau':EAU,'palette':C}
open(OUT+'/atlas.js','w').write('// Généré par make_atlas.py : index des sprites [x,y,l,h], matières de sol, palette et image.\nwindow.ATLAS='+json.dumps(json_,ensure_ascii=False)+';\nATLAS.img="data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()+'";\n')
at.resize((W*2,H*2),0).save('/tmp/atlas2.png'); print(W,H,len(flat),len(buf.getvalue()))
