# Les visages des cinq héros, dans les codes du shônen (demande de Jérôme, 0.30.0).
# Une seule ombre franche ; un trait épais au milieu, fin aux bouts ; une dentition d'un bloc, sans séparer les dents ;
# des mèches larges qui partent toutes du sommet du crâne ; une coiffure ou un casque construits autour de la tête.
# Tout est peint trois fois trop grand puis réduit (reduit) : les traits fins restent nets, sans gris.
import math
import numpy as np
from PIL import Image
E='#140a18'
def reduit(im,n=3):
    a=np.array(im);h,w=a.shape[0]//n,a.shape[1]//n;b=a[:h*n,:w*n].reshape(h,n,w,n,4).swapaxes(1,2).reshape(h*w,n*n,4)
    v=(b[...,0].astype(np.int64)<<24)|(b[...,1].astype(np.int64)<<16)|(b[...,2].astype(np.int64)<<8)|b[...,3];o=np.empty(h*w,np.int64);encre=(20<<24)|(10<<16)|(24<<8)|255
    s=np.sort(v,1);cpt=np.zeros(h*w,int);run=np.ones(h*w,int);o[:]=s[:,0]
    for i in range(1,n*n):
        run=np.where(s[:,i]==s[:,i-1],run+1,1);m=run>cpt;cpt=np.where(m,run,cpt);o=np.where(m,s[:,i],o)
    o=np.where((v==encre).sum(1)>=n*n*.42,encre,o)                                                                  # l'encre l'emporte un peu : un trait fin ne se casse pas
    return Image.fromarray(np.stack([(o>>q)&255 for q in(24,16,8,0)],1).astype(np.uint8).reshape(h,w,4),'RGBA')
def lisse(p,n=10):                                                                                                # une courbe qui passe par tous les points
    q=[p[0]]+list(p)+[p[-1]];o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return o+[p[-1]]
chem=lambda p:'M'+' L'.join(f'{x:.2f} {y:.2f}' for x,y in p)+' Z'
def trait(t,p,w=3,ou=.45,col=E,bout=.12):                                                                          # un coup de plume : plein vers « ou », fin aux deux bouts
    l=lisse(p);n=len(l)-1;g,d=[],[]
    for i,(x,y) in enumerate(l):
        a,b=l[max(0,i-1)],l[min(n,i+1)];u,v=b[0]-a[0],b[1]-a[1];m=math.hypot(u,v) or 1;k=i/n;e=(k/ou if k<ou else (1-k)/(1-ou));r=w/2*(bout+(1-bout)*math.sin(min(1,max(0,e))*math.pi/2));g.append((x-v/m*r,y+u/m*r));d.append((x+v/m*r,y-u/m*r))
    t.f(chem(g+d[::-1]),col,None)
def forme(t,p,col,*ombres,w=2):                                                                                   # un aplat, ses ombres et ses lumières découpées dedans, puis son contour
    d=p if isinstance(p,str) else chem(lisse(list(p)+[p[0]]));t.f(d,col,None)
    if ombres: t.dans(d,*ombres)
    t.tr(d);t.c.set_source_rgb(20/255,10/255,24/255);t.c.set_line_width(w);t.c.stroke()
def meche(t,a,b,p,courbe,cols,w=1.8):                                                                             # une mèche : deux points d'attache, une pointe, un galbe ; l'ombre occupe le bord bas
    mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2;u,v=p[0]-mx,p[1]-my;L=math.hypot(u,v) or 1;n=(-v/L*courbe,u/L*courbe);q=lambda s,k:(s[0]+(p[0]-s[0])*k+n[0],s[1]+(p[1]-s[1])*k+n[1])
    A=lisse([a,q(a,.5),p]);B=lisse([p,q(b,.5),b]);m=lisse([((a[0]+b[0]*2)/3,(a[1]+b[1]*2)/3),tuple((i+2*j)/3 for i,j in zip(q(a,.5),q(b,.5))),p]);c,o,l=cols
    t.f(chem(A+B),c,None);t.f(chem(m+B),o,None);h=lisse([a,q(a,.5),p]);hh=[(x+(b[0]-a[0])*.22,y+(b[1]-a[1])*.22) for x,y in h[2:len(h)*6//10]];t.f(chem([(x+(b[0]-a[0])*.1,y+(b[1]-a[1])*.1) for x,y in h[2:len(h)*6//10]]+hh[::-1]),l,None)
    t.l('M'+' L'.join(f'{x:.2f} {y:.2f}' for x,y in A+B),E,w)
VISAGE='M57 54 L57 88 C58 100 61 110 67 118 L90 136 Q100 141 109 135 C118 127 125 115 127 103 Q131 98 129 91 Q127 85 131 77 L130 50 Z'
def tete(t,pe,po,pl,V=VISAGE,cou=1,haut=70):
    if cou: forme(t,'M72 108 L70 142 Q92 154 114 142 L111 116 Z',po)
    forme(t,'M60 78 Q47 70 47 85 Q49 101 61 101 Z',po);trait(t,[(52,82),(55,86),(54,92),(58,96)],1.6)
    forme(t,V,pe,(f'M40 40 L140 40 L140 {haut-6} Q112 {haut-2} 86 {haut+3} Q74 {haut+5} 70 {haut+14} L68 98 L76 112 L84 124 L100 142 L40 142 Z',po),(f'M127 92 L132 90 L128 106 L118 126 L121 108 Z',pl),w=2.2)
def oeil(t,iris,femme=0,dur=1,h=0):
    # l'œil proche, puis l'œil lointain, plus étroit. Paupière épaisse qui coupe l'iris : c'est elle qui donne le regard.
    for x0,s,rx in((86,1,6.2),(120,.72,4.5)):
        y=88+h;H=8.5+femme*2.6;X=lambda a:x0+a*s
        B=chem(lisse([(X(-13),y+1),(X(-7),y-H*.62),(X(3),y-H*.72),(X(11),y-dur*1.2)])+lisse([(X(11),y-dur*1.2),(X(8),y+H*.5),(X(-3),y+H*.68),(X(-10),y+H*.42)]))
        cx=x0+(1.5 if s==1 else .2);t.f(B,'#fffaf2',None)
        def rond(a,b,c,d):n=26;return chem([(a+c*math.cos(i*2*math.pi/n),b+d*math.sin(i*2*math.pi/n)) for i in range(n)])
        t.dans(B,(rond(cx,y+.2,rx,H*.82),E),(rond(cx,y+.2,rx-1.3,H*.82-1.3),iris[0]),(rond(cx,y-H*.42,rx-.8,H*.5),iris[1]),(rond(cx+.2,y+.4,rx*.42,H*.4),E),(rond(cx+.6,y+H*.5,rx*.5,H*.15),iris[2]),(rond(cx-rx*.42,y-H*.3,rx*.36,H*.24),'#ffffff'))
        if s==1: trait(t,[(X(-14.5),y+2.4),(X(-8),y-H*.7),(X(3),y-H*.86),(X(12.5),y-dur*1.6)],4.6+femme*.4,.3)
        else: trait(t,[(X(-13),y-dur*1.2),(X(-5),y-H*.86),(X(6),y-H*.8),(X(13),y-H*.1)],4.2,.62)
        trait(t,[(X(-7),y+H*.68),(X(2),y+H*.8),(X(8),y+H*.55)],1.5)
        if femme:
            if s==1:trait(t,[(X(-12),y-1),(X(-17),y-4)],2.4,.1);trait(t,[(X(-9.5),y-H*.55),(X(-14),y-H*.95)],2.2,.1)
            else:trait(t,[(X(10),y-H*.5),(X(16),y-H*.9)],2,.1)
def sourcils(t,col,h=0,w=5.4,arc=0):
    trait(t,[(69,79+h),(80,72+h-arc),(91,75+h),(101,82+h)],w,.62,col,.2);trait(t,[(108,82+h),(114,76+h),(122,71+h-arc),(131,73+h)],w*.86,.3,col,.2)
def nez(t,po,fort=0):
    t.f('M108 95 L114 101 L112 105 L104 104 Z',po,None);trait(t,[(110,90),(115-fort*.2,101+fort),(111,105+fort)],2.2+fort*.2,.6);trait(t,[(102,104+fort),(105,105.5+fort)],1.5)
def sourire(t,p_haut,p_bas,dents,rouge='#6e1420',langue='#e8604a'):
    B=chem(lisse(p_haut)+lisse(p_bas));t.f(B,rouge,None);L=lisse(p_haut);b=[(x,y+dents*math.sin(min(1,max(0,i/(len(L)-1)))*math.pi)**.55) for i,(x,y) in enumerate(L)]
    cx=sum(x for x,_ in p_bas)/len(p_bas);bas=max(y for _,y in p_bas)
    if langue:t.dans(B,(f'M{cx-13} {bas+3} Q{cx-8} {bas-6} {cx+1} {bas-4} Q{cx+10} {bas-6} {cx+13} {bas+3} Z',langue))
    t.dans(B,(chem(L+b[::-1]),'#fffaf0'));t.tr(B);t.c.set_source_rgb(20/255,10/255,24/255);t.c.set_line_width(1.8);t.c.stroke()

def capitaine(t):
    pe,po,pl='#f3bd90','#bd6f44','#ffe4c0';br=('#5a3420','#2e1812','#93603a')
    tete(t,pe,po,pl,haut=80);oeil(t,('#3f7ce0','#1c3c86','#9ad4ff'),0,2.4);sourcils(t,'#2e1812',1,6);nez(t,po)
    # favoris taillés, cicatrice
    for a,b,p,c in(((56,60),(70,60),(66,108),-3),((55,60),(63,62),(57,100),-2)):meche(t,a,b,p,c,br,1.6)
    trait(t,[(73,100),(79,105),(84,113)],2.6,.5,'#8e2a20');trait(t,[(76,108),(82,104)],1.8,.5,'#8e2a20')
    # moustache : deux ailes en croc qui partent de sous le nez ; bouche fermée, mouche au menton
    trait(t,[(97,125),(104,126),(112,123)],2.2);t.f('M99 129 L108 128 L105 131 L100 131 Z',po,None);meche(t,(99,131),(108,130),(104,142),0,br,1.5)
    for d,o,l in(('M107 110 C99 105 88 110 82 116 C77 120 71 118 69 111 C66 120 73 128 82 126 C92 125 102 121 108 116 Z','M107 116 C98 118 88 121 80 120 C74 119 69 116 68 110 L64 126 L84 130 L108 120 Z','M103 110 C96 109 90 113 85 117 C92 114 98 112 104 112 Z'),('M107 110 C113 106 121 107 126 111 C131 113 134 110 135 104 C139 113 132 121 125 119 C118 119 112 118 108 116 Z','M108 116 C116 116 124 117 130 114 L138 108 L134 122 L108 120 Z','M111 110 C116 108 121 110 125 112 C120 111 115 111 111 112 Z')):forme(t,d,br[0],(o,br[1]),(l,br[2]),w=1.8)
    # képi : une calotte tronquée, son dessus creux, un bandeau qui tourne autour du crâne, une visière qui plonge
    K='M48 46 L52 15 C62 4 116 0 129 9 L135 40 C112 58 70 58 48 46 Z'
    forme(t,K,'#dc3422',('M40 50 L46 8 L74 6 C68 22 70 40 74 60 Z','#8c1826'),('M118 0 L132 6 L138 42 L126 48 C126 30 124 14 118 0 Z','#ff7048'),w=2.4)
    forme(t,'M52 15 C64 25 116 22 129 9 C118 0 62 4 52 15 Z','#a8202a',('M52 15 C62 6 116 2 129 9 C114 8 70 10 60 19 Z','#6e1220'),w=1.8)
    trait(t,[(53,19),(72,26),(108,24),(130,13)],2,.5,'#f0c04a');trait(t,[(103,24),(107,38),(108,50)],2,.5,'#f0c04a')
    forme(t,'M48 40 C70 54 112 53 135 35 L136 52 C112 70 70 70 50 59 Z','#22336e',('M44 40 L70 46 C68 54 68 62 72 72 L48 64 Z','#131c44'),w=2)
    trait(t,[(49,45),(70,54.5),(112,54),(135,40)],2.4,.5,'#f0c04a',.6);trait(t,[(50,51),(70,60),(112,59.5),(136,45)],1.8,.5,'#f0c04a',.6)
    forme(t,'M103 40 Q99 35 105 31 Q104 27 108 24 Q110 28 113 27 Q112 31 116 34 Q118 39 113 42 A6 6 0 0 0 103 40 Z'.replace('A6 6 0 0 0 103 40','L103 40'),'#ffd860',w=1.5);forme(t,'M103 43 Q109 37 114 42 Q116 50 109 51 Q101 50 103 43 Z','#ffd860',('M100 44 L106 40 L107 52 L100 52 Z','#c08a2a'),w=1.5)
    forme(t,'M60 62 C82 71 114 69 136 51 C143 54 146 60 145 65 C126 72 106 80 84 80 C72 79 63 72 60 62 Z','#1a1626',('M66 64 C86 74 118 71 142 56 L144 61 C120 76 88 78 68 68 Z','#4c5680'),('M106 71 C118 69 130 64 138 58 L140 60 C130 67 118 72 107 74 Z','#c8d8f4'),w=2.2)

def tireuse(t):
    pe,po,pl='#f6c49c','#c47a54','#ffe8cc';ro=('#e0501e','#9c2c18','#ffa24a');t.c.save();t.c.translate(-3,-9)
    # l'intérieur de la capuche, les longues mèches de derrière
    t.f('M46 60 C46 30 74 20 98 22 C130 24 138 48 138 74 L134 146 L52 150 C44 120 44 90 46 60 Z','#10231c',None)
    for a,b,p,c in(((52,66),(70,66),(50,152),7),((60,70),(74,72),(66,158),4)):meche(t,a,b,p,c,ro)
    tete(t,pe,po,pl,'M59 54 L59 88 C60 99 63 108 69 116 L91 133 Q99 137 106 132 C115 124 123 113 125 102 Q129 97 127 90 Q125 84 128 76 L128 50 Z',haut=72)
    oeil(t,('#2fae68','#0f5a3c','#a8f4b8'),1);sourcils(t,'#8a2614',1,3.6,1);nez(t,po)
    trait(t,[(92,120),(101,121.5),(109,119),(115,115.5)],2.4,.4);trait(t,[(99,126),(106,125)],1.6,.5,po)
    for x in(73,78,83):trait(t,[(x+3,100),(x,105)],1.4,.5,'#d8704c')
    # la frange : toutes les mèches partent de la raie, en haut du front
    for a,b,p,c in(((50,60),(74,40),(56,134),4),((58,50),(80,36),(67,104),3),((120,34),(134,50),(131,116),4),((110,28),(130,40),(127,82),4),((68,38),(92,28),(76,83),-3),((100,24),(122,30),(116,76),3),((78,28),(104,24),(91,78),-2),((92,24),(114,26),(105,73),2)):meche(t,a,b,p,c,ro)
    t.c.restore()
    # capuche : le bord épais, le pli, la pointe qui retombe en arrière
    H='M36 146 C20 112 22 66 40 38 C56 12 92 2 118 12 C142 22 148 52 144 84 C142 108 136 128 126 144 L118 138 C128 118 133 96 133 74 C133 44 118 24 94 24 C66 24 48 44 46 74 C44 102 48 124 58 144 Z'
    forme(t,H,'#3aa05c',('M30 150 C12 112 16 62 36 34 C46 20 62 10 78 6 C54 28 38 52 38 84 C38 112 44 132 54 146 Z','#1a5a3e'),('M112 8 C146 18 152 54 146 88 L140 96 C144 58 138 30 108 14 Z','#8fe08a'),w=2.4)
    trait(t,[(52,140),(43,104),(47,62),(72,30),(98,23)],1.8,.5,'#1a5a3e');trait(t,[(62,14),(46,32),(35,60)],1.8,.5);trait(t,[(40,120),(33,96)],1.6)
    e='M34 142 Q58 122 92 136 Q114 140 132 126 L146 146 Q128 172 92 172 Q54 172 32 158 Z';forme(t,e,'#dc3424',('M28 140 L54 128 C52 144 58 160 70 174 L30 172 Z','#8c1826'),('M118 134 L134 124 L148 148 L128 162 C130 150 126 142 118 134 Z','#ff7048'),w=2.2);trait(t,[(46,146),(72,154),(100,153),(124,143)],2);trait(t,[(58,160),(84,165),(112,161)],1.8);trait(t,[(100,140),(110,146),(114,154)],1.6)

def dynamiteur(t):
    pe,po,pl='#f0b88c','#b8683e','#ffe2bc';ch=('#4a3a86','#251a4a','#8e78dc')
    # des épis en couronne autour du sommet du crâne, les longs derrière, les courts devant
    C=(92,56)
    def epi(a,L,l,c,r=33):a=math.radians(a);d=math.radians(l);P=lambda b,k:(C[0]+math.cos(b)*k*1.12,C[1]+4+math.sin(b)*k);meche(t,P(a-d,r),P(a+d,r),P(a+math.radians(c),L),c*.32,ch,2.2)
    for a,L,l,c in((158,50,20,-16),(186,60,22,-14),(-2,52,20,14),(212,66,22,-12),(-26,58,22,14),(-52,62,22,12),(240,62,22,-10),(268,58,22,8)):epi(a,L,l,c)
    t.f('M56 78 C50 48 66 30 94 28 C122 28 134 46 132 72 Z',ch[1],None)
    tete(t,pe,po,pl,haut=76);oeil(t,('#e09a2a','#7a3e10','#ffe07a'));sourcils(t,'#251a4a',0,5.6,1.5);nez(t,po)
    for a,b,p,c in(((54,62),(66,62),(60,106),-4),((58,60),(72,62),(70,92),-3)):meche(t,a,b,p,c,ch,1.7)
    sourire(t,[(79,111),(90,116),(104,116),(117,111),(125,102)],[(125,102),(123,115),(114,127),(102,130),(90,125),(79,111)],7.5);trait(t,[(76,108),(79,111),(80,115)],2.2);trait(t,[(97,134),(105,134)],1.6,.5,po)
    forme(t,'M113 96 L124 92 L126 97 L115 101 Z','#fff3d8',w=1.4);t.f('M70 101 L80 98 L77 104 L71 106 Z','#8a5a48',None)
    # lunettes d'aviateur : une sangle qui fait le tour de la tête, deux coques en relief
    forme(t,'M52 62 C70 70 114 66 134 50 L134 60 C114 76 70 80 53 72 Z','#6e4626',('M48 60 L68 66 L68 80 L48 76 Z','#3c2414'),w=1.9)
    R=lambda x,y,a,b:chem([(x+a*math.cos(i*math.pi/16),y+b*math.sin(i*math.pi/16)) for i in range(32)])
    for x,y,a,b in((82,57,16,14.5),(116,52,13,14)):
        forme(t,R(x,y,a,b),'#d8a848',(R(x-3,y+3,a,b),'#8a5c24'),(R(x+1,y-1,a-2,b-2),'#ffd884'),w=2);forme(t,R(x,y,a-4.5,b-4.5),'#2a8ab4',(R(x+2,y+4,a-5,b-6),'#48c0d8'),(f'M{x-9} {y+1} L{x-1} {y-11} L{x+4} {y-11} L{x-6} {y+5} Z','#e4fcff'),w=1.8)
    forme(t,'M95 55 L104 53 L105 58 L96 60 Z','#8a5c24',w=1.5)
    # une grosse mèche rebelle retombe devant la sangle
    for a,b,p,c in(((64,26),(92,18),(56,52),-7),((104,18),(124,28),(136,42),5),((84,18),(112,20),(98,47),5)):meche(t,a,b,p,c,ch,2)

def infirmiere(t):
    pe,po,pl='#b0703f','#70402a','#e2a66c';ch=('#3e2440','#1e1022','#8a5a88')
    # le voile, derrière : il tombe droit de la coiffe jusqu'aux épaules, en grands plis
    forme(t,'M44 44 C24 60 22 104 16 150 C34 158 54 156 66 148 L64 60 Z','#f2f6ff',('M14 152 C22 116 24 70 42 46 L50 44 C42 80 42 120 38 158 Z','#a2b2d6'),('M52 156 C58 120 56 90 60 60 L70 60 L70 152 Z','#c4d0ea'),w=2.2);trait(t,[(47,60),(43,100),(40,150)],2)
    forme(t,'M126 40 C140 60 144 100 152 138 C142 146 130 144 122 140 L122 60 Z','#f2f6ff',('M120 60 L132 60 C134 100 134 124 138 146 L120 144 Z','#a2b2d6'),w=2.2)
    # cheveux crépus : une masse ronde au bord dentelé, pas des boules
    def masse(cx,cy,rx,ry,n,s=0):
        d=chem([(cx+(rx+1.9*math.sin(i*n*math.pi/60))*math.cos(i*math.pi/60),cy+(ry+1.9*math.sin(i*n*math.pi/60))*math.sin(i*math.pi/60)) for i in range(120)]);forme(t,d,ch[0],(chem([(cx-5+rx*math.cos(i*math.pi/12),cy+7+ry*math.sin(i*math.pi/12)) for i in range(24)]),ch[1]),w=2)
        for i in range(5):a=-2.5+i*.42;x,y=cx+rx*.66*math.cos(a),cy+ry*.66*math.sin(a);trait(t,[(x-3,y+1.6),(x,y-1.4),(x+3,y+1)],1.7,.5,ch[2])
    masse(56,92,16,27,15);masse(131,86,9,22,13)
    tete(t,pe,po,pl,'M60 54 L60 88 C61 99 64 108 70 115 L91 132 Q99 136 106 131 C115 123 122 112 124 102 Q128 97 126 90 Q124 84 127 76 L126 50 Z',haut=74)
    oeil(t,('#a8602a','#4a2212','#ffc47a'),1,.6);sourcils(t,'#1e1022',0,3.4,1.6);nez(t,po)
    # un sourire doux : la ligne des lèvres, l'ombre de celle du bas
    t.f('M93 117 Q98 114 103 116 Q108 113 114 114 Q109 125 102 125 Q96 124 93 117 Z','#c04a48',None);trait(t,[(90,115),(97,119),(107,118.5),(117,112.5)],2.3,.45);t.f('M99 121 L107 120 L105 122.5 L100 123 Z','#ee8a78',None)
    for x in(72,77):trait(t,[(x+4,102),(x,107)],1.5,.5,'#d8744e')
    # quelques boucles au bord du front, puis la coiffe : un bandeau qui épouse le front et une calotte
    masse(73,63,13,9,9);masse(100,59,15,8,9);masse(121,58,7,8,7)
    forme(t,'M42 58 C42 22 66 6 94 6 C122 6 136 24 137 48 C112 34 66 38 42 58 Z','#fbfdff',('M38 62 C36 26 60 6 82 6 C64 18 56 34 56 56 Z','#a2b2d6'),w=2.4)
    forme(t,'M40 56 C62 36 112 32 138 46 L139 60 C112 48 66 52 43 70 Z','#ffffff',('M38 56 L58 44 L60 58 L42 72 Z','#b8c6e4'),w=2);trait(t,[(66,14),(76,24),(78,38)],1.7);trait(t,[(118,14),(114,24),(114,36)],1.7)
    forme(t,'M101 53 L92 44 Q88 37 94 34 Q99 33 101 39 Q104 32 109 34 Q114 37 110 45 Z','#e0342a',('M88 36 L95 34 L97 46 L101 54 L90 46 Z','#96202a'),w=1.7)

def costaud(t):
    pe,po,pl='#e8a676','#a85a36','#ffd8a8';ba=('#e06a20','#94380f','#ffa84c')
    tete(t,pe,po,pl,'M48 56 L48 96 C50 116 58 128 68 134 L88 146 Q100 150 112 146 C126 136 136 120 137 102 Q141 96 138 88 L138 54 Z',haut=73)
    oeil(t,('#4ca060','#1c5230','#bcf0a0'),0,1.2,-1);sourcils(t,'#94380f',-1,8);nez(t,po,3);trait(t,[(101,108),(107,110),(116,107)],2)
    trait(t,[(126,96),(131,103),(130,111)],2.6,.5,'#8e2a20')
    # la barbe : un seul volume, dont les pointes tombent toutes vers le bas ; la moustache par-dessus
    B='M47 84 C44 104 46 122 50 138 L56 134 L58 154 L68 146 L74 166 L84 156 L96 176 L105 157 L116 164 L121 147 L132 150 L134 134 L141 130 C144 114 142 100 139 84 L132 106 L60 110 Z'
    forme(t,B,ba[0],('M40 80 L58 92 C58 112 66 124 78 128 C70 138 74 152 80 172 L40 170 Z',ba[1]),('M112 130 C120 134 118 148 114 168 L122 168 L128 134 Z',ba[1]),('M126 108 L144 88 L144 128 L134 134 C137 124 134 114 126 108 Z',ba[2]),w=2.3)
    for p in([(60,124),(63,136),(68,146)],[(78,132),(78,144),(84,156)],[(94,136),(92,150),(96,166)],[(108,134),(109,146),(105,157)],[(124,128),(125,138),(121,147)]):trait(t,p,2,.6)
    for p in([(86,134),(86,146),(90,158)],[(101,134),(101,148),(99,160)],[(116,132),(117,142),(114,154)]):trait(t,p,2.2,.4,ba[2])
    t.f('M50 84 C52 100 58 110 74 112 L118 114 C130 112 136 102 138 86 L141 104 L132 124 L60 126 L48 106 Z',ba[0],None);t.f('M48 84 L55 88 C56 104 64 116 78 124 L60 128 L48 108 Z',ba[1],None);trait(t,[(50,84),(54,100),(66,111)],2.2);trait(t,[(138,86),(134,100),(124,111)],2.2)
    sourire(t,[(86,119),(97,121),(110,121),(122,116)],[(122,116),(119,125),(108,130),(95,129),(86,119)],8,langue=None)
    for d,o,l in(('M107 109 C97 104 82 108 74 117 C70 122 64 122 60 119 C64 130 76 132 86 126 C96 121 104 120 108 117 Z','M108 117 C98 118 84 124 76 125 C68 126 63 123 60 119 L58 134 L90 132 L109 121 Z','M102 109 C92 108 84 112 79 118 C87 114 95 112 103 112 Z'),('M107 109 C116 104 128 107 133 113 C137 117 141 116 143 112 C143 122 134 127 126 123 C118 119 112 119 108 117 Z','M108 117 C116 117 124 121 131 121 C137 120 141 117 143 112 L146 126 L128 130 L108 121 Z','M112 109 C119 107 126 109 130 113 C124 111 118 111 113 112 Z')):forme(t,d,ba[0],(o,ba[1]),(l,ba[2]),w=2)
    # casque : une bombe ronde, une crête qui court d'avant en arrière, un bord qui descend sur la nuque et fait visière devant
    forme(t,'M42 62 C38 24 62 6 94 5 C126 5 146 26 145 58 C116 48 70 50 42 62 Z','#5e92be',('M36 66 C32 26 54 6 80 5 C62 18 56 38 58 60 Z','#2c4e78'),('M116 6 C144 16 150 38 147 60 L139 57 C140 36 132 18 112 8 Z','#b4e0f6'),w=2.4)
    trait(t,[(78,14),(70,28),(68,42)],3,.5,'#a4d0ec')
    forme(t,'M62 18 C70 2 84 1 97 1 C116 1 130 8 137 24 L130 27 C122 13 110 8 97 8 C84 8 75 12 70 22 Z','#8cc0e4',('M62 14 C72 4 80 1 88 0 L84 10 L68 20 Z','#3c6694'),w=1.9)
    forme(t,'M30 74 C32 62 58 50 96 50 C132 50 154 56 162 68 C160 73 156 74 150 72 C122 62 72 64 40 80 C34 81 30 79 30 74 Z','#4a7cac',('M28 76 C34 62 52 56 70 54 L64 68 L38 82 Z','#24446c'),('M112 54 C134 55 152 60 159 68 C144 62 126 59 110 58 Z','#a4d0ec'),w=2.4)
    S=[(102+(9.5 if i%2==0 else 4.2)*math.sin(i*math.pi/5),35-(9.5 if i%2==0 else 4.2)*math.cos(i*math.pi/5)) for i in range(10)];forme(t,chem(S),'#ffd45a',(chem([S[0],(102,35),S[5],S[6],S[7],S[8],S[9]]),'#d8962a'),w=1.8)
