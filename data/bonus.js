'use strict';
// Un bonus au choix parmi trois après chaque première victoire. Le reprendre le fait monter, jusqu'au niveau 3.
// n : la valeur à chaque niveau ; dit : la phrase, avec cette valeur ; m : pas proposé avant autant de victoires ; ic, i : l'image.
// Les compétences renforcent une arme ; les bonus récompensent une façon de jouer.
const pc=v=>Math.round(v*100)+' %';
const BONUS={
 primes:{nom:'Butin',ic:'caisse',n:[.1,.2,.3],dit:v=>'Chaque ennemi abattu rapporte '+pc(v)+' de matériel en plus.'},
 colis:{nom:'Colis de l’arrière',ic:'i_vie',n:[1,2,3],dit:v=>'Quand personne ne passe pendant une vague, le moral remonte de '+v+'.'},
 premier:{nom:'Premier coup',ic:'i_tir',n:[.3,.6,1],dit:v=>'Le premier tir sur une nouvelle cible fait '+pc(v)+' de dégâts en plus.'},
 pivot:{nom:'Bien huilé',ic:'a_canon',n:[.3,.6,1],dit:v=>'Tes pièces tournent et visent '+pc(v)+' plus vite.'},
 seul:{nom:'Avant-poste',ic:'a_poste',i:1,n:[.15,.3,.45],dit:v=>'Une défense sans voisine proche fait '+pc(v)+' de dégâts en plus.'},
 soin:{nom:'Infirmiers',ic:'o_pansement',n:[.006,.012,.02],dit:v=>'Tes défenses se réparent même pendant la bataille : '+pc(v*10)+' toutes les dix secondes.'},
 carre:{nom:'Dernier carré',ic:'drapeau',n:[.15,.3,.45],dit:v=>'Quand le moral est à moitié ou moins, tout tire '+pc(v)+' plus vite.'},
 sauve:{nom:'Rien ne se perd',ic:'o_cisailles',n:[.4,.7,1],dit:v=>'Une défense détruite rend '+pc(v)+' de son prix.'},
 fusees:{nom:'Observateur',ic:'i_barrage',n:[.15,.3,.5],dit:v=>'Chaque ennemi abattu avance le tir d’artillerie de '+String(v).replace('.',',')+' s.'},
 mines:{nom:'Travail de nuit',ic:'a_mine',m:2,n:[3,6,9],dit:v=>v+' fougasses gratuites t’attendent sur le chemin de l’ennemi.'},
 chasse:{nom:'Chasseurs de chars',ic:'e_char',m:4,n:[.2,.4,.6],dit:v=>'Tous tes tirs font '+pc(v)+' de dégâts en plus aux blindés.'}
};
