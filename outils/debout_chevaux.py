# Les chevaux et leurs uhlans : un squelette en volume, tourné dans la vraie direction, puis peint au pixel en quatre aplats cernés d'encre.
# Repère : x devant, y à droite du cheval, z en haut ; une unité vaut un pixel. Garrot à seize : un homme en fait dix-sept.
import math
import numpy as np
from PIL import Image
from debout_outils import *
SS=4; W_,H_=72,68; OX,OY=36,54
ROBES=['bai','alezan','gris']
# matières : 1 robe, 2 crins, 3 bas des jambes, 4 sabot, 5 liste et balzanes, 6 naseaux, 7 tapis, 8 galon, 9 cuir, 10 drap, 11 botte, 12 bois, 13 fer, 14 blanc, 15 noir, 16 main
FIXE={4:('#17101a','#241a26','#3a2e3c','#5a4c58'),5:('#a89c98','#d8ccc0','#f6efe2','#ffffff'),7:('#1c2c62','#2a4488','#3e62b4','#6a90dc'),8:('#a87018','#d89c28','#f4c444','#ffe890'),9:('#2c1814','#4a2a1c','#74452a','#a06a40'),
 10:('#1c2c62','#2a4488','#3e62b4','#6a90dc'),11:('#120c14','#1e1620','#342a38','#6a6074'),12:('#6a4020','#8e5c30','#c08a50','#e0b478'),13:('#7c8a98','#b4c2ce','#dfe8ee','#ffffff'),14:('#b8b0a8','#e4dccc','#fbf6ea','#ffffff'),15:('#120c14','#1c1420','#2c2230','#443848'),16:('#a86c4c','#d09870','#ecb48a','#ffd4ac')}
ROBE={'bai':{1:('#43201a','#6e3820','#9a562c','#c8803f'),2:('#120c14','#201820','#362a34','#54444e'),3:('#160e14','#261a20','#3a2a2c','#58423c'),6:('#24161a','#38242a','#523a3c','#6e5450')},
 'alezan':{1:('#5a2414','#8e3f1c','#c0642a','#e8954a'),2:('#7a3c1a','#aa622a','#d8924a','#f4c07a'),3:('#5a2414','#8e3f1c','#c0642a','#e8954a'),6:('#4a2420','#74423a','#a06858','#c89080')},
 'noir':{1:('#16121e','#282434','#403c52','#6a6884'),2:('#0c0a12','#181622','#2a2838','#4a4860'),3:('#0e0c14','#1c1a26','#302e3e','#4c4a60'),6:('#1c1822','#322c3a','#4e4656','#6e6678')},
 'gris':{1:('#6c6e84','#9a9eb0','#cacdd6','#f4f4f2'),2:('#34344a','#50526a','#74788e','#a0a4b6'),3:('#3a3a4c','#5a5c70','#848899','#b0b4c0'),6:('#3c3644','#5c5464','#847a88','#aca2ac')}}
def rot(p,a,ax,c=(0,0,0)):
    x,y,z=p[0]-c[0],p[1]-c[1],p[2]-c[2]; k,s=math.cos(a),math.sin(a)
    if ax=='y': x,z=x*k-z*s,x*s+z*k                # positif : l'avant monte
    elif ax=='x': y,z=y*k-z*s,y*s+z*k
    else: x,y=x*k-y*s,x*s+y*k
    return x+c[0],y+c[1],z+c[2]
class Vol:
    def __init__(s,cap,lat=1): s.lat=lat; s.w,s.h=W_*SS,H_*SS; s.z=np.full((s.h,s.w),-1e9,np.float32); s.m=np.zeros((s.h,s.w),np.uint8); s.t=np.zeros((s.h,s.w),np.uint8); s.cap=cap; s.f=[]
    def proj(s,p):
        for a,ax,c in s.f: p=rot(p,a,ax,c)
        x,y,z=rot((p[0],p[1]*s.lat,p[2]),s.cap,'z'); return OX+x,OY+y*.62-z*.88,y*.82+z*.57
    def boule(s,p,r,mat,sombre=0):
        X,Y,D=s.proj(p); X*=SS;Y*=SS;R=r*SS; x0,x1=max(0,int(X-R)),min(s.w-1,int(X+R)+1); y0,y1=max(0,int(Y-R)),min(s.h-1,int(Y+R)+1)
        if x1<x0 or y1<y0: return
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5-X,np.arange(y0,y1+1)+.5-Y); q=R*R-gx*gx-gy*gy; ok=q>0; e=np.sqrt(np.maximum(q,0)); d=D+e/SS
        zz=s.z[y0:y1+1,x0:x1+1]; ok&=d>zz; l=(-.42*gx-.78*gy+.46*e)/R; ton=np.where(l>.8,3,np.where(l>.22,2,np.where(l>-.3,1,0)))-sombre
        zz[ok]=d[ok]; s.m[y0:y1+1,x0:x1+1][ok]=mat; s.t[y0:y1+1,x0:x1+1][ok]=np.clip(ton,0,3)[ok]
    def os(s,a,b,ra,rb,mat,sombre=0,mb=None,k=.5):
        n=max(2,int(math.dist(a,b)/max(.18,min(ra,rb)*.22)))
        for i in range(n+1): u=i/n; s.boule([a[j]+(b[j]-a[j])*u for j in(0,1,2)],ra+(rb-ra)*u,mat if mb is None or u<k else mb,sombre)
    def chaine(s,pts,mat,sombre=0):
        for (a,ra),(b,rb) in zip(pts,pts[1:]): s.os(a,b,ra,rb,mat,sombre)
    def fin(s,robe,cale=None):                     # quatre points par pixel et par côté : la matière la plus présente l'emporte
        im=Image.new('RGBA',(W_,H_),(0,0,0,0)); px=im.load(); Z=np.full((H_,W_),-1e9); pal={**FIXE,**ROBE[robe]}
        for y in range(H_):
            for x in range(W_):
                m=s.m[y*SS:y*SS+SS,x*SS:x*SS+SS].ravel(); n=np.count_nonzero(m)
                if n<7: continue
                c=np.bincount(m*4+s.t[y*SS:y*SS+SS,x*SS:x*SS+SS].ravel()); c[:4]=0; k=int(c.argmax()); mm=k>>2; px[x,y]=rgb(pal[mm][k&3]); Z[y,x]=s.z[y*SS:y*SS+SS,x*SS:x*SS+SS].ravel()[m==mm].mean()
        src=im.copy().load()                       # un trait d'encre là où une partie passe devant une autre
        for y in range(1,H_-1):
            for x in range(1,W_-1):
                if src[x,y][3] and max(Z[y-1,x],Z[y,x-1],Z[y,x+1])>Z[y,x]+3.4: px[x,y]=(34,18,26,255)
        return im,Z
def jarret(a,b,l1,l2,sens):                        # deux os entre a et b : où tombe l'articulation
    dx,dz=b[0]-a[0],b[2]-a[2]; d=math.hypot(dx,dz) or .01
    if d>l1+l2-.05: k=(l1+l2-.05)/d; b=(a[0]+dx*k,b[1],a[2]+dz*k); dx*=k;dz*=k;d=l1+l2-.05
    u=(l1*l1-l2*l2+d*d)/(2*d); h=math.sqrt(max(0,l1*l1-u*u))*sens
    return(a[0]+dx/d*u-dz/d*h,(a[1]+b[1])/2,a[2]+dz/d*u+dx/d*h),b
def pied(u,arr):                                   # où se trouve le pied à cet instant de la foulée : au sol il recule, en l'air il se replie puis se lance
    if u<.3: k=u/.3; return 9-17*k,0,0
    k=(u-.3)/.7; x=-8+17*(k*k*(3-2*k)); z=math.sin(k*math.pi)**.8*(6.4 if arr else 7.4)*(1 if k<.65 else .9); return x,z,(1-k)*1.5 if k<.75 else -.5
def cheval(cap,f=0,geste='galop',cavalier=1,robe='bai',buste=None):
    face,dos=abs(cap-math.pi/2)<.1,abs(cap-math.pi*1.5)<.1; v=Vol(cap,1.3 if face or dos else 1); th=f/8*6.2832; tang=roul=0; haut=0; J=[]
    if geste=='galop': tang=math.sin(th+.6)*.085; haut=1+math.sin(th-.7)*1.1; J=[pied((f/8+q)%1,a) for q,a in((0,1),(.13,1),(.42,0),(.55,0))]
    elif geste=='arret': haut=0; J=[(-1,0,0),(1.4,0,0),(.6,0,0),(0,0,0)]; J[3]=[(0,0,0),(3,4.5,1),(4.5,3,-.4),(2,0,0)][f]
    elif geste=='cabre': tang=[.5,.72,.78,.62][f]; haut=0; J=[(1.5,0,0),(-1.5,0,0),(8,9+[0,2,3,1][f],1.2),(6+[0,2,-1,1][f],6.5,1.4)]
    elif geste=='chute': tang=[-.28,-.5][f]; roul=[.12,.5][f]; haut=[-1,-4][f]; J=[(-6,2,.5),(-3,4,.5),(-5,3,1.4),(-2,5,1.4)]
    elif geste=='couche': roul=1.3; haut=-9.5; J=[(-9,5.5,.2),(-6,8,.4),(9,5.5,.2),(6,8,.6)]
    c=(-7,0,8) if geste=='cabre' else(0,0,14); v.f=[(tang,'y',c),(roul,'x',(0,0,14))]; lib=geste in('chute','couche')
    B=lambda x,y,z:(x,y,z+haut)
    # le corps : croupe, ventre, poitrail, encolure
    v.chaine([(B(-9.2,0,13.9),3.7),(B(-6.4,0,14.2),4.5),(B(-1,0,13.3),4.15),(B(4,0,13.3),4.5),(B(8.2,0,14.2),4.0),(B(9.4,0,14.4),3.3)],1)
    for q in(-1,1): v.boule(B(-7.6,q*1.7,13.4),3.7,1); v.boule(B(7,q*1.7,13.2),3.4,1)
    n=[0,.6,1,.4][f%4]*(1 if geste=='arret' else 0)+(9 if dos else 0); av=math.sin(th+2)*1.1 if geste=='galop' else 0; bx=-3.5 if geste=='couche' else 0
    T=lambda x,z:B(x+av,0,z-n*.7-av*.5+bx*.6) if not bx else B(8+(x-8)*1.25,0,14+(z-16)*.42)
    v.chaine([(B(8,0,16),3.7),(T(11.6,20),2.75),(T(14,23.6),2.15)],1)
    # la tête : joue, chanfrein, naseaux, oreilles
    p0,p1,p2=T(14.8,24.4),T(18,21.6),T(20.6,18.9); ff=.45 if face else 0; v.os(p0,p1,2.25+ff,1.75+ff,1); v.os(p1,p2,1.7+ff,1.35+ff,1,0,6,.55); v.boule(T(15.6,23),2.15,1)
    for q in(-1,1):
        e=T(13.6,26.2); v.os((e[0]+.3,q*1.1,e[2]),(e[0]+(-.5 if geste=='galop' else .5),q*1.5,e[2]+2.2),.8,.42,1)
        o=T(16.9,23.9); v.boule((o[0]+(1.2 if face else 0),q*(1.6 if face else 1.72),o[2]+(.6 if face else 0)),.72+ff*.4,15); m=T(20.9,19.3); v.boule((m[0],q*.8,m[2]),.5,15)
        m=T(17.6,22.2); r=T(9 if cavalier else 13,20 if cavalier else 22); v.os((m[0],q*1.95,m[2]-1.8),(T(15,25)[0],q*1.9,T(15,25)[2]),.36,.36,9); cavalier and v.os((T(19.4,20)[0],q*1.6,T(19.4,20)[2]),(5.4,q*1.6,B(0,0,20.5)[2]),.3,.3,9)
    v.os((T(19,21.6)[0],0,T(19,21.6)[2]),(T(16.6,24.5)[0],0,T(16.6,24.5)[2]),.62,.62,5) if robe in('bai','alezan') else 0
    v.os((T(19.3,20.4)[0],-1.4,T(19.3,20.4)[2]),(T(19.3,20.4)[0],1.4,T(19.3,20.4)[2]),.75,.75,9)
    # les crins : ils filent en arrière au galop
    vit={'galop':1,'cabre':.7,'chute':.6}.get(geste,0)
    for i in range(7):
        u=i/6; a=T(9.4+4.6*u,20.4+5.4*u); w=math.sin(th*1+i*.9)*.7; v.os(a,(a[0]-1.4-2.6*vit,a[1]+(1.6 if not vit else .6*math.sin(i+th)),a[2]-1.6+.9*vit+w*vit),1.15,.6,2)
    a=T(15,26); v.os(a,(a[0]+1.4,0,a[2]-1.2),.8,.5,2)
    q0=B(-12.2,0,16); s1=math.sin(th)*1.3; Q=[(q0,1.1),((q0[0]-2.6,.4*s1,q0[2]+.2+.6*vit),1.6),((q0[0]-4.4-2.2*vit,s1*.8,q0[2]-3.2+3*vit+s1*.4),1.75),((q0[0]-4.8-5*vit,s1*1.3,q0[2]-8+6.4*vit+s1),.7)]; v.chaine(Q,2)
    # les jambes : arrière gauche, arrière droite, avant gauche, avant droite
    if not lib: v.f=[(0,'y',c)]
    for i,(dx,dz,pli) in enumerate(J):
        arr=i<2; cote=-1 if i%2==0 else 1; y=cote*(2.5 if arr else 2.2); h=B(-8 if arr else 7.4,y,12.4 if arr else 11.6)
        if not lib: h=rot(h,tang,'y',c)
        if geste=='cabre' and not arr: b=(h[0]+dx*.62,y,h[2]-6+dz*.62)
        else: b=(h[0]+dx+(-1 if arr else .4),y,1.7+dz+(haut if lib else 0))
        g,b=jarret(h,b,5.7,5.7,-1) if arr else jarret(h,b,5.4,5.3,1)
        far=1 if (cote*math.cos(cap)<0) else 0; balz=5 if robe=='alezan' and i in(0,1,3) or robe=='bai' and i==1 else 3
        v.os(h,g,2.7 if arr else 2.15,1.35,1,far); v.os(g,b,1.3,.98,1 if robe=='alezan' else 3,far); v.boule(b,1.08,balz,far)
        s_=(b[0]+(.9-pli*1.9),y,b[2]-1.1-(.2 if pli>.8 else 0)); v.os(b,s_,1.02,1.2,balz,far); v.boule((s_[0]+.15,y,s_[2]-.35),1.28,4)
    if not lib: v.f=[(tang,'y',c)]
    # la selle, puis l'homme
    if cavalier or lib:
        for q in(-1,1): v.chaine([(B(-1.5,q*1,18.2),1.3),(B(-2.2,q*4.0,15.6),1.2),(B(-2.6,q*4.5,12.6),1.0)],7); v.chaine([(B(2.4,q*1,18),1.1),(B(2,q*4.0,15.4),1.1),(B(1.4,q*4.5,12.6),1.0)],7); v.os(B(-3.6,q*4.7,11.6),B(2.4,q*4.7,11.6),.6,.6,8)
        v.os(B(-3.4,0,18.7),B(2.2,0,18.7),1.5,1.3,9); [v.os(B(11.4,q*1.2,17),B(9.8,q*3.5,12.6),.42,.42,9) for q in(-1,1)]
    if not cavalier: return v.fin(robe)[0],OX,OY
    for q in(-1,1):
        far=1 if q*math.cos(cap)<0 else 0; v.os(B(-.4,q*1.4,19.6),B(4.4,q*4.7,16.2),1.75,1.45,10,far); v.os(B(4.4,q*4.8,16),B(2.6,q*5.0,9.6),1.4,1.05,11,far); v.os(B(2.4,q*5.1,9.2),B(4.8,q*5.2,9.0),1.05,.85,11,far); v.os(B(3,q*5.2,8.2),B(5,q*5.2,8.2),.4,.4,8)
    # la lance, tenue à droite, et sa flamme qui claque
    inc=1.34 if math.sin(cap)>.3 else {'cabre':.95}.get(geste,1.02 if geste=='galop' else 1.45); mx,mz=3.6,22; ux,uz=math.cos(inc),math.sin(inc); ly=8.4 if .3<math.sin(cap)<.9 else 5.4; L=lambda k:B(mx+ux*k,ly,mz+uz*k); v.os(L(-12),L(20),.62,.62,12); v.os(L(20),L(24.5),.8,.35,13); v.boule(L(0),1.15,16); v.os(B(0,3.4,25),L(-.6),1.15,1.0,10)
    for k,mat in((18.6,14),(16.8,15)):
        for i in range(12): u=i/11; e=L(k); v.boule((e[0]-u*8,e[1]+math.sin(th+u*4)*.9,e[2]+math.sin(th*1+u*5)*.8*u-(0 if vit else u*2.4)),1.05-(.45*u if mat==14 else .5*u),mat)
    im,Z=v.fin(robe); b,bx_,by=buste; X,Y,D=v.proj(B(-1,0,17.6)); X0,Y0=round(X)-bx_,round(Y)-by+3; P,q=im.load(),b.load()
    for y in range(b.height):
        for x in range(b.width):
            if q[x,y][3] and y<by-2 and 0<=x+X0<W_ and 0<=y+Y0<H_ and Z[y+Y0,x+X0]<D+(Y-y-Y0)*.6+3.2: P[x+X0,y+Y0]=q[x,y]
    return cerne(im),OX,OY
def ajouter(A,homme,Spec,couche):
    sp=Spec('pique',('#3e62b4','#2a4488','#6a90dc'),('#3e62b4','#2a4488'),sac=0,arme=None); BU=[homme(sp,'repos',0,r) for r in range(8)]
    def jeu(geste,n): return[s for robe in ROBES for r in range(8) for s in faces(geste,n,robe,r)]
    memo={}
    def faces(geste,n,robe,r):
        if r in(3,4,5): return[mir(s) for s in faces(geste,n,robe,{3:1,4:0,5:7}[r])]
        k=(geste,robe,r)
        if k not in memo: memo[k]=[cheval(r*math.pi/4,f,geste,1,robe,BU[r]) for f in range(n)]
        return memo[k]
    A['e_cavalier']=jeu('galop',8); A['e_cavalier_arret']=jeu('arret',4); A['e_cavalier_cabre']=jeu('cabre',4)
    d=[[ (cerne(s[0]),*s[1:]) for s in(cheval(.25,0,'chute',0,robe),cheval(.25,1,'chute',0,robe),cheval(.2,0,'couche',0,robe))] for robe in ROBES]
    A['cheval_chute']=[s for l in d for g in(0,1) for s in([mir(x) for x in l] if g else l)]; A['cheval']=[mir(l[2]) if g else l[2] for l in d for g in(0,1)]
    A['uhlan_mort']=[couche(sp,v) for v in range(8)]
