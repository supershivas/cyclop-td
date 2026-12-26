# Ce qui tire, brûle et explose : flammes de cinq tailles, explosions de trois tailles, munitions en seize directions, piles de munitions.
import math,random
from PIL import Image,ImageDraw
from debout_outils import INK,rgb,cerne
FEU=['#4a0e0a','#a3200e','#e8480f','#ff8a1e','#ffcb3c','#fff6c4']
def bruit(R,w,h): return [[R.random() for _ in range(w)] for _ in range(h)]
def lis(N,x,y):                                    # bruit doux, qui boucle en hauteur comme en largeur
    h,w=len(N),len(N[0]); x0,y0=math.floor(x),math.floor(y); u,v=x-x0,y-y0; u=u*u*(3-2*u); v=v*v*(3-2*v); a=lambda i,j:N[j%h][i%w]
    return (a(x0,y0)*(1-u)+a(x0+1,y0)*u)*(1-v)+(a(x0,y0+1)*(1-u)+a(x0+1,y0+1)*u)*v
def flamme(w,h,g,n=8):                             # des langues qui montent et se détachent ; huit images en boucle parfaite
    R=random.Random(g*31+w); e=max(3.2,w/4.2); P=6; N=bruit(R,16,P); N2=bruit(R,16,P*2); pic=[(R.uniform(-.62,.62),R.uniform(.55,.85),R.uniform(.2,.34)) for _ in range(3 if w>20 else 2 if w>12 else 1)]+[(R.uniform(-.12,.12),1,.42)]; out=[]
    for f in range(n):
        W,H=w+6,h+8; im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); cx=W/2
        for y in range(H-1):
            t=(H-2-y)/h                            # 0 au pied, 1 à la pointe
            for x in range(W):
                u=(x+.5-cx)/(w/2)+math.sin(t*4+f*2*math.pi/n)*.16*t
                env=max(1-abs(u-a*(1-t*.3))/max(.06,(l+.55*(1-t)**1.4)*(1-(t/z)**3)) if t<z else -1 for a,z,l in pic)
                b=lis(N,x/e,y/e*.8+f*P/n)*.7+lis(N2,x/e*2+3,y/e*1.6+f*P*2/n)*.3
                v=env*1.05-t*.85+(b-.5)*(1.25+t*.9)+.12
                if t<.05: v-=abs(u)*.5
                if v>.02: k=0 if v<.1 else 1 if v<.22 else 2 if v<.42 else 3 if v<.68 else 4 if v<1.02 else 5; d.point((x,y),fill=rgb(FEU[k]))
        out.append((im,int(cx),H-2))
    return out
def explosion(taille,g):                           # 0 grenade, 1 obus de 75, 2 bombe et gros obus ; dix images
    r=[9,16,25][taille]; R=random.Random(g*7+taille); W,H=int(r*3.6)+8,int(r*4)+10; cx,cy=W//2,H-int(r*.8)-4; out=[]; M=[7,14,24][taille]
    B=[(R.uniform(-1,1),R.uniform(.25,1.15),R.uniform(.55,1),R.uniform(0,.22)) for _ in range(M)]; T=[(R.uniform(-1.25,1.25),R.uniform(.7,1.5),R.random()) for _ in range([5,12,20][taille])]
    for f in range(10):
        im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); t=f/9
        if f==0: d.ellipse([cx-r*.75,cy-r*.6,cx+r*.75,cy+r*.45],fill=rgb('#fffbe0')); [d.polygon([(cx+math.cos(a)*r*1.05,cy+math.sin(a)*r*.8),(cx+math.cos(a+.35)*r*.4,cy+math.sin(a+.35)*r*.4),(cx+math.cos(a-.35)*r*.4,cy+math.sin(a-.35)*r*.4)],fill=rgb('#ffd860')) for a in(k*math.pi/4+.2 for k in range(8))]; d.ellipse([cx-r*.45,cy-r*.4,cx+r*.45,cy+r*.3],fill=rgb('#ffffff')); out.append((im,cx,cy)); continue
        L=[]
        for x,h,s,q in B:
            k=max(0,t-q*.4); m=1-(1-k)**2.4; X=cx+x*r*(.3+m*.75); Y=cy-h*r*2.05*m*(1-abs(x)*.45); q2=r*.36*s*(.7+m*.75)*(1 if t<.6 else max(0,1-(t-.6)*2.1)); L.append((Y,X,q2,t*1.15+q*.8-h*.12))
        for c0,dx in((1,0),(0,0)):
            for Y,X,q2,a in sorted(L,key=lambda e:e[0]):
                if q2<.8: continue
                C=('#fff6c4','#ffcb3c','#ff8a1e') if a<.2 else('#ffcb3c','#ff8a1e','#c8381a') if a<.36 else('#e8480f','#8a2a1a','#4a2420') if a<.5 else('#8c8078','#6a605c','#4a4244') if taille else('#c8bca4','#a49880','#80745e')
                if c0: d.ellipse([X-q2-1,Y-q2-1,X+q2+1,Y+q2+1],fill=rgb('#2a1a1c')); continue
                d.ellipse([X-q2,Y-q2,X+q2,Y+q2],fill=rgb(C[2])); d.ellipse([X-q2,Y-q2,X+q2*.55,Y+q2*.5],fill=rgb(C[1])); d.ellipse([X-q2*.75,Y-q2*.8,X,Y-q2*.1],fill=rgb(C[0]))
        for x,h,c in T:                            # mottes et éclats
            k=t*1.15; X=cx+x*r*1.5*k; Y=cy-(h*r*4.2*k-r*4.6*k*k)
            if k<1.05 and Y<cy+3: d.rectangle([X,Y,X+(1 if taille and c>.4 else 0),Y+(1 if taille>1 and c>.6 else 0)],fill=rgb('#ffcb3c' if c<.25 and t<.6 else '#3a2718' if c<.7 else '#6a4a2e'))
        out.append((im,cx,cy))
    return out
def tourne(n,dess,w=22):                           # dessine à plat, au quadruple, puis tourne : seize directions nettes
    out=[]
    for r in range(16):
        a=r*math.pi/8; c,s=math.cos(a),math.sin(a); im=Image.new('RGBA',(w,w),(0,0,0,0)); d=ImageDraw.Draw(im); px={}
        for y in range(w):
            for x in range(w):
                X,Y=x-w//2,y-w//2; u=X*c+Y*s; v=-X*s+Y*c; k=dess(u,v if math.cos(a)>-.01 else -v)
                if k: d.point((x,y),fill=rgb(k))
        out.append((cerne(im),w//2,w//2))
    return out
def m_obus(u,v):                                   # obus de 75 : corps d'acier, ceinture de cuivre, ogive claire
    if -5<=u<=5 and abs(v)<=(1.6 if u<1.6 else 1.6-(u-1.6)*.42): return '#e8b040' if u<-3.4 else '#fff0b0' if u>3.6 else '#d86a2c' if -1.4<u<-.2 else '#c4d0d8' if v<-.4 else '#7a8894'
def m_bombe(u,v):                                  # la bombe à ailettes du crapouillot
    if u<-2.6 and u>=-6.4: return '#e8392c' if abs(abs(v)-(-u-2.6)*.8)<1 else '#4a4a52' if abs(v)<.8 else None
    if (u-1.2)**2/18+v*v/9<=1: return '#ffd860' if u>3.8 else '#9ab070' if v<-1 else '#4c5c38' if v>1 else '#6e8450'
def m_gros(u,v):                                   # le gros obus : noir, deux bandes rouges
    if -7<=u<=7.4 and abs(v)<=(2.6 if u<2.6 else 2.6-(u-2.6)*.5): return '#ff5a3c' if -2.6<u<-.8 or -6<u<-4.6 else '#8a8494' if v<-1 else '#4a4654' if v<1.2 else '#2c2834'
def m_ami(u,v): k=m_gros(u,v); return {'#ff5a3c':'#6ab4ff'}.get(k,k)
def m_aerien(u,v):                                 # la bombe d'avion : ventrue, empennage carré
    if -7<=u<-3.6 and abs(v)<=2.6: return '#c8a040' if abs(v)>1.7 or u<-5.8 else '#6a5a30'
    if (u-.6)**2/24+v*v/8<=1: return '#ffd860' if u>4 else '#8a8f98' if v<-.8 else '#565b66'
def m_manche(u,v):                                 # la grenade à manche
    if 1.2<=u<=4.6 and abs(v)<=1.9: return '#8a8f7c' if v<-.6 else '#50564a'
    if -4.6<=u<1.2 and abs(v)<=.8: return '#e0b070' if u>-3.6 else '#c84434'
def m_oeuf(u,v):                                   # la grenade ronde, quadrillée, sa cuillère
    if u*u+v*v<=6.4: return '#a4c070' if u-v>1.6 else '#3e5230' if int(u+9)%2 and int(v+9)%2 else '#6a8a48'
    if 2<=u<=3.8 and abs(v)<=1: return '#e0c060'
def m_dynamite(u,v):
    if -3.8<=u<=3.4 and abs(v)<=1.6: return '#f4e0b0' if -.6<u<.6 else '#ff6a50' if v<-.5 else '#c02c24'
    if 3.4<u<5 and abs(v)<.7: return '#d8c8a0'
MUN={'t_obus':m_obus,'t_bombe':m_bombe,'t_gros':m_gros,'t_ami':m_ami,'t_aerien':m_aerien,'t_manche':m_manche,'t_oeuf':m_oeuf,'t_dynamite':m_dynamite}
def pile(genre):                                   # la réserve posée à côté de l'arme : on voit ce qu'elle tire
    im=Image.new('RGBA',(26,24),(0,0,0,0)); d=ImageDraw.Draw(im); r=lambda x0,y0,x1,y1,c:d.rectangle([x0,y0,x1,y1],fill=rgb(c))
    if genre=='p_bande':                           # caisse verte et bande de cartouches qui déborde
        r(4,13,17,20,'#4e6a40'); r(4,13,17,14,'#7a9a62'); r(5,17,16,17,'#3a5030'); r(9,15,12,18,'#e8dcb0'); r(5,10,16,12,'#2c2420')
        for x in range(5,17,2): r(x,9,x,11,'#f0c040'); d.point((x,8),fill=rgb('#fff0b0'))
        for i in range(5): r(18+i%2,12+i*2,20+i%2,12+i*2,'#f0c040')
    if genre=='p_obus':                            # râtelier : cinq obus debout
        for i,x in enumerate((4,8,12,16,20)): r(x,9,x+2,17,'#d8a030'); d.line([(x,9),(x,17)],fill=rgb('#ffe08a')); r(x,5,x+2,8,'#8a98a4'); d.point((x+1,4),fill=rgb('#c4d0d8')); r(x,8,x+2,8,'#c85a2c')
        r(2,16,24,19,'#7a5430'); r(2,16,24,16,'#b08450'); r(3,19,23,20,'#4e321c')
    if genre=='p_bombe':                           # trois bombes à ailettes en tas
        for x,y in((3,14),(12,14),(8,7)): d.ellipse([x+2,y,x+9,y+6],fill=rgb('#6e8450')); d.ellipse([x+3,y,x+7,y+2],fill=rgb('#9ab070')); r(x+9,y+2,x+10,y+4,'#ffd860'); d.line([(x,y),(x+2,y+3)],fill=rgb('#e8392c')); d.line([(x,y+6),(x+2,y+3)],fill=rgb('#e8392c'))
    if genre=='p_grenade':                         # caisse ouverte de grenades
        r(4,12,20,20,'#8a6038'); r(4,12,20,12,'#c89a60'); r(5,16,19,16,'#6a4626'); r(5,9,19,11,'#3a2618')
        for x in(6,10,14,18): d.ellipse([x-1,8,x+1,11],fill=rgb('#6a8a48')); d.point((x-1,8),fill=rgb('#b4d080')); d.point((x,7),fill=rgb('#e0c060'))
    if genre=='p_groupe':                          # groupe électrogène et son câble
        r(3,9,15,19,'#5a6878'); r(3,9,15,10,'#8c9cac'); r(5,12,8,16,'#2a2c34'); r(10,12,13,13,'#ffd860'); r(16,6,17,12,'#3a3a44'); r(4,20,6,20,'#22181c'); r(12,20,14,20,'#22181c'); d.line([(15,18),(19,20),(24,19)],fill=rgb('#1c1a20'))
    return cerne(im),13,19
PILES=['p_bande','p_obus','p_bombe','p_grenade','p_groupe']
TAILLES=[(6,7),(11,14),(18,23),(28,33),(42,46)]
def feux(A):
    for i,(w,h) in enumerate(TAILLES): A['flamme_'+str(i)]=[s for g in range(2) for s in flamme(w,h,g+1)]
    for t in range(3): A['explosion_'+str(t)]=explosion(t,3)
    for n,f in MUN.items(): A[n]=tourne(n,f)
    for n in PILES: A[n]=[pile(n)]
    im=Image.new('RGBA',(22,18),(0,0,0,0)); d=ImageDraw.Draw(im); d.ellipse([3,6,18,14],fill=rgb('#4a5046')); d.ellipse([3,5,18,12],fill=rgb('#7c8672')); d.ellipse([5,5,14,9],fill=rgb('#a8b49a')); d.ellipse([8,4,13,8],fill=rgb('#c02c24')); d.point((9,5),fill=rgb('#ffb0a0')); [d.point((x,9),fill=rgb('#d8a038')) for x in(5,16)]; A['a_mine']=[(cerne(im),11,11)]
