# Les engins de la vue de trois quarts : des boîtes tournées en seize directions, avec camouflage, rivets, trappes, boue et pièces mobiles.
import math,random
from PIL import Image,ImageDraw,ImageChops
from debout_outils import *
R1=random.Random(5); TACHES=[(R1.uniform(0,1),R1.uniform(0,1)) for _ in range(400)]
def camo(tons,taille=9,trait=None,graine=0):       # taches de Voronoï, cernées si trait
    P=[(R.uniform(-80,80),R.uniform(-80,80),R.randrange(len(tons))) for R in[random.Random(graine)] for _ in range(int(25600/(taille*taille)))]
    def f(a,b,k):
        l=sorted((((a-x)**2+(b*1.3-y)**2)**.5,c) for x,y,c in P)[:2]
        if trait and l[0][1]!=l[1][1] and l[1][0]-l[0][0]<1.1: return trait
        return tons[l[0][1]]
    return f
# La matière, calculée dans le repère de l'engin : elle tourne donc avec lui, d'une direction à l'autre
def bruit2(x,y,g=0):
    def h(i,j): n=(i*374761393+j*668265263+g*974711)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return((n^(n>>16))&1023)/1023
    i,j=math.floor(x),math.floor(y); a,b=x-i,y-j; a,b=a*a*(3-2*a),b*b*(3-2*b); return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b
MAL=[0]                                            # 1 : engin abîmé (impacts, tôle noircie, plaques arrachées)
def trous(k): R=random.Random(k); return[(R.uniform(.12,.88),R.uniform(.25,.85),R.uniform(1.3,2.6)) for _ in range(3)]
class Engin(Sol):
    def tete(s,u,v,z,casque=('#66754e','#93a07c','#b8c4a0'),coat=('#66754e','#8a9670','#a8b48c'),lunettes=0):   # un équipier sorti à mi-corps
        def f():
            D=ImageDraw.Draw(s.im); x,y=s.p(u,v,z); x,y=round(x),round(y); g=1 if s.c>.3 else -1 if s.c<-.3 else 0; dos=s.s<-.5
            D.rectangle([x-4,y-4,x+3,y],fill=INK); D.rectangle([x-3,y-3,x+2,y],fill=rgb(coat[1])); D.line([x-3,y-3,x-3,y],fill=rgb(coat[2])); D.line([x+2,y-2,x+2,y],fill=rgb(coat[0]))
            D.rectangle([x-3,y-10,x+2,y-4],fill=INK); D.rectangle([x-2,y-7,x+1,y-4],fill=rgb('#eab68a') if not dos else rgb(casque[0])); D.rectangle([x-3,y-9,x+2,y-8],fill=rgb(casque[1])); D.line([x-2,y-10,x+1,y-10],fill=rgb(casque[2])); D.line([x-3,y-7,x+2,y-7],fill=rgb(casque[0]))
            if not dos:
                for e in((-1,0) if not g else(0,) if g>0 else(-1,)): D.point((x+e+(g>0),y-6),fill=rgb('#22181c'))
                if lunettes: D.line([x-2,y-6,x+1,y-6],fill=rgb('#9ad0e0'))
                D.line([x-1+g,y-4,x+g,y-4],fill=rgb('#c8906a'))
        s.l.append((s.cle(u,v,z*60+300),f))
    # caisse détaillée : tex(a,b,face) donne la couleur, det(face) dessine dessus. Les coordonnées sont celles du monde de l'engin.
    def caisse(s,u0,u1,v0,v1,z0,z1,c,a=0,b=0,e=0,tex=None,det=None,boue=2): s.l.append((s.cle((u0+u1)/2,(v0+v1)/2,z0*60),lambda:s._c(u0,u1,v0,v1,z0,z1,c,a,b,e,tex,det,boue)))
    def _c(s,u0,u1,v0,v1,z0,z1,c,a,b,e,tex,det,boue):
        L,H=u1-u0,z1-z0; F={'droite':([(u0,v1,z0),(u1,v1,z0),(u1-b,v1-e,z1),(u0+a,v1-e,z1)],s.c),'gauche':([(u1,v0,z0),(u0,v0,z0),(u0+a,v0+e,z1),(u1-b,v0+e,z1)],-s.c),'avant':([(u1,v1,z0),(u1,v0,z0),(u1-b,v0+e,z1),(u1-b,v1-e,z1)],s.s),'arriere':([(u0,v0,z0),(u0,v1,z0),(u0+a,v1-e,z1),(u0+a,v0+e,z1)],-s.s)}
        nx={'droite':-s.s,'gauche':s.s,'avant':s.c,'arriere':-s.c}
        for n,(q,ny) in sorted(F.items(),key=lambda t:t[1][1]):
            if ny<.06: continue
            k=c[1] if nx[n]<.35 else c[0]; pts=[s.p(*x) for x in q]; m=s.poly(pts,k); s.peau(m,pts,q,k,tex,n,boue,.82 if nx[n]<.35 else .62)
            if det: det(s,n)
        q=[(u0+a,v0+e,z1),(u1-b,v0+e,z1),(u1-b,v1-e,z1),(u0+a,v1-e,z1)]; pts=[s.p(*x) for x in q]; m=s.poly(pts,c[2]); s.peau(m,pts,q,c[2],tex,'dessus',0,1.08)
        if det: det(s,'dessus')
    def peau(s,m,pts,q,k,tex,face,boue,lum):
        (x0,y0),(x1,y1),_,(x3,y3)=pts; ux,uy,vx,vy=x1-x0,y1-y0,x3-x0,y3-y0; D=ux*vy-uy*vx
        if abs(D)<4: return
        M=m.load(); I=s.im.load(); bb=m.getbbox()
        if not bb: return
        lu=math.dist(q[0],q[1]); lz=math.dist(q[0],q[3]); T=trous(int(q[0][0]*7+q[0][1]*13+q[0][2]*5+len(face))&4095) if MAL[0] and lu>9 and lz>5 else (); g=len(face)
        P=lambda a,b:[q[0][i]+a*(q[1][i]-q[0][i])+b*(q[3][i]-q[0][i]) for i in range(3)]
        for y in range(bb[1],bb[3]):
            for x in range(bb[0],bb[2]):
                if not M[x,y]: continue
                a=((x+.5-x0)*vy-(y+.5-y0)*vx)/D; b=(ux*(y+.5-y0)-uy*(x+.5-x0))/D; u,v,z=P(max(0,min(1,a)),max(0,min(1,b))); col=k; f=1
                if tex: t=tex(u if face!='avant' and face!='arriere' else u+v*1.7,v if face=='dessus' else z*1.4+(17 if face=='gauche' else 0),face); col=t; f=lum
                haut=not(y>0 and M[x,y-1]); bas=not(y+1<s.h and M[x,y+1])
                if haut: f*=1.18
                elif bas and face!='dessus': f*=.78
                c0,c1,c2=rgb(col)[:3]; ea,eb=a*lu,b*lz; bord=min(ea,lu-ea,eb,lz-eb); n1=bruit2(ea*.55+q[0][0],eb*.55+q[0][2],g); n2=bruit2(ea*.16+q[0][0],eb*.16,g+9)
                f*=.93+.16*n2+(.07*(b-.5) if face!='dessus' else 0)
                r,g_,b_=c0*f,c1*f,c2*f
                def vers(t,k): return[w+(o-w)*k for w,o in zip((r,g_,b_),t)]
                if boue:
                    if face!='dessus':
                        h=boue*.9+lz*(.12+.3*n2)+n1*2.2                     # la boue monte en vagues, sèche au bord
                        if eb<h: r,g_,b_=vers((104,78,50) if eb>h-1.3 else(78,56,38),.86 if n1>.2 else .55)
                        elif bruit2(ea*.8,3,g)>.7 and eb<lz-1 and n1>.35: r,g_,b_=vers((132,74,40),.45)   # coulures de rouille
                    elif n2>.55 and n1>.45: r,g_,b_=vers((150,128,92),.32)     # poussière sur le toit
                if lu>9 and bord<1.1 and n1>.72: r,g_,b_=vers((188,190,182),.7)   # peinture écaillée aux arêtes
                elif lu>9 and n1>.9 and n2>.5: r,g_,b_=vers((122,66,38),.75)
                for tu,tz,tr_ in T:                                           # impacts : trou noir, lèvre claire, suie autour
                    e=math.hypot(ea-tu*lu,(eb-tz*lz)*1.1)
                    if e<tr_: r,g_,b_=(20,14,20)
                    elif e<tr_+1: r,g_,b_=vers((206,196,176),.7) if eb<tz*lz else vers((60,44,40),.8)
                    elif e<tr_+4.5+3*n1: r,g_,b_=vers((34,26,30),.62*(1-(e-tr_)/8))
                r,g_,b_=[max(0,min(255,int(w))) for w in(r,g_,b_)]
                I[x,y]=(r,g_,b_,255)
    def visible(s,n): return{'droite':s.c,'gauche':-s.c,'avant':s.s,'arriere':-s.s,'dessus':1}[n]>.1
    def pt(s,u,v,z,c,w=1,h=1):
        x,y=s.p(u,v,z); x,y=int(x),int(y)
        for j in range(h):
            for i in range(w):
                if 0<=x+i<s.w and 0<=y+j<s.h and s.im.getpixel((x+i,y+j))[3]: s.im.putpixel((x+i,y+j),rgb(c))
    def tr(s,a,b,c,w=1): s.lig(s.p(*a),s.p(*b),w,(c,)*3,0)
    def rivets(s,a,b,n,c):
        for i in range(n): t=(i+.5)/n; s.pt(*[a[k]+(b[k]-a[k])*t for k in range(3)],c)
def train(s,u0,u1,v0,v1,z1,f,n,c=NO,jupe=None):    # chenille : maillons qui défilent, galets, terre collée ; haute, c'est un flanc de tôle entouré par la chenille
    haut=z1>14; k=z1*.45
    def d(q,face):
        if face in('droite','gauche') and q.visible(face):
            v=v1 if face=='droite' else v0
            for i in range(n):
                u=u0+(i+.5)*(u1-u0)/n; z=z1*.42 if not haut else 3.4; x,y=q.p(u,v,z); r=max(1.4,z1*.29) if not haut else 1.7
                if haut and not u0+4<u<u1-4: continue
                ImageDraw.Draw(q.im).ellipse([x-r,y-r,x+r,y+r],fill=rgb('#5a5660'),outline=rgb('#18141c')); q.pt(u,v,z,'#c0bcc8' if (i+f)%2 else '#8a8490')
                if r>2.4: q.pt(u-.8,v,z+1.4,'#9a94a2')
            for i in range(int((u1-u0)/3)):
                u=u0+(i+.5*f)*3+1; t=min(1,(u1-u)/k,(u-u0)/k) if haut else 1
                q.pt(u,v,.6,'#a09aa8' if i%2 else '#4a4450',2,1)
                if not haut or u0+k<u<u1-k: q.pt(u,v,z1-.8,'#a09aa8' if i%2 else '#4a4450',2,1)
            if haut:
                for a in(0,1):                                               # la chenille grimpe devant et derrière
                    for i in range(6): t=(i+.5*f)/6; q.pt((u0+k*t+.6) if not a else(u1-k*t-1),v,z1*t,'#a09aa8' if i%2 else '#3a3440',2,1)
                q.rivets((u0+k,v,z1-3),(u1-k,v,z1-3),13,'#d0c290')
                for u in(u0+k+6,(u0+u1)/2,u1-k-6): q.tr((u,v,6),(u,v,z1-3),jupe or '#1c1820')
            elif jupe: q.tr((u0+4,v,z1-1),(u1-4,v,z1-1),jupe)
        if face in('avant','arriere') and q.visible(face):                      # les maillons vus de face
            for i in range(max(3,int(z1/2.2))):
                t=(i+.5*f)/max(3,int(z1/2.2)); u=(u1-k*t) if face=='avant' else(u0+k*t); q.tr((u,v0+.6,z1*t),(u,v1-.6,z1*t),'#18141c'); q.tr((u,v0+1,z1*t+1),(u,v1-1,z1*t+1),'#6e6874')
        if face=='dessus':
            for i in range(int((u1-u0)/3)):
                u=u0+(i+.5*f)*3+1
                if u0+k<u<u1-k: q.tr((u,v0+1,z1),(u,v1-1,z1),'#18141c'); q.tr((u+1,v0+1.5,z1),(u+1,v1-1.5,z1),'#7a7482')
    s.caisse(u0,u1,v0,v1,0,z1,c,k,k,0,None,d,3 if not haut else 2)
BACHE=('#5a5236','#8a7e56','#b0a478')
def bagages(s,u,v,z,g=0):                          # ce que l'équipage a sanglé sur la tôle : bâche roulée, caisse, bidon, pelle
    if g!=1: s.canon(u,v-4,z+1.6,u,v+4,z+1.6,3.4,BACHE); s.canon(u,v-1.5,z+1.7,u,v-1.2,z+1.7,3.8,NO)
    if g: s.caisse(u-5.5,u-2,v-3,v+1,z,z+3,BO,0,0,0,camo(['#8a6038','#6e4a2a'],3,None,4),None,0); s.canon(u-3.6,v+3,z,u-3.6,v+3,z+3.6,2.6,('#7a2a20','#b8442e','#e07858'))
def cable(s,pts,c='#2a2620'):                      # un câble de remorquage, mou entre ses attaches
    def f():
        for a,b in zip(pts,pts[1:]): s.tr(a,b,c)
    s.l.append((s.cle(pts[0][0],pts[0][1],pts[0][2]*60+40),f))
def tube(s,u0,v0,z0,u1,v1,z1,w,c,bague=1):         # un canon : fût, frettes, bouche noire
    def f():
        a,b=s.p(u0,v0,z0),s.p(u1,v1,z1); s.lig(a,b,w,c); t=lambda k:(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k)
        if bague and math.hypot(b[0]-a[0],b[1]-a[1])>5: s.lig(t(.0),t(.38),w+1.4,c); s.lig(t(.9),t(1),w+1.2,c); s.lig(t(.38),t(.42),w+1,('#22202a',)*3,0)
        x,y=b; ImageDraw.Draw(s.im).ellipse([x-w*.28,y-w*.28,x+w*.28,y+w*.28],fill=rgb('#100c14'))
    s.l.append((s.cle(u1*.6+u0*.4,v1*.6+v0*.4,z0*60),f))
def croix_(s,u,v,z,k,plan='dessus'):
    P=(lambda a,b:(u+a,v+b,z)) if plan=='dessus' else(lambda a,b:(u+a,v,z+b))
    for w,c,l in((3.4,'#f4f0e0',k+1),(1.6,'#141018',k)): s.lig(s.p(*P(-l,0)),s.p(*P(l,0)),w,(c,)*3,0); s.lig(s.p(*P(0,-l)),s.p(*P(0,l)),w,(c,)*3,0)
FUM=('#2a2428','#4a4246','#70666a')
ALL=camo(['#7a8450','#a08648','#74563c'],15,None,3); PRIS=camo(['#8a7a4c','#7c6c40','#96885a'],10,None,8); LOZ=camo(['#5c6e58','#8a9268','#4a5a5c','#79704c'],12,'#343c38',11); FRA=camo(['#6c8aa4','#8c9a5c','#a87a4c','#54708c'],14,None,21)
def a7v(r,f):
    s=Engin(78,70,39,44,r*math.pi/8)
    for v in(-12,5): train(s,-22,22,v,v+7,6,f,6)
    def d(q,n):
        if n in('droite','gauche') and q.visible(n):
            v=11.2 if n=='droite' else -11.2
            for u in(-14,-5,4,13): q.tr((u,v,6),(u,v-(2.4 if v>0 else -2.4),17),'#3a3a28')
            q.rivets((-21,v*1.03,7),(21,v*1.03,7),13,'#c4c49a'); q.rivets((-18,v*.82,16.4),(18,v*.82,16.4),11,'#dcdcb4')
            for u in(-9,9): q.tr((u-2,v*.94,12),(u+2,v*.94,12),'#14101a',2); q.pt(u+3,v*.94,12,'#9aa8b4',2,1)
            croix_(q,0,v*.95,11.5,3,'cote'); q.tr((-19,v,8),(-15,v,8),'#5a3a24',2)
        if n=='avant' and q.visible(n): q.tr((23,-6,9),(23,6,9),'#14101a'); q.rivets((22.6,-9,7),(22.6,9,7),7,'#c4c49a'); q.pt(21,-5,13,'#ffe08a',1,1); q.pt(21,5,13,'#ffe08a',1,1)
        if n=='arriere' and q.visible(n): q.rivets((-22.6,-9,7),(-22.6,9,7),7,'#c4c49a'); q.tr((-22,-4,9),(-22,4,9),'#5a3a24',2)
        if n=='dessus':
            for u in(-15,-10): q.tr((u,-5,17),(u,5,17),'#22202a'); q.tr((u+1.6,-5,17),(u+1.6,5,17),'#565060')
            q.rivets((-17,-8,17),(17,-8,17),10,'#dcdcb4'); q.rivets((-17,8,17),(17,8,17),10,'#dcdcb4'); q.tr((11,-4,17),(11,4,17),'#3a3a28'); q.tr((15,-4,17),(15,4,17),'#3a3a28')
    s.caisse(-23,23,-12,12,5,17,A7,5,5,3,ALL,d)
    def d2(q,n):
        if n!='dessus' and q.visible(n):
            if n in('droite','gauche'): v=6*(1 if n=='droite' else -1); q.tr((-3,v*.93,21),(3,v*.93,21),'#14101a',2); q.pt(1,v*.93,21,'#ffb040')
            else: u=6*(1 if n=='avant' else -1); q.tr((u*.93,-3,21),(u*.93,3,21),'#14101a',2)
        if n=='dessus': q.tr((-2,-2,24),(2,-2,24),'#3a3a28'); q.tr((-2,2,24),(2,2,24),'#3a3a28'); q.pt(3,0,24,'#dcdcb4')
    s.caisse(-6,6,-6,6,17,24,A7,1,1,1,ALL,d2,0)
    for v in(-6,6): tube(s,-18,v,17,-22,v,20,2,FUM,0)
    bagages(s,-12,0,17,1); cable(s,[(10,-7,17),(14,-3,17.6),(15,3,17.6),(11,7,17)])
    if not MAL[0]: s.tete(0,0,24,('#2a2428','#4a4246','#7a7278'),lunettes=1)
    tube(s,17,0,11,33,0,12,3.4,FER); 
    for u in(-8,10):
        for v in(-12,12): s.canon(u,v*.9,11,u+3,v*1.35,11,1.2,FER)
    return s.fin()
def beute(r,f):
    s=Engin(96,88,48,54,r*math.pi/8)
    for v in(-16,8): train(s,-31,31,v,v+8,18,f,9,GB,'#5a5030')
    def d(q,n):
        if n=='dessus':
            q.rivets((-20,-6,19),(16,-6,19),11,'#d0c290'); q.rivets((-20,6,19),(16,6,19),11,'#d0c290'); croix_(q,-10,0,19,4); 
            for u in(-19,-17): q.tr((u,-5,19),(u,5,19),'#2a2620')
        if n=='avant' and q.visible(n): q.rivets((19,-6,9),(19,6,9),5,'#d0c290')
    s.caisse(-24,20,-8,8,6,19,GB,3,4,0,PRIS,d)
    def cab(q,n):
        if n!='dessus' and q.visible(n) and n!='arriere':
            if n=='avant': q.tr((15.6,-4,23),(15.6,-1,23),'#14101a',2); q.tr((15.6,1,23),(15.6,4,23),'#14101a',2)
            else: v=7*(1 if n=='droite' else -1); q.tr((8,v*.95,23),(12,v*.95,23),'#14101a',2)
        if n=='dessus': q.tr((7,-3,27),(7,3,27),'#5a5030'); q.tr((12,-3,27),(12,3,27),'#5a5030'); q.rivets((5,-5,27),(15,-5,27),5,'#d0c290')
    s.caisse(4,16,-7,7,19,27,GB,1,1,1,PRIS,cab,0)
    for v in(-1,1):
        def sp(q,n,v=v):
            if n==('droite' if v>0 else 'gauche') and q.visible(n): q.rivets((-6,21*v,5),(11,21*v,5),7,'#d0c290'); q.rivets((-6,21*v,14),(11,21*v,14),7,'#d0c290'); croix_(q,-2,21*v,9.5,3,'cote'); q.tr((6,21*v,4.5),(6,21*v,14),'#5a5030')
        s.caisse(-8,12,min(16*v,21*v),max(16*v,21*v),4,15,GB,1,3,0,PRIS,sp); tube(s,9,20*v,10,27,20*v,11,3,FER)
    tube(s,-14,0,19,-14,0,27,2.6,FUM,0); s.caisse(-26,-20,-7,7,17,21,BO,0,0,0,camo(['#8a6038','#6e4a2a'],3,None,4),None,0); bagages(s,-3,0,19)
    if not MAL[0]: s.tete(8,0,27)
    return s.fin()
def kwagen(r,f):
    s=Engin(136,124,68,74,r*math.pi/8)
    for v in(-24,14): train(s,-46,46,v,v+10,11,f,13)
    def d(q,n):
        if n in('droite','gauche') and q.visible(n):
            v=22*(1 if n=='droite' else -1)
            for u in(-36,-24,24,36): q.tr((u,v,12),(u*.96,v*.84,26),'#2c342e')
            q.rivets((-44,v,13),(44,v,13),22,'#b8c4a0'); q.rivets((-37,v*.84,25.4),(35,v*.84,25.4),19,'#ccd8b4')
            for u in(-30,30): q.tr((u-3,v*.92,19),(u+3,v*.92,19),'#14101a',2); q.pt(u,v*.92,19,'#ffb040')
        if n in('avant','arriere') and q.visible(n):
            k=1 if n=='avant' else -1; q.rivets((45*k,-20,13),(45*k,20,13),11,'#b8c4a0')
            if k>0: q.tr((42,-12,18),(42,-7,18),'#14101a',2); q.tr((42,7,18),(42,12,18),'#14101a',2); q.pt(42,-9,18,'#ffb040',2,1); q.pt(42,9,18,'#ffb040',2,1)
            else:
                for v in(-12,-8,-4,0,4,8,12): q.tr((-43,v,15),(-41,v,21),'#1c2420')
        if n=='dessus':
            q.rivets((-37,-17,27),(35,-17,27),20,'#ccd8b4'); q.rivets((-37,17,27),(35,17,27),20,'#ccd8b4'); croix_(q,-29,0,27,6)
            for u in(-16,-13,-10): q.tr((u,-9,27),(u,9,27),'#1c2420'); q.tr((u+1.2,-9,27),(u+1.2,9,27),'#8a9478')
            for v in(-11,11): q.tr((26,v-3,27),(26,v+3,27),'#2c342e'); q.tr((32,v-3,27),(32,v+3,27),'#2c342e'); q.pt(29,v,27,'#ccd8b4',2,1)
    s.caisse(-46,46,-22,22,11,27,KG,8,10,4,LOZ,d)
    for v in(-1,1):
        def sp(q,n,v=v):
            if n==('droite' if v>0 else 'gauche') and q.visible(n): q.rivets((-10,29*v,10),(12,29*v,10),9,'#b8c4a0'); q.rivets((-10,29*v,20),(12,29*v,20),9,'#b8c4a0'); croix_(q,-5,29*v,15,4,'cote')
        s.caisse(-14,14,min(20*v,29*v),max(20*v,29*v),8,22,KG,2,3,0,LOZ,sp); tube(s,10,27*v,15,34,28*v,16,4.6,FER)
    def cab(q,n):
        if n!='dessus' and q.visible(n):
            if n in('avant','arriere'): u=(22 if n=='avant' else 4); q.tr((u,-6,33),(u,-2,33),'#14101a',2); q.tr((u,2,33),(u,6,33),'#14101a',2); q.pt(u,-4,33,'#ffb040',2,1); q.pt(u,4,33,'#ffb040',2,1)
            else: v=9*(1 if n=='droite' else -1); q.tr((9,v*.9,33),(17,v*.9,33),'#14101a',2)
        if n=='dessus': q.tr((8,-5,38),(18,-5,38),'#2c342e'); q.tr((8,5,38),(18,5,38),'#2c342e'); q.rivets((7,0,38),(19,0,38),5,'#ccd8b4')
    s.caisse(4,22,-9,9,27,38,KG,2,2,2,LOZ,cab,0)
    for v in(-8,8): tube(s,-26,v,27,-26,v,38,4,FUM,0)
    bagages(s,-6,8,27); bagages(s,-1,-10,27,1); cable(s,[(24,-15,27),(32,-9,27.6),(36,0,27.6),(32,9,27.6),(24,15,27)])
    if not MAL[0]: s.tete(12,-4,38,('#3c463c','#606c5a','#88947c')); s.tete(-20,3,27,('#2a2428','#4a4246','#7a7278'),lunettes=1)
    tube(s,38,0,19,62,0,21,5.4,FER); return s.fin()
def schneider(r,f):
    s=Engin(72,66,36,42,r*math.pi/8)
    for v in(-10,4): train(s,-18,17,v,v+6,6,f,5)
    def d(q,n):
        if n in('droite','gauche') and q.visible(n):
            v=9*(1 if n=='droite' else -1); q.rivets((-18,v,7),(17,v,7),10,'#d8e4f0'); q.rivets((-15,v*.8,15.4),(12,v*.8,15.4),8,'#e4eef8')
            for u in(-6,5): q.tr((u,v,6),(u,v*.8,16),'#1e2430')
            for rr,c in((3.2,'#c83a2c'),(2.1,'#f4f0e8'),(1.1,'#2f55a0')): x,y=q.p(-11,v*.9,11); ImageDraw.Draw(q.im).ellipse([x-rr,y-rr,x+rr,y+rr],fill=rgb(c))
            q.tr((0,v*.9,11),(3,v*.9,11),'#14101a',2); q.pt(4,v*.9,11,'#9aa8b4',3,1)
        if n=='avant' and q.visible(n): q.tr((18,-4,10),(18,-1,10),'#14101a',2); q.tr((18,1,10),(18,4,10),'#14101a',2)
        if n=='dessus':
            q.rivets((-15,-6,16),(12,-6,16),8,'#e4eef8'); q.rivets((-15,6,16),(12,6,16),8,'#e4eef8'); q.tr((-14,-5,16),(-14,5,16),'#1e2430'); q.tr((-12,-5,16),(-12,5,16),'#1e2430'); q.tr((6,-3,16),(11,-3,16),'#1e2430'); q.tr((6,3,16),(11,3,16),'#1e2430')
    s.caisse(-19,20,-9,9,5,16,SCH,3,7,2,FRA,d); s.caisse(-9,0,-4,4,16,21,SCH,1,1,1,FRA,lambda q,n:q.tr((-8,4,19),(-2,4,19),'#14101a') if n=='droite' and q.visible(n) else None,0)
    if not MAL[0]: s.tete(-4,0,21,('#263c6a','#3a5a94','#6f94cc'),('#263c6a','#4a6aa4','#7a9ad0'))
    cable(s,[(-15,-6,16),(-6,-7,16.6),(4,-6,16)])
    tube(s,-13,5,16,-15,5,20,1.8,FUM,0); s.caisse(-24,-19,-6,6,7,11,BO,0,0,0,camo(['#8a6038','#6e4a2a'],3,None,4),None,0); tube(s,6,8,10,25,9,11,3,FER)
    for v in(-3,3): s.canon(18,v,8,26,v,11,1.2,FER)
    return s.fin()
def auto(r,f):
    s=Engin(58,54,29,35,r*math.pi/8)
    for u in(-9,10):
        for v in(-7,7): s.roue(u,v,4.4,4.6,('#2a2428','#57505a','#c8c4d0'))
    def d(q,n):
        if n in('droite','gauche') and q.visible(n):
            v=6.4*(1 if n=='droite' else -1); q.rivets((-13,v,5),(8,v,5),6,'#d8e4f0'); q.tr((-3,v,5),(-3,v*.85,12),'#1e2430'); q.tr((3,v,5),(3,v*.85,12),'#1e2430'); q.pt(1,v*.92,9,'#e8c860')
            for rr,c in((2.6,'#c83a2c'),(1.7,'#f4f0e8'),(.8,'#2f55a0')): x,y=q.p(-8,v*.92,9); ImageDraw.Draw(q.im).ellipse([x-rr,y-rr,x+rr,y+rr],fill=rgb(c))
        if n=='dessus': q.rivets((-11,-4,13),(6,-4,13),5,'#e4eef8'); q.rivets((-11,4,13),(6,4,13),5,'#e4eef8')
    s.caisse(-14,9,-6.4,6.4,4,13,SCH,1,4,1,FRA,d)
    def m(q,n):
        if n=='avant' and q.visible(n): [q.tr((16.5,v,5),(16.2,v,9),'#1e2430') for v in(-3,-1,1,3)]; q.pt(16.4,-4,8,'#fff0b0',2,2); q.pt(16.4,4,8,'#fff0b0',2,2)
        if n=='dessus': q.tr((9,0,9.6),(15,0,9.6),'#1e2430')
    s.caisse(8,16.6,-4.4,4.4,4,9.6,SCH,0,1.4,1,FRA,m); s.roue(-14.5,0,8,3,('#2a2428','#57505a','#c8c4d0')); return s.fin()   # le mitrailleur est dans la tourelle
def tourelle(r):
    s=Engin(48,48,24,34,r*math.pi/8); s.tete(-1.5,0,19,('#263c6a','#3a5a94','#6f94cc'),('#263c6a','#4a6aa4','#7a9ad0')); s.caisse(-5,5,-5,5,13,19,SCH,1,1,1,FRA,lambda q,n:(q.tr((-2,5,16),(3,5,16),'#14101a') if n=='droite' and q.visible(n) else q.tr((-2,-2,19),(2,-2,19),'#1e2430') if n=='dessus' else None),0); tube(s,4,0,16,15,0,16,2.2,FER,0); return s.fin()
def camion(r):
    s=Engin(64,60,32,40,r*math.pi/4); T=('#7a7458','#aca680','#d0caa4')
    for u in(-10,11):
        for v in(-7,7): s.roue(u,v,4.6,4.8,('#2a2428','#57505a','#c8c4d0'))
    def b(q,n):
        if n in('droite','gauche') and q.visible(n):
            v=7*(1 if n=='droite' else -1)
            for u in(-12,-6,0): q.tr((u,v,6),(u,v*.75,20),'#8a845e')
            q.tr((-16,v,7),(3,v,7),'#6e4a2a',2)
            if n: q.pt(-7,v*.88,14,'#d83a34',2,2); q.pt(-4,v*.88,14,'#d83a34',2,2); q.pt(-6,v*.88,13,'#d83a34',3,2)
        if n=='dessus': [q.tr((u,-5,20),(u,5,20),'#8a845e') for u in(-12,-6,0)]
    s.caisse(-17,4,-7,7,6,20,T,1,1,2,camo(['#b8b28c','#aca680','#c4be98'],6,None,2),b); s.caisse(5,11,-6,6,5,12,BO,0,1,1,None,lambda q,n:q.tr((11,-4,10.6),(11,4,10.6),'#a8d4e0',2) if n=='avant' and q.visible(n) else(q.tr((6,6 if n=='droite' else -6,8),(9,6 if n=='droite' else -6,8),'#4a2e1c',2) if n in('droite','gauche') and q.visible(n) else None))
    s.tete(8,-1,14.5,('#4a5a70','#7a8ca6','#a8b8cc'),('#263c6a','#4a6aa4','#7a9ad0'))
    s.caisse(11,19,-4,4,5,11,CAN,0,1,1,None,lambda q,n:([q.tr((19,v,6),(18.4,v,10),'#22202a') for v in(-2,0,2)],q.pt(19,-4,9,'#fff0b0',2,2),q.pt(19,4,9,'#fff0b0',2,2)) if n=='avant' and q.visible(n) else None); return s.fin()
def canon75(r):
    s=Engin(72,64,36,42,r*math.pi/8); s.canon(-4,0,6,-21,0,1,2.6,CAN); s.canon(-20,-3,1,-20,3,1,1.6,FER); s.roue(0,-6,7,7,BO); s.roue(0,6,7,7,BO)
    s.caisse(3,5,-7,7,4,16,CAN,0,0,0,camo(['#7e9470','#94a878','#6a7e5c'],5,None,6),lambda q,n:([q.rivets((5,-6,z),(5,6,z),5,'#c4d4b0') for z in(6,14)],q.tr((5,2,12),(5,4,12),'#14101a')) if n=='avant' and q.visible(n) else None,1); tube(s,-7,0,9,24,0,11,3.2,FER); s.caisse(-7,-3,-1.6,1.6,7,11,FER,0,0,0,None,None,0); return s.fin()
def mitr(r):
    s=Engin(50,46,25,32,r*math.pi/8)
    for u,v in((6,-5),(6,5),(-6,0)): s.canon(0,0,7,u,v,0,1,FER)
    s.caisse(-6,4,-2,2,7,10.4,NO,0,0,0,None,lambda q,n:q.tr((-4,0,10.4),(3,0,10.4),'#8a8490') if n=='dessus' else None,0)
    def f():
        a,b=s.p(4,0,9),s.p(17,0,9); s.lig(a,b,2.4,FER)
        for k in(.25,.45,.65): x=a[0]+(b[0]-a[0])*k; y=a[1]+(b[1]-a[1])*k; s.lig((x-(b[1]-a[1])*.1,y+(b[0]-a[0])*.1),(x+(b[1]-a[1])*.1,y-(b[0]-a[0])*.1),1,('#e0b850',)*3,0)
    s.l.append((s.cle(12,0,540),f)); s.canon(-1,2,8,-1,6,6,1.4,('#a87a28','#e0b040','#f8dc80')); return s.fin()
def crap(r):
    s=Engin(48,50,24,36,r*math.pi/8); s.caisse(-7,7,-6,6,0,2.4,BO,0,0,0,camo(['#8a6038','#7a5230'],4,None,4),None,0); s.canon(5,-3,2,4,0,9,1.2,FER); s.canon(5,3,2,4,0,9,1.2,FER)
    def f():
        a,b=s.p(-3,0,2),s.p(5,0,15); s.lig(a,b,5.4,FER); s.lig((a[0]+(b[0]-a[0])*.8,a[1]+(b[1]-a[1])*.8),b,6.4,FER); x,y=b; ImageDraw.Draw(s.im).ellipse([x-2,y-1.8,x+2,y+.8],fill=rgb('#100c14'))
    s.l.append((s.cle(0,0,200),f)); return s.fin()
def projo(r,f=0):
    s=Engin(48,50,24,36,r*math.pi/8)
    for u,v in((6,-5),(6,5),(-6,0)): s.canon(0,0,8,u,v,0,1.2,FER)
    def g():
        a,b=s.p(-4,0,12),s.p(3,0,12); s.lig(a,b,10,FER); s.lig(s.p(-5,0,12),s.p(-4,0,12),5,NO)
        if s.s>-.35:
            x,y=s.p(4,0,12); w=2+abs(s.s)*2.4; ImageDraw.Draw(s.im).ellipse([x-w,y-4,x+w,y+4],fill=rgb('#fff6c0'),outline=rgb('#e8b850')); ImageDraw.Draw(s.im).line([x-w+1,y-1,x+w-1,y-1],fill=rgb('#ffffff'))
    s.l.append((s.cle(0,0,500),g)); return s.fin()
# ---- le colosse : une machine de tôle rivetée, vue de profil, de face et de dos
# etat : 0 intact, 1 un tiers de vie en moins (trous, cheminée cassée), 2 deux tiers (épaule arrachée, un œil éteint, le feu dedans)
def colosse(f,vue=0,etat=0):
    W,H=164,140; p=Pt(W,H,74,128,1.0); A=('#4c5648','#76806c','#a4ae92'); F=('#333c38','#525e54','#7a8674'); f0=('#232a2c','#3a4442','#5a665e'); CU=('#6a3c1c','#a8683a','#e0a868'); AC=('#5a6470','#98a4b0','#dce6ee')
    b=[0,-2,0,-2][f]; j=[(5,-5),(0,0),(-5,5),(0,0)][f]; l=[(0,0),(0,6),(0,0),(6,0)][f]; d=lambda:ImageDraw.Draw(p.im)
    def riv(pts,c='#c4ccac'):
        for x,y in pts: p.pt(x,y,'#1c2020',2,2); p.pt(x,y,c)
    def ligne(a,q,c='#232a26',w=1): d().line([(a[0]+p.ox,a[1]+p.oy),(q[0]+p.ox,q[1]+p.oy)],fill=rgb(c),width=w)
    def trame(x0,y0,x1,y1,tex):                     # camouflage posé seulement sur la tôle claire
        I=p.im.load()
        for y in range(int(y0+p.oy),int(y1+p.oy)):
            for x in range(int(x0+p.ox),int(x1+p.ox)):
                if 0<=x<W and 0<=y<H and I[x,y][:3]==rgb(A[1])[:3]: I[x,y]=rgb(tex(x-p.ox,y-p.oy,'dessus'))
    def verin(x0,y0,x1,y1): p.lig([(x0,y0),(x1,y1)],3.6,f0); p.lig([((x0+x1)/2,(y0+y1)/2),(x1,y1)],1.8,AC,ink=0)
    # cheminées, qui fument et rougeoient
    for x,k in((-22,0),(22,-2)):
        if etat and x<0:                                                  # cheminée fendue, puis décapitée
            h=-94 if etat==1 else -86; p.poly([(x-6,-76+b),(x+6,-76+b),(x+6,h+6+b),(x+2,h+b),(x-1,h+7+b),(x-5,h+3+b)],f0); p.pt(x-3,h+7+b,'#ff8a2a' if f%2 else '#ffd860',5,2); continue
        p.poly([(x-6,-76+b),(x+6,-76+b),(x+5,-108+k+b),(x-5,-108+k+b)],f0); 
        for y in(-84,-92,-100): ligne((x-5,y+b),(x+5,y+b),'#5a665e')
        p.ell(x,-108+k+b,6,2.4,NO); p.ell(x,-108+k+b,3.4,1.2,'#ff8a2a' if f%2 else '#ffb850',ink=0); p.pt(x-5,-104+k+b,'#c83a2c',10,2)
    # jambes : cuisse, genou, vérin, tibia, pied chenillé
    def jambe(x0,dx,lv,c,g):
        px=x0+dx*1.6; kx=(x0*.75+px)/2+(3 if x0>0 else -3); ky=-22+b*.5-lv*.6; p.lig([(x0*.8,-38+b),(kx,ky)],13,c,omb=2); p.lig([(kx,ky),(px,-8-lv)],11,c,omb=2); verin(x0*.8+6,-36+b,px+5,-12-lv); p.ell(kx,ky,6,6,F if g else f0); p.ell(kx,ky,2.4,2.4,CU,ink=0)
        p.poly([(px-14,-9-lv),(px+12,-9-lv),(px+17,1-lv),(px-18,1-lv)],c,omb=2); ligne((px-15,-4-lv),(px+14,-4-lv)); riv([(px-11+i*6,-7-lv) for i in range(4)])
        for i in range(8): p.pt(px-16+i*4,-1-lv,'#1c1820',2,2)
        p.lig([(px-3,-16-lv),(px+3,-16-lv)],2,('#8a2a1c','#c83a2c','#f07050'),ink=0)
    jambe(-14,j[0],l[0],f0,0); 
    # bras arrière
    X=-40+j[1]
    if vue==0: p.lig([(-32,-68+b),(-44,-52+b),(X,-34+b)],12,f0,omb=2); verin(-36,-60+b,X-2,-36+b); p.ell(-44,-52+b,5,5,F); p.ell(X,-27+b,9,9,F,omb=2); [ligne((X-6+i*4,-24+b),(X-7+i*4,-18+b),'#1c2020',2) for i in range(4)]
    jambe(17,j[1],l[1],F,1)
    # bassin et torse
    p.poly([(-20,-42+b),(20,-42+b),(15,-32+b),(-15,-32+b)],f0,omb=2); [ligne((x,-41+b),(x,-33+b),'#1c2020') for x in range(-14,16,5)]
    p.poly([(-34,-80+b),(32,-80+b),(30,-58+b),(20,-38+b),(-20,-38+b),(-32,-58+b)],A,omb=3,lum=2); trame(-36,-82+b,34,-36+b,TANK)
    ligne((-32,-58+b),(30,-58+b)); ligne((-14,-79+b),(-18,-39+b)); ligne((20,-79+b),(18,-39+b)); riv([(-31+i*7,-77+b) for i in range(9)]); riv([(-29+i*7,-55+b) for i in range(4)]); riv([(-17+i*7,-41+b) for i in range(6)])
    if vue!=2:
        c=('#c84a14','#ff8a2a','#ffd860') if f%2==0 else('#a83a10','#f07420','#ffc050'); D=d(); CX,CY=round(p.ox-1),round(p.oy-63+b)
        def bras_(m,col):                                                # la croix, pattée, emboutie dans la tôle
            for q in([(-16-m,-6-m),(-4,-4-m),(-4,4+m),(-16-m,6+m)],[(16+m,-6-m),(4,-4-m),(4,4+m),(16+m,6+m)],[(-6-m,-14-m),(-4-m,-4),(4+m,-4),(6+m,-14-m)],[(-6-m,14+m),(-4-m,4),(4+m,4),(6+m,14+m)]): D.polygon([(CX+x,CY+y) for x,y in q],fill=rgb(col))
            D.rectangle([CX-4-m,CY-4-m,CX+4+m,CY+4+m],fill=rgb(col))
        bras_(4,'#1c2220'); bras_(3,'#5a665e'); bras_(2,'#e8e2cc'); bras_(0,'#17131b')
        for x,y in((-13,-3),(13,-3),(-13,3),(13,3),(-3,-11),(3,-11),(-3,11),(3,11)): D.point((CX+x,CY+y),fill=rgb('#6a6670'))
        D.line([CX-16,CY-6,CX-5,CY-4],fill=rgb('#4a4450')); D.line([CX-5,CY-14,CX+5,CY-14],fill=rgb('#4a4450')); D.line([CX+5,CY-4,CX+16,CY-6],fill=rgb('#4a4450'))
        p.ell(0,-41+b,9,6,F,omb=2); p.ell(0,-41+b,6,3.6,c); [D.line([(x+p.ox,-44+b+p.oy),(x+p.ox,-38+b+p.oy)],fill=rgb('#2a1c1c')) for x in(-3,0,3)]
        p.lig([(-29,-49+b),(-23,-49+b)],3,FER); p.lig([(-29,-49+b),(-38,-48+b)],2.4,FER); p.lig([(24,-49+b),(31,-48+b)],3,FER)
    else:
        for i in range(6): ligne((-12,-74+b+i*5),(14,-74+b+i*5),'#1c2020',2); ligne((-12,-72+b+i*5),(14,-72+b+i*5),'#a4ae92')
        p.lig([(-20,-76+b),(-22,-46+b)],3.4,CU);p.lig([(22,-76+b),(21,-46+b)],3.4,CU)
    # épaulières
    for x,k in((-34,0),(34,1)):
        p.ell(x,-76+b,14,11.4,A,omb=3,lum=2); trame(x-15,-90+b,x+15,-62+b,TANK); d().arc([x-10+p.ox,-84+b+p.oy,x+10+p.ox,-66+b+p.oy],20,160,fill=rgb('#232a26')); riv([(x+math.cos(a)*10.6,-76.5+b+math.sin(a)*8.2) for a in(.3,.9,1.6,2.2,2.8)])
        if etat==2 and not k:                                             # l'épaule arrachée : l'os d'acier, l'engrenage, des câbles qui pendent
            p.ell(x,-75+b,14,11,('#17131b','#241e28','#3a323e')); p.ell(x+1,-75+b,7,6.4,CU,omb=2); p.ell(x+1,-75+b,2.6,2.4,NO); [p.pt(x+1+math.cos(a*.785)*8.4,-75+b+math.sin(a*.785)*7.6,'#e0a868',2,2) for a in range(8)]
            p.poly([(x-14,-80+b),(x-7,-88+b),(x-2,-84+b),(x-9,-78+b)],A); p.lig([(x-6,-68+b),(x-9,-58+b),(x-5+f%2,-50+b)],1.4,('#7a2a20','#b8442e','#e07858')); p.lig([(x+4,-67+b),(x+3,-56+b)],1.4,NO); p.pt(x-6+f%2,-50+b,'#ffe890' if f%2 else '#8ad0ff',2,2)
            continue
        if etat and not k: continue                                       # la pointe a sauté
        p.poly([(x-3,-88+b),(x,-95+b),(x+3,-88+b)],AC)
    # tête
    p.poly([(-15,-80+b),(-15,-95+b),(-8,-105+b),(10,-105+b),(18,-95+b),(18,-80+b)],A,omb=3,lum=2); trame(-16,-106+b,19,-79+b,TANK); ligne((1,-104+b),(1,-97+b),'#e0e8c8'); riv([(-12+i*5,-82+b) for i in range(6)])
    if vue!=2:
        x0=-10 if vue else -9; p.poly([(x0,-96+b),(19 if not vue else 13,-96+b),(18 if not vue else 13,-87+b),(x0+1,-87+b)],'#14101a')
        for x in((-4,8) if vue==0 else(-6,6)):
            if etat==2 and x<0: p.pt(x,-94+b,'#4a2a2a',6,4); p.pt(x+2,-93+b,'#8ad0ff' if f==1 else '#241e28',2,2); continue
            p.pt(x,-94+b,'#ffe890',6,2); p.pt(x,-92+b,'#ff8a2a',6,2); p.pt(x+2,-94+b,'#ffffff',2,1)
        [ligne((-4+i*4,-85+b),(-4+i*4,-81+b),'#14101a',2) for i in range(5)]
    else: [ligne((-8,-98+b+i*4),(11,-98+b+i*4),'#232a26',2) for i in range(4)]
    if not etat: p.lig([(10,-105+b),(13,-116+b)],1.4,FER); p.pt(12,-118+b,'#ff5a3c' if f%2 else '#8a2a1c',3,2)
    else: p.lig([(10,-105+b),(12,-111+b),(18,-109+b)],1.4,FER)
    if etat==2:                                                           # le crâne ouvert, le flanc crevé : on voit le feu
        for P_,g_ in(([(-15,-96+b),(-8,-105+b),(-1,-105+b),(-4,-99+b),(-9,-98+b),(-11,-92+b)],0),([(-33,-60+b),(-24,-57+b),(-25,-51+b),(-17,-47+b),(-19,-39+b),(-24,-43+b),(-30,-53+b)],1),([(20,-54+b),(29,-59+b),(27,-50+b),(20,-42+b)],1)):
            p.poly(P_,('#17131b','#2a1a1c','#2a1a1c'))
            x_=sum(q[0] for q in P_)/len(P_); y_=sum(q[1] for q in P_)/len(P_); p.pt(x_-2,y_,'#ff8a2a' if f%2 else '#ffb850',4,3); p.pt(x_-1,y_-1+f%2,'#ffe890',2,2)
            q=P_[0]; ligne(q,P_[1],'#c8ccb4')
    # bras canon
    if vue==0:
        p.lig([(37,-68+b),(50,-55+b),(54,-47+b)],13,A,omb=2); p.ell(50,-55+b,6,6,F); p.ell(50,-55+b,2.4,2.4,CU,ink=0); verin(40,-62+b,52,-46+b)
        p.lig([(50,-46+b),(62,-46+b)],14,F,omb=2); p.lig([(62,-46+b),(76,-46+b)],8,FER,omb=2)
        for x in(64,69): ligne((x,-50+b),(x,-42+b),'#22202a')
        p.ell(77,-46+b,2.4,5,NO); p.pt(77,-48+b,'#0c0a10',2,5); [p.pt(52+i*4,-51+b,'#ffd860' if i%2 else '#1c1820',3,2) for i in range(4)]
    else:
        for sx in(-1,1):
            p.lig([(37*sx,-68+b),(45*sx,-50+b),(43*sx+j[0 if sx<0 else 1]*.6,-34+b)],12,A if sx>0 else F,omb=2); p.ell(45*sx,-51+b,5,5,F); p.ell(43*sx+j[0 if sx<0 else 1]*.6,-27+b,9,9,F,omb=2)
            if vue==1 and sx>0: p.ell(43+j[1]*.6,-27+b,4.6,4.6,NO)
    # plaques rapportées, chaînes, tôle qui a vécu
    if vue!=2:
        for x,y,w,h in((-31,-72,8,7),(22,-53,7,8)): D=d(); X,Y=x+p.ox,y+b+p.oy; D.rectangle([X,Y,X+w,Y+h],fill=rgb('#8a6a4a'),outline=rgb('#231a1c')); D.line([X+1,Y+1,X+w-1,Y+1],fill=rgb('#b89066')); [D.point((X+a,Y+c),fill=rgb('#e0c8a0')) for a in(1,w-1) for c in(1,h-1)]
        for x0,x1 in((-33,-20),(20,31)) if etat<2 else():
            for i in range(12): t=i/11; x=x0+(x1-x0)*t; y=-60+b+math.sin(t*3.14)*(7+f%2); p.pt(x,y,'#d0d4dc' if i%2 else '#5a6470',2,2 if i%2 else 1)
    I=p.im.load(); R=random.Random(9)
    for y in range(H):
        for x in range(W):
            c=I[x,y]
            if not c[3] or sum(c[:3])<150 or c[0]>c[2]+60 and c[0]>170: continue
            n1=bruit2(x*.45,y*.45-b*.45,3); n2=bruit2(x*.11,y*.11-b*.11,5); q=list(c[:3])
            q=[w*(.9+.2*n2) for w in q]; Y=y-p.oy
            v=lambda t,k:[w+(o-w)*k for w,o in zip(q,t)]
            if n1>.8 and n2>.45: q=v((138,76,42),.62)
            elif bruit2(x*.9,1,7)>.78 and n1>.4 and Y<-34: q=v((112,66,42),.34)
            if Y>-14-8*n2: q=v((92,68,44),.62 if n1>.3 else .35)
            if etat:
                for hx,hy,hr in((-22,-52,3.6),(24,-74,3.4),(38,-80,3.4),(9,-100,2.6),(16,-46,3),(-9,-74,2.4))+(((10,-62,3.4),(27,-66,3.2),(-14,-56,3),(18,-24,3),(-14,-30,3)) if etat>1 else()):
                    e=math.hypot(x-p.ox-hx,y-p.oy-b-hy)
                    if e<hr: q=[24,16,20] if e<hr-1.3 or (f+int(hx))%3 else [255,150,60]
                    elif e<hr+1: q=v((210,196,170),.6)
                    elif e<hr+7: q=v((30,24,28),.6*(1-(e-hr)/8))
            I[x,y]=(*[max(0,min(255,int(w))) for w in q],255)
    for _ in range(46):
        x,y=R.randint(-34,34)+p.ox,R.randint(-78,-36)+p.oy+b
        for i in range(R.randint(1,4)):
            if 0<=y+i<H and I[x,y+i][3] and sum(I[x,y+i][:3])>260: q=I[x,y+i]; I[x,y+i]=((q[0]+140)//2,(q[1]+76)//2,(q[2]+40)//2,255)
    return p.im,p.ox,p.oy
TANK=camo(['#76806c','#8c8a5e','#5c6a68','#7e6c50'],11,'#3a423a',17)
def abime(fn,*a):
    MAL[0]=1
    try: return fn(*a)
    finally: MAL[0]=0
def palette_(listes,n):                            # une petite palette par engin : du vrai pixel art, et un atlas léger
    ims=[s[0] for l in listes for s in l]; V=[]
    for im in ims: V+= [c[:3] for c in im.getdata() if c[3]>90]
    B=Image.new('RGB',(512,len(V)//512+1)); B.putdata(V); q=B.quantize(n,method=0,dither=0); P=q.getpalette()[:n*3]; T=[tuple(P[i:i+3]) for i in range(0,len(P),3)]; M={}
    def pres(c):
        if c not in M: M[c]=min(T,key=lambda t:2*(t[0]-c[0])**2+4*(t[1]-c[1])**2+3*(t[2]-c[2])**2)
        return M[c]
    for l in listes:
        for i,(im,ox,oy) in enumerate(l): o=Image.new('RGBA',im.size,(0,0,0,0)); o.putdata([(*pres(c[:3]),255) if c[3]>90 else(0,0,0,0) for c in im.getdata()]); l[i]=(o,ox,oy)
def brule_(im,k=.42):                              # la tôle après l'incendie
    I=im.load()
    for y in range(im.height):
        for x in range(im.width):
            c=I[x,y]
            if c[3]: n=bruit2(x*.3,y*.3,4); l=(c[0]+c[1]+c[2])/3; I[x,y]=(*[int(min(255,(w*.35+l*.65)*(k+.28*n)+t)) for w,t in zip(c[:3],(14,8,8) if n<.75 else(34,16,6))],255)
    return im
def epave_engin(fn,r,f=0):
    im,ox,oy=abime(fn,r,0); im=brule_(im); D=ImageDraw.Draw(im); R=random.Random(r)
    for _ in range(5):                                                        # des braises dans les trous
        x,y=ox+R.randint(-14,14),oy-R.randint(8,20)
        if 0<=x<im.width-2 and 0<=y<im.height and im.getpixel((x,y))[3]: D.rectangle([x,y,x+1,y],fill=rgb('#ff8a2a' if R.random()<.6 else '#ffd860'))
    return im,ox,oy
def epave_colosse(f,chute=None):                   # f : braises ; chute 0 à 2 : il tombe à genoux, puis en avant
    src,ox,oy=colosse(0,1,2); W,H=190,150; o=Image.new('RGBA',(W,H),(0,0,0,0)); X,Y=95,136; R=random.Random(12)
    haut=src.copy(); jambes=src.copy()                                         # les bras partent avec le buste, pas avec les jambes
    for y in range(src.height):
        for x in range(src.width):
            if y<oy-34 or abs(x-ox)>32 and y<oy-12: jambes.putpixel((x,y),(0,0,0,0))
            else: haut.putpixel((x,y),(0,0,0,0))
    jambes=jambes.crop((0,oy-34,src.width,src.height))
    k=3 if chute is None else chute; ang,dy=((-3,10),(-9,22),(-15,30),(-17,34))[k]
    if k<2: o.alpha_composite(jambes.resize((jambes.width,max(6,jambes.height-dy))),(X-ox,Y-34+dy))
    D=ImageDraw.Draw(o)
    if k>1:                                                                    # un tas de tôles, de jambes et de rouages
        p=Pt(W,H,X,Y,1); f0=('#232a2c','#3a4442','#5a665e'); F=('#333c38','#525e54','#7a8674')
        for _ in range(26): x,y=R.uniform(-56,54),R.uniform(-9,2); a=R.uniform(-.6,.6); l=R.uniform(5,12); p.poly([(x-l,y+a*4),(x+l*.7,y-3-a*4),(x+l,y+1),(x-l*.6,y+4)],R.choice([f0,F,F,FER]))
        p.lig([(-52,-3),(-34,-15),(-18,-6)],11,F,omb=2); p.ell(-34,-15,6,6,f0); p.lig([(30,-6),(50,-14),(62,-2)],11,F,omb=2); p.ell(50,-14,6,6,f0); p.ell(-60,-5,8,7,F,omb=2); p.ell(66,-4,6,6,('#6a3c1c','#a8683a','#e0a868')); p.ell(66,-4,2,2,NO)
        o.alpha_composite(p.im)
    t=haut.rotate(ang,Image.NEAREST,center=(ox,oy-40)); o.alpha_composite(t,(X-ox,Y-oy+dy))
    if k>2:
        o=brule_(o,.5); D=ImageDraw.Draw(o)
        for i in range(26):
            x,y=X+R.randint(-44,44),Y-R.randint(3,66)
            if o.getpixel((x,y))[3] and (i+f)%4: D.rectangle([x,y,x+1+i%2,y],fill=rgb(('#ff8a2a','#ffd860','#c84a14')[(i+f)%3]))
    return o,X,Y
