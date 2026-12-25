'use strict';
// Les héros : un seul par mission, choisi avant de partir. Le joueur l'envoie où il veut et déclenche lui-même son pouvoir.
// Ils se lisent comme des défenses mobiles (tir, marche, solidité), mais ne s'achètent pas et ne tombent jamais pour de bon.
// m : victoires avant de le rencontrer ; phrase : ce qu'il dit en arrivant ; attente : secondes entre deux pouvoirs.
const HEROS={
 capitaine:{nom:'Le capitaine',m:1,txt:'Près de lui, tout le monde tire plus vite.',phrase:'« Restez près de moi. On tiendra. »',
  pouvoir:{nom:'Rassemblement',txt:'Toute la ligne tire bien plus vite pendant 8 secondes.',attente:45,ic:'i_vague'},
  prix:0,r:96,cad:1.5,deg:13,tour:4,z:1.7,pv:190,ecart:9,mobile:1,heros:1,v:27,max:1,sprite:'h_capitaine'},
 tireuse:{nom:'La tireuse d’élite',m:3,txt:'Elle vise de très loin, les officiers et les mitrailleurs d’abord.',phrase:'« Montre-moi lequel. »',
  pouvoir:{nom:'Tir parfait',txt:'Abat l’ennemi le plus fort à portée, sauf un géant, qu’il blesse.',attente:40,ic:'i_tir'},
  prix:0,r:225,cad:4.4,deg:44,tour:3,z:2.6,pv:110,ecart:9,mobile:1,heros:1,v:23,max:1,sprite:'h_tireuse',prio:{officier:900,mitrailleur:700,flamme:600,grenadier:300,sapeur:150}}
};
// Expérience totale pour chaque niveau. Une victoire rapporte environ 35 points, une défaite une dizaine.
const XP_HEROS=[0,30,90,180,300];
const niveauHeros=xp=>{let n=1;while(n<XP_HEROS.length&&xp>=XP_HEROS[n])n++;return n};
const xpGagnee=(ok,etoiles_,vagues)=>ok?12+etoiles_*5+vagues:vagues;
const forceHeros=n=>1+.18*(n-1);                 // dégâts et solidité
const auraHeros=n=>.16+.04*(n-1);                // cadence des voisins du capitaine
// Lisibles partout comme DEFENSES[id], mais absents de l'arsenal et de la roue
for(const k in HEROS)Object.defineProperty(DEFENSES,k,{value:HEROS[k],enumerable:false});
