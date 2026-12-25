'use strict';
// Les assaillants. cout : poids dans une vague ; prime : matériel gagné ; armure : retirée à chaque balle ; moral : ce que coûte un passage.
// teinte : la couleur du type, sur le terrain comme sur sa fiche. txt et conseil : la fiche montrée à la première rencontre.
const ENDURCI=.075;                      // solidité gagnée à chaque vague
const ENNEMIS={
 fantassin:{nom:'Fantassin',sprite:'de_marche',pv:11,v:23,cout:1,prime:3,tir:60,deg:1.45,teinte:'#66705d',txt:'Il avance en nombre et tire sur ce qui le gêne.',conseil:'Des tirailleurs et des barbelés suffisent.'},
 cavalier:{nom:'Uhlan',sprite:'e_cavalier',pv:19,v:50,cout:2.2,prime:6,r:7,teinte:'#3a62c4',txt:'À cheval, deux fois plus rapide que les autres.',conseil:'Les barbelés l’arrêtent net.'},
 sapeur:{nom:'Sapeur',sprite:'e_sapeur',pv:14,v:25,cout:2,prime:5,coupe:9,teinte:'#c8931c',txt:'Il cisaille les barbelés en un instant et ouvre la voie.',conseil:'Abats-le avant tes barbelés, avec des tirs lointains.'},
 grenadier:{nom:'Grenadier',sprite:'e_grenadier',pv:17,v:27,cout:2.6,prime:7,grenade:62,teinte:'#6b43a0',txt:'Il lance ses grenades par-dessus les murs.',conseil:'Tire de loin : mitrailleuse, canon ou crapouillot.'},
 officier:{nom:'Officier',sprite:'e_officier',pv:20,v:24,cout:3,prime:9,elan:46,teinte:'#d9cca6',txt:'Il ne tire pas, mais tous ceux qui l’entourent vont plus vite.',conseil:'Un tir d’artillerie sur lui brise tout le groupe.'},
 flamme:{nom:'Lance-flammes',sprite:'e_flamme',pv:30,v:21,cout:4,prime:10,feu:34,teinte:'#c8272a',txt:'De près, il brûle une position en quelques secondes.',conseil:'Ne le laisse pas approcher : ralentis-le et concentre le feu.'},
 mitrailleur:{nom:'Mitrailleur',sprite:'e_mitrailleur',pv:22,v:19,cout:4,prime:10,tir:135,deg:4.3,arret:1,teinte:'#1f8f8c',txt:'Il s’arrête loin et arrose tes positions.',conseil:'Le canon et l’artillerie portent plus loin que lui.'},
 cuirasse:{nom:'Cuirassé',sprite:'e_cuirasse',pv:62,v:15,cout:5,prime:12,armure:1.3,tir:60,deg:1.85,teinte:'#7f858a',txt:'Son armure arrête presque les balles.',conseil:'Il faut des obus : canon, crapouillot, artillerie.'},
 char:{nom:'Char A7V',sprite:'e_char',pv:430,v:10,cout:30,prime:70,armure:2.6,canon:170,moral:6,r:15,lourd:1,teinte:'#465044',txt:'Blindé, armé d’un canon. Il écrase barbelés et arbres.',conseil:'Canons, fougasses, ou ton char Schneider pour l’arrêter.'},
 // Les géants : un seul, à la dernière vague d'une grande mission. canons : obus par salve ; geant : rien ne l'arrête.
 beute:{nom:'Mark V capturé',sprite:'e_beute',pv:1000,v:10,cout:0,prime:150,armure:3,canon:165,canons:2,obus:[10,30],cad:3.2,moral:10,r:20,lourd:1,geant:1,teinte:'#6b6038',txt:'Un géant britannique pris sur le champ de bataille. Un canon de chaque côté.',conseil:'Garde l’artillerie pour lui et mise sur les canons améliorés.'},
 kwagen:{nom:'K-Wagen',sprite:'e_kwagen',pv:2100,v:7.5,cout:0,prime:260,armure:3.4,canon:185,canons:3,obus:[11,34],cad:3,moral:15,r:28,lourd:1,geant:1,teinte:'#465044',txt:'Cent vingt tonnes et quatre canons. Il traverse les murs et écrase les positions.',conseil:'Étale tes défenses : il ne doit pas toutes les atteindre d’un coup.'},
 colosse:{nom:'Le Colosse',sprite:'e_colosse',pv:4600,v:6,cout:0,prime:500,armure:3.8,canon:215,canons:5,obus:[13,40],cad:3.2,moral:99,r:40,lourd:1,geant:1,teinte:'#26282b',txt:'Un cuirassé sorti de terre. S’il touche au but, tout est perdu.',conseil:'Tout ce que tu as, dès qu’il paraît. Pose des fougasses sur sa route.'}
};
// Les trois difficultés. k : nombre d'ennemis, pente : combien en plus à chaque vague, pv : solidité,
// dure : part du durcissement de la mission, lecon : effectif des vagues du tuto, argent : matériel de départ, solde : prime de fin de vague
const DIFFICULTES={
 facile:{nom:'Facile',txt:'Pour découvrir, ou pour un enfant.',k:.72,pv:.85,argent:60,pente:0,dure:.35,lecon:1,solde:1.15},
 normal:{nom:'Normal',txt:'Chaque vague compte. On perd parfois.',k:1,pv:1,argent:0,pente:.02,dure:1.25,lecon:1.6,solde:1},
 dur:{nom:'Dur',txt:'Il faudra s’y reprendre.',k:1.04,pv:1.06,argent:0,pente:.03,dure:1.45,lecon:2,solde:.9}
};
// Ceux dont l'épave a son propre dessin (ep_…)
const EPAVES={beute:1,kwagen:1,colosse:1};
// Le rôle de chacun dans une vague : 0 ouvre la voie, 1 harcèle les positions de loin, 2 perce. Les fantassins se partagent entre les trois.
const ROLES={cavalier:0,sapeur:0,mitrailleur:1,grenadier:1,officier:2,flamme:2,cuirasse:2,char:2,beute:2,kwagen:2,colosse:2};
const ASSAUTS=[{nom:'ouvre la voie',part:.27},{nom:'harcèle tes positions',part:.28},{nom:'perce',part:.45}];
