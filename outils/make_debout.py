# Vue de trois quarts : les mêmes images que l'atlas (mêmes noms, mêmes rangées), mais debout. Écrit js/debout-atlas.js.
# python3 outils/make_debout.py [planche.png]. Un homme fait 17 pixels de haut ; la lumière vient d'en haut à gauche.
# Rangées : 0 à droite, 1 bas droite, 2 vers nous, 3 bas gauche, 4 à gauche, 5 haut gauche, 6 de dos, 7 haut droite. En seize, la même chose deux fois plus fin.
import math,random,sys,io,base64,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from debout_outils import *
from debout_engins import *
PAL={'S':'#ecb48a','P':'#b87a58','K':'#2a2028','E':'#22141c','C':'#8a6038','c':'#5a3a24','O':'#e0b040','W':'#f4efe2','w':'#b4bccb','D':'#a87848','A':'#c4ced8','T':'#d83a34'}
# ---- têtes, de profil, de face, de dos : sept rangées
TETES={
 'kepi':['.....RhRR....|....RhRRRr...|....RRRRRr...|....nnnnnKK..|....SSSESE...|....PSSSSS...|.....PMMM....','.....RhRR....|....RhRRRr...|....RRRRRr...|....KKKKKK...|....SESSES...|....SSSSSP...|.....MMMM....','.....RhRR....|....RhRRRr...|....RRRRRr...|....nnnnnn...|....dddddd...|....PSSSSP...|.....PSSP....'],
 'pique':['......O......|.....iHHH....|....iHHHHH...|....HHOOHHH..|....SSSESE...|....PSSSSS...|.....PPSS....','......O......|.....iHHH....|....iHHHHH...|....HHOOHH...|....SESSES...|....SSSSSP...|.....SSSS....','......O......|.....iHHH....|....iHHHHH...|....HHHHHH...|....dddddd...|....PSSSSP...|.....PSSP....'],
 'cap':['.............|.....XYXX....|....XYXXXX...|....ZZZZZKK..|....SSSESE...|....PSSSSS...|.....PPSS....','.............|.....XYXX....|....XYXXXX...|....KKKKKK...|....SESSES...|....SSSSSP...|.....SSSS....','.............|.....XYXX....|....XYXXXX...|....ZZZZZZ...|....dddddd...|....PSSSSP...|.....PSSP....'],
 'adrian':['.....UUU.....|....uUUUU....|....UUUUUU...|...VUUUUUUU..|....SSSESE...|....PSSSSS...|.....PMMM....','.....UUU.....|....uUUUU....|....UUUUUU...|...UUUUUUUV..|....SESSES...|....SSSSSP...|.....MMMM....','.....UUU.....|....uUUUU....|....UUUUUU...|...UUUUUUUV..|....dddddd...|....PSSSSP...|.....PSSP....'],
 'stahl':['.............|....gGGGG....|....GGGGGG...|...qGGGGGGG..|...qGSSESE...|....PSSSSS...|.....PPSS....','.............|....gGGGG....|....GGGGGG...|...GGGGGGGq..|...qSESSESq..|....SSSSSP...|.....SSSS....','.............|....gGGGG....|....GGGGGG...|...GGGGGGGq..|...qGGGGGGq..|....PSSSSP...|.....PSSP....'],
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
    m2=dict(m); m2.update({'R':'#c83a2c','r':'#8e2224','h':'#e8664a','n':'#1e2c50','H':'#33303c','i':'#66647a','M':'#5e3a22' if sp.mous else '#ecb48a','d':'#4a2e20','X':sp.xyz[0],'Y':sp.xyz[1],'Z':sp.xyz[2],'y':'#5c6874','z':'#dfe8ee','U':'#6a88b0','u':'#a4bcd8','V':'#48648a','G':'#6e7a62','g':'#a4b094','q':'#4a5442'})
    if sp.tete=='heaume': m2['Y']='#97a5b2'
    if not sp.sac: m['C']=sp.coat[0];m['c']=sp.coat[1];m['D']=sp.coat[0]
    for j,l in enumerate(L):
        for i,c in enumerate(l):
            t=m2 if j<7 else m
            if c in t: q[ox-6+i+(dx if j<13 else 0),oy-len(L)+j+(dy if j<13 else 0)]=rgb(t[c])
    top=oy-len(L)+dy
    return im,ImageDraw.Draw(im),lambda x,y:(ox-6+x+dx,top+y),ox,oy
def trait(d,a,b,c,w=1): d.line([a,b],fill=rgb(c),width=w)
def equiper(sp,d,q,pose,vue):                      # ce que chacun porte : couverture roulée, gamelle, bidon, cartouchières, boîte à masque, boutons
    P=lambda c,*l:[d.point(q(*a),fill=rgb(c)) for a in l]
    if sp.tete in('kepi','adrian'):
        col='#e8c050' if sp.tete=='kepi' and sp.coat==BL else '#e04434'
        if vue==0: P('#c8b48c',(2,6),(3,6));P('#8e7a58',(4,6));P('#d4dce4',(2,8));P(col,(7,7));P('#f4dc84',(8,8),(8,12));P('#5a3218',(8,10));P('#9aa8c0',(5,11));P('#56647c',(5,12))
        elif vue==1: P(col,(5,7),(8,7));P('#f4dc84',(7,8),(7,12));P('#5a3218',(5,10),(8,10));P('#8a5a34',(4,11))
        else: P('#c8b48c',*[(x,7) for x in range(4,9)]);P('#8e7a58',(4,7),(8,7));P('#d4dce4',(6,8));P('#8a96a4',(6,9),(7,9));P('#9aa8c0',(4,11))
    elif sp.tete in('pique','stahl') and sp.coat==VE:
        if vue==0: P('#c83a2c',(7,7));P('#e8d890',(8,8),(8,12));P('#4a5644',(3,11),(4,11),(3,12),(4,12));P('#8e9c84',(3,11));P('#5a3a24',(7,10),(8,10));P('#c0a878',(5,11))
        elif vue==1: P('#c83a2c',(5,7),(8,7));P('#e8d890',(7,8),(7,12));P('#5a3a24',(5,10),(8,10));P('#4a5644',(4,11),(4,12))
        else: P('#b0a484',(5,7),(6,7),(7,7));P('#4a5644',(8,11),(8,12));P('#8e9c84',(8,11))
        if sp.tete=='stahl': P('#8a6a44',(5,2),(8,3));P('#4a5442',(7,2))
def homme(sp,pose,f,r):                            # r : rangée sur huit
    if r in(3,4,5): return mir(homme(sp,pose,f,{3:1,4:0,5:7}[r]))
    vue={2:1,6:2}.get(r,0); pr=vue==0; t=TETES[sp.tete][vue]; c=CORPS[vue]; P='d' if pr else 'f'; inc={0:0,1:4,7:-4}.get(r,0); dx=dy=0
    if pose=='marche': j=JAMBES[P+str([1,2,3,4 if pr else 2][f])] if f else JAMBES[P+'0']; 
    elif pose=='repos': j=JAMBES[P+'0']
    elif pose in('genou','sert'): j=JAMBES['g' if pr else 'fg']
    elif pose in('tir','abri') and sp.arme=='fusil' and sp.tete in('kepi','adrian'): j=JAMBES['g' if pr else 'fg']
    else: j=JAMBES[P+('1' if pose=='lance' and f else '0')]
    if pose=='tir' and f==1: dx=-1 if pr else 0; dy=0 if pr else(-1 if vue==1 else 1)
    if pose=='charge': dx,dy=[(1,2),(0,0),(1,0)][f] if pr else (0,[2,0,1][f])
    if pose=='pelle': dx,dy=[(0,0),(1,1),(1,2)][f] if pr else (0,[0,1,2][f])
    im,d,q,ox,oy=grille(t+'|'+c+'|'+j,sp,dx,dy); M=sp.armc; bois,acier='#9a6a3c','#d4dce4'
    main=lambda x,y: d.point(q(x,y),fill=rgb(PAL['S']))
    if pose=='marche' and sp.arme=='rien':            # un artilleur : pas de fusil, les bras qui balancent
        b=[0,1,0,-1][f]
        if pr: trait(d,q(7,8),q(8+b,11),M,2);main(8+b,12)
        elif vue==1: main(4,11+(b>0));main(10,11+(b<0))
        else: main(4,11+(b>0));main(10,11+(b<0))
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
    if pose=='charge':                             # le pourvoyeur : 0 il se penche et prend, 1 il porte à deux bras, 2 il pousse à fond
        if pr:
            a,b=[((7,9),(11,13)),((7,8),(11,9)),((7,8),(14,8))][f]; trait(d,q(*a),q(*b),M,2); main(b[0]+1,b[1]); main(b[0]+1,b[1]-1)
        else:
            y=[14,10,12][f] if vue==1 else [12,8,4][f]
            for u,v in((3,5),(11,9)): trait(d,q(u,8),q(v,y),M,2);main(v,y+(1 if vue==1 else -1))
    if pose=='sert':                               # à genoux derrière sa pièce : 0 et 1 les deux mains dessus, qui tremblent ; 2 il puise dans la caisse ; 3 il lève le bras, prêt
        if pr:
            b=[(12,9),(11,9),(11,13),(12,8)][f]; trait(d,q(7,8),q(*b),M,2); main(b[0]+1,b[1])
            if f==3: trait(d,q(6,8),q(4,2),M,2); main(4,1)
        else:
            y=([11,12,14,11] if vue==1 else [6,5,8,6])[f]
            for u,v in((3,5),(11,9)): trait(d,q(u,8),q(v,y),M,2);main(v,y+(1 if vue==1 else -1))
            if f==3: trait(d,q(11,8),q(12,2),M,2); main(12,1)
    if pose=='leve':                               # il tient la bombe à bout de bras au-dessus du tube
        [(trait(d,q(a,8),q(b,1),M,2),main(b,0)) for a,b in(((4,5),(9,9)) if not pr else((6,8),(8,11)))]
    if pose=='pelle':
        if pr: a,b=[((4,12),(12,3)),((5,9),(14,13)),((6,9),(15,16))][f]; trait(d,q(*a),q(*b),bois); X,Y=q(*b); d.rectangle([X,Y-1,X+2,Y+1],fill=rgb('#9aa8b4')); trait(d,q(7,8),q(9,9),M,2);main(9,10)
        else: a,b=[((3,12),(11,4)),((6,8),(7,15)),((6,8),(7,17))][f]; trait(d,q(*a),q(*b),bois); X,Y=q(*b); d.rectangle([X-1,Y,X+1,Y+1],fill=rgb('#9aa8b4'))
    if pose=='joie':                               # les bras en l'air, il saute
        h=[0,-1][f]; [(trait(d,q(a,8),q(b,2+h),M,2),main(b,1+h)) for a,b in(((4,2),(9,11)) if not pr else((5,3),(8,11)))]
    if pose=='salue':
        trait(d,q(8 if pr else 9,8),q(11,6),M,2); trait(d,q(11,6),q(9 if pr else 8,3),M); main(8 if pr else 8,3)
        if pr: trait(d,q(5,9),q(5,11),M)
    if pose=='fume':                               # la main monte à la bouche, redescend, et la fumée part
        x,y=((10,6) if f in(1,2) else(10,9)) if pr else((7,6) if f in(1,2) else(5,10)); trait(d,q(6 if pr else 5,8),q(x,y+1),M,2); main(x,y); d.point(q(x+1,y),fill=rgb('#f4f0e4')); d.point(q(x+2,y),fill=rgb('#ff7a2a' if f==2 else '#c8401c'))
        if f==3: [d.point(q(11+i,3-i),fill=rgb('#c8ccd4')) for i in(0,1,2)]
    if pose=='mange':
        d.rectangle([q(9,9) if pr else q(5,9),q(12,11) if pr else q(9,11)],fill=rgb('#9aa8b4')); d.line([q(9,9) if pr else q(5,9),q(12,9) if pr else q(9,9)],fill=rgb('#c07a3a')); trait(d,q(7,8),q(9,10),M); X,Y=(9,6) if f in(1,2) else(10,8)
        if not pr: X-=3
        main(X,Y); d.point(q(X+1,Y-1),fill=rgb('#e0e8ee'))
    if pose=='abri':                               # il se baisse et se bouche les oreilles
        if pr: trait(d,q(6,9),q(4,5),M,2);main(4,5)
        else: trait(d,q(4,8),q(3,5),M,2);trait(d,q(9,8),q(10,5),M,2);main(3,5);main(10,5)
    equiper(sp,d,q,pose,vue)
    if sp.plus: sp.plus(d,q,pose,f,vue,inc)
    return cerne(im),ox,oy
from debout_morts import corps as couche                # à terre
def chute(sp,f,r):                                 # il chancelle, tombe à genoux, puis bascule ; le corps couché prend la suite
    g=r in(3,4,5); a=homme(sp,'lance',1,0) if f==0 else homme(Spec(sp.tete,sp.coat,sp.pant,sp.sac,sp.mous,None,sp.xyz,None,sp.armc),'genou',0,0); im,ox,oy=a; k=[-.22,.16,.6][f]; o=Image.new('RGBA',(im.width+16,im.height),(0,0,0,0)); p,q=im.load(),o.load()
    for y in range(im.height):
        d=round((oy-y)*k); e=round(max(0,oy-y)*(.2 if f==2 else 0))
        for x in range(im.width):
            if p[x,y][3] and 0<=x+8+d<o.width and y+e<o.height: q[x+8+d,y+e]=p[x,y]
    s=(o,ox+8,oy); return mir(s) if g else s
# ---- les solides : des boîtes tournées pour de vrai, donc seize directions justes
def bouche(r,f):
    s=Sol(26,26,13,13,r*math.pi/4); d=ImageDraw.Draw(s.im); x,y=s.c,s.s
    for l,w,c in(((9,5,'#ff8a2a'),(7,3,'#ffd860'),(4,2,'#fffbe0')) if f==0 else((5,3,'#ff8a2a'),(3,1,'#ffd860'))): d.polygon([(13+x*l*1.3,13+y*l),(13-y*w,13+x*w),(13-x*2,13-y*2),(13+y*w,13-x*w)],fill=rgb(c))
    return s.im,13,13+7                            # le bout du canon est à sept pixels du sol
def muret(niv,devant):
    p=Pt(44,48,22,28); R=17; n=9
    for i in range(n):
        a=-1.5+3*i/(n-1); x,y=math.cos(a)*R,math.sin(a)*R*.86
        if (y>1)!=devant: continue
        for j in range(2+min(niv,1)): p.ell(x+(j&1)*.6,y-2-j*3,3.6,2.3,SACS)
        if niv==2 and i%2==0: p.lig([(x,y-10),(x,y-14)],1,BO)
    return p.im,22,28
# ---- le décor propre à la base ; les arbres et les objets sont dans debout_decor.py
from debout_decor import *
def moyette(g):
    im=Image.new('RGBA',(26,28),(0,0,0,0)); d=ImageDraw.Draw(im); J=['#a8702a','#d09a3c','#ecc460','#fbe294']; R=random.Random(g)
    for i in range(-7,8): c=J[2 if i<-1 else 1 if i<3 else 0]; d.line([(12+i,24),(12+i*.42,14)],fill=rgb(c)); d.line([(12+i*.42,14),(12+i*.95,5+abs(i)*.4+R.random())],fill=rgb(J[3 if i<0 else 2 if i<4 else 1]))
    d.line([(9,14),(15,14)],fill=rgb('#7a4a22')); return cerne(im,(74,42,20,255)),12,25
def drapeau(f):                                    # la soie ondule : chaque colonne suit la vague, s'éclaire quand elle monte et s'assombrit dans le creux
    im=Image.new('RGBA',(46,56),(0,0,0,0)); p=im.load(); C=[('#141e40','#20305e','#2e4688','#4262b0','#6a8cd4'),('#8c94a8','#b8bccc','#e0dfe2','#f8f4ea','#ffffff'),('#5a1018','#8c1c22','#bc2c2c','#dc4438','#f47a62')]
    for x in range(28):
        a=x*.36-f*math.pi/2; k=min(1,x/8); y=round(math.sin(a)*2.3*k+x*.05); l=2.35+math.cos(a)*1.35*k; h=17+(1 if math.sin(a+.8)>.6 else 0)
        for j in range(h):
            v=l+(.55 if j<2 else -.7 if j>h-3 else 0)+(.35 if (x+j)%4==0 else 0)-(.6 if x in(9,18) and 0 else 0); p[10+x,6+y+j]=rgb(C[min(2,x*3//28)][max(0,min(4,int(v)))])
    im=cerne(im); p=im.load()
    for y in range(4,53):
        for i,c in enumerate(('#22121a','#d8b078','#8a6038','#22121a')): p[7+i,y]=rgb(c)
    for q,c in(((8,1),'#ffe9a0'),((9,1),'#e0a840'),((8,2),'#ffd860'),((9,2),'#b8741c'),((8,3),'#e0a840'),((9,3),'#b8741c'),((8,0),'#ffe9a0'),((7,2),'#22121a'),((10,2),'#22121a'),((7,3),'#22121a'),((10,3),'#22121a')): p[q]=rgb(c)
    for y in range(8,17): p[10,y]=rgb('#e0b040' if y%2 else '#c83a2c')            # la cravate et ses franges d'or
    p[11,17]=rgb('#e0b040'); d=ImageDraw.Draw(im); d.ellipse([4,51,14,55],fill=rgb('#4a3220')); d.ellipse([5,51,12,53],fill=rgb('#7a5a36')); [d.point((8,y),fill=rgb('#d8b078')) for y in(50,51)]
    return im,9,53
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
def rail(bas):
    im=Image.new('RGBA',(108,30),(0,0,0,0)); d=ImageDraw.Draw(im); y=14
    if bas:
        d.rectangle([4,y,103,y+5],fill=rgb('#3a2418')); d.line([4,y,103,y],fill=rgb('#a87848'))
        for x in(32,52,72): d.rectangle([x,y+1,x+3,y+13],fill=rgb('#2c1a14')); d.line([x,y+1,x,y+13],fill=rgb('#6a4830'))
    for x in range(5,104,14): d.rectangle([x,y-8,x+2,y],fill=INK); d.line([x+1,y-8,x+1,y],fill=rgb('#b08450'))
    d.line([5,y-7,103,y-7],fill=rgb('#b08450')); d.line([5,y-6,103,y-6],fill=rgb('#4a2e1c')); return im,54,14
# ---- les héros : une tête de plus que les hommes, un geste chacun
from debout_faces import FACES
def boiteq(d,q,x0,y0,x1,y1,c): a,b=q(x0,y0),q(x1,y1); d.rectangle([min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1])],fill=rgb(c))
def gestes(id,d,q,m,a,f,dos):                      # le même geste que de profil, vu de face ou de dos ; q retourne la gauche et la droite de dos
    if id=='capitaine':
        if a and f:
            bas=(-7,19) if not dos else(0,-9); trait(d,q(3,11),q(2,13 if not dos else 6),m['B'],2); y=14 if not dos else 4; boiteq(d,q,1,y-1,2,y,m['S']); trait(d,q(0,y),q(3,y),m['O']); trait(d,q(1,y+(1 if not dos else -1)),q(*bas),m['A'],2)
        else: trait(d,q(3,11),q(1,8),m['B'],2); boiteq(d,q,0,6,1,7,m['S']); trait(d,q(-1,5),q(3,5),m['O']); trait(d,q(1,4),q(-1,-8 if a else -6),m['A'],2); trait(d,q(1,4),q(-1,-8 if a else -6),'#f4f8ff')
    if id=='infirmiere':
        h=-3 if a and f else 0; trait(d,q(3,11),q(1,8+h),m['B'],2); d.point(q(1,7+h),fill=rgb(m['j'])); boiteq(d,q,0,2+h,3,6+h,'#d83a34'); d.point(q(1,3+h),fill=rgb('#ffc0b0')); boiteq(d,q,1,h,2,1+h,m['D']); boiteq(d,q,13,15,17,18,m['C']); boiteq(d,q,15,16,15,17,'#ffffff')
    if id=='tireuse':
        k=1 if a and f else 0
        if a and not dos: trait(d,q(8,10-k),q(8,14-k),'#8a5c34',2); trait(d,q(8,15-k),q(8,20-k),m['A']); d.point(q(8,21-k),fill=rgb('#22141c')); boiteq(d,q,6,11,6,12,m['S']); boiteq(d,q,10,12,10,13,m['S'])
        elif a: trait(d,q(5,8+k),q(5,1+k),'#8a5c34',2); trait(d,q(5,k),q(5,-7+k),m['A'])
        else: trait(d,q(3,14),q(12,8),'#8a5c34',2); trait(d,q(13,7),q(18,3),m['A']); (d.point(q(6,12),fill=rgb(m['S'])),d.point(q(11,9),fill=rgb(m['S']))) if not dos else None
    if id=='dynamiteur':
        x,y=((2,13) if not dos else(1,3)) if a and f else(1,2) if a else(1,7); trait(d,q(3,11),q(x+1,y+2),m['D'],2); boiteq(d,q,x,y,x+1,y+1,m['S'])
        if not(a and f): boiteq(d,q,x,y-5,x+1,y-1,'#d83a34'); d.point(q(x,y-6),fill=rgb('#e8d8b0')); d.point(q(x-1,y-7),fill=rgb('#ffd860'))
    if id=='costaud' and a and f:
        if dos: trait(d,q(2,12),q(3,5),m['B'],3); boiteq(d,q,1,0,5,4,m['S']); trait(d,q(1,4),q(5,4),m['P'])
        else: boiteq(d,q,1,11,8,18,'#22141c'); boiteq(d,q,2,12,7,17,m['S']); trait(d,q(2,17),q(7,17),m['P']); [d.point(q(x,14),fill=rgb(m['P'])) for x in(3,5)]
def heros(id,pose,f,r):
    if r in(3,4,5): return mir(heros(id,pose,f,{3:1,4:0,5:7}[r]))
    G={'capitaine':'.....RhRRRR.....|....RhRRRRRr....|....RRRRRRRr....|....OOOOOOOO....|....nnnnnnnKKK..|....SSSSSSSS....|....PSSWeSWe....|....PSSSSSSS....|....PSMMMMMMM...|.....PPSWWS.....|..OOBBRRRBBOO...|.BBLBBCBBBBBB...|.BbLBBBCBOBB....|.BbLBBBBCOB.....|.SS.KKKOOKK.....|....bBBBBBBB....|....bBBBBBBBB...',
     'infirmiere':'...WWWWWWWW...|..WWWWTWTWWW..|..WWWWTTTWWW..|..wWWWWTWWWW..|..wHHHHHHHHW..|..wHjjjjjjj...|..wHjjWEjWE...|..wHjjjjjjj...|..wwJjjjTTj...|...w.Jjjjj....|...LBBWWWBB...|..LBBWWWWWBB..|..BBBWTWTWBB..|..BbBWTTTWBB..|..jj.WWTWWB...|...bBWWWWWBB..|..bBBWWWWWWB..',
     'tireuse':'.....uUUUU.....|....uUUUUUU....|...uUUQQQUUU...|...uUQQQQQUU...|...uUQSSSSSU...|...vUSWgSWg....|...vUSSSSSS....|...vUPSSTTS....|....vUUSSS.....|...vTTTTTTt....|...vUUUUUUU....|..CvUUUUUUU....|..CvUUUUUUU....|..cvKKKOKKK....|...vUUUUUUU....|...vUUUUUUUU...|...vvUUUUUUU...',
     'dynamiteur':'...QvQQvQvQ....|..vQQQQQQQQv...|...QQQQQQQQQ...|...CCOaCCOaC...|...COaaCOaaC...|...QSSSSSSSS...|...PSSWMSWM....|...PSSSSSSS....|....PSWWWWS....|.....PSSSS.....|...DDWWWDDD....|..DDTCWWDDDD...|..DDDTCDDDDD...|..DdDDTCDDDD...|..SSKKKOKKK....|...dDDDDDDD....|...dDDDDDDDD...',
     'costaud':'.....aAAAAAA.....|....aAAAAAAAAa...|....AAAAOAAAAA...|...AAAAAAAAAAAA..|....SSSSSSSSS....|....PSSWGSSWG....|....PSSSSPSSS....|....QQSSSSSQQ....|....QQQvvvQQQ....|....QQQQQQQQv....|..LLBQQQQQQBLL...|.LBBBBQQQQBBBBB..|.LBBBBCQQBBBBBB..|.BBBBBBCBBBBBBB..|.BbBBBBBCBBBBbB..|..bKKKKOOKKKKb...|...bBBBBBBBBB....|...bBBBBBBBBB....'}[id]
    C={'capitaine':{'B':'#3a5a94','b':'#263c6a','L':'#5f84bc','e':'#3a78c8','M':'#5e3a22'},'infirmiere':{'B':'#3a6ab8','b':'#264a88','L':'#6c9ae0','j':'#a8683c','J':'#74421f','H':'#2a1a2e'},'tireuse':{'u':'#7ab46a','U':'#4e8a4c','v':'#305a34','Q':'#c8602a','g':'#2c8a4c','t':'#8e2224'},'dynamiteur':{'Q':'#4a3678','v':'#7a62b8','a':'#5ab8d0','D':'#d08a38','d':'#8a5420','M':'#7a4210'},'costaud':{'A':'#5a8ab0','a':'#8ab8d4','Q':'#d8641e','v':'#8a3410','B':'#6a9cc0','b':'#40688c','L':'#a0cce0','G':'#2e6a3a'}}[id]
    dos=r==6; face=r==2 or dos
    if face: G=FACES[id][dos].replace('\n','|')
    m=dict(PAL); m.update({'R':'#c83a2c','r':'#8e2224','h':'#e8664a','n':'#1e2c50'}); m.update(C)
    large=id=='costaud'; jupe=id=='infirmiere'; X=('#c83a2c','#8e2224') if id=='capitaine' else('#3a62a0','#263c6a') if large else('#5a4a38','#3e3026') if id=='dynamiteur' else('#5a5a48','#3c3c30')
    ph=f if pose=='marche' else 0; J=[((4,0),(9,0)),((2,0),(11,0)),((5,0),(7,-1)),((9,0),(4,0))][ph]; dy=-1 if ph==2 else 0; dx=2 if pose=='tir' and f==1 and large else 0
    if face: J=[((6,0),(9,0)),((6,-2),(9,0)),((6,0),(9,0)),((6,0),(9,-2))][ph]; dx=0
    if face and large: J=[(5+3*(x>6),y) for x,y in J]           # il écarte les jambes
    im=Image.new('RGBA',(66,60),(0,0,0,0)); d=ImageDraw.Draw(im); ox,oy=26,50; L=G.split('|'); top=oy-3-len(L)+dy; q=lambda x,y:(ox-8+x+dx,top+y)
    for i,(x,yy) in enumerate(J):
        X0=ox-8+x+(1 if large and i else 0); w=3 if large else 2; d.rectangle([X0,oy-4+(dy if ph==2 else 0),X0+w-1,oy-2+yy],fill=rgb(X[0 if i else 1])); d.rectangle([X0,oy-1+yy,X0+w,oy-1+yy],fill=rgb('#2a2028'))
    for j,l in enumerate(L):
        for i,c in enumerate(l):
            if c in m: im.putpixel(q(i,j),rgb(m[c]))
    a=pose=='tir'
    if face: gestes(id,d,lambda x,y:q(16-x if dos else x,y),m,a,f,dos); return cerne(im),ox,oy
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
def p_sapeur(d,q,p,f,v,i):
    if v==0: trait(d,q(2,4),q(2,11),'#b08450'); trait(d,q(3,5),q(3,11),'#6a4628'); d.point(q(2,4),fill=rgb('#d4dce4'))
    if v==2: [trait(d,q(x,5),q(x+1,12),'#b08450') for x in(4,7)]
    d.rectangle([q(5,9),q(8,12)],fill=rgb('#c8a050')); (trait(d,q(10,9),q(15,6),'#667280',2),trait(d,q(15,6),q(17,4),'#d4dce4'),trait(d,q(15,6),q(18,7),'#d4dce4')) if v==0 else None
def p_gren(d,q,p,f,v,i):
    d.rectangle([q(4,7),q(8,7)],fill=rgb('#8a5ac8')); d.rectangle([q(3,10),q(5,12)],fill=rgb('#6b43a0')); [(d.rectangle([q(x,9),q(x+1,10)],fill=rgb('#3a3a34')),d.point(q(x,9),fill=rgb('#8a8a7c')),trait(d,q(x,11),q(x,12),'#d8a868')) for x in((3,6) if v==0 else(4,7))]
    if p!='lance' and v==0: trait(d,q(8,9),q(11,8),VE[0],2); d.point(q(12,8),fill=rgb(PAL['S'])); trait(d,q(12,7),q(12,4),'#9a6a3c'); d.rectangle([q(11,2),q(13,4)],fill=rgb('#4a4a40'))
def p_off(d,q,p,f,v,i):
    trait(d,q(8,8),q(11,5),'#e8dcb8',2);d.point(q(12,4),fill=rgb(PAL['S'])); k=1 if f%2 else 0; trait(d,q(12,3),q(15+k,-5),'#d4dce4');d.point(q(12,3),fill=rgb('#e0b040')); d.rectangle([q(4,7),q(4,7)],fill=rgb('#e0b040')); d.point(q(8 if v==0 else 7,8),fill=rgb('#e04434')); d.point(q(8 if v==0 else 7,9),fill=rgb('#f4d060')); trait(d,q(4,11),q(5,11),'#5a3a24'); d.point(q(5,12),fill=rgb('#3a2418'))
def p_flam(d,q,p,f,v,i):
    if v!=1: d.rectangle([q(1 if v==0 else 5,6),q(3 if v==0 else 8,12)],fill=rgb('#d0a030')); trait(d,q(1 if v==0 else 5,6),q(1 if v==0 else 5,12),'#f8e08a'); trait(d,q(1 if v==0 else 5,9),q(3 if v==0 else 8,9),'#22181c'); d.point(q(2 if v==0 else 6,7),fill=rgb('#ffffff')); d.point(q(3 if v==0 else 8,11),fill=rgb('#c83a2c')); trait(d,q(1 if v==0 else 5,5),q(3 if v==0 else 8,5),'#6a6470')
    if v==0: trait(d,q(3,12),q(6,12),'#38323c'); trait(d,q(7,10),q(16,9),'#6a6474',2); trait(d,q(9,9),q(9,10),'#d0a030'); trait(d,q(14,8),q(16,8),'#c83a2c'); d.rectangle([q(17,8),q(18,9)],fill=rgb('#ffcb3c' if f%2 else '#ff8a1e')); d.point(q(19,8 if f%2 else 9),fill=rgb('#fff6c4')); d.point(q(18,7),fill=rgb('#e8480f'))
    if v==1: trait(d,q(7,10),q(7,15),'#565060',2); d.rectangle([q(7,16),q(8,17)],fill=rgb('#ffb040'))
def p_gaz(d,q,p,f,v,i):                             # la bouteille de gaz, haute, sanglée dans le dos, avec son robinet et son tuyau
    if v!=1:
        a,b=(0,3) if v==0 else (4,8); d.rectangle([q(a,3),q(b,13)],fill=rgb('#22181c')); d.rectangle([q(a,4),q(b,12)],fill=rgb('#8a9a34')); trait(d,q(a+1,4),q(a+1,12),'#dde97c'); trait(d,q(b,5),q(b,12),'#57661a'); trait(d,q(a,7),q(b,7),'#5a3a24'); trait(d,q(a,11),q(b,11),'#5a3a24'); d.rectangle([q(a+1,1),q(a+2,3)],fill=rgb('#c8a040')); d.point(q(a+3,1),fill=rgb('#c83a2c'))
    else: trait(d,q(4,8),q(8,11),'#5a3a24'); d.rectangle([q(8,3),q(9,6)],fill=rgb('#8a9a34')); d.point(q(8,2),fill=rgb('#c8a040'))
    if v==0: trait(d,q(3,3),q(8,9),'#38323c'); trait(d,q(8,9),q(12,9),'#38323c'); d.rectangle([q(12,8),q(13,10)],fill=rgb('#c8a040'))
def p_mit(d,q,p,f,v,i):
    d.rectangle([q(4,7),q(8,7)],fill=rgb('#34b8b0'))
    if v==0: trait(d,q(5,10),q(13,10),'#38323c',3);trait(d,q(13,10),q(19,10),'#667280',2);trait(d,q(10,11),q(9,14),'#e0b040'); [d.point(q(x,y),fill=rgb('#ffe08a' if x%2 else '#c88a2c')) for x,y in((5,7),(6,8),(7,9),(8,11),(8,12),(9,13))]
    if v==1: trait(d,q(7,9),q(7,16),'#38323c',3)
def p_cui(d,q,p,f,v,i):
    d.rectangle([q(3,7),q(9,11)],fill=rgb('#97a5b2')); trait(d,q(3,7),q(9,7),'#dfe8ee'); trait(d,q(3,11),q(9,11),'#5c6874'); trait(d,q(6,8),q(6,10),'#5c6874'); [d.point(q(x,y),fill=rgb('#f4f8fa')) for x,y in((3,8),(9,8),(3,10),(9,10))]; (trait(d,q(7,8),q(7,10),'#22181c'),trait(d,q(6,9),q(8,9),'#22181c')) if v!=2 else None
    if v==0: trait(d,q(6,9),q(17,9),'#565060',1)
DE=('#93a07c','#66754e'); SP={
 'f14':Spec(),'fr':Spec('adrian',('#7a98c0','#56749c','#a8c4e4'),('#7a98c0','#56749c')),'d16':Spec('stahl',VE,('#93a07c','#66754e'),mous=0),'f15':Spec(coat=('#7a98c0','#56749c','#a8c0dc'),pant=('#7a98c0','#56749c')),
 'de':Spec('pique',VE,DE,mous=0),'e_sapeur':Spec('cap',VE,DE,mous=0,arme=None,plus=p_sapeur),'e_grenadier':Spec('pique',VE,DE,mous=0,arme=None,plus=p_gren),
 'e_officier':Spec('cap',('#e8dcb8','#b8a880','#fff8dc'),('#6a6a5a','#4a4a3e'),sac=0,mous=1,arme=None,xyz=('#e8dcb8','#fff8dc','#c83a2c'),plus=p_off),
 'e_flamme':Spec('masque',('#b03a34','#7a2024','#d86a5c'),('#4a3838','#322428'),sac=0,mous=0,arme=None,plus=p_flam),'e_gazier':Spec('masque',VE,DE,sac=0,mous=0,arme=None,plus=p_gaz),'e_mitrailleur':Spec('pique',VE,DE,mous=0,arme=None,plus=p_mit),
 'e_cuirasse':Spec('heaume',VE,DE,sac=0,mous=0,arme=None,plus=p_cui)}
A={}
def hommes():
    for n in('f14','fr','f15','de','d16'):
        s=SP[n]; A[n+'_marche']=[homme(s,'marche',f,r) for r in range(8) for f in range(4)]; A[n+'_tir']=[homme(s,'tir',f,r) for r in range(8) for f in range(3)]; A[n+'_lance']=[homme(s,'lance',f,r) for r in range(8) for f in range(2)]; A[n+'_mort']=[couche(s,v) for v in range(8)]
        for p_,k_ in(('joie',2),('salue',1),('fume',4),('mange',4)): A[n+'_'+p_]=[homme(s,p_,f,r) for r in(0,2) for f in range(k_)]
        if n[0]=='d': k=Spec(s.tete,s.coat,s.pant,s.sac,s.mous,'rien',s.xyz,None,s.armc); A[n+'_canon']=[homme(k,'marche',f,r) for r in range(8) for f in range(4)]   # sans fusil : ceux qui rebâtissent un pont
        if n[0]!='d': k=Spec(s.tete,s.coat,s.pant,s.sac,s.mous,'rien',s.xyz,None,s.armc); A[n+'_canon']=[homme(k,'marche',f,r) for r in range(8) for f in range(4)]; A[n+'_charge']=[homme(k,'charge',f,r) for r in range(8) for f in range(3)]; A[n+'_sert']=[homme(k,'sert',f,r) for r in range(8) for f in range(4)]; A[n+'_leve']=[homme(k,'leve',0,r) for r in range(8)]; A[n+'_pelle']=[homme(k,'pelle',f,r) for r in range(8) for f in range(3)]; A[n+'_rampe']=[homme(s,'abri',f,r) for r in range(8) for f in range(4)]
    [A.update({n+'_chute':[chute(SP[n],f,r) for r in range(8) for f in range(3)]}) for n in('de','d16')]; import debout_couche; debout_couche.ajouter(A,SP)
    for n in('gazier','grenadier','officier','flamme','mitrailleur','cuirasse'): A['e_'+n]=[homme(SP['e_'+n],'marche',f,r) for r in range(8) for f in range(4)]
    for n in('gazier','grenadier','officier','flamme','mitrailleur','cuirasse'): A['e_'+n+'_chute']=[chute(SP['e_'+n],f,r) for r in range(8) for f in range(3)]; A['e_'+n+'_mort']=[couche(SP['e_'+n],v,n) for v in range(8)]   # chacun tombe avec ses habits et son matériel (0.46.0)
    import debout_meche; debout_meche.ajouter(A)
    A['e_grenadier_lance']=[homme(SP['e_grenadier'],'lance',0,r) for r in range(8)]; import debout_chevaux; debout_chevaux.ajouter(A,homme,Spec,couche)
    for h in('capitaine','tireuse','dynamiteur','infirmiere','costaud'): A['h_'+h+'_marche']=[heros(h,'marche',f,r) for r in range(8) for f in range(4)]; A['h_'+h+'_tir']=[heros(h,'tir',f,r) for r in range(8) for f in range(2)]
def pieces():
    from debout_feux import feux; feux(A)
    A['a_mitrailleuse']=[mitr(r) for r in range(16)];A['a_canon']=[canon75(r) for r in range(16)];A['a_crapouillot']=[crap(r) for r in range(16)];A['a_projecteur']=[projo(r) for r in range(16)]
    import debout_niveaux; debout_niveaux.ajouter(A)
    import debout_evenements; debout_evenements.ajouter(A); import debout_evenements2; debout_evenements2.ajouter(A); import debout_evenements3; debout_evenements3.ajouter(A); import debout_barrage; debout_barrage.ajouter(A)
    A['t_fond']=[muret(n,False) for n in range(3)];A['t_devant']=[muret(n,True) for n in range(3)];A['cagna']=[cagna(0),cagna(1),cagna(1)]
    for n,f in(('e_char',a7v),('e_beute',beute),('e_kwagen',kwagen),('m_char',schneider),('m_auto',auto)): A[n]=[f(r,k) for r in range(16) for k in range(2)]
    for n,f in(('e_char',a7v),('e_beute',beute),('e_kwagen',kwagen),('m_char',schneider)): A[n+'_x']=[abime(f,r,k) for r in range(16) for k in range(2)]   # troués, l'équipage à l'abri
    A['m_tourelle']=[tourelle(r) for r in range(16)];A['camion']=[camion(r) for r in range(8)];A['bouche']=[bouche(r,f) for r in range(8) for f in range(2)]
    d,F,B=[[colosse(f,v) for f in range(4)] for v in(0,1,2)]; g=[mir(s) for s in d]; A['e_colosse']=[s for r in range(16) for s in(F if r in(3,4,5) else B if r in(11,12,13) else g if 5<r<11 else d)]
    for e_ in(1,2): d,F,B=[[colosse(f,v,e_) for f in range(4)] for v in(0,1,2)]; g=[mir(s) for s in d]; A['e_colosse_'+str(e_)]=[s for r in range(16) for s in(F if r in(3,4,5) else B if r in(11,12,13) else g if 5<r<11 else d)]
    A['ep_colosse']=[epave_colosse(f) for f in range(4)]+[epave_colosse(0,k) for k in range(3)]; A['ep_beute']=[epave_engin(beute,r) for r in range(0,16,2)]; A['ep_kwagen']=[epave_engin(kwagen,r) for r in range(0,16,2)]
    for L_,n in((('e_char','e_char_x'),40),(('e_beute','e_beute_x'),36),(('e_kwagen','e_kwagen_x'),44),(('ep_beute','ep_kwagen'),24),(('m_char','m_char_x','m_auto','m_tourelle'),44),(('camion',),32),(('e_colosse','e_colosse_1','e_colosse_2','ep_colosse'),60)): palette_([A[k] for k in L_],n)
VAR={}                                             # nom : nombre de variantes ; quatre images par variante
def decor():
    for e in ESS:
        for sai,auto,ng in(('',0,0),('_automne',1,0),('_neige',0,1)):
            if auto and not ESS[e][1] or ng and e!='sapin': continue
            L=[(t,g) for t in ETATS for g in(range(2) if not auto and not ng else range(1 if t in('jeune','vieux') else 2)) if not((auto or ng) and t in('mort','brule'))]
            for t in ETATS:
                l=[(t,g) for q,g in L if q==t]
                if l: A['ar_'+e+sai+'_'+t]=[arbre(e,t,g,f,auto,ng) for t,g in l for f in range(4)]; VAR['ar_'+e+sai+'_'+t]=len(l)
    for n,(fn,k) in OBJ.items(): A[n]=[fn(g,f) for g in range(k) for f in range(4)]; VAR[n]=k
    def vent(n,l): A[n]=[balance(im,ox,oy,f,1.2,4) for im,ox,oy in l for f in range(4)]; VAR[n]=len(l)
    vent('moyette',[moyette(i) for i in range(3)]); A['drapeau']=[drapeau(i) for i in range(4)]
    def luit(im,ox,oy,pts,f): im=im.copy(); eclat(ImageDraw.Draw(im),pts,f,'#fff4d8'); return im,ox,oy
    def anime(n,b,pts): A[n]=[luit(*b,pts,f) for f in range(4)]; VAR[n]=1
    import debout_camp; debout_camp.ajouter(A,VAR,vent)
    anime('tonneau',tonneau(),[(6,12),(6,16)]); vent('charrette',[charrette()])
    A['barbele']=[barbele(i) for i in range(4)];A['barbele_bas']=[barbele(i,1) for i in range(3)]
    import debout_vie; debout_vie.ajouter(A,VAR,PLAT,feuille)
    import debout_sacs; debout_sacs.ajouter(A)
    import debout_forts; debout_forts.ajouter(A)
    A['t_rail']=[rail(0)];A['t_rail_bas']=[rail(1)]
if __name__=='__main__':
    if len(sys.argv)>2 and sys.argv[1]=='--seul':     # make_debout.py --seul debout_forts : ne refait que ce module, le reste vient de l'atlas en place (trois minutes de gagnées)
        ici=os.path.dirname(os.path.abspath(__file__)); t=open(ici+'/../js/debout-atlas.js',encoding='utf8').read(); D_=json.loads(t[t.index('{'):t.rindex('}')+1]); P0=Image.open(io.BytesIO(base64.b64decode(D_['img'].split(',')[1]))).convert('RGBA')
        for n,l in D_['frames'].items(): A[n]=[(P0.crop((f[0],f[1],f[0]+f[2],f[1]+f[3])),f[4],f[5]) for f in l]
        VAR.update(D_['var']); PLAT|=set(D_['plat']); __import__(sys.argv[2]).ajouter(A); sys.argv=sys.argv[:1]
    else: hommes();pieces();decor()
    vus={}; L=[]
    for n,l in A.items():
        for i,(im,ox,oy) in enumerate(l):
            b=im.getbbox() or (0,0,1,1); c=im.crop(b); k=(c.size,c.tobytes()); 
            if k not in vus: vus[k]=len(L); L.append(c)
            l[i]=(vus[k],ox-b[0],oy-b[1])
    W=2048; pos=[None]*len(L); x=y=h=0
    for i in sorted(range(len(L)),key=lambda i:-L[i].height):
        w,H=L[i].size
        if x+w+1>W: x=0;y+=h+1;h=0
        pos[i]=(x,y);x+=w+1;h=max(h,H)
    P=Image.new('RGBA',(W,y+h+1),(0,0,0,0))
    for i,c in enumerate(L): P.paste(c,pos[i])
    b=io.BytesIO(); P.save(b,'WEBP',lossless=True,quality=100,method=5)   # sans perte, trois fois plus léger que le PNG ; lu par Safari depuis iOS 14
    fr={n:[[*pos[i],*L[i].size,ax,ay] for i,ax,ay in l] for n,l in A.items()}; ici=os.path.dirname(os.path.abspath(__file__))
    open(ici+'/../js/debout-atlas.js','w').write("'use strict';\n// Généré par outils/make_debout.py : ne pas éditer à la main.\nconst DEBOUT="+json.dumps({'var':VAR,'plat':sorted(PLAT),'frames':fr,'img':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()},separators=(',',':'))+';\n')
    print(len(L),'images',P.size,len(b.getvalue())//1024,'Ko')
    if len(sys.argv)>1: P.save(sys.argv[1])
