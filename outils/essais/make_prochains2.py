# Essais des événements de carte, troisième série : le camion de munitions, la mine géante, le vent sur le feu. python3 outils/essais/make_prochains2.py
import math,random,sys,os,json
ICI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,ICI); sys.path.insert(0,os.path.join(ICI,'..'))
from PIL import Image,ImageDraw
from debout_outils import INK,rgb,cerne,Sol,NO,FER
from debout_ouvrages import AC,teinte
from make_prochains import BO,TE,icone
KA=('#3a4430','#5e6c48','#8a9868'); BQ=('#7a4c14','#d09030','#ffe08a'); RG=('#7a1c18','#d8382a','#ff8a6a'); PL=('#5a3a22','#8a6038','#b88a58')
def camion(f,mort=0):                       # f : seizième de tour, à l'écran ; l'avant vers +u
    s=Sol(84,76,42,48,f/16*2*math.pi); K=('#17131a','#2a242c','#443a40') if mort else KA; P=('#17131a','#2e262a','#4c4044') if mort else PL; R=NO
    for u in(-17,15):
        for v in(-10,10): s.roue(u,v,5,5.4,R)
    s.boite(-26,24,-7,7,6,9,NO)                       # le châssis
    s.boite(-28,5,-11,11,9,12,P)                      # le plateau
    if not mort:
        for i in range(5):                            # deux rangs d'obus debout, ogive rouge
            for j in range(3):
                u,v=-24+i*6,-7+j*7; s.canon(u,v,12,u,v,21,4.6,BQ); s.canon(u,v,21.6,u,v,24.5,3.2,RG)
        for v in(-11,11): s.boite(-28,5,v-.8,v+.8,12,17,P)
        s.boite(4,6,-11,11,12,20,P)
    s.boite(6,15,-9,9,9,25 if not mort else 18,K,a=1,b=1 if not mort else 3)      # la cabine
    s.boite(15,26,-7,7,9,18 if not mort else 15,K,b=1.5)                            # le capot
    if not mort:
        s.boite(25.6,26.6,-5,5,10,16,FER)
        for v in(-6,6): s.canon(26,v,15,28,v,15,3.6,('#c88a20','#ffd860','#fff8d0'))
        s.boite(13.6,14.6,-6.5,6.5,18,23,('#4a6a80','#8cc0d8','#d8f4ff'))
    im,x,y=s.fin(); return im,(x,y)
def detonateur(e):                          # la caisse et sa poignée : 0 levée, 1 baissée
    im=Image.new('RGBA',(34,44)); d=ImageDraw.Draw(im); cx,by=17,38; h=[13,3][e]
    d.rectangle([cx-1,by-16-h,cx+1,by-14],fill=rgb(AC[3])); d.line([(cx+1,by-16-h),(cx+1,by-14)],fill=rgb(AC[1]))
    d.rectangle([cx-9,by-19-h,cx+9,by-16-h],fill=rgb(BO[3])); d.line([(cx-9,by-19-h),(cx+9,by-19-h)],fill=rgb(BO[4])); d.line([(cx-9,by-16-h),(cx+9,by-16-h)],fill=rgb(BO[1]))
    d.polygon([(cx-10,by-14),(cx-7,by-18),(cx+12,by-18),(cx+9,by-14)],fill=rgb('#ff8a5e')); d.rectangle([cx-10,by-14,cx+9,by],fill=rgb('#c8382a')); d.polygon([(cx+10,by-14),(cx+12,by-17),(cx+12,by-3),(cx+10,by)],fill=rgb('#7a1c1c'))
    d.rectangle([cx-10,by-3,cx+9,by],fill=rgb('#962a22')); d.ellipse([cx-5,by-12,cx+4,by-3],fill=rgb('#ffe9b8')); d.line([(cx,by-11),(cx-2,by-7),(cx+1,by-7),(cx-1,by-4)],fill=rgb('#22121a'))
    return cerne(im),(cx,by-1)
def terrier(e):                             # le sol au-dessus de la mine : 0 un bombement et des sacs noirs, 1 il gonfle et se fend
    W,H=110,60; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(6); w,h=[(30,9),(48,26)][e]; cx,by=55,50
    HV=['#2c4a1c','#44702a','#62963a','#8aba50','#b4d874']; CR=['#7a6a52','#b09c78','#dccca4','#f6ecd0']
    for x in range(-w,w+1):
        t=h*(1-(x/w)**2)**.7
        for y in range(int(-9*(1-(x/w)**2)**.5),int(t)+1):
            v=2+(y/h)*1.3-x/w*.9+R.choice((-.6,0,0,.5))
            d.point((cx+x,by-9-y+0),fill=rgb(teinte(CR,v) if R.random()<(.06 if e else .16) else teinte(HV,v)))
    if e:                                   # la terre se déchire : une fente noire, la craie au bord
        for q in range(8):
            A=-3.0+q*.4+R.uniform(-.1,.1); x,y=cx+R.uniform(-3,3),by-26
            for j in range(R.randint(4,6)):
                X,Y=x+math.cos(A)*R.uniform(6,9),y+R.uniform(2,6)*(1+j*.15); 
                if abs(X-cx)>42 or Y>by-4: break
                d.line([(x,y+2),(X,Y+2)],fill=rgb('#f6ecd0'),width=2); d.line([(x,y),(X,Y)],fill=INK,width=3 if j<2 else 2); x,y=X,Y
    if e==0:
        for x in(-17,15): d.ellipse([cx+x-6,by-15,cx+x+6,by-6],fill=INK); d.ellipse([cx+x-5,by-14,cx+x+5,by-7],fill=rgb('#a8946a')); d.line([(cx+x-3,by-13),(cx+x+1,by-13)],fill=rgb('#d8c698'))
        d.line([(cx+1,by-14),(cx+1,by-34)],fill=INK,width=3); d.line([(cx+1,by-14),(cx+1,by-34)],fill=rgb(BO[4])); d.polygon([(cx+3,by-35),(cx+16,by-31),(cx+3,by-26)],fill=rgb('#e8402c')); d.line([(cx+3,by-34),(cx+12,by-31)],fill=rgb('#ff8a6a'))
    return cerne(im),(cx,by-7)
OBUS=["......o......",".....oro.....","....orrRo....","....orrRo....","...orrrRRo...","...oooooooo..","...oJjjddo...","...oJjjddo...","...oJjjddo...","...ooooooo...","...oJjjddo...","...oJjjddo...","...ooooooo..."]
POI=[".ooooooooooo.",".obbbbbbbbbo.",".ooooosooooo.",".....oso.....",".....oso.....","..ooooooooo..",".orrrrrrrrRo.",".orrwwwwrrRo.",".orwwdwwwrRo.",".orrwdwwrrRo.",".orrwwwwrrRo.",".oRRRRRRRRRo.",".ooooooooooo."]
VENT=["......oooo...",".....owwwwo..",".....oowoowo.","ooooooooooowo","owwwwwwwwwwo.","ooooooooooo..",".............","ooooooooo....","orrrrrrrroo..","ooooooooorro.","....oo..ooro.","....orooorro.",".....orrroo.."]
L=[('camion',[camion(f) for f in range(16)]),('epave',[camion(f,1) for f in range(16)]),('detonateur',[detonateur(0),detonateur(1)]),('terrier',[terrier(0),terrier(1)]),
 ('ic_camion',[icone(OBUS,{'o':'#22121a','r':'#ff6a4a','R':'#b82a20','J':'#fff0a8','j':'#f0b840','d':'#a86c1c'})]),('ic_mine',[icone(POI,{'o':'#22121a','b':'#c4965e','s':'#98a8b0','r':'#f0522a','R':'#a02a1c','w':'#fff0c8','d':'#22121a'})]),('ic_vent',[icone(VENT,{'o':'#22304a','w':'#ffffff','r':'#ff7a2a'})])]
X=Y=h=0; J={}; o=Image.new('RGBA',(700,900))
for n,l in L:
    J[n]=[]
    for im,(ox,oy) in l:
        if X+im.width>700: X=0; Y+=h; h=0
        o.paste(im,(X,Y)); J[n].append([X,Y,im.width,im.height,ox,oy]); X+=im.width; h=max(h,im.height)
o=o.crop((0,0,700,Y+h)); o.save(os.path.join(ICI,'prochains2.png')); json.dump(J,open(os.path.join(ICI,'prochains2.json'),'w')); print(o.size)
