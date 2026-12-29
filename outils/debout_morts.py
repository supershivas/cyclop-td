# Les tombés : de vrais corps couchés sur le sol, vus de trois quarts. Demande de Jérôme : avant, un tube avec un œil au bout.
# Des enfants jouent : ni sang ni blessure. Les yeux sont fermés, le casque a roulé, le fusil est tombé à côté.
# Un corps = des membres épais posés à plat, du plus loin au plus près, chacun avec sa lumière en haut à gauche et son ombre en bas.
import math
from PIL import Image,ImageDraw
from debout_outils import *
W_,H_,CX,CY=48,44,24,27
# tête, épaules, bassin, puis bras et jambes (coude ou genou, bout). face : on voit le visage. (x vers la droite, y vers nous)
POSES=[
 dict(face=1,t=(8,-3),e=(3,-2),b=(-3,0),bras=[((2,-7),(6,-10)),((4,3),(9,5))],jambes=[((-8,-2),(-13,-1)),((-7,4),(-12,6))],casque=(14,-6),fusil=((-6,-9),(5,-14))),          # sur le dos, un bras au-dessus de la tête
 dict(face=0,t=(7,0),e=(2,-1),b=(-4,-1),bras=[((8,-6),(13,-5)),((3,4),(-2,5))],jambes=[((-9,-4),(-14,-5)),((-9,2),(-14,1))],fusil=((4,8),(16,4)),sac=1),                     # sur le ventre, un bras en avant
 dict(face=1,t=(6,-3),e=(2,-1),b=(-4,1),bras=[((5,3),(9,1)),((3,4),(7,5))],jambes=[((-1,6),(-6,8)),((-3,7),(-9,6))],casque=(12,3),cote=1),                                  # sur le côté, replié
 dict(face=0,t=(4,5),e=(1,1),b=(-2,-4),bras=[((7,1),(10,4)),((-4,4),(-5,8))],jambes=[((-1,-9),(-2,-13)),((-6,-8),(-9,-11))],fusil=((9,-7),(13,4)),sac=1),                   # en travers, la tête vers nous
 dict(face=1,t=(8,1),e=(3,0),b=(-3,1),bras=[((3,-5),(0,-3)),((3,5),(-1,3))],jambes=[((-7,-5),(-9,1)),((-8,3),(-13,3))],casque=(13,6),fusil=((-10,9),(2,11))),                  # sur le dos, un genou plié, les mains sur le ventre
 dict(face=0,t=(-3,-7),e=(-1,-3),b=(2,2),bras=[((-7,-5),(-9,-9)),((4,-6),(6,-10))],jambes=[((6,5),(8,10)),((1,8),(0,12))],casque=(-10,-12),fusil=((10,-6),(12,6)),sac=1),   # en travers, la tête au loin
]
# Un homme debout fait dix-sept pixels : couché, il ne doit pas en faire trente (demande de Jérôme, 0.32.0). KL réduit les longueurs, KR les épaisseurs.
KL,KR=.52,.78
def petit(v): return (v[0]*KL,v[1]*KL) if isinstance(v,tuple) and not isinstance(v[0],tuple) else type(v)(petit(q) for q in v) if isinstance(v,(tuple,list)) else v
POSES=[{k:petit(v) for k,v in p.items()} for p in POSES]
for p in POSES:                                    # la tête dépasse du corps, et le casque a roulé plus loin
    n=math.dist(p['t'],p['e']) or 1; p['t']=(p['t'][0]+(p['t'][0]-p['e'][0])/n*1.8,p['t'][1]+(p['t'][1]-p['e'][1])/n*1.8)
    if 'casque' in p: n=math.dist(p['casque'],p['t']) or 1; p['casque']=(p['t'][0]+(p['casque'][0]-p['t'][0])/n*6,p['t'][1]+(p['casque'][1]-p['t'][1])/n*5)
# Ce que chacun laisse à côté de lui (demande de Jérôme, 0.46.0 : un lance-flammes tombé doit rester un lance-flammes). Une grille par sorte, posée à plat.
OBJET={
 'flamme':(['KKKKKKKK....','KoOOOOOOK...','KODDDDDDDgg.','KooooooodKgg','KKKKKKKK..gr','...........y'],{'o':'#8a6018','O':'#f8e08a','D':'#d0a030','d':'#c83a2c','g':'#6a6474','r':'#c83a2c','y':'#ffcb3c'}),
 'gazier':(['..KKKKKKKK..','ccKLLLLLLLK.','cRGGsGGGsGGK','ccKgggggggK.','..KKKKKKKK..'],{'c':'#c8a040','R':'#c83a2c','L':'#dde97c','G':'#8a9a34','g':'#57661a','s':'#5a3a24'}),
 'mitrailleur':(['.KKKKKK.......','KmMMMMmKaaaaaa','KmmmmmmKbbbbbb','.KjKKK........','.jJ..KK.......','jJ....K.......'],{'m':'#38323c','M':'#6a6474','a':'#b8c4d0','b':'#667280','j':'#ffe08a','J':'#c88a2c'}),
 'officier':(['.o..........','ooaaaaaaaaaa','.obbbbbbbb..'],{'o':'#e0b040','a':'#f4f8ff','b':'#9aa8b4'}),
 'grenadier':(['TT.........','TTwwww..VVV','TT.....VvvvV','..TT...VvvvV','..TTwwwwVVV.'],{'T':'#4a4a40','w':'#c89858','V':'#8a5ac8','v':'#6b43a0'}),
 'cuirasse':(['.bbbbbb.','bLLLbbbd','bLbbKbbd','bbbKKKbd','bbbbKbdd','.dddddd.'],{'L':'#f4f8fa','b':'#97a5b2','d':'#5c6874'})}
def corps(sp,v,sorte=None):
    p=POSES[v%6]; gauche=v>=6; m=(lambda q:(-q[0],q[1])) if gauche else (lambda q:q)
    im=Image.new('RGBA',(W_,H_),(0,0,0,0)); px=im.load(); peau=['#b87a58','#ecb48a','#f6cba4']; manche=[sp.coat[1],sp.coat[0],sp.coat[2]]; pant=[sp.pant[1],sp.pant[0],sp.pant[0]]; cuir=['#22141c','#3a2c34','#5a4a50']
    def boule(x,y,r,c,ap=.8):
        r=max(1,r*KR)
        for j in range(-6,7):
            for i in range(-6,7):
                d=(i/r)**2+(j/(r*ap))**2
                if d<=1.05:
                    X,Y=round(CX+x)+i,round(CY+y)+j
                    if 0<=X<W_ and 0<=Y<H_: px[X,Y]=rgb(c[2] if -i-j*1.3>r*.85 else c[0] if i*.5+j*1.2>r*.55 else c[1])
    def membre(a,b,r0,r1,c):
        n=max(1,int(math.dist(a,b)*2))
        for k in range(n+1): q=k/n; boule(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,r0+(r1-r0)*q,c,.85)
    def cerner():                                  # chaque morceau garde son contour contre les suivants
        s=im.copy().load()
        for y in range(1,H_-1):
            for x in range(1,W_-1):
                if not s[x,y][3] and any(s[x+a,y+b][3] and s[x+a,y+b][:3]!=(34,20,28) for a,b in((1,0),(-1,0),(0,1),(0,-1))): px[x,y]=(34,20,28,255)
    e,b,t=m(p['e']),m(p['b']),m(p['t']); d=ImageDraw.Draw(im); ecr=lambda q:(CX+m(q)[0],CY+m(q)[1])
    if sorte:                                      # son matériel, au sol, du côté libre
        l,cols=OBJET[sorte]; w=len(l[0]); X0=round(CX+(b[0]-w-4 if b[0]<e[0] else b[0]+5)); Y0=round(CY+max(b[1],e[1])+(3 if abs(b[0]-e[0])>1 else 1)); X0=max(1,min(W_-w-1,X0+(4 if b[0]<e[0] else -4)))
        for j,r_ in enumerate(l):
            for i,c in enumerate(r_ if not gauche else r_[::-1]):
                if c!='.': px[X0+i,min(H_-2,Y0+j)]=rgb(cols.get(c,'#22181c'))
        cerner()
    if 'fusil' in p and sp.arme=='fusil':
        A,B=ecr(p['fusil'][0]),ecr(p['fusil'][1]); M=((A[0]+B[0])/2,(A[1]+B[1])/2); d.line([A,B],fill=rgb('#d4dce4')); d.line([A,M],fill=rgb('#9a6a3c'),width=2); cerner()
    morceaux=[]
    long_=math.dist(b,e) or 1; tx,ty=(e[0]-b[0])/long_,(e[1]-b[1])/long_; nx,ny=-ty,tx
    for i,(g,f) in enumerate(p['jambes']):
        s=-1 if i==0 else 1; h=(b[0]+nx*s*1,b[1]+ny*s*.9); g,f=m(g),m(f)
        def jambe(h=h,g=g,f=f):
            membre(h,g,2,1.7,pant); membre(g,f,1.7,1.4,pant); l=math.dist(g,f) or 1; membre(((f[0]*3+g[0])/4,(f[1]*3+g[1])/4),(f[0]+(f[0]-g[0])/l,f[1]+(f[1]-g[1])/l),1.4,1.5,cuir)
        morceaux.append((max(g[1],f[1])-3,jambe))
    for i,(g,f) in enumerate(p['bras']):
        s=-1 if i==0 else 1; h=(e[0]+nx*s*1.7,e[1]+ny*s*1.4); g,f=m(g),m(f)
        def bras(h=h,g=g,f=f): membre(h,g,1.6,1.4,manche); membre(g,((f[0]*3+g[0])/4,(f[1]*3+g[1])/4),1.4,1.2,manche); boule(f[0],f[1],1.2,peau)
        morceaux.append((max(g[1],f[1])+(2 if p['face'] and f[1]<4 and abs(f[0])<5 else 0),bras))
    def tronc():
        membre(b,e,2.7,3.1,manche)
        c=[((b[0]*.75+e[0]*.25)+nx*k,(b[1]*.75+e[1]*.25)+ny*k) for k in(-1,0,1)]
        for q in c: px[round(CX+q[0]),round(CY+q[1])]=rgb('#5a3218')                                          # le ceinturon
        px[round(CX+c[1][0]),round(CY+c[1][1])]=rgb('#e0b040')
        if p.get('sac') and sp.sac: q=((b[0]*.3+e[0]*.7),(b[1]*.3+e[1]*.7)-1); d.rectangle([CX+q[0]-1,CY+q[1]-1,CX+q[0]+1,CY+q[1]+1],fill=rgb('#8a6038')); d.line([CX+q[0]-1,CY+q[1]-1,CX+q[0]+1,CY+q[1]-1],fill=rgb('#c8b48c'))
        if sorte=='cuirasse':                      # la plaque reste sur lui
            q=((b[0]*.35+e[0]*.65),(b[1]*.35+e[1]*.65)); boule(q[0],q[1],3.4,['#5c6874','#97a5b2','#f4f8fa'],.9)
        col={'grenadier':'#8a5ac8','mitrailleur':'#34b8b0'}.get(sorte)
        if col:                                    # son foulard, sa couleur
            for k in(-1,0,1): px[round(CX+e[0]+nx*k+tx*1.4),round(CY+e[1]+ny*k+ty*1.4)]=rgb(col)
    morceaux.append((max(b[1],e[1]),tronc))
    chef={'adrian':('#48648a','#6a88b0','#a4bcd8'),'stahl':('#4a5442','#6e7a62','#a4b094'),'kepi':('#8e2224','#c83a2c','#e8664a'),'pique':('#22202a','#33303c','#66647a'),'masque':('#22202a','#33303c','#66647a'),'heaume':('#5c6874','#97a5b2','#dfe8ee')}.get(sp.tete,(sp.xyz[2],sp.xyz[0],sp.xyz[1]))
    def tete():
        if p['face']:
            boule(t[0],t[1],3,['#3a261a','#4a2e20','#5e3a22'],.95); s=1 if t[0]>=e[0] else -1; boule(t[0]-s*.5,t[1]+.9,2.9,peau,.85); X,Y=round(CX+t[0]-s*.6),round(CY+t[1]+.6)
            for a in(-1,1): px[X+a,Y]=rgb('#6e4434')                                                               # les yeux fermés
            if sp.mous:
                for a in(-1,0,1): px[X+a,Y+1]=rgb('#5e3a22')
        else: boule(t[0],t[1],3.1,chef,.88); boule(t[0]-tx*2,t[1]-ty*1.9,1.1,peau)
    morceaux.append((99,tete))
    for _,f in sorted(morceaux,key=lambda q:q[0]): f(); cerner()
    if 'casque' in p and p['face']:
        q=m(p['casque']); boule(q[0],q[1],2.6,chef,.72); X,Y=round(CX+q[0]),round(CY+q[1])
        for a in(-1,0,1): px[X+a,Y+1]=rgb('#22141c')
        cerner()
    return im,CX,CY+3
