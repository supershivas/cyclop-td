# Le camp et la tranchée : tentes, caisses, parapet de sacs. Demande de Jérôme : mieux que des boîtes et des rondins.
# Tout est peint au pixel, lumière en haut à gauche ; la toile a du ventre et des plis, le bois a ses planches, ses clous et ses poignées de corde.
import math,random
from PIL import Image
from debout_sacs import sac,ombre,toile,JUTE,GRIS,BRUN,hx,NOIR
TOILE=('#5e5440','#8a7c5c','#b5a67e','#d9cca4','#f3ead0');KAKI=('#3c4028','#5a5e3a','#7c8050','#a0a26c','#c6c694')
BOIS=('#3c2416','#66401f','#8e6030','#b48446','#d8b070');FER=('#2c323c','#5a6470','#98a4b0')
def cerner(im):
    s=im.copy().load();p=im.load();w,h=im.size
    for y in range(h):
        for x in range(w):
            if s[x,y][3]<90 and any(0<=x+a<w and 0<=y+b<h and s[x+a,y+b][3]>=200 for a,b in((1,0),(-1,0),(0,1),(0,-1))): p[x,y]=NOIR
    return im
def dedans(pts,x,y):
    k=False;j=len(pts)-1
    for i in range(len(pts)):
        (a,b),(c,d)=pts[i],pts[j]
        if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a: k=not k
        j=i
    return k
def pan(im,pts,T,l,pli=0,phase=0,creux=0,grain=1):          # un pan de toile : l, sa lumière ; pli, le pas des plis ; creux, l'ombre qui descend
    p=im.load();y0=min(q[1] for q in pts);y1=max(q[1] for q in pts)
    for y in range(max(0,int(y0)),min(im.height,int(y1)+2)):
        for x in range(im.width):
            if not dedans(pts,x+.5,y+.5): continue
            t=(y-y0)/max(1,y1-y0);v=l+creux*(t-.4)+(.13*math.sin(x/pli+phase+t*1.7) if pli else 0)+(.05 if grain and (x+y*2)%4==0 else -.04 if grain and (x*2+y)%5==0 else 0)
            p[x,y]=hx(T[max(0,min(4,int(v*5)))])
def trait(im,a,b,c):
    p=im.load();n=max(1,int(max(abs(a[0]-b[0]),abs(a[1]-b[1]))))
    for i in range(n+1):
        x,y=round(a[0]+(b[0]-a[0])*i/n),round(a[1]+(b[1]-a[1])*i/n)
        if 0<=x<im.width and 0<=y<im.height: p[x,y]=hx(c)
def pts(im,l,c):
    p=im.load()
    for x,y in l:
        if 0<=x<im.width and 0<=y<im.height: p[x,y]=hx(c)
def coeur(im,x,y): pts(im,[(x+i,y+j) for j,l in enumerate(('.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...')) for i,c in enumerate(l) if c=='X'],'#d83a34');pts(im,[(x+1,y+1),(x+2,y+1)],'#f08a78')
def corde(im,a,b):
    trait(im,a,b,'#c8b48c');pts(im,[(round(b[0]),round(b[1])),(round(b[0]),round(b[1])+1)],'#5a3a24');pts(im,[(round(b[0]),round(b[1])-1)],'#8e6030')
def tente(v):
    im=toile(76,58)
    if v==0:                                                  # le poste de secours : une grande tente à faîtage, un pan relevé, une lanterne dedans
        f=[(16,48),(27,15),(36,50)];c=[(27,15)]+[(27+i*3.4,15-2.2*math.sin(i/10*3.14)*-1-(i*.12)) for i in range(1,10)]+[(61,14),(70,44)]+[(70-i*3.4,44+i*.6+1.2*math.sin(i*1.4)) for i in range(1,10)]+[(36,50)]
        pan(im,c,TOILE,.66,2.6,.4,-.34);pan(im,f,TOILE,.86,2.2,1,-.2)
        pan(im,[(22,49),(27,24),(31,50)],('#1c1210','#2a1a14','#4a2c18','#8a5620','#e0a848'),.5,0,0,-.2,0);pts(im,[(26,38),(27,38),(26,39),(27,39)],'#ffe9a0');pts(im,[(26,37),(25,38),(28,39),(27,40)],'#ffb648')
        pan(im,[(27,24),(31,50),(36,50),(30,30)],TOILE,.55,1.4,2,-.2)                             # le pan relevé
        coeur(im,45,24);pan(im,[(56,35),(63,34),(64,40),(58,41)],TOILE,.42,0,0,0);trait(im,(27,15),(61,14),'#fffbe8')
        cerner(im);trait(im,(27,14),(27,8),'#66401f');trait(im,(61,13),(61,9),'#66401f');corde(im,(27,16),(9,46));corde(im,(61,15),(74,47));corde(im,(48,17),(50,10)) if 0 else None;o=(44,49,31,5)
    elif v==1:                                                # une marabout : ronde, un mât au milieu, une jupe
        c=[(38,7)]+[(38+math.sin(a)*24*(1+.02*math.sin(a*9)),40+math.cos(a)*6) for a in[1.57-i*.314 for i in range(11)]]
        pan(im,c,KAKI,.6,0,0,0);p=im.load()
        for y in range(im.height):
            for x in range(im.width):
                if p[x,y][3]:
                    t=max(.02,(y-7)/33);u=(x-38)/(24*t+1);l=.6-u*.42+.14*math.sin(math.asin(max(-1,min(1,u)))*9)+(.05 if (x+y*2)%4==0 else 0);p[x,y]=hx(KAKI[max(0,min(4,int(l*5)))])
        pan(im,[(14,40),(62,40)]+[(38+math.sin(a)*24,48+math.cos(a)*5) for a in[1.57-i*.314 for i in range(11)]],KAKI,.4,1.7,0,-.2)
        c2=[(14+i*4.8,40+5.5*math.sin(i/10*3.14)) for i in range(11)]
        for i,(a,b) in enumerate(c2): pts(im,[(round(a),round(b)),(round(a)+1,round(b)),(round(a)+2,round(b)+(1 if i<5 else 0))],KAKI[4])
        pan(im,[(33,52),(37,28),(43,52)],('#1c1a12',)*5,.5,0,0,0,0);pan(im,[(33,52),(37,28),(31,51)],KAKI,.8,0);cerner(im);trait(im,(38,6),(38,2),'#66401f');corde(im,(16,41),(6,50));corde(im,(60,41),(70,50));o=(40,51,29,5)
    else:                                                     # une petite canadienne basse, et le linge qui sèche
        pan(im,[(20,50),(28,30),(56,29),(64,47)],KAKI,.62,2.4,1,-.3);pan(im,[(20,50),(28,30),(38,51)],KAKI,.86,2,0,-.2);pan(im,[(25,50),(28,36),(33,51)],('#1c1a12',)*5,.5,0,0,0,0);pan(im,[(46,36),(52,35),(53,41),(47,42)],TOILE,.5,0);cerner(im);corde(im,(28,30),(14,48));corde(im,(56,29),(71,46));o=(43,50,27,4)
    ombre(im,*o);return im,38,50
def boite(im,x,y,l,h,pr,T=BOIS,fer=1,marque=0):               # une caisse de face : le devant, puis le couvercle qui fuit vers le haut
    p=im.load()
    for j in range(h):
        for i in range(l):
            k=2 if j%4!=3 else 1
            if j%4==0:k=3
            if (i*7+(j//4)*5)%11==0 and j%4!=3:k=1
            if i==0:k=min(4,k+1)
            if i>=l-2:k=max(0,k-1)
            p[x+i,y+j]=hx(T[k])
    for j in range(pr):
        for i in range(l): k=4 if (i+j)%7 else 3; p[x+i,y-pr+j]=hx(T[3 if i%5==4 else k])
    for i in range(l): p[x+i,y]=hx(T[1])
    if fer:
        for a in(x+1,x+l-3):
            for j in range(-pr,h): p[a,y+j]=hx(FER[2] if j<0 else FER[1]);p[a+1,y+j]=hx(FER[1] if j<0 else FER[0])
            pts(im,[(a,y+2),(a,y+h-2)],'#dfe8ee')
    m=x+l//2
    if marque==1: pts(im,[(m-2,y+3),(m-1,y+2),(m,y+2),(m+1,y+3),(m-2,y+4),(m+1,y+4)],'#d8c08a');pts(im,[(m-1,y+4),(m,y+4)],'#8a6a3a')   # la poignée de corde
    if marque==2: pts(im,[(m-1,y+2),(m,y+2),(m-1,y+3),(m,y+3),(m-1,y+4),(m,y+4)],'#2a1a14')
def caisse(v):
    im=toile(40,38)
    if v==0: boite(im,11,20,16,10,6,marque=1);cerner(im);o=(20,30,12,3)                                          # une caisse de munitions, cerclée
    elif v==1: boite(im,7,21,14,9,5,marque=1);boite(im,21,23,12,7,5,('#33381f','#565c34','#7a8048','#a0a464','#c8c890'),0,2);boite(im,11,10,14,8,5,marque=2);cerner(im);o=(20,30,15,3)   # une pile
    elif v==2:                                                                                                  # ouverte : les obus dans la paille
        boite(im,9,21,20,9,8,marque=1);p=im.load()
        for j in range(6):
            for i in range(16): p[11+i,14+j]=hx('#5a3a1c' if (i*3+j*5)%4 else '#d8b050')
        for i in range(4): pts(im,[(12+i*4,14+j) for j in range(1,5)],'#c08a38');pts(im,[(13+i*4,14+j) for j in range(1,5)],'#f0d080');pts(im,[(12+i*4,13),(13+i*4,13)],'#98a4b0')
        cerner(im);boite(im,24,10,3,3,0,fer=0) if 0 else None;o=(20,30,14,3)
    else: boite(im,10,20,18,10,6,('#33381f','#565c34','#7a8048','#a0a464','#c8c890'),1,1);pts(im,[(16+i,17) for i in range(6)],'#f3ead0');cerner(im);o=(20,30,13,3)   # une malle peinte
    ombre(im,*o);return im,19,29
def colis(v,f):                                               # la caisse bonus : rouge et or, une étoile ou un cœur, un reflet qui passe
    im=toile(34,36);T=('#5a1018','#8c1c22','#c0302c','#e0503c','#f8907a') if v==0 else ('#1c3a2a','#2a5a3c','#3a8050','#5aa868','#94d898')
    boite(im,8,18,18,11,7,T,0,0);p=im.load();OR=('#8a5a14','#d89a2c','#ffd860','#fff6c0')
    for y in range(11,29):
        for a in(8,25): p[a,y]=hx(OR[2] if a==8 else OR[1])
    for x in range(8,26): p[x,11]=hx(OR[3]);p[x,18]=hx(OR[1]);p[x,28]=hx(OR[0]);p[x,17]=hx(OR[2])
    if v: pts(im,[(x+i,20+j) for x in(14,) for j,l in enumerate(('X.X.X'.replace('.X.','X.X'),'XXXXX','.XXX.','..X..')) for i,c in enumerate(l) if c=='X'],'#ff5a6a')
    else: pts(im,[(12+i,20+j) for j,l in enumerate(('....X....','XXXXXXXXX','..XXXXX..','..XXXXX..','.XX...XX.')) for i,c in enumerate(l) if c=='X'],OR[2]);pts(im,[(16,21),(15,22)],OR[3])
    r=8+f*7
    for y in range(12,28):
        x=r-(y-12)//2+4
        for i in(0,1):
            if 9<=x+i<25: c=p[x+i,y];p[x+i,y]=tuple(min(255,q+70) for q in c[:3])+(255,)
    cerner(im);ombre(im,17,28,12,3);return im,17,27
def parapet(v):                                               # la tranchée monte à l'écran : les sacs se posent en travers, le plus loin d'abord, en quinconce
    im=toile(44,78);R=random.Random(40+v);T=[JUTE,GRIS,JUTE,BRUN];L=[]
    for c in(0,1):                                            # deux rangs décalés, le second posé plus haut sur le premier
        y=11+c*4+R.uniform(-1,1)
        while y<67: L.append((y,c));y+=R.uniform(6,7.2)
    for y,c in sorted(L): sac(im,(17,24)[c]+R.uniform(-1.2,1.2),y-c*1.5,'bout' if R.random()<.45 else 'couche',R.uniform(4,4.8),R.uniform(3.5,4.1),R.uniform(-.2,.2),T[R.randrange(4)],R.randrange(99),c==1,R.uniform(0,.8))
    ombre(im,22,42,11,36);return im,17,42
def manche(k,f):                                              # la manche à air du saillant : k de 0 (vent vers la gauche) à 6 (vers la droite), 3 pendue ; f, elle claque
    im=toile(84,64);p=im.load();cx,by=42,58;force=(k-3)/3;d=1 if force>=0 else -1
    for y in range(12,by+1):
        for i,c in enumerate(BOIS[1:4][::-1]): p[cx-1+i,y]=hx(c)
    for x in range(cx-2,cx+3): p[x,11]=hx(FER[2])
    for i in range(-5,6): p[cx+i,by+1-abs(i)//3]=hx(BOIS[1])
    ROUGE=('#7a1420','#b8222c','#e04038','#ff7a62');CREME=('#a89878','#d8caa4','#f6ecd0','#fffdf4');L=32
    a=(1-abs(force))*1.45;x,y=float(cx+d*2),14.
    for s in range(L):
        u=s/L;b=a+.16*math.sin(s*.34-f*math.pi/2)*(.3+u)*(1 if abs(force)>.2 else .4);x+=math.cos(b)*d;y+=math.sin(b);r=5.2-u*2.6;T=ROUGE if s//7%2==0 else CREME
        for j in range(-12,13):
            w=j*.5
            if abs(w)>r: continue
            X=round(x-math.sin(b)*w*d);Y=round(y+math.cos(b)*w);t=-w/r
            if 0<=X<84 and 0<=Y<64: p[X,Y]=hx(T[3] if t>.55 else T[2] if t>0 else T[1] if t>-.6 else T[0])
    cerner(im);ombre(im,cx+3,by+1,9,3);return im,cx,by
def ajouter(A,VAR,vent):                                   # la toile respire à peine ; les caisses et les sacs, eux, ne bougent pas
    vent('tente',[tente(v) for v in range(3)])
    for n,f,k in(('caisse',caisse,4),('sacs',parapet,3)): A[n]=[s for v in range(k) for s in [f(v)]*4];VAR[n]=k
    A['colis']=[colis(v,f) for v in(0,1) for f in range(4)];VAR['colis']=2
    A['manche_air']=[manche(k,f) for k in range(7) for f in range(4)]
if __name__=='__main__':
    P=Image.new('RGBA',(76*4,58+38+78),(92,138,48,255))
    for v in range(3): P.alpha_composite(tente(v)[0],(v*76,0));P.alpha_composite(parapet(v)[0],(v*46,96))
    for v in range(4): P.alpha_composite(caisse(v)[0],(v*44,58))
    P.resize((P.width*5,P.height*5),0).save(__import__('sys').argv[1])
