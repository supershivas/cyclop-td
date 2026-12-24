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
 lisiere:{nom:'La lisière',front:'ardennes',type:'ligne',date:'Août 1914',txt:'Premier contact. Les bois cachent les vagues.',vagues:5,depart:0,k:0.5,dure:0.45,argent:290,x:.05,y:.5,suites:['meuse','col']},
 meuse:{nom:'Les ponts de la Meuse',front:'ardennes',type:'ponts',date:'Août 1914',txt:'Trois ponts, peu d’hommes. Choisis ceux que tu gardes.',vagues:6,depart:1,k:0.63,dure:0.104,argent:365,x:.16,y:.24,suites:['saillant']},
 col:{nom:'Le col',front:'vosges',type:'convoi',date:'Décembre 1914',txt:'La neige, et des camions qui n’ont qu’une seule route.',vagues:6,depart:1,k:0.69,dure:0.068,argent:350,x:.16,y:.76,suites:['saillant','redoute']},
 saillant:{nom:'Le saillant',front:'ypres',type:'ligne',date:'Avril 1915',txt:'Des rues en ruine, et le gaz.',vagues:8,depart:1,k:0.78,dure:0.052,argent:410,x:.275,y:.24,suites:['canal']},
 redoute:{nom:'La redoute',front:'vosges',type:'fort',date:'Avril 1915',prete:['projecteur'],txt:'Une nuit de lune, des sapins tout autour. On te prête un projecteur : sans lui, tu vois mal.',vagues:7,depart:1,k:1.05,dure:.134,argent:380,x:.275,y:.76,suites:['canal','cretes']},
 canal:{nom:'Le canal',front:'ypres',type:'ponts',date:'Mai 1915',txt:'Le canal arrête tout le monde. Les ponts, non.',vagues:8,depart:2,k:1,dure:0.06,argent:390,x:.39,y:.24,suites:['fort']},
 cretes:{nom:'La route des crêtes',front:'vosges',type:'convoi',date:'Octobre 1915',txt:'Le ravitaillement passe sous le feu.',vagues:8,depart:2,k:1.06,dure:0.155,argent:400,x:.39,y:.76,suites:['fort']},
 fort:{nom:'Le fort',front:'verdun',type:'fort',date:'Février 1916',txt:'Du béton, du brouillard, et l’artillerie qui ne s’arrête pas.',vagues:9,boss:'char',depart:2,k:1.23,dure:0.036,argent:440,x:.5,y:.5,suites:['voie','coquelicots']},
 voie:{nom:'La route de Verdun',front:'verdun',type:'convoi',date:'Mars 1916',txt:'Tout ce que mange Verdun passe par cette route.',vagues:9,depart:3,k:0.83,dure:0.031,argent:540,x:.61,y:.76,suites:['casemates','oise']},
 coquelicots:{nom:'Les coquelicots',front:'somme',type:'ligne',date:'Juillet 1916',txt:'Grand jour, terrain ouvert. On se voit de loin.',vagues:10,boss:'beute',depart:2,k:1.1,dure:0.068,argent:420,x:.61,y:.24,suites:['oise']},
 casemates:{nom:'Les casemates',front:'verdun',type:'fort',date:'Juin 1916',txt:'La forêt brûle. Le feu gagne d’arbre en arbre et abîme tes positions : éloigne-les des troncs, ou brûle l’ennemi avec.',vagues:10,boss:'beute',depart:3,k:.86,dure:.034,argent:480,x:.72,y:.76,suites:['bourbier']},
 oise:{nom:'Les ponts de la Somme',front:'somme',type:'ponts',date:'Septembre 1916',txt:'La rivière est large, les ponts sont rares.',vagues:10,boss:'kwagen',depart:3,k:1.36,dure:0.17,argent:450,x:.72,y:.24,suites:['bourbier','caillebotis']},
 bourbier:{nom:'Le bourbier',front:'passchendaele',type:'ligne',date:'Août 1917',txt:'La boue ralentit les hommes, pas les chars.',vagues:11,boss:'kwagen',depart:2,k:1.42,dure:0.17,argent:450,x:.835,y:.72,suites:['crete']},
 caillebotis:{nom:'Les caillebotis',front:'passchendaele',type:'convoi',date:'Septembre 1917',txt:'Une route de planches dans les dunes, la mer dans le dos. Hors des planches, le sable freine tous les véhicules.',vagues:10,boss:'kwagen',depart:3,k:.87,dure:.025,argent:480,x:.835,y:.28,suites:['crete']},
 crete:{nom:'La dernière crête',front:'passchendaele',type:'fort',date:'Novembre 1917',txt:'Un fort, douze vagues, des chars. Après, c’est fini.',vagues:12,boss:'colosse',depart:2,k:1.95,dure:0.235,argent:540,x:.95,y:.5,suites:[]}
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
