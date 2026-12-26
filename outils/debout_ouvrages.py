# Les deux gros ouvrages du décor : la tourelle à éclipse du fort et la péniche. Dessinés au pixel, quatre images chacun.
import math,random
from PIL import Image,ImageDraw
from debout_outils import INK,rgb,cerne
AC=['#262c38','#3c4656','#566474','#74848f','#98a8b0','#c4d0d2']          # acier, du sombre au clair
BT=['#5c5c5c','#7a7a76','#969690','#b0b0a6','#c8c8bc']                    # béton
def teinte(L,v): return L[max(0,min(len(L)-1,int(v)))]
def tube(d,x0,y0,x1,y1,w,L):                       # un cylindre couché : clair dessus, sombre dessous
    n=int(max(abs(x1-x0),abs(y1-y0))); h=(w-1)/2
    for i in range(n+1):
        x,y=x0+(x1-x0)*i/n,y0+(y1-y0)*i/n
        for j in range(w): d.point((round(x),round(y-h+j)),fill=rgb(teinte(L,(1-j/(w-1))*(len(L)-1)+.35 if j else len(L)-2)))
def tourelle_fort(g,f):
    W,H=86,66; cx,cy=38,40; im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); R=random.Random(5)
    # la dalle : un octogone de béton épais, ses joints, ses éclats
    O=[(cx+34*math.cos(a),cy+17.5*math.sin(a)) for a in(math.pi/8+k*math.pi/4 for k in range(8))]
    d.polygon([(x,y+5) for x,y in O],fill=rgb(BT[0])); d.polygon([(x,y+1) for x,y in O],fill=rgb(BT[1])); d.polygon(O,fill=rgb(BT[2]))
    d.line([O[4],O[5],O[6]],fill=rgb(BT[4])); d.line([O[3],O[4]],fill=rgb(BT[3]))
    for k in range(8): a=math.pi/8+k*math.pi/4; d.line([(cx+25*math.cos(a),cy+12.6*math.sin(a)),(cx+33*math.cos(a),cy+17*math.sin(a))],fill=rgb(BT[1]))
    for _ in range(46):
        a,r=R.random()*6.28,R.uniform(.8,.98); d.point((cx+33*r*math.cos(a),cy+16.6*r*math.sin(a)),fill=rgb(R.choice((BT[1],BT[3],BT[3],'#7c8656'))))
    for x,y,s in((cx-26,cy+8,1),(cx+12,cy+14,-1)): d.line([(x,y),(x+3*s,y+2),(x+4*s,y+5)],fill=rgb(BT[0]))
    # l'avant-cuirasse : l'anneau d'acier scellé dans la dalle, en huit plaques boulonnées
    d.ellipse([cx-26,cy-13,cx+26,cy+14],fill=INK); d.ellipse([cx-25,cy-12.4,cx+25,cy+12.6],fill=rgb(AC[2])); d.arc([cx-25,cy-12.4,cx+25,cy+12.6],160,300,fill=rgb(AC[4])); d.arc([cx-25,cy-12.4,cx+25,cy+12.6],10,130,fill=rgb(AC[1]))
    for k in range(8): a=.2+k*math.pi/4; d.line([(cx+21*math.cos(a),cy+10.4*math.sin(a)),(cx+25*math.cos(a),cy+12.4*math.sin(a))],fill=rgb(AC[0]))
    for k in range(24): a=.33+k*math.pi/12; d.point((cx+23*math.cos(a),cy+11.4*math.sin(a)),fill=rgb(AC[4] if math.sin(a)<.2 else AC[3]))
    d.ellipse([cx-21,cy-10.4,cx+21,cy+10.6],fill=INK)       # le puits, noir : la tourelle peut y descendre
    # le tambour : un vrai cylindre, éclairé par la gauche
    r,ry,ht=19,9.4,9
    for x in range(-r,r+1):
        b=cy+ry*math.sqrt(max(0,1-(x/r)**2)); v=3.6-abs(x+7)*.17
        for y in range(int(b-ht),int(b)+1): d.point((cx+x,y),fill=rgb(teinte(AC,v-(.9 if y>b-2 else 0))))
    for x in(-15,-9,-2): b=cy+ry*math.sqrt(1-(x/r)**2); d.line([(cx+x,b-ht+1),(cx+x,b-1)],fill=rgb(AC[0])); [d.point((cx+x+s,b-q),fill=rgb(AC[4])) for s in(-1,1) for q in(3,6)]
    # la calotte bombée
    ty=cy-ht
    for y in range(-15,11):
        for x in range(-r,r+1):
            e=(y/ry if y>0 else y/11.5); q=(x/r)**2+e*e
            if q<=1: v=2.9-(x/r)*1.35-(y/12)*1.25-q*.7; d.point((cx+x,ty+y),fill=rgb(teinte(AC,v+.25)))
    d.arc([cx-r,ty-ry,cx+r,ty+ry],5,175,fill=rgb(AC[0]))
    for a in(.5,1.35,2.2,2.95): d.line([(cx+math.cos(a)*7,ty-3+math.sin(a)*3),(cx+math.cos(a)*(r-1),ty+math.sin(a)*(ry-1))],fill=rgb(AC[1]))
    for k in range(13): a=.12+k*.243; d.point((cx+math.cos(a)*(r-3),ty-1+math.sin(a)*(ry-2.4)),fill=rgb(AC[5] if a>1.3 else AC[4]))
    # la guérite d'observation et le trou d'homme
    X,Y=cx-3,ty-6; d.ellipse([X-7,Y-1,X+7,Y+5],fill=rgb(AC[1])); d.rectangle([X-6,Y-4,X+6,Y+2],fill=INK); d.ellipse([X-6,Y-1,X+6,Y+4],fill=INK)
    for x in range(-5,6): v=3.8-abs(x+2)*.4; e=round(2.4*math.sqrt(1-(x/5.6)**2)); d.line([(X+x,Y-4),(X+x,Y+e)],fill=rgb(teinte(AC,v)))
    d.ellipse([X-6,Y-7,X+6,Y-2],fill=INK); d.ellipse([X-5,Y-7,X+5,Y-3],fill=rgb(AC[3])); d.arc([X-5,Y-7,X+5,Y-3],170,310,fill=rgb(AC[5])); d.line([(X-3,Y),(X+3,Y)],fill=INK); d.line([(X+4,Y-1),(X+5,Y-1)],fill=INK)
    q=[(-13,-3),(-10,-5),(9,-6),(13,-2)][f]; d.point([(cx+q[0],ty+q[1]),(cx+q[0]+1,ty+q[1])],fill=rgb('#f4fafa')); d.point((cx+q[0],ty+q[1]-1),fill=rgb(AC[5]))      # un reflet passe
    im=cerne(im); d=ImageDraw.Draw(im)
    # deux canons jumeaux de 75 : parallèles, chacun sort de son embrasure, au ras du tambour
    for ex,ey in((16,-1),(5,4)):
        X,Y=cx+ex,cy-3+ey
        d.rounded_rectangle([X-4,Y-4,X+4,Y+4],2,fill=INK); d.rounded_rectangle([X-3,Y-3,X+3,Y+3],1,fill=rgb(AC[1])); d.line([(X-3,Y-3),(X+2,Y-3)],fill=rgb(AC[4])); d.ellipse([X-2,Y-2,X+3,Y+3],fill=INK)
        L=22; k=.27; fx=X+L; fy=Y+L*k
        for w,c in((7,None),(5,AC[1:6])):
            if c is None:
                for i in range(L+2): d.line([(X+i,round(Y+i*k)-3),(X+i,round(Y+i*k)+3)],fill=INK)
            else: tube(d,X,Y,fx,fy,5,c)
        for i in(0,1): x=X+8+i; y=round(Y+(8+i)*k); d.line([(x,y-3),(x,y+3)],fill=rgb(AC[3] if i==0 else AC[1]))   # la frette
        for i in range(3): x=X+L-2+i; y=round(Y+(L-2+i)*k); d.line([(x,y-2),(x,y+2)],fill=rgb(AC[2])); d.line([(x,y-2),(x,y-1)],fill=rgb(AC[4])); d.point((x,y-3),fill=INK); d.point((x,y+3),fill=INK)
        x,y=round(fx)+1,round(fy); d.line([(x,y-2),(x,y+2)],fill=INK); d.line([(x+1,y-2),(x+1,y+2)],fill=INK)                     # la bouche
        if ex==6:
            for i in range(4): d.point((x+3+i+round(math.sin(f*1.57+i)),y-2-i*2),fill=(214,212,206,170-i*36))
    return im,cx,cy+4
def peniche(g,f):                                  # la proue au loin, la poupe vers nous ; longue de soixante-quatre pixels sur l'eau
    b=[0,0,1,1][f]; W,H=64,128; cx=32; im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); y0,y1=16+b,100+b; R=random.Random(3)
    def dem(y):
        if y<y0 or y>y1: return -1
        w=15.0
        if y<y0+18: t=(y-y0)/18; w*=math.sqrt(max(0,1-(1-t)**2))
        if y>y1-9: t=(y1-y)/9; w*=.7+.3*math.sqrt(max(0,1-(1-t)**2))
        return int(w)
    def rang(y,m,c): w=dem(y); w-m>=0 and w>=0 and d.line([(cx-w+m,y+0),(cx+w-m,y)],fill=rgb(c))
    # la coque : goudron, liston vert et blanc, ligne de flottaison rouge
    for k,c in((10,'#6e2a22'),(9,'#a8402e'),(8,'#1c1a20'),(7,'#26242c'),(6,'#302e38'),(5,'#26242c'),(4,'#302e38'),(3,'#f0e8d0'),(2,'#2c6a4a'),(1,'#1c4a34')):
        for y in range(y0,y1+1):
            w=dem(y); w>=0 and d.line([(cx-w,y+k),(cx+w,y+k)],fill=rgb(c))
    for x in range(-9,10,3): d.point((cx+x,y1+6),fill=rgb('#4a4854'))
    # le pont : plat-bord clair, bordé de bois
    for y in range(y0,y1+1):
        rang(y,0,'#d8c89c'); rang(y,1,'#8a6a44'); rang(y,2,'#a88458' if y%3 else '#8a6a44')
        w=dem(y); w>3 and (d.point((cx+w,y),fill=rgb('#8c7a54')),d.point((cx+w-1,y),fill=rgb('#6a4e32')))
    # la proue : guindeau, ancre, bollards, cordage lové
    Y=y0+8; d.rectangle([cx-6,Y,cx+6,Y+3],fill=rgb('#3a2a20')); d.rectangle([cx-5,Y,cx+5,Y+1],fill=rgb('#a07848')); [d.line([(cx+x,Y),(cx+x,Y+3)],fill=rgb('#5a3e28')) for x in(-3,0,3)]; d.line([(cx,y0+1),(cx,Y-1)],fill=rgb('#4a4a52'))
    d.arc([cx-4,y0+1,cx+4,y0+6],10,170,fill=rgb('#2a2a32')); d.line([(cx-3,y0+2),(cx+3,y0+2)],fill=rgb('#2a2a32'))
    for s in(-1,1): d.rectangle([cx+s*10-1,Y+6,cx+s*10+1,Y+8],fill=rgb('#26242c')); d.point((cx+s*10-1,Y+6),fill=rgb('#8a8a94'))
    d.ellipse([cx-5,Y+5,cx+3,Y+10],outline=rgb('#e0cc98')); d.ellipse([cx-3,Y+6,cx+1,Y+9],outline=rgb('#b89c64'))
    # la cale : panneaux bombés, deux enlevés sur le charbon, bâche tendue à l'avant
    a,z=y0+22,y1-36
    d.rectangle([cx-11,a-1,cx+11,z+5],fill=INK); d.rectangle([cx-10,a,cx+10,z+4],fill=rgb('#6a4a2e'))
    for y in range(a-3,z+1):
        n=(y-a+3)//6; e=(y-a+3)%6
        for x in range(-10,11):
            c=['#7c5a3a','#96704a','#b08a5c','#caa674'][max(0,min(3,int(2.4-abs(x+3)*.2)))]
            if n in(4,5): c=R.choice(('#16141a','#24222c','#34323e','#5a5866')) if abs(x)<10 and not(n==4 and e==0) else '#4a3420'
            elif n<3: c=['#33503e','#436a50','#578664','#74a47e'][max(0,min(3,int(2.6-abs(x+3)*.22-(1 if e==5 else 0))))]
            elif e==5: c='#54381f'
            elif e==0: c='#dcbc8a' if x<4 else c
            d.point((cx+x,y),fill=rgb(c))
    for y in(a+2,a+9): d.line([(cx-10,y),(cx+10,y+1)],fill=rgb('#e4d6a8')); d.point((cx-12,y),fill=rgb('#e4d6a8')); d.point((cx+12,y+1),fill=rgb('#e4d6a8'))
    d.line([(cx-10,z+1),(cx+10,z+1)],fill=INK); d.rectangle([cx-10,z+2,cx+10,z+4],fill=rgb('#7a5636')); d.line([(cx-10,z+2),(cx+10,z+2)],fill=rgb('#a87c50'))
    # la pelle plantée dans le charbon
    y=a+27; d.line([(cx+4,y),(cx+9,y-9)],fill=rgb('#d8b078')); d.rectangle([cx+2,y-1,cx+4,y+1],fill=rgb('#9aa8b4'))
    # la timonerie : toit débordant, fenêtres sur trois côtés, porte
    t=z+10; m=t+9                                   # t : haut du toit ; m : bas du toit, début du mur
    d.rectangle([cx-10,t-1,cx+10,m+13],fill=INK); d.rectangle([cx-9,m,cx+9,m+12],fill=rgb('#e8e0c8')); d.rectangle([cx+6,m,cx+9,m+12],fill=rgb('#c4b898')); d.line([(cx-9,m),(cx+9,m)],fill=rgb('#8a7c60'))
    d.rectangle([cx-9,m+9,cx+9,m+12],fill=rgb('#2c6a4a')); d.line([(cx-9,m+9),(cx+9,m+9)],fill=rgb('#4a9068'))
    for x in(-8,3): d.rectangle([cx+x,m+2,cx+x+5,m+7],fill=rgb('#5a3e28')); d.rectangle([cx+x+1,m+3,cx+x+4,m+6],fill=rgb('#2c4a64')); d.line([(cx+x+1,m+3),(cx+x+4,m+3)],fill=rgb('#5a90b0')); d.point((cx+x+1+f,m+4),fill=rgb('#d4f0fa')); d.point((cx+x+1+(f+1)%4,m+5),fill=rgb('#88c0d8'))
    d.rectangle([cx-2,m+2,cx+2,m+12],fill=rgb('#1c4a34')); d.rectangle([cx-1,m+3,cx+1,m+12],fill=rgb('#3a7a58')); d.rectangle([cx-1,m+4,cx+1,m+6],fill=rgb('#88c0d8')); d.point((cx+1,m+9),fill=rgb('#f0c850'))
    d.rectangle([cx-11,t-1,cx+11,m],fill=INK)
    for y in range(t,m):
        for x in range(-10,11): d.point((cx+x,y),fill=rgb('#6e2018' if y==m-1 else '#f0907a' if y==t and x<7 else ['#8e2c22','#b43c2c','#cc5440'][0 if x>7 else 1 if (x+10)%4==0 or x>2 else 2]))
    # le tuyau et sa fumée, le pot de fleurs, la bouée
    d.rectangle([cx+4,t-6,cx+8,t+3],fill=INK); d.rectangle([cx+5,t-5,cx+7,t+2],fill=rgb('#3c3a46')); d.line([(cx+5,t-5),(cx+5,t+2)],fill=rgb('#74727e')); d.line([(cx+4,t-6),(cx+8,t-6)],fill=rgb('#8a8894'))
    d.rectangle([cx-8,t+2,cx-4,t+4],fill=rgb('#7a4426')); [d.point((cx-8+i,t+1-(i+f//2)%2),fill=rgb('#e8486a' if i%2 else '#5a9a4a')) for i in range(5)]
    # la poupe : barre, safran, bouée, pavillon
    y=y1-2; d.line([(cx,y-4),(cx,y+2)],fill=rgb('#5a3e28')); d.rectangle([cx-2,y1+1,cx+2,y1+12],fill=INK); d.rectangle([cx-1,y1+1,cx+1,y1+11],fill=rgb('#8a6038')); d.line([(cx-1,y1+1),(cx-1,y1+11)],fill=rgb('#b88a54')); [d.line([(cx-1,q),(cx+1,q)],fill=rgb('#3a3a44')) for q in(y1+4,y1+8)]
    for s in(-1,1): d.rectangle([cx+s*8-1,y1-4,cx+s*8+1,y1-2],fill=rgb('#26242c')); d.point((cx+s*8-1,y1-4),fill=rgb('#8a8a94'))
    im=cerne(im); d=ImageDraw.Draw(im)
    for s,yy in((-1,a+6),(1,a+20),(-1,a+34)): X=cx+s*16; d.ellipse([X-2,yy-3,X+2,yy+3],fill=INK); d.line([(X-1,yy-2),(X-1,yy+2)],fill=rgb('#c8a468')); d.line([(X,yy-2),(X,yy+2)],fill=rgb('#94703e'))        # défenses en cordage
    X=cx-11; q=[0,1,2,1][f]; d.line([(X-1,y1-22),(X-1,y1-3)],fill=INK); d.line([(X,y1-22),(X,y1-3)],fill=rgb('#d8b078')); d.line([(X+1,y1-22),(X+1,y1-3)],fill=INK)
    for i in range(9): yy=y1-22+round(math.sin(i*.8+f*1.57)*.8); d.line([(X-2-i,yy-1),(X-2-i,yy+6)],fill=INK); d.line([(X-2-i,yy),(X-2-i,yy+5)],fill=rgb(('#3a5ab0','#f6f0e0','#d0402e')[i//3]))
    for i in range(5): r=1+i*.5; x=cx+6+math.sin(i*.9+f*1.57)*1.6+i*.6; yy=t-9-i*4-(f&1); d.ellipse([x-r,yy-r,x+r,yy+r],fill=(206,202,206,150-i*26))
    for s in(-1,1): d.line([(cx+s*(13+f),y1+12),(cx+s*(19+f),y1+9)],fill=(214,232,236,130)); d.line([(cx+s*17,y0+22+f*3),(cx+s*19,y0+30+f*3)],fill=(214,232,236,110))
    return im,cx,62
