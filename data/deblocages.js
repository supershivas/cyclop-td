'use strict';
// Ce que la campagne donne, une chose à la fois. m : missions déjà gagnées ; v : seulement à partir de la préparation de cette vague.
// Compter les victoires, et non les missions, marche quelle que soit la route choisie sur la carte.
const DEBLOCAGES=[
 {id:'tirailleurs',m:0},
 {id:'barbeles',m:0,v:2,txt:'Ils ralentissent et détournent les vagues. Glisse le doigt pour en dérouler.'},
 {id:'artillerie',m:0,v:4,nom:'Tir d’artillerie',txt:'Touche le bouton rouge, puis la zone à pilonner. Il recharge tout seul.',ic:'i_barrage'},
 {id:'mitrailleuse',m:1},
 {id:'competences',m:1,nom:'Compétences',txt:'Place tes étoiles dans trois arbres, depuis la carte.',ic:'i_etoile'},
 {id:'niveau2',m:2,nom:'Niveau 2',txt:'Touche une défense pour lui apprendre une nouvelle action, même en pleine bataille.',ic:'i_niveau'},
 {id:'crapouillot',m:2},
 {id:'section',m:3},
 {id:'canon',m:3},
 {id:'projecteur',m:4},
 {id:'niveau3',m:5,nom:'Spécialités',txt:'Au niveau 3, chaque défense choisit entre deux spécialités.',ic:'i_niveau'},
 {id:'auto',m:5},
 {id:'fougasse',m:6},
 {id:'sapeurs',m:7},
 {id:'schneider',m:8}
];
