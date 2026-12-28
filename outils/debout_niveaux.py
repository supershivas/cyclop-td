# Les unités qui changent de silhouette à chaque niveau (essai : le canon). n : niveau 0 à 3 ; spe : 0 Perforant, 1 Shrapnel, au-delà du niveau 1.
# Seul le contour se lit sur un téléphone : on change les masses (bouclier, tube, roues), pas seulement les couleurs.
import math
from debout_outils import *
from debout_engins import Engin,camo,tube,CAN,FER,BO,NO
OR=('#8a5a18','#e0a830','#ffe088'); BLEU=('#22345c','#3f5f98','#7a9ccc'); ROU=('#6a1c22','#b8323a','#e8686a'); AC=('#4a5668','#8494a8','#ccd8e4'); NOI=('#1c1a26','#3a3848','#64627a')
def fanion(s,u,v,z,h):                              # la hampe et le drapeau, qui flotte vers l'arrière
    def f():
        x,y=s.p(u,v,z); D=ImageDraw.Draw(s.im); D.rectangle([x-1,y-h-1,x+1,y],fill=INK); D.line([x,y-h,x,y-1],fill=rgb('#e8c050'))
        D.rectangle([x+1,y-h-1,x+12,y-h+7],fill=INK)
        for i,c in enumerate(('#3458a8','#f4ecd8','#c8323a')): D.rectangle([x+2+i*3,y-h+(i==1),x+4+i*3,y-h+5+(i==1)],fill=rgb(c))
    s.l.append((s.cle(u,v,z*60+200),f))
def anneau(s,u,z,w,c,L=2.2): s.l.append((s.cle(u*.6,0,z*60)+.5,lambda:s.lig(s.p(u-L/2,0,z),s.p(u+L/2,0,z),w,c)))
def bouclier(s,u,l,z0,z1,c,tons,or_=0,ailes=0):     # plaque rivetée ; ailes : deux pans repliés vers l'arrière
    def d(q,n):
        if n=='avant' and q.visible(n):
            q.rivets((u+2,-l+1,z1-1.6),(u+2,l-1,z1-1.6),6,'#e8e4c8'); q.rivets((u+2,-l+1,z0+2),(u+2,l-1,z0+2),6,'#e8e4c8'); q.tr((u+2,l*.35,z1-4.5),(u+2,l*.7,z1-4.5),'#14101a',2)
            if or_: q.tr((u+2,-l+.6,z1-.4),(u+2,l-.6,z1-.4),'#ffd860',2); q.tr((u+2,-l+.6,z0+1),(u+2,l-.6,z0+1),'#e0a830',1)
        if n=='dessus' and or_: q.tr((u+1,-l+.5,z1),(u+1,l-.5,z1),'#ffe088',2)
    t=camo(tons,5,None,6); s.caisse(u,u+2,-l,l,z0,z1,c,0,0,0,t,d,1)
    if ailes:
        for v in(-l,l-1.6): s.caisse(u-ailes,u,v,v+1.6,z0+1,z1-1.5,c,0,0,0,t,lambda q,n:q.rivets((u-ailes+1,v+(1.6 if n=='droite' else 0),z1-3),(u,v+(1.6 if n=='droite' else 0),z1-3),4,'#e8e4c8') if n in('droite','gauche') and q.visible(n) else None,0)
def affut(s,L,w,c=CAN,e=0):                         # la flèche, seule ou double, et sa bêche
    if not e: s.canon(-4,0,6,-L,0,1,w,c); s.canon(1-L,-3,1,1-L,3,1,1.6,FER); return
    for k in(-1,1): s.canon(-4,3*k,6,-L,e*k,1,w,c); s.canon(1-L,e*k-2,1,1-L,e*k+2,1,1.8,FER)
def canon(r,n=0,spe=0):
    s=Engin(120,110,60,70,r*math.pi/8); G=['#7e9470','#94a878','#6a7e5c']; B=['#4a6ca4','#5c80b8','#3e5c90']; T=['#a88a50','#c0a060','#907440']; N=['#46485c','#585a72','#383a4c']
    if n==0:                                        # petit, nu, tout en bois
        affut(s,19,2.2,BO)
        for v in(-5,5): s.roue(-1,v,6,6,BO)
        s.canon(-1,-5,6,-1,5,6,1.6,FER); tube(s,-7,0,8,17,0,10,2.8,FER); s.caisse(-8,-4,-1.4,1.4,6,9.6,FER,0,0,0,None,None,0)
    elif n==1:                                      # le bouclier et de vraies roues
        affut(s,21,2.6)
        for v in(-7,7): s.roue(-1,v,7,7,BO)
        bouclier(s,3,10,4,20,CAN,G,0,4); tube(s,-7,0,9,25,0,11.5,3.4,FER); s.caisse(-8,-3,-1.8,1.8,7,11.4,FER,0,0,0,None,None,0)
    elif n==2 and spe==0:                           # Perforant : long, fin, bleu acier, frein de bouche
        affut(s,24,2.8,BLEU,6)
        for v in(-8,8): s.roue(-1,v,7.5,7.5,FER)
        bouclier(s,3,8.5,4,18,BLEU,B); tube(s,-9,0,10,34,0,13.5,3.2,AC); anneau(s,34,13.5,6.4,NOI,3); s.caisse(-10,-4,-2,2,7.5,12.4,AC,0,0,0,None,None,0)
    elif n==2:                                      # Shrapnel : court, ventru, sable, gueule levée
        affut(s,21,3.2,BO,6)
        for v in(-8,8): s.roue(-1,v,7.5,7.5,BO)
        bouclier(s,3,9,4,13,CAN,T); tube(s,-7,0,9,15,0,17,8,NOI); s.caisse(-9,-3,-3,3,6,12.5,NOI,0,0,0,None,None,0)
    elif spe==0:                                    # niveau 4 : une pièce de siège, tube immense cerclé d'or, blindage à ailes
        affut(s,27,3.6,BLEU,9)
        for v in(-12,-8,8,12): s.roue(-1,v,9.5,9.5,FER)
        s.caisse(-12,8,-6,6,5,10,BLEU,2,2,0,camo(B,5,None,3),None,1); bouclier(s,6,12,5,25,BLEU,B,1,9)
        tube(s,-13,0,15,46,0,20,5.4,AC); [anneau(s,u,15+(u+13)*.085,7.4,OR) for u in(14,24)]; anneau(s,46,20,10,OR,4); s.caisse(-15,-6,-3.4,3.4,11,18.6,AC,0,0,0,None,None,0); fanion(s,-3,-11,22,17)
    else:                                           # niveau 4 : deux gueules énormes côte à côte, capot rouge et or
        affut(s,25,3.8,NOI,9)
        for v in(-13,-9,9,13): s.roue(-1,v,9,9,FER)
        s.caisse(-11,7,-7,7,5,10,ROU,2,2,0,None,None,1); bouclier(s,5,13,5,17,ROU,['#a83038','#bc4046','#8e262e'],1,8)
        for v in(-5.6,5.6):
            tube(s,-8,v,11,20,v*1.05,24,10,NOI)
            s.l.append((s.cle(16,v,24*60)+.8,lambda v=v:(s.lig(s.p(17.5,v*1.04,22.8),s.p(20.5,v*1.05,24.2),12.4,OR),ImageDraw.Draw(s.im).ellipse([s.p(20.5,v*1.05,24.2)[0]-3,s.p(20.5,v*1.05,24.2)[1]-3,s.p(20.5,v*1.05,24.2)[0]+3,s.p(20.5,v*1.05,24.2)[1]+2],fill=rgb('#100c14')))))
        fanion(s,-5,-12,16,18)
    return s.fin()
def rond(s,u,v,z,w): x,y=s.p(u,v,z); ImageDraw.Draw(s.im).ellipse([x-w,y-w,x+w,y+w*.8],fill=rgb('#100c14'))
def pied(s,h=7,e=5,w=1,c=FER):
    for u,v in((e+1,-e),(e+1,e),(-e-1,0)): s.canon(0,0,h,u,v,0,w,c)
def futs(s,L,u0,u1,w,c,bout=None):                  # plusieurs tubes parallèles : (v, z) de chacun, du fond vers l'avant
    for v,z in L: tube(s,u0,v,z,u1,v,z+1,w,c,0)
    if bout:
        for v,z in L: s.l.append((s.cle(u1*.8,v,z*60)+.6,lambda v=v,z=z:(s.lig(s.p(u1-1.5,v,z+1),s.p(u1+1,v,z+1),w+1.6,bout),rond(s,u1+1,v,z+1,max(1,w*.3)))))
def mitrailleuse(r,n=0,spe=0):
    s=Engin(110,100,55,64,r*math.pi/8); LA=('#7a5418','#e0b040','#fff0a0')
    if n==0: pied(s); s.caisse(-6,3,-1.5,1.5,7,10,NO,0,0,0,None,None,0); tube(s,3,0,8.8,16,0,9.2,2,FER,0)
    elif n==1:                                      # le manchon d'eau et un petit bouclier
        pied(s,8,6,1.4); s.caisse(-8,2,-2,2,8,12,NO,0,0,0,None,None,0); bouclier(s,3,6.5,5,17,CAN,['#7e9470','#94a878','#6a7e5c']); tube(s,5,0,10,20,0,10.6,4,CAN,0); tube(s,20,0,10.6,24,0,10.8,1.8,FER,0)
    elif n==2 and spe==0:                           # Jumelée : deux tubes longs, bleu acier
        pied(s,9,7,1.8,BLEU); s.caisse(-9,2,-5,5,9,14,BLEU,0,0,0,None,None,0); futs(s,[(-3.6,12),(3.6,12)],2,27,2.8,AC,NOI); s.canon(-9,-4,12,-12,-4,12,2,OR); s.canon(-9,4,12,-12,4,12,2,OR)
    elif n==2:                                      # Barrage : un gros fût à ailettes derrière un large bouclier sable
        pied(s,8,8,2,BO); s.caisse(-9,2,-3,3,8,15,NOI,0,0,0,None,None,0); bouclier(s,3,11,3,17,CAN,['#a88a50','#c0a060','#907440'],0,4); tube(s,5,0,11.5,21,0,12.5,7,NOI,0)
        for u in(8,11,14,17): anneau(s,u,11.5+(u-5)*.06,9,FER,1.2)
    elif spe==0:                                    # niveau 4 : quatre tubes sur un affût tournant, blindé de bleu et d'or
        s.caisse(-9,9,-9,9,0,4,BLEU,1,1,1,None,None,1); s.caisse(-5,5,-4,4,4,11,AC,1,1,0,None,None,0); s.caisse(-11,4,-7,7,11,21,BLEU,2,0,1,camo(['#4a6ca4','#5c80b8','#3e5c90'],5,None,3),None,0); bouclier(s,4,11,8,24,BLEU,['#4a6ca4','#5c80b8','#3e5c90'],1,7)
        futs(s,[(-5,13),(5,13),(-5,19.5),(5,19.5)],5,32,3,AC,OR); fanion(s,-7,-9,20,16)
    else:                                           # niveau 4 : un énorme barillet de six tubes
        for v in(-11,11): s.roue(-1,v,8,8,FER)
        s.canon(-4,0,7,-22,0,1,3.4,NOI); s.caisse(-12,3,-6,6,8,20,ROU,2,0,1,None,None,0); bouclier(s,3,12,5,20,ROU,['#a83038','#bc4046','#8e262e'],1,6)
        futs(s,[(4.4*math.cos(k*math.pi/3+.5),15+4.4*math.sin(k*math.pi/3+.5)) for k in range(6)],5,28,2.8,NOI)
        for u in(12,26): s.l.append((s.cle(u*.7,0,17*60)+.7,lambda u=u:s.lig(s.p(u-1.4,0,15.6),s.p(u+1.4,0,15.8),13.5,OR)))
        fanion(s,-8,-9,18,17)
    return s.fin()
def mortier(s,u0,z0,u1,z1,v,w,c,bord=None):         # un tube court, gueule en l'air
    def f():
        a,b=s.p(u0,v,z0),s.p(u1,v,z1); s.lig(a,b,w,c); t=lambda k:(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k); s.lig(t(.8),b,w+2,bord or c); x,y=b; e=w*.36; ImageDraw.Draw(s.im).ellipse([x-e,y-e*.8,x+e,y+e*.5],fill=rgb('#100c14'))
    s.l.append((s.cle((u0+u1)/2,v,z0*60+200),f))
def crapouillot(r,n=0,spe=0):
    s=Engin(100,100,50,66,r*math.pi/8); PL=['#8a6038','#7a5230']
    if n==0: s.caisse(-6,6,-5,5,0,2,BO,0,0,0,camo(PL,4,None,4),None,0); s.canon(4,-3,2,3,0,8,1.2,FER); s.canon(4,3,2,3,0,8,1.2,FER); mortier(s,-3,2,4,12,0,4.4,FER)
    elif n==1:                                      # une vraie plaque de fer, des haubans, un tube plus gros
        s.caisse(-9,9,-7,7,0,3,CAN,0,0,0,camo(['#7e9470','#94a878','#6a7e5c'],5,None,6),None,0); s.canon(8,-6,3,3,0,12,1.6,FER); s.canon(8,6,3,3,0,12,1.6,FER); mortier(s,-5,3,5,18,0,7,CAN)
    elif n==2 and spe==0:                           # Gros calibre : une marmite noire
        s.caisse(-11,11,-9,9,0,4,NOI,0,0,0,None,None,0)
        for v in(-8,8): s.caisse(-6,6,v-1.4,v+1.4,4,13,CAN,2,2,0,camo(['#a88a50','#c0a060','#907440'],5,None,6),None,0)
        mortier(s,-5,6,5,20,0,13,NOI,FER)
    elif n==2:                                      # Cadence : trois tubes fins en éventail, bleu acier
        s.caisse(-9,9,-11,11,0,3,BLEU,0,0,0,None,None,0)
        for v in(-7,0,7): s.canon(8,v,3,3,v,11,1.2,FER); mortier(s,-5,3,5,20,v,4.6,AC,NOI)
    elif spe==0:                                    # niveau 4 : le mortier de siège
        s.caisse(-15,15,-13,13,0,5,NOI,1,1,1,None,lambda q,n:q.rivets((-12,13 if n=='droite' else -13,3),(12,13 if n=='droite' else -13,3),8,'#e8c050') if n in('droite','gauche') and q.visible(n) else None,0)
        for v in(-12,12): s.caisse(-8,8,v-1.8,v+1.8,5,19,ROU,3,3,0,camo(['#a83038','#bc4046','#8e262e'],5,None,3),None,0); s.canon(0,v,17,0,v*1.2,17,5,OR)
        mortier(s,-7,8,7,31,0,19,NOI,OR); fanion(s,-11,-12,5,30)
    else:                                           # niveau 4 : l'orgue, six tubes sur deux rangs
        s.caisse(-14,13,-14,14,0,5,BLEU,1,1,1,None,None,0); s.caisse(-9,6,-13,13,5,11,BLEU,1,3,0,camo(['#4a6ca4','#5c80b8','#3e5c90'],5,None,3),None,0)
        for u in(5,-5):
            for v in(-9,0,9): mortier(s,u-5,8,u+4,(25 if u>0 else 30),v,6.4,AC,OR)
        fanion(s,-12,-13,6,30)
    return s.fin()
def fm(r):                                          # le fusil-mitrailleur, sur son bipied
    s=Engin(50,46,25,32,r*math.pi/8); s.canon(10,0,6,12,-3,0,1,FER); s.canon(10,0,6,12,3,0,1,FER); s.canon(-7,0,5.4,-2,0,6,2.4,BO); s.canon(-2,0,6,6,0,6.6,2.4,NOI); s.canon(0,1,6,1,3.4,4,2.6,OR); tube(s,6,0,6.6,16,0,7.2,1.6,FER,0); return s.fin()
def long(r):                                        # le fusil à lunette du guetteur
    s=Engin(60,50,30,34,r*math.pi/8); s.canon(-6,0,5.6,2,0,6.4,2.2,BO); tube(s,2,0,6.4,21,0,8,1.6,AC,0); s.canon(-1,0,8.6,4,0,9,1.6,NOI); s.canon(4,0,9,5,0,9.1,1.8,('#5a90b8','#8ad0f0','#d8f6ff')); return s.fin()
def poste(n,spe,devant):                            # l'abri des tirailleurs, tourné vers le front. devant : ce qui passe par-dessus les hommes
    p=Pt(100,110,50,80); P1=('#5a3a24','#8a6038','#b08450')
    def sacs(R,n_,h,cs=SACS):
        for i in range(n_):
            a=-1.5+3*i/(n_-1); x,y=math.cos(a)*R,math.sin(a)*R*.8
            if (y>1)!=devant: continue
            for j in range(h): p.ell(x+(j&1)*.7,y-2-j*3,3.8,2.4,cs)
    def drap(x,y,h): p.lig([(x,y),(x,y-h)],1.4,OR); [p.poly([(x+1+i*4,y-h+(i==1)),(x+5+i*4,y-h+(i==1)),(x+5+i*4,y-h+8+(i==1)),(x+1+i*4,y-h+8+(i==1))],c,ink=1 if i==0 else 0) for i,c in enumerate(('#3458a8','#f4ecd8','#c8323a'))]
    if n==0: sacs(17,8,1)
    elif n==1:                                      # un parapet de rondins à créneaux
        sacs(18,9,2)
        if not devant: p.lig([(-13,-9),(-13,-24)],1.6,P1); p.ell(-10,-24,3.4,2,FER); p.ell(-8,-24,1.2,1.2,'#a8e0f8',ink=0)
    elif n==2 and spe==0:                           # Tireurs : une plate-forme de guet
        if not devant:
            for x in(-9,9): p.lig([(x,6),(x*.86,-14)],2,P1)
            p.lig([(-9,2),(8,-10)],1.4,P1); p.lig([(9,2),(-8,-10)],1.4,P1); p.poly([(-12,-20),(12,-20),(13,-13),(-13,-13)],BO)
            for x in(-6,0,6): p.lig([(x,-19),(x,-14)],.6,'#5a3a24',ink=0)
        sacs(19,9,1)
    elif n==2:                                      # Fusil-mitrailleur : un muret de fer et de sacs
        sacs(19,9,2)
        if devant:
            for y,x in((-3,19),(9,13)): p.poly([(x-3,y-9),(x+3,y-11),(x+3,y+1),(x-3,y+3)],CAN); p.pt(x-1,y-6,'#14101a',2,2)
    elif spe==0:                                    # niveau 4 : la tour de guet, son toit bleu et or
        if not devant:
            for x in(-11,11): p.lig([(x,6),(x*.8,-34)],2.6,P1)
            for a,b in((4,-14),(-14,-32)): p.lig([(-10,a),(9,b)],1.4,P1); p.lig([(10,a),(-9,b)],1.4,P1)
            p.poly([(-15,-40),(15,-40),(16,-31),(-16,-31)],BLEU); p.lig([(-15,-40),(15,-40)],1.6,OR,ink=0)
            p.lig([(-12,-40),(-12,-61)],1.6,P1); p.lig([(12,-40),(12,-61)],1.6,P1)
        sacs(20,9,2)
        if devant: p.poly([(-17,-60),(0,-71),(17,-60)],BLEU); p.lig([(-17,-60),(17,-60)],1.8,OR); drap(0,-70,9)
    else:                                           # niveau 4 : le fortin d'acier, trois fentes
        if not devant:
            p.ell(0,3,23,10,NOI); p.poly([(-23,3),(-22,-6),(-16,-16),(-6,-21),(6,-21),(16,-16),(22,-6),(23,3)],ROU,omb=3,lum=2)
            for x,y in((-19,-6),(-13,-13),(-5,-17),(5,-17),(13,-13),(19,-6)): p.pt(x,y,'#f0b0a0')
            p.lig([(-21,-3),(-8,0),(8,0),(21,-3)],4,NOI,ink=0); p.lig([(-22,2),(-9,6),(9,6),(22,2)],1.8,OR,ink=0)
            p.ell(0,-21,8,4.5,OR); p.ell(0,-22,6,3,NOI,ink=0); drap(-13,-17,20)
        else: sacs(24,11,1)
    return p.im,50,80
SORTES=[('1',0,0),('2',1,0),('3a',2,0),('3b',2,1),('4a',3,0),('4b',3,1)]
PIECES=(('canon',canon),('mitrailleuse',mitrailleuse),('crapouillot',crapouillot))
def ajouter(A):
    for m,f in PIECES:
        for k,n,p in SORTES: A['a_'+m+k]=[f(r,n,p) for r in range(16)]
    for k,n,p in SORTES: A['t_guet'+k]=[poste(n,p,False)]; A['t_guet_d'+k]=[poste(n,p,True)]
    A['a_fm']=[fm(r) for r in range(16)]; A['a_long']=[long(r) for r in range(16)]
if __name__=='__main__':
    import sys
    for m,f in PIECES[1:]:
        P=Image.new('RGBA',(6*92,6*80),rgb('#a07c4c'))
        for j,(k,n,p) in enumerate(SORTES):
            for i,r in enumerate((0,2,4,7,10,13)): im,ox,oy=f(r,n,p); P.paste(im,(i*92+46-ox,j*80+50-oy),im)
        P.resize((P.width*2,P.height*2),Image.NEAREST).save(sys.argv[1]+m+'.png')
    P=Image.new('RGBA',(6*92,120),rgb('#a07c4c'))
    for j,(k,n,p) in enumerate(SORTES):
        for d in(False,True): im,ox,oy=poste(n,p,d); P.paste(im,(j*92+46-ox,90-oy),im)
    P.resize((P.width*2,P.height*2),Image.NEAREST).save(sys.argv[1]+'poste.png')
