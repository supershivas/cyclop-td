# La grande mèche du dynamiteur (0.46.0) : un paquet de dynamite, trois bâtons sanglés, planté dans la terre. Deux images : la mèche, puis la mèche allumée.
from debout_outils import *
G=['......w.....','.....w......','.aa..w.aa...','arRa.warRaa.','arRaaaarRarR','arRarRarRarR','arRarRarRarR','kkkkkkkkkkkk','kyykkkkkkyyk','arRarRarRarR','arRarRarRarR','arRarRarRarR','.rRarRarRar.']
C={'a':'#ff8a6a','r':'#d83a34','R':'#8e1c24','k':'#2a1a22','y':'#e0b040','w':'#e8d8b0'}
def botte(f):
    im=Image.new('RGBA',(18,22),(0,0,0,0)); p=im.load()
    for j,l in enumerate(G):
        for i,c in enumerate(l):
            if c!='.': p[3+i,6+j]=rgb(C[c])
    im=cerne(im); p=im.load()
    if f:
        for x,y,c in((9,4,'#ffffff'),(8,4,'#ffd860'),(10,4,'#ffd860'),(9,3,'#ffd860'),(9,5,'#ffd860'),(6,2,'#ff8a1e'),(12,2,'#ff8a1e'),(9,1,'#ff8a1e')): p[x,y]=rgb(c)
    return im,9,19
def ajouter(A): A['botte']=[botte(0),botte(1)]
