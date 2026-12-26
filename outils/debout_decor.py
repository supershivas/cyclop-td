# Le décor debout. Chaque arbre et chaque objet a plusieurs variantes, et quatre images par variante : tout bouge un peu.
import math,random
from PIL import Image,ImageDraw,ImageChops
from debout_outils import *
VERTS=(46,40,24,255)
def balance(im,ox,oy,f,k=1.6,bas=8):               # le vent penche le haut, le pied ne bouge pas
    s=[0,1,0,-1][f]
    if not s: return im,ox,oy
    o=Image.new('RGBA',im.size,(0,0,0,0)); H=max(1,oy-bas)
    for y in range(im.height):
        t=max(0,(H-y)/H); o.paste(im.crop((0,y,im.width,y+1)),(round(s*k*t**1.3),y))
    return o,ox,oy
def houppe(d,L,T,cx,cy,rx,ry,R,taille=2.2):        # touffes de feuilles : L points, plus sombres en bas à droite
    for x,y in sorted(L,key=lambda t:-(t[0]-cx)*.6-(t[1]-cy)):
        v=(-(x-cx)/rx*.55-(y-cy)/ry*.85)+R.random()*.55; i=max(0,min(4,int(1.55+v*1.9))); d.ellipse([x-taille,y-taille*.7,x+taille*.75,y+taille*.6],fill=rgb(T[i]))
        if R.random()<.6: d.point((x-1,y-1),fill=rgb(T[min(4,i+1)]))
def boule(d,cx,cy,rx,ry,T,R,dens=1.0,taille=2.2):
    L=[]
    for _ in range(int(rx*ry*dens)): a,r=R.random()*6.3,R.random()**.5; L.append((cx+math.cos(a)*r*rx,cy+math.sin(a)*r*ry))
    for x,y in L: d.ellipse([x-taille-1.2,y-taille,x+taille+1,y+taille],fill=rgb(T[0]))
    houppe(d,L,T,cx,cy,rx,ry,R,taille)
def tronc(d,x,y,h,w0,w1,E,R,noeuds=0,pli=0):       # fût qui s'évase au pied
    for j in range(h):
        k=j/h; w=w0+(w1-w0)*min(1,k*1.3)+(1.8*(1-k*5) if k<.2 else 0); X=x+pli*math.sin(k*2.2)*4
        for i in range(int(-w),int(w)+1): c=E[2] if i<-w*.4 else E[0] if i>w*.35 else E[1]; d.point((X+i,y-j),fill=rgb(E[0] if R.random()<.12 else c))
    for _ in range(noeuds): Y=y-4-R.random()*h*.6; d.ellipse([x-1,Y-1,x+1,Y+1],fill=rgb('#1c1414'))
def branches(d,x,y,a,l,w,E,R,n,ouv,tombe=0,out=None):
    x2,y2=x+math.cos(a)*l,y-math.sin(a)*l; d.line([(x,y),(x2,y2)],fill=rgb(E[1]),width=max(1,round(w)))
    if w>1.6: d.line([(x-w*.3,y),(x2-w*.2,y2)],fill=rgb(E[2]))
    if out is not None: out.append((x2,y2))
    if n:
        for k in range(R.choice((2,2,3))): branches(d,x2,y2,a+R.uniform(-ouv,ouv)+(k-.5)*ouv*.8-tombe*math.cos(a)*.3,l*R.uniform(.58,.82),w*.62,E,R,n-1,ouv,tombe,out)
EC={'brun':('#3a261a','#66462e','#8e6844'),'gris':('#4a4844','#78746c','#a49e92'),'blanc':('#a8a8a4','#e4e2da','#ffffff'),'roux':('#6a3420','#a45a34','#d08850'),'tachete':('#7a7258','#b4aa88','#dcd4b4'),'noir':('#120e10','#241c1e','#40343a'),'mort':('#4a4240','#7a706a','#a89c92')}
ETE=['#22401e','#35602a','#4c8236','#72a646','#a6cc66']
ESS={ # couleurs du feuillage : été, automne ; écorce
 'chene':(['#24381a','#3c5624','#567830','#7a9a40','#a8c05c'],['#4a2412','#7a3e18','#a85c20','#cc842e','#ecb452'],'brun'),
 'hetre':(['#2a4a22','#42702e','#60963c','#8aba50','#bcdc7a'],['#5a2410','#943c14','#c45e1c','#e48a30','#fabc5c'],'gris'),
 'bouleau':(['#4a6a2a','#6a8e36','#92b448','#bcd468','#e2ee9c'],['#8a6418','#b88a20','#dcb034','#f2d05a','#fcec98'],'blanc'),
 'peuplier':(['#3e4a22','#5c6a2c','#7c8a38','#a4a848','#c8c464'],['#7a5418','#a87820','#d09c30','#ecc050','#fae088'],'gris'),
 'saule':(['#46603a','#648248','#86a45a','#aac274','#d0dc9c'],['#6a6424','#94882e','#bca840','#dcc862','#f4e698'],'brun'),
 'platane':(['#2e4c26','#466c32','#648c40','#8cb056','#bad27c'],['#6a3c1a','#966024','#bc8432','#dcac50','#f2d080'],'tachete'),
 'pommier':(['#2c4a22','#44682c','#628a3a','#8aae4e','#b8d272'],['#5c3a18','#8a5c22','#b48432','#d4ac4c','#eed080'],'brun'),
 'sapin':(['#0e2a26','#1a4034','#285a42','#3e7852','#66a070'],None,'brun'),
 'pin':(['#1c3a2a','#2c543a','#40704a','#5e9260','#8cb482'],None,'roux')}
def feuille(e,etat,g,auto=0,neige=0):              # rend une image, sans vent
    E=ESS[e]; T=E[1] if auto and E[1] else E[0]; w=EC[E[2]]; R=random.Random(hash_(e+etat)+g*17); im=Image.new('RGBA',(110,120),(0,0,0,0)); d=ImageDraw.Draw(im); x,y=55,112
    if etat in('mort','brule'):
        N=EC['noir'] if etat=='brule' else EC['mort'] if e!='bouleau' else EC['blanc']; k=.78 if etat=='brule' else 1
        if e in('sapin','pin'):
            h=int((52 if e=='sapin' else 56)*k); tronc(d,x,y,h,3,1,N,R)
            if e=='sapin':
                for j in range(8,h,4):
                    l=(h-j)*.34*R.uniform(.4,1.1)
                    for s in(-1,1):
                        if R.random()<.85: d.line([(x,y-j),(x+s*l,y-j+l*.45)],fill=rgb(N[1 if s<0 else 0]))
            else:
                for _ in range(5): a=R.uniform(.2,.9); s=R.choice((-1,1)); branches(d,x,y-h+R.randint(0,16),1.57-s*a,R.uniform(8,13),2,N,R,1,.6)
        else:
            H={'chene':18,'hetre':24,'bouleau':28,'peuplier':22,'saule':14,'platane':20,'pommier':11}[e]; H=int(H*k); L0={'chene':14,'hetre':13,'bouleau':10,'peuplier':14,'saule':12,'platane':13,'pommier':9}[e]*k; ouv={'chene':.75,'hetre':.5,'bouleau':.5,'peuplier':.24,'saule':.7,'platane':.6,'pommier':.8}[e]
            tronc(d,x,y,H,{'chene':5,'saule':6}.get(e,3.4),{'chene':4,'saule':5}.get(e,2.2),N,R,1)
            for a in((1.9,1.2) if e=='peuplier' else(2.3,1.57,.85)): branches(d,x,y-H+1,a+R.uniform(-.12,.12),L0,3.4 if e in('chene','saule','platane') else 2.4,N,R,2 if etat=='brule' else 3,ouv,.8 if e in('saule','bouleau') else 0)
            if e=='bouleau' and etat=='mort': [d.line([(x-2,y-j),(x-1+R.randint(0,2),y-j)],fill=rgb('#2a2426')) for j in range(4,H,4)]
        if etat=='brule':
            for _ in range(26): a=R.random()*6.3; r=R.random()**.5*12; d.point((x+math.cos(a)*r,y+math.sin(a)*r*.3),fill=rgb(R.choice(('#3a3236','#6a6066','#1c1618'))))
        return im,x,y
    J={'jeune':.52,'adulte':1,'vieux':1.18}[etat]; vieux=etat=='vieux'; S=lambda v:v*J
    if etat=='jeune': T=T[1:]+[T[4]]
    if e=='sapin':
        h=int(S(64)); tronc(d,x,y,int(S(12))+3,S(3),S(2.4),w,R); n=int(5+J*3); base=y-S(9)
        for i in range(n):
            k=i/n; W_=S(21)*(1-k)**.85+2; Y=base-k*(h-S(9)); H_=S(13)*(1-k*.35)
            if vieux and i in(1,3) and g%2==0: W_*=.62
            for q in range(int(W_*H_*.8)):
                u=R.uniform(-1,1); t=R.random(); 
                if abs(u)>1-t*.92+.06: pass
                X=x+u*W_*(1-t); YY=Y-t*H_+abs(u)*S(3.4); v=-u*.6-(.5-t)*-.8; c=T[max(0,min(4,int(1.7+v*1.6+R.random()*.6-(.9 if t<.14 else 0))))]
                if neige and t>.12 and u<.7 and R.random()<.62: c=R.choice(('#ffffff','#e8f0fa','#c4d4e8'))
                d.line([(X,YY),(X+(1 if u>0 else -1)*1.4,YY+1.4)],fill=rgb(c))
        d.line([(x,y-h-3),(x,y-h+2)],fill=rgb(T[3]))
    elif e=='pin':
        h=int(S(46)); pli=R.choice((-1,1))*(1 if vieux else .5); tronc(d,x,y,h,S(3.4),S(2),w,R,0,pli); X=x+pli*math.sin(2.2)*4
        for s,dy,l in((-1,8,12),(1,3,13),(-1,-2,8)): d.line([(X,y-h+dy),(X+s*S(l),y-h+dy-S(7))],fill=rgb(w[0 if s>0 else 1]),width=2)
        for a,b,rx,ry in((-13,-4,12,5),(13,-7,12,5.4),(0,-14,15,6.6))+(((-6,-22,9,4),) if vieux else ()): boule(d,X+S(a),y-h+S(b),S(rx),S(ry),T,R,1.3,1.8)
    elif e=='bouleau':
        h=int(S(50)); tronc(d,x,y,h,S(2.2),1,w,R,0,.25*R.choice((-1,1)))
        for j in range(3,h-2,4): d.line([(x-2+R.randint(0,1),y-j),(x+R.randint(0,1),y-j)],fill=rgb('#2a2426'))
        for i in range(int(7+J*6)): a=R.uniform(-1,1); t=R.random(); cx=x+a*S(14)*(1-t*.45); cy=y-S(26)-t*S(34); d.line([(x,cy+S(6)),(cx,cy)],fill=rgb('#c8c4ba')); boule(d,cx,cy,S(6.4),S(4.6),T,R,.85,1.5); [d.line([(cx+q,cy+3),(cx+q,cy+3+R.randint(2,6))],fill=rgb(T[R.randint(1,3)])) for q in(-3,0,3)]
    elif e=='peuplier':
        tronc(d,x,y,int(S(14)),S(3),S(2),w,R)
        for i in range(9): k=i/8; W_=S(9.6)*math.sin(.42+k*2.5); boule(d,x+R.uniform(-1,1),y-S(13)-k*S(56),max(2,W_),S(6.4),T,R,1.25,1.8)
        for _ in range(int(40*J)): X=x+R.uniform(-1,1)*S(8); Y=y-S(16)-R.random()*S(52); d.line([(X,Y),(X-.6*(1 if X>x else -1),Y-4)],fill=rgb(T[R.randint(1,4)]))
    elif e=='saule':
        h=int(S(20)); tronc(d,x,y,h,S(5.4),S(4.6),w,R,2 if vieux else 1,.3)
        for i in range(5): a=.5+i*.55; d.line([(x,y-h),(x+math.cos(a)*S(14),y-h-math.sin(a)*S(14))],fill=rgb(w[1]),width=2)
        boule(d,x,y-h-S(14),S(20),S(10),T,R,.9,2)
        for i in sorted(range(int(46*J)+6),key=lambda _:R.random()):
            u=R.uniform(-1,1); X=x+u*S(22); Y=y-h-S(20)+u*u*S(12); L=S(R.uniform(16,32)); c=T[max(0,min(4,int(2.2-u*1.1+R.uniform(-1,1))))]
            for q in range(int(L)): d.point((X+u*q*.16+math.sin(q*.5+i)*.5,min(Y+q,y-3)),fill=rgb(c))
    else:
        P={'chene':(22,5,[(-15,-10,13,10),(14,-9,14,10),(-8,-20,13,10),(9,-22,13,10),(0,-13,15,11),(-1,-29,10,7)]),'hetre':(24,3.4,[(0,-8,15,10),(-6,-18,13,11),(6,-20,13,11),(0,-32,11,10),(0,-42,6,6)]),'platane':(26,3.6,[(-9,-9,12,9),(10,-10,12,9),(0,-18,17,11),(-5,-28,10,7),(7,-27,10,7)]),'pommier':(11,3,[(-8,-7,9,7),(8,-7,9,7),(0,-13,11,7.4)])}[e]
        h=int(S(P[0])); tronc(d,x,y,h+3,S(P[1])*(1.25 if vieux else 1),S(P[1])*.7,w,R,2 if vieux else 0,.3 if e=='pommier' else 0)
        if e=='platane': [d.ellipse([x-2+R.randint(-1,2),y-j-1,x+R.randint(0,2),y-j+1],fill=rgb(R.choice(('#8e8a60','#e8e0c0','#6e6a4e')))) for j in range(3,h,4)]
        for s in(-1,1): d.line([(x,y-h+2),(x+s*S(9),y-h-S(9))],fill=rgb(w[1]),width=max(1,round(S(2))))
        for i,(a,b,rx,ry) in enumerate(P[2]):
            if vieux and i==(g%2): branches(d,x+S(a)*.5,y-h+S(b)*.5,1.57-(1 if a>0 else -1)*.7,S(9),2,EC['mort'],R,1,.6); continue
            boule(d,x+S(a),y-h+S(b),S(rx),S(ry),T,R,1.0,2.1 if J>.6 else 1.6)
        if e=='pommier' and etat!='jeune': [d.ellipse([X-1,Y-1,X,Y],fill=rgb('#d83a2c')) for X,Y in((x+R.uniform(-1,1)*S(12),y-h-S(9)+R.uniform(-1,1)*S(7)) for _ in range(10))]
        if vieux: d.ellipse([x-1.6,y-h*.55-2,x+1.6,y-h*.55+2],fill=rgb('#1c1414'))
    if etat=='jeune' and e not in('sapin','pin'): d.line([(x+4,y),(x+4,y-14)],fill=rgb('#a87848')); d.line([(x,y-10),(x+4,y-10)],fill=rgb('#d8c8a0'))
    return im,x,y
hash_=lambda s:sum(ord(c)*(i*7+3) for i,c in enumerate(s))
def arbre(e,etat,g,f,auto=0,neige=0,cache={}):
    k=(e,etat,g,auto,neige)
    if k not in cache: cache[k]=feuille(*k[:3],auto=auto,neige=neige)
    im,x,y=cache[k]; o,x,y=balance(im,x,y,f,{'jeune':1.2,'mort':.8,'brule':.5}.get(etat,1.7)*(1.5 if e in('bouleau','peuplier','saule') else .8 if e in('chene','sapin') else 1)); o=o.copy() if o is im else o
    if etat=='brule':
        d=ImageDraw.Draw(o); R=random.Random(g+5); I=o.load(); q=[(i,j) for j in range(20,112) for i in range(110) if I[i,j][3]]; R.shuffle(q)
        for n,(i,j) in enumerate(q[:16]): d.point((i,j),fill=rgb(('#ff7a22','#ffc050','#c8401c','#5a2418')[(n+f)%4]))
    elif etat not in('mort',) and not neige:
        I=o.load(); R=random.Random(f*31+g); T=ESS[e][1] if auto and ESS[e][1] else ESS[e][0]
        for _ in range(14):                           # quelques feuilles prennent la lumière
            i,j=R.randint(20,90),R.randint(12,90)
            if I[i,j][3] and I[i,j][:3] in(rgb(T[2])[:3],rgb(T[3])[:3]): I[i,j]=rgb(T[4])
    return cerne(o,VERTS if etat!='brule' else INK),x,y
ETATS=['jeune','adulte','vieux','mort','brule']
# ---- les objets : quatre images chacun. eclat : un reflet passe ; herbe : une touffe au vent ; flotte : ça monte et descend
def eclat(d,pts,f,c='#ffffff'): x,y=pts[f%len(pts)] if f<len(pts) else (None,None); x is not None and (d.point((x,y),fill=rgb(c)),d.point((x-1,y),fill=rgb(c)),d.point((x,y-1),fill=rgb(c)),d.point((x+1,y),fill=rgb(c)),d.point((x,y+1),fill=rgb(c)))
def brins(d,x,y,f,T,n=5,h=6,g=0):
    R=random.Random(g)
    for i in range(n): X=x+i*2-n+R.randint(0,1); l=h-abs(i-n/2)+R.randint(0,2); d.line([(X,y),(X+[0,1,1,0][(f+i)%4],y-l)],fill=rgb(R.choice(T)))
HB=['#5c7a34','#7c9a44','#a4bc60'];SEC=['#a88a4a','#c8aa62','#8a7038']
def toile(w=64,h=60,ox=32,oy=48): p=Pt(w,h,ox,oy); return p
def fin(p): return p.im,p.ox,p.oy
ROC=('#5a5a62','#8a8a90','#b8b8ba');GIV=('#8a96a6','#b8c4d0','#eef4fa');BE=('#6a6e74','#9a9ea2','#c8cacc')
def D_(p): return ImageDraw.Draw(p.im)
def meule(g,f):
    p=toile(); J=('#a87a2a','#d8a840','#f4d470'); p.poly([(-15,0),(-14,-14),(-9,-24),(0,-31),(9,-24),(14,-14),(15,0)],J,omb=3,lum=2); d=D_(p); R=random.Random(g)
    for _ in range(60): x=R.uniform(-13,13); y=-R.uniform(1,26-abs(x)*1.2); d.line([(32+x,48+y),(32+x+R.choice((-1,1)),48+y+3)],fill=rgb(R.choice(J)))
    p.lig([(0,-29),(0,-36)],1.6,BO); [d.line([(32+x,48-1),(32+x+(1 if (f+i)%4<2 else 0)*(1 if x>0 else -1),44)],fill=rgb('#f4d470')) for i,x in enumerate((-17,-15,15,17))]; return fin(p)
def rocher(g,f,N=0):
    p=toile(); C=GIV if N else ROC; R=random.Random(g+3); w=[13,9,17][g%3]; h=[13,9,17][g%3]; p.poly([(-w,0),(-w+2,-h*.6),(-w*.3,-h),(w*.4,-h*.86),(w,-h*.3),(w-1,0)],C,omb=3,lum=2); d=D_(p); d.line([(32-w*.3,48-h),(32,48-h*.4),(32+w*.5,48-3)],fill=rgb(C[0])); [d.point((32+R.uniform(-w,w)*.8,48-R.uniform(1,h*.7)),fill=rgb('#6a7a3c' if not N else '#ffffff')) for _ in range(14)]; brins(d,32-w,49,f,HB if not N else ['#c4d0dc','#ffffff'],4,6,g); return fin(p)
def buisson(g,f,T=None): T=T or ESS['chene'][0]; im=Image.new('RGBA',(40,34),(0,0,0,0)); d=ImageDraw.Draw(im); R=random.Random(g); boule(d,20,21,10+g*1.5,7,T,R,1.4,1.7); o=balance(im,20,30,f,1.2,2); return cerne(o[0],VERTS),20,30
def souche(g,f): p=toile(40,34,20,26); p.poly([(-6,0),(-5,-7),(5,-7),(7,0)],('#4a3020','#7a5434','#a07850'),omb=2); p.ell(0,-7,5,2.4,('#a07850','#d0a870','#ecd0a0')); p.ell(0,-7,2,1,('#a07850',)*3,ink=0); d=D_(p); brins(d,28,27,f,HB,3,5,g); (d.line([(24,14),(29,9+g%2)],fill=rgb('#7a5434'),width=2) if g%2 else None); return fin(p)
def croix_b(g,f): p=toile(30,40,14,34); C=BO; p.lig([(0,0),(0,-21)],2.6,C); p.lig([(-6,-15),(6,-15)],2.6,C); d=D_(p); s=[0,1,2,1][f]; [d.line([(15,20+i),(19+s+(i&1),20+i+s*.3)],fill=rgb('#c83a2c' if g%2 else '#4a74c0')) for i in range(3)]; d.ellipse([6,33,22,36],fill=rgb('#6a4a2c')); p2=toile(30,40,14,34); return fin(p)
def fanion(g,f): p=toile(34,40,8,34); C=[('#a02a20','#e04434','#ff8a70'),('#c8a020','#f4d040','#fff0a0')][g%2]; p.lig([(0,0),(0,-24)],1.6,BO); s=[0,1,2,1][f]; p.poly([(1,-24),(12,-22+s*.8-1),(14-s*.6,-18+s),(1,-15)],C); return fin(p)
def fusil(g,f): p=toile(28,40,14,34); p.lig([(0,0),(0,-12)],1.6,BO); p.lig([(0,0),(0,-4)],1.2,FER); p.ell(0,-13,3.6,2.6,[('#4a5c7a','#7a90b0','#a8bcd4'),('#50584a','#7c8670','#a4ae94')][g%2]); p.lig([(-4,-11),(4,-11)],1.2,('#4a5c7a','#7a90b0','#a8bcd4') if not g%2 else('#50584a','#7c8670','#a4ae94')); d=D_(p); d.point((12+f%2,21),fill=rgb('#e8f0f4')); brins(d,15,35,f,HB,3,4,g); return fin(p)
def casque(g,f): p=toile(24,20,12,14); C=[('#4a5c7a','#7a90b0','#a8bcd4'),('#50584a','#7c8670','#a4ae94')][g%2]; p.ell(0,-2,3.6,2.6,C); p.lig([(-4,0),(4,0)],1.2,C); d=D_(p); d.point((10+f%2,10),fill=rgb('#e8f0f4')); return fin(p)
def sacs(g,f):
    p=toile(28,60,13,46)
    for i in range(7):
        for j in range(3): p.ell((j&1)*1.4,-30+i*5-j*3.4+2,4.6,3,SACS)
    d=D_(p); s=[0,1,2,1][f]; g%2 and [d.line([(16,14+i),(20+s,15+i)],fill=rgb('#c8b088')) for i in range(3)]; return p.im,13,30
def reverbere(g,f): p=toile(34,60,14,52); p.lig([(0,0),(0,-34)],2.2,NO); p.poly([(-4,1),(-2,-5),(2,-5),(4,1)],NO); p.lig([(0,-34),(6,-37)],1.6,NO); on=(g%2==0) and f!=2; p.poly([(3,-36),(9,-36),(8,-44),(4,-44)],('#c88a30','#ffd860','#fff6c0') if on else('#4a4a52','#6a6a74','#8a8a94')); p.lig([(3,-45),(9,-45)],1.4,NO); return fin(p)
def tas(C,g,f,extra=None,n=6):
    p=toile(30,24,15,16); R=random.Random(g*7+1)
    for _ in range(n): x,y=R.uniform(-9,9),R.uniform(-3,3); s=R.uniform(2,4); p.poly([(x-s,y),(x-s*.5,y-s),(x+s*.7,y-s*.8),(x+s,y+.5)],C)
    d=D_(p); extra and extra(d,g,f); return fin(p)
fumet=lambda d,g,f:[d.point((15+math.sin(i*.9+f*1.6)*1.6,9-i),fill=(120,116,120,150)) for i in range(5)] if g%2==0 else eclat(d,[(12,11)],f,'#fff4d8')
def debris(g,f): p=toile(34,28,17,20); R=random.Random(g); [p.lig([(R.uniform(-11,0),R.uniform(-3,2)),(R.uniform(2,12),R.uniform(-9,0))],1.8,BO) for _ in range(3)]; p.poly([(-5,1),(-3,-5),(3,-4),(5,1)],ROC); fumet(D_(p),g,f); return fin(p)
def brique(g,f): return tas([('#6a2c20','#a84a34','#d0745a'),('#7a3a28','#b85a40','#dc8468')][g%2],g,f,fumet if g==0 else None,5)
def craie(g,f): return tas(('#a8a0a8','#dcd4d4','#ffffff'),g,f,lambda d,g,f:eclat(d,[(13,10)],f),4)
def cendre(g,f): p=tas(('#1c1618','#3a3034','#5a4e52'),g,f,lambda d,g,f:[d.point((10+i*3,12+(i*5+g)%4),fill=rgb(('#ff7a22','#ffc050','#c8401c','#3a2018')[(i+f)%4])) for i in range(4)],4); return p
def douilles(g,f): p=toile(26,20,13,14); [p.lig([(x,y),(x+5,y-1.4)],2.2,('#8a5c18','#d8a838','#fbe08a')) for x,y in((-8,-3),(-2,0),(1,-5),(-7,2))]; eclat(D_(p),[(10,9),(17,11)],f); return fin(p)
def flaque(g,f): im=Image.new('RGBA',(34,20),(0,0,0,0)); d=ImageDraw.Draw(im); w=[14,10,12,8][g%4]; d.ellipse([17-w,5,17+w,15],fill=(34,40,46,200)); d.ellipse([17-w+2,6,17+w-3,13],fill=(74,88,98,200)); r=[2,4,6,8][f]; d.ellipse([15-r,10-r*.4,15+r,10+r*.4],outline=(190,204,210,[230,170,110,50][f])); return im,17,10
def feuilles(g,f): im=Image.new('RGBA',(22,14),(0,0,0,0)); d=ImageDraw.Draw(im); R=random.Random(g); [d.rectangle([(X:=3+R.randint(0,14)+(1 if (i+f)%4==0 else 0)),(Y:=2+R.randint(0,9)),X+1,Y],fill=rgb(R.choice(('#c85a1c','#e89034','#a83c18','#f0b850')))) for i in range(6)]; return im,11,8
def herbes(T,h=8,n=7,fl=None,cr=None):
    def q(g,f):
        im=Image.new('RGBA',(26,28),(0,0,0,0)); d=ImageDraw.Draw(im); R=random.Random(g*13+h)
        for i in range(n):
            x=6+R.randint(0,13); y=20+R.randint(-2,3); l=h+R.randint(-2,3); k=R.choice((-1,0,1))+[0,1,1,0][(f+i)%4]; d.line([(x,y),(x+k,y-l)],fill=rgb(R.choice(T)))
            if cr: d.line([(x+k,y-l),(x+k,y-l+3)],fill=rgb(cr))
            if fl and i%2: d.rectangle([x+k-1,y-l-1,x+k,y-l],fill=rgb(fl)); d.point((x+k-1,y-l-1),fill=rgb('#ffffff' if fl=='#f0a8c0' else fl))
        return im,13,20
    return q
def givre(g,f):                                    # une touffe basse, couchée par le gel : rien qui ressemble à de la pluie
    im=Image.new('RGBA',(20,14),(0,0,0,0)); d=ImageDraw.Draw(im); R=random.Random(g)
    for i in range(6): x=5+i*2; l=R.randint(2,4); k=1 if i>2 else -1; d.line([(x,10),(x+k*l*.7+(1 if (f+i)%4==1 else 0),10-l)],fill=rgb(R.choice(('#7e90a4','#a4b4c4','#c4d0dc'))))
    d.line([(4,11),(16,11)],fill=rgb('#8c9cae')); f==g%4 and d.point((9,7),fill=rgb('#ffffff')); return im,10,10
def fougere(g,f):
    im=Image.new('RGBA',(30,24),(0,0,0,0)); d=ImageDraw.Draw(im); C=['#2a5a50','#3e7a66','#62a084']; s=[0,1,1,0][f]
    for i,a in enumerate((2.7,2.2,1.57,.95,.45)):
        for t in range(9): x=15+math.cos(a)*t*1.2+s*(t>5); y=18-math.sin(a)*t*1.25+t*t*.07; d.point((x,y),fill=rgb(C[2])); t%2 and (d.point((x-1,y+1),fill=rgb(C[1])),d.point((x+1,y+1),fill=rgb(C[0])))
    return cerne(im,(12,30,30,255)),15,19
def nenuphar(g,f): im=Image.new('RGBA',(28,18),(0,0,0,0)); d=ImageDraw.Draw(im); y=[0,0,1,1][f]; d.ellipse([3,6+y,16,12+y],fill=rgb('#2c5a34')); d.ellipse([4,6+y,14,10+y],fill=rgb('#4c8a48')); d.line([(9,9+y),(15,7+y)],fill=rgb('#24464a')); d.ellipse([14,9+y,23,14+y],fill=rgb('#3a7040')); (d.ellipse([7,3+y,11,7+y],fill=rgb('#f0c0d4')),d.point((9,4+y),fill=rgb('#fff0a0'))) if g%2==0 else None; d.arc([1,4,25,16],20+f*40,70+f*40,fill=(220,236,240,120)); return im,13,10
def piquet(g,f): p=toile(26,28,12,22); [p.lig([(x,0),(x,-9-(g+i)%3)],1.8,BO) for i,x in enumerate((-7,0,7))]; d=D_(p); [d.point((5+i,22-6+math.sin(i*.45+f*.8)*1.1),fill=rgb('#a8b4bc')) for i in range(15)]; return fin(p)
def barque(g,f):
    b=[0,0,1,1][f]; p=toile(70,44,35,26+b); p.poly([(-26,-6),(-20,4),(19,4),(27,-7)],BO,omb=2); p.poly([(-23,-6),(-18,-9),(18,-9),(24,-7),(18,-3),(-18,-3)],('#3a2418','#4e3222','#6a4830')); [p.lig([(x,-8),(x,-4)],2,BO) for x in(-9,5)]; p.lig([(-4,-7),(-17,-15)],1.4,BO) if g%2 else p.lig([(3,-6),(20,-13)],1.4,BO); d=D_(p); d.arc([4,22,66,36],10+f*8,170-f*8,fill=(220,236,240,150)); return p.im,35,26
def peniche(g,f):
    b=[0,0,1,1][f]; p=toile(80,112,40,96+b); C=('#22343c','#3a5660','#5c7c86'); p.poly([(-13,-2),(-14,-70),(0,-84),(14,-70),(13,-2),(9,6),(-9,6)],C,omb=2); p.poly([(-10,-8),(-10,-66),(0,-78),(10,-66),(10,-8)],('#6a4a30','#94704a','#b8946a'),omb=2); [p.lig([(-8,y),(8,y)],1,('#5a3e28',)*3,ink=0) for y in range(-64,-24,6)]; p.poly([(-7,-4),(-7,-20),(7,-20),(7,-4)],('#b8b0a0','#e8e0cc','#fffaf0'),omb=2); p.poly([(-9,-19),(-7,-25),(7,-25),(9,-19)],('#8a2a20','#c84434','#e87a64')); p.poly([(-4,-8),(-4,-14),(-1,-14),(-1,-8)],('#22344a','#5a90b0','#a8dcf0'),ink=0);p.poly([(1,-8),(1,-14),(4,-14),(4,-8)],('#22344a','#5a90b0','#a8dcf0'),ink=0); s=[0,1,2,1][f]; p.lig([(0,-66),(0,-94)],1.6,BO); p.poly([(1,-94),(9,-92+s*.7),(9,-86+s*.7),(1,-87)],('#263c6a','#3a5a94','#5f84bc')); return p.im,40,60
def coquillage(g,f): p=toile(18,14,9,9); [(p.ell(0,-2,4,3,('#c89a80','#f0ccb0','#fff4e4')),[D_(p).line([(9,9),(9+x,5)],fill=rgb('#c89a80')) for x in(-2,0,2)]) if g%3==0 else p.lig([(-4,0),(4,-2)],2.4,('#a8a0b0','#e0d8e4','#ffffff')) if g%3==1 else [p.lig([(0,-1),(math.cos(a)*4,-1+math.sin(a)*3)],1.6,('#c8562a','#f08a4a','#ffc08a')) for a in(0,1.26,2.5,3.8,5)]]; eclat(D_(p),[(8,5)],f); return fin(p)
def bois_flotte(g,f): p=toile(34,20,17,14); C=('#7a6a58','#b0a08a','#dcd0bc'); p.lig([(-11,0),(10,-3)],3,C); p.lig([(1,-2),(7,-8)],1.6,C); brins(D_(p),9,15,f,['#8aa06a','#b0bc84'],3,5,g); return fin(p)
def bloc_beton(g,f): p=toile(56,48,28,38); p.poly([(-16,0),(-17,-12),(-3,-20),(15,-15),(18,-2),(12,2)],BE,omb=3,lum=2); p.poly([(-17,-12),(-3,-20),(15,-15),(2,-8)],('#b8bcc0','#d8dadc','#f4f6f8'),ink=0); d=D_(p); [d.line([(28+x,38-14),(28+x+q,38-24+abs(q))],fill=rgb('#8a4a2c'),width=1) for x,q in((-4,-3),(2,1),(8,4))]; d.line([(18,30),(24,26),(26,34)],fill=rgb('#6a6e74')); eclat(d,[(14,24)],f); return fin(p)
def tourelle_fort(g,f): p=toile(76,60,38,46); p.ell(0,-2,30,13,BE,omb=3,lum=2); p.poly([(-19,-4),(-18,-13),(18,-13),(19,-4)],FER,omb=2); p.ell(0,-14,18,8,('#4a5260','#7a8694','#acb8c4'),omb=3,lum=2); a=[0,1,2,1][f]; p.lig([(6,-10),(28,-13-a*.4)],3.4,FER); p.lig([(6,-6),(28,-8-a*.4)],3.4,FER); d=D_(p); [d.point((38+math.cos(k*.52)*14,31+math.sin(k*.52)*5.6),fill=rgb('#dce4ec')) for k in range(12)]; p.ell(-4,-17,4,2,NO); return fin(p)
def foyer(g,f):
    p=toile(34,44,17,36); [p.lig([(-8,0),(7,-4)],2.4,EC['noir']),p.lig([(8,0),(-6,-5)],2.4,EC['noir'])]; d=D_(p); R=random.Random(f*5+g)
    for c,k in(('#c8401c',1),('#ff8a2a',.7),('#ffe07a',.4)):
        for x in range(-6,7,2): h=(16-abs(x)*1.6)*k*R.uniform(.7,1.2); d.polygon([(17+x-2,34),(17+x+2,34),(17+x+R.uniform(-2,2),34-h)],fill=rgb(c))
    return fin(p)
def epave_canon(g,f): p=toile(64,48,32,36); p.lig([(-22,2),(4,-8)],2.6,CAN); p.lig([(-2,-10),(22,-3)],4.4,FER,omb=2); p.ell(2,-6,9,9,BO,omb=2); p.ell(2,-6,6,6,('#2a1810','#3a2416','#4a3020'),ink=0); [p.lig([(2,-6),(2+math.cos(a)*8,-6+math.sin(a)*8)],1.2,BO,ink=0) for a in(.3,1.5,2.7,4.2)]; p.poly([(5,-22),(13,-18),(12,-6),(6,-8)],CAN); d=D_(p); brins(d,16,37,f,SEC,5,7,g); brins(d,46,38,f,SEC,4,6,g+1); return fin(p)
def epave_char(g,f):
    from debout_engins import Engin,train,PRIS,croix_
    s=Engin(76,72,38,42,.5+g*.7); [train(s,-24,24,v,v+7,12,0,7,('#241c1a','#44342c','#5e4a3c')) for v in(-13,6)]; s.caisse(-20,16,-7,7,4,14,('#33261e','#5a4434','#7c6048'),3,4,0,None,None,4); im,ox,oy=s.fin(); d=ImageDraw.Draw(im); [d.ellipse([ox-4+math.sin(i*1.1+f*1.57)*2-i*.5,oy-18-i*5,ox+1+math.sin(i*1.1+f*1.57)*2+i*.5,oy-13-i*5],fill=(60,54,58,190-i*34)) for i in range(4)]; return im,ox,oy
def puits(g,f): p=toile(44,52,22,42); [p.lig([(x,-4),(x,-24)],2.2,BO) for x in(-9,9)]; p.ell(0,-2,12,6,ROC,omb=2); p.ell(0,-6,11,5,('#2a2a32','#1c1c24','#2a2a32')); p.poly([(-14,-23),(0,-34),(14,-23)],('#7a3428','#a84e38','#cc7450'),omb=2); s=[0,1,2,1][f]; p.lig([(0,-24),(s-1,-14)],.8,('#d8c8a0',)*3,ink=0); p.poly([(s-4,-14),(s+2,-14),(s+1,-9),(s-3,-9)],BO); return fin(p)

OBJ={'meule':(meule,2),'rocher':(rocher,3),'buisson':(buisson,3),'souche':(souche,2),'croix':(croix_b,2),'fanion':(fanion,2),'fusil':(fusil,2),'casque':(casque,2),'sacs':(sacs,2),'reverbere':(reverbere,2),'debris':(debris,4),'brique':(brique,4),'craie':(craie,4),'cendre':(cendre,4),'douilles':(douilles,1),'flaque':(flaque,4),'feuille':(feuilles,4),'fougere':(fougere,2),'nenuphar':(nenuphar,2),'piquet':(piquet,3),'barque':(barque,2),'peniche':(peniche,1),'coquillage':(coquillage,3),'bois_flotte':(bois_flotte,2),'bloc_beton':(bloc_beton,2),'tourelle':(tourelle_fort,1),'feu':(foyer,1),'canon':(epave_canon,1),'char':(epave_char,2),'puits':(puits,1),
 'touffe':(herbes(HB,8),4),'epi':(herbes(['#c88a2c','#e0a63e'],9,7,None,'#f6cc6c'),4),'pavot':(herbes(['#5c7a34','#7c9a44'],8,6,'#e03424'),4),'bleuet':(herbes(['#5c7a34','#7c9a44'],8,6,'#4a78e0'),4),'givre':(givre,4),'roseau':(herbes(['#5a7a48','#7c9a58','#a0b870'],14,8,None,'#7a4a28'),4),'oyat':(herbes(['#8a9a5c','#b0b878','#d4d49c'],10,9),4)}
PLAT={'debris','brique','craie','cendre','douilles','flaque','feuille','nenuphar','coquillage','casque','touffe','epi','pavot','bleuet','givre'}
