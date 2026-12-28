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
def detonateur(e):                          # le petit exploseur de bois et sa poignée : 0 levée, 1 enfoncée
    im=Image.new('RGBA',(20,26)); d=ImageDraw.Draw(im); cx,by=9,22; h=[7,1][e]
    d.line([(cx,by-9-h),(cx,by-8)],fill=rgb(AC[4])); d.line([(cx-4,by-10-h),(cx+4,by-10-h)],fill=rgb(BO[4])); d.line([(cx-4,by-9-h),(cx+4,by-9-h)],fill=rgb(BO[1]))
    d.polygon([(cx-5,by-6),(cx-3,by-8),(cx+7,by-8),(cx+5,by-6)],fill=rgb(BO[4])); d.rectangle([cx-5,by-6,cx+5,by],fill=rgb(BO[2])); d.polygon([(cx+6,by-7),(cx+7,by-8),(cx+7,by-2),(cx+6,by)],fill=rgb(BO[0]))
    d.line([(cx-5,by-3),(cx+5,by-3)],fill=rgb(BO[1])); [d.line([(x,by-6),(x,by)],fill=rgb(AC[2])) for x in(cx-4,cx+4)]; d.point((cx,by-5),fill=rgb('#ffd860'))
    return cerne(im),(cx,by-1)
def tonneau():                              # la charge qu'il porte contre lui : un petit tonneau de poudre
    im=Image.new('RGBA',(13,10)); d=ImageDraw.Draw(im); d.rectangle([2,2,9,7],fill=rgb(BO[2])); d.line([(3,2),(8,2)],fill=rgb(BO[4])); d.line([(2,3),(9,3)],fill=rgb(BO[3])); d.line([(3,7),(8,7)],fill=rgb(BO[1]))
    for x in(3,8): d.line([(x,2),(x,7)],fill=rgb(AC[2]))
    d.rectangle([5,4,6,5],fill=rgb('#c8382a')); return cerne(im),(6,5)
def guerite():                              # la guérite réglementaire, à l'échelle du soldat (dix-sept pixels) : il y tient debout, tout juste
    W,H=26,38; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); R=random.Random(2); x0,x1,x2,y0,by=5,15,19,12,33
    BL=['#1e2c50','#2f4a86','#4a6cac']; BC=['#a8a49a','#d8d2c4','#f6f0e0']; RG=['#7a1c1c','#b8302a','#e05a44']
    for x in range(x0,x2+1):
        cote=x>x1; oy=-((x-x1)//2) if cote else 0
        for y in range(y0+oy,by+oy+1):
            q=(y-oy+(abs(x-(x0+x1)//2) if not cote else x-x1+5))%12; C=BL if q<4 else BC if q<8 else RG
            d.point((x,y),fill=rgb(C[0 if cote else 2 if x==x0 else 1]))
    d.rectangle([x0+3,y0+4,x1-3,by],fill=rgb('#120c14')); d.point([(x0+3,y0+4),(x1-3,y0+4)],fill=rgb(BC[1])); d.line([(x0+3,y0+6),(x0+3,by)],fill=rgb('#4a3428')); d.line([(x0+3,by),(x1-3,by)],fill=rgb('#5a4030'))
    som=(12,5); A,B,C_=(x0-1,y0),(x1+1,y0),(x2+1,y0-2)
    d.polygon([A,som,B],fill=rgb(AC[3])); d.polygon([B,som,C_],fill=rgb(AC[1])); d.line([(x0+2,y0-1),som],fill=rgb(AC[4])); d.line([A,B],fill=rgb(AC[4])); d.point((12,4),fill=rgb('#ffd860')); d.point((12,3),fill=rgb('#d8a838'))
    im=cerne(im); d=ImageDraw.Draw(im)
    for _ in range(9): x=R.randint(x0-1,x2+1); h=R.randint(1,3); y=by+R.randint(0,1)-(2 if x>x1 else 0); d.line([(x,y),(x,y-h)],fill=rgb(R.choice(('#4a7a30','#659230','#82ad40'))))
    return im,(11,33)
OBUS=["......o......",".....oro.....","....orrRo....","....orrRo....","...orrrRRo...","...oooooooo..","...oJjjddo...","...oJjjddo...","...oJjjddo...","...ooooooo...","...oJjjddo...","...oJjjddo...","...ooooooo..."]
POI=[".ooooooooooo.",".obbbbbbbbbo.",".ooooosooooo.",".....oso.....",".....oso.....","..ooooooooo..",".orrrrrrrrRo.",".orrwwwwrrRo.",".orwwdwwwrRo.",".orrwdwwrrRo.",".orrwwwwrrRo.",".oRRRRRRRRRo.",".ooooooooooo."]
VENT=["......oooo...",".....owwwwo..",".....oowoowo.","ooooooooooowo","owwwwwwwwwwo.","ooooooooooo..",".............","ooooooooo....","orrrrrrrroo..","ooooooooorro.","....oo..ooro.","....orooorro.",".....orrroo.."]
L=[('camion',[camion(f) for f in range(16)]),('epave',[camion(f,1) for f in range(16)]),('detonateur',[detonateur(0),detonateur(1)]),('tonneau',[tonneau()]),('guerite',[guerite()]),
 ('ic_camion',[icone(OBUS,{'o':'#22121a','r':'#ff6a4a','R':'#b82a20','J':'#fff0a8','j':'#f0b840','d':'#a86c1c'})]),('ic_mine',[icone(POI,{'o':'#22121a','b':'#d8b07a','s':'#98a8b0','r':'#a87848','R':'#7e5430','w':'#ffd860','W':'#ffd860','d':'#4a2c1a'})]),('ic_vent',[icone(VENT,{'o':'#22304a','w':'#ffffff','r':'#ff7a2a'})])]
X=Y=h=0; J={}; o=Image.new('RGBA',(700,900))
for n,l in L:
    J[n]=[]
    for im,(ox,oy) in l:
        if X+im.width>700: X=0; Y+=h; h=0
        o.paste(im,(X,Y)); J[n].append([X,Y,im.width,im.height,ox,oy]); X+=im.width; h=max(h,im.height)
o=o.crop((0,0,700,Y+h)); o.save(os.path.join(ICI,'prochains2.png')); json.dump(J,open(os.path.join(ICI,'prochains2.json'),'w')); print(o.size)
