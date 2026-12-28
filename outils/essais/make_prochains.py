# Essais des événements de carte, deuxième série : les meules en feu, le tunnel ennemi, les rochers. python3 outils/essais/make_prochains.py
import math,random,sys,os,json
ICI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(ICI,'..'))
from PIL import Image,ImageDraw
from debout_outils import INK,rgb,cerne
from debout_ouvrages import AC,teinte
JA=['#5e3a16','#8e5e20','#bd8a30','#dcb048','#f2d272','#fff0b0']; NO_=['#120c10','#201619','#33242a','#4a3638','#6a4c46']; BO=['#3a2418','#5a3a22','#7e5430','#a27444','#c4965e']
RO=['#3a3638','#565254','#74706e','#94908a','#b4b0a4','#d6d2c2']; TE=['#241c22','#3e3030','#5e4840','#7e6250','#a08068','#c4a486']; HE=['#6e4a22','#9a6c2c','#c08c3c']
def meule(e):                               # 0 entière, 1 qui brûle, 2 la perche et la carcasse noire, 3 un tas de cendre
    W,H=66,70; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(4); cx,by=33,60; ht=[46,40,24,9][e]; C=JA if e==0 else NO_
    if e<3: d.line([(cx,by-ht-9),(cx,by-6)],fill=rgb(BO[2] if e==0 else NO_[1]),width=3); d.line([(cx-1,by-ht-9),(cx-1,by-6)],fill=rgb(BO[4] if e==0 else NO_[3]))
    def lar(h): u=h/ht; return (24+3*math.sin(min(1,u*2.2)*math.pi)) if u<.34 else 25*max(0,1-((u-.34)/.66)**1.7)
    if e==3: lar=lambda h:27*max(0,1-(h/ht)**1.4)
    for h in range(ht+1):
        w=lar(h)+(R.uniform(-1.2,1.2) if e in(1,2) else 0)
        for x in range(-int(w),int(w)+1):
            u=x/max(1,w); v=3.3-u*1.35-abs(u)**3*.9+(.7 if h>ht*.36 else -.2)-(1.1 if abs(h-ht*.34)<1.2 else 0)+R.choice((-.7,0,0,0,.6))-(.9 if h<3 else 0)
            if e==0 and (x*3+h*7)%11<2: v-=.8                # les brins peignés vers le bas
            if e: v=v*.72-.3
            c=rgb(teinte(C,v))
            if e==1 and R.random()<.2+.25*(1-h/ht): c=rgb(teinte(JA,v-1.4))
            if e in(1,2) and R.random()<.07: c=rgb(R.choice(('#ff8a2a','#ffc850','#d8401c')))
            if e==3 and R.random()<.06: c=rgb(R.choice(('#ff8a2a','#c8401c')))
            d.point((cx+x,by-h),fill=c)
    if e==0:
        for k in range(3):                  # trois liens de corde
            h=[13,24,34][k]; w=lar(h); [d.point((cx+x,by-h+int(3*(1-(x/w)**2))),fill=rgb('#7a5220')) for x in range(-int(w),int(w)+1)]
        for x in range(-28,29,2): l=R.randint(2,5); d.line([(cx+x,by+R.randint(-1,2)),(cx+x+R.randint(-1,1),by-l)],fill=rgb(R.choice(JA[2:5])))
        d.line([(cx+25,by+1),(cx+17,by-30)],fill=rgb(BO[1]),width=2); d.line([(cx+24,by+1),(cx+16,by-30)],fill=rgb(BO[3]))   # l'échelle posée contre
        d.line([(cx+31,by-1),(cx+22,by-32)],fill=rgb(BO[1]),width=2); d.line([(cx+30,by-1),(cx+21,by-32)],fill=rgb(BO[3]))
        for j in range(6): y=by-3-j*5; x=cx+23.4-j*1.35; d.line([(x,y),(x+5,y-1)],fill=rgb(BO[4]))
    return cerne(im),(cx,by-3)
def roc(r,g,n=16):                          # un rocher à facettes, qui roule vraiment vers nous
    Rn=random.Random(g); P=[]
    while len(P)<17:
        q=[Rn.gauss(0,1) for _ in range(3)]; l=math.sqrt(sum(a*a for a in q)); q=[a/l for a in q]
        if all(sum(a*b for a,b in zip(q,o[0]))<.8 for o in P): P.append((q,Rn.uniform(.86,1.0),Rn.uniform(-.5,.4)))
    out=[]; m=r+4; L=(-.48,-.74,.47)
    for f in range(n):
        t=-f/n*2*math.pi; ct,st=math.cos(t),math.sin(t); im=Image.new('RGBA',(2*m+1,2*m+1)); Q=[((x,y*ct-z*st,y*st+z*ct),k,c) for (x,y,z),k,c in P]
        for Y in range(-r-1,r+2):
            for X in range(-r-1,r+2):       # le polyèdre : l'intersection de dix-sept plans, vue de face
                z=9e9; zmin=-9e9; b=None
                for (nx,ny,nz),k,c in Q:
                    q=k*r-(nx*X+ny*Y)
                    if abs(nz)<1e-6:
                        if q<0: z=-9e9
                        continue
                    if nz>0:
                        if q/nz<z: z=q/nz; b=((nx,ny,nz),c)
                    else: zmin=max(zmin,q/nz)
                if b is None or z<zmin: continue
                (nx,ny,nz),c=b; v=2.55+2.35*(nx*L[0]+ny*L[1]+nz*L[2])+c
                y0,z0=Y*ct+z*st,-Y*st+z*ct; s=math.sin(X*1.7+y0*.9)*math.sin(y0*1.9-z0*1.3+g)
                if s>.78: v-=.8
                k=rgb(teinte(RO,v))
                if y0<-r*.45 and s>-.2: k=rgb(teinte(['#4a4a28','#66683a','#868a4c','#a6a864','#c0c07c'],v-.6))    # une plaque de mousse qui tourne avec lui
                im.putpixel((X+m,Y+m),k)
        out.append((cerne(im),(m,m+r-2)))
    return out
def eperon(e,bois=0):                              # la corniche rocheuse et ses étais : 0 tenue, 1 les étais plient, 2 vide, bois cassé
    W,H=150,84; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(12); mid=75
    haut=lambda x:22+4*math.sin(x/19+1)+2*math.sin(x/6); bas=lambda x:H-8-abs((x-mid)/mid)**2.6*30+3*math.sin(x/6)+2*math.sin(x/2.6)
    for x in range(4,0 if bois else W-4):    # l'herbe rousse du dessus, puis la paroi
        a,b=haut(x),bas(x); t=a-14+abs((x-mid)/mid)**3*13
        for y in range(int(t),int(a)): d.point((x,y),fill=rgb(teinte(HE+['#d8a850','#ecc874'],1.6+math.sin(x*.7+y*2.1)*.7+(a-y)*.09)))
        for y in range(int(a),int(b)):
            u=x+y*.5+5*math.sin(y/10+x/27); fa=int(u//15); q=(y+fa*7)%19; v=2.7+.8*math.sin(fa*2.1)-(u%15)/15*1.4+(.9 if q<2 else 0)-(1.1 if q==18 else 0)-(1.2 if y>b-7 else 0); d.point((x,y),fill=rgb(teinte(RO,v)))
        d.point((x,int(a)),fill=rgb('#ecc874' if x%3 else HE[0])); x%4==0 and d.line([(x,a),(x,a+R.randint(1,5))],fill=rgb(HE[1]))
    for _ in range(0 if bois else 15): x=R.randint(14,W-14); y=R.randint(36,60); y<bas(x)-5 and (d.line([(x,y),(x+R.randint(2,6),y)],fill=rgb(HE[1])),d.point((x+2,y-1),fill=rgb(HE[2])))
    def poutre(x0,y0,x1,y1,w=4):
        n=int(max(abs(x1-x0),abs(y1-y0)))
        for i in range(n+1):
            x=x0+(x1-x0)*i/n; y=y0+(y1-y0)*i/n
            for j in range(w): (d.point((x+j,y),fill=rgb(BO[[4,3,2,1][min(3,j)]])) if abs(y1-y0)>abs(x1-x0) else d.point((x,y+j),fill=rgb(BO[[4,3,2,1][min(3,j)]])))
    im=cerne(im); d=ImageDraw.Draw(im)
    if not bois: return im,(mid,H-12)
    if e<2:
        k=e*4
        for x in(28,54,80,106,122): d.line([(x-1,10),(x-1,54)],fill=INK); d.line([(x+4,10),(x+4,54)],fill=INK); poutre(x,10,x+(k if x%4 else -k)*.5,54)
        for y in(15,27):
            d.rectangle([17,y-1+e,134,y+4+e],fill=INK); poutre(18,y+e,133,y+e+(2 if e else 0)*(1 if y>20 else -1))
            for x in(30,56,82,108,124): d.point((x,y+1+e),fill=rgb(AC[5])); d.point((x+1,y+2+e),fill=rgb(AC[1]))
        if e:                               # le bois éclate
            for x in(44,70,98): d.line([(x,14),(x+3,20),(x-1,25),(x+3,32)],fill=rgb('#fff0c8')); d.line([(x+1,14),(x+4,20),(x,25)],fill=INK)
    else:
        for x,l in((28,14),(54,9),(106,12),(122,7)): d.line([(x-1,24),(x-1,24+l+16)],fill=INK); d.line([(x+4,24),(x+4,24+l+16)],fill=INK); poutre(x,26,x,24+l+16); d.line([(x,25),(x+1,22),(x+2,26),(x+3,23)],fill=rgb(BO[4]))
    return im,(mid,H-12)
def trappe(e):                              # la sortie du tunnel : 0 la terre se fend, 1 le trou étayé
    W,H=62,46; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(3); cx,cy=31,30
    for a in range(0,360,3):
        A=math.radians(a); q=R.uniform(.86,1.08); x,y=cx+25*q*math.cos(A),cy+11*q*math.sin(A); r=R.uniform(2.4,4.6); v=2.6-math.sin(A)*.4+R.uniform(-.6,.6); d.ellipse([x-r,y-r*.8,x+r,y+r*.8],fill=rgb(teinte(TE,v))); d.point((x-1,y-r*.5),fill=rgb(teinte(TE,v+1.4)))
    if e==0:
        d.ellipse([cx-21,cy-9,cx+21,cy+9],fill=rgb(TE[2]))
        for k in range(7):
            A=k*.9+.3; x,y=cx,cy
            for j in range(4): nx,ny=x+math.cos(A)*5+R.uniform(-1.5,1.5),y+math.sin(A)*2.4+R.uniform(-1,1); d.line([(x,y),(nx,ny)],fill=INK,width=2 if j<2 else 1); d.line([(x,y+2),(nx,ny+2)],fill=rgb(TE[4])); x,y=nx,ny
        return cerne(im),(cx,cy+4)
    d.ellipse([cx-19,cy-9,cx+19,cy+9],fill=INK); d.ellipse([cx-17,cy-7,cx+17,cy+8],fill=rgb('#0c080e'))
    im=cerne(im); d=ImageDraw.Draw(im)
    for x in(cx-19,cx+15): d.rectangle([x-1,cy-17,x+5,cy+4],fill=INK); [d.line([(x+j,cy-16),(x+j,cy+3)],fill=rgb(BO[4-j])) for j in range(4)]
    d.rectangle([cx-23,cy-22,cx+23,cy-15],fill=INK); [d.line([(cx-22,cy-21+j),(cx+22,cy-21+j)],fill=rgb(BO[4-min(3,j)])) for j in range(5)]
    for x in(cx-6,cx+4): d.line([(x,cy-9),(x,cy+7)],fill=rgb(BO[3])); d.line([(x+1,cy-9),(x+1,cy+7)],fill=rgb(BO[1]))
    for y in range(-6,8,4): d.line([(cx-5,cy+y),(cx+4,cy+y)],fill=rgb(BO[4]))
    d.rectangle([cx+9,cy-14,cx+13,cy-8],fill=INK); d.rectangle([cx+10,cy-13,cx+12,cy-9],fill=rgb('#ffd860')); d.point((cx+11,cy-11),fill=rgb('#fffbe0'))      # une lanterne au linteau
    return im,(cx,cy+4)
def motte(g,tete=0):                        # la terre que le tunnel soulève
    W,H=36,26; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(g); w,h=(15,11) if tete else (11,7)
    for x in range(-w,w+1):
        t=h*(1-(x/w)**2)**.6+math.sin(x*1.3+g)*1.1
        for y in range(int(t)+3): v=2.1+(y/h)*1.7-x/w*1.0+R.choice((-.7,0,0,.5)); d.point((18+x,20-y),fill=rgb(teinte(TE,v)))
    for _ in range(3+tete*3): x=R.randint(-w+3,w-5); y=R.randint(2,h-2); d.line([(18+x,20-y),(18+x+2,20-y-3)],fill=rgb(TE[0])); d.line([(18+x+1,20-y),(18+x+3,20-y-3)],fill=rgb(TE[5]))
    for _ in range(4): x=R.randint(-w,w); d.line([(18+x,20),(18+x+R.randint(-1,1),16)],fill=rgb('#3a6a5c'))
    return cerne(im),(18,19)
def icone(m,c):
    im=Image.new('RGBA',(len(m[0]),len(m)))
    for y,l in enumerate(m):
        for x,k in enumerate(l):
            if k!='.': im.putpixel((x,y),rgb(c[k]))
    return im,(len(m[0])//2,len(m)//2)
FLAMME=["......oo.....",".....oro.....","....orro.o...","...orrrooro..","..orrjrrrro..",".orrjjrrjrro.",".orjjjjjjrro.","orrjjbjjjjrro","orrjbbbjjjrro","orrjbbbbjjrro",".orrjbbbjrro.","..orrrrrrro..","...ooooooo..."]
PELLE=["..........oo.","...ooooo.obbo","..offffoobbo.",".offooooobo..",".offo.obbo...","offo.obboo...","ofo.obbofo...","ofoobbo.ofo..",".oobbo..ofo..",".obbo...ofo..","obbo....ofo..","obo......o...",".o..........."]
ROC=["....ooooo....","..oobbbbboo..",".obbbbbmmmbo.",".obbbbmmmmmo.","obbbbmmmmmmmo","obbbmmmmmdmmo","obbmmmmmddmmo","obmmmdmmdmmdo","ommmddmmmmddo",".ommdmmmmddo.",".ommmmmmdddo.","..oomddddoo..","....ooooo...."]
L=[('meule',[meule(e) for e in range(4)]),('roc0',roc(9,3)),('roc1',roc(12,8)),('roc2',roc(15,21)),('eperon',[eperon(0)]),('etais',[eperon(e,1) for e in range(3)]),('trappe',[trappe(0),trappe(1)]),('motte',[motte(g) for g in range(5)]),('tete',[motte(9+g,1) for g in range(2)]),
 ('ic_meules',[icone(FLAMME,{'o':'#5a1414','r':'#f0522a','j':'#ffb030','b':'#fff4b0'})]),('ic_tunnel',[icone(PELLE,{'o':'#22121a','f':'#9aa8b4','b':'#a2703c'})]),('ic_rochers',[icone(ROC,{'o':'#22181c','b':'#d6d2c2','m':'#94908a','d':'#5e5a5a'})])]
X=Y=h=0; J={}; o=Image.new('RGBA',(640,640))
for n,l in L:
    J[n]=[]
    for im,(ox,oy) in l:
        if X+im.width>640: X=0; Y+=h; h=0
        o.paste(im,(X,Y)); J[n].append([X,Y,im.width,im.height,ox,oy]); X+=im.width; h=max(h,im.height)
o=o.crop((0,0,640,Y+h)); o.save(os.path.join(ICI,'prochains.png')); json.dump(J,open(os.path.join(ICI,'prochains.json'),'w')); print(o.size)
