'use strict';
// Les héros : un seul par mission, choisi avant de partir. Le joueur l'envoie où il veut et déclenche lui-même son pouvoir.
// Ils se lisent comme des défenses mobiles (tir, marche, solidité), mais ne s'achètent pas et ne tombent jamais pour de bon.
// m : victoires avant de le rencontrer ; phrase : ce qu'il dit en arrivant ; attente : secondes entre deux pouvoirs.
const HEROS={
 capitaine:{nom:'Le capitaine',m:1,txt:'Près de lui, tout le monde tire plus vite.',phrase:'« Restez près de moi. On tiendra. »',
  pouvoir:{nom:'Rassemblement',txt:'Toute la ligne tire bien plus vite pendant 8 secondes.',attente:45,ic:'i_vague'},
  prix:0,r:96,cad:1.5,deg:13,tour:4,z:1.7,pv:190,ecart:9,mobile:1,heros:1,v:27,max:1,sprite:'h_capitaine'},
 tireuse:{nom:'La tireuse d’élite',m:3,f:1,txt:'Elle vise de très loin, les officiers et les mitrailleurs d’abord.',phrase:'« Montre-moi lequel. »',
  pouvoir:{nom:'Tir parfait',txt:'Abat l’ennemi le plus fort à portée, sauf un géant, qu’il blesse.',attente:40,ic:'i_tir'},
  prix:0,r:225,cad:4.4,deg:44,tour:3,z:2.6,pv:110,ecart:9,mobile:1,heros:1,v:23,max:1,sprite:'h_tireuse',prio:{officier:900,mitrailleur:700,flamme:600,grenadier:300,sapeur:150}},
 dynamiteur:{nom:'Le dynamiteur',m:4,txt:'Il lance des bâtons de dynamite dans les groupes, même derrière un mur.',phrase:'« Bouchez-vous les oreilles ! »',
  pouvoir:{nom:'Terrain miné',txt:'Cinq mines sortent de terre juste devant les ennemis.',attente:45,ic:'a_mine'},
  prix:0,r:118,min:20,cad:4.2,deg:27,R:11,courbe:1,tour:4,z:1.7,pv:150,ecart:9,mobile:1,heros:1,v:27,max:1,sprite:'h_dynamiteur'},
 infirmiere:{nom:'L’infirmière',m:6,f:1,txt:'Un cœur de plus après chaque vague. Elle ne tire pas : elle soigne tout autour d’elle.',phrase:'« Personne ne reste derrière. »',
  pouvoir:{nom:'Secours',txt:'Rend 2 cœurs tout de suite, et répare toute la ligne.',attente:60,ic:'i_vie'},
  prix:0,r:96,cad:1,deg:0,tour:4,z:1.7,pv:140,ecart:9,mobile:1,heros:1,v:30,max:1,sprite:'h_infirmiere'},
 costaud:{nom:'Le costaud',m:8,txt:'Il arrête six ennemis à la fois et les assomme à coups de poing.',phrase:'« Ils ne passeront pas par ici. »',
  pouvoir:{nom:'Coup de tonnerre',txt:'Frappe le sol : tout le monde recule, étourdi pendant 4 secondes.',attente:40,ic:'i_poing'},
  prix:0,r:27,cad:.8,deg:36,tour:7,z:1.7,pv:540,ecart:11,mobile:1,heros:1,poings:1,bloque:6,v:25,max:1,sprite:'h_costaud'}
};
// Expérience totale pour chaque niveau. Une victoire rapporte environ 35 points, une défaite une dizaine.
const XP_HEROS=[0,30,90,180,300];
const niveauHeros=xp=>{let n=1;while(n<XP_HEROS.length&&xp>=XP_HEROS[n])n++;return n};
const xpGagnee=(ok,etoiles_,vagues)=>ok?12+etoiles_*5+vagues:vagues;
const forceHeros=n=>1+.18*(n-1);                 // dégâts et solidité
const auraHeros=n=>.16+.04*(n-1);                // cadence des voisins du capitaine
const onde=n=>74+5*(n-1);                       // rayon du Coup de tonnerre
// Une recrue tardive arrive avec la moitié de l'expérience du meilleur : sinon personne ne quitterait son premier héros
const xpRecrue=heros=>Math.floor(Math.max(0,...Object.values(heros||{}))/2);
// Lisibles partout comme DEFENSES[id], mais absents de l'arsenal et de la roue
for(const k in HEROS)Object.defineProperty(DEFENSES,k,{value:HEROS[k],enumerable:false});
