'use strict';
// Une ambiance par mission : tout ce qu'elle redéfinit remplace la valeur du front (troupes, tenue et événements restent ceux du front).
// sols : rampes de 7 teintes, du plus sombre au plus clair ; eau6 : 6 teintes ; teinte : [couleur, part] mêlée aux autres matières.
// trace : relief et plantation (relief.js) ; fixe : l'heure ne tourne pas ; clair : part de la nuit qui assombrit vraiment ; nuitC : couleur de l'ombre [r,v,b].
// Effets de jeu : sable (frein des roues et des chenilles hors des planches), brasier (le feu gagne d'arbre en arbre et brûle les positions voisines).
// bois : [x, y, rayon, combien] ; semis : arbres dispersés ; voile : [couleur, part] posée en multiplication sur toute l'image, hommes compris.
// sombre : [couleur, part] qui teinte arbres et objets, jamais les hommes ; noir : pénombre dessinée autour des lanternes, sans effet sur la vue ; averse : pluie dessinée seulement.
// Autres effets : bles (les blés cachent l'infanterie), poudreuse, gazLong, gue (impossible de se coucher dans l'eau), bancs (brouillard qui va et vient), beton (le fort encaisse), phares, clarte, aube (la brume se lève), poussiere (la craie aveugle).
const AMBIANCES={
 lisiere:{lieu:'Les Ardennes, un matin d’été',heure:8.5,fixe:1,meteos:['accalmie'],pollen:1,arbre:'ete',voile:['#fff6d8',.5],
  sols:{0:['#2f2a14','#4a4220','#66592c','#84733a','#a18e4c','#bfac66','#dccb8c'],1:['#17360f','#275218','#3b7022','#558e2e','#74ab3e','#9ac657','#c4e080'],4:['#4a3318','#6b4c24','#8f6a36','#b08a4c','#c7a363','#dabb7e','#ecd6a0']},eau6:['#1c4a52','#28636a','#378084','#58a39e','#94cdbd','#f2fff0'],
  lourds:{meule:5,charrette:2,rocher:2},petits:{touffe:110,buisson:10,bleuet:90}},
 meuse:{lieu:'La Meuse, au temps des moissons',trace:'moisson',heure:17,fixe:1,meteos:['accalmie'],pollen:1,bles:1,voile:['#ffc980',.62],arbre:'peuplier',epais:0,relief:.2,herbe:9,
  sols:{0:['#5c3f16','#7d5820','#9c722d','#b88c3c','#cfa650','#e2c06c','#f3da94'],1:['#8a5a14','#ad771f','#cb942c','#e0ae3e','#efc658','#f8dc7e','#fff0b0'],4:['#2c170c','#412513','#58351b','#714725','#8b5b31','#a57242','#c08d58']},eau6:['#1f4660','#2c5f7c','#437f97','#74a7ad','#c9d0b0','#fff4cc'],
  bois:[[OX+60,455,70,10],[OX+330,555,70,10],[50,540,60,9],[W-60,450,60,9]],lourds:{moyette:16,charrette:3},petits:{epi:260,pavot:26,bleuet:24,piquet:16}},
 col:{lieu:'Les Vosges, dans la neige',trace:'col',heure:11,fixe:1,meteos:['neige','accalmie','neige'],poudreuse:1,voile:['#dceaff',.3],arbre:'sapin_neige',
  sols:{0:['#5d6a80','#7a88a0','#98a6bc','#b4c2d4','#cfdae8','#e6eef7','#fbfdff'],1:['#66758c','#8494ab','#a2b1c6','#bccadb','#d6e1ed','#ebf2f9','#ffffff'],4:['#59627a','#717a90','#8a92a5','#a0a6b4','#b2b6c0','#c4c6cd','#dadbe0']},eau6:['#5b87a8','#7ba5c2','#9cc2d8','#bedbe9','#def0f7','#ffffff'],
  bois:[[OX+60,250,80,26],[OX+350,300,86,30],[60,420,80,26],[W-60,560,80,26],[OX+200,170,60,12],[OX+70,480,70,20],[OX+350,520,70,22],[OX+110,770,60,12],[OX+330,760,60,14],[60,700,70,20],[W-60,760,60,16]],semis:14,lourds:{rocher:8},petits:{givre:150,souche:9,croix:4,fanion:8}},
 saillant:{terre:'claire',lieu:'Ypres, ville en ruine',heure:15,fixe:1,meteos:['accalmie'],gazLong:1,voile:['#f0e08a',.55],brumeC:[190,180,96],
  sols:{0:['#2e2216','#493420','#674a2c','#87633c','#a57f50','#c19c6a','#dcbd8c'],1:['#363014','#4e471d','#6a6129','#877c37','#a3974a','#bdb265','#d8ce8c'],4:['#3a1a12','#5a281a','#7d3a24','#9e5234','#b96f4a','#d09468','#e6bd94']},eau6:['#2c3416','#434d20','#5d692e','#838f44','#b4bc6e','#eef0b8'],
  petits:{debris:50,reverbere:9,tonneau:6,brique:190,caisse:4},ev:[[2,'gaz'],[4,'gaz'],[6,'gaz'],[7,'barrage'],[8,'gaz']]},
 canal:{lieu:'L’Yser, la plaine inondée',trace:'inondee',heure:13,fixe:1,meteos:['accalmie','pluie','accalmie'],gue:1,mares:1,voile:['#cddde0',.55],arbre:'saule',relief:.42,herbe:-.15,glu:.18,
  sols:{0:['#2c2c24','#424136','#5a594a','#747260','#8f8c78','#aaa792','#c8c5b0'],1:['#2b3a26','#3f5236','#566b48','#70855c','#8c9f74','#a9b991','#c9d4b2']},eau6:['#5c7480','#74909a','#90aab0','#adc2c4','#cddbd8','#ffffff'],
  semis:20,lourds:{barque:3,charrette:1},petits:{roseau:150,piquet:44,nenuphar:26,touffe:30}},
 cretes:{terre:'foncee',lieu:'Les Vosges en automne',trace:'cretes',heure:15.5,fixe:1,meteos:['brouillard','accalmie'],bancs:1,doux:1,froid:0,voile:['#ffdcae',.5],brumeC:[214,196,172],arbre:'roux',epais:1,relief:.5,herbe:-.3,
  sols:{0:['#2c1a10','#472a17','#653d20','#84542c','#a16e3d','#bd8d58','#d8b182'],1:['#4a1e0c','#6e2f10','#934516','#b4601f','#cd7f2f','#e0a048','#f0c574'],4:['#4a2f18','#6b4726','#8f6438','#b0834f','#c69c68','#d9b687','#ecd2ab']},eau6:['#22303a','#33454f','#4a5f66','#758683','#b5b69e','#fff0d0'],
  bois:[[OX+80,280,86,30],[OX+340,300,86,30],[OX+210,430,60,14],[OX+90,560,70,14],[OX+340,580,70,14],[50,400,80,30],[W-50,420,80,30],[60,680,60,16],[W-60,690,60,16]],lourds:{rocher:6},petits:{feuille:300,souche:8,buisson:6,croix:3}},
 fort:{lieu:'Verdun sous le givre',trace:'beton',heure:9,fixe:1,meteos:['accalmie','neige','accalmie'],beton:1,voile:['#d5dfec',.5],arbre:'arbre',relief:.36,
  sols:{0:['#23262c','#363a42','#4b505a','#646a75','#808792','#a0a7b1','#c6ccd4'],1:['#4a525c','#636d78','#7f8a96','#9da8b3','#bbc5cf','#d6dee6','#f2f6fa'],4:['#3c4048','#565b64','#717781','#8d939d','#aab0b9','#c7ccd4','#e6eaef']},eau6:['#3c4c5c','#546878','#718798','#98adba','#c6d5dd','#ffffff'],teinte:['#8a94a4',.35],
  semis:22,lourds:{bloc_beton:12,canon:2},petits:{givre:230,souche:10,croix:12,debris:30,douilles:8},ev:[[2,'barrage'],[3,'barrage'],[5,'barrage'],[6,'gaz'],[7,'barrage'],[9,'barrage']]},
 voie:{terre:'nuit',lieu:'La Voie sacrée, de nuit',trace:'voie',heure:0,fixe:1,clair:.5,nuitC:[3,5,18],sombre:['#0a1226',.58],meteos:['accalmie'],phares:1,prete:['projecteur'],arbre:'platane',relief:.24,herbe:.1,
  sols:{0:['#07080b','#101217','#1b1e25','#292d36','#3b404b','#545a66','#7d848f'],1:['#070c0c','#0f1817','#192725','#263834','#374c46','#4e655c','#76897d'],4:['#1a1d26','#2a2e3a','#3c4150','#4f5566','#646b7d','#7d8496','#a0a7b6']},eau6:['#05080f','#0c1420','#182536','#2b3d52','#5a7088','#c9dcec'],teinte:['#1a2030',.5],
  semis:14,lourds:{charrette:4,canon:1},petits:{debris:40,croix:6,caisse:14,tonneau:8,douilles:8}},
 coquelicots:{lieu:'La Somme en plein soleil',trace:'pavots',heure:12,fixe:1,meteos:['accalmie'],clarte:1.1,pollen:1,voile:['#fffbe6',.3],arbre:'ete',relief:.3,herbe:-.5,
  sols:{0:['#7a6a48','#99875f','#b5a278','#cdbb92','#e0d1ac','#efe4c6','#fcf6e2'],1:['#33561a','#4a7424','#659230','#82ad40','#a0c456','#bfd978','#deeca4']},eau6:['#1f6a8c','#2f86a8','#4da5c0','#83c6d4','#c2e6e6','#ffffff'],
  bois:[[50,300,50,8],[W-60,600,50,8]],semis:4,lourds:{canon:1,meule:4},petits:{pavot:620,bleuet:70,touffe:40,croix:4}},
 redoute:{terre:'nuit',lieu:'Les Vosges, une nuit de lune',trace:'lune',heure:1,fixe:1,clair:.56,nuitC:[10,20,62],sombre:['#142058',.32],meteos:['accalmie','brouillard','accalmie'],froid:0,brumeC:[120,140,190],lucioles:1,
  sols:{0:['#0d1226','#161d38','#212b4c','#2f3b61','#435179','#5f6e96','#8794b8'],1:['#0a1a26','#112737','#1a3849','#254b5b','#356371','#4d7e88','#78a5a8'],4:['#1c2748','#2b3a62','#40527e','#596d98','#7488b0','#93a5c6','#b9c7df']},eau6:['#14234a','#1c3263','#284683','#4268a8','#8fb2df','#eef4ff'],teinte:['#2c3f7a',.42],
  herbe:-.25,relief:.42,arbre:'sapin_nuit',epais:1,lourds:{rocher:5},petits:{fougere:80,souche:8,croix:4,buisson:0}},
 // Les quatre dernières missions sont très sombres : sols presque noirs, décor teinté par sombre, noir pour la lumière des lanternes (dessin seul, la vue des défenses ne change pas).
 oise:{terre:'nuit',lieu:'La Somme, avant l’aube',trace:'etangs',heure:7,fixe:1,meteos:['aube'],aube:1,mares:1,noir:.75,nuitC:[4,12,24],voile:['#b8c8e8',.2],doux:1,brumeC:[62,86,110],arbre:'saule',epais:0,relief:.26,herbe:-.2,sombre:['#0a1c2c',.6],
  sols:{0:['#0a0e12','#12191e','#1b252b','#27343a','#36464b','#495c5f','#647876'],1:['#081412','#0f201c','#172e28','#213e35','#2e5145','#406858','#5c8672'],3:['#1a1c18','#2b2f27','#3e4336','#535946','#6a7058','#858a6e','#a8ab8d']},eau6:['#05090f','#0a121b','#101d29','#1a2d3c','#32505f','#9cc4c8'],teinte:['#0c1a26',.6],
  semis:16,lourds:{barque:4},petits:{roseau:230,nenuphar:70,touffe:40}},
 bourbier:{terre:'nuit',lieu:'Passchendaele, l’orage de nuit',trace:'bourbier',heure:19,fixe:1,clair:.3,noir:1,nuitC:[4,5,14],meteos:['orage'],glu:.32,voile:['#b4b8d0',.2],arbre:'arbre_brule',herbe:9,sombre:['#0c0a14',.55],
  sols:{0:['#0a0706','#140e0b','#1f1712','#2c211a','#3b2e24','#4e3f32','#6a5846'],1:['#0a0906','#13110b','#1d1a12','#29251a','#373225','#4a4433','#635c46'],3:['#1c1510','#30251b','#473728','#5f4b36','#786046','#93785a','#b59a78']},eau6:['#0a0d12','#11161d','#1a212a','#29333e','#485661','#c4d4dc'],teinte:['#140e10',.6],
  semis:14,lourds:{char:3,charrette:2,canon:1},petits:{flaque:120,souche:16,debris:44,croix:14,tonneau:4}},
 crete:{terre:'nuit',lieu:'La dernière nuit',trace:'craie',heure:17.6,fixe:1,clair:.4,noir:1,nuitC:[10,2,6],meteos:['accalmie'],poussiere:1,voile:['#ffb09c',.25],brumeC:[70,34,34],arbre:'pin',relief:.4,herbe:.32,glu:.14,eau:[-1.3,-1],braises:1,sombre:['#12060a',.6],
  sols:{0:['#0a0708','#141012','#1f191c','#2c2427','#3c3134','#514246','#74585a'],1:['#0d0807','#19100e','#261815','#36211c','#4b2c24','#683a2c','#9a5236'],4:['#1c171a','#2d262a','#40373b','#54494c','#6a5d5f','#837476','#a59698']},eau6:['#0a0406','#160809','#290e0d','#4a1712','#8a2c1a','#ff9a4a'],teinte:['#160a0c',.6],
  semis:12,lourds:{rocher:3,canon:1,char:1},petits:{feu:9,cendre:70,touffe:6,croix:14,debris:30,souche:14}},
 casemates:{terre:'claire',lieu:'Verdun, le bois en feu',trace:'brasier',heure:21.5,fixe:1,clair:.5,nuitC:[58,10,4],sombre:['#2c0e08',.42],meteos:['fumee','accalmie','fumee'],brumeC:[96,52,34],brasier:1,braises:1,
  sols:{0:['#080504','#120b09','#1f1310','#331d16','#4f2a1c','#7c4226','#b8683a'],1:['#0f0908','#1c1210','#2e1c17','#4a2a1f','#6d3a24','#9a5530','#cf8147'],4:['#1f1210','#33201a','#4a3026','#644234','#7f5743','#9c7057','#c09478']},eau6:['#1c1210','#2c1b16','#43291f','#6b3d28','#b0683a','#ffb765'],teinte:['#4a1a0c',.4],
  herbe:-.05,relief:.36,arbre:'roussi',epais:0,lourds:{canon:1,rocher:2},petits:{souche:26,cendre:70,debris:14,croix:6,douilles:5}},
 caillebotis:{terre:'nuit',lieu:'Nieuport, la tempête',trace:'dunes',heure:12.5,fixe:1,meteos:['vent','accalmie','vent'],brumeC:[60,64,84],vent:1,sable:1,averse:.8,doux:1,noir:.8,nuitC:[8,6,26],voile:['#b8b4dc',.2],sombre:['#141028',.55],
  sols:{0:['#14101a','#211b27','#302834','#413743','#554854','#6d5d66','#8f7c80'],1:['#0f1218','#181d23','#232a30','#30393e','#41494c','#565f5e','#747c76'],3:['#211b26','#352c38','#4b3f4c','#635461','#7b6a75','#96838c','#b8a6ab']},eau6:['#04080f','#08101b','#0e1a29','#182a3d','#34506a','#d4e4f0'],teinte:['#1a1426',.6],
  eau:[-.72,-.7],pf:-.58,herbe:.5,relief:.14,glu:.1,arbre:'pin',epais:0,lourds:{barque:3},petits:{oyat:150,coquillage:44,bois_flotte:16,tonneau:4,debris:8}}
};
