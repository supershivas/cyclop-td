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

def capitaine(k=1,ox=0,oy=0,w=230,h=215,arme=1):
    t=T(w*3,h*3,k*3,ox,oy)
    # sabre levé (sauf à l'écran-titre, où la lame ressortait seule au-dessus des lettres) : la lame, la main gantée qui serre la poignée sous sa garde, puis l'avant-bras et le bras jusqu'à l'épaule
    if arme:
        B='M190 110 Q200 58 213 3 Q219 56 203 110 Z';t.f(B,'#dcebf6');t.dans(B,('M186 112 Q196 60 213 3 Q207 60 197 112 Z','#86a2c0'));t.l('M200 104 Q208 58 212 22','#ffffff',1.2)
        t.f('M194 136 L206 135 L207 147 L195 148 Z','#c88a2a')
        V='M140 154 Q170 160 202 182 L210 215 L146 215 Z';t.f(V,'#2c4690');t.dans(V,('M136 176 Q168 186 214 204 L212 216 L140 216 Z','#18265a'))
        V='M184 146 L212 143 Q222 164 228 188 Q226 210 206 211 Q186 206 180 190 Z';t.f(V,'#2c4690');t.dans(V,('M180 146 L193 144 Q194 176 206 212 L176 208 Z','#18265a'),('M207 142 L214 142 Q226 170 229 192 L220 200 Q218 168 207 142 Z','#5878c8'));t.l('M194 186 L204 192 M192 176 L200 180',E,1.2)
        V='M182 136 L212 133 L215 149 L184 153 Z';t.f(V,'#c0281c');t.dans(V,('M180 134 L192 134 L194 154 L182 154 Z','#7a1420'));t.l('M184 140 L213 137','#f0c04a',1.8)
        V='M185 114 Q184 109 190 109 L206 108 Q212 109 211 115 L212 133 Q198 138 185 135 Z';t.f(V,'#f4ead0');t.dans(V,('M183 108 L191 108 L192 138 L184 138 Z','#b8a88c'));t.l('M190 116 L210 115 M190 122 L211 121 M190 128 L211 127',E,1.2)
        t.f('M178 108 Q196 100 216 105 L217 111 Q198 107 180 114 Z','#f0c04a');t.l('M184 108 Q198 103 212 106','#fff0b0',1.2);t.l('M214 108 Q224 124 208 140',E,5);t.l('M214 108 Q223 124 208 139','#f0c04a',2.4)
    # buste
    t.f('M2 215 L10 172 Q18 152 46 146 L70 138 L112 138 L136 146 Q158 154 164 180 L170 215 Z','#2c4690')
    t.dans('M2 215 L10 172 Q18 152 46 146 L70 138 L112 138 L136 146 Q158 154 164 180 L170 215 Z',('M0 215 L8 168 L44 146 L66 142 L60 178 L70 215 Z','#18265a'),('M146 150 L166 180 L172 215 L160 215 L152 182 Z','#5878c8'))
    # col et revers rouges
    t.f('M66 150 L70 124 L112 126 L116 148 L98 172 Z','#c0281c');t.dans('M66 150 L70 124 L112 126 L116 148 L98 172 Z',('M60 156 L64 120 L88 124 L84 152 L98 176 Z','#7a1420'));t.l('M88 130 L92 168',E,1.4)
    # épaulettes frangées
    for a in('M6 170 Q12 148 42 146 L52 156 Q28 160 20 178 Z','M132 146 Q160 150 168 176 L154 180 Q148 162 128 156 Z'):t.f(a,'#e8b03a')
    t.dans('M6 170 Q12 148 42 146 L52 156 Q28 160 20 178 Z',('M4 172 L10 158 L50 158 L20 182 Z','#9a6420'))
    for i in range(6):t.l(f'M{6+i*3} {171+i} L{2+i*3} {184+i}','#c88a2a',2)
    for i in range(6):t.l(f'M{153+i*3} {180-i*.6} L{156+i*3} {192-i*.6}','#e8b03a',2)
    # baudrier, boutons
    t.f('M40 150 L52 146 L132 215 L112 215 Z','#7a4a2a');t.l('M50 147 L130 215','#c08850',1.5)
    for y in(182,198):t.f(f'M{76} {y} L{82} {y} L{82} {y+6} L{76} {y+6} Z','#ffd860')
    # décorations : deux rubans et leurs médailles, un brandebourg d'or
    for x,c in((124,'#c0281c'),(138,'#3a8a4a')):t.f(f'M{x} 178 L{x+10} 179 L{x+9} 190 L{x+1} 189 Z',c);t.l(f'M{x+5} 179 L{x+5} 189','#fff0b0',1.4);t.f(f'M{x+5} 189 L{x+10} 195 L{x+5} 201 L{x} 195 Z','#ffd860')
    t.l('M20 190 Q44 214 70 196','#c88a2a',3);t.l('M22 184 Q46 206 72 188','#f0c04a',2)
    vis.capitaine(t)
    return vis.reduit(t.im())

def tireuse(k=1,ox=0,oy=0,w=230,h=215):        # dessinée tournée vers la droite, retournée ensuite
    t=T(w*3,h*3,k*3,ox,oy)
    # fusil tenu en travers, lunette
    t.f('M150 215 L196 18 L203 16 L202 26 L166 215 Z','#3a4252');t.l('M197 20 L156 206','#8c9cb4',1.5);t.f('M148 215 L166 138 L180 134 L168 215 Z','#8a5230');t.l('M168 142 L154 210','#c88450',1.8)
    t.f('M170 112 L176 84 L190 86 L184 116 Z','#20242e');t.f('M172 82 L176 74 L194 78 L191 88 Z','#20242e');t.l('M178 78 L190 81','#7ae0ff',2)
    # cape verte
    C='M0 215 L6 178 Q18 150 52 142 L120 140 Q150 148 160 176 L168 215 Z';t.f(C,'#2f7a48');t.dans(C,('M0 215 L4 172 L50 142 L64 150 L52 184 L60 215 Z','#143c30'),('M140 146 L162 178 L170 215 L156 215 L146 180 Z','#6ac070'));t.l('M36 160 L28 215 M112 168 L122 215',E,1.4)
    vis.tireuse(t)
    return vis.reduit(t.im()).transpose(Image.FLIP_LEFT_RIGHT)
def dynamiteur(k=1,ox=0,oy=0,w=230,h=215):
    t=T(w*3,h*3,k*3,ox,oy)
    # bâton allumé, tenu haut
    t.l('M196 60 Q204 44 196 30 Q190 18 200 10','#3a2414',3);t.l('M196 60 Q204 44 196 30 Q190 18 200 10','#d8b070',1.4)
    t.f('M200 0 L204 8 L213 6 L207 13 L213 21 L204 18 L199 26 L197 17 L188 17 L195 11 L190 3 L198 6 Z','#ffb52e','#8a2a0c',1.2);t.f('M200 7 L204 12 L200 17 L196 12 Z','#fffbe0',None)
    for x in(0,13,26):
        t.f(f'M{172+x} 62 L{184+x} 60 L{188+x} 132 L{176+x} 134 Z','#d8301e');t.f(f'M{172+x} 62 L{176+x} 61 L{180+x} 133 L{176+x} 134 Z','#8a1622',None);t.l(f'M{181+x} 64 L{184+x} 130','#ff7a5a',1.2)
    t.f('M170 92 L212 86 L214 96 L172 102 Z','#e8d8b0');t.l('M172 97 L213 91','#8a7a54',1)
    t.f('M152 215 L158 172 Q160 150 172 138 L206 128 Q216 132 214 146 L204 160 Q200 190 196 215 Z','#c8762a');t.dans('M152 215 L158 172 Q160 150 172 138 L206 128 Q216 132 214 146 L204 160 Q200 190 196 215 Z',('M150 215 L156 168 L172 140 L176 160 L168 215 Z','#7a3e14'))
    t.f('M168 116 Q166 104 176 102 L208 96 Q218 100 216 112 L212 130 L176 138 Q168 130 168 116 Z','#6b4526');t.l('M170 112 L214 104 M171 120 L214 113 M173 129 L212 122',E,1.3);t.l('M176 106 L206 100','#a87848',1.6)
    # salopette, bandoulière de bâtons
    B='M2 215 L10 176 Q18 154 46 148 L70 140 L112 140 L136 148 Q156 156 162 182 L168 215 Z';t.f(B,'#c8762a');t.dans(B,('M0 215 L8 168 L44 146 L66 142 L58 178 L68 215 Z','#7a3e14'),('M140 148 L162 176 L170 215 L160 215 L150 182 Z','#f0a850'))
    t.f('M66 148 L70 128 L112 130 L116 150 L94 170 Z','#e8d8b0');t.dans('M66 148 L70 128 L112 130 L116 150 L94 170 Z',('M60 152 L66 124 L86 128 L82 156 L92 172 Z','#a08a5c'))
    t.f('M34 152 L50 146 L134 215 L108 215 Z','#5a3a1e')
    for i in range(5):
        x,y=46+i*15,152+i*13;t.f(f'M{x} {y} L{x+8} {y-7} L{x+20} {y+8} L{x+12} {y+15} Z','#d8301e');t.l(f'M{x+7} {y-3} L{x+16} {y+8}','#ff8a62',1.3);t.l(f'M{x+3} {y+4} L{x+11} {y-3}','#e8d8b0',1.4)
    vis.dynamiteur(t)
    return vis.reduit(t.im())
def infirmiere(k=1,ox=0,oy=0,w=230,h=215):
    t=T(w*3,h*3,k*3,ox,oy);PE,PO,PC='#a8683c','#6a3a22','#d89a62'
    # sacoche et bande tenue haut
    t.f('M150 215 L156 176 Q160 156 174 148 L200 150 Q208 156 204 170 L196 215 Z','#2a5a9c');t.dans('M150 215 L156 176 Q160 156 174 148 L200 150 Q208 156 204 170 L196 215 Z',('M148 215 L154 172 L172 150 L176 176 L168 215 Z','#163a6e'))
    t.f('M172 152 Q168 140 174 128 L186 122 L204 126 Q212 134 208 148 L200 158 L180 160 Z',PE);t.l('M190 128 L188 146 M199 130 L198 146',E,1.3);t.f('M172 152 Q168 140 174 128 L180 126 L180 158 Z',PO,None)
    F='M184 66 L200 66 L200 82 Q216 88 216 104 L216 122 Q214 132 192 132 Q170 132 170 122 L170 104 Q170 88 184 82 Z';t.f(F,'#d8f4e8');t.dans(F,('M168 100 L218 96 L218 134 L168 134 Z','#e0342a'),('M168 84 L182 80 L180 134 L166 134 Z','#8a1a28'),('M206 90 L217 98 L217 112 L208 104 Z','#ff8a78'))
    t.f('M182 56 L202 56 L200 70 L184 70 Z','#a8703a');t.l('M186 60 L198 60','#e0b070',1.4);t.f('M192 124 L182 113 Q178 107 183 104 Q189 102 192 108 Q195 102 201 104 Q206 107 202 113 Z','#fffaf0',E,1.2);t.l('M176 96 L176 116','#ffffff',2)
    t.f('M222 74 L225 81 L232 84 L225 87 L222 94 L219 87 L212 84 L219 81 Z','#fffbe0',None);t.f('M164 64 L166 69 L171 71 L166 73 L164 78 L162 73 L157 71 L162 69 Z','#fffbe0',None)
    # cape bleue, tablier
    B='M0 215 L8 178 Q18 154 48 146 L72 138 L112 138 L138 146 Q160 156 166 182 L172 215 Z';t.f(B,'#2a62b0');t.dans(B,('M0 215 L6 170 L44 144 L68 140 L54 180 L62 215 Z','#163a6e'),('M142 146 L164 176 L174 215 L162 215 L152 182 Z','#62a0e8'))
    t.f('M60 215 L66 160 L84 146 L108 146 L122 160 L130 215 Z','#fffaf0');t.dans('M60 215 L66 160 L84 146 L108 146 L122 160 L130 215 Z',('M58 215 L64 156 L82 146 L78 180 L84 215 Z','#b8c4d8'))
    t.f('M97 198 L84 184 Q79 176 86 171 Q93 168 97 176 Q101 168 108 171 Q115 176 110 184 Z','#e0342a');t.f('M88 174 L92 173 L90 178 Z','#ffb0a0',None)
    vis.infirmiere(t)
    return vis.reduit(t.im())
def costaud(k=1,ox=0,oy=0,w=230,h=215):
    t=T(w*3,h*3,k*3,ox,oy);PE,PO,PC='#e09a6c','#a05430','#ffcf9c'
    # carrure et poing levé
    B='M-12 215 L-8 172 Q0 140 40 134 L66 126 L122 126 L148 134 Q176 142 182 176 L188 215 Z';t.f(B,'#7ab0d0');t.dans(B,('M-12 215 L-12 160 L36 132 L62 128 L44 176 L54 215 Z','#3a6a94'),('M150 134 L180 168 L190 215 L178 215 L164 178 Z','#c0e6f4'))
    t.f('M150 215 L156 170 Q160 142 178 130 L212 128 Q226 140 224 160 L216 215 Z','#7ab0d0');t.dans('M150 215 L156 170 Q160 142 178 130 L212 128 Q226 140 224 160 L216 215 Z',('M148 215 L154 164 L176 130 L182 162 L172 215 Z','#3a6a94'));t.f('M170 142 L214 134 L220 146 L172 156 Z','#e8d8b0')
    P='M164 134 Q156 116 160 96 Q164 82 180 82 L214 80 Q228 84 228 102 L224 126 Q218 140 202 142 L180 144 Q168 144 164 134 Z';t.f(P,PE);t.dans(P,('M160 140 Q152 112 160 90 L176 82 L172 112 L182 146 Z',PO),('M212 78 L230 90 L226 126 L216 120 Z',PC))
    t.l('M178 84 L178 108 M194 82 L195 107 M211 82 L212 106',E,1.8);t.l('M166 110 Q190 104 224 108',E,1.6);t.f('M164 112 Q180 104 196 114 L200 126 Q184 134 168 126 Z',PE);t.l('M170 118 Q182 112 192 118',PC,1.6)
    # col, écharpe, sangles
    t.f('M46 150 L58 122 L128 122 L140 150 L94 178 Z','#3a6a94');t.l('M94 148 L94 176',E,1.5);t.f('M-4 160 L14 146 L70 215 L44 215 Z','#6b4526');t.l('M12 150 L64 215','#a87848',1.6)
    for y in(190,206):t.f(f'M100 {y} L108 {y} L108 {y+8} L100 {y+8} Z','#ffd860')
    vis.costaud(t)
    return vis.reduit(t.im())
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
    I={'capitaine':capitaine(),'capitaineT':capitaine(arme=0),'tireuse':tireuse(),'colosse':colosse(),'yeuxC':capitaine(4.6,-32,-67,560,126),'yeuxT':tireuse(4.6,-34,-58,560,126),'dynamiteur':dynamiteur(),'infirmiere':infirmiere(),'costaud':costaud(),'yeuxD':dynamiteur(4.6,20,-70,800,126),'yeuxI':infirmiere(4.6,20,-70,800,126),'yeuxB':costaud(4.6,20,-70,800,126)};L={}
    for n,t,h in(('haut','ON NE',36),('bas','PASSE PAS',58)):
        l,w=lettres(t,h,'/tmp/bc7.ttf');L[n]={'w':w,'x':[int(a) for a,_ in l]}
        for i,(_,o) in enumerate(l):I[f'{n}{i}']=o
    for n in('capitaine','capitaineT','tireuse','dynamiteur','infirmiere','costaud'): I[n]=finir(I[n],(102,62,166,92) if n=='tireuse' else (70,74,130,98))
    for n in I:
        if n.startswith('yeux'): I[n]=finir(I[n],(0,0,999,999))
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
