'use strict';
// Une ambiance par mission : tout ce qu'elle redéfinit remplace la valeur du front (troupes, tenue et événements restent ceux du front).
// sols : rampes de 7 teintes, du plus sombre au plus clair ; eau6 : 6 teintes ; teinte : [couleur, part] mêlée aux autres matières.
// trace : relief et plantation (relief.js) ; fixe : l'heure ne tourne pas ; clair : part de la nuit qui assombrit vraiment ; nuitC : couleur de l'ombre [r,v,b].
// Effets de jeu : sable (frein des roues et des chenilles hors des planches), brasier (le feu gagne d'arbre en arbre et brûle les positions voisines).
const AMBIANCES={
 redoute:{lieu:'Les Vosges, une nuit de lune',trace:'lune',heure:1,fixe:1,clair:.56,nuitC:[10,20,62],meteos:['accalmie','brouillard','accalmie'],froid:0,brumeC:[120,140,190],lucioles:1,
  sols:{0:['#0d1226','#161d38','#212b4c','#2f3b61','#435179','#5f6e96','#8794b8'],1:['#0a1a26','#112737','#1a3849','#254b5b','#356371','#4d7e88','#78a5a8']},eau6:['#14234a','#1c3263','#284683','#4268a8','#8fb2df','#eef4ff'],teinte:['#2c3f7a',.42],
  herbe:-.25,relief:.42,arbre:'sapin_nuit',epais:1,lourds:{rocher:5},petits:{fougere:80,souche:8,croix:4,buisson:0}},
 casemates:{lieu:'Verdun, le bois en feu',trace:'brasier',heure:21.5,fixe:1,clair:.62,nuitC:[58,10,4],meteos:['fumee','accalmie','fumee'],brumeC:[96,52,34],brasier:1,braises:1,
  sols:{0:['#080504','#120b09','#1f1310','#331d16','#4f2a1c','#7c4226','#b8683a'],1:['#0f0908','#1c1210','#2e1c17','#4a2a1f','#6d3a24','#9a5530','#cf8147']},eau6:['#1c1210','#2c1b16','#43291f','#6b3d28','#b0683a','#ffb765'],teinte:['#4a1a0c',.4],
  herbe:-.05,relief:.36,arbre:'roussi',epais:1,lourds:{canon:1,rocher:2},petits:{souche:26,cendre:70,debris:14,croix:6,douilles:5}},
 caillebotis:{lieu:'Nieuport, les dunes',trace:'dunes',heure:12.5,fixe:1,meteos:['vent','accalmie','vent'],brumeC:[214,184,128],vent:1,sable:1,
  sols:{0:['#6e5530','#8d7043','#ab8b57','#c6a76f','#dcc08a','#edd7a8','#fbeccb'],1:['#4a5230','#626b3e','#7f864f','#9d9f66','#b9b782','#d2cc9f','#e8e2be']},eau6:['#16404f','#1f5767','#2f7480','#4f979a','#8ec4bb','#f3fbf4'],teinte:['#c9a56a',.34],
  eau:[-.72,-.7],pf:-.58,herbe:.5,relief:.14,glu:.1,arbre:'pin',epais:0,lourds:{barque:3},petits:{oyat:150,coquillage:44,bois_flotte:16,tonneau:4,debris:8}}
};
