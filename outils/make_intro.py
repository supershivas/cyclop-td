# Dessine les images de l'intro (assets/intro.png et data/intro.js) : personnages, regards, colosse. Python avec cairocffi et Pillow.
# Traits d'encre et ombres franches, sans lissage : des celluloïds d'animé des années 90, réduits en gros pixels.
import cairocffi as cairo
import re,sys,json,math
from PIL import Image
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
    t=T(w,h,k,ox,oy)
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
    # cou, tête
    t.f('M74 112 L72 134 Q92 148 112 134 L110 114 Z',PO)
    V='M56 62 L57 92 Q59 108 72 120 L90 134 Q100 139 109 132 L122 116 Q130 102 131 86 L130 58 Z'
    t.f('M58 78 Q46 72 47 86 Q49 100 60 100 Z',PO);t.l('M52 82 Q52 90 57 94')
    t.f(V,PE);t.dans(V,('M50 55 L140 50 L140 70 L112 74 L80 80 L70 96 L78 116 L92 140 L50 130 Z',PO),('M122 78 L133 74 L132 98 L124 116 L112 132 L118 108 Z',PC))
    t.f('M80 80 L112 74 L104 100 L90 112 L78 100 Z',PE,None);t.tr(V);t.c.set_source_rgb(*hx(E));t.c.set_line_width(1.8);t.c.stroke()
    # favoris
    t.f('M56 62 L68 64 L66 84 L70 100 L64 108 L58 94 Z','#3a2014')
    # yeux : amandes, iris bleu, sourcils en lame
    t.f('M74 86 L92 82 L98 88 L94 93 L80 94 Z','#fff8ec',None);t.f('M83 83 L93 82 L94 92 L85 93 Z','#2f62c8',None);t.f('M87 84 L91 84 L91 91 L88 91 Z',E,None);t.f('M85 84 L88 84 L88 87 L85 87 Z','#ffffff',None)
    t.l('M72 87 L80 82 L92 80 L99 87',E,2.6);t.l('M79 95 L93 94',E,1)
    t.f('M112 86 L124 80 L128 84 L126 90 L115 92 Z','#fff8ec',None);t.f('M114 84 L122 81 L122 91 L115 91 Z','#2f62c8',None);t.f('M117 83 L120 82 L120 89 L117 90 Z',E,None);t.f('M115 84 L117 84 L117 86 L115 86 Z','#ffffff',None)
    t.l('M110 87 L116 81 L128 78',E,2.6)
    t.f('M70 78 L84 71 L101 78 L100 82 L84 77 L72 82 Z','#3a2014',None);t.f('M108 79 L118 72 L131 68 L131 73 L118 77 L110 83 Z','#3a2014',None);t.l('M103 76 L104 82',PO,1.2)
    # nez, cicatrice, moustache, dents serrées
    t.l('M106 82 L113 99 L105 103',E,1.4);t.f('M105 88 L112 99 L106 101 Z',PO,None);t.l('M80 98 L88 108','#8e2a20',1.8);t.l('M82 104 L88 101','#8e2a20',1.2)
    t.f('M88 119 L118 114 L116 122 L108 127 L94 126 Z','#fff8ec',E,1.3);t.l('M90 122 L116 118',E,1);t.l('M98 118 L98 126 M106 117 L107 126',E,.8)
    t.f('M78 116 L92 107 L106 109 L118 104 L130 109 L120 113 L107 116 L92 118 L84 122 Z','#3a2014');t.l('M92 110 L104 112 M110 111 L120 107','#8a5432',1.4)
    # képi
    K='M46 22 Q80 0 124 8 L130 46 Q92 44 56 58 Z';t.f(K,'#d2301e');t.dans(K,('M40 18 L70 6 L76 52 L50 62 Z','#8a1622'),('M108 4 L126 6 L132 48 L120 46 Z','#ff6a42'));t.l('M46 22 Q82 26 124 8',E,1.4);t.l('M62 22 Q90 22 116 13','#ff8a5a',1.4)
    t.f('M55 48 Q92 34 129 38 L131 50 Q92 48 57 62 Z','#1e2c62');t.l('M56 54 Q92 41 130 44','#f0c04a',2.4)
    t.f('M52 62 Q92 40 134 48 L144 60 Q112 60 90 70 Q68 78 56 78 Z','#15121e');t.l('M64 68 Q96 52 134 54','#6a7aa8',2);t.l('M100 60 L122 57','#d0dcf4',1.6)
    return t.im()

def tireuse(k=1,ox=0,oy=0,w=230,h=215):        # dessinée tournée vers la droite, retournée ensuite
    t=T(w,h,k,ox,oy)
    # fusil tenu en travers, lunette
    t.f('M150 215 L196 18 L203 16 L202 26 L166 215 Z','#3a4252');t.l('M197 20 L156 206','#8c9cb4',1.5);t.f('M148 215 L166 138 L180 134 L168 215 Z','#8a5230');t.l('M168 142 L154 210','#c88450',1.8)
    t.f('M170 112 L176 84 L190 86 L184 116 Z','#20242e');t.f('M172 82 L176 74 L194 78 L191 88 Z','#20242e');t.l('M178 78 L190 81','#7ae0ff',2)
    # cape verte
    C='M0 215 L6 178 Q18 150 52 142 L120 140 Q150 148 160 176 L168 215 Z';t.f(C,'#2f7a48');t.dans(C,('M0 215 L4 172 L50 142 L64 150 L52 184 L60 215 Z','#143c30'),('M140 146 L162 178 L170 215 L156 215 L146 180 Z','#6ac070'));t.l('M36 160 L28 215 M112 168 L122 215',E,1.4)
    # capuche : le fond, puis le visage, puis le bord
    t.f('M44 150 Q20 116 26 70 Q34 14 88 6 Q134 6 142 54 Q148 96 126 142 Z','#2f7a48');t.dans('M44 150 Q20 116 26 70 Q34 14 88 6 Q134 6 142 54 Q148 96 126 142 Z',('M44 152 Q14 116 22 66 Q30 16 72 6 Q44 40 46 84 Q48 124 70 152 Z','#143c30'),('M104 6 Q140 14 144 58 L136 60 Q132 24 100 10 Z','#8ae07c'))
    t.f('M52 136 Q38 104 46 64 Q58 28 96 26 Q128 32 132 68 L126 130 Z','#0e2018')
    t.f('M76 108 L74 136 L112 138 L108 112 Z',PO)
    # cheveux derrière
    t.f('M54 60 Q42 92 52 128 L44 148 Q60 146 66 128 L66 70 Z','#a83418');t.l('M54 80 Q50 110 56 134','#e86a30',1.6)
    V='M60 54 L60 86 Q62 102 74 114 L92 128 Q99 131 106 126 L118 110 Q127 96 127 78 L126 50 Z'
    t.f(V,PE);t.dans(V,('M54 50 L132 46 L130 62 L98 66 L76 74 L68 92 L78 112 L92 132 L54 122 Z',PO),('M120 70 L130 68 L128 92 L118 110 L108 124 L115 100 Z',PC))
    t.f('M76 74 L110 64 L106 92 L94 106 L78 96 Z',PE,None);t.tr(V);t.c.set_source_rgb(*hx(E));t.c.set_line_width(1.8);t.c.stroke()
    # grands yeux verts
    t.f('M72 74 Q82 66 96 72 L97 84 Q86 92 76 87 Z','#fffaf0',None);t.f('M80 70 Q88 67 94 71 L95 85 Q87 91 81 87 Z','#1f9a58',None);t.f('M81 70 L94 70 L94 76 L81 77 Z','#0c4a34',None);t.f('M85 74 L91 74 L91 85 L86 86 Z',E,None);t.f('M82 72 L87 72 L87 77 L82 77 Z','#ffffff',None);t.f('M90 82 L93 82 L93 85 L90 85 Z','#b8ffd0',None)
    t.l('M68 78 L74 70 L84 66 L95 69 L99 74',E,2.8);t.l('M68 78 L64 75 M70 74 L66 70',E,1.6);t.l('M78 90 L92 89',E,1)
    t.f('M109 73 Q116 65 125 68 L125 82 Q118 88 111 84 Z','#fffaf0',None);t.f('M112 70 Q117 66 122 68 L122 83 Q117 87 113 84 Z','#1f9a58',None);t.f('M112 70 L122 68 L122 74 L112 75 Z','#0c4a34',None);t.f('M115 73 L120 73 L120 83 L116 83 Z',E,None);t.f('M112 71 L116 71 L116 76 L112 76 Z','#ffffff',None)
    t.l('M106 75 L112 68 L126 65',E,2.8);t.l('M113 88 L122 86',E,1)
    t.f('M68 63 L82 60 L100 70 L98 74 L82 66 L69 67 Z','#8a2a12',None);t.f('M107 71 L117 62 L128 57 L129 61 L118 67 L109 75 Z','#8a2a12',None)
    t.l('M103 76 L109 93 L103 95',E,1.3);t.f('M102 84 L108 93 L103 94 Z',PO,None)
    t.l('M93 109 L103 106 L112 107',E,1.8);t.l('M98 113 L107 111',PO,1.4);t.l('M76 98 L83 94 M80 100 L87 96','#e0805a',1.2);t.l('M114 95 L119 92','#e0805a',1.2)
    # mèches
    for d in('M60 28 Q50 52 56 84 L62 100 Q62 80 70 66 Q66 78 72 84 Q72 62 86 46 Q84 58 90 66 Q94 48 108 40 Q104 52 112 62 Q114 48 122 44 Q124 56 130 72 Q138 48 124 30 Q92 12 60 28 Z',):
        t.f(d,'#d84a1e');t.dans(d,('M58 24 Q46 52 56 90 L62 100 Q62 74 74 58 Q82 40 100 34 L84 20 Z','#982c18'),('M96 26 Q118 26 128 44 L122 42 Q110 32 92 34 Z','#ffa050'))
    t.l('M74 60 Q80 44 96 36 M104 44 Q112 36 118 40',E,1.1)
    # bord de capuche
    t.f('M40 146 Q24 104 34 60 Q46 14 92 12 Q134 16 138 60 Q142 98 122 142 L114 138 Q134 98 129 62 Q124 28 92 24 Q56 26 46 64 Q38 104 54 142 Z','#3f9a56');t.dans('M40 146 Q24 104 34 60 Q46 14 92 12 Q134 16 138 60 Q142 98 122 142 L114 138 Q134 98 129 62 Q124 28 92 24 Q56 26 46 64 Q38 104 54 142 Z',('M36 150 Q18 104 30 54 Q40 20 66 14 Q42 48 44 90 Q46 126 56 144 Z','#1c5a3c'))
    t.f('M58 44 Q38 40 22 58 Q14 66 2 64 Q18 78 34 68 Q24 84 10 90 Q32 92 46 74 Q54 66 60 60 Z','#d84a1e');t.dans('M58 44 Q38 40 22 58 Q14 66 2 64 Q18 78 34 68 Q24 84 10 90 Q32 92 46 74 Q54 66 60 60 Z',('M60 60 L40 72 L8 92 L4 80 L30 66 Z','#982c18'));t.l('M52 50 Q34 50 24 62','#ffa050',1.5)
    # écharpe rouge
    e='M40 140 Q60 122 92 138 Q112 142 130 128 L142 146 Q126 170 92 170 Q56 170 38 156 Z';t.f(e,'#d8301e');t.dans(e,('M34 138 L56 130 L70 172 L34 170 Z','#8a1622'),('M118 136 L132 126 L144 148 L126 160 Z','#ff6a42'));t.l('M50 144 Q78 156 118 146 M60 158 Q90 164 120 156',E,1.2)
    return t.im().transpose(Image.FLIP_LEFT_RIGHT)
def oeil(t,iris,cils=2.6,h=0):                # la même paire d'yeux, à la même place, pour que le regard en bandeau tombe juste
    t.f(f'M74 {86-h} L84 {81-h} L93 {81-h} L98 88 L94 94 L80 95 Z','#fffaf0',None);t.f(f'M82 {82-h} L93 {81-h} L94 93 L84 94 Z',iris[0],None);t.f(f'M82 {82-h} L93 {81-h} L93 {86-h} L82 {87-h} Z',iris[1],None);t.f(f'M86 {85-h} L91 {85-h} L91 92 L87 92 Z',E,None);t.f(f'M83 {83-h} L87 {83-h} L87 {87-h} L83 {87-h} Z','#ffffff',None)
    t.l(f'M71 {88-h} L79 {81-h} L92 {79-h} L99 {86-h}',E,cils);t.l('M79 96 L93 95',E,1)
    t.f(f'M112 {86-h} L120 {80-h} L128 {80-h} L127 91 L115 94 Z','#fffaf0',None);t.f(f'M114 {82-h} L122 {80-h} L122 92 L115 93 Z',iris[0],None);t.f(f'M114 {82-h} L122 {80-h} L122 {85-h} L114 {86-h} Z',iris[1],None);t.f(f'M117 {84-h} L120 {83-h} L120 90 L117 91 Z',E,None);t.f(f'M114 {83-h} L117 {83-h} L117 {86-h} L114 {86-h} Z','#ffffff',None)
    t.l(f'M109 {87-h} L116 {80-h} L129 {77-h}',E,cils)
VIS='M56 62 L57 92 Q59 108 72 120 L90 134 Q100 139 109 132 L122 116 Q130 102 131 86 L130 58 Z'
def visage(t,pe,po,pc,V=VIS):
    t.f(V,pe);t.dans(V,('M50 55 L140 50 L140 66 L112 70 L80 76 L70 94 L78 116 L92 140 L50 130 Z',po),('M122 78 L133 74 L132 98 L124 116 L112 132 L118 108 Z',pc))
    t.f('M80 76 L112 70 L104 100 L90 112 L78 100 Z',pe,None);t.tr(V);t.c.set_source_rgb(*hx(E));t.c.set_line_width(1.8);t.c.stroke()
def dynamiteur(k=1,ox=0,oy=0,w=230,h=215):
    t=T(w,h,k,ox,oy)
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
    t.f('M74 112 L72 136 Q92 148 112 136 L110 114 Z',PO)
    # cheveux en bataille, derrière
    H='M46 100 L38 84 L44 78 L30 66 L42 60 L26 42 L44 42 L36 22 L56 30 L58 8 L74 22 L86 2 L96 20 L114 4 L116 24 L136 16 L130 36 L146 40 L134 52 L140 66 L128 66 L60 70 L58 100 Z';t.f(H,'#3a2a5a');t.dans(H,('M100 18 L116 0 L120 22 L140 14 L134 36 L150 40 L130 60 L120 40 L104 34 Z','#7a62b8'),('M24 40 L46 44 L34 20 L56 32 L58 60 L56 104 L36 84 L44 78 L28 66 Z','#1e1436'))
    t.f('M58 78 Q46 72 47 86 Q49 100 60 100 Z',PO);t.l('M52 82 Q52 90 57 94')
    visage(t,PE,PO,PC)
    t.f('M56 62 L68 60 L64 74 L70 84 L60 92 Z','#3a2a5a')
    oeil(t,('#c8801e','#7a4210'),2.6,2)
    t.f('M70 74 L84 67 L100 74 L99 78 L84 73 L72 78 Z','#1e1436',None);t.f('M108 74 L118 67 L131 65 L131 69 L118 72 L110 78 Z','#1e1436',None)
    t.l('M106 84 L112 98 L105 101',E,1.4);t.f('M105 90 L111 98 L106 100 Z',PO,None)
    # suie, pansement, sourire en coin qui montre les dents
    t.f('M70 100 L84 97 L82 104 L72 107 Z','#8a5a44',None);t.f('M114 98 L125 94 L122 101 L115 104 Z','#fff3d8',E,1);t.l('M118 97 L120 102',E,.8)
    t.f('M84 110 Q100 116 121 104 Q120 122 104 127 Q88 124 84 110 Z','#7a1420');t.f('M86 111 Q100 117 120 106 L118 113 Q102 120 88 116 Z','#fffaf0',None);t.tr('M84 110 Q100 116 121 104 Q120 122 104 127 Q88 124 84 110 Z');t.c.set_source_rgb(*hx(E));t.c.set_line_width(1.6);t.c.stroke();t.f('M94 123 Q104 119 112 122 L104 126 Z','#e0604a',None)
    # lunettes relevées sur le front
    t.f('M44 56 L132 44 L134 56 L46 70 Z','#5a3a1e')
    for x,y in((76,54),(112,48)):
        c=t.c;c.new_path();c.arc(x,y,16,0,7);c.set_source_rgb(*hx('#c8a04a'));c.fill_preserve();c.set_source_rgb(*hx(E));c.set_line_width(1.7);c.stroke();c.new_path();c.arc(x,y,11,0,7);c.set_source_rgb(*hx('#2f9ab8'));c.fill_preserve();c.set_source_rgb(*hx(E));c.set_line_width(1.4);c.stroke()
        t.f(f'M{x-7} {y-3} L{x+1} {y-9} L{x+5} {y-7} L{x-5} {y+3} Z','#d8faff',None);t.f(f'M{x-1} {y+6} L{x+7} {y-2} L{x+8} {y+1} L{x+2} {y+8} Z','#7ad8e8',None)
    t.f('M52 34 L66 30 L72 44 L62 46 Z M88 24 L98 40 L84 38 Z','#7a62b8',None)
    return t.im()
def infirmiere(k=1,ox=0,oy=0,w=230,h=215):
    t=T(w,h,k,ox,oy);PE,PO,PC='#a8683c','#6a3a22','#d89a62'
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
    t.f('M74 112 L72 138 Q92 150 112 138 L110 114 Z',PO)
    # voile, boucles
    V='M50 138 Q28 118 30 76 Q32 22 88 12 Q138 12 144 58 Q146 78 138 96 L128 60 L60 68 L62 128 Z';t.f(V,'#f4f8ff');t.dans(V,('M52 142 Q22 118 24 70 Q28 26 66 14 Q46 44 48 84 Q50 116 64 134 Z','#a8b8d4'),('M110 10 Q146 18 148 62 L138 60 Q132 26 104 14 Z','#ffffff'))
    for x,y,r in((58,74,11),(54,90,10),(57,105,9),(52,118,8),(64,62,10)):
        c=t.c;c.new_path();c.arc(x,y,r,0,7);c.set_source_rgb(*hx('#2a1a2e'));c.fill_preserve();c.set_source_rgb(*hx(E));c.set_line_width(1.5);c.stroke();c.new_path();c.arc(x+1,y-1,r*.5,3.6,5.6);c.set_source_rgb(*hx('#7a5a86'));c.set_line_width(1.6);c.stroke()
    visage(t,PE,PO,PC,'M60 58 L60 90 Q62 106 74 118 L92 131 Q100 135 108 129 L121 113 Q129 100 129 84 L128 54 Z')
    oeil(t,('#8a4a1e','#4a220e'),2.9,3);t.l('M71 85 L67 82 M73 81 L69 77',E,1.6)
    t.l('M72 75 L86 69 L99 74','#2a1420',2.4);t.l('M110 74 L119 68 L129 67','#2a1420',2.4)
    t.l('M105 84 L111 98 L104 100',E,1.4);t.f('M104 90 L110 98 L105 99 Z',PO,None)
    t.f('M90 113 Q100 107 106 109 Q112 107 117 110 Q108 121 100 120 Q94 119 90 113 Z','#b83a3a',E,1.3);t.l('M91 113 Q103 113 116 110',E,1.2);t.l('M76 102 L83 98 M80 104 L87 100','#d87a5a',1.2)
    # mèches et bandeau du voile avec un cœur
    for x,y,r in((74,60,9),(88,55,9),(102,52,9),(115,51,8),(125,55,7)):
        c=t.c;c.new_path();c.arc(x,y,r,0,7);c.set_source_rgb(*hx('#2a1a2e'));c.fill_preserve();c.set_source_rgb(*hx(E));c.set_line_width(1.5);c.stroke();c.new_path();c.arc(x+1,y,r*.5,3.8,5.8);c.set_source_rgb(*hx('#7a5a86'));c.set_line_width(1.6);c.stroke()
    t.f('M42 62 Q50 24 92 22 Q132 24 138 52 L134 58 Q112 40 92 42 Q66 44 50 72 Z','#fffaf0');t.dans('M42 62 Q50 24 92 22 Q132 24 138 52 L134 58 Q112 40 92 42 Q66 44 50 72 Z',('M40 66 Q48 30 74 24 L70 48 L50 74 Z','#b8c4d8'))
    t.f('M100 40 L93 33 Q90 28 94 26 Q98 25 100 29 Q102 25 106 26 Q110 28 107 33 Z','#e0342a')
    return t.im()
def costaud(k=1,ox=0,oy=0,w=230,h=215):
    t=T(w,h,k,ox,oy);PE,PO,PC='#e09a6c','#a05430','#ffcf9c'
    # carrure et poing levé
    B='M-12 215 L-8 172 Q0 140 40 134 L66 126 L122 126 L148 134 Q176 142 182 176 L188 215 Z';t.f(B,'#7ab0d0');t.dans(B,('M-12 215 L-12 160 L36 132 L62 128 L44 176 L54 215 Z','#3a6a94'),('M150 134 L180 168 L190 215 L178 215 L164 178 Z','#c0e6f4'))
    t.f('M150 215 L156 170 Q160 142 178 130 L212 128 Q226 140 224 160 L216 215 Z','#7ab0d0');t.dans('M150 215 L156 170 Q160 142 178 130 L212 128 Q226 140 224 160 L216 215 Z',('M148 215 L154 164 L176 130 L182 162 L172 215 Z','#3a6a94'));t.f('M170 142 L214 134 L220 146 L172 156 Z','#e8d8b0')
    P='M164 134 Q156 116 160 96 Q164 82 180 82 L214 80 Q228 84 228 102 L224 126 Q218 140 202 142 L180 144 Q168 144 164 134 Z';t.f(P,PE);t.dans(P,('M160 140 Q152 112 160 90 L176 82 L172 112 L182 146 Z',PO),('M212 78 L230 90 L226 126 L216 120 Z',PC))
    t.l('M178 84 L178 108 M194 82 L195 107 M211 82 L212 106',E,1.8);t.l('M166 110 Q190 104 224 108',E,1.6);t.f('M164 112 Q180 104 196 114 L200 126 Q184 134 168 126 Z',PE);t.l('M170 118 Q182 112 192 118',PC,1.6)
    # col, écharpe, sangles
    t.f('M46 150 L58 122 L128 122 L140 150 L94 178 Z','#3a6a94');t.l('M94 148 L94 176',E,1.5);t.f('M-4 160 L14 146 L70 215 L44 215 Z','#6b4526');t.l('M12 150 L64 215','#a87848',1.6)
    for y in(190,206):t.f(f'M100 {y} L108 {y} L108 {y+8} L100 {y+8} Z','#ffd860')
    t.f('M64 104 L58 132 Q94 152 126 132 L122 108 Z',PO)
    V='M46 60 L46 96 Q50 118 64 130 L86 142 Q100 146 114 140 L130 124 Q140 106 140 86 L138 56 Z'
    t.f('M48 78 Q34 70 35 86 Q37 104 50 104 Z',PO);t.l('M41 82 Q41 92 47 97')
    visage(t,PE,PO,PC,V)
    oeil(t,('#4a8a4a','#1e4a2a'),2.8,-1)
    t.f('M66 80 L82 71 L102 80 L100 86 L82 79 L68 86 Z','#a8441a',None);t.f('M107 81 L118 71 L136 68 L136 75 L119 78 L109 87 Z','#a8441a',None);t.l('M103 76 L104 84',PO,1.4)
    t.f('M100 88 L112 86 L118 101 L108 106 L98 102 Z',PE);t.f('M99 98 L108 100 L108 106 L98 102 Z',PO,None);t.l('M96 86 L110 88',PO,1.2);t.l('M124 98 L132 90',"#8e2a20",1.8)
    # grande barbe rousse
    H='M46 88 Q40 126 62 150 L70 144 L76 164 L86 152 L98 172 L106 154 L120 164 L122 146 L136 138 Q146 112 140 88 L134 104 Q122 112 108 108 Q94 114 78 108 Q60 112 56 92 Z';t.f(H,'#d8641e');t.dans(H,('M40 84 L58 92 Q62 112 78 110 L72 140 L78 168 L56 150 L40 120 Z','#8a3410'),('M130 100 L144 86 L142 124 L124 150 L126 124 Z','#ff9a44'))
    t.l('M66 122 Q70 136 68 144 M82 128 L84 150 M100 130 L98 160 M114 126 L114 148',E,1.2)
    t.f('M76 108 Q92 98 107 106 Q120 98 134 104 Q124 116 108 113 Q92 120 76 108 Z','#ff8a34');t.f('M90 118 Q104 123 120 116 L117 126 Q104 131 93 126 Z','#fffaf0');t.l('M92 122 L118 120 M101 120 L101 128 M110 119 L111 127',E,.9)
    # casque
    C='M40 58 Q38 14 90 8 Q140 8 146 54 Z';t.f(C,'#5a8ab0');t.dans(C,('M38 60 Q36 20 74 8 Q58 30 60 60 Z','#2a4a6e'),('M112 6 Q148 14 148 56 L134 54 Q132 24 106 12 Z','#a8d8ec'));t.f('M56 16 Q92 -6 134 20 L128 24 Q94 8 62 24 Z','#7ab0d0');t.f('M28 64 Q88 42 154 54 L158 62 Q92 56 34 74 Z','#3a6a94');t.l('M40 64 Q90 48 150 57','#a8d8ec',1.6)
    t.f('M92 26 L98 34 L107 35 L100 41 L102 50 L93 45 L85 50 L87 41 L80 35 L89 34 Z','#ffd860')
    return t.im()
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
    I={'capitaine':capitaine(),'capitaineT':capitaine(arme=0),'tireuse':tireuse(),'colosse':colosse(),'yeuxC':capitaine(4.6,-32,-64,560,126),'yeuxT':tireuse(4.6,-34,-55,560,126),'dynamiteur':dynamiteur(),'infirmiere':infirmiere(),'costaud':costaud(),'yeuxD':dynamiteur(4.6,20,-67,800,126),'yeuxI':infirmiere(4.6,20,-67,800,126),'yeuxB':costaud(4.6,20,-68,800,126)};L={}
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
