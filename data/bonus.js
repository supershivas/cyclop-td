'use strict';
// Les caisses tombées : un ennemi sur « tous » en laisse une, à toucher avant « duree » secondes. Une sur « coeur » rend un cœur s'il en manque.
const COLIS={tous:11,rare:17,duree:14,base:12,vague:1.2,rayon:24,coeur:4};
// Un bonus au choix parmi trois après chaque première victoire. Le reprendre le fait monter, jusqu'au niveau 3.
// n : la valeur à chaque niveau ; dit : la phrase, avec cette valeur ; m : pas proposé avant autant de victoires ; ic, i : l'image.
// Les compétences renforcent une arme ; les bonus récompensent une façon de jouer.
const pc=v=>Math.round(v*100)+' %';
const BONUS={
 primes:{nom:'Butin',ic:'caisse',n:[.1,.2,.3],dit:v=>'Chaque ennemi abattu rapporte '+pc(v)+' de caisses en plus.'},
 colis:{nom:'Colis de l’arrière',ic:'i_vie',n:[1,2,3],dit:v=>'Quand personne ne passe pendant une vague, tu gagnes '+v+(v>1?' cœurs.':' cœur.')},
 premier:{nom:'Premier coup',ic:'i_tir',n:[.3,.6,1],dit:v=>'Le premier tir sur une nouvelle cible fait '+pc(v)+' de dégâts en plus.'},
 pivot:{nom:'Bien huilé',ic:'a_canon',n:[.3,.6,1],dit:v=>'Tes pièces tournent et visent '+pc(v)+' plus vite.'},
 seul:{nom:'Avant-poste',ic:'a_poste',i:1,n:[.15,.3,.45],dit:v=>'Une défense sans voisine proche fait '+pc(v)+' de dégâts en plus.'},
 soin:{nom:'Infirmiers',ic:'o_pansement',n:[.006,.012,.02],dit:v=>'Tes défenses se réparent même pendant la bataille : '+pc(v*10)+' toutes les dix secondes.'},
 carre:{nom:'Dernier carré',ic:'drapeau',n:[.15,.3,.45],dit:v=>'Quand il te reste la moitié de tes cœurs, tout tire '+pc(v)+' plus vite.'},
 sauve:{nom:'Rien ne se perd',ic:'o_cisailles',n:[.4,.7,1],dit:v=>'Une défense détruite rend '+pc(v)+' de son prix.'},
 fusees:{nom:'Observateur',ic:'i_barrage',n:[.15,.3,.5],dit:v=>'Chaque ennemi abattu avance le tir d’artillerie de '+String(v).replace('.',',')+' s.'},
 mines:{nom:'Travail de nuit',ic:'a_mine',m:2,n:[3,6,9],dit:v=>v+' mines gratuites sur le chemin de l’ennemi.'},
 // Cartes pouvoir (p) : un bouton de plus pendant la bataille. zone : rayon de l'endroit à toucher ; sans zone, l'effet est immédiat. On en emmène une seule par mission (bonusPour).
 fumee:{nom:'Écran de fumée',ic:'k_fumee',m:2,p:{attente:50,zone:54},n:[8,11,14],dit:v=>'Là où tu touches, pendant '+v+' s, l’ennemi ralentit et ne tire plus.'},
 appui:{nom:'Avion d’appui',ic:'k_appui',m:2,p:{attente:60,zone:62},n:[5,7,9],dit:v=>'Un avion lâche '+v+' bombes là où tu touches.'},
 ravitaille:{nom:'Ravitaillement',ic:'k_ravitaille',m:2,p:{attente:75},n:[50,80,120],dit:v=>'Donne '+v+' caisses, en pleine bataille.'},
 genie:{nom:'Équipe du génie',ic:'k_genie',m:2,p:{attente:55},n:[.35,.6,1],dit:v=>'Répare d’un coup toutes tes défenses de '+pc(v)+'.'},
 chasse:{nom:'Antichar',ic:'e_char',m:4,n:[.2,.4,.6],dit:v=>'Tous tes tirs font '+pc(v)+' de dégâts en plus aux blindés.'}
};
