# Les quatre forts et le fourneau de l'usine (0.47.0, demandes de Jérôme : chaque fort le sien, le dernier épique ; un fourneau détaillé et réaliste).
# Chacun est une carte de hauteurs : un plan au sol, une hauteur et une matière par case, vus de trois quarts comme le terrain. Appelé par make_debout.py.
import math,random
from PIL import Image
from debout_outils import INK,rgb,cerne
N=96                                                # la demi-taille du plan, en pixels ; le centre du fort est en (0, 0)
R_=random.Random(9); BR_=[[R_.random() for _ in range(64)] for _ in range(64)]
def br(x,y): return BR_[int(y)&63][int(x)&63]
def on(x,y,e):
    x/=e;y/=e;i,j=math.floor(x),math.floor(y);u,v=x-i,y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
    return (br(i,j)*(1-u)+br(i+1,j)*u)*(1-v)+(br(i,j+1)*(1-u)+br(i+1,j+1)*u)*v
# du sombre au clair
P={'pierre':['#3c4454','#5a6474','#7c8794','#9ca6b0','#bcc4ca','#dce2e6'],'brique':['#4a2424','#6e3630','#92503e','#b06a4e','#c8886a','#dca888'],'beton':['#4a423a','#6a6056','#8a7f72','#a89c8c','#c4b8a6','#dcd2c0'],'noire':['#2c2a3c','#454358','#626074','#807e90','#a2a0ac','#c6c4ca'],
 'bois':['#38241a','#573a26','#7a5434','#9c7046','#bc8f5c','#d8b480'],'ecorce':['#2e2220','#4a3630','#665044','#826a58','#a08872','#bea88e'],'terre':['#3a2a20','#54402e','#6e563c','#8a6e4e','#a48866','#bca280'],'neige':['#8a9cb8','#aabbd2','#c8d6e6','#e0eaf4','#f2f7fc','#ffffff'],
 'acier':['#232a36','#3a4454','#566474','#768692','#9cacb4','#ccd8da'],'tuile':['#3a1c24','#5c2830','#823a3a','#a4524a','#c0705e','#d89680'],'ardoise':['#1e2434','#2e3850','#44526e','#5e6e8a','#8090a8','#a8b6c8'],'mousse':['#2c3a28','#40543a','#58704c','#748c60','#94a87c','#b4c49c'],
 'noir':['#0c0a14','#120e1a','#181422','#1e1a2a','#262234','#302c40'],'feu':['#c8381c','#f0641e','#ff9a2a','#ffc848','#ffe88a','#fffbe0'],'toile':['#8a1a24','#b82830','#d8403c','#e86a5a','#f0988a','#f8c8bc'],'or':['#8a5a14','#b88020','#dca42c','#f4c848','#ffe48a','#fff6c8']}
PC={k:[rgb(c) for c in l] for k,l in P.items()}
def t_(m,v): l=PC[m]; return l[max(0,min(5,int(v)))]
class Plan:
    def __init__(s,n=N,mur=None): s.n=n; s.z={}; s.mur=mur   # mur : ce qu'on voit sous un toit qui déborde
    # chaque case : hauteur, matière du dessus, matière de la face, pente gauche-droite, repère le long du mur, sol (la hauteur où commence la matière), pièce
    def met(s,x,y,z,top,face=None,nx=0,u=None,sol=0,p=None,force=0):
        k=(x,y); a=s.z.get(k)
        if a and a[0]>z and not force: return
        s.z[k]=(z,top,face or top,nx,x if u is None else u,sol,p)
    def boite(s,x0,x1,y0,y1,z,top,face=None,**k):
        for y in range(round(y0),round(y1)+1):
            for x in range(round(x0),round(x1)+1): s.met(x,y,z,top,face,**k)
    def rond(s,cx,cy,r,z,top,face=None,**k):
        for y in range(int(cy-r)-1,int(cy+r)+2):
            for x in range(int(cx-r)-1,int(cx+r)+2):
                d=math.hypot(x-cx,y-cy)
                if d<=r+.3: s.met(x,y,z,top,face,nx=(x-cx)/r,u=round(math.asin(max(-1,min(1,(x-cx)/r)))*r),**k)
    def cone(s,cx,cy,r,z0,z1,m,**k):
        for y in range(int(cy-r)-1,int(cy+r)+2):
            for x in range(int(cx-r)-1,int(cx+r)+2):
                d=math.hypot(x-cx,y-cy)
                if d<=r+.3: s.met(x,y,z0+(z1-z0)*(1-min(1,d/r)),'='+m,m,nx=(x-cx)/r,sol=z0,**k)
    def dome(s,cx,cy,r,z0,h,m,**k):
        for y in range(int(cy-r)-1,int(cy+r)+2):
            for x in range(int(cx-r)-1,int(cx+r)+2):
                d=math.hypot(x-cx,y-cy)/r
                if d<=1.02: s.met(x,y,z0+h*math.sqrt(max(0,1-d*d)),'*'+m,(lambda u,q,zt,nx,X,Y:t_(m,3-nx*2.1-max(0,3-q)*.4+(br(X,Y)-.5)*.5)),nx=(x-cx)/r,sol=z0,**k)
    def creneaux(s,cx,cy,r,z,h,top,face,n):         # une couronne crénelée au bord d'une tour ronde
        for y in range(int(cy-r)-1,int(cy+r)+2):
            for x in range(int(cx-r)-1,int(cx+r)+2):
                d=math.hypot(x-cx,y-cy)
                if r-3<d<=r+.3: s.met(x,y,z+(h if math.floor(math.atan2(y-cy,x-cx)/6.2832*n*2+.5)&1 else h*.35),top,face,nx=(x-cx)/r,u=round(math.asin(max(-1,min(1,(x-cx)/r)))*r))
# la matière, vue de dessus puis de face. L : la lumière, du haut à gauche
def dessus_(m,x,y,z,L,zz):
    if m[0]=='*': m=m[1:]; return t_(m,2.6+L*2.6+(br(x,y)-.5)*.5)
    if m[0]=='=':                                    # un toit : des rangs de tuiles
        m=m[1:]; r=int(z*1.0)%4; return t_(m,2.5+L*2.1-(1.1 if r==0 else 0)+(br(x//3+int(z)//4*7,int(z)//4)-.5)*1.1)
    n=on(x,y,7)-.5; v=3.3+L*1.5+n*1.6+(br(x,y)-.5)*.7
    if m in('pierre','noire'): v-=1.1 if (y//6*3+x)%11==0 or y%6==0 else 0
    if m=='bois': v+=(-1 if x%4==0 else .3)
    if m=='bois_h': m='bois'; v+=(-1 if y%4==0 else .3)
    if m=='pieu': return t_('bois',4.6 if (x+y)&1 else 3.6)
    if m=='beton': v=3.6+L*1.2+n*1.5-(1.2 if x%17==0 or y%17==0 else 0)
    if m=='neige': v=4.2+L*1.6+n*1.4
    if m=='gravier': m='terre'; v=2.6+n*2+(br(x,y)-.5)*2
    if m=='dalle': m='noire'; v=2.4+n*1.4-(1 if (x+(y//8&1)*6)%12==0 or y%8==0 else 0)
    if m=='feu': return t_('feu',3+br(x,y)*2.6)
    return t_(m,v)
def face_(m,u,h,zt,nx,x,y):                          # h : la hauteur au-dessus du sol ; zt : le haut du mur
    L=-nx*1.5-.35; n=on(u+40,h,6)-.5; haut=zt-h<1.2; b=br(u,h)-.5
    bas=max(0,3-h)*.45
    if m in('pierre','noire'):
        r=int(h)//4; j=int(h)%4==0 or (u+(r&1)*4+int(br(r,3)*3))%8==0; bl=br((u+(r&1)*4)//8+r*5,r)-.5
        v=2.7+L*1.2+bl*1.5+n*.9-(1.25 if j else 0)-bas+(1.4 if haut else 0)
        if m=='pierre' and int(h) in(9,10) : return t_('brique',2.4+L+bl)      # le cordon de brique
        return t_(m,v)
    if m=='brique': r=int(h)//3; j=int(h)%3==0 or (u+(r&1)*3)%6==0; return t_(m,2.6+L*1.2+(br((u+(r&1)*3)//6,r)-.5)*1.7-(1.3 if j else 0)-bas+(1.2 if haut else 0))
    if m=='beton':
        v=2.9+L*1.3+n*1.4+b*.4-(1 if int(h)%9==0 else 0)-bas+(1.5 if haut else 0)
        if br(u//2,7)>.86 and h<zt*.8: v-=.9                                    # les coulures de rouille et d'eau
        return t_('tuile',2) if br(u//2,11)>.95 and zt-h<7 else t_(m,v)
    if m=='rondins':                                 # des troncs debout, l'un contre l'autre
        k=u%5; v=[1.2,3.2,3.9,2.7,1.6][k]+L*.7+(br(u//5,int(h)//3)-.5)*1.1-bas; return t_('bois' if br(u//5,2)>.3 else 'ecorce',v+(.8 if haut else 0))
    if m=='couche':                                  # des troncs couchés
        k=int(h)%5; return t_('bois',[1,2.3,3.6,4.1,3][k]+L*.8+(br(u//9,int(h)//5)-.5)*1.1)
    if m=='porte':                                   # une voûte noire, sa herse levée
        return None
    if m=='feu': return t_('feu',2.4+b*3)
    if m=='terre': return t_('terre',2.4+L+n*2+b-bas)
    return t_(m,2.6+L*1.5+n*1.1+b*.3+(1.3 if haut else 0)-bas*.5-(0 if m!='acier' or u%7 else 1))
def rendre(p,pieces,marge=100):
    n=p.n; W=2*n; H=2*n+marge; img={}; der={}
    g=lambda x,y:p.z.get((x,y))
    for x in range(-n,n):
        for y in range(-n,n):
            c=g(x,y)
            if not c: continue
            z,top,face,nx,u,sol,pc=c; zi=round(z); q=pieces(x,y,z,pc); z_=lambda a,b:(g(a,b) or (0,))[0]
            gx=max(-3,min(3,z_(x+1,y)-z_(x-1,y))); gy=max(-3,min(3,z_(x,y+1)-z_(x,y-1)))
            L=(gx*.5+gy*.42)*.42
            if z<1: # l'ombre portée des murs
                o=0
                for k in range(1,26):
                    if z_(x-k,y-round(k*.5))>k*1.15+1: o=1; break
                L=-1.15 if o else 0
            col=dessus_(top,x,y,z,L,z) if not callable(top) else top(x,y,z,L)
            Y=y+n-zi+marge; k=(x+n,Y); a=der.get(k)
            if col: img[k]=(col,q); der[k]=(y,z)
            # le trait d'encre là où quelque chose de haut passe devant
            if a and y-a[0]>5 and z>2 and z_(x,y-1)<z-2: img[k]=(rgb('#22121a'),q)
            zb=(g(x,y+1) or (0,))[0]; f=max(0,zi-round(zb))
            for s in range(1,f+1):
                h=zi-s-sol; fa=face; zt=zi-sol
                if h<0: fa=p.mur; h=zi-s; zt=sol
                col=None if fa is None else fa(u,h,zt,nx,x,y) if callable(fa) else face_(fa,u,max(0,h),zt,nx,x,y)
                if col: img[(x+n,Y+s)]=(col,q); der[(x+n,Y+s)]=(y,zi-s)
    return img,W,H
def decouper(img,W,H,n,marge,noms):                 # une image par pièce ; le trait d'encre va à la pièce qu'il cerne
    tout=Image.new('RGBA',(W+4,H+4),(0,0,0,0)); px=tout.load()
    for (x,y),(c,q) in img.items():
        if q!='sol': px[x+2,y+2]=c if len(c)==4 else (*c,255)
    ce=cerne(tout).load(); out={}
    for nm in noms: out[nm]=Image.new('RGBA',(W+4,H+4),(0,0,0,0))
    ac={k:v.load() for k,v in out.items()}; hauts={k:q for k,(c,q) in img.items() if q!='sol'}
    for (x,y),(c,q) in img.items(): ac[q][x+2,y+2]=c
    for y in range(H+4):
        for x in range(W+4):
            if ce[x,y][3] and not px[x,y][3]:
                for a,b in((0,1),(0,-1),(1,0),(-1,0)):
                    q=hauts.get((x-2+a,y-2+b))
                    if q: ac[q][x,y]=INK; break
    return {k:(v,n+2,n+2+marge) for k,v in out.items()}
def quart(x,y,z,p):
    if p: return p
    if z<1: return 'sol'
    return ('h' if y<0 else 'b')+('g' if x<0 else 'd')
NOMS=('sol','hg','hd','bg','bd','c')
def lueur(c1='#ff9a2a',c2='#ffe08a'): return rgb(c1),rgb(c2)
# Le terrain garde dessous le carré d'avant (murs et fossé, ce sont eux que l'ennemi contourne) : le glacis le couvre en entier, d'un bord irrégulier
def glacis(x,y): return max(abs(x)-75,abs(y)-79)+max(0,(abs(x)+abs(y)-138)*.35)<on(x+30,y,9)*7+on(x,y,3)*3-1
# ---- la redoute : un fortin de rondins et de terre
def redoute():
    def mur(u,h,zt,nx,x,y):
        if y<12 and abs(x)<14: return None if abs(x)>9 else (lueur()[1] if h>38 else lueur()[0]) if 35<h<43 and x%6>1 else t_('noir',3) if h>44 else face_('rondins',x,h,48,0,x,y)
        return None if abs(x)>23 else t_('noir',2) if h>17 else bl(x,h,20,0,x,y)
    p=Plan(mur=mur); s=lambda x,y:(abs(x/64)**3.4+abs(y/68)**3.4)**(1/3.4)
    for y in range(-88,88):
        for x in range(-86,86):
            d=(s(x,y)-1)*64; g=abs(x)<11 or abs(y)<11
            if glacis(x,y) or d<14: p.met(x,y,0,'gravier' if on(x,y,8)<.6 or d<0 else 'mousse')
            if g: continue
            if 0<=d<3.4: h=15+((x//5*7+y//5*3)%4); p.met(x,y,h,'pieu','rondins',nx=x/90,u=x if abs(y)>abs(x)*.8 else y)
            elif -8<d<0: p.met(x,y,6,'bois_h' if abs(y)>abs(x) else 'bois','couche')
            elif 3.4<=d<11: p.met(x,y,max(0,8-(d-3.4)*1.05)+on(x,y,4)*1.4,'mousse' if on(x,y,8)>.42 else 'terre','terre')
    for a,b in((-14,1),(12,1)):                      # les portiques des quatre portes
        for t in(-67,66): p.boite(a,a+3,t-2,t+2,25,'pieu','rondins'); 
        for t in(-63,62): p.boite(t-2,t+2,a,a+3,25,'pieu','rondins')
    def bl(u,h,zt,nx,x,y):                           # le blockhaus : troncs couchés, une porte, deux meurtrières éclairées
        if abs(x)<5 and h<15: return rgb('#120e1a') if abs(x)<4 and h<14 else rgb('#573a26')
        if abs(abs(x)-14)<4 and 9<h<14: return lueur()[1 if h>11 and abs(abs(x)-14)<2 else 0]
        return face_('couche',u,h,zt,nx,x,y)
    p.boite(-23,23,-17,15,20,'bois','couche',p='c')
    for y in range(-17,16):
        for x in range(-23,24): p.z[(x,y)]=(20,'bois',bl,0,x,0,'c')
    for y in range(-21,20):                          # le toit de planches à deux pentes, moussu
        for x in range(-26,27): p.met(x,y,21+(20-abs(y+1))*.5,(lambda X,Y,z,L:t_('mousse' if on(X,Y,7)>.6 else 'bois',2.4+L*2+(-1 if X%5==0 else br(X//5,Y//9)*1.4))),'bois',p='c',sol=18)
    p.boite(-9,9,-16,2,47,'bois','rondins',p='c')      # la tour de guet, sa lanterne et son toit pointu
    for y in range(-16,3):
        for x in range(-9,10): p.z[(x,y)]=(47,'bois','rondins',0,x,0,'c')
    for y in range(-20,7):
        for x in range(-13,14): p.met(x,y,48+(13-max(abs(x),abs(y+7)))*1.35,(lambda X,Y,z,L:t_('ardoise',2.5+L*2.4-(1 if int(z)%3==0 else 0)+br(X//3,int(z)//3)*.9)),'ardoise',p='c',sol=46)
    for x,y in((-34,34),(36,-36),(-40,-34)): p.rond(x,y,4,9,'bois','couche'); 
    p.boite(28,40,30,38,7,'bois_h','couche'); p.boite(30,38,31,37,12,'bois_h','couche')
    return p
# ---- le fort : une étoile à quatre bastions, pierre claire, brique et neige
def fort():
    p=Plan(mur='pierre'); B=[(sx*61,sy*61) for sx in(-1,1) for sy in(-1,1)]
    def dans(x,y,m=0):                               # le corps de place et ses bastions en pointe
        if max(abs(x)-60,abs(y)-60)<=m: return 1
        for sx,sy in((-1,-1),(-1,1),(1,-1),(1,1)):
            u,v=(x*sx-38),(y*sy-38); a,b=(u+v)/2,abs(u-v)/2
            if u>-14 and v>-14 and a<=40+m and b<=min(16+m,(41+m-a)*1.05): return 1
        return 0
    for y in range(-94,94):
        for x in range(-94,94):
            if dans(x,y,3+on(x,y,8)*6) or glacis(x,y): p.met(x,y,0,'neige' if on(x,y,6)*.6+on(x,y,13)*.4>.36 else 'gravier')
            if (abs(x)<13 or abs(y)<13) or not dans(x,y): continue
            bord=not dans(x,y,-3); mur=not dans(x,y,-13) or min(abs(x),abs(y))>44
            if not mur: continue
            cr=(x+y if abs(abs(x)-abs(y))<30 and max(abs(x),abs(y))>58 else x if abs(y)>abs(x) else y)%9
            nx=(.55 if x>0 else -.55) if abs(x)>42 and abs(y)>62 else 0
            if bord: p.met(x,y,18 if cr<6 else 14,'neige','pierre',nx=nx,u=x)
            else: p.met(x,y,13,'neige' if on(x,y,6)>.36 else 'pierre','pierre',u=x)
    for sx in(-1,1):
        for sy in(-1,1):                             # une échauguette à la pointe de chaque bastion
            x,y=sx*70,sy*70; p.rond(x,y,7,27,'pierre','pierre'); p.cone(x,y,8.5,27,41,'ardoise'); p.boite(x,x,y,y,45,'or')
    for a in(-17,14):                                # les piles des portes, coiffées de boules
        for t in(-60,60): p.boite(a,a+4,t-3,t+3,22,'neige','pierre'); p.dome(a+2,t,2.6,22,5,'pierre'); p.boite(t-3,t+3,a,a+4,22,'neige','pierre'); p.dome(t,a+2,2.6,22,5,'pierre')
    def cas(u,h,zt,nx,x,y):                          # les casernes voûtées, contre le mur du fond
        k=(abs(x)-24)%14-7
        if abs(k)<4.5 and h<8+math.sqrt(max(0,20-k*k))*.9: return rgb('#ffb04a') if abs(k)<2.5 and 5<h<10 and int(abs(x)-24)//14==1 else rgb('#1c1822')
        return face_('brique',u,h,zt,nx,x,y)
    for y in range(-48,-32):
        for x in list(range(-46,-15))+list(range(16,47)): p.met(x,y,19+(8-abs(y+40))*.5,'neige',cas)
    return p
# ---- les casemates : du béton bas et épais, des coupoles d'acier, des fentes rouges
def casemates():
    p=Plan(); oc=lambda x,y:max(abs(x),abs(y),(abs(x)+abs(y))*.74)
    for y in range(-90,90):
        for x in range(-90,90):
            d=oc(x,y)
            if d<70 or glacis(x,y): p.met(x,y,0,'gravier' if d>60 or on(x,y,7)>.62 else 'beton')
            if abs(x)<13 or abs(y)<13: continue
            if 50<d<=66: p.met(x,y,11 if d<62 else 11-(d-62)*1.6,'beton','beton',nx=(.5 if x>0 else -.5) if abs(x)>30 and abs(y)>30 else 0)
    def fente(u,h,zt,nx,x,y):
        if 6<h<11 and abs(nx)<.86: return rgb('#22121a') if h in(7,10) and 0 else rgb('#ffd870') if h==9 and abs(nx)<.5 else rgb('#ff6a20')
        if h in(6,11) and abs(nx)<.9: return t_('beton',0)
        return face_('beton',u,h,zt,nx,x,y)
    for sx in(-1,1):
        for sy in(-1,1):
            cx,cy=sx*49,sy*49; p.rond(cx,cy,23,15,'beton',fente); p.rond(cx,cy,18,19,'beton','beton'); p.rond(cx,cy,11.5,21,'acier','acier'); p.dome(cx,cy,10,21,9,'acier')
            for k in range(8): a=k*.785+.4; p.boite(round(cx+math.cos(a)*14.5),round(cx+math.cos(a)*14.5)+1,round(cy+math.sin(a)*14.5),round(cy+math.sin(a)*14.5)+1,20,'acier')
            for k in range(16):                      # le canon court qui sort de la coupole
                x=round(cx+sx*(6+k)); 
                if sx<0 or 1: p.boite(x,x,cy-1,cy+1,25,'acier','acier',sol=21)
    for a in(-19,14):
        for t in(-60,60): p.boite(a,a+5,t-6,t+6,17,'beton','beton'); p.boite(t-6,t+6,a,a+5,17,'beton','beton')
    def poste(u,h,zt,nx,x,y):
        if abs(x)<5 and h<13: return rgb('#120e1a')
        if 9<h<14 and 9<abs(x)<22: return rgb('#ffd870') if h==12 else rgb('#ff6a20')
        return face_('beton',u,h,zt,nx,x,y)
    for y in range(-19,18):
        for x in range(-28,29):
            if abs(x)+abs(y)<40: p.met(x,y,18,'beton',poste,nx=(.6 if x>0 else -.6) if abs(x)>22 else 0,p='c')
    p.rond(0,-2,16,24,'beton','beton',p='c'); p.dome(0,-2,13,24,13,'acier',p='c')
    for k in range(-1,2,2): p.boite(k*5-1,k*5+1,8,25,29,'acier','acier',p='c',sol=25)     # deux canons jumelés, vers nous
    return p
# ---- la dernière crête : une citadelle de pierre sombre, deux enceintes, quatre grosses tours à feu, un donjon
def crete():
    p=Plan(mur='noire'); oc=lambda x,y:max(abs(x),abs(y))
    def rempart(x,y,d,r,ep,h,cr):
        if r-ep<d<=r: p.met(x,y,(h+5 if ((x if abs(y)>abs(x) else y)//4)&1 else h+2) if d>r-3 else h,'noire','noire',u=x)
    for y in range(-92,92):
        for x in range(-92,92):
            d=oc(x,y)
            if d<72 or glacis(x,y): p.met(x,y,0,'dalle' if d<64 else 'gravier')
            if abs(x)<13 or abs(y)<13: continue
            rempart(x,y,d,66,11,19,4); rempart(x,y,d,41,8,27,4)
            if d<=70 and d>66 and ((x if abs(y)>abs(x) else y)%13)<3: p.met(x,y,14-(d-66)*2,'noire','noire')     # les contreforts
    def tour(u,h,zt,nx,x,y):
        if abs(u)<2 and (12<h<19 or 26<h<33): return rgb('#ffd870') if u==0 else rgb('#ff7a22')
        if abs(nx)<.36 and zt-26<h<zt-9 and y>0: return t_('toile',(1.2 if abs(nx)>.28 else 2.6)-(1 if h<zt-23 else 0)) if not(abs(nx)<.1 and zt-20<h<zt-13) else rgb('#ffe48a')
        return face_('noire',u,h,zt,nx,x,y)
    for sx in(-1,1):
        for sy in(-1,1):
            cx,cy=sx*62,sy*60; p.rond(cx,cy,17,8,'noire','noire'); p.rond(cx,cy,14.5,44,'noire',tour); p.creneaux(cx,cy,17,44,7,'noire',tour,9); p.rond(cx,cy,7,47,'acier','acier'); p.rond(cx,cy,5,48,'feu','feu')
            cx,cy=sx*37,sy*35; p.rond(cx,cy,8,36,'noire','noire'); p.cone(cx,cy,10,36,58,'tuile'); p.boite(cx,cx,cy,cy,63,'or')
    def porte(u,h,zt,nx,x,y):                        # la grande porte : une voûte, la herse levée, deux lanternes
        k=abs(x); v=13+math.sqrt(max(0,81-min(81,k*k)))*.75
        if k<9 and h<v: return rgb('#8090a0') if h>v-7 and (x%4==0 or int(h)%4==0) else rgb('#0c0a14') if h>3 else rgb('#2e2c3c')
        if k<11 and h<v+2.4: return t_('noire',4)
        if k in(14,15) and 12<h<17: return rgb('#ffe08a')
        return face_('noire',u,h,zt,nx,x,y)
    for t in(-61,61):
        for y in range(t-7,t+8):
            for x in range(-19,20): p.met(x,y,31+(5 if (abs(x)>15 or abs(y-t)>4) and (x//4)&1 else 0),'noire',porte,force=1)
        for a in(-19,13): p.boite(t-7,t+7,a,a+6,29,'noire','noire')
    def donjon(u,h,zt,nx,x,y):
        k=abs(x)
        if k<5 and h<11+math.sqrt(max(0,25-k*k)): return rgb('#ffb04a') if h<9 and k<3 else rgb('#1c1420')
        for hy in(24,38):
            if hy<h<hy+9 and abs(k-9)<2.2: return rgb('#ffe08a') if h<hy+6 else rgb('#ff8a2a')
        if k<5 and 24<h<60: return t_('toile',2.8-(1.2 if k==4 or h<27 else 0)) if not(k<2 and 40<h<48) else rgb('#ffe48a')     # la bannière
        return face_('noire',u,h,zt,nx,x,y)
    p.boite(-21,21,-19,17,7,'noire','noire',p='c')
    for y in range(-16,14):
        for x in range(-17,18): p.met(x,y,66+(5 if max(abs(x)-14,abs(y+1)-11)>0 and ((x if abs(y+1)>11 else y)//4)&1 else 0),'noire',donjon,p='c')
    for sx in(-1,1):
        for y in(-14,12): p.rond(sx*17,y,5.5,72,'noire','noire',p='c'); p.cone(sx*17,y,7,72,90,'tuile',p='c')
    p.rond(0,-1,9,80,'noire','noire',p='c'); p.creneaux(0,-1,10.5,80,5,'noire','noire',6) 
    for k,c in list(p.z.items()):
        if c[0]>70 and math.hypot(k[0],k[1]+1)<12: p.z[k]=(*c[:6],'c')
    return p
FORTS={'redoute':redoute,'fort':fort,'casemates':casemates,'crete':crete}
# ---- le fourneau : un haut fourneau de brique cerclé de fer, vu de face
def fourneau(etat,f):                               # 0 entier, 1 fendu, 2 détruit
    W,H=112,128; cx,by=54,118; im=Image.new('RGBA',(W,H),(0,0,0,0)); px=im.load(); R=random.Random(4)
    feu=lambda v:rgb(['#3a0e12','#8a1c14','#d8431a','#ff8a24','#ffc848','#fff2a8','#ffffff'][max(0,min(6,int(v)))])
    larg=lambda h:30-1.5*math.sin(min(1,h/26)*1.57) if h<26 else 28.5-(h-26)*.33 if h<58 else 18-(h-58)*.12          # le ventre, puis les épaules, puis le gueulard
    casse=lambda x:26+on(x+50,3,9)*22-abs(x)*.25+(br(x,1)-.5)*5
    rouge=lambda x,h:max(0,1-math.hypot(x*.9,(h-11)*.8)/30)                                                           # la lueur de la bouche sur la brique
    fis=[(9,56,[(0,0),(3,-9),(-1,-17),(5,-26),(2,-34)]),(-15,44,[(0,0),(-3,-8),(1,-15),(-4,-24)]),(-4,68,[(0,0),(4,-6),(1,-13)])]
    def fente(x,h):
        if etat!=1: return 9
        m=9
        for a,b,l in fis:
            for (x0,y0),(x1,y1) in zip(l,l[1:]):
                dx,dy=x1-x0,y1-y0; t=max(0,min(1,((x-a-x0)*dx+(h-b-y0)*dy)/(dx*dx+dy*dy))); m=min(m,math.hypot(x-a-x0-dx*t,h-b-y0-dy*t))
        return m
    def brique(x,h,l):
        u=math.asin(max(-1,min(1,x/l)))*l; r=int(h)//4; j=int(h)%4==0 or int(u+60+(r&1)*4)%8==0; b=br(int(u+60+(r&1)*4)//8+r*3,r)-.5
        v=2.9-(x/l)*1.5-(max(0,abs(x/l)-.75))*3+b*1.7-(1.2 if j else 0)-max(0,h-50)*.035-max(0,3-h)*.4
        c=t_('brique',v); k=rouge(x,h)
        if k>.12: c=tuple(int(a*(1-k*.55)+q*k*.55) for a,q in zip(c,(255,120,40)))+(255,)
        if on(x*1.6,h*.5,8)>.62 and h>30: c=tuple(int(a*.66) for a in c[:3])+(255,)                                   # la suie qui coule
        return tuple(round(a/12)*12 if a<250 else 255 for a in c[:3])+(255,)
    def mets(x,y,c):
        if 0<=x<W and 0<=y<H: px[int(x),int(y)]=c if len(c)==4 else (*c,255)
    # derrière : le gros tuyau à vent, coudé, et le monte-charge à gauche
    if etat<2:
        for t in range(0,64):
            h=8+t; x0=33 if h<56 else 33-(h-56)*.0
            for k in range(-4,5): mets(cx+x0+k,by-h,t_('acier',3.2-k*.55-(1.4 if h%14==0 else 0)))
        for a in range(0,40):
            w=a/40*1.57
            for k in range(-4,5): mets(cx+33-14+math.cos(w)*(14+k),by-72-math.sin(w)*(10+k*.9),t_('acier',3+k*.5))
        for h in range(2,90):                        # le pylône : deux montants, des croisillons, la benne qui monte
            for x in(-44,-34): mets(cx+x,by-h,t_('acier',4)); mets(cx+x+1,by-h,t_('acier',1.5))
            q=h%10; mets(cx-43+q*.9,by-h,t_('acier',2.6)); mets(cx-34-q*.9,by-h,t_('acier',1.8))
        hb=[20,38,56,74][f]
        for y in range(9):
            for x in range(11): mets(cx-44+x,by-hb-y,t_('noir',4) if y>6 and 1<x<9 else t_('or',3-(x>7)*1.4-(y<2)) )
        for k in range(16): mets(cx-34+k,by-86+(k%4==0),t_('acier',3.4)); mets(cx-34+k,by-85,t_('acier',1.4))
    H1=90 if etat<2 else 60
    for h in range(0,H1):
        l=larg(h) if etat<2 or h<58 else 17
        for x in range(-32,33):
            if abs(x)>l: continue
            if etat==2 and h>casse(x):
                continue
            c=brique(x,h,l)
            if etat==2 and h>casse(x)-3: c=t_('brique',4.6-(h%2))
            if h>76: c=t_('acier',3.4-(x/l)*1.8-(1.4 if h in(77,83) else 0)+(.9 if h==89 else 0))               # le gueulard de fer
            d=fente(x,h)
            if d<1: c=feu(4.5+(f+int(h))%2)
            elif d<2: c=feu(2.6)
            mets(cx+x,by-h,c)
    # les cercles de fer et leurs rivets
    for hc in((24,25,26),(42,43,44),(58,59,60,61)):
        for h in hc:
            l=larg(h)+1.4
            for x in range(-33,34):
                if abs(x)>l or etat==2 and h>casse(x)-1: continue
                b=abs(x/l); u=int(math.asin(max(-1,min(1,x/l)))*l+60)
                if etat==1 and hc[0]==42 and 5<x<14: continue
                mets(cx+x,by-h-(round((x-14)*.35) if etat==1 and hc[0]==42 and x>=14 else 0),t_('acier',3.4-(x/l)*1.7-(1.4 if h==hc[0] else 0)+(1.4 if h==hc[1] and u%7==0 else 0)))
    if etat<2:                                       # le plancher du gueulard et sa rambarde, puis la cheminée
        for x in range(-26,27):
            mets(cx+x,by-72,t_('acier',4.2)); mets(cx+x,by-71,t_('acier',2)); mets(cx+x,by-70,t_('acier',.6))
            if abs(x)>17: mets(cx+x,by-79,t_('acier',3.6)); (x%5==0) and [mets(cx+x,by-h,t_('acier',2.6)) for h in range(73,79)]
        for h in range(90,106):
            l=11 if h<102 else 13
            for x in range(-l,l+1): mets(cx+x,by-h,t_('brique' if h<102 else 'acier',3-(x/l)*1.7-(1.1 if h%4==0 else 0)+(1 if h==105 else 0)))
        for x in range(-10,11): mets(cx+x,by-105,feu(1+br(x,f)*2.2) if abs(x)<9 else t_('acier',2)); mets(cx+x,by-104,feu(2+br(x,f+4)*2) if abs(x)<8 else t_('acier',1.4))
    # la bouche : un arc de pierre, la fonte, la grille, le feu
    yb=lambda x:13+math.sqrt(max(0,169-x*x))*.85
    for h in range(0,32):
        for x in range(-20,21):
            if etat==2 and (h>casse(x)-2 or abs(x)>13): continue
            k=yb(x) if abs(x)<=13 else 0
            if abs(x)<=13 and h<k-0:
                bord=abs(x)>11 or h>k-2.2
                if bord: mets(cx+x,by-h,t_('acier',2.2-(x>0)*1)); continue
                fl=9+math.sin(x*.9+f*1.57)*3+br(x//2,f)*7; v=5.6-abs(x)*.16-max(0,h-fl)*.55-(etat==2)*2.6+(br(x,h+f*9)-.5)
                mets(cx+x,by-h,feu(max(.4,v)))
                if etat<2 and (x%6==3) and h<9: mets(cx+x,by-h,t_('noir',1))
                if etat<2 and h==9: mets(cx+x,by-h,t_('acier',2))
            elif abs(x)<=17 and h<(13+math.sqrt(max(0,17*17-x*x))*.85):
                a=int(math.atan2(max(0,h-13),x)*5.2) if h>13 else h//5; mets(cx+x,by-h,t_('pierre',3.4-(x/17)*1.1+(br(a+(x>0)*9,5)-.5)*1.3-(1 if (h%5==0 and h<13) else 0)))
    # la coulée : le métal sort par le bas, dans sa rigole
    if etat<2:
        for y in range(0,8):
            w=4+y*.5
            for x in range(-9,10):
                if abs(x)<=w+2: mets(cx+x,by+y,feu(5.4-abs(x)*.5-((y+f*2)%4==0)) if abs(x)<=w else t_('pierre',1.6))
        for (x,y) in((21,30),(-21,30)):              # le manomètre et le volant
            for j in range(-5,6):
                for i in range(-5,6):
                    d=math.hypot(i,j)
                    if d<5.4: mets(cx+x+i,by-y-20-j,t_('acier',1) if d>4.2 else rgb('#f4ecd8') if x>0 else t_('toile',2.6) if d>2.8 or i==0 or j==0 else t_('brique',1.4))
        w=-.6+[0,.5,.9,.4][f]+(1.4 if etat else 0); [mets(cx+21+math.sin(w)*k,by-50-math.cos(w)*k,rgb('#c01818')) for k in range(4)]
    else:                                            # l'éboulis, la cheminée couchée, les braises
        for i in range(150):
            a=R.uniform(-1,1); x=a*46; h=max(0,(1-abs(a))*15*R.random()); s=R.choice((2,3,3,4)); c=t_('brique',R.uniform(1,4.6)) if R.random()<.8 else t_('acier',R.uniform(1,4))
            for j in range(s-1):
                for k in range(s+1): mets(cx+x+k,by+3-h-j,c if j else tuple(int(v*.7) for v in c[:3]))
        for k in range(30):
            for j in range(-6,7):
                X,Y=cx+16+k,by-3-k*.28+j; mets(X,Y,t_('brique',3.2-j*.3-(1 if k%4==0 else 0))) if k<27 else mets(X,Y,t_('acier',3-j*.3))
        for j in range(-4,5): mets(cx+46,by-11+j,t_('noir',1))
        for i in range(26): mets(cx+R.uniform(-30,26),by-R.uniform(-1,12),feu(2.4+(i+f)%4))
    im=cerne(im); return im,cx,by
def ajouter(A):
    for n,fn in FORTS.items():
        img,W,H=rendre(fn(),quart)
        for k,v in decouper(img,W,H,N,100,NOMS).items(): A['f_'+n+'_'+k]=[v]
    A['fourneau']=[fourneau(e,f) for e in(0,1,2) for f in range(4)]
if __name__=='__main__':                             # un aperçu : les quatre forts, puis le fourneau
    import sys; A={}; ajouter(A); T=Image.new('RGBA',(840,620),(74,84,70,255))
    for i,n in enumerate(FORTS):
        for k in('sol','hg','hd','c','bg','bd'): im,ox,oy=A['f_'+n+'_'+k][0]; T.alpha_composite(im,(5+i*208,0))
    for i,(e) in enumerate((0,1,4,8)): T.alpha_composite(A['fourneau'][e][0],(20+i*130,320))
    T.resize((1680,1240),0).save(sys.argv[1])
