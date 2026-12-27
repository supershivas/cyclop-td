# Les icônes des améliorations (compétences, niveau 2, cartes pouvoir) : quarante-huit pixels, au trait des portraits. Rangées dans l'image de l'intro par make_intro.py.
# Une icône, un objet, reconnaissable d'un coup d'œil par un enfant ; trois tons, encre autour, lumière en haut à gauche.
import math
E='#140a18';OR=('#a8641a','#f0b83c','#fff0a8');AC=('#4c5c74','#94a8bc','#e4f0f8');FE=('#2a2c3c','#525a70','#94a0b8');RO=('#8a1622','#dc3a24','#ff8a62');BO=('#6a3a1c','#b4743a','#e8b46c');VE=('#2c4a24','#5e8a3c','#a4cc64');BL=('#26407e','#4a7ac8','#a0ccf4');CU=('#8a3a1a','#d8763a','#ffc08a');CR=('#a8946c','#efe2bc','#fffaf0');GR=('#6a6a74','#a8a8b0','#e0e0e4');FEU=('#c8301a','#ff8a24','#ffe070')
def icones(T):
    I={}
    def neuf(n,f):t=T(48,48);f(t);I['k_'+n]=t.im()
    def en(t,x,y,a,k,f,*r):t.c.save();t.c.translate(x,y);t.c.rotate(a);t.c.scale(k,k);f(t,*r);t.c.restore()
    def forme(t,d,C,om,lu=None,w=1.8):                      # une matière : aplat, ombre, lumière, puis le trait
        t.f(d,C[1],None);t.dans(d,(om,C[0]));lu and t.dans(d,(lu,C[2]));t.l(d,E,w)
    def rond(x,y,r):k=r*.552;return f'M{x-r} {y} C{x-r} {y-k} {x-k} {y-r} {x} {y-r} C{x+k} {y-r} {x+r} {y-k} {x+r} {y} C{x+r} {y+k} {x+k} {y+r} {x} {y+r} C{x-k} {y+r} {x-r} {y+k} {x-r} {y} Z'
    def pol(*p):return 'M'+' L'.join(f'{x:.2f} {y:.2f}' for x,y in p)+' Z'
    def astre(n,R,r,d=0):return pol(*[((R if i%2==0 else r)*math.cos(d+i*math.pi/n),(R if i%2==0 else r)*math.sin(d+i*math.pi/n)) for i in range(2*n)])
    def obus(t,C=AC,b=RO):                                  # pointe en haut, 12 de large, 34 de haut
        d='M-6 15 L-6 -3 Q-5 -13 0 -19 Q5 -13 6 -3 L6 15 Z';forme(t,d,C,'M2 -20 L8 -20 L8 16 L2 16 Z','M-5 -4 L-3 -10 L-2 -10 L-3 13 L-5 13 Z');t.f('M-6 5 L6 5 L6 9 L-6 9 Z',b[1],E,1.2);t.f('M-7 12 L7 12 L7 17 L-7 17 Z',OR[1],E,1.4);t.f('M-3 -13 Q-1 -18 0 -19 Q2 -17 3 -13 Z',OR[1],E,1)
    def balle(t):
        t.f('M-3.5 12 L-3.5 -5 L-2.5 -7 L2.5 -7 L3.5 -5 L3.5 12 Z',OR[1],E,1.5);t.f('M1 -5 L3 -5 L3 11 L1 11 Z',OR[0],None);t.f('M-2.6 -4 L-1.4 -4 L-1.4 10 L-2.6 10 Z',OR[2],None);t.f('M-2.5 -7 Q-2 -14 0 -16 Q2 -14 2.5 -7 Z',CU[1],E,1.4);t.f('M-1.4 -8 L-.6 -13 L0 -13 L-.2 -8 Z',CU[2],None)
    def eclat(t,k=1):forme(t,astre(8,20*k,11*k,.2),FEU,'M-30 0 L0 0 L0 -30 L-30 -30 Z');t.f(astre(8,13*k,7*k,.5),FEU[2],None);t.f(astre(6,7*k,4*k,.1),'#ffffff',None)
    def bombe(t):
        t.f('M-9 -20 L-3 -13 L3 -13 L9 -20 L9 -10 L4 -5 L-4 -5 L-9 -10 Z',RO[1],E,1.5);t.l('M0 -14 L0 -6',E,1.3);d='M0 18 Q-10 10 -10 2 Q-9 -8 0 -8 Q9 -8 10 2 Q10 10 0 18 Z';forme(t,d,VE,'M3 -10 L12 -10 L12 20 L-2 20 Q6 10 3 -10 Z','M-8 0 Q-7 -6 -3 -6 L-5 4 Z');t.f('M-9.6 3 L9.6 3 L9 7 L-9 7 Z',OR[1],E,1.1)
    def eti(t,x,y,k=1):t.c.save();t.c.translate(x,y);t.f(astre(5,8*k,3.6*k,-math.pi/2),OR[1],E,1.3);t.c.restore()
    def cle(t):d='M-4 20 L-4 -4 Q-11 -8 -9 -17 L-4 -20 L-4 -12 L4 -12 L4 -20 L9 -17 Q11 -8 4 -4 L4 20 Q0 24 -4 20 Z';forme(t,d,AC,'M1 -30 L14 -30 L14 26 L1 26 Z','M-7 -16 L-6 -16 L-6 -9 L-2 -4 L-2 18 L-3 18 L-3 -4 Z');t.f(rond(0,17,1.8),E,None)
    def marteau(t):t.f('M-2.6 -8 L2.6 -8 L3 21 L-3 21 Z',BO[1],E,1.5);t.l('M-1 -4 L-1 19',BO[2],1.2);forme(t,'M-13 -18 L7 -18 L13 -13 L7 -8 L-13 -8 Z',FE,'M-14 -12 L14 -12 L14 -6 L-14 -6 Z','M-12 -17 L6 -17 L6 -15 L-12 -15 Z')
    def mitr(t):
        t.f('M-4 6 L-12 19 L-9 19 L0 9 L9 19 L12 19 L4 6 Z',FE[0],E,1.4);forme(t,'M-16 -5 L4 -5 L4 6 L-16 6 Z',FE,'M-17 1 L5 1 L5 8 L-17 8 Z','M-15 -4 L3 -4 L3 -2 L-15 -2 Z');t.f('M4 -3 L21 -3 L21 3 L4 3 Z',AC[1],E,1.4);[t.l(f'M{x} -2 L{x} 2',E,1.1) for x in(8,12,16)];t.l('M5 -2 L20 -2',AC[2],1);t.l('M-16 -3 L-20 -6 M-16 3 L-20 7',E,2.6)
    def boite(t,w=15,h=11):
        forme(t,f'M{-w} {-h} L{w} {-h} L{w} {h} L{-w} {h} Z',BO,f'M{-w} {h*.35} L{w} {h*.35} L{w} {h} L{-w} {h} Z',f'M{-w} {-h} L{w} {-h} L{w} {-h+3} L{-w} {-h+3} Z');t.l(f'M{-w} {-h*.3} L{w} {-h*.3} M{-w} {h*.35} L{w} {h*.35}',E,1.1)
        for x in(-w+3,w-3):t.f(f'M{x-2} {-h} L{x+2} {-h} L{x+2} {h} L{x-2} {h} Z',FE[2],E,1.2)
    def fleche(t,r,a0,a1,C=OR):                             # une flèche qui tourne
        p=[(math.cos(a)*q,math.sin(a)*q) for q,l in((r+3,[a0+(a1-a0)*i/12 for i in range(13)]),(r-3,[a1-(a1-a0)*i/12 for i in range(13)])) for a in l];c,s=math.cos(a1),math.sin(a1);i=13
        p[i:i]=[(c*(r+8),s*(r+8)),(c*r-s*11,s*r+c*11),(c*(r-8),s*(r-8))];t.f(pol(*p),C[1],E,1.7)
    def bouclier(t,C=BL):forme(t,'M0 -21 Q9 -15 18 -16 Q20 8 0 22 Q-20 8 -18 -16 Q-9 -15 0 -21 Z',C,'M0 -24 L22 -24 L22 24 L0 24 Z','M-16 -14 Q-9 -13 -3 -17 L-3 -14 Q-9 -11 -14 -11 Q-14 2 -10 9 Q-17 0 -16 -14 Z')
    def coeur(t,k=1):t.c.save();t.c.scale(k,k);forme(t,'M0 19 L-16 3 Q-23 -6 -17 -14 Q-8 -21 0 -10 Q8 -21 17 -14 Q23 -6 16 3 Z',RO,'M2 22 L26 -14 L16 -18 Q20 -4 0 14 Z','M-14 -6 Q-15 -12 -9 -13 L-8 -10 Q-12 -9 -11 -4 Z');t.c.restore()
    def casque(t,C=BL):
        forme(t,'M-15 6 Q-16 -15 0 -17 Q16 -15 15 6 Z',C,'M3 -20 L20 -20 L20 8 L6 8 Q10 -6 3 -20 Z','M-12 2 Q-12 -10 -5 -13 L-3 -11 Q-9 -8 -9 2 Z');t.f('M-3 -21 Q0 -23 3 -21 L4 0 L-4 0 Z',C[2],E,1.3);forme(t,'M-22 9 Q0 -4 22 9 L20 13 Q0 5 -20 13 Z',C,'M2 0 L24 0 L24 16 L6 16 Z')
    neuf('tireurs',lambda t:(t.l(rond(24,24,16),E,7),t.l(rond(24,24,16),RO[1],3.4),[t.l(d,E,6) or t.l(d,CR[1],2.4) for d in('M24 2 L24 13','M24 35 L24 46','M2 24 L13 24','M35 24 L46 24')],en(t,24,26,.6,1.05,balle)))
    neuf('bandes',lambda t:(t.l('M3 31 Q24 12 45 25',E,9),t.l('M3 31 Q24 12 45 25',CR[0],5.5),[en(t,7+i*8.4,[29,24,21,21,23][i],[-.35,-.22,0,.12,.25][i],1.12,balle) for i in range(5)]))
    def masque(t):
        t.l('M6 14 L14 18 M42 14 L34 18',E,5);t.l('M6 14 L14 18 M42 14 L34 18',BO[1],2.4);forme(t,'M24 4 Q42 5 41 22 Q40 34 32 38 L16 38 Q8 34 7 22 Q6 5 24 4 Z',('#6a6a4a','#b0a878','#dcd8a8'),'M26 2 L46 2 L46 40 L30 40 Q38 24 26 2 Z','M11 18 Q11 8 20 7 L20 9 Q14 11 13 18 Z')
        for x in(15.5,32.5):forme(t,rond(x,20,7),('#1c4a66','#4cb0d0','#d0f8ff'),f'M{x+1} 12 L{x+9} 12 L{x+9} 28 L{x-4} 28 Z',f'M{x-5} 20 Q{x-4} 15 {x} 15 L{x} 17 Q{x-3} 17 {x-3} 20 Z')
        forme(t,'M16 31 L32 31 L30 45 L18 45 Z',FE,'M25 30 L34 30 L34 46 L25 46 Z');t.l('M19 36 L29 36 M19 40 L29 40',FE[2],1.4)
    neuf('masques',masque)
    neuf('croises',lambda t:([(t.l(d,E,5),t.l(d,FEU[2],2.2)) for d in('M6 40 L40 8','M42 40 L8 8')],en(t,24,24,0,.62,eclat),en(t,9,39,-.75,.62,mitr),t.c.save(),t.c.translate(48,0),t.c.scale(-1,1),en(t,9,39,-.75,.62,mitr),t.c.restore()))
    neuf('veterans',lambda t:(en(t,24,20,0,.98,casque),[t.f(f'M10 {y} L24 {y+7} L38 {y} L38 {y+4.5} L24 {y+11.5} L10 {y+4.5} Z',OR[1],E,1.4) for y in(30,36)]))
    neuf('tenir',lambda t:(en(t,24,24,0,1.02,bouclier),en(t,24,25,0,.62,coeur)))
    def tel(t):
        forme(t,'M9 24 L39 24 L42 43 L6 43 Z',BO,'M6 36 L44 36 L44 45 L4 45 Z','M10 25 L38 25 L38 27 L10 27 Z');t.f(rond(24,34,6),CR[1],E,1.5);[t.f(rond(24+math.cos(a)*3.6,34+math.sin(a)*3.6,1),E,None) for a in(0,1.05,2.1,3.14,4.2,5.2)]
        forme(t,'M4 12 Q24 -2 44 12 L46 20 L36 22 L34 15 Q24 10 14 15 L12 22 L2 20 Z',FE,'M0 14 Q24 8 48 14 L48 24 L0 24 Z','M7 12 Q24 1 41 12 L40 13 Q24 5 8 13 Z');t.l('M42 24 Q48 32 42 38',E,2)
    neuf('reglage',tel)
    neuf('explosifs',lambda t:(en(t,27,27,0,1.02,eclat),en(t,18,18,-.75,.82,obus)))
    def jum(t):
        for x in(13,35):forme(t,f'M{x-6} 6 L{x+6} 6 L{x+8} 32 L{x-8} 32 Z',FE,f'M{x+1} 4 L{x+10} 4 L{x+10} 34 L{x+3} 34 Z',f'M{x-5} 8 L{x-3} 8 L{x-5} 30 L{x-7} 30 Z');t.f(f'M{x-7} 5 L{x+7} 5 L{x+7} 10 L{x-7} 10 Z',OR[1],E,1.4);forme(t,rond(x,36,9),('#1c4a86','#4a9ae0','#d8f4ff'),f'M{x+2} 26 L{x+12} 26 L{x+12} 46 L{x-4} 46 Z',f'M{x-6} 36 Q{x-5} 30 {x} 30 L{x} 32 Q{x-4} 32 {x-4} 36 Z')
        t.f('M19 14 L29 14 L29 24 L19 24 Z',BO[1],E,1.5);t.l('M21 17 L27 17',BO[2],1.4)
    neuf('observateurs',jum)
    neuf('perforants',lambda t:(forme(t,'M26 4 L36 2 L36 46 L26 44 Z',FE,'M31 0 L40 0 L40 48 L31 48 Z','M27 6 L29 5 L29 42 L27 42 Z'),[t.f(rond(31,y,1.5),FE[2],None) for y in(9,39)],en(t,34,24,0,.66,eclat),en(t,22,24,math.pi/2,1.1,obus)))
    neuf('salve',lambda t:[(t.l(f'M{x} {y-22} L{x} {y-10}',FEU[1],3.4),t.l(f'M{x} {y-22} L{x} {y-10}',FEU[2],1.4),en(t,x,y,math.pi,.78,obus)) for x,y in((10,20),(38,20),(24,31))])
    neuf('contre',lambda t:(en(t,24,24,0,1.02,bouclier,VE),en(t,24,23,math.pi,.72,obus),t.l('M10 36 L38 10',E,6.4),t.l('M10 36 L38 10',RO[1],3)))
    neuf('depot',lambda t:(en(t,14,34,0,.84,boite),en(t,35,34,0,.74,boite),en(t,24,15,0,.9,boite),eti(t,24,15,.9)))
    def lune(t):forme(t,'M27 2 Q4 6 5 26 Q7 44 26 46 Q36 46 42 39 Q22 40 19 24 Q17 10 27 2 Z',OR,'M12 40 Q22 46 42 38 L42 48 L10 48 Z','M9 26 Q8 12 20 7 L18 11 Q11 17 12 28 Z',2);eti(t,38,9,.75)
    neuf('nuit',lambda t:(lune(t),en(t,30,27,.6,.84,marteau)))
    def beton(t):
        [t.l(f'M{x} 12 L{x} 3',E,4) or t.l(f'M{x} 12 L{x} 3',CU[1],1.7) for x in(13,24,35)];forme(t,'M4 12 L44 12 L44 44 L4 44 Z',GR,'M4 34 L46 34 L46 46 L4 46 Z','M5 13 L43 13 L43 16 L5 16 Z');t.f('M12 22 L36 22 L33 29 L15 29 Z','#241c2a',E,1.4);t.l('M8 38 L13 34 L17 39 M36 18 L39 20',GR[0],1.4);[t.f(rond(x,y,1),GR[2],None) for x,y in((9,20),(40,31),(28,38),(21,34))]
    neuf('beton',beton)
    def dyna(t):
        t.l('M30 12 Q34 3 42 6',E,4);t.l('M30 12 Q34 3 42 6',CR[1],1.7);t.f('M42 0 L44 4 L48 6 L44 8 L42 12 L40 8 L36 6 L40 4 Z',FEU[2],FEU[0],1)
        for x in(12,24,36):forme(t,f'M{x-6} 12 L{x+6} 12 L{x+6} 45 L{x-6} 45 Z',RO,f'M{x+1} 10 L{x+7} 10 L{x+7} 46 L{x+1} 46 Z',f'M{x-4} 14 L{x-2} 14 L{x-2} 44 L{x-4} 44 Z')
        t.f('M4 23 L44 23 L44 32 L4 32 Z',CR[1],E,1.5);t.l('M5 30 L43 30',CR[0],1.6)
    neuf('charges',dyna)
    neuf('recup',lambda t:(en(t,24,24,0,.62,boite),en(t,24,24,0,1,fleche,18,-2.7,-.55,VE),en(t,24,24,0,1,fleche,18,.45,2.6,VE)))
    neuf('ateliers',lambda t:(en(t,23,25,-.75,1,cle),en(t,25,25,.75,1,marteau)))
    # niveau 2 : l'action nouvelle de chaque unité
    def grenade(t):
        forme(t,rond(0,5,12),VE,'M2 -8 L14 -8 L14 18 L-6 18 Q10 8 2 -8 Z','M-9 3 Q-8 -4 -2 -5 L-2 -3 Q-6 -2 -7 4 Z');t.l('M-4 -6 L-4 16 M4 -6 L4 16 M-11 2 L11 2 M-11 9 L11 9',VE[0],1.2);t.f('M-5 -12 L5 -12 L5 -5 L-5 -5 Z',FE[1],E,1.4);t.l('M5 -11 Q14 -10 13 2',E,4);t.l('M5 -11 Q14 -10 13 2',AC[2],1.6);t.l(rond(-9,-12,4),E,3.4);t.l(rond(-9,-12,4),OR[1],1.4)
    neuf('n_tirailleurs',lambda t:(en(t,32,19,.5,.82,grenade),en(t,17,28,-.25,1.02,grenade)))
    neuf('n_mitrailleuse',lambda t:(en(t,21,25,0,1.02,mitr),en(t,42,25,0,.36,eclat),[en(t,8+i*8,9,0,.6,balle) for i in range(5)]))
    neuf('n_crapouillot',lambda t:(en(t,33,19,-.5,.84,bombe),en(t,17,27,-.2,.98,bombe)))
    neuf('n_canon',lambda t:(en(t,24,25,0,1,fleche,18,-2.9,-.5),en(t,24,25,0,1,fleche,18,.24,2.64),en(t,24,25,.6,.66,obus)))
    def lampe(t):t.f('M20 14 L48 0 L48 40 L20 32 Z',FEU[2],None);t.f('M20 19 L48 12 L48 28 L20 27 Z','#ffffff',None);t.l('M14 36 L8 46 M14 36 L22 46',E,4.4);forme(t,'M6 12 Q4 23 6 34 L20 37 L20 9 Z',FE,'M4 25 L22 25 L22 40 L4 40 Z','M7 14 L18 11 L18 14 L8 17 Z');t.f('M20 8 Q25 23 20 38 Q16 23 20 8 Z','#fffbe0',E,1.6)
    neuf('n_projecteur',lampe)
    def mine(t):                                            # une mine à demi enterrée, son plateau et sa mèche de fer
        t.f('M2 34 Q24 24 46 34 L46 46 L2 46 Z',BO[0],E,1.6);forme(t,'M7 30 Q7 17 24 17 Q41 17 41 30 Q41 38 24 38 Q7 38 7 30 Z',VE,'M4 30 L44 30 L44 42 L4 42 Z','M11 28 Q12 21 22 20 L22 23 Q15 24 14 29 Z');forme(t,'M15 18 Q15 12 24 12 Q33 12 33 18 Q33 22 24 22 Q15 22 15 18 Z',RO,'M24 10 L36 10 L36 24 L22 24 Z','M18 17 Q19 14 23 14 L23 16 Q20 16 19 18 Z');[t.l(d,FEU[2],2.2) for d in('M24 8 L24 2','M11 13 L6 8','M37 13 L42 8')]
    neuf('n_sapeurs',mine)
    def baio(t):forme(t,'M4 4 L10 5 L34 31 L30 35 Z',AC,'M4 4 L30 35 L34 31 L20 16 Z','M6 5 L9 6 L30 28 L29 29 Z');t.l('M26 38 L38 26',E,6);t.l('M26 38 L38 26',OR[1],3);forme(t,'M32 35 L36 31 L46 41 L41 46 Z',BO,'M33 36 L36 34 L48 46 L40 48 Z');[t.l(d,FEU[2],2) for d in('M20 4 L26 10','M4 20 L10 26','M28 4 L31 7','M4 28 L7 31')]
    neuf('n_section',baio)
    def roue(t):[t.l(f'M1 {y} L{x} {y}',CR[1],2.6) for y,x in((14,14),(24,9),(34,13))];forme(t,rond(29,24,17),FE,'M30 4 L48 4 L48 46 L18 46 Q42 30 30 4 Z');forme(t,rond(29,24,10),OR,'M30 10 L42 10 L42 38 L22 38 Q36 28 30 10 Z');[t.l(f'M29 24 L{29+math.cos(a)*9:.1f} {24+math.sin(a)*9:.1f}',E,1.8) for a in[i*math.pi/3 for i in range(6)]];t.f(rond(29,24,3.4),RO[1],E,1.4)
    neuf('n_auto',roue)
    neuf('n_schneider',lambda t:(en(t,20,22,0,1.02,mitr),[en(t,40,y,math.pi/2,.62,balle) for y in(10,22,34)]))
    def poing(t):
        forme(t,'M10 16 L36 14 Q42 16 41 26 L38 38 L14 40 Q6 34 8 22 Z',AC,'M8 30 L44 28 L44 44 L8 44 Z','M12 18 L34 16 L34 19 L12 21 Z');t.l('M18 17 L18 28 M26 16 L26 28 M34 16 L34 27',E,1.6);t.f('M10 27 L26 26 L29 32 L12 34 Z',AC[1],E,1.5);t.f('M34 0 L22 13 L29 14 L24 25 L42 9 L34 8 L40 0 Z',FEU[2],E,1.5)
    neuf('n_robot',poing)
    # cartes pouvoir
    def fumi(t):
        for x,y,r in((33,12,9),(20,11,10),(27,19,9),(40,21,6)):t.f(rond(x,y,r+1.4),E,None)
        for x,y,r in((33,12,9),(20,11,10),(27,19,9),(40,21,6)):t.f(rond(x,y,r),'#b4bccc',None);t.f(rond(x-1.6,y-1.8,r*.76),'#eef2f8',None)
        en(t,16,33,-.35,1,lambda t:(forme(t,'M-7 -12 L7 -12 L7 14 L-7 14 Z',VE,'M1 -14 L9 -14 L9 16 L1 16 Z','M-5 -10 L-3 -10 L-3 12 L-5 12 Z'),t.f('M-7 -3 L7 -3 L7 4 L-7 4 Z',CR[1],E,1.3),t.f('M-5 -16 L5 -16 L5 -11 L-5 -11 Z',FE[1],E,1.3)))
    neuf('fumee',fumi)
    def avion(t):                                           # de face trois quarts, une bombe dessous
        en(t,24,19,-.3,1,lambda t:(forme(t,'M-23 -4 L23 -4 L23 2 L-23 2 Z',VE,'M-24 0 L24 0 L24 4 L-24 4 Z'),t.l('M-14 2 L-14 11 M14 2 L14 11',E,2),forme(t,'M-21 10 L21 10 L21 14 L-21 14 Z',VE,'M-24 12 L24 12 L24 16 L-24 16 Z'),forme(t,rond(0,5,8.5),FE,'M1 -6 L10 -6 L10 16 L-4 16 Q6 6 1 -6 Z'),t.l('M-13 11 L13 -1',E,4),t.l('M-13 11 L13 -1',BO[2],1.8),t.f(rond(0,5,2.6),OR[1],E,1.2),[t.f(rond(x,-1,3.2),BL[1],None) or t.f(rond(x,-1,2),'#ffffff',None) or t.f(rond(x,-1,1),RO[1],None) for x in(-17,17)]))
        en(t,30,39,math.pi*.9,.48,bombe)
    neuf('appui',avion)
    def para(t):t.l('M5 20 L19 34 M17 21 L22 33 M31 21 L26 33 M43 20 L29 34',E,1.6);d='M3 20 Q4 2 24 2 Q44 2 45 20 Q38 15 31 20 Q24 15 17 20 Q10 15 3 20 Z';t.f(d,CR[1],None);t.dans(d,('M3 22 Q6 4 24 1 Q14 8 17 22 Z',RO[1]),('M31 22 Q34 8 24 1 Q42 4 45 22 Z',RO[1]),('M34 0 L48 0 L48 24 L40 24 Q44 10 34 0 Z',RO[0]));t.l(d,E,1.8);en(t,24,38,0,.6,boite)
    neuf('ravitaille',para)
    neuf('genie',lambda t:(en(t,24,24,.75,1.02,cle),eti(t,37,37,.9),eti(t,10,9,.7)))
    def niveau(t):forme(t,'M24 3 L43 23 L33 23 L33 34 L15 34 L15 23 L5 23 Z',VE,'M25 0 L48 0 L48 36 L25 36 Z','M23 7 L10 21 L14 21 L23 11 Z');t.f('M15 38 L33 38 L33 44 L15 44 Z',VE[1],E,1.7)
    neuf('niveau',niveau)
    return I
