# Les six événements de la 0.41.0, au pixel : meules, tunnel, rochers, camion, mine. Noms en v_, appelé par make_debout.py
import math,random
from PIL import Image,ImageDraw
from debout_outils import INK,rgb,cerne,Sol,NO,FER
from debout_ouvrages import AC,teinte
JA=['#5e3a16','#8e5e20','#bd8a30','#dcb048','#f2d272','#fff0b0']; NO_=['#120c10','#201619','#33242a','#4a3638','#6a4c46']; BO=['#3a2418','#5a3a22','#7e5430','#a27444','#c4965e']
RO=['#3a3638','#565254','#74706e','#94908a','#b4b0a4','#d6d2c2']; TE=['#241c22','#3e3030','#5e4840','#7e6250','#a08068','#c4a486']; HE=['#6e4a22','#9a6c2c','#c08c3c']
KA=('#3a4430','#5e6c48','#8a9868'); BQ=('#7a4c14','#d09030','#ffe08a'); RG=('#7a1c18','#d8382a','#ff8a6a'); PL=('#5a3a22','#8a6038','#b88a58')
def meule(e):                               # 0 entière, 1 qui brûle, 2 la perche et la carcasse noire, 3 un tas de cendre
    W,H=66,70; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(4); cx,by=33,60; ht=[46,40,24,9][e]; C=JA if e==0 else NO_
    if e<3: d.line([(cx,by-ht-9),(cx,by-6)],fill=rgb(BO[2] if e==0 else NO_[1]),width=3); d.line([(cx-1,by-ht-9),(cx-1,by-6)],fill=rgb(BO[4] if e==0 else NO_[3]))
    def lar(h): u=h/ht; return (24+3*math.sin(min(1,u*2.2)*math.pi)) if u<.34 else 25*max(0,1-((u-.34)/.66)**1.7)
    if e==3: lar=lambda h:27*max(0,1-(h/ht)**1.4)
    for h in range(ht+1):
        w=lar(h)+(R.uniform(-1.2,1.2) if e in(1,2) else 0)
        for x in range(-int(w),int(w)+1):
            u=x/max(1,w); v=3.3-u*1.35-abs(u)**3*.9+(.7 if h>ht*.36 else -.2)-(1.1 if abs(h-ht*.34)<1.2 else 0)+R.choice((-.7,0,0,0,.6))-(.9 if h<3 else 0)
            if e==0 and (x*3+h*7)%11<2: v-=.8                # les brins peignés vers le bas
            if e: v=v*.72-.3
            c=rgb(teinte(C,v))
            if e==1 and R.random()<.2+.25*(1-h/ht): c=rgb(teinte(JA,v-1.4))
            if e in(1,2) and R.random()<.07: c=rgb(R.choice(('#ff8a2a','#ffc850','#d8401c')))
            if e==3 and R.random()<.06: c=rgb(R.choice(('#ff8a2a','#c8401c')))
            d.point((cx+x,by-h),fill=c)
    if e==0:
        for k in range(3):                  # trois liens de corde
            h=[13,24,34][k]; w=lar(h); [d.point((cx+x,by-h+int(3*(1-(x/w)**2))),fill=rgb('#7a5220')) for x in range(-int(w),int(w)+1)]
        for x in range(-28,29,2): l=R.randint(2,5); d.line([(cx+x,by+R.randint(-1,2)),(cx+x+R.randint(-1,1),by-l)],fill=rgb(R.choice(JA[2:5])))
        d.line([(cx+25,by+1),(cx+17,by-30)],fill=rgb(BO[1]),width=2); d.line([(cx+24,by+1),(cx+16,by-30)],fill=rgb(BO[3]))   # l'échelle posée contre
        d.line([(cx+31,by-1),(cx+22,by-32)],fill=rgb(BO[1]),width=2); d.line([(cx+30,by-1),(cx+21,by-32)],fill=rgb(BO[3]))
        for j in range(6): y=by-3-j*5; x=cx+23.4-j*1.35; d.line([(x,y),(x+5,y-1)],fill=rgb(BO[4]))
    return cerne(im),(cx,by-3)
def roc(r,g,n=16):                          # un rocher à facettes, qui roule vraiment vers nous
    Rn=random.Random(g); P=[]
    while len(P)<17:
        q=[Rn.gauss(0,1) for _ in range(3)]; l=math.sqrt(sum(a*a for a in q)); q=[a/l for a in q]
        if all(sum(a*b for a,b in zip(q,o[0]))<.8 for o in P): P.append((q,Rn.uniform(.86,1.0),Rn.uniform(-.5,.4)))
    out=[]; m=r+4; L=(-.48,-.74,.47)
    for f in range(n):
        t=-f/n*2*math.pi; ct,st=math.cos(t),math.sin(t); im=Image.new('RGBA',(2*m+1,2*m+1)); Q=[((x,y*ct-z*st,y*st+z*ct),k,c) for (x,y,z),k,c in P]
        for Y in range(-r-1,r+2):
            for X in range(-r-1,r+2):       # le polyèdre : l'intersection de dix-sept plans, vue de face
                z=9e9; zmin=-9e9; b=None
                for (nx,ny,nz),k,c in Q:
                    q=k*r-(nx*X+ny*Y)
                    if abs(nz)<1e-6:
                        if q<0: z=-9e9
                        continue
                    if nz>0:
                        if q/nz<z: z=q/nz; b=((nx,ny,nz),c)
                    else: zmin=max(zmin,q/nz)
                if b is None or z<zmin: continue
                (nx,ny,nz),c=b; v=2.55+2.35*(nx*L[0]+ny*L[1]+nz*L[2])+c
                y0,z0=Y*ct+z*st,-Y*st+z*ct; s=math.sin(X*1.7+y0*.9)*math.sin(y0*1.9-z0*1.3+g)
                if s>.78: v-=.8
                k=rgb(teinte(RO,v))
                if y0<-r*.72 and s>.05: k=rgb(teinte(['#4a4a28','#66683a','#868a4c','#a6a864','#c0c07c'],v-.6))    # une plaque de mousse qui tourne avec lui
                im.putpixel((X+m,Y+m),k)
        out.append((cerne(im),(m,m+r-2)))
    return out
SOLC=['#472a17','#653d20','#84542c','#934516','#b4601f','#cd7f2f','#e39a48']; RCC=['#2c1a14','#4d4641','#6a615a','#877c72','#a89c8e','#c9bdac']
def falaise():                              # une croupe qui s'est effondrée : rien au-dessus (le vrai sol se voit), la roche, puis l'éboulis qui se perd dans l'herbe
    W,H=176,104; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(31); mid=88
    bosse=lambda x:max(0,1-abs((x-mid)/80)**2.3)
    haut=lambda x:44-7*bosse(x)+2.2*math.sin(x/9)+1.3*math.sin(x/3.7+1); bas=lambda x:haut(x)+3+(40+4*math.sin(x/12+.6))*bosse(x)**.75
    # la roche : de grands pans fendus de biais, puis des facettes de toutes tailles à l'intérieur ; aucune rangée
    def semis(n,mn,sx,sy,inc):
        P=[]
        for _ in range(n*30):
            x,y=R.uniform(-8,W+8),R.uniform(24,100)
            if all(math.hypot((x-a)/sx,(y-b)/sy)>mn for a,b,*_ in P): P.append((x,y,R.uniform(-1,1),R.uniform(0,6.28)))
            if len(P)>=n: break
        def pres(x,y):
            m=[(9e9,0),(9e9,0)]
            for i,(a,b,_,_) in enumerate(P):
                dx,dy=x-a,y-b; q=math.hypot((dx+dy*inc)/sx,(dy-dx*inc*.3)/sy)
                if q<m[0][0]: m=[(q,i),m[0]]
                elif q<m[1][0]: m[1]=(q,i)
            return m[0][1],m[1][0]-m[0][0]
        return P,pres
    A_,gros=semis(11,1.0,17,26,.35); B_,petit=semis(120,.8,7,9,-.3)
    for x in range(2,W-2):
        a,b=haut(x),bas(x)
        if b-a<4: continue
        contre=math.sin(x/17+.8)+.45*math.sin(x/7.1)                 # des contreforts : un côté au jour, l'autre à l'ombre
        for y in range(int(a),int(b)):
            i,di=gros(x+2*math.sin(y/5),y); j,dj=petit(x,y); ga=A_[i]; pb=B_[j]
            v=3.1+ga[2]*.7+contre*.62+pb[2]*.85-(y-a)/(b-a)*.75+((x-pb[0])*math.cos(pb[3])+(y-pb[1])*math.sin(pb[3]))*.07
            if dj<.13 and pb[2]<.2: v-=.55
            if di<.075: v-=1.9*(1-di/.09)                             # les grandes fentes
            elif di<.16 and x<ga[0]: v+=.8                            # l'arête qui prend la lumière
            if (x*7+y*13)%11<3: v+=.35
            if y-a<5: v-=1.6*(1-(y-a)/5)                              # l'ombre de la lèvre
            d.point((x,y),fill=rgb(teinte(RCC,max(.3,v))))
    # la lèvre : la prairie rousse déborde, irrégulière, avec des racines
    for x in range(1,W-1):
        a=haut(x); k=bosse(x); l=int(3+3*k*(.5+.5*math.sin(x*.9)*math.sin(x*.31+2))+R.random()*3)
        if bas(x)-a<4: continue
        for j in range(-2,l): d.point((x,int(a)+j),fill=rgb(teinte(SOLC,(5.4 if j<0 else 4.6)-j*.7+R.choice((-.6,0,0,.5)))))
        if R.random()<.14 and k>.4: n=R.randint(5,13); q=x; [ (d.point((q,int(a)+l+j),fill=rgb('#2c1a14' if j%2 else '#472a17')),) for j in range(n) if not (j%3==0 and (q:=q+R.choice((-1,0,1)))is None)]
        if R.random()<.22: h=R.randint(2,5); d.line([(x,int(a)-1),(x+R.randint(-1,2),int(a)-1-h)],fill=rgb(R.choice(('#cd7f2f','#b4601f','#e39a48','#84542c'))))
    # des touffes et de la mousse sur les ressauts
    for _ in range(26):
        x=R.randint(16,W-17); a,b=haut(x),bas(x)
        if b-a<18: continue
        y=int(R.uniform(a+9,b-5))
        for j in range(R.randint(3,7)): d.point((x+j,y+(j%2)),fill=rgb(R.choice(('#6a6a38','#868a4c','#b4601f','#84542c'))))
        if R.random()<.5: [d.line([(x+j*2,y),(x+j*2+R.randint(-1,1),y-R.randint(2,5))],fill=rgb(R.choice(('#868a4c','#a6a864','#cd7f2f')))) for j in range(3)]
    # l'éboulis : l'ombre tramée au pied, puis des pierres de plus en plus rares
    for x in range(3,W-3):
        k=bosse(x); b=bas(x)
        for j in range(int(9*k)+2):
            if (x+int(b)+j)%2==0 or j<3*k: 
                if int(b)+j<H: im.putpixel((x,int(b)+j),(44,26,20,int(200*(1-j/(9*k+3)))))
    P=[]
    for _ in range(74): x=R.gauss(mid,42); k=bosse(x); u=R.random()**1.6; P.append((bas(x)-3+u*17*(k+.15),x,(1.2+R.random()**2.2*7*(k+.15))*(1-u*.4)))
    for y,x,r in sorted(P):
        if not 6<x<W-7 or y>H-4 or bosse(x)<.05: continue
        n=R.randint(5,7); pts=[(x+math.cos((i+R.uniform(-.3,.3))/n*6.283)*r*R.uniform(.7,1.05),y-r*.4+math.sin((i+R.uniform(-.3,.3))/n*6.283)*r*.72*R.uniform(.7,1.05)) for i in range(n)]
        if r<1.8: d.point((x,y),fill=rgb(RCC[3])); d.point((x+1,y),fill=rgb(RCC[1])); continue
        d.polygon([(a,b+1) for a,b in pts],fill=rgb(RCC[0]),outline=rgb(RCC[0])); d.polygon(pts,fill=rgb(RCC[2]),outline=rgb(RCC[1])); c=(x-r*.1,y-r*.35)
        d.polygon([c]+sorted(pts,key=lambda p:p[0]+p[1]*1.4)[:3],fill=rgb(RCC[4])); r>4 and d.line([c,(x+r*.3,y+r*.1)],fill=rgb(RCC[1]))
        if R.random()<.3: [d.line([(x+r+j,y),(x+r+j+R.randint(-1,1),y-R.randint(2,5))],fill=rgb(R.choice(('#868a4c','#cd7f2f','#84542c')))) for j in range(3)]
    return im,(mid,90)
def etais(e):                               # deux troncs couchés et leurs pieux : ils retiennent les rochers au bord. 0 tenus, 1 ils craquent, 2 cassés
    W,H=130,46; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(5)
    def tronc(x0,y0,x1,y1,w):
        L=max(abs(x1-x0),abs(y1-y0))
        for i in range(int(L)+1):
            x=x0+(x1-x0)*i/L; y=y0+(y1-y0)*i/L; q=.5*math.sin(i*.35+x0)
            for j in range(w):
                c=BO[max(0,min(4,int(4-j*4/w+q+(.8 if (i*5+j*3)%13==0 else 0)-(1.2 if (i*3+j*7)%17==0 else 0))))]
                d.point((x,y+j) if abs(x1-x0)>abs(y1-y0) else (x+j,y),fill=rgb(c))
        if abs(x1-x0)>abs(y1-y0): d.ellipse([x1-2,y1,x1+2,y1+w-1],fill=rgb('#d8b07a')); d.point((x1,y1+w//2),fill=rgb(BO[1]))
    if e<2:
        tronc(8,17+e,118,20-e,6); tronc(20,10,104,12+e*2,5)
        im=cerne(im); d=ImageDraw.Draw(im); p2=Image.new('RGBA',(W,H)); d0=d; d=ImageDraw.Draw(p2)
        for i,x in enumerate((22,45,66,88,108)): k=(i%2*2-1)*e*2; tronc(x+k,4+i%3,x-2,36+i%2*3,4); d.point((x+k+1,4+i%3-1),fill=rgb(BO[4]))
        im.alpha_composite(cerne(p2)); d=ImageDraw.Draw(im)
        for x in(22,66,108): [d.line([(x-3,17+q*2),(x+5,18+q*2)],fill=rgb('#d8c698' if q%2==0 else '#8e7a58')) for q in range(3)]   # la corde
        if e:
            for x in(35,57,79): d.line([(x,15),(x+3,18),(x,21),(x+4,26)],fill=rgb('#fff0c8')); d.line([(x+1,15),(x+4,18),(x+1,21)],fill=INK)
    else:
        for i,(x,l) in enumerate(((22,9),(45,5),(88,8),(108,4))): tronc(x,36-l-12,x-2,37,4); [d.line([(x+j,24-l),(x+j,24-l-R.randint(1,5))],fill=rgb(BO[4])) for j in range(4)]
        im=cerne(im)
    return im,(65,34)
def trappe(e):                              # la sortie du tunnel : 0 la terre se fend, 1 le trou étayé
    W,H=62,46; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(3); cx,cy=31,30
    for a in range(0,360,3):
        A=math.radians(a); q=R.uniform(.86,1.08); x,y=cx+25*q*math.cos(A),cy+11*q*math.sin(A); r=R.uniform(2.4,4.6); v=2.6-math.sin(A)*.4+R.uniform(-.6,.6); d.ellipse([x-r,y-r*.8,x+r,y+r*.8],fill=rgb(teinte(TE,v))); d.point((x-1,y-r*.5),fill=rgb(teinte(TE,v+1.4)))
    if e==0:
        d.ellipse([cx-21,cy-9,cx+21,cy+9],fill=rgb(TE[2]))
        for k in range(7):
            A=k*.9+.3; x,y=cx,cy
            for j in range(4): nx,ny=x+math.cos(A)*5+R.uniform(-1.5,1.5),y+math.sin(A)*2.4+R.uniform(-1,1); d.line([(x,y),(nx,ny)],fill=INK,width=2 if j<2 else 1); d.line([(x,y+2),(nx,ny+2)],fill=rgb(TE[4])); x,y=nx,ny
        return cerne(im),(cx,cy+4)
    d.ellipse([cx-19,cy-9,cx+19,cy+9],fill=INK); d.ellipse([cx-17,cy-7,cx+17,cy+8],fill=rgb('#0c080e'))
    im=cerne(im); d=ImageDraw.Draw(im)
    for x in(cx-19,cx+15): d.rectangle([x-1,cy-17,x+5,cy+4],fill=INK); [d.line([(x+j,cy-16),(x+j,cy+3)],fill=rgb(BO[4-j])) for j in range(4)]
    d.rectangle([cx-23,cy-22,cx+23,cy-15],fill=INK); [d.line([(cx-22,cy-21+j),(cx+22,cy-21+j)],fill=rgb(BO[4-min(3,j)])) for j in range(5)]
    for x in(cx-6,cx+4): d.line([(x,cy-9),(x,cy+7)],fill=rgb(BO[3])); d.line([(x+1,cy-9),(x+1,cy+7)],fill=rgb(BO[1]))
    for y in range(-6,8,4): d.line([(cx-5,cy+y),(cx+4,cy+y)],fill=rgb(BO[4]))
    d.rectangle([cx+9,cy-14,cx+13,cy-8],fill=INK); d.rectangle([cx+10,cy-13,cx+12,cy-9],fill=rgb('#ffd860')); d.point((cx+11,cy-11),fill=rgb('#fffbe0'))      # une lanterne au linteau
    return im,(cx,cy+4)
def camion(f,mort=0):                       # f : seizième de tour, à l'écran ; l'avant vers +u
    s=Sol(84,76,42,48,f/16*2*math.pi); K=('#17131a','#2a242c','#443a40') if mort else KA; P=('#17131a','#2e262a','#4c4044') if mort else PL; R=NO
    for u in(-17,15):
        for v in(-10,10): s.roue(u,v,5,5.4,R)
    s.boite(-26,24,-7,7,6,9,NO)                       # le châssis
    s.boite(-28,5,-11,11,9,12,P)                      # le plateau
    if not mort:
        for i in range(5):                            # deux rangs d'obus debout, ogive rouge
            for j in range(3):
                u,v=-24+i*6,-7+j*7; s.canon(u,v,12,u,v,21,4.6,BQ); s.canon(u,v,21.6,u,v,24.5,3.2,RG)
        for v in(-11,11): s.boite(-28,5,v-.8,v+.8,12,17,P)
        s.boite(4,6,-11,11,12,20,P)
    s.boite(6,15,-9,9,9,25 if not mort else 18,K,a=1,b=1 if not mort else 3)      # la cabine
    s.boite(15,26,-7,7,9,18 if not mort else 15,K,b=1.5)                            # le capot
    if not mort:
        s.boite(25.6,26.6,-5,5,10,16,FER)
        for v in(-6,6): s.canon(26,v,15,28,v,15,3.6,('#c88a20','#ffd860','#fff8d0'))
        s.boite(13.6,14.6,-6.5,6.5,18,23,('#4a6a80','#8cc0d8','#d8f4ff'))
    im,x,y=s.fin(); return im,(x,y)
def detonateur(e):                          # le petit exploseur de bois et sa poignée : 0 levée, 1 enfoncée
    im=Image.new('RGBA',(20,26)); d=ImageDraw.Draw(im); cx,by=9,22; h=[7,1][e]
    d.line([(cx,by-9-h),(cx,by-8)],fill=rgb(AC[4])); d.line([(cx-4,by-10-h),(cx+4,by-10-h)],fill=rgb(BO[4])); d.line([(cx-4,by-9-h),(cx+4,by-9-h)],fill=rgb(BO[1]))
    d.polygon([(cx-5,by-6),(cx-3,by-8),(cx+7,by-8),(cx+5,by-6)],fill=rgb(BO[4])); d.rectangle([cx-5,by-6,cx+5,by],fill=rgb(BO[2])); d.polygon([(cx+6,by-7),(cx+7,by-8),(cx+7,by-2),(cx+6,by)],fill=rgb(BO[0]))
    d.line([(cx-5,by-3),(cx+5,by-3)],fill=rgb(BO[1])); [d.line([(x,by-6),(x,by)],fill=rgb(AC[2])) for x in(cx-4,cx+4)]; d.point((cx,by-5),fill=rgb('#ffd860'))
    return cerne(im),(cx,by-1)
def tonneau():                              # la charge qu'il porte contre lui : un petit tonneau de poudre
    im=Image.new('RGBA',(13,10)); d=ImageDraw.Draw(im); d.rectangle([2,2,9,7],fill=rgb(BO[2])); d.line([(3,2),(8,2)],fill=rgb(BO[4])); d.line([(2,3),(9,3)],fill=rgb(BO[3])); d.line([(3,7),(8,7)],fill=rgb(BO[1]))
    for x in(3,8): d.line([(x,2),(x,7)],fill=rgb(AC[2]))
    d.rectangle([5,4,6,5],fill=rgb('#c8382a')); return cerne(im),(6,5)
def guerite():                              # la guérite réglementaire, à l'échelle du soldat (dix-sept pixels) : il y tient debout, tout juste
    W,H=26,38; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(2); x0,x1,x2,y0,by=5,15,19,12,33
    BL=['#1e2c50','#2f4a86','#4a6cac']; BC=['#a8a49a','#d8d2c4','#f6f0e0']; RG=['#7a1c1c','#b8302a','#e05a44']
    for x in range(x0,x2+1):
        cote=x>x1; oy=-((x-x1)//2) if cote else 0
        for y in range(y0+oy,by+oy+1):
            q=(y-oy+(abs(x-(x0+x1)//2) if not cote else x-x1+5))%12; C=BL if q<4 else BC if q<8 else RG
            d.point((x,y),fill=rgb(C[0 if cote else 2 if x==x0 else 1]))
    d.rectangle([x0+3,y0+4,x1-3,by],fill=rgb('#120c14')); d.point([(x0+3,y0+4),(x1-3,y0+4)],fill=rgb(BC[1])); d.line([(x0+3,y0+6),(x0+3,by)],fill=rgb('#4a3428')); d.line([(x0+3,by),(x1-3,by)],fill=rgb('#5a4030'))
    som=(12,5); A,B,C_=(x0-1,y0),(x1+1,y0),(x2+1,y0-2)
    d.polygon([A,som,B],fill=rgb(AC[3])); d.polygon([B,som,C_],fill=rgb(AC[1])); d.line([(x0+2,y0-1),som],fill=rgb(AC[4])); d.line([A,B],fill=rgb(AC[4])); d.point((12,4),fill=rgb('#ffd860')); d.point((12,3),fill=rgb('#d8a838'))
    im=cerne(im); d=ImageDraw.Draw(im)
    for _ in range(9): x=R.randint(x0-1,x2+1); h=R.randint(1,3); y=by+R.randint(0,1)-(2 if x>x1 else 0); d.line([(x,y),(x,y-h)],fill=rgb(R.choice(('#4a7a30','#659230','#82ad40'))))
    return im,(11,33)
def icone(m,c):
    im=Image.new('RGBA',(len(m[0]),len(m)))
    for y,l in enumerate(m):
        for x,k in enumerate(l):
            if k!='.': im.putpixel((x,y),rgb(c[k]))
    return im,(len(m[0])//2,len(m)//2)
FLAMME=["......oo.....",".....oro.....","....orro.o...","...orrrooro..","..orrjrrrro..",".orrjjrrjrro.",".orjjjjjjrro.","orrjjbjjjjrro","orrjbbbjjjrro","orrjbbbbjjrro",".orrjbbbjrro.","..orrrrrrro..","...ooooooo..."]
PELLE=["..........oo.","...ooooo.obbo","..offffoobbo.",".offooooobo..",".offo.obbo...","offo.obboo...","ofo.obbofo...","ofoobbo.ofo..",".oobbo..ofo..",".obbo...ofo..","obbo....ofo..","obo......o...",".o..........."]
ROC=["....ooooo....","..oobbbbboo..",".obbbbbmmmbo.",".obbbbmmmmmo.","obbbbmmmmmmmo","obbbmmmmmdmmo","obbmmmmmddmmo","obmmmdmmdmmdo","ommmddmmmmddo",".ommdmmmmddo.",".ommmmmmdddo.","..oomddddoo..","....ooooo...."]
OBUS=["......o......",".....oro.....","....orrRo....","....orrRo....","...orrrRRo...","...oooooooo..","...oJjjddo...","...oJjjddo...","...oJjjddo...","...ooooooo...","...oJjjddo...","...oJjjddo...","...ooooooo..."]
POI=[".ooooooooooo.",".obbbbbbbbbo.",".ooooosooooo.",".....oso.....",".....oso.....","..ooooooooo..",".orrrrrrrrRo.",".orrwwwwrrRo.",".orwwdwwwrRo.",".orrwdwwrrRo.",".orrwwwwrrRo.",".oRRRRRRRRRo.",".ooooooooooo."]
VENT=["......oooo...",".....owwwwo..",".....oowoowo.","ooooooooooowo","owwwwwwwwwwo.","ooooooooooo..",".............","ooooooooo....","orrrrrrrroo..","ooooooooorro.","....oo..ooro.","....orooorro.",".....orrroo.."]
def ajouter(A):
    L=[('meule',[meule(e) for e in range(4)]),('roc0',roc(9,3)),('roc1',roc(12,8)),('roc2',roc(15,21)),('eperon',[falaise()]),('etais',[etais(e) for e in range(3)]),('trappe',[trappe(0),trappe(1)]),
     ('ic_meules',[icone(FLAMME,{'o':'#5a1414','r':'#f0522a','j':'#ffb030','b':'#fff4b0'})]),('ic_tunnel',[icone(PELLE,{'o':'#22121a','f':'#9aa8b4','b':'#a2703c'})]),('ic_rochers',[icone(ROC,{'o':'#22181c','b':'#d6d2c2','m':'#94908a','d':'#5e5a5a'})])]
    L+=[('camion',[camion(f) for f in range(16)]),('epave',[camion(f,1) for f in range(16)]),('detonateur',[detonateur(0),detonateur(1)]),('tonneau',[tonneau()]),('guerite',[guerite()]),
     ('ic_camion',[icone(OBUS,{'o':'#22121a','r':'#ff6a4a','R':'#b82a20','J':'#fff0a8','j':'#f0b840','d':'#a86c1c'})]),('ic_mine',[icone(POI,{'o':'#22121a','b':'#d8b07a','s':'#98a8b0','r':'#a87848','R':'#7e5430','w':'#ffd860','W':'#ffd860','d':'#4a2c1a'})]),('ic_rafales',[icone(VENT,{'o':'#22304a','w':'#ffffff','r':'#ff7a2a'})])]
    for n,l in L: A['v_'+n]=[(im,ox,oy) for im,(ox,oy) in l]
