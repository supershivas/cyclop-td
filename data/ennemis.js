'use strict';
// Les assaillants. cout : poids dans une vague ; prime : matériel gagné ; armure : retirée à chaque balle ; moral : ce que coûte un passage.
const ENDURCI=.075;                      // solidité gagnée à chaque vague
const ENNEMIS={
 fantassin:{nom:'Fantassin',sprite:'de_marche',pv:11,v:23,cout:1,prime:3,tir:60,deg:1.1},
 cavalier:{nom:'Uhlan',sprite:'e_cavalier',pv:19,v:50,cout:2.2,prime:6,r:7},
 sapeur:{nom:'Sapeur',sprite:'e_sapeur',pv:14,v:25,cout:2,prime:5,coupe:9},
 grenadier:{nom:'Grenadier',sprite:'e_grenadier',pv:17,v:27,cout:2.6,prime:7,grenade:62},
 officier:{nom:'Officier',sprite:'e_officier',pv:20,v:24,cout:3,prime:9,elan:46},
 flamme:{nom:'Lance-flammes',sprite:'e_flamme',pv:30,v:21,cout:4,prime:10,feu:34},
 mitrailleur:{nom:'Mitrailleur',sprite:'e_mitrailleur',pv:22,v:19,cout:4,prime:10,tir:135,deg:3.2,arret:1},
 cuirasse:{nom:'Cuirassé',sprite:'e_cuirasse',pv:62,v:15,cout:5,prime:12,armure:1.3,tir:60,deg:1.4},
 char:{nom:'Char',sprite:'e_char',pv:430,v:10,cout:30,prime:70,armure:2.6,canon:170,moral:6,r:15,lourd:1}
};
