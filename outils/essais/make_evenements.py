# Essais des événements de carte : la tourelle qui sort de terre, la corniche de neige, la porte d'écluse. python3 outils/essais/make_evenements.py
import math,random,sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'))
from PIL import Image,ImageDraw
from debout_outils import INK,rgb,cerne
from debout_ouvrages import AC,BT,tube,teinte
P={'n':['#8fa3c4','#b4c4dc','#d3deec','#eaf0f7','#ffffff'],'r':['#2c3040','#434a5e','#5f6880','#7f89a0'],'b':['#3a2418','#5a3a22','#7e5430','#a27444','#c4965e'],'p':['#3c4048','#585e66','#7a8086','#9ea39f','#c0c2b6'],'e':['#1f4a5c','#2f6e80','#4c97a0','#86c6c2','#d8f4ec']}
def tourelle(e,recul):                      # e : 0 dehors, 1 rentrée
    W,H=94,74; cx,cy=38,46; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(5)
    O=[(cx+34*math.cos(a),cy+17.5*math.sin(a)) for a in(math.pi/8+k*math.pi/4 for k in range(8))]
    d.polygon([(x,y+5) for x,y in O],fill=rgb(BT[0])); d.polygon([(x,y+1) for x,y in O],fill=rgb(BT[1])); d.polygon(O,fill=rgb(BT[2])); d.line([O[4],O[5],O[6]],fill=rgb(BT[4])); d.line([O[3],O[4]],fill=rgb(BT[3]))
    for k in range(8): a=math.pi/8+k*math.pi/4; d.line([(cx+25*math.cos(a),cy+12.6*math.sin(a)),(cx+33*math.cos(a),cy+17*math.sin(a))],fill=rgb(BT[1]))
    for _ in range(46): a,r=R.random()*6.28,R.uniform(.8,.98); d.point((cx+33*r*math.cos(a),cy+16.6*r*math.sin(a)),fill=rgb(R.choice((BT[1],BT[3],BT[3],'#7c8656'))))
    d.ellipse([cx-26,cy-13,cx+26,cy+14],fill=INK); d.ellipse([cx-25,cy-12.4,cx+25,cy+12.6],fill=rgb(AC[2])); d.arc([cx-25,cy-12.4,cx+25,cy+12.6],160,300,fill=rgb(AC[4]))
    for k in range(24): a=.33+k*math.pi/12; d.point((cx+23*math.cos(a),cy+11.4*math.sin(a)),fill=rgb(AC[4] if math.sin(a)<.2 else AC[3]))
    d.ellipse([cx-21,cy-10.4,cx+21,cy+10.6],fill=INK)
    r,ry,ht=19,9.4,round(17*(1-e))
    for x in range(-r,r+1):
        b=cy+ry*math.sqrt(max(0,1-(x/r)**2)); v=3.6-abs(x+7)*.17
        for y in range(int(b-ht),int(b)+1): d.point((cx+x,y),fill=rgb(teinte(AC,v-(.9 if y>b-3 else 0))))
    if ht>6:
        for x in(-15,-9,-2,12): b=cy+ry*math.sqrt(1-(x/r)**2); d.line([(cx+x,b-ht+1),(cx+x,b-1)],fill=rgb(AC[0])); [d.point((cx+x+1,b-q),fill=rgb(AC[4])) for q in range(3,ht,4)]
    ty=cy-ht; bo=1 if e<1 else .55       # rentrée, seule la calotte affleure
    for y in range(-15,11):
        for x in range(-r,r+1):
            t=(y/ry if y>0 else y/(11.5*bo)); q=(x/r)**2+t*t
            if q<=1: d.point((cx+x,ty+y),fill=rgb(teinte(AC,3.15-(x/r)*1.35-(y/12)*1.25-q*.7)))
    d.arc([cx-r,ty-ry,cx+r,ty+ry],5,175,fill=rgb(AC[0]))
    for a in(.5,1.35,2.2,2.95): d.line([(cx+math.cos(a)*7,ty-3+math.sin(a)*3),(cx+math.cos(a)*(r-1),ty+math.sin(a)*(ry-1))],fill=rgb(AC[1]))
    for k in range(13): a=.12+k*.243; d.point((cx+math.cos(a)*(r-3),ty-1+math.sin(a)*(ry-2.4)),fill=rgb(AC[5] if a>1.3 else AC[4]))
    X,Y=cx-3,ty-(6 if e<1 else 3); d.ellipse([X-6,Y-7,X+6,Y+4],fill=INK); d.ellipse([X-5,Y-2,X+5,Y+3],fill=rgb(AC[2])); d.ellipse([X-5,Y-6,X+5,Y-1],fill=rgb(AC[3])); d.arc([X-5,Y-6,X+5,Y-1],170,310,fill=rgb(AC[5]))
    im=cerne(im); d=ImageDraw.Draw(im)
    if ht>9:
        for n,(ex,ey) in enumerate(((16,-1),(5,4))):
            X,Y=cx+ex,ty+6+ey; L=(27 if e==0 else 12)-(9 if recul==n+1 else 0); k=.27
            d.rounded_rectangle([X-4,Y-4,X+4,Y+4],2,fill=INK); d.rounded_rectangle([X-3,Y-3,X+3,Y+3],1,fill=rgb(AC[1])); d.line([(X-3,Y-3),(X+2,Y-3)],fill=rgb(AC[4]))
            for i in range(L+2): d.line([(X+i,round(Y+i*k)-3),(X+i,round(Y+i*k)+3)],fill=INK)
            tube(d,X,Y,X+L,Y+L*k,5,AC[1:6])
            for i in range(4): x=X+L-3+i; y=round(Y+(L-3+i)*k); d.line([(x,y-3),(x,y+3)],fill=INK); d.line([(x,y-2),(x,y+2)],fill=rgb(AC[1])); d.line([(x,y-2),(x,y-1)],fill=rgb(AC[4]))
            x=X+L+1; y=round(Y+(L+1)*k); d.ellipse([x-1,y-2,x+1,y+2],fill=INK)
    return im,(cx,cy+4)
def corniche(f):                            # f : 0 à 2 fissures, 3 : la neige est partie
    W,H=132,66; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(9); mid=W/2
    haut=lambda x:14+5*math.sin(x/17)+3*math.sin(x/7+1)
    bas=lambda x:H-6-abs((x-mid)/mid)**2.4*20+3*math.sin(x/5)+2*math.sin(x/2.3)
    for x in range(4,W-4):                 # la falaise : des facettes, claires à gauche
        a,b=haut(x),bas(x)
        for y in range(int(a),int(b)):
            u=x+y*.45+5*math.sin(y/9+x/31); fa=int(u//13); v=1.9+.7*math.sin(fa*2.4)-(u%13)/13*1.3-(1 if y>b-6 else 0)+(.5 if (y+fa*5)%17<2 else 0)-(1 if (y+fa*5)%17==16 else 0)
            d.point((x,y),fill=rgb(teinte(P['r'],v)))
        if R.random()<.35: d.line([(x,int(a)+22),(x+3,int(a)+22)],fill=rgb(P['n'][2]))
    for i in range(16):                     # de la neige sur les ressauts
        x=R.randint(12,W-20); y=R.randint(34,50)
        if y<bas(x)-3: d.line([(x,y),(x+R.randint(4,9),y)],fill=rgb(P['n'][3])); d.line([(x+1,y+1),(x+4,y+1)],fill=rgb(P['n'][1]))
    if f<3:                                 # le surplomb : de gros coussins qui débordent
        B=[(14,18,13,10),(32,14,17,14),(55,13,20,17),(80,14,20,17),(102,14,17,14),(119,18,12,10)]
        for q,(dx,dy,L) in enumerate(((0,3,0),(0,0,1),(-1,-2,2),(-2,-4,3),(-4,-7,4))):
            for x,y,rx,ry in B:
                s=[1,1,.92,.76,.42][q]; y0=y+7+dy; d.ellipse([x+dx-rx*s,y0-ry*s*.82,x+dx+rx*s,y0+ry*s*1.05],fill=rgb(P['n'][L]))
        for x in range(8,W-8,5):            # les stalactites sous le bord
            y=int(21+13*(1-((x-mid)/mid)**2)**.5)+4; l=R.randint(3,9); 
            for j in range(l): d.point((x,y+j),fill=rgb(P['n'][3 if j<l*.5 else 1])); 
            d.point((x+1,y),fill=rgb(P['n'][2])); d.point((x+1,y+1),fill=rgb(P['n'][1]))
        for n in range(f):                  # les fissures s'ouvrent
            y=15-n*4+(6 if n else 4); x=22-n*8; 
            while x<W-22+n*8:
                nx=x+R.randint(4,8); ny=max(8,min(24,y+R.randint(-4,4))); d.line([(x,y),(nx,ny)],fill=rgb('#3b4a72'),width=2 if f>1 else 1); d.line([(x,y+2),(nx,ny+2)],fill=rgb('#ffffff'))
                if R.random()<.4: d.line([(nx,ny),(nx+R.randint(-3,3),ny+7)],fill=rgb('#3b4a72'))
                x,y=nx,ny
    else:
        for x in range(8,W-8): d.line([(x,haut(x)),(x,haut(x)+2)],fill=rgb(P['n'][3 if x%7 else 1]))
    return cerne(im),(W//2,H-10)
def ecluse(f):                              # 0 vide, 1 à moitié, 2 pleine, 3 qui s'ouvre, 4 ouverte
    W,H=112,70; cx=56; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(3); B,S,E=P['b'],P['p'],P['e']
    niv=[24,15,7,12,30][f]
    if f<4:                                 # l'eau retenue, plus haute que le canal
        d.rectangle([24,niv,88,40],fill=rgb(E[1])); d.rectangle([24,niv,88,niv+2],fill=rgb(E[3])); d.line([(24,niv),(88,niv)],fill=rgb(E[4]))
        for i in range(14): x=R.randint(26,80); y=R.randint(niv+4,max(niv+5,34)); d.line([(x,y),(x+R.randint(3,8),y)],fill=rgb(E[2]))
    ouv=[0,0,0,14,24][f]                    # les deux vantaux : madriers, traverses de fer, arc-boutés vers l'amont
    for s in(-1,1):
        x0=cx+s*32; x1=cx+s*ouv
        n=int(abs(x0-x1))
        for i in range(n+1):
            x=x1+(x0-x1)*i/max(1,n); y=20+(1-i/max(1,n))*(-5 if f<3 else 6); m=int(abs(x-cx))
            for j in range(34): 
                v=2+(1 if m%8 in(1,2) else 0)-(2 if m%8==0 else 0)+(.6 if s<0 else -.5)-(1 if j>29 else 0)
                d.point((x,y+j),fill=rgb(teinte(B,v)))
            d.point((x,y),fill=rgb(B[4])); d.point((x,y-1),fill=rgb(B[3]))
            for j in(8,22): d.point((x,y+j),fill=rgb(AC[3])); d.point((x,y+j+1),fill=rgb(AC[1])); d.point((x,y+j+2),fill=rgb(AC[0]))
            if m%8==4:
                for j in(8,22): d.point((x,y+j),fill=rgb(AC[5]))
    if f<3:
        d.line([(cx,15),(cx,48)],fill=INK)
        for i in range([2,4,7][f]):         # les fuites, plus fortes quand elle est pleine
            x=[cx-1,cx+9,cx-13,cx+20,cx-22,cx+3,cx-7][i]; y=26+i*5%14
            for j in range(52-y): d.point((x,y+j),fill=rgb(E[4 if (j+i)%3 else 3])); f==2 and d.point((x+1,y+j),fill=rgb(E[3 if j%4 else 4]))
            d.line([(x-2,52),(x+3,52)],fill=rgb(E[4]))
    for s in(-1,1):                         # les bajoyers : deux piles de pierre de taille
        X=cx+s*41
        d.rectangle([X-10,14,X+10,60],fill=rgb(S[2])); d.rectangle([X-11,10,X+11,16],fill=rgb(S[4])); d.rectangle([X-11,16,X+11,17],fill=rgb(S[1]))
        for r_ in range(7):
            y=18+r_*6; d.line([(X-10,y+5),(X+10,y+5)],fill=rgb(S[1])); 
            for k in range(3): x=X-10+k*8+(4 if r_%2 else 0); x<=X+9 and d.line([(x,y),(x,y+5)],fill=rgb(S[1])); x<=X+4 and d.line([(x+1,y),(x+5,y)],fill=rgb(S[3]))
        d.rectangle([X+7,18,X+10,60],fill=rgb(S[1]))
        for i in range(9): d.point((X+R.randint(-9,9),R.randint(46,59)),fill=rgb('#5a7240')); 
    X,Y=cx-41,6                             # la roue de fer, rouge : c'est elle qu'on tourne
    a0=[0,0,0,.5,1.1][f]; d.rectangle([X-1,Y+2,X+1,12],fill=rgb(AC[1])); d.ellipse([X-9,Y-4,X+9,Y+9],outline=INK,width=4); d.ellipse([X-8,Y-3,X+8,Y+8],outline=rgb('#d8402c'),width=2)
    for k in range(3): a=a0+k*math.pi/3; d.line([(X-7*math.cos(a),Y+2.5-5*math.sin(a)),(X+7*math.cos(a),Y+2.5+5*math.sin(a))],fill=rgb('#ff7a4e'))
    d.point((X,Y+2),fill=rgb('#ffe0b0'))
    return cerne(im),(cx,52)
def icone(m,c): 
    im=Image.new('RGBA',(len(m[0]),len(m)))
    for y,l in enumerate(m):
        for x,k in enumerate(l):
            if k!='.': im.putpixel((x,y),rgb(c[k]))
    return im,(len(m[0])//2,len(m)//2)
FLOCON=["......o......","...o.oWo.o...","..oWooWooWo..","...oWoWoWo...",".o..oWWWo..o.","oWooWWoWWooWo","oWWWWoboWWWWo","oWooWWoWWooWo",".o..oWWWo..o.","...oWoWoWo...","..oWooWooWo..","...o.oWo.o...","......o......"]
VAGUE=[".....oooo.....","...ooWWWWoo...","..oWWcccWWWo..",".oWccbbbccoWo.",".oWcbbbboo.oo.","oWcbbbbo......","oWcbbbbo...ooo","oWcbbbbbooocco","ocbbbbbbbbbbbo","obbbdbbbdbbbdo",".obdddbdddbdo.","..oooooooooo.."]
L=[('tourelle_',[tourelle(*q) for q in((1,0),(.62,0),(.3,0),(0,0),(0,1),(0,2))]),('corniche_',[corniche(f) for f in range(4)]),('ecluse_',[ecluse(f) for f in range(5)]),('ic_flocon',[icone(FLOCON,{'o':'#2a3a66','W':'#ffffff','b':'#8fb4e8'})]),('ic_vague',[icone(VAGUE,{'o':'#17304a','W':'#ffffff','c':'#a8e4ec','b':'#3f9cc0','d':'#26698e'})])]
W=max(sum(i.width+1 for i,_ in l) for _,l in L); H=sum(max(i.height for i,_ in l)+1 for _,l in L); A=Image.new('RGBA',(W,H)); J={}; y=0
for n,l in L:
    x=0; J[n]=[]
    for i,(a,b) in l: A.paste(i,(x,y)); J[n].append([x,y,i.width,i.height,a,b]); x+=i.width+1
    y+=max(i.height for i,_ in l)+1
D=os.path.dirname(os.path.abspath(__file__)); A.save(D+'/evenements.png',optimize=True); json.dump(J,open(D+'/evenements.json','w'))
if len(sys.argv)>1: f=Image.new('RGBA',A.size,'#6f8a5a'); f.alpha_composite(A); f.resize((W*2,H*2),0).save(sys.argv[1])
