# Outils communs des dessins debout : cerne, miroir, boîtes tournées (Sol), formes rondes (Pt). Lumière en haut à gauche.
import math,random
from PIL import Image,ImageDraw,ImageChops
INK=(34,18,26,255)
def rgb(c): return tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
def cerne(im,c=INK):
    a=im.getchannel('A').point(lambda v:255 if v>90 else 0); g=a
    for d in((1,0),(-1,0),(0,1),(0,-1)): g=ImageChops.lighter(g,ImageChops.offset(a,*d))
    o=Image.new('RGBA',im.size,(0,0,0,0)); o.paste(c,(0,0),g); o.alpha_composite(im); return o
mir=lambda s:(s[0].transpose(Image.FLIP_LEFT_RIGHT),s[0].width-1-s[1],s[2])
BL=('#3a5a94','#263c6a','#5f84bc');VE=('#93a07c','#66754e','#b8c4a0')
S=6
class Sol:
    def __init__(s,w,h,ox,oy,th): s.im=Image.new('RGBA',(w,h),(0,0,0,0)); s.w,s.h,s.ox,s.oy,s.c,s.s=w,h,ox,oy,math.cos(th),math.sin(th); s.l=[]
    def p(s,u,v,z): return(u*s.c-v*s.s+s.ox,(u*s.s+v*s.c)*.62-z*.88+s.oy)
    def cle(s,u,v,z=0): return u*s.s+v*s.c+z*.01
    def poly(s,pts,c,ink=1):
        m=Image.new('L',(s.w*S,s.h*S),0); ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in pts],fill=255); m=m.resize((s.w,s.h),Image.BOX).point(lambda v:255 if v>=118 else 0)
        if ink:
            g=m
            for d in((1,0),(-1,0),(0,1),(0,-1)): g=ImageChops.lighter(g,ImageChops.offset(m,*d))
            s.im.paste(INK,(0,0),g)
        s.im.paste(rgb(c),(0,0),m); return m
    def lig(s,a,b,w,c,ink=1):
        (x0,y0),(x1,y1)=a,b; l=math.hypot(x1-x0,y1-y0)
        if l<.6: x1,y1=x0,y0-.6; l=.6
        nx,ny=-(y1-y0)/l*w/2,(x1-x0)/l*w/2; m=s.poly([(x0+nx,y0+ny),(x1+nx,y1+ny),(x1-nx,y1-ny),(x0-nx,y0-ny)],c[1],ink)
        if w>=2: s.im.paste(rgb(c[2]),(0,0),ImageChops.subtract(m,ImageChops.offset(m,0,1))); s.im.paste(rgb(c[0]),(0,0),ImageChops.subtract(m,ImageChops.offset(m,0,-1)))
    def boite(s,u0,u1,v0,v1,z0,z1,c,a=0,b=0,e=0,plus=None): s.l.append((s.cle((u0+u1)/2,(v0+v1)/2,z0*60),lambda:s._b(u0,u1,v0,v1,z0,z1,c,a,b,e,plus)))
    def _b(s,u0,u1,v0,v1,z0,z1,c,a,b,e,plus):    # a, b : retrait du haut à l'arrière et à l'avant ; e : sur les côtés
        B=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]; H=[(u0+a,v0+e),(u1-b,v0+e),(u1-b,v1-e),(u0+a,v1-e)]; N=[(0,-1),(1,0),(0,1),(-1,0)]; F=[]
        for i in range(4):
            j=(i+1)%4; q=[s.p(*B[i],z0),s.p(*B[j],z0),s.p(*H[j],z1),s.p(*H[i],z1)]; nx=N[i][0]*s.c-N[i][1]*s.s; ny=N[i][0]*s.s+N[i][1]*s.c
            aire=sum(q[k][0]*q[(k+1)%4][1]-q[(k+1)%4][0]*q[k][1] for k in range(4))
            if ny>.02 or (abs(ny)<=.02 and 0) or (a or b or e) and ny>-.45 and aire<0 and ny>.02: F.append((ny,q,c[1] if nx<.35 else c[0]))
        for ny,q,k in sorted(F,key=lambda t:t[0]): s.poly(q,k)
        m=s.poly([s.p(x,y,z1) for x,y in H],c[2]); 
        if plus: plus(s)
    def canon(s,u0,v0,z0,u1,v1,z1,w,c): s.l.append((s.cle(u1*.6+u0*.4,v1*.6+v0*.4,z0*60),lambda:s.lig(s.p(u0,v0,z0),s.p(u1,v1,z1),w,c)))
    def roue(s,u,v,z,r,c,ink=1):
        def f():
            P=[s.p(u+math.cos(k*.5236)*r,v,z+math.sin(k*.5236)*r) for k in range(12)]
            if abs(s.c)<.3: s.lig(s.p(u,v,z-r),s.p(u,v,z+r),2.4,c,ink); return
            s.poly(P,c[1],ink); s.poly([(s.p(u,v,z)[0]+(x-s.p(u,v,z)[0])*.62,s.p(u,v,z)[1]+(y-s.p(u,v,z)[1])*.62) for x,y in P],c[0],0)
            for k in(0,1.5708): s.lig(s.p(u+math.cos(k)*r*.8,v,z+math.sin(k)*r*.8),s.p(u-math.cos(k)*r*.8,v,z-math.sin(k)*r*.8),1,(c[1],)*3,0)
            x,y=s.p(u,v,z); s.im.putpixel((int(x),int(y)),rgb(c[2]))
        s.l.append((s.cle(u,v,z),f))
    def fin(s):
        for _,f in sorted(s.l,key=lambda t:t[0]): f()
        return s.im,s.ox,s.oy
FER=('#3c4450','#667280','#9aa8b4');BO=('#5a3a24','#8a6038','#b08450');CAN=('#465a4c','#6c8268','#98ac8c');NO=('#221c24','#38323c','#565060')
A7=('#465238','#6e7c58','#96a27a');GB=('#5a5030','#857648','#ac9c68');KG=('#3c463c','#606c5a','#88947c');SCH=('#4a5a68','#7488a0','#a0b2c4')
SACS=('#86683e','#b8965e','#d8bc84')
class Pt:                                          # formes rondes, ombre en bas à droite
    def __init__(s,w,h,ox,oy,k=1): s.im=Image.new('RGBA',(w,h),(0,0,0,0)); s.w,s.h,s.ox,s.oy,s.k=w,h,ox,oy,k
    def q(s,x,y): return((x*s.k+s.ox)*8,(y*s.k+s.oy)*8)
    def m(s,f): m=Image.new('L',(s.w*8,s.h*8),0); f(ImageDraw.Draw(m)); return m.resize((s.w,s.h),Image.BOX).point(lambda v:255 if v>=120 else 0)
    def pose(s,m,c,omb=1,lum=1,ink=1):
        o,b,h=c if isinstance(c,(tuple,list)) else (c,c,c)
        if ink:
            g=m
            for d in((1,0),(-1,0),(0,1),(0,-1)): g=ImageChops.lighter(g,ImageChops.offset(m,*d))
            s.im.paste(INK,(0,0),g)
        s.im.paste(rgb(b),(0,0),m); s.im.paste(rgb(o),(0,0),ImageChops.subtract(m,ImageChops.offset(m,-omb,-omb))); s.im.paste(rgb(h),(0,0),ImageChops.subtract(m,ImageChops.offset(m,lum,lum)))
    def poly(s,p,c,**k): s.pose(s.m(lambda d:d.polygon([s.q(*a) for a in p],fill=255)),c,**k)
    def ell(s,x,y,a,b,c,**k): s.pose(s.m(lambda d:d.ellipse([*s.q(x-a,y-b),*s.q(x+a,y+b)],fill=255)),c,**k)
    def lig(s,p,w,c,**k):
        def f(d):
            l=[s.q(*a) for a in p]; r=w*s.k*4; d.line(l,fill=255,width=int(r*2))
            for x,y in l: d.ellipse([x-r,y-r,x+r,y+r],fill=255)
        s.pose(s.m(f),c,**k)
    def pt(s,x,y,c,w=1,h=1): X,Y=round(x*s.k+s.ox),round(y*s.k+s.oy); ImageDraw.Draw(s.im).rectangle([X,Y,X+w-1,Y+h-1],fill=rgb(c))
