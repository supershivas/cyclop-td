# Vue de trois quarts : les mêmes images que l'atlas (mêmes noms, mêmes rangées), mais debout. Écrit js/debout-atlas.js.
# python3 outils/make_debout.py [planche.png]. Un homme fait 17 pixels de haut ; la lumière vient d'en haut à gauche.
# Rangées : 0 à droite, 1 bas droite, 2 vers nous, 3 bas gauche, 4 à gauche, 5 haut gauche, 6 de dos, 7 haut droite. En seize, la même chose deux fois plus fin.
import math,random,sys,io,base64,json,os
from PIL import Image,ImageDraw,ImageChops
INK=(34,18,26,255)
def rgb(c): return tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
def cerne(im,c=INK):
    a=im.getchannel('A').point(lambda v:255 if v>90 else 0); g=a
    for d in((1,0),(-1,0),(0,1),(0,-1)): g=ImageChops.lighter(g,ImageChops.offset(a,*d))
    o=Image.new('RGBA',im.size,(0,0,0,0)); o.paste(c,(0,0),g); o.alpha_composite(im); return o
mir=lambda s:(s[0].transpose(Image.FLIP_LEFT_RIGHT),s[0].width-1-s[1],s[2])
BL=('#3a5a94','#263c6a','#5f84bc');VE=('#93a07c','#66754e','#b8c4a0')
PAL={'S':'#ecb48a','P':'#b87a58','K':'#2a2028','E':'#22141c','C':'#8a6038','c':'#5a3a24','O':'#e0b040','W':'#f4efe2','w':'#b4bccb','D':'#a87848','A':'#c4ced8','T':'#d83a34'}
# ---- têtes, de profil, de face, de dos : sept rangées
TETES={
 'kepi':['.....RhRR....|....RhRRRr...|....RRRRRr...|....nnnnnKK..|....SSSESE...|....PSSSSS...|.....PMMM....','.....RhRR....|....RhRRRr...|....RRRRRr...|....KKKKKK...|....SESSES...|....SSSSSP...|.....MMMM....','.....RhRR....|....RhRRRr...|....RRRRRr...|....nnnnnn...|....dddddd...|....PSSSSP...|.....PSSP....'],
 'pique':['......O......|.....iHHH....|....iHHHHH...|....HHOOHHH..|....SSSESE...|....PSSSSS...|.....PPSS....','......O......|.....iHHH....|....iHHHHH...|....HHOOHH...|....SESSES...|....SSSSSP...|.....SSSS....','......O......|.....iHHH....|....iHHHHH...|....HHHHHH...|....dddddd...|....PSSSSP...|.....PSSP....'],
 'cap':['.............|.....XYXX....|....XYXXXX...|....ZZZZZKK..|....SSSESE...|....PSSSSS...|.....PPSS....','.............|.....XYXX....|....XYXXXX...|....KKKKKK...|....SESSES...|....SSSSSP...|.....SSSS....','.............|.....XYXX....|....XYXXXX...|....ZZZZZZ...|....dddddd...|....PSSSSP...|.....PSSP....'],
 'masque':['.............|.....iHHH....|....iHHHHH...|....HHHHHHH..|....KKKWKW...|....KKKKKKi..|.....KKKKKi..','.............|.....iHHH....|....iHHHHH...|....HHHHHH...|....KWKKWK...|....KKKKKK...|.....KiiK....','.............|.....iHHH....|....iHHHHH...|....HHHHHH...|....KKKKKK...|....KKKKKK...|.....KKKK....'],
 'heaume':['.............|.....zYYY....|....zYYYYY...|....YYYYYYY..|....YYEEEE...|....yYYYYY...|....yyYYY....','.............|.....zYYY....|....zYYYYY...|....YYYYYY...|....YEEEEY...|....YYYYYy...|.....yyyy....','.............|.....zYYY....|....zYYYYY...|....YYYYYY...|....YYYYYY...|....yYYYYy...|.....yyyy....'],
}
CORPS=['..Cc00000....|..Cc00020....|..cc00002....|....KKOKK....|....100000...|....100000...','...1000001...|...00C0020...|...000C000...|....KKOOK....|....100000...|....100000...','...10CDDC0...|...00CDDC0...|...00CCCC0...|....KKKKK....|....100000...|....100000...']
JAMBES={'d0':'....xX..XX...|....xX..XX...|....KK..KKK..','d1':'...xR....XX..|..xx.....XX..|..KK.....KKK.'.replace('R','X'),'d2':'.....xXX.....|.....xXX.....|.....xXX.....|.....KKKK....','d3':'...XX....xx..|..XX.....xx..|..KK.....KKK.','d4':'.....XXx.....|.....XXx.....|.....XXx.....|.....KKKK....','g':'..xXXXXX.....|.KKx..XX.....|......KKK....',
 'f0':'....xX.XX....|....xX.XX....|....KK.KK....','f1':'....xX.XX....|....KK.XX....|.......KK....','f2':'....xX.XX....|....xX.XX....|....xX.XX....|....KK.KK....','f3':'....xX.XX....|....xX.KK....|....KK.......','fg':'...XXX.XXX...|...KKK.KKK...'}
class Spec:
    def __init__(s,tete='kepi',coat=BL,pant=('#c83a2c','#8e2224'),sac=1,mous=1,arme='fusil',xyz=('#8a6038','#b08450','#5a3a24'),plus=None,armc=None): s.tete,s.coat,s.pant,s.sac,s.mous,s.arme,s.xyz,s.plus,s.armc=tete,coat,pant,sac,mous,arme,xyz,plus,armc or coat[0]
def grille(rows,sp,dx=0,dy=0,w=44,h=42,ox=17,oy=33):
    im=Image.new('RGBA',(w,h),(0,0,0,0)); q=im.load(); L=rows.split('|')
    m=dict(PAL); m.update({'0':sp.coat[0],'1':sp.coat[1],'2':sp.coat[2],'X':sp.pant[0],'x':sp.pant[1]})
    m2=dict(m); m2.update({'R':'#c83a2c','r':'#8e2224','h':'#e8664a','n':'#1e2c50','H':'#33303c','i':'#66647a','M':'#5e3a22' if sp.mous else '#ecb48a','d':'#4a2e20','X':sp.xyz[0],'Y':sp.xyz[1],'Z':sp.xyz[2],'y':'#5c6874','z':'#dfe8ee'})
    if sp.tete=='heaume': m2['Y']='#97a5b2'
    if not sp.sac: m['C']=sp.coat[0];m['c']=sp.coat[1];m['D']=sp.coat[0]
    for j,l in enumerate(L):
        for i,c in enumerate(l):
            t=m2 if j<7 else m
            if c in t: q[ox-6+i+(dx if j<13 else 0),oy-len(L)+j+(dy if j<13 else 0)]=rgb(t[c])
    top=oy-len(L)+dy
    return im,ImageDraw.Draw(im),lambda x,y:(ox-6+x+dx,top+y),ox,oy
def trait(d,a,b,c,w=1): d.line([a,b],fill=rgb(c),width=w)
def homme(sp,pose,f,r):                            # r : rangée sur huit
    if r in(3,4,5): return mir(homme(sp,pose,f,{3:1,4:0,5:7}[r]))
    vue={2:1,6:2}.get(r,0); pr=vue==0; t=TETES[sp.tete][vue]; c=CORPS[vue]; P='d' if pr else 'f'; inc={0:0,1:4,7:-4}.get(r,0); dx=dy=0
    if pose=='marche': j=JAMBES[P+str([1,2,3,4 if pr else 2][f])] if f else JAMBES[P+'0']; 
    elif pose=='repos': j=JAMBES[P+'0']
    elif pose in('tir','abri') and sp.arme=='fusil' and sp.tete=='kepi': j=JAMBES['g' if pr else 'fg']
    else: j=JAMBES[P+('1' if pose=='lance' and f else '0')]
    if pose=='tir' and f==1: dx=-1 if pr else 0; dy=0 if pr else(-1 if vue==1 else 1)
    if pose=='pelle': dx,dy=[(0,0),(1,1),(1,2)][f] if pr else (0,[0,1,2][f])
    im,d,q,ox,oy=grille(t+'|'+c+'|'+j,sp,dx,dy); M=sp.armc; bois,acier='#9a6a3c','#d4dce4'
    main=lambda x,y: d.point(q(x,y),fill=rgb(PAL['S']))
    if pose in('marche','repos') and sp.arme=='fusil':
        if pr: trait(d,q(4,12),q(13,6),bois);trait(d,q(12,7),q(16,4),acier);trait(d,q(7,8),q(8,10),M);main(9,9)
        elif vue==1: trait(d,q(4,12),q(9,7),bois);trait(d,q(10,6),q(12,4),acier);main(6,10);main(9,8)
        else: trait(d,q(10,9),q(11,2),bois);trait(d,q(11,1),q(12,-2),acier)
    if pose=='tir' and sp.arme=='fusil':
        if pr:
            if f==2: trait(d,q(5,11),q(13,4),bois);trait(d,q(13,4),q(16,1),acier);trait(d,q(7,8),q(9,9),M,2);main(9+0,8)
            else: trait(d,q(6,8),q(14,8+inc*.6),bois);trait(d,q(14,8+inc*.6),q(19,8+inc),acier);trait(d,q(7,9),q(10,9),M);main(11,9)
        elif vue==1: trait(d,q(7,8),q(7,14),bois);trait(d,q(7,15),q(7,19 if f!=2 else 16),acier);main(6,9);main(8,11)
        else: trait(d,q(9,8),q(9,1),bois);trait(d,q(9,0),q(9,-4),acier)
    if pose=='lance':
        if pr:
            if f==0: trait(d,q(5,8),q(2,3),M,2);main(2,2);d.rectangle([q(1,-1),q(2,1)],fill=rgb('#5a5a48'));trait(d,q(8,8),q(11,6),M)
            else: trait(d,q(7,8),q(12,6),M,2);main(13,6)
        else: trait(d,q(9,8),q(11,3 if f==0 else (12 if vue==1 else 1)),M,2);main(11,2 if f==0 else(13 if vue==1 else 0))
    if pose=='pelle':
        if pr: a,b=[((4,12),(12,3)),((5,9),(14,13)),((6,9),(15,16))][f]; trait(d,q(*a),q(*b),bois); X,Y=q(*b); d.rectangle([X,Y-1,X+2,Y+1],fill=rgb('#9aa8b4')); trait(d,q(7,8),q(9,9),M,2);main(9,10)
        else: a,b=[((3,12),(11,4)),((6,8),(7,15)),((6,8),(7,17))][f]; trait(d,q(*a),q(*b),bois); X,Y=q(*b); d.rectangle([X-1,Y,X+1,Y+1],fill=rgb('#9aa8b4'))
    if pose=='abri':                               # il se baisse et se bouche les oreilles
        if pr: trait(d,q(6,9),q(4,5),M,2);main(4,5)
        else: trait(d,q(4,8),q(3,5),M,2);trait(d,q(9,8),q(10,5),M,2);main(3,5);main(10,5)
    if sp.plus: sp.plus(d,q,pose,f,vue,inc)
    return cerne(im),ox,oy
def couche(sp,v):                                  # à terre
    im=Image.new('RGBA',(44,42),(0,0,0,0)); d=ImageDraw.Draw(im); y=30
    d.rectangle([9,y-1,15,y],fill=rgb(sp.pant[1]));d.rectangle([9,y+1,16,y+2],fill=rgb(sp.pant[0]));d.rectangle([7,y-1,8,y+2],fill=rgb('#2a2028'))
    d.rectangle([16,y-2,23,y+2],fill=rgb(sp.coat[0]));d.line([16,y+2,23,y+2],fill=rgb(sp.coat[1]));d.line([18,y-3,22,y-4-(v&1)],fill=rgb(sp.coat[2]))
    d.rectangle([24,y-2,28,y+2],fill=rgb('#ecb48a')); c={'kepi':'#c83a2c','pique':'#33303c','masque':'#33303c','heaume':'#97a5b2'}.get(sp.tete,sp.xyz[0]); d.rectangle([29,y-2,31,y+1],fill=rgb(c)); d.point((26,y),fill=rgb('#22141c'))
    s=(cerne(im),19,32); return mir(s) if v&4 else s
def chute(sp,f,r):
    if f==2: return couche(sp,4 if r in(3,4,5) else 0)
    s=homme(sp,'lance',0,0 if r not in(3,4,5) else 4); im=s[0].rotate([14,42][f]*(1 if r not in(3,4,5) else -1),center=(s[1],s[2]-2),resample=0); return im,s[1],s[2]
def rampe(sp,f,r):
    g=r in(3,4,5); im=Image.new('RGBA',(44,42),(0,0,0,0)); d=ImageDraw.Draw(im); y=30; k=[0,1,2,1][f]
    d.rectangle([5+k,y,12,y+1],fill=rgb(sp.pant[1]));d.rectangle([7-k,y+1,13,y+2],fill=rgb(sp.pant[0]));d.rectangle([4+k,y,5+k,y+1],fill=rgb('#2a2028'))
    d.rectangle([12,y-2,20,y+1],fill=rgb(sp.coat[0]));d.line([12,y+1,20,y+1],fill=rgb(sp.coat[1]));d.line([13,y-2,19,y-2],fill=rgb(sp.coat[2]));d.line([18,y+1,23+k,y+1],fill=rgb(sp.coat[0]),width=2)
    d.rectangle([20,y-6,24,y-2],fill=rgb('#ecb48a'));d.point((23,y-4),fill=rgb('#22141c'));d.rectangle([19,y-8,24,y-6],fill=rgb('#33303c'));d.line([20,y-9,23,y-9],fill=rgb('#66647a'))
    s=(cerne(im),17,32); return mir(s) if g else s
# ---- les solides : des boîtes tournées pour de vrai, donc seize directions justes
S=6
class Sol:
    def __init__(s,w,h,ox,oy,th): s.im=Image.new('RGBA',(w,h),(0,0,0,0)); s.w,s.h,s.ox,s.oy,s.c,s.s=w,h,ox,oy,math.cos(th),math.sin(th); s.l=[]
    def p(s,u,v,z): return(u*s.c-v*s.s+s.ox,(u*s.s+v*s.c)*.62-z*.88+s.oy)
    def cle(s,u,v,z=0): return u*s.s+v*s.c+z*.01
    def poly(s,pts,c,ink=1):
        m=Image.new('L',(s.w*S,s.h*S),0); ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in pts],fill=255); m=m.resize((s.w,s.h),Image.BOX).point(lambda v:255 if v>=118 else 0)
        if ink:
            g=m
            for d in((1,0),(-1,0),(0,1),(0,-1)): g=ImageChops.lighter(g,ImageChops.offset(m,*d))
            s.im.paste(INK,(0,0),g)
        s.im.paste(rgb(c),(0,0),m); return m
    def lig(s,a,b,w,c,ink=1):
        (x0,y0),(x1,y1)=a,b; l=math.hypot(x1-x0,y1-y0)
        if l<.6: x1,y1=x0,y0-.6; l=.6
        nx,ny=-(y1-y0)/l*w/2,(x1-x0)/l*w/2; m=s.poly([(x0+nx,y0+ny),(x1+nx,y1+ny),(x1-nx,y1-ny),(x0-nx,y0-ny)],c[1],ink)
        if w>=2: s.im.paste(rgb(c[2]),(0,0),ImageChops.subtract(m,ImageChops.offset(m,0,1))); s.im.paste(rgb(c[0]),(0,0),ImageChops.subtract(m,ImageChops.offset(m,0,-1)))
    def boite(s,u0,u1,v0,v1,z0,z1,c,a=0,b=0,e=0,plus=None): s.l.append((s.cle((u0+u1)/2,(v0+v1)/2,z0*60),lambda:s._b(u0,u1,v0,v1,z0,z1,c,a,b,e,plus)))
    def _b(s,u0,u1,v0,v1,z0,z1,c,a,b,e,plus):    # a, b : retrait du haut à l'arrière et à l'avant ; e : sur les côtés
        B=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]; H=[(u0+a,v0+e),(u1-b,v0+e),(u1-b,v1-e),(u0+a,v1-e)]; N=[(0,-1),(1,0),(0,1),(-1,0)]; F=[]
        for i in range(4):
            j=(i+1)%4; q=[s.p(*B[i],z0),s.p(*B[j],z0),s.p(*H[j],z1),s.p(*H[i],z1)]; nx=N[i][0]*s.c-N[i][1]*s.s; ny=N[i][0]*s.s+N[i][1]*s.c
            aire=sum(q[k][0]*q[(k+1)%4][1]-q[(k+1)%4][0]*q[k][1] for k in range(4))
            if ny>.02 or (abs(ny)<=.02 and 0) or (a or b or e) and ny>-.45 and aire<0 and ny>.02: F.append((ny,q,c[1] if nx<.35 else c[0]))
        for ny,q,k in sorted(F,key=lambda t:t[0]): s.poly(q,k)
        m=s.poly([s.p(x,y,z1) for x,y in H],c[2]); 
        if plus: plus(s)
    def canon(s,u0,v0,z0,u1,v1,z1,w,c): s.l.append((s.cle(u1*.6+u0*.4,v1*.6+v0*.4,z0*60),lambda:s.lig(s.p(u0,v0,z0),s.p(u1,v1,z1),w,c)))
    def roue(s,u,v,z,r,c,ink=1):
        def f():
            P=[s.p(u+math.cos(k*.5236)*r,v,z+math.sin(k*.5236)*r) for k in range(12)]
            if abs(s.c)<.3: s.lig(s.p(u,v,z-r),s.p(u,v,z+r),2.4,c,ink); return
            s.poly(P,c[1],ink); s.poly([(s.p(u,v,z)[0]+(x-s.p(u,v,z)[0])*.62,s.p(u,v,z)[1]+(y-s.p(u,v,z)[1])*.62) for x,y in P],c[0],0)
            for k in(0,1.5708): s.lig(s.p(u+math.cos(k)*r*.8,v,z+math.sin(k)*r*.8),s.p(u-math.cos(k)*r*.8,v,z-math.sin(k)*r*.8),1,(c[1],)*3,0)
            x,y=s.p(u,v,z); s.im.putpixel((int(x),int(y)),rgb(c[2]))
        s.l.append((s.cle(u,v,z),f))
    def fin(s):
        for _,f in sorted(s.l,key=lambda t:t[0]): f()
        return s.im,s.ox,s.oy
FER=('#3c4450','#667280','#9aa8b4');BO=('#5a3a24','#8a6038','#b08450');CAN=('#465a4c','#6c8268','#98ac8c');NO=('#221c24','#38323c','#565060')
A7=('#465238','#6e7c58','#96a27a');GB=('#5a5030','#857648','#ac9c68');KG=('#3c463c','#606c5a','#88947c');SCH=('#4a5a68','#7488a0','#a0b2c4')
croix=lambda u,v,z,k=2:(lambda s:[s.lig(s.p(u-k,v,z),s.p(u+k,v,z),1.2,('#f0ecd8',)*3,0),s.lig(s.p(u,v-k,z),s.p(u,v+k,z),1.2,('#f0ecd8',)*3,0)])
rang=lambda u0,u1,v,z,c,n:(lambda s:[s.im.putpixel((int(s.p(u0+(u1-u0)*i/(n-1),v,z)[0]),int(s.p(u0+(u1-u0)*i/(n-1),v,z)[1])),rgb(c)) for i in range(n)])
def chenille(s,u0,u1,v0,v1,z1,f,c=NO):
    def d(q):
        for v in(v0,v1):
            if (v-(v0+v1)/2)*q.c>0.2:
                n=int((u1-u0)/5)
                for i in range(n): x,y=q.p(u0+2+(i+.5*f)*5,v,z1*.35); q.im.putpixel((int(x),int(y)),rgb('#8a8490')); q.im.putpixel((int(x),int(y)-1),rgb('#565060'))
        for i in range(int((u1-u0)/4)): q.lig(q.p(u0+(i+.5*f)*4+1,v0+1,z1),q.p(u0+(i+.5*f)*4+1,v1-1,z1),1,('#221c24',)*3,0)
    s.boite(u0,u1,v0,v1,0,z1,c,3,3,0,d)
def a7v(r,f):
    s=Sol(70,62,35,38,r*math.pi/8); chenille(s,-22,22,-12,-5,5,f);chenille(s,-22,22,5,12,5,f)
    s.boite(-23,23,-12,12,5,16,A7,5,5,3,croix(-11,0,16,3)); s.boite(-6,6,-6,6,16,22,A7,1,1,1); s.canon(18,0,11,31,0,12,3,FER); return s.fin()
def beute(r,f):
    s=Sol(84,76,42,46,r*math.pi/8); chenille(s,-30,30,-16,-8,16,f,GB);chenille(s,-30,30,8,16,16,f,GB)
    s.boite(-24,20,-8,8,6,18,GB,3,4,0); s.boite(4,16,-7,7,18,24,GB,1,1,1,croix(10,0,24,3)); s.boite(-6,10,-21,-16,4,13,GB,1,1,0);s.boite(-6,10,16,21,4,13,GB,1,1,0); s.canon(8,-19,9,24,-19,10,3,FER);s.canon(8,19,9,24,19,10,3,FER); return s.fin()
def kwagen(r,f):
    s=Sol(120,108,60,64,r*math.pi/8); chenille(s,-44,44,-23,-14,10,f);chenille(s,-44,44,14,23,10,f)
    s.boite(-46,46,-22,22,10,25,KG,8,10,4,lambda q:(croix(-26,0,25,5)(q),rang(-30,30,18,24,'#c8d0b0',12)(q))); s.boite(-10,12,-26,26,8,20,KG,2,2,1); s.boite(4,22,-9,9,25,34,KG,2,2,2); s.boite(-34,-24,-4,4,25,33,NO,1,1,1)
    s.canon(8,-25,15,30,-26,16,4,FER);s.canon(8,25,15,30,26,16,4,FER);s.canon(38,0,18,58,0,19,4,FER); return s.fin()
def schneider(r,f):
    s=Sol(62,56,31,34,r*math.pi/8); chenille(s,-18,17,-10,-5,5,f);chenille(s,-18,17,5,10,5,f); s.boite(-19,20,-9,9,5,15,SCH,3,7,2,lambda q:q.lig(q.p(-12,-6,15),q.p(-12,6,15),2,('#d8423a',)*3,0)); s.boite(-9,-1,-4,4,15,19,SCH,1,1,1); s.canon(6,8,10,24,9,11,2.6,FER); return s.fin()
def auto(r,f):
    s=Sol(50,46,25,28,r*math.pi/8)
    for u in(-8,9):
        for v in(-7,7): s.roue(u,v,4,4,NO)
    s.boite(-13,13,-6,6,4,11,SCH,1,5,1); s.boite(9,15,-4,4,4,8,SCH,0,2,1); return s.fin()
def tourelle(r):
    s=Sol(44,44,22,30,r*math.pi/8); s.boite(-5,5,-5,5,11,17,SCH,1,1,1); s.canon(4,0,14,15,0,14,2,FER); return s.fin()
def camion(r):
    s=Sol(56,52,28,32,r*math.pi/4); T=('#7a7458','#aca680','#d0caa4')
    for u in(-9,10):
        for v in(-7,7): s.roue(u,v,4,4,NO)
    s.boite(-16,4,-7,7,5,18,T,1,1,2); s.boite(5,10,-6,6,5,13,BO,0,1,1); s.boite(10,17,-4,4,5,10,CAN,0,1,1); return s.fin()
def canon75(r):
    s=Sol(66,58,33,38,r*math.pi/8); s.canon(-4,0,6,-20,0,1,2.4,CAN); s.roue(0,-6,7,7,BO); s.roue(0,6,7,7,BO); s.boite(3,5,-6,6,4,15,CAN); s.canon(-6,0,9,23,0,11,3,FER); return s.fin()
def mitr(r):
    s=Sol(48,44,24,30,r*math.pi/8)
    for u,v in((6,-5),(6,5),(-6,0)): s.canon(0,0,7,u,v,0,1,FER)
    s.boite(-5,4,-2,2,7,10,NO); s.canon(4,0,9,16,0,9,2,FER); return s.fin()
def crap(r):
    s=Sol(44,46,22,32,r*math.pi/8); s.boite(-6,6,-5,5,0,2,BO); s.canon(-3,0,2,5,0,14,5,FER); 
    im,ox,oy=s.fin(); x,y=s.p(5,0,14); ImageDraw.Draw(im).ellipse([x-1.6,y-1.4,x+1.6,y+.6],fill=rgb('#22141c')); return im,ox,oy
def projo(r):
    s=Sol(44,46,22,32,r*math.pi/8)
    for u,v in((5,-4),(5,4),(-6,0)): s.canon(0,0,8,u,v,0,1,FER)
    s.canon(-4,0,11,3,0,11,9,FER); im,ox,oy=s.fin(); x,y=s.p(4,0,11)
    if s.s>-.3: ImageDraw.Draw(im).ellipse([x-2.4-abs(s.s)*1.4,y-3.4,x+2.4+abs(s.s)*1.4,y+3.4],fill=rgb('#fff6c0'),outline=rgb('#e8c860'))
    return im,ox,oy
def bouche(r,f):
    s=Sol(26,26,13,13,r*math.pi/4); d=ImageDraw.Draw(s.im); x,y=s.c,s.s
    for l,w,c in(((9,5,'#ff8a2a'),(7,3,'#ffd860'),(4,2,'#fffbe0')) if f==0 else((5,3,'#ff8a2a'),(3,1,'#ffd860'))): d.polygon([(13+x*l*1.3,13+y*l),(13-y*w,13+x*w),(13-x*2,13-y*2),(13+y*w,13-x*w)],fill=rgb(c))
    return s.im,13,13+7                            # le bout du canon est à sept pixels du sol
SACS=('#86683e','#b8965e','#d8bc84')
class Pt:                                          # formes rondes, ombre en bas à droite
    def __init__(s,w,h,ox,oy,k=1): s.im=Image.new('RGBA',(w,h),(0,0,0,0)); s.w,s.h,s.ox,s.oy,s.k=w,h,ox,oy,k
    def q(s,x,y): return((x*s.k+s.ox)*8,(y*s.k+s.oy)*8)
    def m(s,f): m=Image.new('L',(s.w*8,s.h*8),0); f(ImageDraw.Draw(m)); return m.resize((s.w,s.h),Image.BOX).point(lambda v:255 if v>=120 else 0)
    def pose(s,m,c,omb=1,lum=1,ink=1):
        o,b,h=c if isinstance(c,(tuple,list)) else (c,c,c)
        if ink:
            g=m
            for d in((1,0),(-1,0),(0,1),(0,-1)): g=ImageChops.lighter(g,ImageChops.offset(m,*d))
            s.im.paste(INK,(0,0),g)
        s.im.paste(rgb(b),(0,0),m); s.im.paste(rgb(o),(0,0),ImageChops.subtract(m,ImageChops.offset(m,-omb,-omb))); s.im.paste(rgb(h),(0,0),ImageChops.subtract(m,ImageChops.offset(m,lum,lum)))
    def poly(s,p,c,**k): s.pose(s.m(lambda d:d.polygon([s.q(*a) for a in p],fill=255)),c,**k)
    def ell(s,x,y,a,b,c,**k): s.pose(s.m(lambda d:d.ellipse([*s.q(x-a,y-b),*s.q(x+a,y+b)],fill=255)),c,**k)
    def lig(s,p,w,c,**k):
        def f(d):
            l=[s.q(*a) for a in p]; r=w*s.k*4; d.line(l,fill=255,width=int(r*2))
            for x,y in l: d.ellipse([x-r,y-r,x+r,y+r],fill=255)
        s.pose(s.m(f),c,**k)
    def pt(s,x,y,c,w=1,h=1): X,Y=round(x*s.k+s.ox),round(y*s.k+s.oy); ImageDraw.Draw(s.im).rectangle([X,Y,X+w-1,Y+h-1],fill=rgb(c))
def muret(niv,devant):
    p=Pt(44,48,22,28); R=17; n=9
    for i in range(n):
        a=-1.5+3*i/(n-1); x,y=math.cos(a)*R,math.sin(a)*R*.86
        if (y>1)!=devant: continue
        for j in range(2+min(niv,1)): p.ell(x+(j&1)*.6,y-2-j*3,3.6,2.3,SACS)
        if niv==2 and i%2==0: p.lig([(x,y-10),(x,y-14)],1,BO)
    return p.im,22,28
def cavalier(f,r):
    if r in(3,4,5): return mir(cavalier(f,{3:1,4:0,5:7}[r]))
    p=Pt(70,58,32,47,.6); C=('#5a3420','#8a5632','#b07c4c'); k=[(-17,-9,11,18),(-8,-14,17,8),(-4,-16,6,14),(-12,-6,19,10)][f]; b=[0,-2,-3,-1][f]; N=('#2a1c1c','#3a2828','#5a4040')
    for x0,x1,g in((-11,k[1],1),(10,k[3],1),(-9,k[0],0),(12,k[2],0)): p.lig([(x0,-16+b),((x0+x1)/2+2,-9+b),(x1,-1+(b if f==2 else 0))],3.6,(C[0],C[0],C[1]) if g else C)
    p.lig([(-14,-23+b),(-22,-20+b),(-24,-10+b+f)],3.4,N); p.ell(0,-21+b,16,7.6,C); p.poly([(6,-24+b),(14,-42+b),(21,-40+b),(17,-19+b)],C); p.poly([(13,-45+b),(21,-45+b),(31,-36+b),(28,-32+b),(17,-35+b)],C); p.pt(21,-41+b,'#22141c'); p.lig([(11,-43+b),(7,-31+b)],2.4,N); p.lig([(0,-28+b),(5,-20+b),(4,-12+b)],4.6,('#26407c','#3a62b4','#6a90dc'))
    sp=Spec('pique',('#3a62b4','#26407c','#6a90dc'),('#3a62b4','#26407c'),sac=0,arme=None); s=homme(sp,'repos',0,0); h=s[0].copy(); d=ImageDraw.Draw(h); d.rectangle([0,s[2]-3,60,60],fill=(0,0,0,0)); im=p.im; B=round(b*.6); im.alpha_composite(h,(32-s[1]-2,47-s[2]-15+B)) if 47-s[2]-15+B>=0 else im.alpha_composite(h.crop((0,s[2]+15-47-B,44,42)),(32-s[1]-2,0)); d=ImageDraw.Draw(im); y0=24+B
    for x in range(14,64): y=round(y0-(x-14)*.17); d.rectangle([x,y-1,x,y+1],fill=INK)
    for x in range(15,63): d.point((x,round(y0-(x-14)*.17)),fill=rgb('#c8945a' if x<56 else '#e0e8ee'))
    d.rectangle([46,y0-5,53,y0-4],fill=rgb('#f4efe2'));d.rectangle([46,y0-3,53,y0-2],fill=rgb('#22141c'));d.rectangle([31,y0-3,33,y0-2],fill=rgb('#ecb48a')); return im,32,47
def colosse(f):
    k=.9; p=Pt(126,118,56,106,k); A=('#4a5040','#6c7460','#98a088');F=('#2e3430','#444c44','#66705e');f0=('#22282a','#363e3c','#525c56'); b=[0,-2,0,-2][f]; j=[(5,-5),(0,0),(-5,5),(0,0)][f]; l=[(0,0),(0,5),(0,0),(5,0)][f]
    for x,d in((-21,0),(22,-2)): p.poly([(x-5,-74+b),(x+5,-74+b),(x+5,-104+d+b),(x-5,-104+d+b)],f0); p.pt(x-5,-101+d+b,'#c83a2c',9,2)
    a=-14+j[0]*1.6; p.lig([(-12,-36+b),((a-14)/2-2,-21+b),(a,-7-l[0])],12,f0,omb=2); p.poly([(a-13,-8-l[0]),(a+8,-8-l[0]),(a+12,1-l[0]),(a-16,1-l[0])],f0)
    a=18+j[1]*1.6; p.lig([(14,-36+b),((a+16)/2+3,-21+b),(a,-7-l[1])],13,F,omb=2); p.poly([(a-12,-9-l[1]),(a+12,-9-l[1]),(a+18,1-l[1]),(a-15,1-l[1])],F)
    p.lig([(-30,-66+b),(-41,-50+b),(-37+j[1],-34+b)],12,f0,omb=2); p.ell(-37+j[1],-28+b,8,8,F,omb=2); p.poly([(-32,-78+b),(30,-78+b),(26,-48+b),(18,-34+b),(-18,-34+b),(-28,-50+b)],A,omb=3)
    p.ell(4,-55+b,12,12,F,omb=2); p.ell(4,-55+b,8,8,('#c84a14','#ff8a2a','#ffd860') if f%2==0 else('#a83a10','#f07420','#ffc050'))
    for x in(0,7): p.pt(x,-62+b,'#2e2024',1,13)
    for x,y in((-27,-74),(-15,-74),(22,-74),(-23,-52),(20,-46),(-16,-38),(14,-38)): p.pt(x,y+b,'#c4ccb0')
    p.pt(-24,-68+b,'#c83a2c',2,16);p.pt(-21,-68+b,'#e8e4d0',1,16); p.ell(-32,-74+b,12,10,A,omb=2);p.ell(33,-73+b,13,10.5,A,omb=2);p.pt(28,-75+b,'#e8e4d0',9,3);p.pt(31.5,-79+b,'#e8e4d0',3,9)
    p.poly([(-13,-78+b),(-13,-92+b),(-7,-101+b),(9,-101+b),(16,-92+b),(16,-78+b)],A,omb=2);p.poly([(-8,-92+b),(17,-92+b),(16,-84+b),(-7,-84+b)],'#1c1418');p.pt(-3,-90+b,'#ffd860',5,2);p.pt(7,-90+b,'#ffd860',5,2);p.pt(-3,-88+b,'#ff6a2a',5,1);p.pt(7,-88+b,'#ff6a2a',5,1)
    p.lig([(36,-66+b),(48,-54+b),(52,-46+b)],12,A,omb=2);p.lig([(50,-46+b),(68,-46+b)],10,F,omb=2);p.pt(71,-49+b,'#1c1418',2,7); return p.im,56,106
# ---- le décor
def feuillu(g,rx,ry,T,tr=16):
    R=random.Random(g); w,h=rx*2+18,ry*2+tr+12; ox=w//2; oy=h-3; p=Pt(w,h,ox,oy); p.poly([(-3,0),(-1.6,-tr),(2,-tr),(3.4,0)],BO); im=p.im; d=ImageDraw.Draw(im); cy=oy-tr-ry+5; L=[]
    for _ in range(int(rx*ry*.95)):
        a,r=R.random()*6.3,R.random()**.5; L.append((ox+math.cos(a)*r*rx,cy+math.sin(a)*r*ry))
    for x,y in L: d.ellipse([x-4,y-3,x+4,y+3],fill=rgb(T[0]))
    for x,y in sorted(L,key=lambda t:-(t[0]-ox)*.6-(t[1]-cy)):
        v=(-(x-ox)/rx*.55-(y-cy)/ry*.8)+R.random()*.5; i=max(0,min(4,int(1.6+v*1.9))); d.ellipse([x-2.4,y-1.6,x+1.6,y+1.4],fill=rgb(T[i])); d.point((x-1,y-1),fill=rgb(T[min(4,i+1)]))
    return cerne(im,(40,34,20,255)),ox,oy
def brule(g):
    R=random.Random(g); p=Pt(44,52,22,48); C=('#1c1618','#3a3034','#5a4e52'); p.lig([(0,0),(1,-18),(-1,-34)],3.4,C)
    for _ in range(5): y=-14-R.random()*18; s=R.choice((-1,1)); p.lig([(0,y),(s*(6+R.random()*7),y-7-R.random()*5)],1.4,C)
    p.lig([(0,0),(1,-18),(-1,-34)],2.4,C,ink=0); return p.im,22,48
def moyette(g):
    im=Image.new('RGBA',(26,28),(0,0,0,0)); d=ImageDraw.Draw(im); J=['#a8702a','#d09a3c','#ecc460','#fbe294']; R=random.Random(g)
    for i in range(-7,8): c=J[2 if i<-1 else 1 if i<3 else 0]; d.line([(12+i,24),(12+i*.42,14)],fill=rgb(c)); d.line([(12+i*.42,14),(12+i*.95,5+abs(i)*.4+R.random())],fill=rgb(J[3 if i<0 else 2 if i<4 else 1]))
    d.line([(9,14),(15,14)],fill=rgb('#7a4a22')); return cerne(im,(74,42,20,255)),12,25
def drapeau(f):
    p=Pt(36,50,8,44); p.lig([(0,0),(0,-34)],1.4,BO); y=lambda x:math.sin(x*.32+f*1.57)*1.6*min(1,x/6); X=[1,7,13,19]
    for i,c in enumerate((('#263c6a','#3a5a94','#5f84bc'),('#c0c4cc','#f4efe2','#ffffff'),('#8e2224','#c83a2c','#e8664a'))): p.poly([(X[i],-34+y(X[i])),(X[i+1],-34+y(X[i+1])),(X[i+1],-22+y(X[i+1])),(X[i],-22+y(X[i]))],c,ink=0)
    return cerne(p.im),8,44
def boite_(w,l,h,c,plus=None): s=Sol(64,60,32,40,0); s.boite(-w,w,-l,l,0,h,c,0,0,0,plus); return s.fin()
def tonneau(): p=Pt(20,26,10,22); p.ell(0,-3,6,3,BO); p.poly([(-6,-3),(-7,-8),(-6,-14),(6,-14),(7,-8),(6,-3)],BO); p.ell(0,-14,6,2.6,('#8a6038','#b08450','#cca468')); p.pt(-6,-6,'#3c4450',13,1);p.pt(-6,-11,'#3c4450',13,1); return p.im,10,22
def tente(): p=Pt(56,48,28,40); T=('#a89c7c','#d8ccaa','#f0e8cc'); p.poly([(-20,0),(-12,-24),(12,-26),(20,-2)],T,omb=2); p.poly([(-20,0),(-12,-24),(-4,0)],('#c8bc98','#ece2c4','#fff8e0')); p.poly([(-15,0),(-12,-14),(-9,0)],'#3a2c24',ink=0); p.pt(2,-17,'#d83a34',3,2);p.pt(6,-17,'#d83a34',3,2);p.pt(2,-15,'#d83a34',7,1);p.pt(3,-14,'#d83a34',5,1);p.pt(4,-13,'#d83a34',3,1);p.pt(5,-12,'#d83a34',1,1); return p.im,28,40
def charrette():
    s=Sol(60,50,28,34,0)
    for v in(-8,8): s.roue(-2,v,6,6,BO)
    s.boite(-13,11,-6,6,6,11,BO,0,0,0); s.canon(11,-3,8,24,-3,5,1.4,BO); s.canon(11,3,8,24,3,5,1.4,BO)
    im,ox,oy=s.fin(); d=ImageDraw.Draw(im)
    for i,c in((0,'#a8702a'),(1,'#d09a3c'),(2,'#ecc460')): d.ellipse([ox-13+i,oy-19-i,ox+9-i*3,oy-8-i*2],fill=rgb(c))
    return cerne(im),ox,oy
def cagna(v):
    p=Pt(60,56,28,42); T=('#6a4a2c','#92683c','#b88a54')
    p.poly([(-19,-8),(-15,-24),(15,-24),(20,-8)],T,omb=2)
    for i in range(6): p.ell(-15+i*6,-24+(i&1),4,2.6,SACS)
    p.poly([(-17,4),(-17,-9),(18,-9),(18,4)],BO)
    for y in(-6,-2,1): p.pt(-16,y,'#5a3a24',34,1)
    p.poly([(-5,4),(-5,-7),(6,-7),(6,4)],'#2a1a18'); p.pt(-13,-5,'#ffd860',5,4)
    for x in(-15,14): p.ell(x,4,4.6,2.6,SACS)
    if v: p.poly([(4,-22),(10,-26),(16,-14),(8,-12)],'#2a1a18',ink=0); p.lig([(3,-22),(15,-13)],1.6,NO)
    return p.im,28,42
def barbele(g,bas=0):
    im=Image.new('RGBA',(26,24),(0,0,0,0)); d=ImageDraw.Draw(im); R=random.Random(g); h=5 if bas else 10
    for y in(4,19): d.line([(12,y),(12,y-0)],fill=rgb('#5a3a24'))
    P=[(6,20),(13,17),(20,20)]
    for x,y in P: d.line([(x-2,y),(x+2,y-h)],fill=rgb('#7a5434')); d.line([(x+2,y),(x-2,y-h)],fill=rgb('#5a3a24'))
    im=cerne(im); d=ImageDraw.Draw(im)
    for k in(2,5,8)[:1 if bas else 3]:
        for x in range(3,24): y=18-k+math.sin(x*1.1+k+g)*1.2; d.point((x,y),fill=rgb('#c0ccd4' if (x+k)%3 else '#6a7480'))
    return im,13,18
def herbe(g,C,fl=None):
    im=Image.new('RGBA',(20,20),(0,0,0,0)); d=ImageDraw.Draw(im); R=random.Random(g)
    for i in range(7): x=5+R.randint(0,9); y=14+R.randint(-2,3); h=R.randint(4,8); k=R.choice((-1,0,1)); d.line([(x,y),(x+k,y-h)],fill=rgb(R.choice(C))); fl and i%2 and d.rectangle([x+k-(1 if i%4==1 else 0),y-h-1,x+k,y-h],fill=rgb(fl))
    return im,10,16
def rail(bas):
    im=Image.new('RGBA',(108,30),(0,0,0,0)); d=ImageDraw.Draw(im); y=14
    if bas:
        d.rectangle([4,y,103,y+5],fill=rgb('#3a2418')); d.line([4,y,103,y],fill=rgb('#a87848'))
        for x in(32,52,72): d.rectangle([x,y+1,x+3,y+13],fill=rgb('#2c1a14')); d.line([x,y+1,x,y+13],fill=rgb('#6a4830'))
    for x in range(5,104,14): d.rectangle([x,y-8,x+2,y],fill=INK); d.line([x+1,y-8,x+1,y],fill=rgb('#b08450'))
    d.line([5,y-7,103,y-7],fill=rgb('#b08450')); d.line([5,y-6,103,y-6],fill=rgb('#4a2e1c')); return im,54,14
# ---- les héros : une tête de plus que les hommes, un geste chacun
def heros(id,pose,f,r):
    if r in(3,4,5): return mir(heros(id,pose,f,{3:1,4:0,5:7}[r]))
    G={'capitaine':'.....RhRRRR.....|....RhRRRRRr....|....RRRRRRRr....|....OOOOOOOO....|....nnnnnnnKKK..|....SSSSSSSS....|....PSSWeSWe....|....PSSSSSSS....|....PSMMMMMMM...|.....PPSWWS.....|..OOBBRRRBBOO...|.BBLBBCBBBBBB...|.BbLBBBCBOBB....|.BbLBBBBCOB.....|.SS.KKKOOKK.....|....bBBBBBBB....|....bBBBBBBBB...',
     'infirmiere':'...WWWWWWWW...|..WWWWTWTWWW..|..WWWWTTTWWW..|..wWWWWTWWWW..|..wHHHHHHHHW..|..wHjjjjjjj...|..wHjjWEjWE...|..wHjjjjjjj...|..wwJjjjTTj...|...w.Jjjjj....|...LBBWWWBB...|..LBBWWWWWBB..|..BBBWTWTWBB..|..BbBWTTTWBB..|..jj.WWTWWB...|...bBWWWWWBB..|..bBBWWWWWWB..',
     'tireuse':'.....uUUUU.....|....uUUUUUU....|...uUUQQQUUU...|...uUQQQQQUU...|...uUQSSSSSU...|...vUSWgSWg....|...vUSSSSSS....|...vUPSSTTS....|....vUUSSS.....|...vTTTTTTt....|...vUUUUUUU....|..CvUUUUUUU....|..CvUUUUUUU....|..cvKKKOKKK....|...vUUUUUUU....|...vUUUUUUUU...|...vvUUUUUUU...',
     'dynamiteur':'...QvQQvQvQ....|..vQQQQQQQQv...|...QQQQQQQQQ...|...CCOaCCOaC...|...COaaCOaaC...|...QSSSSSSSS...|...PSSWMSWM....|...PSSSSSSS....|....PSWWWWS....|.....PSSSS.....|...DDWWWDDD....|..DDTCWWDDDD...|..DDDTCDDDDD...|..DdDDTCDDDD...|..SSKKKOKKK....|...dDDDDDDD....|...dDDDDDDDD...',
     'costaud':'.....aAAAAAA.....|....aAAAAAAAAa...|....AAAAOAAAAA...|...AAAAAAAAAAAA..|....SSSSSSSSS....|....PSSWGSSWG....|....PSSSSPSSS....|....QQSSSSSQQ....|....QQQvvvQQQ....|....QQQQQQQQv....|..LLBQQQQQQBLL...|.LBBBBQQQQBBBBB..|.LBBBBCQQBBBBBB..|.BBBBBBCBBBBBBB..|.BbBBBBBCBBBBbB..|..bKKKKOOKKKKb...|...bBBBBBBBBB....|...bBBBBBBBBB....'}[id]
    C={'capitaine':{'B':'#3a5a94','b':'#263c6a','L':'#5f84bc','e':'#3a78c8','M':'#5e3a22'},'infirmiere':{'B':'#3a6ab8','b':'#264a88','L':'#6c9ae0','j':'#a8683c','J':'#74421f','H':'#2a1a2e'},'tireuse':{'u':'#7ab46a','U':'#4e8a4c','v':'#305a34','Q':'#c8602a','g':'#2c8a4c','t':'#8e2224'},'dynamiteur':{'Q':'#4a3678','v':'#7a62b8','a':'#5ab8d0','D':'#d08a38','d':'#8a5420','M':'#7a4210'},'costaud':{'A':'#5a8ab0','a':'#8ab8d4','Q':'#d8641e','v':'#8a3410','B':'#6a9cc0','b':'#40688c','L':'#a0cce0','G':'#2e6a3a'}}[id]
    m=dict(PAL); m.update({'R':'#c83a2c','r':'#8e2224','h':'#e8664a','n':'#1e2c50'}); m.update(C)
    large=id=='costaud'; jupe=id=='infirmiere'; X=('#c83a2c','#8e2224') if id=='capitaine' else('#3a62a0','#263c6a') if large else('#5a4a38','#3e3026') if id=='dynamiteur' else('#5a5a48','#3c3c30')
    ph=f if pose=='marche' else 0; J=[((4,0),(9,0)),((2,0),(11,0)),((5,0),(7,-1)),((9,0),(4,0))][ph]; dy=-1 if ph==2 else 0; dx=2 if pose=='tir' and f==1 and large else 0
    im=Image.new('RGBA',(66,60),(0,0,0,0)); d=ImageDraw.Draw(im); ox,oy=26,50; L=G.split('|'); top=oy-3-len(L)+dy; q=lambda x,y:(ox-8+x+dx,top+y)
    for i,(x,yy) in enumerate(J):
        X0=ox-8+x+(1 if large and i else 0); w=3 if large else 2; d.rectangle([X0,oy-4+(dy if ph==2 else 0),X0+w-1,oy-2+yy],fill=rgb(X[0 if i else 1])); d.rectangle([X0,oy-1+yy,X0+w,oy-1+yy],fill=rgb('#2a2028'))
    for j,l in enumerate(L):
        for i,c in enumerate(l):
            if c in m: im.putpixel(q(i,j),rgb(m[c]))
    a=pose=='tir'
    if id=='capitaine':
        if a: tr=[((15,9),(27,8)),((15,10),(28,13))][f]; trait(d,q(12,11),q(14,10),m['B'],2); d.rectangle([q(14,9),q(15,10)],fill=rgb(m['S'])); trait(d,q(15,8),q(15,12),m['O']); trait(d,q(*tr[0]),q(*tr[1]),m['A'],2)
        else: trait(d,q(12,11),q(15,8),m['B'],2);d.rectangle([q(15,6),q(16,7)],fill=rgb(m['S']));trait(d,q(14,5),q(18,5),m['O']);trait(d,q(16,4),q(20,-7),m['A'],2);trait(d,q(17,4),q(21,-7),'#f4f8ff')
    if id=='infirmiere':
        h=-3 if a and f else 0; trait(d,q(11,11),q(13,8+h),m['B'],2);d.point(q(14,7+h),fill=rgb(m['j']));d.rectangle([q(13,2+h),q(16,6+h)],fill=rgb('#d83a34'));d.point(q(14,3+h),fill=rgb('#ffc0b0'));d.rectangle([q(14,0+h),q(15,1+h)],fill=rgb(m['D']));d.rectangle([q(-1,15),q(3,18)],fill=rgb(m['C']));d.rectangle([q(1,16),q(1,17)],fill=rgb('#ffffff'))
    if id=='tireuse':
        if a: k=-1 if f else 0; trait(d,q(6+k,11),q(18+k,10),'#8a5c34',2);trait(d,q(18+k,10),q(27+k,10),m['A']);trait(d,q(9+k,8),q(14+k,8),'#22141c',2);trait(d,q(8,12),q(12,12),m['U'],2);d.point(q(13+k,12),fill=rgb(m['S']))
        else: trait(d,q(5,14),q(16,4),'#8a5c34',2);trait(d,q(16,4),q(21,-1),m['A']);d.point(q(9,11),fill=rgb(m['S']));d.point(q(12,8),fill=rgb(m['S']))
    if id=='dynamiteur':
        x,y=((15,9) if f else(1,2)) if a else(14,7); trait(d,q(9 if x>8 else 5,11),q(x-1 if x>8 else x+1,y+2),m['D'],2); d.point(q(x,y+1),fill=rgb(m['S']))
        if not(a and f): d.rectangle([q(x,y-5),q(x+1,y)],fill=rgb('#d83a34')); d.point(q(x+1,y-6),fill=rgb('#e8d8b0')); d.point(q(x+2,y-7),fill=rgb('#ffd860'))
    if large:
        if a and f: trait(d,q(13,12),q(19,12),m['B'],3);d.rectangle([q(19,10),q(23,14)],fill=rgb(m['S']));d.rectangle([q(1,14),q(4,17)],fill=rgb(m['P']))
        else: d.rectangle([q(13,14),q(16,17)],fill=rgb(m['S']));d.rectangle([q(0,14),q(3,17)],fill=rgb(m['P']))
    return cerne(im),ox,oy
# ---- les hommes, puis tout ce qui porte un nom dans l'atlas
def foulard(c): return lambda d,q,p,f,v,i:d.rectangle([q(4,7),q(8,7)],fill=rgb(c))
def p_sapeur(d,q,p,f,v,i): d.rectangle([q(5,9),q(8,12)],fill=rgb('#c8a050')); (trait(d,q(10,9),q(15,6),'#667280',2),trait(d,q(15,6),q(17,4),'#d4dce4'),trait(d,q(15,6),q(18,7),'#d4dce4')) if v==0 else None
def p_gren(d,q,p,f,v,i):
    d.rectangle([q(4,7),q(8,7)],fill=rgb('#8a5ac8')); d.rectangle([q(3,10),q(5,12)],fill=rgb('#6b43a0'))
    if p!='lance' and v==0: trait(d,q(8,9),q(11,8),VE[0],2); d.point(q(12,8),fill=rgb(PAL['S'])); trait(d,q(12,7),q(12,4),'#9a6a3c'); d.rectangle([q(11,2),q(13,4)],fill=rgb('#4a4a40'))
def p_off(d,q,p,f,v,i):
    trait(d,q(8,8),q(11,5),'#e8dcb8',2);d.point(q(12,4),fill=rgb(PAL['S'])); k=1 if f%2 else 0; trait(d,q(12,3),q(15+k,-5),'#d4dce4');d.point(q(12,3),fill=rgb('#e0b040')); d.rectangle([q(4,7),q(4,7)],fill=rgb('#e0b040'))
def p_flam(d,q,p,f,v,i):
    if v!=1: d.rectangle([q(1 if v==0 else 5,6),q(3 if v==0 else 8,12)],fill=rgb('#d0a030')); trait(d,q(1 if v==0 else 5,6),q(1 if v==0 else 5,12),'#f0d070')
    if v==0: trait(d,q(7,10),q(16,9),'#565060',2); d.rectangle([q(17,8),q(18,9)],fill=rgb('#ffb040' if f%2 else '#ff7a2a'))
    if v==1: trait(d,q(7,10),q(7,15),'#565060',2); d.rectangle([q(7,16),q(8,17)],fill=rgb('#ffb040'))
def p_mit(d,q,p,f,v,i):
    d.rectangle([q(4,7),q(8,7)],fill=rgb('#34b8b0'))
    if v==0: trait(d,q(5,10),q(13,10),'#38323c',3);trait(d,q(13,10),q(19,10),'#667280',2);trait(d,q(10,11),q(9,14),'#e0b040')
    if v==1: trait(d,q(7,9),q(7,16),'#38323c',3)
def p_cui(d,q,p,f,v,i):
    d.rectangle([q(3,7),q(9,11)],fill=rgb('#97a5b2')); trait(d,q(3,7),q(9,7),'#dfe8ee'); trait(d,q(3,11),q(9,11),'#5c6874'); trait(d,q(6,8),q(6,10),'#5c6874')
    if v==0: trait(d,q(6,9),q(17,9),'#565060',1)
DE=('#93a07c','#66754e'); SP={
 'f14':Spec(),'fr':Spec(),'f15':Spec(coat=('#7a98c0','#56749c','#a8c0dc'),pant=('#7a98c0','#56749c')),
 'de':Spec('pique',VE,DE,mous=0),'e_sapeur':Spec('cap',VE,DE,mous=0,arme=None,plus=p_sapeur),'e_grenadier':Spec('pique',VE,DE,mous=0,arme=None,plus=p_gren),
 'e_officier':Spec('cap',('#e8dcb8','#b8a880','#fff8dc'),('#6a6a5a','#4a4a3e'),sac=0,mous=1,arme=None,xyz=('#e8dcb8','#fff8dc','#c83a2c'),plus=p_off),
 'e_flamme':Spec('masque',('#b03a34','#7a2024','#d86a5c'),('#4a3838','#322428'),sac=0,mous=0,arme=None,plus=p_flam),'e_mitrailleur':Spec('pique',VE,DE,mous=0,arme=None,plus=p_mit),
 'e_cuirasse':Spec('heaume',VE,DE,sac=0,mous=0,arme=None,plus=p_cui)}
A={}
def hommes():
    for n in('f14','fr','f15','de'):
        s=SP[n]; A[n+'_marche']=[homme(s,'marche',f,r) for r in range(8) for f in range(4)]; A[n+'_tir']=[homme(s,'tir',f,r) for r in range(8) for f in range(3)]; A[n+'_lance']=[homme(s,'lance',f,r) for r in range(8) for f in range(2)]; A[n+'_mort']=[couche(s,v) for v in range(8)]
        if n!='de': A[n+'_pelle']=[homme(s,'pelle',f,r) for r in range(8) for f in range(3)]; A[n+'_rampe']=[homme(s,'abri',f,r) for r in range(8) for f in range(4)]
    A['de_rampe']=[rampe(SP['de'],f,r) for r in range(8) for f in range(4)]; A['de_chute']=[chute(SP['de'],f,r) for r in range(8) for f in range(3)]
    for n in('sapeur','grenadier','officier','flamme','mitrailleur','cuirasse'): A['e_'+n]=[homme(SP['e_'+n],'marche',f,r) for r in range(8) for f in range(4)]
    A['e_grenadier_lance']=[homme(SP['e_grenadier'],'lance',0,r) for r in range(8)]; A['e_cavalier']=[cavalier(f,r) for r in range(8) for f in range(4)]
    for h in('capitaine','tireuse','dynamiteur','infirmiere','costaud'): A['h_'+h+'_marche']=[heros(h,'marche',f,r) for r in range(8) for f in range(4)]; A['h_'+h+'_tir']=[heros(h,'tir',f,r) for r in range(8) for f in range(2)]
def pieces():
    A['a_mitrailleuse']=[mitr(r) for r in range(16)];A['a_canon']=[canon75(r) for r in range(16)];A['a_crapouillot']=[crap(r) for r in range(16)];A['a_projecteur']=[projo(r) for r in range(16)]
    A['t_fond']=[muret(n,False) for n in range(3)];A['t_devant']=[muret(n,True) for n in range(3)];A['cagna']=[cagna(0),cagna(1),cagna(1)]
    for n,f in(('e_char',a7v),('e_beute',beute),('e_kwagen',kwagen),('m_char',schneider),('m_auto',auto)): A[n]=[f(r,k) for r in range(16) for k in range(2)]
    A['m_tourelle']=[tourelle(r) for r in range(16)];A['camion']=[camion(r) for r in range(8)];A['bouche']=[bouche(r,f) for r in range(8) for f in range(2)]
    d=[colosse(f) for f in range(4)]; g=[mir(s) for s in d]; A['e_colosse']=[s for r in range(16) for s in(g if 4<r<12 else d)]
def decor():
    V=['#3e4a22','#5c6a2c','#7c8a38','#a4a848','#c8c464']; A['peuplier']=[feuillu(3+i,10+i,20-i,V,12) for i in range(3)]; A['arbre_brule']=[brule(i) for i in range(4)];A['arbre']=list(A['arbre_brule'])
    A['moyette']=[moyette(i) for i in range(3)];A['drapeau']=[drapeau(i) for i in range(4)];A['caisse']=[boite_(6,5,8,BO,lambda s:s.lig(s.p(-5,5,1),s.p(5,5,7),1,('#5a3a24',)*3,0))];A['tonneau']=[tonneau()];A['tente']=[tente()]
    A['barbele']=[barbele(i) for i in range(4)];A['barbele_bas']=[barbele(i,1) for i in range(3)]; B=['#f6cc6c','#e0a63e','#c88a2c']; A['epi']=[herbe(i,B) for i in range(4)]; J=['#8a9a48','#6c7c38','#a8b058']; A['pavot']=[herbe(i+9,J,'#d83a2c') for i in range(4)];A['bleuet']=[herbe(i+19,J,'#4a74d0') for i in range(4)]
    A['charrette']=[charrette()];A['t_rail']=[rail(0)];A['t_rail_bas']=[rail(1)]
if __name__=='__main__':
    hommes();pieces();decor(); vus={}; L=[]
    for n,l in A.items():
        for i,(im,ox,oy) in enumerate(l):
            b=im.getbbox(); c=im.crop(b); k=(c.size,c.tobytes()); 
            if k not in vus: vus[k]=len(L); L.append(c)
            l[i]=(vus[k],ox-b[0],oy-b[1])
    W=1024; pos=[None]*len(L); x=y=h=0
    for i in sorted(range(len(L)),key=lambda i:-L[i].height):
        w,H=L[i].size
        if x+w+1>W: x=0;y+=h+1;h=0
        pos[i]=(x,y);x+=w+1;h=max(h,H)
    P=Image.new('RGBA',(W,y+h+1),(0,0,0,0))
    for i,c in enumerate(L): P.paste(c,pos[i])
    q=P.quantize(255,method=2,dither=0) if len(P.getcolors(1<<20))>255 else P; b=io.BytesIO(); P.save(b,'PNG',optimize=False)
    fr={n:[[*pos[i],*L[i].size,ax,ay] for i,ax,ay in l] for n,l in A.items()}; ici=os.path.dirname(os.path.abspath(__file__))
    open(ici+'/../js/debout-atlas.js','w').write("'use strict';\n// Généré par outils/make_debout.py : ne pas éditer à la main.\nconst DEBOUT="+json.dumps({'frames':fr,'img':'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()},separators=(',',':'))+';\n')
    print(len(L),'images',P.size,len(b.getvalue())//1024,'Ko')
    if len(sys.argv)>1: P.save(sys.argv[1])
