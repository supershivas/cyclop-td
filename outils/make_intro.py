# Dessine les images de l'intro (assets/intro.png et data/intro.js) : personnages, regards, colosse. Python avec cairocffi et Pillow.
# Traits d'encre et ombres franches, sans lissage : des celluloïds d'animé des années 90, réduits en gros pixels.
import cairocffi as cairo
import re,sys,json,math
from PIL import Image
import os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import intro_visages as vis
E='#140a18'
hx=lambda c:tuple(int(c[i:i+2],16)/255 for i in(1,3,5))
class T:
    def __init__(s,w,h,k=1,ox=0,oy=0):
        s.w,s.h=w,h;s.su=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h);s.c=c=cairo.Context(s.su);c.set_antialias(cairo.ANTIALIAS_NONE);c.scale(k,k);c.translate(ox,oy);c.set_line_join(cairo.LINE_JOIN_ROUND);c.set_line_cap(cairo.LINE_CAP_ROUND)
    def tr(s,d):
        c=s.c;c.new_path();n=[float(x) for x in re.findall(r'-?\d+\.?\d*',d)];i=0
        for m in re.findall('[MLQCZ][^MLQCZ]*',d):
            v=[float(x) for x in re.findall(r'-?\d+\.?\d*',m)];o=m[0]
            if o=='Z':c.close_path();continue
            p={'M':2,'L':2,'Q':4,'C':6}[o]
            for j in range(0,len(v),p):
                q=v[j:j+p]
                if o=='M':c.move_to(*q)
                if o=='L':c.line_to(*q)
                if o=='C':c.curve_to(*q)
                if o=='Q':
                    x,y=c.get_current_point();a,b,e,f=q;c.curve_to(x+(a-x)*2/3,y+(b-y)*2/3,e+(a-e)*2/3,f+(b-f)*2/3,e,f)
    def f(s,d,col,ink=E,w=1.7):
        s.tr(d);s.c.set_source_rgb(*hx(col));s.c.fill_preserve()
        if ink:s.c.set_source_rgb(*hx(ink));s.c.set_line_width(w);s.c.stroke()
        else:s.c.new_path()
    def l(s,d,col=E,w=1.3):s.tr(d);s.c.set_source_rgb(*hx(col));s.c.set_line_width(w);s.c.stroke()
    def dans(s,d,*ff):                       # ombres et reflets découpés dans une forme
        s.c.save();s.tr(d);s.c.clip()
        for a in ff:s.f(a[0],a[1],None)
        s.c.restore()
    def im(s):
        s.su.flush();d=bytes(s.su.get_data());return Image.frombytes('RGBA',(s.w,s.h),d,'raw','BGRA',s.su.get_stride())
def finir(im,yeux=None):                       # finition au pixel (demande de Jérôme) : demi-teintes entre l'ombre et la lumière, traits intérieurs colorés, liseré de contre-jour, reflets
    w,h=im.size;s=im.load();o=im.copy();p=o.load();ink=(20,10,24);est=lambda x,y:0<=x<w and 0<=y<h and s[x,y][3]>127;noir=lambda c:c[:3]==ink
    lum=lambda c:c[0]*.3+c[1]*.59+c[2]*.11;mel=lambda a,b,k:tuple(round(a[i]*(1-k)+b[i]*k) for i in(0,1,2))+(255,);V=((1,0),(-1,0),(0,1),(0,-1))
    bord=set()                               # l'encre du contour, à deux pixels du vide
    for y in range(h):
        for x in range(w):
            if est(x,y) and any(not est(x+a,y+b) for a in(-2,-1,0,1,2) for b in(-2,-1,0,1,2) if abs(a)+abs(b)<3): bord.add((x,y))
    for y in range(h):
        for x in range(w):
            if not est(x,y): continue
            c=s[x,y]
            if noir(c):
                if (x,y) in bord: continue
                l=[s[x+a,y+b] for a in(-2,-1,0,1,2) for b in(-2,-1,0,1,2) if est(x+a,y+b) and not noir(s[x+a,y+b])]
                n=sum(1 for a in(-1,0,1) for b in(-1,0,1) if est(x+a,y+b) and noir(s[x+a,y+b]))
                if len(l)>9 and n<7: m=min(l,key=lum); p[x,y]=mel(ink,m,.34) # un trait fin prend la couleur de ce qu'il borde
                continue
            # demi-teinte : à moins de trois pixels d'une teinte voisine de la même matière, on tend vers elle, en trame
            best=None
            for d in(1,2,3):
                for a,b in V:
                    if est(x+a*d,y+b*d):
                        e=s[x+a*d,y+b*d]
                        if e!=c and not noir(e) and all(not noir(s[x+a*k,y+b*k]) for k in range(1,d+1)) and proche(c,e): best=(d,e);break
                if best: break
            if best and yeux and yeux[0]<x<yeux[2] and yeux[1]<y<yeux[3]: best=None   # les yeux restent nets
            if best:
                d,e=best;k=(.42,.27,.14)[d-1]
                if lum(e)>lum(c): k*=.6
                if d<3 or (x+y)%2==0: p[x,y]=mel(c,e,k)
    for y in range(h):                       # contre-jour chaud à droite, reflet froid à gauche, dégradé vers le bas
        for x in range(w):
            if not est(x,y) or noir(s[x,y]): continue
            c=p[x,y];dr=next((d for d in range(1,7) if not est(x+d,y)),0);ga=next((d for d in range(1,6) if not est(x-d,y)),0);ht=next((d for d in range(1,6) if not est(x,y-d)),0)
            if dr and dr<5 and lum(c)>30: c=mel(c,(255,232,176,255),.5 if dr<4 else .26)
            elif ht and ht<4 and lum(c)>60: c=mel(c,(255,246,214,255),.28)
            elif ga and ga<5: c=mel(c,(110,150,255,255),.34 if ga<4 else .16)
            t=max(0,(y-h*.72)/(h*.28))
            if t>0 and h<230: c=mel(c,(40,16,60,255),t*.34 if (x+y)%2 else t*.26)
            p[x,y]=c
    return o
def proche(a,b):                             # même matière : teintes voisines
    import colorsys
    A,B=[colorsys.rgb_to_hsv(*(v/255 for v in c[:3])) for c in(a,b)];d=abs(A[0]-B[0]);return min(d,1-d)<.09 or A[1]<.16 and B[1]<.3 or B[1]<.16 and A[1]<.3
PE,PO,PC='#f0b88c','#b8683c','#ffe0b8'       # peau, ombre, lumière

# Les héros : le visage et les épaules, jamais les mains ni les objets (demande de Jérôme, 0.32.0 : « catastrophiques »)
# Les cinq héros : les dessins à l'encre de Jérôme (0.42.0), scannés puis coloriés dans outils/portraits/ (mille pixels de côté). On les réduit sans lisser.
def dessin(n,l):                             # l : largeur voulue
    im=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'portraits',n+'.png')).convert('RGBA')
    if vis.FERME: fermer(im,n)
    return vis.reduit(im.resize((l*5,l*5),Image.NEAREST),5).crop((0,0,l,min(l,215)))
# Les gros plans (demande de Jérôme : bien cadrés sur les yeux) : la boîte qui tient les deux yeux et les sourcils, gauche, haut, droite, bas. Elle se met au milieu de l'image, à la hauteur voulue.
YEUX={'capitaine':(478,322,730,448),'tireuse':(278,428,592,580),'dynamiteur':(355,448,700,630),'infirmiere':(395,330,775,540),'costaud':(178,368,565,585)}
def regard(n,yeux,w,h):                      # yeux : hauteur donnée à la boîte ; w, h : l'image
    im=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'portraits',n+'.png')).convert('RGBA');a,b,c,d=YEUX[n]
    if n=='tireuse': g=Image.new('RGBA',(2400,1000));g.paste(im,(0,0));[g.paste(im.crop((810,0,816,1000)),(q,0)) for q in range(816,2400,6)];im=g   # sa capuche continue jusqu'au bord de la bande : son bord, presque droit, semblait coupé au couteau
    k=yeux/(d-b);W,H=w/k,h/k;x,y=(a+c-W)/2,(b+d-H)/2
    return vis.reduit(im.transform((w*3,h*3),Image.EXTENT,(x,y,x+W,y+H),Image.NEAREST),3)
PAUPIERES={'capitaine':(('#f3bd90',[(484,412),(498,380),(530,350),(562,347),(604,372),(600,402),(572,430),(528,440),(498,428)],[(480,404),(512,424),(552,430),(604,408)]),('#f3bd90',[(640,352),(652,398),(690,412),(716,404),(718,346),(690,338)],[(644,388),(680,404),(718,396)])),
 'tireuse':(('#cc8058',[(284,520),(300,480),(330,470),(388,505),(392,520),(372,552),(338,575),(300,566)],[(280,524),(312,548),(352,552),(396,524)]),('#f8c8a0',[(474,480),(500,446),(540,440),(574,462),(584,512),(545,532),(520,548),(480,530)],[(474,508),(512,530),(550,526),(590,500)]))}
def fermer(im,n):                            # les yeux clos, pour le clignement : une paupière et un trait
    from PIL import ImageDraw
    d=ImageDraw.Draw(im)
    for c,p,l in PAUPIERES[n]: d.polygon(p,fill=c); d.line(l,fill=E,width=13,joint='curve')
def capitaine(): return dessin('capitaine',230)
def tireuse(): return dessin('tireuse',210)
def dynamiteur(): return dessin('dynamiteur',210)
def infirmiere(): return dessin('infirmiere',210)
def costaud(): return dessin('costaud',215)
def colosse():                                # vu d'en bas, à contre-jour : tout en ombre, un liseré de feu
    t=T(240,175);S='#2a1530';M='#43203e';L='#ff9a3c';H='#ffd98a'
    for m in(0,1):
        c=t.c;c.save()
        if m:c.translate(240,0);c.scale(-1,1)
        t.f('M54 26 L60 0 L70 0 L72 34 Z',S);t.l('M55 26 L60 2',L,1.5)                      # cheminées
        t.f('M2 175 L8 104 L22 82 L56 74 L64 175 Z',S);t.f('M10 175 L16 108 L26 90 L50 86 L54 175 Z','#1a0e20')
        for y in range(94,175,11):t.f(f'M12 {y+9} L16 {y} L52 {y-3} L54 {y+5} Z',M,E,1.2);t.l(f'M17 {y} L50 {y-3}','#8a3a3a',1)
        t.l('M3 172 L9 104 L23 83 L55 75',L,2);t.l('M10 104 L23 86',H,1.2)
        c.restore()
    for m in(0,1):
        c=t.c;c.save()
        if m:c.translate(240,0);c.scale(-1,1)
        t.f('M56 175 L50 86 L70 56 L121 50 L121 175 Z',S);t.dans('M56 175 L50 86 L70 56 L121 50 L121 175 Z',('M78 60 L121 56 L121 175 L88 175 Z',M));t.l('M51 86 L70 57 L118 51',L,2)
        t.f('M80 54 L84 20 L98 10 L121 8 L121 56 Z',S);t.dans('M80 54 L84 20 L98 10 L121 8 L121 56 Z',('M100 14 L121 12 L121 56 L104 56 Z',M));t.l('M81 50 L85 20 L99 11 L118 9',L,2)
        t.f('M66 84 L98 78 L104 92 L72 96 Z','#120814');t.f('M72 87 L95 83 L98 89 L76 92 Z','#ffd23c',None);t.f('M80 87 L92 85 L93 88 L82 90 Z','#fff8d8',None)
        t.f('M90 32 L112 36 L112 44 L92 42 Z','#120814');t.f('M94 35 L109 38 L109 41 L95 40 Z','#ff7a2c',None)
        for x,y in((62,104),(68,122),(72,140),(76,158),(92,66),(108,62)):t.f(f'M{x} {y} L{x+3} {y} L{x+3} {y+3} L{x} {y+3} Z','#a84a34',None)
        c.restore()
    t.f('M88 175 L82 128 L94 106 L120 98 L146 106 L158 128 L152 175 Z','#1a0e20')                   # la gueule du canon
    c=t.c
    for r,k in((32,'#5a2a3c'),(27,'#1c0e1e'),(21,'#6a3038'),(17,'#080408')):c.new_path();c.arc(120,134,r,0,7);c.set_source_rgb(*hx(k));c.fill_preserve();c.set_source_rgb(*hx(E));c.set_line_width(1.5);c.stroke()
    c.new_path();c.arc(120,134,30,3.5,5.9);c.set_source_rgb(*hx(L));c.set_line_width(2);c.stroke()
    return t.im()
def lettres(txt,h,fonte):                     # un logo d'animé : penché, dégradé coupé net, liseré crème, épaisseur noire
    from PIL import ImageDraw,ImageFont,ImageFilter,ImageChops
    f=ImageFont.truetype(fonte,int(h/.7));out=[]
    x=0
    for ch in txt:
        l=f.getlength(ch)+h*.02
        if ch!=' ':
            W=int(l+h*.9+24);m=Image.new('L',(W*4,(h+26)*4));d=ImageDraw.Draw(m);F=ImageFont.truetype(fonte,int(h/.7)*4);d.text((44,(h+10)*4),ch,font=F,fill=255,anchor='ls',stroke_width=int(h*.05),stroke_fill=255)
            m=m.transform(m.size,Image.AFFINE,(1,.2,-.2*(h+10)*4+0,0,1,0)).resize((W,h+26),Image.BOX).point(lambda v:255 if v>120 else 0)
            gr=lambda q,n:q.filter(ImageFilter.MaxFilter(n));c1=gr(m,3);noir=gr(c1,5);ep=noir.copy()
            for k in range(1,7):ep=ImageChops.lighter(ep,ImageChops.offset(noir,-(k//2),k))
            o=Image.new('RGBA',(W,h+26));o.paste(Image.new('RGBA',o.size,'#1a0a1c'),(0,0),ep)
            col=Image.new('RGBA',o.size);p=col.load();G=['#fffbe0','#ffe88a','#ffc23c','#ff8a1e','#a81420','#d8281e','#ff5a2a','#ffa040']
            B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
            for y in range(h+26):
                v=(y-10)/h
                for X in range(W):
                    if v<.54:q=max(0,v)/.54*3
                    else:q=4+min(1,(v-.54)/.46)*3
                    i=int(q);i+=(q-i)*16>B[(y&3)*4+(X&3)]+.5 and i not in(3,7);p[X,y]=tuple(int(G[min(i,7)][j:j+2],16) for j in(1,3,5))+(255,)
            o.paste(Image.new('RGBA',o.size,'#fff8e6'),(0,0),c1);o.paste(col,(0,0),m)
            hl=ImageChops.subtract(m,ImageChops.offset(m,1,1));o.paste(Image.new('RGBA',o.size,'#ffffff'),(0,0),ImageChops.multiply(hl,Image.linear_gradient('L').resize(o.size).point(lambda v:255 if v<130 else 0)))
            out.append((x-11,o))
        x+=l if ch!=' ' else h*.3
    return out,int(x)
if __name__=='__main__':
    import base64,io,os
    from fontTools.ttLib import TTFont
    ici=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');ft=TTFont(ici+'/assets/polices/barlow-condensed-latin-700-normal.woff2');ft.flavor=None;ft.save('/tmp/bc7.ttf')
    I={'capitaine':capitaine(),'tireuse':tireuse(),'colosse':colosse(),'yeuxC':regard('capitaine',100,600,132),'yeuxT':regard('tireuse',100,600,132),**{'yeux'+k:regard(n,78,600,118) for k,n in(('D','dynamiteur'),('I','infirmiere'),('B','costaud'))},'dynamiteur':dynamiteur(),'infirmiere':infirmiere(),'costaud':costaud(),**{'reg'+k:regard(n,70,600,92) for k,n in(('C','capitaine'),('T','tireuse'),('D','dynamiteur'),('I','infirmiere'),('B','costaud'))}};L={}
    for n,t,h in(('haut','ON NE',32),('bas','PASSE',52),('fin','PAS',52)):
        l,w=lettres(t,h,'/tmp/bc7.ttf');L[n]={'w':w,'x':[int(a) for a,_ in l]}
        for i,(_,o) in enumerate(l):I[f'{n}{i}']=o
    for n in('capitaine','tireuse','dynamiteur','infirmiere','costaud'): I[n]=finir(I[n],{'tireuse':(56,88,126,122),'capitaine':(108,74,170,104),'dynamiteur':(74,92,148,134),'infirmiere':(82,68,164,114),'costaud':(38,78,122,127)}[n])
    # le clignement : le même visage, yeux clos, dont on ne garde que la bande des yeux
    vis.FERME=1
    for n,f,z in(('closC',capitaine,(108,76,167,103)),('closT',tireuse,(57,92,125,121))): q=finir(f(),z);o=Image.new('RGBA',q.size);o.paste(q.crop(z),z[:2]);I[n]=o
    vis.FERME=0
    for n in I:
        if n.startswith(('yeux','reg')): I[n]=finir(I[n],(0,0,999,999))
    from intro_icones import icones
    I.update({n:finir(o,(0,0,99,99)) for n,o in icones(T).items()})
    W=700;x=y=hl=0;P={}
    for n,o in sorted(I.items(),key=lambda q:-q[1].height):
        b=o.getbbox();c=o.crop(b)
        if x+c.width+1>W:x=0;y+=hl+1;hl=0
        P[n]=[x,y,c.width,c.height,b[0],b[1]];x+=c.width+1;hl=max(hl,c.height);I[n]=c
    s=Image.new('RGBA',(W,y+hl))
    for n,c in I.items():s.paste(c,tuple(P[n][:2]))
    s=s.quantize(255,method=Image.FASTOCTREE,dither=Image.NONE);b=io.BytesIO();s.save(b,'PNG');s.convert('RGBA').save(sys.argv[1])
    open(ici+'/data/intro.js','w').write("'use strict';\n// Généré par outils/make_intro.py. Ne pas éditer à la main.\n// [x, y, largeur, hauteur, décalage x, décalage y] dans l'image.\nconst INTRO="+json.dumps({'p':P,'l':L},separators=(',',':'))+";\nconst INTRO_SRC='data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()+"';\n");print(len(b.getvalue()),s.size,L)
