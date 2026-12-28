# L'icône du tir d'artillerie (0.41.0, demande de Jérôme : elle ne ressemblait pas aux obus). Les mêmes obus qu'en bataille (m_ami : acier sombre, bandes bleues), en grand, qui tombent le nez en bas.
import math
from PIL import Image
from debout_outils import INK,rgb,cerne
def obus(u,v,k):                                   # u : vers le nez, v : en travers ; k : taille
    u/=k; v/=k; r=3.5 if u<2 else 3.5*math.sqrt(max(0,1-((u-2)/8)**1.7))
    if not -8<=u<=9 or r<.6 or abs(v)>r: return None
    c=0 if v<-1.5 else 1 if v<1.2 else 2
    if u>7.2: return ('#fff6c4','#f4c040','#b87820')[c]
    if -7<u<-5 or -2.2<u<.2: return ('#a8d8ff','#4a9cf0','#2a5cb0')[c]
    return ('#b4b0c4','#5c5870','#343044')[c]
def flamme(u,v,k,g):                               # la traînée, derrière le culot
    u=-(u/k+8); v/=k; L=12+g
    if not 0<u<L: return None
    r=3.1*(1-u/L)**.7+.5*math.sin(u*1.5+g)
    if abs(v)>r: return None
    return '#fff2b0' if abs(v)<r*.35 and u<L*.5 else '#ffb030' if abs(v)<r*.7 else '#f0522a'
def ajouter(A,n=32):
    im=Image.new('RGBA',(n,n),(0,0,0,0)); a=math.radians(112); c,s=math.cos(a),math.sin(a)
    for cx,cy,k,g in((23.5,13.5,.74,0),(6.5,12,.74,2),(14.5,18.5,1.06,1)):      # deux derrière, un devant
        l=Image.new('RGBA',(n,n),(0,0,0,0))
        for y in range(n):
            for x in range(n):
                X,Y=x-cx,y-cy; u=X*c+Y*s; v=X*s-Y*c; q=obus(u,-v,k) or flamme(u,v,k,g)
                if q: l.putpixel((x,y),rgb(q))
        l=cerne(l); im.alpha_composite(l)
    p=im.load(); plein=lambda x,y: 0<=x<n and 0<=y<n and p[x,y][3]>0 and p[x,y]!=INK
    for x,y in [(x,y) for x in range(n) for y in range(n) if p[x,y]==INK and not any(plein(x+i,y+j) for i in(-1,0,1) for j in(-1,0,1))]: p[x,y]=(0,0,0,0)      # pas de pixel d'encre perdu
    A['v_ic_barrage']=[(im,n//2,n//2)]
