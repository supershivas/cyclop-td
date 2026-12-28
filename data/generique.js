'use strict';
// Le découpage de l'intro, en secondes : l'image (js/intro.js) et le son (js/generique.js) lisent les mêmes instants, donc un plan ne peut pas partir sans son bruit.
// Tout tombe sur une grille d'un quart de temps à 96 battements, le tempo de la musique (0,15625 s).
const PLANS=(q=>({
  capitaine:0,tireuse:3*q,               // deux regards en bandes
  trois:[6*q,7*q,8*q],                   // les trois autres héros, une bande par coup
  charge:9*q,                            // les poilus courent devant le soleil
  ombre:12*q,yeux:14*q,                  // le colosse dans le noir, puis ses yeux
  gueule:16*q,noir:17.5*q,               // la gueule du canon ; une image noire, sans un bruit
  impact:18*q,affiche:18.6*q,            // une seule image blanche
  haut:20*q,bas:22*q,pas:23*q,sabre:24*q,   // « On ne », « passe », « pas » claquent, le sabre tranche « passe »
  fin:26.2*q}))(.15625);
