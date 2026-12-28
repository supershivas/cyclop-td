# L'homme à plat ventre, vivant : il se colle au sol sous les balles et rampe. Demande de Jérôme (0.37.1) : l'ancien dessin était un tube lisse, sans fusil ni sac.
# La tête est celle de l'homme debout, au pixel près ; le reste est écrit en grilles. Trois vues : de profil, vers nous, de dos ; les diagonales inclinent le profil.
# Lettres : 0 1 2 le drap (moyen, sombre, clair), X x le pantalon, K cuir noir, O laiton, C c D le sac, B b la couverture, g G la gamelle.
from debout_outils import *
import make_debout as M
# de profil, la tête à droite ; colonne 12 = l'ancre, dernière rangée = le sol
PROFIL=[
 '.........bBBb....|........cDDCB2...|.......2cCCCc2200|..XXX00Oc22200000|KXXXXX0K000000000|KKxxxx1Kg0001000.|.K.xx11KG11111...',
 '.........bBBb....|........cDDCB2...|.......2cCCCc2200|.KXXX00Oc22200000|KKxxXX0K000000000|...KXXX1g0001000.|...KKxx1G11111...',
 '..........bBBb...|.........cDDCB2..|........2cCCCc220|...XXX00Oc2220000|.KXXXXX0K00000000|.KKxxxx1Kg000100.|..K.xx11KG1111...',
 '.........bBBb....|........cDDCB2...|.......2cCCCc2200|...KXX0Oc22200000|...KKXX0K00000000|KXXXxx11g0001000.|KKxxx.1KG11111...']
# vers nous : les bottes en haut, au loin, puis le dos ; la tête vient par-dessus
FACE=['..KK.....KK..|..xXX...XXx..|...xXX.XXx...|....10001....|....KKKKK....|...1cDDCc1...|..00cCCCc00..|.02bBBBBBb20.|.0220000022..|.00.......00.',
      '..KK.........|..xXX....KK..|...xXX.XXXx..|....10001....|....KKKKK....|...1cDDCc1...|..00cCCCc00..|.02bBBBBBb20.|.0220000022..|.00.......00.']
# de dos : la tête en haut, les semelles vers nous
DOS=['.00.......00.|.0220000022..|.02bBBBBBb20.|..00cDDDc00..|...0cCCCc0...|....KKKKK....|....00g01....|...XXXGXXx...|..XXx...XXx..|..KKK...KKK..|..KK.....KK..',
     '.00.......00.|.0220000022..|.02bBBBBBb20.|..00cDDDc00..|...0cCCCc0...|....KKKKK....|....00g01....|...XXXGXXx...|..XXx..KKKx..|..KKK...KK...|..KK.........']
def rampe(sp,f,r,sorte='fusil'):
    if r in(3,4,5): return mir(rampe(sp,f,{3:1,4:0,5:7}[r],sorte))
    im=Image.new('RGBA',(52,46),(0,0,0,0)); ox,oy=24,32; px=im.load(); d=ImageDraw.Draw(im); vue={2:1,6:2}.get(r,0); pente={1:.42,7:-.42}.get(r,0)
    m={'0':sp.coat[0],'1':sp.coat[1],'2':sp.coat[2],'X':sp.pant[0],'x':sp.pant[1],'K':'#2a2028','O':'#e0b040','C':'#8a6038','c':'#5a3a24','D':'#a87848','B':'#c8b48c','b':'#8e7a58','g':'#8e9c84','G':'#4a5644'}
    if sorte in('officier','cuirasse'): m.update({'C':sp.coat[0],'c':sp.coat[1],'D':sp.coat[2],'B':sp.coat[2],'b':sp.coat[0]})
    if sorte=='cuirasse': m.update({'C':'#97a5b2','c':'#5c6874','D':'#dfe8ee','B':'#dfe8ee','b':'#97a5b2'})
    if sorte=='flamme': m.update({'C':'#d0a030','c':'#22181c','D':'#f8e08a','B':'#d0a030','b':'#6a6470'})
    if sorte=='gazier': m.update({'C':'#8a9a34','c':'#57661a','D':'#dde97c','B':'#c8a040','b':'#5a3a24'})
    if sorte=='grenadier': m.update({'g':'#8a5ac8','G':'#6b43a0'})
    if sorte=='officier': m.update({'g':'#5a3a24','G':'#3a2418'})
    def met(x,y,c):
        x,y=int(ox+x),round(oy+y+x*pente)
        if 0<=x<52 and 0<=y<46: px[x,y]=rgb(c)
    def ligne(x0,y0,x1,y1,c,e=1):                  # une ligne qui suit la pente
        n=max(abs(x1-x0),abs(y1-y0),1)
        for k in range(int(n)+1):
            for w in range(e): met(round(x0+(x1-x0)*k/n),round(y0+(y1-y0)*k/n)+w,c)
    def pose(rows,x0,y0):
        for j,l in enumerate(rows.split('|')):
            for i,c in enumerate(l):
                if c in m: met(x0+i,y0+j,m[c])
    def contour(): nonlocal im,px,d; im=cerne(im); px=im.load(); d=ImageDraw.Draw(im)
    def tete(x,y):                                 # la tête de l'homme debout, posée d'aplomb
        t=M.grille(M.TETES[sp.tete][vue]+'|'+'|'.join(['.'*13]*9),sp)[0]
        if sp.tete=='stahl': q=ImageDraw.Draw(t); q.point([(17-6+5,33-16+2),(17-6+8,33-16+3)],fill=rgb('#8a6a44')); q.point((17-6+7,33-16+2),fill=rgb('#4a5442'))
        t=cerne(t).crop((10,16,25,25)); im.alpha_composite(t,(ox+x-1,round(oy+y+(x+6)*pente)-1))
    peau='#ecb48a'; bois,acier='#9a6a3c','#d4dce4'; pas=[0,1,2,1][f]
    if vue==0:
        pose(PROFIL[f],-12,-7); contour(); tete(1+(f==2),-10)
        a=3+pas                                    # le coude avance, puis tire le corps
        if sorte=='fusil': ligne(3,-2,10,-2,bois);ligne(11,-2,16,-2,acier);met(7,-1,'#5a3218')
        if sorte=='mitrailleur': ligne(5,-3,11,-3,'#38323c',2);ligne(12,-2,17,-2,'#667280');met(11,-1,'#38323c');met(13,-1,'#38323c')
        if sorte=='flamme': ligne(5,-2,14,-2,'#6a6474');met(15,-2,'#c83a2c');met(16,-2,'#ffcb3c' if f%2 else '#ff8a1e')
        if sorte=='grenadier': ligne(9,-2,12,-2,bois);[met(x,y,'#4a4a40') for x in(13,14) for y in(-3,-2,-1)]
        if sorte=='officier': ligne(9,-2,16,-3,acier);met(9,-2,'#e0b040')
        if sorte=='gazier': ligne(1,-7,3,-3,'#38323c')
        ligne(1,-2,a,-1,sp.armc);ligne(a,-1,a+3,-1,sp.armc);met(a+4,-1,peau);met(a+4,-2,peau)
        col={'grenadier':'#8a5ac8','mitrailleur':'#34b8b0'}.get(sorte)
        if col: ligne(3,-3,6,-3,col)
        elif sorte=='fusil': met(6,-3,'#c83a2c')
    elif vue==1:
        g=FACE[f%2]; g=g if f<2 else '|'.join(l[::-1] for l in g.split('|')); pose(g,-6,-13); contour(); tete(-6,-9)
        for s in(-1,1):
            k=pas-1 if s>0 else 1-pas; ligne(5*s,-4,4*s,-1+(k>0),sp.armc,2); met(3*s,(k>0),peau);met(2*s,(k>0),peau)
        if sorte=='fusil': ligne(1,-1,1,1,bois);ligne(1,2,1,5,acier)
        if sorte=='mitrailleur': ligne(0,-1,0,5,'#38323c');ligne(1,-1,1,4,'#667280')
        if sorte=='flamme': ligne(1,-1,1,4,'#6a6474');met(1,5,'#ffb040')
        if sorte=='grenadier': ligne(3,0,3,2,bois);[met(x,y,'#4a4a40') for x in(2,3,4) for y in(3,4)]
        if sorte=='officier': ligne(3,0,4,5,acier)
        if sp.tete in('pique','stahl'): met(0,-2,{'grenadier':'#8a5ac8','mitrailleur':'#34b8b0'}.get(sorte,'#c83a2c'))
    else:
        if sorte in('fusil','mitrailleur'): c=(bois,acier) if sorte=='fusil' else('#38323c','#667280'); ligne(3,-13,3,-9,c[0]);ligne(3,-18,3,-14,c[1])
        if sorte=='grenadier': ligne(5,-13,5,-10,bois);[met(x,y,'#4a4a40') for x in(4,5,6) for y in(-15,-14)]
        if sorte=='officier': ligne(5,-16,5,-10,acier)
        if sorte=='flamme': ligne(4,-15,4,-10,'#6a6474');met(4,-16,'#ff8a1e')
        for s in(-1,1): k=pas-1 if s>0 else 1-pas; ligne(5*s,-9-(k>0),5*s,-6,sp.armc);met(5*s,-10-(k>0),peau)
        contour(); tete(-6,-14); g=DOS[f%2]; g=g if f<2 else '|'.join(l[::-1] for l in g.split('|')); av=im; im=Image.new('RGBA',av.size,(0,0,0,0)); px=im.load(); pose(g,-6,-8); contour(); av.alpha_composite(im); im=av
    return encre(im),ox,oy-1
def encre(im):                                     # ce qui a été posé après le premier contour reçoit le sien, sans épaissir l'ancien
    a=im.load(); o=im.copy(); q=o.load(); w,h=im.size
    for y in range(1,h-1):
        for x in range(1,w-1):
            if not a[x,y][3] and any(a[x+i,y+j][3] and a[x+i,y+j]!=INK for i,j in((1,0),(-1,0),(0,1),(0,-1))): q[x,y]=INK
    return o
QUI={'de':'fusil','d16':'fusil','e_grenadier':'grenadier','e_officier':'officier','e_flamme':'flamme','e_gazier':'gazier','e_mitrailleur':'mitrailleur','e_cuirasse':'cuirasse'}
def ajouter(A,SP):
    for n,s in QUI.items(): A[n+'_rampe']=[rampe(SP[n],f,r,s) for r in range(8) for f in range(4)]
if __name__=='__main__':                           # planche d'essai : python3 outils/debout_couche.py planche.png
    import sys; P=Image.new('RGBA',(8*46+46*4,len(QUI)*36),rgb('#b88a3c'))
    for j,(n,s) in enumerate(QUI.items()):
        for r in range(8): i,x,y=rampe(M.SP[n],0,r,s); P.alpha_composite(i,(max(0,r*46-3),max(0,j*36-8)))
        for f in range(4): i,x,y=rampe(M.SP[n],f,0,s); P.alpha_composite(i,(8*46+f*46-3,max(0,j*36-8)))
    P.resize((P.width*3,P.height*3),0).save(sys.argv[1])
