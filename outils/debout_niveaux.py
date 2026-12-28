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
def lampe(s,u,v,z,r,c,vitre=('#ffd860','#fff6c0','#ffffff'),L=8):   # un projecteur rond : le fût, puis le verre s'il nous regarde
    def f():
        s.lig(s.p(u-L,v,z),s.p(u,v,z),r*1.9,c); a=s.p(u,v,z); e=abs(s.s)*r*.8+1.6; D=ImageDraw.Draw(s.im)
        if s.s>-.35: x,y=a; D.ellipse([x-e-1,y-r-1,x+e+1,y+r+1],fill=INK); D.ellipse([x-e,y-r,x+e,y+r],fill=rgb(vitre[1]),outline=rgb(vitre[0])); D.line([x-e+2,y-r*.4,x+e-2,y-r*.4],fill=rgb(vitre[2]))
    s.l.append((s.cle(u*.7,v,z*60),f))
def cornet(s,u,v,z,L,r,c):                          # le grand cornet d'écoute, qui s'évase
    def f():
        for k in range(6): a=k/5; s.lig(s.p(u+L*a-1,v,z),s.p(u+L*a+L/5,v,z),2+r*2*a**1.6,c)
        if s.s>-.35: x,y=s.p(u+L*1.2,v,z); e=abs(s.s)*r*.8+1.4; ImageDraw.Draw(s.im).ellipse([x-e,y-r+1,x+e,y+r-1],fill=rgb('#2a1a18'))
    s.l.append((s.cle(u+L*.6,v,z*60),f))
RGE=('#c83a2c','#ff8a6a','#ffe0d0')
def projecteur(r,n=0,spe=0):
    s=Engin(100,110,50,80,r*math.pi/8); B=['#4a6ca4','#5c80b8','#3e5c90']; RO=['#a83038','#bc4046','#8e262e']
    if n==0: pied(s,8,5,1); lampe(s,3,0,11,3.6,FER,L=5)
    elif n==1: pied(s,10,7,1.8,CAN); s.caisse(-3,3,-6.5,6.5,9,11,CAN,0,0,0,None,None,0); lampe(s,4,0,15,6.2,CAN,L=8)
    elif n==2 and spe==0:                           # Phare : un mât et une grande lampe
        s.caisse(-6,6,-6,6,0,3,BLEU,1,1,1,None,None,0)
        for v in(-4,4): s.canon(0,v,3,0,v*.6,22,1.8,AC)
        s.canon(0,-4,8,0,3,16,1,AC); s.canon(0,4,8,0,-3,16,1,AC); lampe(s,5,0,28,8.4,BLEU,L=10)
    elif n==2:                                      # Repérage : une lampe rouge entre deux cornets
        pied(s,10,8,2,BO); s.canon(0,-9,13,0,9,13,2.2,BO); lampe(s,4,0,19,5,NOI,RGE,7)
        for v in(-9,9): cornet(s,-6,v,13,13,5,CAN)
    elif spe==0:                                    # niveau 4 : le phare
        s.caisse(-11,11,-11,11,0,5,BLEU,1,1,1,None,None,1); s.caisse(-8,8,-8,8,5,30,AC,3,3,3,lambda a,b,k:'#f0ead8' if int((b if k!='dessus' else 0)/11)%2 else '#3f5f98',None,0); s.caisse(-8,8,-8,8,30,33,OR,0,0,0,None,None,0)
        lampe(s,8,0,43,10.5,BLEU,L=14); fanion(s,-3,0,54,13)
    else:                                           # niveau 4 : quatre cornets géants et l'œil rouge
        for v in(-12,12): s.roue(-2,v,7,7,FER)
        s.caisse(-9,7,-9,9,6,13,ROU,1,1,0,camo(RO,5,None,3),None,0); s.canon(-3,0,13,-3,0,30,3,NOI); s.canon(-3,-12,22,-3,12,22,2.4,NOI); lampe(s,6,0,22,6,ROU,RGE,8)
        for v,z in((-13,16),(13,16),(-13,32),(13,32)): cornet(s,-8,v,z,17,7,OR if z>20 else CAN)
        fanion(s,-5,0,34,17)
    return s.fin()
def abri(n,spe,casse=0):                            # l'abri des sapeurs : une cagna, puis un vrai chantier
    p=Pt(110,110,55,80); T=('#6a4a2c','#92683c','#b88a54'); TO=('#3a4a5a','#5c7488','#8ca4b8'); L=lambda a,w,c,**k:p.lig(a,w,c,**k)
    def porte(x,l=5,h=11): p.poly([(x-l,4),(x-l,-h+4),(x+l,-h+4),(x+l,4)],'#2a1a18')
    def fen(x,y): p.pt(x,y,'#2a1a18',7,6); p.pt(x+1,y+1,'#ffd860',5,4)
    def planches(x0,x1,h):
        p.poly([(x0,4),(x0,-h),(x1,-h),(x1,4)],BO,omb=2)
        for y in range(int(-h)+3,4,4): p.pt(x0+1,y,'#6a4628',x1-x0-1,1)
    def drap(x,y,h): L([(x,y),(x,y-h)],1.4,OR); [p.poly([(x+1+i*4,y-h+(i==1)),(x+5+i*4,y-h+(i==1)),(x+5+i*4,y-h+8+(i==1)),(x+1+i*4,y-h+8+(i==1))],c,ink=1 if i==0 else 0) for i,c in enumerate(('#3458a8','#f4ecd8','#c8323a'))]
    def grue(x,y,h,l,c): L([(x,y),(x,y-h)],3,c); L([(x-l*.35,y-h),(x+l,y-h-3)],2.6,c); L([(x,y-h-9),(x+l*.8,y-h-3)],1,c); L([(x,y-h-9),(x,y-h)],2,c); L([(x+l*.85,y-h-2),(x+l*.85,y-h+12)],1,'#e8dcb8'); p.ell(x+l*.85,y-h+14,2.6,2.6,NOI); p.poly([(x-l*.35-3,y-h-1),(x-l*.35+3,y-h-1),(x-l*.35+3,y-h+6),(x-l*.35-3,y-h+6)],NOI)
    if n==0: p.poly([(-14,4),(0,-15),(14,4)],('#7a7458','#aca680','#d0caa4'),omb=3); p.poly([(-4,4),(0,-8),(4,4)],'#2a1a18'); [p.ell(x,5,4,2.4,SACS) for x in(-14,14)]; L([(0,-14),(0,-18)],1.4,BO)
    elif n==1:
        p.poly([(-19,-8),(-15,-24),(15,-24),(20,-8)],T,omb=2); [p.ell(-15+i*6,-24+(i&1),4,2.6,SACS) for i in range(6)]; planches(-17,18,9); porte(0); fen(-14,-6); [p.ell(x,4,4.6,2.6,SACS) for x in(-15,14)]
    elif n==2 and spe==0:                           # Atelier : tôle bleue, cheminée, enclume
        L([(12,-20),(12,-40)],4.4,NOI); L([(10,-40),(14,-40)],3,NOI); p.poly([(-22,-12),(-16,-27),(17,-27),(23,-12)],TO,omb=2); [L([(x*.8,-26),(x,-13)],1,TO[0],ink=0) for x in(-14,-5,5,14)]; planches(-20,21,12); porte(3,8,14); p.poly([(-3,4),(-3,-3),(9,-3),(9,4)],('#c8481c','#ff9a2a','#ffe08a'),ink=0); fen(-17,-8); p.poly([(18,6),(18,1),(27,1),(27,6)],NOI); L([(15,0),(29,0)],2.6,FER)
    elif n==2:                                      # Équipe : un long baraquement, deux portes, des pelles
        p.poly([(-30,-10),(-26,-23),(26,-23),(31,-10)],('#5a6a44','#7c8c5c','#a4b484'),omb=2); planches(-28,29,11); porte(-14); porte(14); fen(-4,-7)
        for x in(-29,28): L([(x,6),(x+(3 if x>0 else -3),-14)],1.4,BO); p.ell(x+(3 if x>0 else -3),-15,2.4,3,FER)
        [p.ell(x,5,4,2.4,SACS) for x in(-24,0,24)]
    elif spe==0:                                    # niveau 4 : l'usine, deux cheminées et une grue d'or
        grue(-20,-10,38,30,OR)
        for x in(10,20): L([(x,-20),(x,-46-x*.3)],5,ROU); L([(x-2.6,-46-x*.3),(x+2.6,-46-x*.3)],3,OR)
        for i in range(3): p.poly([(-26+i*17,-14),(-26+i*17,-32),(-9+i*17,-20),(-9+i*17,-14)],TO,omb=2); p.poly([(-24+i*17,-19),(-24+i*17,-28),(-18+i*17,-24),(-18+i*17,-19)],('#ffc83c','#ffe08a','#ffffff'),ink=0)
        p.poly([(-28,5),(-28,-15),(27,-15),(27,5)],('#7a2a26','#a8403a','#d06a5a'),omb=2)
        for y in range(-13,5,4): [p.pt(x+(y%8)//2,y,'#7a2a26',5) for x in range(-26,24,8)]
        p.poly([(-9,5),(-9,-9),(9,-9),(9,5)],NOI); p.poly([(-7,5),(-7,-7),(7,-7),(7,5)],('#c8481c','#ff9a2a','#ffe08a'),ink=0); fen(-23,-8); fen(15,-8); L([(-28,-15),(27,-15)],1.8,OR,ink=0)
    else:                                           # niveau 4 : le quartier général, toit vert et or
        p.poly([(-36,-12),(-30,-26),(30,-26),(37,-12)],('#3a5a3c','#58805a','#88b088'),omb=3); planches(-34,35,13); p.poly([(-15,-20),(0,-40),(15,-20)],('#3a5a3c','#58805a','#88b088'),omb=3); p.poly([(-13,5),(-13,-20),(13,-20),(13,5)],BO,omb=2); L([(-15,-20),(0,-40),(15,-20)],2,OR); porte(0,6,14); p.ell(0,-25,4,4,('#c89020','#fff0c0','#ffffff')); L([(0,-25),(0,-28)],1,NOI,ink=0); L([(0,-25),(2,-25)],1,NOI,ink=0)
        for x in(-26,25): porte(x,5,11); L([(x-6,-8),(x+6,-8)],2,OR)
        drap(0,-40,16); [p.ell(x,6,4,2.4,SACS) for x in(-35,-17,17,35)]
    if casse: p.poly([(4,-20),(11,-25),(17,-12),(8,-9)],'#2a1a18',ink=0); L([(2,-22),(17,-11)],1.8,NOI); L([(-14,-20),(-6,-10)],1.4,NOI)
    return p.im,55,80
# ce que portent les hommes de la section
def baio(r): s=Engin(50,46,25,32,r*math.pi/8); s.canon(5,2,8,14,2,9,1.6,('#a8b8c8','#e8f4ff','#ffffff')); return s.fin()
def besace(r,or_=0):                                # le sac plein de grenades, dans le dos
    s=Engin(50,46,25,34,r*math.pi/8); s.caisse(-9,-4,-4,4,5,12+or_*2,('#4a5a34','#6c8248','#94ac68') if not or_ else ROU,0,0,0,None,None,0)
    for v in(-3,0,3): s.canon(-6.5,v,12+or_*2,-6.5,v,15+or_*2,2,OR if or_ else FER)
    return s.fin()
def ecu(r,or_=0):                                   # le bouclier d'assaut
    s=Engin(50,50,25,36,r*math.pi/8); l=5 if not or_ else 6.5; h=13 if not or_ else 17; C=FER if not or_ else BLEU
    s.caisse(7,8.6,-l,l,1,h,C,0,0,1,None,lambda q,n:(q.tr((8.6,-2.4,h-4),(8.6,2.4,h-4),'#14101a',2),or_ and(q.tr((8.6,-l+1,2),(8.6,l-1,2),'#ffd860',1),q.tr((8.6,-l+1,h-1),(8.6,l-1,h-1),'#ffd860',2))) if n=='avant' and q.visible(n) else None,0); return s.fin()
def drapeau_(): 
    p=Pt(40,60,12,52); p.lig([(0,0),(0,-34)],1.4,OR)
    for i,c in enumerate(('#3458a8','#f4ecd8','#c8323a')): p.poly([(1+i*6,-34+(i==1)),(7+i*6,-34+(i==1)),(7+i*6,-23+(i==1)),(1+i*6,-23+(i==1))],c,ink=1 if i==0 else 0)
    return p.im,12,52
PN=('#2a2428','#57505a','#c8c4d0')
def cocarde(q,u,v,z,k=1):
    for rr,c in((3.2*k,'#c83a2c'),(2.1*k,'#f4f0e8'),(1.1*k,'#2f55a0')): x,y=q.p(u,v,z); ImageDraw.Draw(q.im).ellipse([x-rr,y-rr,x+rr,y+rr],fill=rgb(c))
def flancs(l,z,u0,u1,ou=None):
    def d(q,n):
        if n in('droite','gauche') and q.visible(n):
            v=l*(1 if n=='droite' else -1); q.rivets((u0+1,v,z-1.6),(u1-1,v,z-1.6),8,'#e4eef8'); cocarde(q,u0+6,v*.95,z*.72)
            if ou: q.tr((u0+1,v,z-.5),(u1-1,v,z-.5),ou,2)
        if n=='avant' and q.visible(n): q.pt(u1,-l*.6,z*.55,'#fff0b0',2,2); q.pt(u1,l*.6,z*.55,'#fff0b0',2,2)
    return d
def automobile(r,f,n=1,spe=0):                      # la caisse ; la tourelle tourne à part
    s=Engin(90,80,45,50,r*math.pi/8); B=camo(['#4a6ca4','#5c80b8','#3e5c90'],6,None,3); V=camo(['#6c7a4a','#8c9a5c','#566438'],6,None,5); R_=camo(['#a83038','#bc4046','#8e262e'],6,None,3)
    if n==1: L,l,h,C,T,axes,w=16,7.4,14,SCH,camo(['#6c8aa4','#8c9a5c','#a87a4c','#54708c'],8,None,21),(-10,11),4.8
    elif n==2 and spe==0: L,l,h,C,T,axes,w=17,7.4,13,BLEU,B,(-11,12),5
    elif n==2: L,l,h,C,T,axes,w=20,9.5,17,CAN,V,(-14,0,14),5.2
    elif spe==0: L,l,h,C,T,axes,w=24,9,15,BLEU,B,(-18,-7,7,18),5.6
    else: L,l,h,C,T,axes,w=24,12,20,ROU,R_,(-17,0,17),6.4
    for u in axes:
        for v in(-l-.6,l+.6): s.roue(u,v,w-.4,w,PN)
    s.caisse(-L,L*.62,-l,l,4,h,C,2,4,1,T,flancs(l,h,-L,L*.62,'#ffd860' if n==3 else None)); s.caisse(L*.6,L+2,-l*.72,l*.72,4,h*.72,C,0,2,1,T,None)
    if n==2 and spe==1 or n==3 and spe==1: s.poly_=0; s.caisse(L+1,L+5,-l*.8,l*.8,2,9,FER if n==2 else OR,0,3,0,None,None,0)
    if n==3: fanion(s,-L+3,-l+2,h,20)
    if n==1: s.roue(-L-.6,0,8.4,3.4,PN)
    return s.fin()
def tourelle(r,n=1,spe=0):
    H={(1,0):14,(1,1):14,(2,0):13,(2,1):17,(3,0):15,(3,1):20}[(n,spe)]; s=Engin(80,80,40,56,r*math.pi/8); z=H+4
    t=lambda:s.tete(-2,0,H+7,('#263c6a','#3a5a94','#6f94cc'),('#263c6a','#4a6aa4','#7a9ad0'))
    if n==1: t(); s.caisse(-6,6,-6,6,H,H+7,SCH,1,1,1,None,None,0); tube(s,5,0,z,19,0,z,2.8,FER,0)
    elif n==2 and spe==0: t(); s.caisse(-7,6,-8,8,H,H+7,BLEU,1,1,1,None,None,0); [tube(s,5,v,z,22,v,z,2.6,AC,0) for v in(-5,5)]
    elif n==2: s.caisse(-9,8,-8,8,H,H+9,CAN,2,2,2,None,lambda q,k:q.tr((8,-4,H+5),(8,4,H+5),'#14101a') if k=='avant' and q.visible(k) else None,0); tube(s,7,0,z,19,0,z,4.6,FER,0)
    elif spe==0: t(); s.caisse(-8,7,-9,9,H,H+12,BLEU,1,1,1,None,lambda q,k:q.tr((-6,-8,H+12),(-6,8,H+12),'#ffd860',2) if k=='dessus' else None,0); futs(s,[(-6,H+3),(6,H+3),(-6,H+9),(6,H+9)],6,27,2.6,AC,OR)
    else: s.caisse(-11,10,-10,10,H,H+11,ROU,3,3,2,None,lambda q,k:(q.tr((9,-6,H+7),(9,6,H+7),'#14101a',2),q.tr((10,-8,H+1),(10,8,H+1),'#ffd860')) if k=='avant' and q.visible(k) else None,0); tube(s,8,0,z+1,25,0,z+1,6,NOI); anneau(s,25,z+1,8.4,OR,3)
    return s.fin()
def char(r,f,n=1,spe=0):
    from debout_engins import train,cable
    s=Engin(130,120,65,76,r*math.pi/8); B=camo(['#4a6ca4','#5c80b8','#3e5c90'],8,None,3); F4=camo(['#6c8aa4','#8c9a5c','#a87a4c','#54708c'],12,None,21); R_=camo(['#a83038','#bc4046','#8e262e'],8,None,3); N_=camo(['#4a4c60','#5e6078','#3a3c4e'],9,None,7)
    def tr_(L,l,w,z): [train(s,-L,L,v,v+w,z,f,6) for v in(-l,l-w)]
    if n==1:                                        # une mitrailleuse de chaque côté, un toit relevé
        tr_(19,10,6,7); s.caisse(-20,21,-9.4,9.4,6,18,SCH,3,7,2,F4,flancs(9.4,18,-20,21)); s.caisse(-11,2,-5,5,18,25,SCH,1,2,1,F4,None,0); [tube(s,2,v*8,12,9,v*16,12,2,FER,0) for v in(-1,1)]; tube(s,14,3,11,31,3,12,4,FER)
    elif n==2 and spe==0:                           # Obus lourds : une énorme gueule sur le toit
        tr_(20,11,6,7); s.caisse(-21,20,-10,10,6,17,NOI,3,6,2,N_,flancs(10,17,-21,20)); s.caisse(-15,2,-8,8,17,28,NOI,2,3,1,N_,None,0); tube(s,0,0,23,26,0,27,11,NOI,0); anneau(s,26,27,13.5,FER,4)
    elif n==2:                                      # Chenilles larges : bas, large, rapide
        tr_(25,18,10,9); s.caisse(-22,24,-8,8,7,16,BLEU,3,10,2,B,flancs(8,16,-22,24)); s.caisse(-10,3,-5,5,16,22,BLEU,2,3,1,B,None,0); tube(s,2,0,19,30,0,19,3.6,AC)
    elif spe==0:                                    # niveau 4 : le mortier de siège sur chenilles
        tr_(28,16,9,9); s.caisse(-29,27,-14,14,8,21,ROU,4,7,2,R_,flancs(14,21,-29,27,'#ffd860')); s.caisse(-24,-2,-11,11,21,35,ROU,2,5,1,R_,None,0); tube(s,-4,0,30,33,0,38,17,NOI,0); [anneau(s,u,30+(u+4)*.21,20,OR,3.4) for u in(12,33)]; fanion(s,-20,-9,35,19)
    else:                                           # niveau 4 : le cuirassé de terre, quatre chenilles et deux tourelles
        for u in(-17,17): [train(s,u-15,u+15,v,v+10,10,f,4) for v in(-20,10)]
        s.caisse(-33,32,-11,11,8,20,BLEU,4,10,2,B,flancs(11,20,-33,32,'#ffd860')); s.caisse(-20,-2,-8,8,20,32,BLEU,2,3,1,B,None,0); s.caisse(6,18,-6,6,18,25,BLEU,1,2,1,B,None,0); futs(s,[(-4,28),(4,28)],-3,27,3.6,AC,OR); futs(s,[(0,22)],17,38,3,AC,OR); s.caisse(31,36,-9,9,3,10,OR,0,4,0,None,None,0); fanion(s,-17,-6,32,18)
    return s.fin()
def robots(r,f,n=1,spe=0):
    import debout_vie as V; T0,H0,J0=V.T_,V.HO,V.JA; k={1:1.18,2:1.36,3:1.72}[n]
    C={1:('#38506e','#6a8cb4','#a8c8e4'),(2,0):('#7a2a26','#b8463c','#e88a70'),(2,1):('#3a4252','#66748a','#a4b2c6')}.get(n if n==1 else (2,spe)); J=J0 if n>1 or spe==0 else J0
    V.T_=lambda w,h,ox,oy:Pt(100,110,50,90,k); V.HO=C; V.JA=OR if n==3 else J0
    try: im,ox,oy=V.robot(r,f,1)
    finally: V.T_,V.HO,V.JA=T0,H0,J0
    p=Pt(100,110,50,90,k); p.im=im; h=-(f%2); m=-1 if r in(3,4,5) else 1; lat=r in(0,4); dos=r in(5,6,7); s=[0,1,0,-1][f]; P=C
    def poing(x,k_,R):
        X=x+(k_*2 if lat else (1 if x>0 else -1)*2)*m; Y=-8+h-abs(k_); p.ell(X,Y,R,R*.92,V.JA if n<3 else OR,omb=2); p.pt(X-1.5,Y-1,'#fff6d0',2); p.lig([(X-R*.6,Y+R*.3),(X+R*.6,Y+R*.3)],.7,'#8a5a18',ink=0)
    if n==1: [p.ell(x,-19.5+h,3,2.4,V.JA) for x in((-8.5,8.5) if not lat else (0,))]
    elif spe==0:                                    # Gros poings
        for x,q in((-10,s),(10,-s)) if not lat else ((3*m,-s),): poing(x,q,5 if n==2 else 6.2)
        [p.poly([(x-2,-30+h),(x*1.7,-36+h),(x+2,-30+h)],OR) for x in((-4,4) if n==3 else ())]
    else:                                           # Double blindage
        for x in((-9.5,9.5) if not lat else (0,)): p.poly([(x-4.6,-15+h),(x-5,-22+h),(x-2,-25+h),(x+2,-25+h),(x+5,-22+h),(x+4.6,-15+h)],P if n==2 else BLEU,omb=2); p.pt(x-1,-20+h,'#e8f0f8',2,2); n==3 and p.lig([(x-4.4,-15.5+h),(x+4.4,-15.5+h)],1.2,OR,ink=0)
        if not dos: p.lig([(-6,-9.5+h),(6,-9.5+h)],2.2,OR if n==3 else NOI); n==3 and p.poly([(-7,-27.8+h),(-7,-31+h),(0,-35+h),(7,-31+h),(7,-27.8+h)],BLEU)
    if n==3:
        x=-7*m; p.lig([(x,-24+h),(x,-41+h)],1,OR); [p.poly([(x+.6+i*2.6,-41+h),(x+3.2+i*2.6,-41+h),(x+3.2+i*2.6,-36+h),(x+.6+i*2.6,-36+h)],c,ink=1 if i==0 else 0) for i,c in enumerate(('#3458a8','#f4ecd8','#c8323a'))]
    return p.im,50,90
SORTES=[('1',0,0),('2',1,0),('3a',2,0),('3b',2,1),('4a',3,0),('4b',3,1)]
PIECES=(('canon',canon),('mitrailleuse',mitrailleuse),('crapouillot',crapouillot),('projecteur',projecteur))
def ajouter2(A):
    for k,n,p in SORTES: A['cagna'+k]=[abri(n,p,c) for c in(0,1)]
    A['p_baio']=[baio(r) for r in range(16)]; A['p_drap']=[drapeau_()]
    for o in(0,1): A['p_besace'+str(o)]=[besace(r,o) for r in range(16)]; A['p_ecu'+str(o)]=[ecu(r,o) for r in range(16)]
    for k,n,p in SORTES[1:]: A['m_auto'+k]=[automobile(r,f,n,p) for r in range(16) for f in(0,)]; A['m_tourelle'+k]=[tourelle(r,n,p) for r in range(16)]; A['m_char'+k]=[char(r,f,n,p) for r in range(16) for f in(0,1)]; A['m_robot'+k]=[robots(r,f,n,p) for r in range(8) for f in range(4)]
def ajouter(A):
    for m,f in PIECES:
        for k,n,p in SORTES: A['a_'+m+k]=[f(r,n,p) for r in range(16)]
    for k,n,p in SORTES: A['t_guet'+k]=[poste(n,p,False)]; A['t_guet_d'+k]=[poste(n,p,True)]
    ajouter2(A)
    A['a_fm']=[fm(r) for r in range(16)]; A['a_long']=[long(r) for r in range(16)]
if __name__=='__main__':
    import sys
    for m,f in PIECES[1:]:
        P=Image.new('RGBA',(6*92,6*80),rgb('#a07c4c'))
        for j,(k,n,p) in enumerate(SORTES):
            for i,r in enumerate((0,2,4,7,10,13)): im,ox,oy=f(r,n,p); P.paste(im,(i*92+46-ox,j*80+50-oy),im)
        P.resize((P.width*2,P.height*2),Image.NEAREST).save(sys.argv[1]+m+'.png')
    def pl(nom,l,w,h,b):
        P=Image.new('RGBA',(6*w,len(l)*h),rgb('#a07c4c'))
        for j,g in enumerate(l):
            for i,(im,ox,oy) in enumerate(g): P.paste(im,(i*w+w//2-ox,j*h+b-oy),im)
        P.resize((P.width*2,P.height*2),Image.NEAREST).save(sys.argv[1]+nom+'.png')
    R6=(0,2,4,7,10,13); pl('auto',[[automobile(r,0,n,p) for r in R6] for k,n,p in SORTES[1:]],80,64,46); pl('tourelle',[[tourelle(r,n,p) for r in R6] for k,n,p in SORTES[1:]],80,56,46); pl('char',[[char(r,0,n,p) for r in R6] for k,n,p in SORTES[1:]],116,92,64)
    pl('robot',[[robots(r,0,n,p) for r in(0,1,2,4,6,7)] for k,n,p in SORTES[1:]],64,80,72); pl('abri',[[abri(n,p) for k,n,p in SORTES],[f(r) for f,r in((baio,1),(besace,1),(ecu,1))]+[besace(1,1),ecu(1,1),drapeau_()]],92,84,66)
    P=Image.new('RGBA',(6*92,120),rgb('#a07c4c'))
    for j,(k,n,p) in enumerate(SORTES):
        for d in(False,True): im,ox,oy=poste(n,p,d); P.paste(im,(j*92+46-ox,90-oy),im)
    P.resize((P.width*2,P.height*2),Image.NEAREST).save(sys.argv[1]+'poste.png')
