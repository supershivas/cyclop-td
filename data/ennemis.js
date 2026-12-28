'use strict';
// Les assaillants. cout : poids dans une vague ; prime : matériel gagné ; armure : retirée à chaque balle ; moral : ce que coûte un passage.
// teinte : la couleur du type, sur le terrain comme sur sa fiche. txt et conseil : la fiche montrée à la première rencontre.
const ENDURCI=.075;                      // solidité gagnée à chaque vague
const ENNEMIS={
 fantassin:{nom:'Fantassin',sprite:'de_marche',pv:11,v:23,cout:1,prime:3,tir:92,deg:1,teinte:'#66705d',txt:'Il avance en groupe et tire.',conseil:'Des tirailleurs suffisent.'},
 cavalier:{nom:'Uhlan',sprite:'e_cavalier',pv:19,v:50,cout:2.2,prime:6,r:7,teinte:'#3a62c4',txt:'Il galope deux fois plus vite.',conseil:'Des soldats près de la route l’arrêtent.'},
 grenadier:{nom:'Grenadier',sprite:'e_grenadier',pv:17,v:27,cout:2.6,prime:7,grenade:78,teinte:'#6b43a0',txt:'Il lance des grenades par-dessus les murs.',conseil:'Tire de loin.'},
 officier:{nom:'Officier',sprite:'e_officier',pv:20,v:24,cout:3,prime:9,elan:46,teinte:'#d9cca6',txt:'Près de lui, les autres courent plus vite.',conseil:'Vise-le avec les obus !'},
 gazier:{nom:'Gazier',sprite:'e_gazier',pv:26,v:24,cout:2.5,prime:10,gaz:1,teinte:'#b2c242',txt:'Il apporte une bouteille de gaz.',conseil:'Abats-le avant qu’il l’ouvre !'},
 flamme:{nom:'Lance-flammes',sprite:'e_flamme',pv:30,v:21,cout:4,prime:10,feu:58,arme:1,teinte:'#c8272a',txt:'De près, il brûle tout.',conseil:'Ne le laisse pas approcher.'},
 mitrailleur:{nom:'Mitrailleur',sprite:'e_mitrailleur',pv:22,v:19,cout:4,prime:10,tir:135,deg:4.3,arret:1,arme:1,teinte:'#1f8f8c',txt:'Il s’arrête loin et tire beaucoup.',conseil:'Le canon tire plus loin que lui.'},
 cuirasse:{nom:'Cuirassé',sprite:'e_cuirasse',pv:62,v:15,cout:5,prime:12,armure:1.3,tir:92,deg:1.35,teinte:'#7f858a',txt:'Son armure arrête les balles.',conseil:'Il faut des obus.'},
 char:{nom:'Char A7V',sprite:'e_char',pv:430,v:10,cout:30,prime:70,armure:2.6,canon:170,moral:6,r:15,lourd:1,teinte:'#465044',txt:'Il écrase tout sur son passage.',conseil:'Il faut des canons ou des mines.'},
 // L'usine du Colosse
 robot:{nom:'Robot inachevé',sprite:'e_robot',pv:56,v:24,cout:3.2,prime:8,armure:1.3,cogne:9,machine:1,teinte:'#5c6678',txt:'Il lui manque un bras, mais il cogne fort.',conseil:'Les obus et les mines le cassent.'},
 bobine:{nom:'Roue folle',sprite:'e_bobine',pv:24,v:56,cout:2.4,cogne:8,prime:6,r:6,machine:1,teinte:'#c8602a',txt:'Elle fonce tout droit.',conseil:'Une mitrailleuse la casse vite !'},
 fourneau:{nom:'Fourneau',sprite:'fourneau',pv:650,v:0,cout:0,prime:120,armure:2.4,r:22,lourd:1,fixe:1,machine:1,teinte:'#7a3a30',txt:'Il fabrique les robots.',conseil:'Vise-le avec les canons et les obus !'},
 // Les géants : un seul, à la dernière vague d'une grande mission. canons : obus par salve ; geant : rien ne l'arrête.
 beute:{nom:'Mark V capturé',sprite:'e_beute',pv:1000,v:10,cout:0,prime:150,armure:3,canon:165,canons:2,obus:[10,30],cad:3.2,moral:10,r:20,lourd:1,geant:1,teinte:'#6b6038',txt:'Un géant avec deux canons.',conseil:'Garde tes obus pour lui.'},
 kwagen:{nom:'K-Wagen',sprite:'e_kwagen',pv:2100,v:7.5,cout:0,prime:260,armure:3.4,canon:185,canons:3,obus:[11,34],cad:3,moral:15,r:28,lourd:1,geant:1,teinte:'#465044',txt:'Énorme ! Il traverse les murs.',conseil:'Écarte bien tes défenses.'},
 bonhomme:{nom:'Bonhomme de neige géant',sprite:'e_bonhomme',pv:1300,v:9,cout:0,prime:150,armure:1.5,canon:165,canons:2,obus:[11,22],cad:3.2,moral:10,r:22,lourd:1,geant:1,teinte:'#7a94c8',txt:'Il lance d’énormes boules de neige.',conseil:'Vise-le avec tout ce que tu as !'},
 colosse:{nom:'Le Colosse',sprite:'e_colosse',pv:4600,v:6,cout:0,prime:500,armure:3.8,canon:215,canons:5,obus:[13,40],cad:3.2,moral:99,r:40,lourd:1,geant:1,teinte:'#26282b',txt:'Ne le laisse pas passer !',conseil:'Utilise tout ce que tu as.'}
};
// Les trois difficultés. k : nombre d'ennemis, pente : combien en plus à chaque vague, pv : solidité,
// dure : part du durcissement de la mission, lecon : effectif des vagues du tuto, argent : matériel de départ, solde : prime de fin de vague, butin : ce que rapporte un ennemi au début, ce qu'il perd à chaque cran, et le plancher
const DIFFICULTES={
 facile:{nom:'Facile',txt:'Pour découvrir, ou pour un enfant.',k:.72,pv:.7,argent:60,pente:0,dure:.25,lecon:1,solde:1.15,butin:[1,0,1]},
 normal:{nom:'Normal',txt:'Chaque vague compte. On perd parfois.',k:1,pv:1,argent:0,pente:.02,dure:1.25,lecon:1.6,solde:1,butin:[1,.07,.5]},
 dur:{nom:'Dur',txt:'Il faudra s’y reprendre.',k:1.04,pv:1.06,argent:0,pente:.03,dure:1.45,lecon:2,solde:.9,butin:[.95,.07,.45]}
};
// Ceux dont l'épave a son propre dessin (ep_…)
const EPAVES={bonhomme:1,beute:1,kwagen:1,colosse:1};
// Le rôle de chacun dans une vague : 0 ouvre la voie, 1 harcèle les positions de loin, 2 perce. Les fantassins se partagent entre les trois.
const ROLES={cavalier:0,gazier:0,bobine:0,bonhomme:2,mitrailleur:1,grenadier:1,officier:2,flamme:2,cuirasse:2,char:2,beute:2,kwagen:2,colosse:2};
const ASSAUTS=[{nom:'ouvre la voie',part:.27},{nom:'harcèle tes positions',part:.28},{nom:'perce',part:.45}];
