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
FERME=0                                                                                                          # 1 : les yeux clos, pour le clignement de l'écran-titre
def oeil(t,iris,femme=0,dur=.8,h=0):
    if FERME:
        for x0,s,m in((86,1,1),(120,.72,-1)):trait(t,[(x0-14*s*m,90+h),(x0-4*s*m,94+h),(x0+12*s*m,92.5+h)],4,.4,E,.25)
        return
    # l'œil proche, puis l'œil lointain, plus étroit. La paupière est haute dehors et tombe vers le nez : c'est cette pente qui donne un regard dur.
    for x0,s,rx,m in((86,1,5.8,1),(120,.72,4.2,-1)):
        y=88+h;H=8.5+femme*2;X=lambda a:x0+a*s*m;inn=y-1.5+dur*4.6;mi=y-H*(.76-dur*.34)
        haut=[(X(-13.5),y-1),(X(-7),y-H*.7),(X(3),mi),(X(11.5),inn)]
        B=chem(lisse(haut)+lisse([(X(11.5),inn),(X(7),y+H*(.62-dur*.08)),(X(-3),y+H*(.7-dur*.12)),(X(-10),y+H*.36)]))
        cx=x0+(1.2 if s==1 else .4);R=H*(.8-dur*.1);t.f(B,'#fffaf2',None)
        def rond(a,b,c,d):n=26;return chem([(a+c*math.cos(i*2*math.pi/n),b+d*math.sin(i*2*math.pi/n)) for i in range(n)])
        ombre=chem(lisse(haut)+[(x,y_+2.6) for x,y_ in lisse(haut)[::-1]])
        t.dans(B,(rond(cx,y,rx,R),E),(rond(cx,y,rx-1.2,R-1.2),iris[0]),(rond(cx,y-R*.6,rx-.6,R*.62),iris[1]),(rond(cx+.2,y+.4,rx*.38,R*.42),E),(rond(cx+.6,y+R*.6,rx*.45,R*.16),iris[2]),(ombre,'#b9b4d4'),(rond(cx-rx*.4,y-R*.12,rx*.3,R*.24),'#ffffff'))
        trait(t,[(X(-15.5),y+1.5),(X(-8),y-H*.8),(X(3),mi-1.4),(X(13),inn+.6)],4.8,.42,E,.25)
        trait(t,[(X(-8),y+H*.62),(X(1),y+H*.72),(X(8),y+H*.52)],1.6)
        if femme:trait(t,[(X(-11),y-3),(X(-18),y-7)],2.6,.1);trait(t,[(X(-9),y-H*.62),(X(-15),y-H*1.15)],2.3,.1)
def cernes(t,po):trait(t,[(78,99),(87,101),(95,99)],1.5,.5,po);trait(t,[(114,99),(120,99.5),(125,97)],1.4,.5,po)
def sourcils(t,col,h=0,w=5.4,arc=0):                                                                       # en lame : épais près du nez, où ils touchent presque la paupière
    trait(t,[(68,76+h),(79,72.5+h-arc),(92,78+h),(103,86.5+h)],w,.72,col,.12);trait(t,[(108,86.5+h),(114,79+h),(123,72.5+h-arc),(133,73+h)],w*.88,.24,col,.12)
    trait(t,[(104.5,78+h),(105.5,82+h),(104.5,86+h)],1.7,.5)
def nez(t,po,fort=0):
    t.f('M108 95 L114 101 L112 105 L104 104 Z',po,None);trait(t,[(110,90),(115-fort*.2,101+fort),(111,105+fort)],2.2+fort*.2,.6);trait(t,[(102,104+fort),(105,105.5+fort)],1.5)
def sourire(t,p_haut,p_bas,dents,rouge='#6e1420',langue='#e8604a'):
    B=chem(lisse(p_haut)+lisse(p_bas));t.f(B,rouge,None);L=lisse(p_haut);b=[(x,y+dents*math.sin(min(1,max(0,i/(len(L)-1)))*math.pi)**.55) for i,(x,y) in enumerate(L)]
    cx=sum(x for x,_ in p_bas)/len(p_bas);bas=max(y for _,y in p_bas)
    if langue:t.dans(B,(f'M{cx-13} {bas+3} Q{cx-8} {bas-6} {cx+1} {bas-4} Q{cx+10} {bas-6} {cx+13} {bas+3} Z',langue))
    t.dans(B,(chem(L+b[::-1]),'#fffaf0'));t.tr(B);t.c.set_source_rgb(20/255,10/255,24/255);t.c.set_line_width(1.8);t.c.stroke()

def dynamiteur(t):
    habit_dynamiteur(t)
    pe,po,pl='#f0b88c','#b8683e','#ffe2bc';ch=('#4a3a86','#251a4a','#8e78dc')
    # une crinière soufflée par une explosion : tout part du crâne et file vers l'arrière, les grandes mèches derrière, les courtes devant
    for a,b,p,c in(((58,92),(60,66),(30,92),5),((58,80),(66,52),(16,64),7),((56,64),(78,42),(18,30),9),((132,64),(122,42),(150,44),-7),((128,52),(108,36),(148,16),-9),((62,50),(94,38),(42,4),9),((118,46),(92,34),(122,0),-7),((76,46),(110,40),(82,-1),6)):meche(t,a,b,p,c,ch,2.2)
    t.f('M56 78 C50 48 66 30 94 28 C122 28 134 46 132 72 Z',ch[1],None)
    tete(t,pe,po,pl,haut=76);oeil(t,('#f0a830','#7a3e10','#fff08a'),0,.8);sourcils(t,'#251a4a',0,6.4);nez(t,po)
    for a,b,p,c in(((54,62),(66,62),(60,106),-4),((58,60),(72,62),(70,92),-3)):meche(t,a,b,p,c,ch,1.7)
    sourire(t,[(79,111),(90,116),(104,116),(117,111),(125,102)],[(125,102),(123,115),(114,127),(102,130),(90,125),(79,111)],7.5);trait(t,[(76,108),(79,111),(80,115)],2.2);trait(t,[(97,134),(105,134)],1.6,.5,po)
    forme(t,'M113 96 L124 92 L126 97 L115 101 Z','#fff3d8',w=1.4);t.f('M70 101 L80 98 L77 104 L71 106 Z','#8a5a48',None)
    # lunettes d'aviateur : une sangle qui fait le tour de la tête, deux coques en relief
    forme(t,'M52 62 C70 70 114 66 134 50 L134 60 C114 76 70 80 53 72 Z','#6e4626',('M48 60 L68 66 L68 80 L48 76 Z','#3c2414'),w=1.9)
    R=lambda x,y,a,b:chem([(x+a*math.cos(i*math.pi/16),y+b*math.sin(i*math.pi/16)) for i in range(32)])
    for x,y,a,b in((82,57,16,14.5),(116,52,13,14)):
        forme(t,R(x,y,a,b),'#d8a848',(R(x-3,y+3,a,b),'#8a5c24'),(R(x+1,y-1,a-2,b-2),'#ffd884'),w=2);forme(t,R(x,y,a-4.5,b-4.5),'#2a8ab4',(R(x+2,y+4,a-5,b-6),'#48c0d8'),(f'M{x-9} {y+1} L{x-1} {y-11} L{x+4} {y-11} L{x-6} {y+5} Z','#e4fcff'),w=1.8)
    forme(t,'M95 55 L104 53 L105 58 L96 60 Z','#8a5c24',w=1.5)
    # devant la sangle, trois mèches qui retombent
    for a,b,p,c in(((58,34),(88,24),(52,58),-9),((108,24),(130,38),(139,52),6),((78,26),(114,24),(99,50),7)):meche(t,a,b,p,c,ch,2)
    for p in([(70,32),(62,40),(57,50)],[(90,30),(97,36),(99,44)]):trait(t,p,2.2,.4,ch[2])

def infirmiere(t):
    habit_infirmiere(t)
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
    oeil(t,('#c07430','#4a2212','#ffd08a'),1,.6);sourcils(t,'#1e1022',-1,4.2);nez(t,po)
    # un sourire doux : la ligne des lèvres, l'ombre de celle du bas
    t.f('M93 117 Q98 114 103 116 Q108 113 114 114 Q109 125 102 125 Q96 124 93 117 Z','#c04a48',None);trait(t,[(90,115),(97,119),(107,118.5),(117,112.5)],2.3,.45);t.f('M99 121 L107 120 L105 122.5 L100 123 Z','#ee8a78',None)
    for x in(72,77):trait(t,[(x+4,102),(x,107)],1.5,.5,'#d8744e')
    # quelques boucles au bord du front, puis la coiffe : un bandeau qui épouse le front et une calotte
    masse(73,63,13,9,9);masse(100,59,15,8,9);masse(121,58,7,8,7)
    forme(t,'M42 58 C42 22 66 6 94 6 C122 6 136 24 137 48 C112 34 66 38 42 58 Z','#fbfdff',('M38 62 C36 26 60 6 82 6 C64 18 56 34 56 56 Z','#a2b2d6'),w=2.4)
    forme(t,'M40 56 C62 36 112 32 138 46 L139 60 C112 48 66 52 43 70 Z','#ffffff',('M38 56 L58 44 L60 58 L42 72 Z','#b8c6e4'),w=2);trait(t,[(66,14),(76,24),(78,38)],1.7);trait(t,[(118,14),(114,24),(114,36)],1.7)
    forme(t,'M101 53 L92 44 Q88 37 94 34 Q99 33 101 39 Q104 32 109 34 Q114 37 110 45 Z','#e0342a',('M88 36 L95 34 L97 46 L101 54 L90 46 Z','#96202a'),w=1.7)

def costaud(t):
    habit_costaud(t)
    pe,po,pl='#e8a676','#a85a36','#ffd8a8';ba=('#e06a20','#94380f','#ffa84c')
    tete(t,pe,po,pl,'M48 56 L48 96 C50 116 58 128 68 134 L88 146 Q100 150 112 146 C126 136 136 120 137 102 Q141 96 138 88 L138 54 Z',haut=73)
    oeil(t,('#56b46c','#1c5230','#ccffb0'),0,1,-1);sourcils(t,'#94380f',0,9);cernes(t,po);nez(t,po,3);trait(t,[(101,108),(107,110),(116,107)],2)
    trait(t,[(126,96),(131,103),(130,111)],2.6,.5,'#8e2a20')
    # la barbe : un seul volume, dont les pointes tombent toutes vers le bas ; la moustache par-dessus
    B='M47 84 C44 104 46 122 50 138 L56 134 L58 154 L68 146 L74 166 L84 156 L96 176 L105 157 L116 164 L121 147 L132 150 L134 134 L141 130 C144 114 142 100 139 84 L132 106 L60 110 Z'
    forme(t,B,ba[0],('M40 80 L58 92 C58 112 66 124 78 128 C70 138 74 152 80 172 L40 170 Z',ba[1]),('M112 130 C120 134 118 148 114 168 L122 168 L128 134 Z',ba[1]),('M126 108 L144 88 L144 128 L134 134 C137 124 134 114 126 108 Z',ba[2]),w=2.3)
    for p in([(60,124),(63,136),(68,146)],[(78,132),(78,144),(84,156)],[(94,136),(92,150),(96,166)],[(108,134),(109,146),(105,157)],[(124,128),(125,138),(121,147)]):trait(t,p,2,.6)
    for p in([(86,134),(86,146),(90,158)],[(101,134),(101,148),(99,160)],[(116,132),(117,142),(114,154)]):trait(t,p,2.2,.4,ba[2])
    t.f('M50 84 C52 100 58 110 74 112 L118 114 C130 112 136 102 138 86 L141 104 L132 124 L60 126 L48 106 Z',ba[0],None);t.f('M48 84 L55 88 C56 104 64 116 78 124 L60 128 L48 108 Z',ba[1],None);trait(t,[(50,84),(54,100),(66,111)],2.2);trait(t,[(138,86),(134,100),(124,111)],2.2)
    sourire(t,[(88,120),(98,121),(110,121),(121,117)],[(121,117),(118,124),(107,127.5),(96,127),(88,120)],9,langue=None)
    for d,o,l in(('M107 109 C97 104 82 108 74 117 C70 122 64 122 60 119 C64 130 76 132 86 126 C96 121 104 120 108 117 Z','M108 117 C98 118 84 124 76 125 C68 126 63 123 60 119 L58 134 L90 132 L109 121 Z','M102 109 C92 108 84 112 79 118 C87 114 95 112 103 112 Z'),('M107 109 C116 104 128 107 133 113 C137 117 141 116 143 112 C143 122 134 127 126 123 C118 119 112 119 108 117 Z','M108 117 C116 117 124 121 131 121 C137 120 141 117 143 112 L146 126 L128 130 L108 121 Z','M112 109 C119 107 126 109 130 113 C124 111 118 111 113 112 Z')):forme(t,d,ba[0],(o,ba[1]),(l,ba[2]),w=2)
    # casque : une bombe ronde, une crête qui court d'avant en arrière, un bord qui descend sur la nuque et fait visière devant
    forme(t,'M42 62 C38 24 62 6 94 5 C126 5 146 26 145 58 C116 48 70 50 42 62 Z','#5e92be',('M36 66 C32 26 54 6 80 5 C62 18 56 38 58 60 Z','#2c4e78'),('M116 6 C144 16 150 38 147 60 L139 57 C140 36 132 18 112 8 Z','#b4e0f6'),w=2.4)
    trait(t,[(78,14),(70,28),(68,42)],3,.5,'#a4d0ec')
    # le cimier : la ligne du milieu du crâne, tournée comme le visage. Il part au-dessus de l'étoile, monte vers nous et passe derrière le sommet.
    mil=lambda a,r,dx=0:(94+r*.36*math.cos(math.radians(a))+dx,59-r*math.sin(math.radians(a)))
    av,ar=range(40,95,6),range(94,38,-6)
    forme(t,chem(lisse([mil(36,53,-3)]+[mil(a,52.5,-7.5) for a in av]+[mil(a,56,5) for a in ar]+[mil(36,54,3)])),'#3c6694',w=2)
    t.f(chem(lisse([mil(38,55,-2)]+[mil(a,55.5,-3.6) for a in av]+[mil(a,55.5,4.2) for a in ar]+[mil(38,55,2)])),'#8cc0e4',None)
    trait(t,[mil(44,55,2),mil(66,55.5,2.4),mil(86,55,2)],2.2,.5,'#d4f0ff');trait(t,[mil(42,56,-3.4),mil(66,55.5,-4),mil(90,55,-3.6)],1.3,.5)
    forme(t,'M30 74 C32 62 58 50 96 50 C132 50 154 56 162 68 C160 73 156 74 150 72 C122 62 72 64 40 80 C34 81 30 79 30 74 Z','#4a7cac',('M28 76 C34 62 52 56 70 54 L64 68 L38 82 Z','#24446c'),('M112 54 C134 55 152 60 159 68 C144 62 126 59 110 58 Z','#a4d0ec'),w=2.4)
    S=[(109+(9.5 if i%2==0 else 4.2)*math.sin(i*math.pi/5),37-(9.5 if i%2==0 else 4.2)*math.cos(i*math.pi/5)) for i in range(10)];forme(t,chem(S),'#ffd45a',(chem([S[0],(109,37),S[5],S[6],S[7],S[8],S[9]]),'#d8962a'),w=1.8)

# --- les habits : des pièces cousues (col, revers, sangle, boutons) et des plis à la plume, au même niveau que les visages
def bouton(t,x,y,r=3.6):
    c=lambda a,b,q:chem([(a+q*math.cos(i*math.pi/8),b+q*math.sin(i*math.pi/8)) for i in range(16)]);forme(t,c(x,y,r),'#e8ae3a',(c(x-1.2,y+1.4,r),'#9a6420'),(c(x+.6,y-.9,r*.45),'#fff4b8'),w=1.4)
def sangle(t,p,col,omb,lum,l=13,boucle=None):
    (x,y),(u,v)=p;m=math.hypot(u-x,v-y);n=(-(v-y)/m*l/2,(u-x)/m*l/2);q=lambda k,e:(x+(u-x)*k+n[0]*e,y+(v-y)*k+n[1]*e)
    forme(t,chem([q(0,1),q(1,1),q(1,-1),q(0,-1)]),col,(chem([q(0,1),q(1,1),q(1,.25),q(0,.25)]),omb),w=2);t.l('M'+' L'.join('%.1f %.1f'%q(k,-.6) for k in(0,1)),lum,1.3)
    for k in range(1,int(m/7)):t.l('M%.1f %.1f L%.1f %.1f'%(*q((k*7)/m,.62),*q((k*7+3)/m,.62)),lum,.9)
    if boucle:a,b=boucle;forme(t,chem([q(a,1.5),q(b,1.5),q(b,-1.5),q(a,-1.5)]),'#f0c04a',(chem([q(a,1.5),q(b,1.5),q(b,.4),q(a,.4)]),'#a8702a'),w=1.8);d=(b-a)*.28;forme(t,chem([q(a+d,.85),q(b-d,.85),q(b-d,-.85),q(a+d,-.85)]),omb,w=1.3)
def echarpe(t):
    ro,om,cl='#e03a28','#8c1826','#ff7a50'
    # le pan qui pend, puis le tour du bas, puis le tour du haut qui mange le menton
    forme(t,'M46 158 C40 174 40 192 44 210 L52 204 L58 212 L64 203 L72 208 C70 190 72 174 78 164 Z',ro,('M40 156 L56 158 C50 176 50 194 54 214 L38 214 Z',om),w=2.2);trait(t,[(62,170),(58,186),(60,202)],1.8)
    forme(t,'M30 150 C46 138 128 138 146 146 C152 160 140 174 118 178 C92 184 60 182 42 174 C32 168 28 160 30 150 Z',ro,('M26 146 L52 146 C46 160 56 174 72 184 L28 182 Z',om),('M58 170 C84 178 116 174 144 160 L146 176 L60 188 Z',om),w=2.3)
    forme(t,'M36 142 C52 124 72 132 92 134 C112 136 126 130 134 126 C146 134 148 148 136 156 C112 168 66 168 44 160 C34 154 32 148 36 142 Z',ro,('M30 138 L52 128 C48 142 54 156 66 168 L30 164 Z',om),('M120 132 L134 124 L150 142 L138 158 C140 148 132 138 120 132 Z',cl),w=2.3)
    for p,w in(([(48,148),(74,157),(104,155),(130,144)],2.6),([(60,140),(82,146),(106,145)],2),([(52,168),(80,174),(112,171)],2),([(116,140),(126,146),(130,153)],1.8)):trait(t,p,w)
    trait(t,[(58,134),(82,139),(106,139)],2.2,.5,cl)
def habit_dynamiteur(t):
    cu,co,cl='#c8762a','#74380f','#f2ae58'
    forme(t,'M-2 216 L8 178 Q16 154 46 146 L70 138 L112 138 L138 146 Q158 154 164 182 L170 216 Z',cu,('M-6 216 L6 160 L48 142 L64 144 C52 164 50 190 58 216 Z',co),('M142 146 L168 172 L174 216 L160 216 C160 188 154 164 142 146 Z',cl),('M104 168 L114 158 C112 180 114 200 118 216 L98 216 C98 198 100 182 104 168 Z',co),w=2.4)
    for p in([(30,172),(24,192),(26,214)],[(42,180),(40,198),(44,214)],[(144,176),(142,194),(148,212)],[(98,170),(97,192),(99,216)]):trait(t,p,2.3,.4)
    # foulard noué, puis col de mouton relevé
    forme(t,'M66 138 C80 148 102 148 114 138 L112 158 L102 164 L106 184 L96 178 L90 188 L88 166 L70 158 Z','#e0402c',('M62 138 L82 144 C80 156 86 170 90 190 L68 164 Z','#8c1826'),w=2);trait(t,[(76,150),(90,158),(106,152)],2);trait(t,[(95,162),(96,172)],1.8)
    for d,o in((((70,130),(58,134),(46,142),(40,152),(48,164),(60,170),(72,176),(80,166),(72,152)),'g'),(((112,130),(124,134),(136,142),(142,152),(134,164),(124,170),(112,178),(106,166),(112,150)),'d')):
        q=[(x+2*math.sin(i*2.3),y+2*math.cos(i*2.9)) for i,(x,y) in enumerate(lisse(list(d)+[d[0]],5))];forme(t,chem(q),'#f2e4c2',(chem([(x-6,y+8) for x,y in q]),'#b09a70') if o=='g' else (chem([(x-4,y+9) for x,y in q]),'#d2be94'),w=2.2)
        for i in range(4,len(d)*5-4,6):x,y=q[i];cx,cy=sum(a for a,_ in q)/len(q),sum(b for _,b in q)/len(q);x,y=x+(cx-x)*.38,y+(cy-y)*.38;trait(t,[(x-2.5,y),(x,y-2),(x+2.5,y)],1.4,.5,'#8a744c')
    sangle(t,((36,158),(120,226)),'#6e4626','#3c2414','#b07a48',18)
    for i in range(5):
        x,y=50+i*14.5,164+i*11.7;a=.68;P=lambda u,v:(x+u*math.cos(a+1.57)-v*math.sin(a+1.57),y+u*math.sin(a+1.57)+v*math.cos(a+1.57))
        forme(t,chem([P(-13,-5),P(12,-5),P(12,5),P(-13,5)]),'#e03a28',(chem([P(-14,1),P(13,1),P(13,6),P(-14,6)]),'#8c1826'),(chem([P(-13,-4),P(12,-4),P(12,-2.4),P(-13,-2.4)]),'#ff8a62'),w=1.8);forme(t,chem([P(-3,-5.4),P(3,-5.4),P(3,5.4),P(-3,5.4)]),'#efe0b8',w=1.3);trait(t,[P(-13,0),P(-18,-3),P(-20,2)],2)
def habit_infirmiere(t):
    bl,bo,bc='#2c68ba','#143566','#6caaf0'
    forme(t,'M58 216 L62 158 L84 142 L110 142 L126 158 L134 216 Z','#fbfdff',('M56 216 L60 156 L84 142 C78 166 78 192 84 216 Z','#b4c2de'),w=2.2)
    trait(t,[(74,190),(82,196),(92,197)],1.8);trait(t,[(122,186),(114,194),(106,197)],1.8);trait(t,[(70,204),(76,212)],1.8);t.l('M68 168 C84 176 108 176 124 166','#8a9cc4',1.4)
    forme(t,'M96 210 L84 197 Q79 189 86 184.5 Q93 182 96.5 189 Q100 181.5 107 184.5 Q114 189 109 197 Z','#e4382c',('M80 186 L88 183 L92 200 L97 212 L82 198 Z','#96202a'),w=1.8);t.f('M100 187 L105 186 L105 190 L101 191 Z','#ffb8a4',None)
    # la cape bleue, ouverte, retenue par une agrafe
    for d,o in(('M-2 216 L6 180 Q16 154 48 146 L72 138 L88 150 C74 166 66 190 64 216 Z','g'),('M112 138 L138 146 Q160 156 168 182 L174 216 L130 216 C128 190 122 168 106 150 Z','d')):
        forme(t,d,bl,('M-6 216 L4 164 L50 142 C38 166 34 192 40 216 Z',bo) if o=='g' else ('M104 148 L116 146 C130 168 136 192 138 216 L126 216 Z',bo),('M72 140 L88 150 C76 166 70 190 68 216 L60 216 C60 188 64 164 72 150 Z','#e4382c') if o=='g' else ('M146 148 L170 174 L178 216 L164 216 C164 190 158 166 146 148 Z',bc),w=2.4)
    for p in([(34,166),(26,190),(28,214)],[(54,164),(46,190),(48,214)],[(142,170),(146,194),(152,214)],[(128,166),(136,192),(140,214)]):trait(t,p,2.3,.35)
    forme(t,'M66 146 L72 132 C84 142 100 142 112 132 L120 146 L104 158 L93 148 L82 159 Z','#ffffff',('M62 146 L72 130 L84 140 L80 160 Z','#b4c2de'),w=2);trait(t,[(93,148),(93,141)],1.8);bouton(t,93,152,4.6)
def habit_costaud(t):
    bl,bo,bc='#7ab2d6','#386892','#c4e8f8'
    forme(t,'M-14 216 L-8 172 Q0 142 40 134 L66 126 L122 126 L148 134 Q176 142 182 176 L188 216 Z',bl,('M-14 216 L-14 156 L40 130 L58 132 C40 156 36 188 44 216 Z',bo),('M154 136 L184 166 L192 216 L178 216 C178 186 170 156 154 136 Z',bc),('M110 170 L122 158 C118 180 120 200 124 216 L104 216 C104 198 106 184 110 170 Z',bo),w=2.5)
    for p in([(22,160),(12,184),(14,212)],[(36,172),(30,194),(34,214)],[(152,164),(150,188),(156,212)],[(140,172),(136,192),(140,214)],[(166,166),(168,186),(174,206)]):trait(t,p,2.5,.35)
    trait(t,[(102,172),(100,194),(102,216)],2.4,.5,E,.5)
    for y in(186,204):bouton(t,92,y,4.2);bouton(t,116,y-2,4.2)
    sangle(t,((2,146),(66,226)),'#7a4c2a','#44260f','#c08a58',17,(.52,.68))
    # large col rabattu
    for d,o in(('M60 120 C48 126 38 138 32 154 L62 172 L92 176 L74 142 Z','g'),('M126 118 C138 126 148 138 152 152 L128 170 L98 176 L112 142 Z','d')):forme(t,d,'#5a94be',('M28 150 L36 142 L66 158 L94 176 L60 178 L28 160 Z','#2c5880') if o=='g' else ('M94 178 L126 160 L154 146 L156 156 L128 176 Z','#386892'),w=2.3)
    trait(t,[(38,150),(62,164),(84,170)],1.6,.5,bc);trait(t,[(146,148),(126,162),(106,170)],1.6,.5,bc)
