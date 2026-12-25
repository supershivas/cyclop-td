'use strict';
// La campagne : quinze missions sur une carte à embranchements. Finir une mission ouvre ses suites ; les autres branches restent jouables.
// type : voir TYPES ; vagues : combien ; depart : décalage dans la courbe de difficulté ; k : intensité ; dure : durcissement à chaque vague après la première ; boss : le géant de la dernière vague ; x, y : place sur la carte (0 à 1).
const TYPES={
 ligne:{nom:'Tenir la tranchée',but:'Personne ne doit atteindre ta tranchée.',ic:'i_ligne'},
 fort:{nom:'Forteresse',but:'Protège le drapeau au centre du fort. L’ennemi arrive de trois côtés.',ic:'i_fort'},
 ponts:{nom:'Chemins et ponts',but:'Tiens les passages. Touche un pont pour le faire sauter, mais garde-en un.',ic:'i_pont'},
 convoi:{nom:'Convoi',but:'Garde la route libre. Chaque camion perdu coûte trois points de moral.',ic:'i_convoi'}
};
const MISSIONS={
 lisiere:{nom:'La lisière',front:'ardennes',type:'ligne',date:'Août 1914',txt:'Premier contact. Les bois cachent les vagues.',vagues:5,depart:0,k:.98,dure:.03,argent:290,x:.05,y:.5,suites:['meuse','col']},
 meuse:{nom:'Les ponts de la Meuse',front:'ardennes',type:'ponts',date:'Août 1914',txt:'Trois ponts au milieu des moissons. L’ennemi se cache dans les blés : tire quand il en sort.',vagues:6,depart:1,k:.9,dure:.27,argent:365,x:.16,y:.24,suites:['saillant']},
 col:{nom:'Le col',front:'vosges',type:'convoi',date:'Décembre 1914',txt:'Une seule route dans la neige. La poudreuse ralentit l’ennemi, le chemin non.',vagues:6,depart:1,k:1.15,dure:.32,argent:350,x:.16,y:.76,suites:['saillant','redoute']},
 saillant:{nom:'Le saillant',front:'ypres',type:'ligne',date:'Avril 1915',txt:'Des rues en ruine. Le gaz revient sans cesse : mets les masques, ou pose hors du nuage.',vagues:8,depart:1,k:.92,dure:.36,argent:410,x:.275,y:.24,suites:['canal']},
 redoute:{nom:'La redoute',front:'vosges',type:'fort',date:'Avril 1915',prete:['projecteur'],txt:'Une nuit de lune, des sapins tout autour. On te prête un projecteur : sans lui, tu vois mal.',vagues:7,depart:1,k:1.14,dure:.285,argent:380,x:.275,y:.76,suites:['canal','cretes']},
 canal:{nom:'Le canal',front:'ypres',type:'ponts',date:'Mai 1915',txt:'La plaine est inondée. Dans l’eau, l’ennemi patauge et ne peut pas se coucher : vise-le là.',vagues:8,depart:2,k:1.4,dure:.52,argent:390,x:.39,y:.24,suites:['fort']},
 cretes:{nom:'La route des crêtes',front:'vosges',type:'convoi',date:'Octobre 1915',txt:'Le brouillard va et vient sur les bois. Profite des éclaircies, et prends les hauteurs.',vagues:8,depart:2,k:.92,dure:.12,argent:400,x:.39,y:.76,suites:['fort']},
 fort:{nom:'Le fort',front:'verdun',type:'fort',date:'Février 1916',txt:'Les obus tombent sans arrêt. Le béton du fort protège de moitié ce que tu poses dedans.',vagues:9,boss:'char',depart:2,k:1.32,dure:.115,argent:440,x:.5,y:.5,suites:['voie','coquelicots']},
 voie:{nom:'La route de Verdun',front:'verdun',type:'convoi',date:'Mars 1916',txt:'Nuit noire. Les phares des camions éclairent l’ennemi : tes défenses le voient alors de loin.',vagues:9,depart:3,k:.8,dure:.18,argent:540,x:.61,y:.76,suites:['casemates','oise']},
 coquelicots:{nom:'Les coquelicots',front:'somme',type:'ligne',date:'Juillet 1916',txt:'Plein soleil, champs rouges. Tes défenses portent plus loin, et presque rien ne cache personne.',vagues:10,boss:'beute',depart:2,k:1.45,dure:.24,argent:420,x:.61,y:.24,suites:['oise']},
 casemates:{nom:'Les casemates',front:'verdun',type:'fort',date:'Juin 1916',txt:'La forêt brûle. Le feu gagne d’arbre en arbre et abîme tes positions : éloigne-les des troncs, ou brûle l’ennemi avec.',vagues:10,boss:'beute',depart:3,k:.9,dure:.19,argent:480,x:.72,y:.76,suites:['bourbier']},
 oise:{nom:'Les ponts de la Somme',front:'somme',type:'ponts',date:'Septembre 1916',txt:'L’aube sur les étangs. La brume se lève un peu à chaque vague : au début, on voit mal.',vagues:10,boss:'kwagen',depart:3,k:.83,dure:.1,argent:450,x:.72,y:.24,suites:['bourbier','caillebotis']},
 bourbier:{nom:'Le bourbier',front:'passchendaele',type:'ligne',date:'Août 1917',txt:'De la boue partout, et l’orage. Elle ralentit les hommes, pas les chars.',vagues:10,boss:'kwagen',depart:2,k:1.22,dure:.25,argent:450,x:.835,y:.72,suites:['crete']},
 caillebotis:{nom:'Les caillebotis',front:'passchendaele',type:'convoi',date:'Septembre 1917',txt:'Une route de planches dans les dunes, la mer dans le dos. Hors des planches, le sable freine tous les véhicules.',vagues:10,boss:'kwagen',depart:3,k:1.28,dure:.29,argent:480,x:.835,y:.28,suites:['crete']},
 crete:{nom:'La dernière crête',front:'passchendaele',type:'fort',date:'Novembre 1917',txt:'Douze vagues, et c’est fini. Chaque obus soulève la craie, et la poussière aveugle tout le monde.',vagues:12,boss:'colosse',depart:2,k:1.82,dure:.325,argent:540,x:.95,y:.5,suites:[]}
};
const PREMIERE='lisiere';
// Les vagues du tuto (première mission, aucune victoire) : toujours les mêmes, un seul chemin d'abord, une idée par vague.
const LECON=[
 [{t:'fantassin',n:4,x:.5,d:1}],
 [{t:'fantassin',n:7,x:.5,d:1}],
 [{t:'fantassin',n:6,x:.5,d:1},{t:'fantassin',n:4,x:.72,d:16,s:1}],
 [{t:'fantassin',n:13,x:.5,d:1}],
 [{t:'fantassin',n:8,x:.5,d:1},{t:'cavalier',n:2,x:.4,d:18,s:1},{t:'fantassin',n:7,x:.72,d:19,s:1}]
];
const missionLibre=id=>({nom:FRONTS[id].nom,front:id,type:'ligne',date:FRONTS[id].date,txt:FRONTS[id].txt,vagues:NB_VAGUES,depart:0,k:1,argent:FRONTS[id].argent,suites:[]});   // essais et tests
const CAMION={pv:60,v:17,prime:18,moral:3},PONT={prix:40,pv:130};            // pv : ce qu'un pont encaisse d'obus avant de tomber
const REPIT=8;                                   // secondes de calme entre deux assauts d'une même vague
const nbCamions=n=>Math.min(4,1+Math.floor(n/2.5));
