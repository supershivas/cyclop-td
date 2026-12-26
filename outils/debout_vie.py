# Ce qui vit et ce qui surprend : les bêtes, la trêve de Noël, l'usine du colosse. Quatre images par geste.
import math,random
from PIL import Image,ImageDraw,ImageChops
from debout_outils import *
def T_(w=40,h=36,ox=20,oy=28): return Pt(w,h,ox,oy)
def F_(p): return p.im,p.ox,p.oy
def paire(l): return l+[mir(s) for s in l]         # vers la droite, puis vers la gauche
CB=('#14121c','#2a2836','#5a5a74');PG=('#6a7488','#98a4b8','#d0d8e4');MO=('#b8c0cc','#eef2f6','#ffffff');RA=('#3a3034','#5e5054','#8a787a');CH=('#6a4020','#a06a34','#d09a58');LA=('#7a6248','#a88c68','#d8c09a')
def pose_oiseau(C,bec,f):                          # posé : il picore, se redresse, tourne la tête
    p=T_(20,18,10,14); b=f in(1,2); p.ell(-1,-4,4,2.6,C); p.poly([(-4,-5),(-8,-3),(-4,-3)],C); x,y=(4,-3) if b else (3,-8); p.ell(x,y,2.1,2,C); p.pt(x+2,y+(1 if b else 0),bec,2); p.pt(x+(0 if f==3 else 1),y-1,'#ffffff' if C is CB else '#1c1420'); p.pt(-1,-1,bec,1,2); p.pt(1,-1,bec,1,2); return F_(p)
def vol_oiseau(C,bec,f,k=1.0):
    p=T_(34,26,17,14); y=[-7,-2,5,-1][f]*k; p.poly([(-2,-1),(-9*k,y),(-5*k,y+2),(1,1)],C); p.poly([(1,-1),(8*k,y),(9*k,y+2),(3,1)],C); p.ell(1,0,5*k,2.2,C); p.ell(6*k,-1,1.9,1.8,C); p.pt(8*k,-1,bec,2); p.poly([(-4*k,0),(-8*k,-1),(-7*k,2)],C); return F_(p)
def rat(f):
    p=T_(24,16,12,12); s=[0,1,0,-1][f]; p.lig([(-5,-2),(-9,-3+s),(-11,-1-s)],1,('#a07878','#c89a9a','#e0b8b8'),ink=0); p.ell(0,-3,5,2.6,RA); p.ell(5,-4,2.4,2,RA); p.pt(4,-7,'#c89a9a',2,2); p.pt(6,-5,'#ff6a4a'); p.pt(8,-3,'#e0b8b8'); [p.pt(x+(s if i%2 else -s),-1,'#c89a9a',1,2) for i,x in enumerate((-3,-1,2,4))]; return F_(p)
def chien(f):                                      # il court, un message au collier
    p=T_(40,30,20,25); a=[4,1,-3,0][f]; h=[-1,0,-1,0][f]
    for x,s in((-6,1),(6,-1)): p.lig([(x,-6+h),(x+a*s,-1)],2,CH); p.lig([(x+1,-6+h),(x+1-a*s,-1)],2,(CH[0],)*3)
    p.lig([(-7,-9+h),(-12,-13+h+(f%2))],2,CH); p.lig([(-6,-8+h),(6,-8+h)],6,CH); p.lig([(7,-10+h),(9,-13+h)],4,CH); p.ell(10,-14+h,3.6,3,CH); p.lig([(12,-13+h),(15,-13+h)],2.4,('#d09a58','#ecd0a0','#fff0d0')); p.pt(15,-14+h,'#1c1420',2); p.pt(10,-15+h,'#1c1420'); p.lig([(8,-16+h),(6,-12+h)],2.4,('#4a2a14','#6a4020','#8a5a30')); p.lig([(6,-11+h),(9,-9+h)],1.6,('#a02a20','#e04434','#ff8a70')); p.pt(8,-9+h,'#fbf4e2',4,3); return F_(p)
def chien_assis(f):
    p=T_(32,32,16,28); q=[0,2,3,1][f]; p.lig([(-5,-2),(-9,-4-q)],2,CH); p.ell(-2,-5,5.4,5,CH); p.lig([(1,-9),(3,-1)],4,CH); p.lig([(5,-8),(5,-1)],2.2,CH); p.ell(3,-14,4,3.6,CH); p.lig([(6,-13),(8,-13)],2.6,('#d09a58','#ecd0a0','#fff0d0')); p.pt(8,-14,'#1c1420',2); p.pt(4,-15,'#1c1420'); f in(1,2) and p.pt(7,-11,'#f07a8a',1,2); p.lig([(0,-16),(-1,-11)],2.4,('#4a2a14','#6a4020','#8a5a30')); p.lig([(0,-10),(5,-10)],1.6,('#a02a20','#e04434','#ff8a70')); p.pt(3,-9,'#fbf4e2',3,3); return F_(p)
def lapin(f):
    p=T_(28,30,14,24); y=[0,-4,-6,-2][f]; s=[0,2,1,-1][f]; p.ell(-1,-4+y,5,3.4,LA); p.ell(5,-7+y,2.8,2.6,LA); p.lig([(4,-9+y),(2-s*.6,-14+y)],1.8,LA); p.lig([(6,-9+y),(5-s*.6,-14+y)],1.8,LA); p.pt(6,-8+y,'#1c1420'); p.pt(-7,-5+y,'#ffffff',2,2); p.lig([(-3,-2+y),(-5-s,0+y*.4)],2,LA); p.lig([(3,-2+y),(5+s,0+y*.4)],1.6,LA); return F_(p)
# ---- la trêve de Noël
NG=('#a8bcd8','#e4eefa','#ffffff');OR_=('#c8781c','#ffc83c','#fff2a8');RG=('#8a1c1c','#d8382c','#ff7a60')
def lanterne(f,on=1):
    p=T_(26,40,13,35); C=('#e08a20','#ffd24a','#fff8c8') if on else('#3a4254','#5a6478','#7a869a'); k=[0,.6,0,-.6][f] if on else 0
    p.lig([(-7,0),(-7,-27),(0,-29)],2,BO); p.lig([(k*.4,-28),(k,-23)],1,NO,ink=0); p.poly([(k-4,-10),(k+4,-10),(k+5,-19),(k-5,-19)],C); p.lig([(k-5,-20),(k+5,-20)],2,NO); p.lig([(k-4,-9),(k+4,-9)],1.6,NO); p.lig([(k-2,-23),(k+2,-23)],1.6,NO); on and p.pt(k-1,-16-(f%2),'#ffffff',2,4); return F_(p)
def bonnet(v,f=0):                                 # 0 de face ou de dos, 1 vers la droite ; le pompon balance
    p=T_(24,20,12,14); s=[0,1][f]
    if v: p.poly([(-5,0),(5,0),(2,-6),(-4,-7)],RG); p.lig([(-3,-7),(-8,-4+s)],2.4,RG); p.ell(-9,-2+s,1.9,1.9,NG)
    else: p.poly([(-5,0),(5,0),(3,-6),(-2,-7)],RG); p.lig([(1,-7),(6,-5+s)],2.4,RG); p.ell(8,-3+s,1.9,1.9,NG)
    p.lig([(-5,0),(5,0)],2.6,NG); return F_(p)
def cadeau(g,f):
    p=T_(26,24,13,18); C=[RG,('#24507a','#3a7ab8','#7ab8e8'),('#2a6a34','#44a04c','#8ad080')][g%3]; w=[7,5,8][g%3]; h=[10,12,7][g%3]; p.poly([(-w,0),(-w,-h),(w,-h),(w,0)],C); [p.pt(0,-i,'#ffd24a',2) for i in range(1,h)]; [p.pt(x,-h//2-1,'#ffd24a',1,2) for x in range(-w+1,w)]; p.ell(-3,-h-2,2.4,1.6,OR_); p.ell(4,-h-2,2.4,1.6,OR_); f==g%4 and p.pt(-w+2,-h+2,'#ffffff',2,2); return F_(p)
def guirlande(g,f):                                # deux piquets, un fil de lampions qui clignotent à tour de rôle
    p=T_(64,40,32,34); [p.lig([(x,0),(x,-24)],2,BO) for x in(-26,26)]; d=ImageDraw.Draw(p.im); pts=[(x,-22+8*(1-(x/26)**2)) for x in range(-26,27)]; [d.point((32+x,34+y),fill=INK) for x,y in pts]
    for i in range(6): x,y=pts[4+i*9]; c=['#ff5a4a','#ffd24a','#5ad07a','#5ab0ff','#ff8ad0','#ffa040'][i]; on=(i+f+g)%4!=0; p.pt(x-1,y,INKH); p.pt(x-1,y+1,c if on else '#4a4458',3,3); on and p.pt(x-1,y+1,'#ffffff')
    return F_(p)
INKH='#22121a'
def sapin_fete(g,f,feuille):                       # un vrai sapin du jeu, avec des boules, une étoile et de la neige au pied
    im,x,y=feuille('sapin','vieux' if g else 'adulte',0,neige=0); im=im.copy(); d=ImageDraw.Draw(im); I=im.load(); R=random.Random(g+9); q=[(i,j) for j in range(8,im.height-14) for i in range(6,im.width-6) if I[i,j][3] and I[i-3,j][3] and I[i+3,j][3]]; R.shuffle(q); pris=[]
    for i,j in q:
        if len(pris)>13 or any(abs(i-a)<8 and abs(j-b)<7 for a,b in pris): continue
        k=len(pris); pris.append((i,j)); c=['#ff5a4a','#ffd24a','#5ab0ff','#ff8ad0','#fff2c0'][k%5]; on=(k+f)%4!=0; d.rectangle([i-1,j-1,i+2,j+2],fill=INK); d.rectangle([i,j,i+1,j+1],fill=rgb(c if on else '#5a4a5c')); on and d.point((i,j),fill=(255,255,255,255))
    h=min(j for j in range(im.height) if any(I[i,j][3] for i in range(im.width))); im=cerne(im,(12,30,30,255)); d=ImageDraw.Draw(im)
    for r,c in((5,INK),(4,rgb('#ffc83c')),(2,rgb('#fff2a8'))): d.polygon([(x+math.sin(i*math.pi/5)*(r if i%2==0 else r*.5),h-math.cos(i*math.pi/5)*(r if i%2==0 else r*.5)) for i in range(10)],fill=c)
    return im,x,y
def bonhomme(g,f):                                 # le petit, dans le décor
    p=T_(34,42,17,36); p.ell(0,-6,8.5,7,NG,omb=2); p.ell(0,-17,6,5.6,NG,omb=2); p.ell(0,-26,4.6,4.4,NG); p.pt(-2,-28,'#22121a',1,2); p.pt(2,-28,'#22121a',1,2); p.lig([(0,-25),(5,-24)],1.6,('#c05a14','#f08a2a','#ffb860')); p.lig([(-4,-21),(4,-21)],2.4,RG if g%2 else('#24507a','#3a7ab8','#7ab8e8')); b=[0,1,2,1][f]; p.lig([(-5,-18),(-12,-21-b)],1.2,BO); p.lig([(5,-18),(12,-20+b)],1.2,BO); p.pt(0,-17,'#22121a',1,1); p.pt(0,-14,'#22121a',1,1); (p.poly([(-4,-30),(4,-30),(3,-35),(-3,-35)],NO) if g%2 else p.poly([(-4,-29),(4,-29),(0,-36)],RG)); p.lig([(-6,-30),(6,-30)],1.4,NO if g%2 else NG); return F_(p)
def bonhomme_geant(v,f):                           # v : 0 de face, 1 vers la droite, 2 de dos ; il se dandine
    p=T_(96,114,48,103); b=[-1.6,1.6][f]; h=[0,-2][f]; c=[0,4,0][v]
    for x in(-12,12): p.ell(x+(b if v!=1 else b*2*(1 if x>0 else -1)),-4,9,5,NG,omb=2)
    p.lig([(-20,-42+h),(-36,-54+b*2)],3.4,BO,omb=1); p.lig([(-36,-54+b*2),(-42,-62+b*2)],2,BO); p.lig([(-36,-54+b*2),(-44,-53+b*2)],2,BO)
    p.ell(0,-22+h*.4,26,21,NG,omb=5,lum=3); p.ell(b*.5,-50+h,18,16,NG,omb=4,lum=2)
    p.lig([(18,-48+h),(35,-60-b*2)],3.4,BO); p.lig([(35,-60-b*2),(40,-69-b*2)],2,BO); p.lig([(35,-60-b*2),(43,-59-b*2)],2,BO); p.ell(39,-72-b*2,6.5,6,NG,omb=2)
    X=b+c; p.ell(X,-72+h,13,12,NG,omb=3,lum=2); p.lig([(-12+b,-61+h),(12+b,-61+h)],5.5,RG,omb=2); p.lig([(9+b,-60+h),(13+b,-47+h+b)],5,RG,omb=2); [p.pt(-10+i*6+b,-62+h,'#fbf4e2',2,4) for i in range(4)]
    if v!=2:
        for x in((-5,5) if v==0 else(3,9)): p.ell(X+x-(0 if v==0 else 2),-75+h,2.4,3,('#140a18','#22121a','#4a3a4a')); p.pt(X+x-(0 if v==0 else 2),-77+h,'#ffffff',1,2)
        p.lig([(X+(0 if v==0 else 5),-71+h),(X+(3 if v==0 else 17),-68+h+(2 if v==0 else 0))],4,('#c05a14','#f08a2a','#ffb860')); [p.pt(X+x+(0 if v==0 else 4),-65+h-abs(x)*.25,'#22121a',2,2) for x in((-6,-3,0,3,6) if v==0 else(-1,2,5))]
        [p.ell(b*.4+(0 if v==0 else 8),y+h*.6,2,2,NO) for y in(-52,-42,-28)]
    p.poly([(X-10,-82+h),(X+10,-82+h),(X+9,-97+h),(X-9,-97+h)],NO,omb=3,lum=2); p.lig([(X-15,-82+h),(X+15,-82+h)],3,NO); p.lig([(X-9,-85+h),(X+9,-85+h)],3,RG); p.pt(X-6,-88+h,'#5ad07a',5,3); p.pt(X-4,-89+h,'#ff5a4a',2,2); return F_(p)
def tas_neige(g,f): p=T_(70,40,35,32); p.poly([(-28,0),(-20,-12),(-8,-9),(2,-18),(14,-10),(22,-12),(28,0)],NG,omb=3,lum=2); p.poly([(-4,-14),(10,-18),(8,-30),(-5,-26)],NO); p.lig([(16,-8),(26,-10)],3,('#c05a14','#f08a2a','#ffb860')); p.lig([(-22,-8),(-32,-16)],2,BO); f%2 and p.pt(-10,-8,'#ffffff',2,2); return F_(p)
# ---- l'usine du colosse
AC=('#343a48','#5c6678','#96a2b4');RO=('#6a3420','#a45a34','#d8905c');BR=('#c8481c','#ff9a2a','#ffe08a');JA=('#a86a10','#f0b428','#ffe48a');HO=('#38506e','#6a8cb4','#a8c8e4')
def robot(r,f,ami=0):                              # rangées 0 droite, 1 trois quarts, 2 face, 6 dos, 7 trois quarts dos ; le reste en miroir
    if r in(3,4,5): return mir(robot({3:1,4:0,5:7}[r],f,ami))
    p=T_(40,48,20,41); C=HO if ami else AC; s=[0,1,0,-1][f]; h=-(f%2); face={0:2.6,1:1.6,2:0,6:0,7:1.4}[r]; dos=r in(6,7); lat=r==0
    for i,x in enumerate((-4,4)):
        k=s if i else -s; X=x*(.4 if lat else 1)+(k*2.6 if lat else k*.7); Y=-max(0,k)*(1.4 if not lat else .8); p.lig([(x*(.4 if lat else 1),-9+h),(X,-3+Y)],2.4,NO); p.poly([(X-3,Y),(X-2.6,-4+Y),(X+2.8,-4+Y),(X+3.4,Y)],C)
    bras=lambda x,k:(p.lig([(x,-17+h),(x+(k*2 if lat else (1 if x>0 else -1)*1.5),-11+h-abs(k))],2.4,NO),p.ell(x+(k*2 if lat else (1 if x>0 else -1)*2),-9+h-abs(k),2.8,2.6,JA if ami else RO))
    if not lat: bras(-9,s)
    p.poly([(-7,-8+h),(-8,-20+h),(8,-20+h),(7,-8+h)] if not lat else [(-6,-8+h),(-6.5,-20+h),(6.5,-20+h),(6,-8+h)],C,omb=2,lum=1); p.pt(-6,-19+h,C[2],2); [p.pt(x,-10+h,NO[0]) for x in(-5,5)]
    if ami and not dos: X=face*1.2; p.ell(X,-14+h,3.2,3.2,('#2a4a9a','#3a5ab0','#5a7ad0')); p.pt(X-1,-15+h,'#fbf4e2',3,3); p.pt(X,-14+h,'#e04434')
    elif not dos: [p.pt(face*1.4-3+i*2,-13+h,'#ff9a2a' if (i+f)%3 else '#c8481c',1,3) for i in range(4)]
    else: p.lig([(-3,-15+h),(3,-15+h)],3,NO); p.pt(-2,-16+h,'#ff9a2a' if f%2 else '#ffe08a',4)
    if lat or not ami: (bras(8 if not lat else 1,-s) if ami or lat else(p.lig([(8,-17+h),(11,-15+h)],1.2,('#a02a20',)*3,ink=0),p.lig([(8,-16+h),(11,-18+h)],1.2,('#d8a838',)*3,ink=0),f%2 and p.pt(12,-17+h,'#fff6c4',2,2)))
    else: bras(9,-s)
    X=face; p.poly([(X-6,-21+h),(X-6,-28+h),(X-4,-30+h),(X+4,-30+h),(X+6,-28+h),(X+6,-21+h)],C,omb=2,lum=1); p.lig([(X-2 if not ami else X,-31+h),(X-2 if not ami else X,-34+h)],1.8 if ami else 2.8,NO); ami and p.ell(X,-34.5+h,1.6,1.6,RG)
    if not dos:
        if ami:
            for x in((-3,3) if not lat else(1,5)): p.ell(X+x,-25.5+h,2,2.2,('#38b0d8','#8af0ff','#ffffff'))
            p.pt(X-1+(2 if lat else 0),-22+h,'#22121a',3)
        else: p.ell(X+(2 if lat else 0),-25+h,3.2,3,BR); p.pt(X+(2 if lat else 0),-26+h,'#ffffff',1,2)
    return F_(p)
def bobine(r,f):                                   # une roue vivante : elle file, son œil reste droit
    p=T_(34,34,17,28); a=[1,.8,.42,.8,1,.8,.42,.8][r]; R=9.5; p.ell(0,-R,R*a,R,NO,omb=2); p.ell(0,-R,(R-2.4)*a,R-2.4,RO,omb=1)
    for i in range(6): t=i*1.047+f*.26*(1 if r in(7,0,1,2) else -1); p.pt(math.cos(t)*R*a-.5,-R+math.sin(t)*R-.5,'#c8d0dc',2,2)
    x={0:2,1:1.4,2:0,3:-1.4,4:-2,5:-1.4,6:0,7:1.4}[r]
    if r not in(5,6,7): p.ell(x,-R,3.4*max(.7,a),3.6,BR); p.pt(x,-R-2,'#ffffff',1,2)
    else: p.ell(x,-R,2,2,AC)
    return F_(p)
def fourneau(etat,f):                              # 0 entier, 1 fendu, 2 détruit
    p=T_(84,104,42,92); BQ=('#4a2424','#7a3a30','#a85a44')
    if etat==2:
        p.poly([(-26,0),(-28,-14),(-16,-20),(-10,-12),(2,-24),(12,-10),(22,-16),(28,0)],BQ,omb=4,lum=2); p.lig([(-8,-14),(10,-26)],3,AC); [p.pt(-20+((i*37+f*5)%40),-3-(i*7)%12,['#ff9a2a','#c8481c','#ffe08a'][(i+f)%3],2) for i in range(9)]; return F_(p)
    p.poly([(-26,0),(-28,-30),(-20,-46),(20,-46),(28,-30),(26,0)],BQ,omb=5,lum=2); d=ImageDraw.Draw(p.im)
    for j in range(5,44,6):
        for i in range(-24,24,8): x=i+(4 if (j//6)%2 else 0); w=26-max(0,j-30)*.5; abs(x)<w-3 and p.pt(x,-j,'#5a2a26',6)
    for x in(-12,12): p.poly([(x-5,-45),(x-4,-70),(x+4,-70),(x+5,-45)],AC,omb=2); p.lig([(x-5,-70),(x+5,-70)],3,NO); [p.pt(x-3+math.sin(f*1.57+i)*2,-76-i*5-f,['#6a6270','#4a4452'][i%2],5-i,3) for i in range(3)]
    p.lig([(-28,-31),(28,-31)],4,AC); [p.pt(x,-32,'#c8d0dc') for x in range(-24,26,8)]
    p.poly([(-15,0),(-15,-16),(-10,-25),(10,-25),(15,-16),(15,0)],NO); p.poly([(-12,0),(-12,-15),(-8,-22),(8,-22),(12,-15),(12,0)],('#c8481c','#ff8a2a','#ffc83c'),ink=0)
    for i in range(6): x=-10+i*4; h=8+[3,7,1,5][(i+f)%4]; p.poly([(x-2,0),(x,-h),(x+3,0)],('#ffb23c','#ffe08a','#ffffff'),ink=0)
    p.ell(0,-38,5,5,AC); p.lig([(0,-38),(math.cos(f*1.2-2)*4,-38+math.sin(f*1.2-2)*4)],1.4,RG,ink=0)
    if etat: d.line([(24,40),(30,54),(26,62),(34,76)],fill=rgb('#ffb23c'),width=2); d.line([(58,44),(52,56),(60,68)],fill=rgb('#ff7a2a'),width=2)
    return F_(p)
def tuyau(g,f): p=T_(50,44,25,36); p.lig([(-18,0),(-18,-16),(-4,-22),(16,-22),(16,0)],6,[AC,RO][g%2],omb=2); [p.lig([(x-4,y),(x+4,y)],2.4,NO) for x,y in((-18,-4),(16,-6))]; p.lig([(-3,-26),(-3,-18)],2.4,NO); [p.pt(-4+math.sin(f*1.57+i)*2,-30-i*3-f,'#b8b0c0',4-i,2) for i in range(3)]; return F_(p)
def engrenage(g,f):
    p=T_(48,46,24,38); R=[13,10][g%2]; t=f*.196*(1 if g%2 else -1); C=[JA,RO][g%2]; p.poly([(-9,0),(-4,-R),(4,-R),(9,0)],NO)
    p.poly([(math.cos(t+i*math.pi/8)*(R+3 if i%2 else R-1),-R-4+math.sin(t+i*math.pi/8)*(R+3 if i%2 else R-1)) for i in range(16)],C,omb=2); p.ell(0,-R-4,R*.45,R*.45,NO); p.pt(-1,-R-5,'#c8d0dc',2,2); return F_(p)
def caisson(g,f): p=T_(38,34,19,28); C=[AC,RO,('#3a5a4a','#5a8468','#94b89a')][g%3]; p.poly([(-12,0),(-12,-15),(12,-15),(12,0)],C,omb=2); p.poly([(-12,-15),(-8,-20),(15,-20),(12,-15)],(C[1],C[2],C[2])); [p.pt(x,y,NO[0],2,2) for x in(-10,8) for y in(-13,-4)]; p.lig([(-8,-3),(8,-12)],1.6,JA); f==g and p.pt(-9,-18,'#ffffff',3); return F_(p)
def bras(g,f): p=T_(56,70,22,62); a=[0,.12,.22,.12][f]; p.poly([(-9,0),(-7,-8),(7,-8),(9,0)],NO,omb=2); x,y=math.sin(-.3+a)*30,-8-math.cos(-.3+a)*30; p.lig([(0,-8),(x,y)],5,JA,omb=2); X,Y=x+20,y+6+a*20; p.lig([(x,y),(X,Y)],4,JA,omb=1); p.ell(x,y,4,4,NO); p.lig([(X,Y),(X,Y+8)],1.6,NO); p.poly([(X-5,Y+8),(X+5,Y+8),(X+6,Y+13),(X+2,Y+10),(X-2,Y+10),(X-6,Y+13)],AC); return F_(p)
def lingot(g,f): p=T_(34,22,17,16); [p.poly([(x-6,y),(x-5,y-4),(x+5,y-4),(x+6,y)],BR if (i+f)%4 else('#ff9a2a','#ffe08a','#ffffff')) for i,(x,y) in enumerate(((-5,0),(6,0),(0,-5)))]; return F_(p)
def piece(g,f):                                    # morceaux de robots jamais finis
    p=T_(30,22,15,15)
    if g%3==0: p.ell(0,-4,5,4.6,AC); p.ell(1,-4,2.2,2.2,BR if f!=1 else NO)
    elif g%3==1: p.lig([(-8,0),(2,-3)],2.6,NO); p.ell(5,-3,3,2.8,RO)
    else: p.poly([(-7,1),(-6,-6),(5,-7),(7,0)],AC); p.pt(-2,-4,'#ff9a2a' if f%2 else '#c8481c',4,2)
    return F_(p)
def ajouter(A,VAR,PLAT,feuille):
    A['corbeau']=[pose_oiseau(CB,'#e0a030',f) for f in range(4)]; A['mouette']=[pose_oiseau(MO,'#f0a020',f) for f in range(4)]; A['pigeon']=[pose_oiseau(PG,'#f07a5a',f) for f in range(4)]
    for n,C,b,k in(('corbeau',CB,'#e0a030',1),('mouette',MO,'#f0a020',1.15),('pigeon',PG,'#f07a5a',.9)): A[n+'_vol']=paire([vol_oiseau(C,b,f,k) for f in range(4)])
    for n,fn in(('rat',rat),('chien',chien),('lapin',lapin),('chien_assis',chien_assis)): A[n]=paire([fn(f) for f in range(4)])
    A['lanterne']=[lanterne(f) for f in range(4)]; A['lanterne_0']=[lanterne(0,0)]; A['bonnet']=[bonnet(v,f) for v in(0,1) for f in(0,1)]+[mir(bonnet(1,f)) for f in(0,1)]
    for n,(fn,k) in {'cadeau':(cadeau,3),'guirlande':(guirlande,2),'bonhomme':(bonhomme,2),'tas_neige':(tas_neige,1),'tuyau':(tuyau,2),'engrenage':(engrenage,2),'caisson':(caisson,3),'bras':(bras,1),'lingot':(lingot,2),'piece':(piece,3)}.items(): A[n]=[fn(g,f) for g in range(k) for f in range(4)]; VAR[n]=k
    A['sapin_fete']=[sapin_fete(g,f,feuille) for g in(0,1) for f in range(4)]; VAR['sapin_fete']=2; PLAT|={'piece','lingot'}
    v=lambda r:2 if 9<r<15 else 1 if r in(15,0,1,7,8,9) else 0; A['e_bonhomme']=[(mir if r in(7,8,9) else lambda s:s)(bonhomme_geant(v(r),f)) for r in range(16) for f in(0,1)]; A['ep_bonhomme']=[tas_neige(0,0)]*8
    A['e_robot']=[robot(r,f) for r in range(8) for f in range(4)]; A['m_robot']=[robot(r,f,1) for r in range(8) for f in range(4)]; A['e_bobine']=[bobine(r,f) for r in range(8) for f in range(4)]; A['fourneau']=[fourneau(e,f) for e in(0,1,2) for f in range(4)]
