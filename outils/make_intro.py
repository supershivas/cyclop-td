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
PE,PO,PC='#f0b88c','#b8683c','#ffe0b8'       # peau, ombre, lumière

def capitaine(k=1,ox=0,oy=0,w=230,h=215):
    t=T(w,h,k,ox,oy)
    # sabre levé
    t.f('M176 214 L160 168 L172 164 L190 214 Z','#8a5a32');t.f('M168 170 L206 6 L215 2 L213 14 L181 172 Z','#cfe0ee');t.f('M168 170 L206 6 L210 8 L174 171 Z','#7f9ab8',None);t.l('M206 6 L215 2 L213 14 L181 172')
    t.f('M154 172 Q172 156 198 172 L196 180 Q174 168 156 182 Z','#f0c04a');t.l('M160 172 Q174 163 190 171','#fff0b0',1.5)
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
    I={'capitaine':capitaine(),'tireuse':tireuse(),'colosse':colosse(),'yeuxC':capitaine(4.6,-32,-64,560,126),'yeuxT':tireuse(4.6,-34,-55,560,126)};L={}
    for n,t,h in(('haut','ON NE',36),('bas','PASSE PAS',58)):
        l,w=lettres(t,h,'/tmp/bc7.ttf');L[n]={'w':w,'x':[int(a) for a,_ in l]}
        for i,(_,o) in enumerate(l):I[f'{n}{i}']=o
    W=700;x=y=hl=0;P={}
    for n,o in sorted(I.items(),key=lambda q:-q[1].height):
        b=o.getbbox();c=o.crop(b)
        if x+c.width+1>W:x=0;y+=hl+1;hl=0
        P[n]=[x,y,c.width,c.height,b[0],b[1]];x+=c.width+1;hl=max(hl,c.height);I[n]=c
    s=Image.new('RGBA',(W,y+hl))
    for n,c in I.items():s.paste(c,tuple(P[n][:2]))
    s=s.quantize(255,method=Image.FASTOCTREE,dither=Image.NONE);b=io.BytesIO();s.save(b,'PNG');s.convert('RGBA').save(sys.argv[1])
    open(ici+'/data/intro.js','w').write("'use strict';\n// Généré par outils/make_intro.py. Ne pas éditer à la main.\n// [x, y, largeur, hauteur, décalage x, décalage y] dans l'image.\nconst INTRO="+json.dumps({'p':P,'l':L},separators=(',',':'))+";\nconst INTRO_SRC='data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()+"';\n");print(len(b.getvalue()),s.size,L)
