# Images des essais « fusées, boue, marée, foudre, traîneau, pont roulant » : python3 outils/essais/make_prochains3.py (écrit prochains3.json et prochains3.png)
import os,sys,math,json,random
ICI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(ICI))
from debout_outils import *
BRUN=('#5a3422','#8c5836','#b88452');CR=('#b89c78','#e4d0aa','#fff4d8');RO=('#8a1420','#c8262c','#ee5a48');ORO=('#a8701c','#e8b03a','#ffe890');BL_=('#c4cce0','#f0f4fa','#ffffff');AC=('#2e3642','#56626e','#8e9ca6');JA=('#9a6a14','#d8a024','#f6d25c')
def renne(f,chef):
    # galop : (genou, sabot) de chaque patte, en décalage depuis l'épaule ou la hanche
    G=[[((4,4),(9,6)),((5,3),(11,4)),((-4,4),(-9,7)),((-3,4),(-7,8))],[((3,5),(3,10)),((4,4),(7,8)),((-3,5),(-4,10)),((-1,5),(-1,10))],[((1,5),(-4,7)),((2,5),(-1,8)),((2,5),(5,8)),((3,4),(8,7))],[((4,3),(4,8)),((5,2),(8,6)),((0,5),(-3,9)),((1,5),(1,10))]][f]
    p=Pt(36,34,15,18,.78); dy=[-1,0,1,0][f]; ep=(8,3+dy); ha=(-7,3+dy)
    def patte(o,g,c): p.lig([o,(o[0]+g[0][0],o[1]+g[0][1]),(o[0]+g[1][0],o[1]+g[1][1])],1.9,c); p.pt(o[0]+g[1][0]-.5,o[1]+g[1][1],'#2a1a1c',2,2)
    patte(ep,G[1],(BRUN[0],BRUN[0],BRUN[0])); patte(ha,G[3],(BRUN[0],BRUN[0],BRUN[0]))
    p.ell(-12,-1+dy,2.4,2,CR)
    p.ell(0,1+dy,10.5,5,BRUN); p.poly([(4,-2+dy),(12,-9+dy),(16,-6+dy),(10,5+dy)],BRUN); p.ell(8,3+dy,3.6,3.6,CR,ink=0)
    for a in((13,-11,10,-19),(16,-12,18,-19)):
        x0,y0,x1,y1=a; p.lig([(x0,y0+dy),((x0+x1)/2-1,(y0+y1)/2+dy),(x1,y1+dy)],1.2,ORO if 0 else ('#6a4a2c','#c89a5c','#e8c888')); p.lig([((x0+x1)/2-1,(y0+y1)/2+dy),((x0+x1)/2+3,(y0+y1)/2-2+dy)],1.1,('#6a4a2c','#c89a5c','#e8c888'))
    p.poly([(12,-9+dy),(9,-12+dy),(14,-11+dy)],BRUN); p.ell(16,-8+dy,4,3.1,BRUN); p.ell(19.5,-6.4+dy,2.8,2.1,CR)
    if chef: p.ell(22,-7.4+dy,1.9,1.9,('#c01818','#ff3a2a','#ffb0a0'))
    else: p.pt(21.4,-8+dy,'#2a1a1c',2,2)
    p.pt(16,-10+dy,'#22121a',2,2)
    p.poly([(9,-6+dy),(14,-1+dy),(12,1+dy),(7,-4+dy)],RO); p.pt(11,0+dy,'#ffe060',3,3); p.lig([(-1,-4+dy),(-1,6+dy)],2,RO,ink=0)
    patte(ep,G[0],BRUN); patte(ha,G[2],BRUN)
    return p.im,(15,18)
def traineau(f):
    p=Pt(70,56,32,39,.74); b=[0,1][f%2]
    # la hotte et les paquets
    p.ell(-22,-17,13,13,('#6a4428','#a06e40','#cc9c62')); p.poly([(-28,-28),(-16,-28),(-13,-34),(-31,-34)],('#6a4428','#a06e40','#cc9c62')); p.lig([(-28,-28),(-16,-28)],2,ORO)
    for x,y,a,c,r in((-30,-37,5,('#1c5a7c','#2e8cb8','#7cc8e0'),'#ffe060'),(-20,-39,6,('#2a6a34','#46a04a','#96d47c'),'#ff5a4a'),(-10,-31,5,RO,'#fff4d8')):
        p.poly([(x-a,y-a),(x+a,y-a),(x+a,y+a),(x-a,y+a)],c); p.pt(x-1,y-a,r,2,2*a); p.pt(x-a,y-1,r,2*a,2); p.ell(x-2,y-a-2,2,1.6,(r,r,r)); p.ell(x+3,y-a-2,2,1.6,(r,r,r))
    # le Père Noël
    p.poly([(-6,-6),(-7,-20),(0,-26),(9,-22),(12,-6)],RO); p.lig([(3,-24),(4,-6)],3,BL_,ink=0); p.pt(-6,-11,'#22121a',18,3); p.pt(2,-12,'#ffe060',4,5)
    p.ell(4,-28,6.5,6,('#d08a68','#f0b48c','#ffd8b4')); p.poly([(-3,-28),(11,-28),(12,-20),(5,-15),(-2,-20)],BL_); p.pt(4,-30,'#22121a',2,2); p.pt(9,-30,'#22121a',2,2); p.ell(8,-27,1.6,1.3,('#d06050','#e87868','#e87868'),ink=0)
    p.poly([(-4,-32),(11,-32),(6,-41),(-3,-43),(-9,-38+b)],RO); p.lig([(-3,-32),(11,-32)],3.6,BL_); p.ell(-10,-37+b,2.8,2.8,BL_)
    # bras levé qui salue, l'autre tient les rênes
    p.lig([(-3,-19),(-9,-25),(-10,-32+3*b)],4.2,RO); p.ell(-10,-35+3*b,2.6,2.6,('#1c1a24','#3a3846','#6a6878')); p.lig([(8,-19),(15,-16),(20,-16+b)],4.4,RO); p.ell(22,-16+b,2.6,2.6,('#1c1a24','#3a3846','#6a6878'))
    # la caisse rouge, dossier haut, proue en volute
    p.poly([(-36,-22),(-30,-24),(-27,-12),(-4,-9),(14,-9),(22,-16),(30,-19),(33,-14),(26,-4),(16,6),(-26,6),(-34,-4)],RO)
    p.lig([(-36,-22),(-30,-24),(-27,-12),(-4,-9),(14,-9),(22,-16),(30,-19)],2.2,ORO); p.lig([(-30,0),(16,1),(26,-6)],1.6,ORO,ink=0)
    for x in(-20,-6,8): p.ell(x,-3,2.4,2.4,ORO,ink=0)
    for x in(-22,10): p.lig([(x,6),(x-1,14)],2,ORO)
    p.lig([(-38,14),(24,14),(34,9),(37,1),(33,-3)],2.8,ORO)
    return p.im,(32,39)
def poche(a,vide=0):       # la poche de métal en fusion, qui bascule vers la gauche ; repère : son axe
    p=Pt(74,74,37,30); t=-math.radians(a); R=lambda x,y:(x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t)); Q=lambda l:[R(*q) for q in l]
    el=lambda cx,cy,A,B,n=18:Q([(cx+math.cos(i/n*6.283)*A,cy+math.sin(i/n*6.283)*B) for i in range(n)])
    p.lig([(-20,0),(-20,-18),(20,-18),(20,0)],4,JA)
    p.poly(Q([(-18,-10),(18,-10),(14,22),(9,26),(-9,26),(-14,22)]),AC); p.poly(Q([(-18,-10),(-9,-10),(-7,26),(-9,26),(-14,22)]),('#56626e','#8e9ca6','#c4d0d4'),ink=0)
    for y,l in((-2,17),(14,15.4)): p.lig(Q([(-l,y),(l,y)]),2.6,('#22262e','#3c444e','#6a7680'),ink=0)
    for x in(-12,-4,4,12):
        for y in(-2,14): q=R(x,y); p.pt(q[0],q[1],'#c4d0d4')
    p.poly(el(0,-10,18,6.5),('#3a2a2c','#6a5450','#a08878')); p.poly(el(0,-10,15,4.8),('#f06a1c','#ffae34','#fff0a0'),ink=0); p.poly(el(-2,-10.4,8,2.2),('#fff0a0','#fffbe0','#ffffff'),ink=0)
    if vide: p.poly(el(0,-10,15,4.8),('#140e14','#2a1a1c','#5c1a14'),ink=0); p.ell(-4,-8,4,1.2,('#a82c12','#ff8a22','#ffc03a'),ink=0)
    if a>30: p.poly(Q([(-18,-13),(-24,-12),(-24,-8),(-17,-6)]),('#f06a1c','#ffae34','#fff0a0'))
    for x in(-20,20): p.ell(x,0,3.6,3.6,('#22262e','#56626e','#c4d0d4'))
    return p.im,(37,30)
def chariot():      # le chariot, vu d'en haut un peu de face : deux tambours, une cabine
    p=Pt(60,46,30,24)
    p.poly([(-26,-14),(26,-14),(26,8),(-26,8)],AC); p.poly([(-26,8),(26,8),(24,16),(-24,16)],('#22262e','#3c444e','#56626e'))
    for x in(-24,-12,0,12): p.poly([(x,8),(x+6,8),(x+2,16),(x-4,16)],JA,ink=0)
    for x in(-15,3): p.poly([(x,-10),(x+12,-10),(x+12,4),(x,4)],('#3a2a24','#7a5638','#b08450')); [p.pt(x+i,-10,'#e4c890' if i%4==1 else '#4a3424',1,14) for i in range(1,12,2)]
    for x,y in((-23,-11),(22,-11),(-23,4),(22,4)): p.pt(x,y,'#d8e0e0',2,2)
    return p.im,(30,24)
def poutre():       # un tronçon de la poutre, en treillis, usé ; se répète tous les 32 pixels
    im=Image.new('RGBA',(26,32)); d=ImageDraw.Draw(im); R=random.Random(4)
    for y in range(32):
        d.line([(0,y),(25,y)],fill=(0,0,0,0))
    for i in range(32):
        for a,b in((5+i//2,i),(20-i//2,i)): d.line([(a-1,b),(a+2,b)],fill=INK); 
    for i in range(32):
        d.line([(5+i//2,i),(6+i//2,i)],fill=rgb('#a87818')); d.line([(20-i//2,i),(21-i//2,i)],fill=rgb('#c89422'))
    for x in(0,18):
        d.rectangle([x,0,x+7,31],fill=INK); d.rectangle([x+1,0,x+6,31],fill=rgb('#d8a024')); d.line([(x+1,0),(x+1,31)],fill=rgb('#f6d25c')); d.line([(x+2,0),(x+2,31)],fill=rgb('#f6d25c')); d.line([(x+6,0),(x+6,31)],fill=rgb('#9a6a14'))
        for y in(4,20): d.point((x+3,y),fill=rgb('#6a4610')); d.point((x+4,y),fill=rgb('#fff0a0'))
        for _ in range(7): a,b=x+R.randint(1,5),R.randint(1,29); d.line([(a,b),(a+R.randint(0,1),b+R.randint(0,2))],fill=rgb(R.choice(('#8a4a20','#a8683a','#6a4610'))))
    return im,(13,0)
def parachute(f):
    p=Pt(40,46,20,22); b=[0,1,0,-1][f]
    for x in(-13,-5,5,13): p.lig([(x,-6),(b,16)],.9,('#8a94a0',)*3,ink=0)
    p.poly([(-15+b,-5),(-14+b,-11),(-9+b,-17),(b,-19),(9+b,-17),(14+b,-11),(15+b,-5),(9+b,-7),(4+b,-5),(-4+b,-7),(-9+b,-5)],('#a8b4bc','#dce6e4','#ffffff'))
    for x in(-6,5): p.lig([(x+b,-7),(x*.5+b,-18)],1,('#a8b4bc',)*3,ink=0)
    return p.im,(20,38)
def icone(m,c):
    im=Image.new('RGBA',(len(m[0]),len(m)))
    for y,l in enumerate(m):
        for x,k in enumerate(l):
            if k!='.': im.putpixel((x,y),rgb(c[k]))
    return im,(len(m[0])//2,len(m)//2)
JOU={'o':'#22121a','b':'#a2703c','B':'#d8a868','r':'#e04030','j':'#ffd45a','v':'#4aa050','w':'#ffffff','k':'#2c6ab0'}
OURS=[".oo...oo.","obbooobbo","obbbbbbbo",".oboBoboo",".obBoBbo.","oobbbbboo","obbBBBbbo",".obBBBbo.","obbo.obbo",".oo...oo."];TRAIN=["....oo...","oo.orro..","ooorroooo",".okkkkrro","okkkkkrro","ojjjjjjjo","owowowowo",".o.o.o.o."];BALLON=["..ooooo..",".orrwwwo.","orrrwwwvo","orrwwwvvo","owwwwvvvo","ojjwvvvvo","ojjjwvvko",".ojjwkko.","..ooooo.."]
FUS=["......o......",".o...owo...o.","..o..owo..o..","...o.owo.o...","....owjwo....",".ooowjjjwooo.","owwwjjjjjwwwo",".ooowjjjwooo.","....owjwo....","...o.owo.o...","..o..owo..o..",".o...owo...o.","......o......"]
BOU=["....ooo......","...occco.....","...occcco....","....occcoo...",".....occddo..","..oo..oddddo.",".obbo.odddo..",".obbboodoo.o.","obbbbbbbbooobo"[:13],"obBbbbbbbbbbo","obbbBBbbbBbbo",".obbbbbbbbbo.","..ooooooooo.."]
FOU=[".....oooooo..","....ojjjjo...","....ojjjo....","...ojjjo.....","...ojjjoooo..","..ojjjjjjjo..","..oooojjjo...",".....ojjo....","....ojjo.....","....ojo......","...ojo.......","...oo........","...o........."]
CAD=["...ooo.ooo...","..ojjjojjjo..","..ojojojojo..","...ojjjjjo...",".ooooojooooo.","orrrrrjrrrrro","orrrrrjrrrrro",".oooooooooooo"[:12]+".",".orrrrjrrrRo.",".orrrrjrrrRo.",".orrrrjrrrRo.",".orrrRjRRRRo.",".ooooooooooo."]
CRO=["......oo.....",".....oajo....",".....oajo....",".....oajo....","....oaajo....","...oaaaajo...","...oaooaajo..","...oo..oaajo.","........oajo.",".oo.....oajo.","oajo...oaajo.",".oajoooaajo..","..oaaaaajo..."]
L=[('renne',[renne(f,0) for f in range(4)]),('chef',[renne(f,1) for f in range(4)]),('traineau',[traineau(0),traineau(1)]),('poche',[poche(a) for a in(0,18,36,54,72)]+[poche(0,1)]),('chariot',[chariot()]),('poutre',[poutre()]),('para',[parachute(f) for f in range(4)]),
 ('jouet',[icone(m,JOU) for m in(OURS,TRAIN,BALLON)]),('ic_fusees',[icone(FUS,{'o':'#5a3414','w':'#ffd860','j':'#ffffff'})]),('ic_boue',[icone(BOU,{'o':'#22121a','c':'#7a8c5a','d':'#566640','b':'#7a4a2a','B':'#b07a4c'})]),('ic_foudre',[icone(FOU,{'o':'#22121a','j':'#ffc93a'})]),('ic_traineau',[icone(CAD,{'o':'#22121a','r':'#46a04a','R':'#2a6a34','j':'#e03a2c'})]),('ic_pont',[icone(CRO,{'o':'#22121a','a':'#98a8b0','j':'#e8b03a'})])]
# Le poilu qui tire sur une corde, sans fusil (demande de Jérôme) : arc-bouté en arrière, les deux mains devant lui, les talons plantés. Trois efforts ; il regarde à droite, vers la pièce.
import make_debout as M
def hale(f):
    s=M.SP['fr']; k=M.Spec(s.tete,s.coat,s.pant,0,s.mous,'rien',s.xyz,None,s.armc); pench=(2,4,7)[f]
    jam=['.....XXxX....|......XXxX...|......KKKKK..','....XXXX.....|.....XXxXX...|.......XXxXX.|.........KKKK','..XXXXX......|...XXXxXXX...|......xXXxXX.|.........KKKK'][f]
    im,d,q,ox,oy=M.grille(M.TETES[k.tete][0]+'|'+M.CORPS[0]+'|'+jam,k); M.equiper(k,d,q,'hale',0); o=Image.new('RGBA',im.size)
    n=jam.count('|')+1; top=oy-13-n
    for y in range(im.height):
        j=y-top; o.alpha_composite(im.crop((0,y,im.width,y+1)).transform((im.width,1),Image.AFFINE,(1,0,round(pench*max(0,13-j)/13) if 0<=j<13 else 0,0,1,0)),(0,y))
    d=ImageDraw.Draw(o); e=round(pench*5/13); q=lambda x,y:(ox-6+x,top+y)
    M.trait(d,q(7-e,8),q(12,9),s.coat[1],2); M.trait(d,q(7-e,9),q(9,10),k.armc,2)
    for x in(13,9): d.rectangle([q(x,9),q(x+1,10)],fill=rgb('#ecb48a'))
    return cerne(o),(ox,oy)
L.append(('hale',[hale(f) for f in range(3)]))
X=Y=h=0; J={}; o=Image.new('RGBA',(700,900))
for n,l in L:
    J[n]=[]
    for im,(ox,oy) in l:
        if X+im.width>700: X=0; Y+=h; h=0
        o.paste(im,(X,Y)); J[n].append([X,Y,im.width,im.height,ox,oy]); X+=im.width; h=max(h,im.height)
o=o.crop((0,0,700,Y+h)); o.save(os.path.join(ICI,'prochains3.png')); json.dump(J,open(os.path.join(ICI,'prochains3.json'),'w')); print(o.size)
