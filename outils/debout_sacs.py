# Les sacs de sable jetés au bord des emplacements : chaque sac est un volume mou, éclairé au pixel, qui s'affaisse sous son poids.
# Demande de Jérôme : organiques, dessinés, plusieurs sortes, on sent qu'ils pèsent lourd. Essai seul : python3 outils/debout_sacs.py planche.png
import math,random,sys
from PIL import Image
JUTE=('#4a3220','#7a5a36','#a5814e','#c9a76c','#e8cf98');GRIS=('#3c3626','#665d42','#8e845f','#b3a97e','#d6cda4');BRUN=('#3e2616','#6a4527','#94673b','#b98c56','#dcb67c')
hx=lambda c,a=255:tuple(int(c[i:i+2],16) for i in(1,3,5))+(a,)
NOIR=hx('#22121a')
def toile(w=40,h=34): return Image.new('RGBA',(w,h),(0,0,0,0))
def champ(genre,L,H,g,plie=0):
    """Hauteur du sac au point (u, v), 0 dehors. u : la longueur ; v : vers le bas. Le ventre s'étale au sol, le dessus s'affaisse."""
    R=random.Random(g);a,b,c=[R.uniform(0,6.3) for _ in range(3)];creux=R.uniform(.06,.16)
    def col(t,w):                                                             # le col : étranglé par la ficelle, puis la toile s'évase. t : distance au sac
        if not -1.2<=t<=3.9: return 0
        l=1.5 if t<1 else 1.5+(t-1)*.62
        return .5+.3*math.sin(w*2.4+c)-.12*w if abs(w)<=l else 0
    def f(u,v):
        q=col(-u-L+.4,v-plie) if genre=='couche' else col(-v-H+.4,u) if genre=='debout' else 0
        x=u/L;v-=plie*x*x;x/=1+.09*v/H if genre!='debout' else 1;v=v-H*creux*math.cos(x*2.6)*(v<0)                               # le dos plie au milieu
        bord=1+.05*math.sin(x*5+a)+.04*math.sin(v*1.3+b);x/=bord;y=v/(H*(1.0 if v<0 else .92));n=2.1 if v<0 else 3.6
        if genre=='debout': x*=1+.34*max(0,-v/H)**1.6;n=2.2 if v<0 else 4
        d=abs(x)**2.35+abs(y)**n
        if d>=1: return q
        z=(1-d)**.55
        if genre=='couche': z+=.13*math.sin(math.atan2(v,u+L*1.05)*13+c)*max(0,1-(u+L)/(L*1.1))+.05*math.sin(u*1.1+v*.5+a)   # les plis partent du col
        elif genre=='debout': z+=.15*math.sin(u*1.7+c)*max(0,-v/H+.1)
        elif genre=='bout': r=math.hypot(x,y);z+=.12*math.sin(math.atan2(y,x)*7+c)*max(0,1-r*1.2)
        return max(z,.02,q*.8)
    return f
def sac(im,X,Y,genre='couche',L=8,H=4.6,inc=0,T=JUTE,g=0,miroir=0,plie=0):
    """X, Y : le milieu du sac, posé au sol en Y+H. inc : son inclinaison."""
    p=im.load();f=champ(genre,L,H,g,plie);ca,sa=math.cos(inc),math.sin(inc);m=-1 if miroir else 1;dedans={}
    loc=lambda x,y:(((x-X)*ca+(y-Y)*sa)*m,-(x-X)*sa+(y-Y)*ca)
    for y in range(im.height):
        for x in range(im.width):
            u,v=loc(x,y);z=f(u,v)
            if z<=0: continue
            e=.7;gx=f(*loc(x+e,y))-f(*loc(x-e,y));gy=f(*loc(x,y+e))-f(*loc(x,y-e))
            l=.52+.95*gx*.8+1.05*gy*.8+(z-.6)*.34-.16*max(0,v/H)               # lumière en haut à gauche ; le dessous reste dans l'ombre
            l+=(.045 if (x+y*2)%4==0 else -.03 if (x*2+y)%5==0 else 0)            # la toile
            dedans[(x,y)]=T[max(0,min(4,int(l*5)))]
    for(x,y) in dedans:                                                     # le cerne : sombre partout, plus doux en haut
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            q=(x+dx,y+dy)
            if q not in dedans and 0<=q[0]<im.width and 0<=q[1]<im.height: p[q]=NOIR
    for q,c in dedans.items(): p[q]=hx(c)
    def pt(u,v,c):
        u*=m;x,y=round(X+u*ca-v*sa),round(Y+u*sa+v*ca)
        if 0<=x<im.width and 0<=y<im.height: p[x,y]=hx(c) if isinstance(c,str) else c
    if genre=='couche':                                                     # la ficelle, et la couture du fond
        for v in(-1,0,1): pt(-L-.1,v+plie,'#5a2f1c')
        for i in(-2,0,2): pt(L*.7,i*H*.27+plie*.5,T[1])
    elif genre=='debout':
        for u in(-1,0,1): pt(u,-H-.1,'#5a2f1c')
    elif genre=='bout':
        pt(0,0,'#5a2f1c');pt(-1,-1,T[4]);pt(1,1,T[0]);pt(1,0,'#3a1c12');pt(0,-1,T[3])
def ombre(im,X,Y,l,h):                                                       # le poids : une ombre serrée, plus noire au contact
    o=toile(*im.size);p=o.load()
    for y in range(o.height):
        for x in range(o.width):
            d=((x-X)/l)**2+((y-Y)/h)**2
            if d<1: p[x,y]=(30,14,20,150 if d<.55 else 80)
    o.alpha_composite(im);im.paste(o)
def sable(im,X,Y,n,g,T=('#8a6238','#b98d54','#dcb87c')):                       # ce qui s'échappe d'un sac crevé
    R=random.Random(g);p=im.load()
    for i in range(n):
        a=R.random();x,y=round(X+a*9+R.uniform(-1,1)),round(Y+R.uniform(-1.4,1.4)*(1.3-a))
        if 0<=x<im.width and 0<=y<im.height: p[x,y]=hx(T[R.randrange(3)])
def tas(v):
    im=toile();s=lambda *a,**k:sac(im,*a,**k)
    if v==0: s(24,17,'couche',7.4,4.6,.12,GRIS,3,1,1);s(14,22,'couche',7.6,5,-.06,JUTE,1);o=(19,26,15,3.6)          # deux sacs jetés l'un contre l'autre
    elif v==1: s(24,17,'debout',5.4,7.4,.12,BRUN,5);s(14,22,'couche',7.4,4.8,.04,JUTE,2);o=(19,26,14,3.4)       # l'un debout, l'autre couché devant
    elif v==2: s(12,22,'couche',7,4.8,0,JUTE,4);s(27,22,'bout',5.6,5,0,GRIS,6);s(20,14.4,'couche',8.4,4.4,.04,BRUN,8,1,1.8);o=(20,26.4,17,3.6)   # trois sacs en tas
    elif v==3: sable(im,22,25,46,2);s(15,21,'couche',7.8,4.6,.08,BRUN,7);sable(im,20,24,16,5);o=(17,25,12,3.2)  # un sac crevé, le sable coule
    else: s(26,20,'bout',5.4,5,0,JUTE,9);s(15,22,'couche',7.6,4.8,-.1,GRIS,11);o=(20,26,15,3.4)
    ombre(im,*o);return im,20,24
def ajouter(A): A['sacs_place']=[tas(v) for v in range(5)]
if __name__=='__main__':
    P=Image.new('RGBA',(40*5,34),(92,138,48,255))
    for v in range(5): P.alpha_composite(tas(v)[0],(v*40,0))
    P.resize((P.width*8,P.height*8),0).save(sys.argv[1])
