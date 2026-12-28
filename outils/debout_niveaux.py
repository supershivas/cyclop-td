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
SORTES=[('1',0,0),('2',1,0),('3a',2,0),('3b',2,1),('4a',3,0),('4b',3,1)]
def ajouter(A):
    for k,n,p in SORTES: A['a_canon'+k]=[canon(r,n,p) for r in range(16)]
if __name__=='__main__':
    import sys; P=Image.new('RGBA',(8*112,6*84),rgb('#a07c4c'))
    for j,(k,n,p) in enumerate(SORTES):
        for i,r in enumerate((0,2,4,6,8,10,12,14)): im,ox,oy=canon(r,n,p); P.alpha_composite(im,(0,0)) if 0 else P.paste(im,(i*112-4,j*84-20),im)
    P.resize((P.width*2,P.height*2),Image.NEAREST).save(sys.argv[1])
