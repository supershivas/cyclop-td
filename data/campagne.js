'use strict';
// La campagne : quinze missions sur une carte à embranchements. Gagner une mission ouvre ses suites et ferme l'autre branche (voir ouverte()) : neuf missions par campagne.
// type : voir TYPES ; vagues : combien ; av : combien il y en avait avant la 0.36.0, la montée en difficulté et l'argent restent ceux de cette longueur-là ; ev : ce qui tombe, vague par vague ; depart : décalage dans la courbe de difficulté ; k : intensité ; dure : durcissement à chaque vague après la première ; boss : le géant de la dernière ; geant : sa solidité selon la difficulté ; passe : les cœurs qu'il coûte s'il arrive au but (sinon, tous) vague ; x, y : place sur la carte (0 à 1).
const TYPES={
 ligne:{nom:'Tenir la tranchée',but:'Personne ne doit atteindre ta tranchée.',ic:'i_ligne'},
 fort:{nom:'Forteresse',but:'Protège le drapeau. Regarde les flèches rouges.',ic:'i_fort'},
 ponts:{nom:'Chemins et ponts',but:'Tiens les ponts. Tes tirs les cassent, l’ennemi les reconstruit.',ic:'i_pont'},
 convoi:{nom:'Convoi',but:'Protège les camions. Un camion perdu, trois cœurs en moins.',ic:'i_convoi'}
};
const MISSIONS={
 lisiere:{nom:'La lisière',front:'ardennes',type:'ligne',date:'Août 1914',txt:'Première bataille. Les bois cachent l’ennemi.',vagues:4,av:5,ev:{},depart:0,k:.98,dure:.03,argent:290,x:.05,y:.5,suites:['meuse','col']},
 meuse:{nom:'Les ponts de la Meuse',front:'ardennes',type:'ponts',date:'Août 1914',txt:'Trois ponts. L’ennemi se cache dans les blés.',vagues:5,av:6,ev:{4:'barrage'},depart:1,k:.9,dure:.22,argent:365,x:.16,y:.24,suites:['saillant']},
 col:{nom:'Le col',front:'vosges',type:'convoi',date:'Décembre 1914',txt:'Une route dans la neige. La neige ralentit l’ennemi.',vagues:5,av:6,ev:{3:'barrage'},uhlans:{2:2,3:3,5:4},depart:1,k:.63,dure:.35,argent:350,x:.16,y:.76,suites:['saillant','redoute']},
 saillant:{nom:'Le saillant',front:'ypres',type:'ligne',date:'Avril 1915',txt:'Une ville en ruine. Casse les bouteilles de gaz avant qu’ils les ouvrent !',vagues:6,av:8,ev:{1:'gaz',3:'gaz',4:'barrage',6:'gaz'},uhlans:{2:3,5:5},depart:1,k:.92,dure:.36,argent:410,x:.275,y:.24,suites:['canal']},
 redoute:{nom:'La redoute',front:'vosges',type:'fort',date:'Avril 1915',prete:['projecteur'],txt:'Il fait nuit. Le projecteur t’aide à voir.',vagues:5,av:7,ev:{3:'barrage',5:'avion'},uhlans:{2:3,4:4},depart:1,k:.855,dure:.09,argent:380,x:.275,y:.76,suites:['canal','cretes']},
 canal:{nom:'Le canal',front:'ypres',type:'ponts',date:'Mai 1915',txt:'Tout est inondé. Dans l’eau, l’ennemi avance lentement.',vagues:6,av:8,ev:{4:'barrage'},depart:2,k:1.25,dure:.12,argent:390,x:.39,y:.24,suites:['fort']},
 cretes:{nom:'La route des crêtes',front:'vosges',type:'convoi',date:'Octobre 1915',txt:'Le brouillard va et vient. Place-toi en hauteur.',vagues:6,av:8,ev:{3:'barrage',5:'avion'},uhlans:{2:3,4:4,6:5},depart:2,k:.92,dure:.12,argent:400,x:.39,y:.76,suites:['fort']},
 fort:{nom:'Le fort',front:'verdun',type:'fort',date:'Février 1916',txt:'Les obus tombent. Dans le fort, tu es mieux protégé.',vagues:6,av:9,ev:{1:'barrage',3:'barrage',5:'barrage'},boss:'char',depart:2,k:1.32,dure:.115,argent:440,x:.5,y:.5,suites:['voie','coquelicots']},
 voie:{nom:'La route de Verdun',front:'verdun',type:'convoi',date:'Mars 1916',txt:'Nuit noire. Les phares des camions éclairent l’ennemi.',vagues:6,av:9,ev:{2:'barrage',4:'barrage',6:'barrage'},depart:3,k:.8,dure:.12,argent:540,x:.61,y:.76,suites:['casemates','oise']},
 coquelicots:{nom:'Les coquelicots',front:'somme',type:'ligne',date:'Juillet 1916',txt:'Grand soleil. Tes défenses tirent plus loin.',vagues:7,av:10,ev:{2:'avion',4:'barrage',6:'avion',7:'barrage'},boss:'beute',uhlans:{3:4,5:5,7:6},depart:2,k:1.45,dure:.13,geant:{facile:.6},passe:{facile:6},argent:420,x:.61,y:.24,suites:['oise']},
 casemates:{nom:'Les casemates',front:'verdun',type:'fort',date:'Juin 1916',txt:'La forêt brûle ! Reste loin des arbres.',vagues:7,av:10,ev:{2:'barrage',4:'barrage',6:'barrage'},boss:'beute',depart:3,k:.495,dure:.2,argent:480,x:.72,y:.76,suites:['bourbier']},
 oise:{nom:'Les ponts de la Somme',front:'somme',type:'ponts',date:'Septembre 1916',txt:'La nuit finit. La brume se lève peu à peu.',vagues:7,av:10,ev:{1:'avion',3:'barrage',5:'avion',7:'barrage'},boss:'kwagen',depart:3,k:.58,dure:.1,geant:{facile:.6},passe:{facile:8},argent:450,x:.72,y:.24,suites:['bourbier','caillebotis']},
 bourbier:{nom:'Le bourbier',front:'passchendaele',type:'ligne',date:'Août 1917',txt:'Orage de nuit. La boue ralentit les hommes, pas les chars.',vagues:7,av:10,ev:{2:'barrage',4:'avion',6:'barrage'},boss:'kwagen',depart:2,k:1.22,dure:.17,argent:450,x:.835,y:.72,suites:['crete']},
 caillebotis:{nom:'Les caillebotis',front:'passchendaele',type:'convoi',date:'Septembre 1917',txt:'Tempête sur la plage. Le sable ralentit les véhicules.',vagues:7,av:10,ev:{1:'barrage',4:'avion',6:'barrage'},boss:'kwagen',depart:3,k:.64,dure:.16,argent:480,x:.835,y:.28,suites:['crete']},
 crete:{nom:'La dernière crête',front:'passchendaele',type:'fort',date:'Novembre 1917',txt:'La dernière nuit. Huit vagues, puis c’est fini !',vagues:8,av:12,ev:{2:'barrage',4:'avion',5:'barrage',7:'barrage'},boss:'colosse',uhlans:{3:4,6:6},depart:2,k:.5,dure:.16,geant:{facile:.35,normal:.5},passe:{facile:10,normal:13},argent:540,x:.95,y:.5,suites:[]}
};
const PREMIERE='lisiere';
// Les vagues du tuto (première mission, aucune victoire) : toujours les mêmes, un seul chemin d'abord, une idée par vague.
const LECON=[
 [{t:'fantassin',n:4,x:.5,e:0,d:1}],
 [{t:'fantassin',n:7,x:.5,e:0,d:1}],
 [{t:'fantassin',n:13,x:.5,e:0,d:1}],
 [{t:'fantassin',n:8,x:.5,e:0,d:1},{t:'cavalier',n:2,x:.4,e:1,d:18,s:1},{t:'fantassin',n:7,x:.72,e:1,d:19,s:1}]
];
const missionLibre=id=>({nom:FRONTS[id].nom,front:id,type:'ligne',date:FRONTS[id].date,txt:FRONTS[id].txt,vagues:NB_VAGUES,depart:0,k:1,argent:FRONTS[id].argent,suites:[]});   // essais et tests
const CAMION={pv:60,v:17,prime:18,moral:3},PONT={pv:900,bois:600,chantier:26,balle:.35};   // pv : ce qu'un pont encaisse avant de tomber ; bois : le pont militaire qui le remplace ; chantier : secondes pour le bâtir ; balle : ce qu'une balle lui prend
const REPIT=8;                                   // secondes de calme entre deux assauts d'une même vague
const nbCamions=n=>Math.min(4,1+Math.floor(n/2.5));
