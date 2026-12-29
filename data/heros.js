'use strict';
// Les héros : un seul par mission, choisi avant de partir. Le joueur l'envoie où il veut et déclenche lui-même son pouvoir.
// Ils se lisent comme des défenses mobiles (tir, marche, solidité), mais ne s'achètent pas et ne tombent jamais pour de bon.
// m : victoires avant de le rencontrer ; phrase : ce qu'il dit en arrivant ; attente : secondes entre deux pouvoirs.
const HEROS={
 capitaine:{nom:'Le capitaine',m:1,place:'près de tes soldats : son halo les fait tirer plus vite.',txt:'Son halo doré entoure tes soldats : ils tirent plus vite.',phrase:'« Restez près de moi. On tiendra. »',
  pouvoir:{nom:'Cri de guerre',txt:'Toute la ligne s’enflamme et tire bien plus vite pendant 8 secondes.',attente:45,ic:'i_vague'},
  prix:0,r:96,cad:1.5,deg:13,tour:4,z:1.7,pv:190,ecart:9,mobile:1,heros:1,v:27,max:1,sprite:'h_capitaine'},
 tireuse:{nom:'La tireuse d’élite',m:3,f:1,place:'loin derrière : elle voit tout.',txt:'Elle vise de très loin, les officiers et les mitrailleurs d’abord.',phrase:'« Montre-moi lequel. »',
  // La salve (0.45.0, demande de Jérôme : plusieurs balles, impressionnantes). balles : au niveau 1, une de plus par niveau ; char : ce qu'il en faut pour un engin ; geant : la part de vie que sa seule balle lui prend, plus deux centièmes par niveau ; visee et cadence en secondes de jeu ; lent : la vitesse du monde pendant la salve
  pouvoir:{nom:'Balles d’or',txt:'Le temps ralentit : cinq balles, cinq ennemis abattus. Un char en demande trois.',attente:40,ic:'i_tir',balles:5,char:3,geant:.12,visee:.6,cadence:.12,lent:.4},
  prix:0,r:225,cad:4.4,deg:44,tour:3,z:2.6,pv:110,ecart:9,mobile:1,heros:1,v:23,max:1,sprite:'h_tireuse',prio:{officier:900,mitrailleur:700,flamme:600,grenadier:300}},
 dynamiteur:{nom:'Le dynamiteur',m:4,place:'derrière tes soldats : il lance par-dessus.',txt:'Il lance des bâtons de dynamite dans les groupes, même derrière un mur.',phrase:'« Bouchez-vous les oreilles ! »',
  pouvoir:{nom:'Grande mèche',txt:'Sept paquets de dynamite sautent l’un après l’autre, sous les ennemis.',attente:40,ic:'botte',paquets:7,R:17,deg:46,loin:250,pose:.95,prep:1.45,pas:.13,lent:.55},
  prix:0,r:118,min:20,cad:4,deg:30,R:14,courbe:1,tour:4,z:1.7,pv:150,ecart:9,mobile:1,heros:1,v:27,max:1,sprite:'h_dynamiteur'},
 infirmiere:{nom:'L’infirmière',m:5,f:1,place:'près de tes soldats : son halo les soigne.',txt:'Son halo rose soigne tes soldats. +1 cœur après chaque vague.',phrase:'« Personne ne reste derrière. »',
  // 0.47.0. releve : les unités perdues qu'elle remet debout, une de plus tous les deux niveaux ; prep : l'instant où le cœur éclate ; vite : la vitesse de l'onde, qui soigne en passant
  pouvoir:{nom:'Secours',txt:'Son cœur éclate : 2 cœurs de plus, tout le monde soigné, et 2 unités perdues se relèvent.',attente:60,ic:'i_vie',coeurs:2,releve:2,prep:1.05,vite:330,loin:660,lent:.6},
  prix:0,r:96,cad:1,deg:0,tour:4,z:1.7,pv:140,ecart:9,mobile:1,heros:1,v:30,max:1,sprite:'h_infirmiere'},
 costaud:{nom:'Le costaud',m:6,place:'devant : il arrête tout le monde.',txt:'Il arrête six ennemis à la fois et les assomme à coups de poing.',phrase:'« Ils ne passeront pas par ici. »',
  // 0.47.0. loin : jusqu'où il saute ; elan et vol : les secondes avant de quitter le sol, puis en l'air ; onde() donne le rayon
  pouvoir:{nom:'Coup de tonnerre',txt:'Il bondit au milieu des ennemis et fend le sol. Ils volent, étourdis 4 secondes.',attente:40,ic:'i_poing',loin:230,elan:.5,vol:.55,deg:24,sonne:4,lent:.55},
  prix:0,r:27,cad:.8,deg:36,tour:7,z:1.7,pv:540,ecart:11,mobile:1,heros:1,poings:1,bloque:6,v:25,max:1,sprite:'h_costaud'}
};
// Expérience totale pour chaque niveau. Une victoire rapporte environ 35 points, une défaite une dizaine.
const XP_HEROS=[0,30,90,180,300];
const niveauHeros=xp=>{let n=1;while(n<XP_HEROS.length&&xp>=XP_HEROS[n])n++;return n};
// Pendant la bataille, chaque ennemi arrêté fait avancer la barre jaune ; à la fin, cinq points par étoile. Le total d'une victoire n'a pas changé : 12, plus une par vague, plus les étoiles.
const xpVague=(vagues,av=vagues)=>(12+av)/vagues,XP_ETOILE=5;
const forceHeros=n=>1+.18*(n-1);                 // dégâts et solidité
const auraHeros=n=>.2+.05*(n-1);                // cadence des voisins du capitaine
const onde=n=>74+5*(n-1);                       // rayon du Coup de tonnerre
// Une recrue tardive arrive avec la moitié de l'expérience du meilleur : sinon personne ne quitterait son premier héros
const xpRecrue=heros=>Math.floor(Math.max(0,...Object.values(heros||{}))/2);
// Lisibles partout comme DEFENSES[id], mais absents de l'arsenal et de la roue
for(const k in HEROS)Object.defineProperty(DEFENSES,k,{value:HEROS[k],enumerable:false});
