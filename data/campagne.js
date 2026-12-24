'use strict';
// La campagne : quinze missions sur une carte à embranchements. Finir une mission ouvre ses suites ; les autres branches restent jouables.
// type : voir TYPES ; vagues : combien ; depart : décalage dans la courbe de difficulté ; k : intensité ; x, y : place sur la carte (0 à 1).
const TYPES={
 ligne:{nom:'Tenir la tranchée',but:'Personne ne doit atteindre ta tranchée.',ic:'i_ligne'},
 fort:{nom:'Forteresse',but:'Protège le drapeau au centre du fort. L’ennemi arrive de trois côtés.',ic:'i_fort'},
 ponts:{nom:'Chemins et ponts',but:'Tiens les passages. Touche un pont pour le faire sauter, mais garde-en un.',ic:'i_pont'},
 convoi:{nom:'Convoi',but:'Garde la route libre. Chaque camion perdu coûte trois points de moral.',ic:'i_convoi'}
};
const MISSIONS={
 lisiere:{nom:'La lisière',front:'ardennes',type:'ligne',date:'Août 1914',txt:'Premier contact. Les bois cachent les vagues.',vagues:5,depart:0,k:0.5,argent:290,x:.05,y:.5,suites:['meuse','col']},
 meuse:{nom:'Les ponts de la Meuse',front:'ardennes',type:'ponts',date:'Août 1914',txt:'Trois ponts, peu d’hommes. Choisis ceux que tu gardes.',vagues:6,depart:1,k:0.75,argent:365,x:.16,y:.24,suites:['saillant']},
 col:{nom:'Le col',front:'vosges',type:'convoi',date:'Décembre 1914',txt:'La neige, et des camions qui n’ont qu’une seule route.',vagues:6,depart:1,k:0.8,argent:350,x:.16,y:.76,suites:['saillant','redoute']},
 saillant:{nom:'Le saillant',front:'ypres',type:'ligne',date:'Avril 1915',txt:'Des rues en ruine, et le gaz.',vagues:8,depart:1,k:0.92,argent:410,x:.275,y:.24,suites:['canal']},
 redoute:{nom:'La redoute',front:'vosges',type:'fort',date:'Avril 1915',txt:'Un fortin sur la crête, cerné par les sapins.',vagues:7,depart:1,k:1.3,argent:380,x:.275,y:.76,suites:['canal','cretes']},
 canal:{nom:'Le canal',front:'ypres',type:'ponts',date:'Mai 1915',txt:'Le canal arrête tout le monde. Les ponts, non.',vagues:8,depart:2,k:1,argent:390,x:.39,y:.24,suites:['fort']},
 cretes:{nom:'La route des crêtes',front:'vosges',type:'convoi',date:'Octobre 1915',txt:'Le ravitaillement passe sous le feu.',vagues:8,depart:2,k:1.15,argent:400,x:.39,y:.76,suites:['fort']},
 fort:{nom:'Le fort',front:'verdun',type:'fort',date:'Février 1916',txt:'Du béton, du brouillard, et l’artillerie qui ne s’arrête pas.',vagues:9,depart:2,k:1.45,argent:440,x:.5,y:.5,suites:['voie','coquelicots']},
 voie:{nom:'La route de Verdun',front:'verdun',type:'convoi',date:'Mars 1916',txt:'Tout ce que mange Verdun passe par cette route.',vagues:9,depart:3,k:1.07,argent:540,x:.61,y:.76,suites:['casemates','oise']},
 coquelicots:{nom:'Les coquelicots',front:'somme',type:'ligne',date:'Juillet 1916',txt:'Grand jour, terrain ouvert. On se voit de loin.',vagues:10,depart:2,k:1.3,argent:420,x:.61,y:.24,suites:['oise']},
 casemates:{nom:'Les casemates',front:'verdun',type:'fort',date:'Juin 1916',txt:'Les murs tombent un à un. Tiens ce qui reste.',vagues:10,depart:3,k:1.62,argent:480,x:.72,y:.76,suites:['bourbier']},
 oise:{nom:'Les ponts de la Somme',front:'somme',type:'ponts',date:'Septembre 1916',txt:'La rivière est large, les ponts sont rares.',vagues:10,depart:3,k:1.36,argent:450,x:.72,y:.24,suites:['bourbier','caillebotis']},
 bourbier:{nom:'Le bourbier',front:'passchendaele',type:'ligne',date:'Août 1917',txt:'La boue ralentit les hommes, pas les chars.',vagues:11,depart:2,k:1.42,argent:450,x:.835,y:.72,suites:['crete']},
 caillebotis:{nom:'Les caillebotis',front:'passchendaele',type:'convoi',date:'Octobre 1917',txt:'Une route de planches au milieu d’un marais.',vagues:10,depart:3,k:1.25,argent:480,x:.835,y:.28,suites:['crete']},
 crete:{nom:'La dernière crête',front:'passchendaele',type:'fort',date:'Novembre 1917',txt:'Un fort, douze vagues, des chars. Après, c’est fini.',vagues:12,depart:2,k:2.05,argent:540,x:.95,y:.5,suites:[]}
};
const PREMIERE='lisiere';
// Les vagues du tuto (première mission, aucune victoire) : toujours les mêmes, un seul chemin d'abord, une idée par vague.
const LECON=[
 [{t:'fantassin',n:4,x:.5,d:1}],
 [{t:'fantassin',n:7,x:.5,d:1}],
 [{t:'fantassin',n:6,x:.5,d:1},{t:'fantassin',n:4,x:.72,d:7}],
 [{t:'fantassin',n:13,x:.5,d:1}],
 [{t:'fantassin',n:8,x:.5,d:1},{t:'cavalier',n:2,x:.4,d:8},{t:'fantassin',n:7,x:.72,d:9}]
];
const missionLibre=id=>({nom:FRONTS[id].nom,front:id,type:'ligne',date:FRONTS[id].date,txt:FRONTS[id].txt,vagues:NB_VAGUES,depart:0,k:1,argent:FRONTS[id].argent,suites:[]});   // essais et tests
const CAMION={pv:60,v:17,prime:18,moral:3},PONT={prix:40};
const nbCamions=n=>Math.min(4,1+Math.floor(n/2.5));
