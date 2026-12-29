'use strict';
// Ce que la campagne donne, une chose à la fois. m : missions déjà gagnées ; v : seulement à partir de la préparation de cette vague.
// Compter les victoires, et non les missions, marche quelle que soit la route choisie sur la carte.
// geste : comment s'en servir, en une phrase, sur la grande carte de fin de mission.
const DEBLOCAGES=[
 {id:'tirailleurs',m:0},
 {id:'artillerie',m:0,v:3,nom:'Tir d’artillerie',txt:'Touche le bouton rouge, puis les ennemis.',ic:'i_barrage',geste:'Vise là où ils sont le plus serrés.'},
 {id:'mitrailleuse',m:1,geste:'Pose-la sur une croix, face à la route.'},
 {id:'competences',m:1,nom:'Compétences',txt:'Dépense tes étoiles pour devenir plus fort.',ic:'i_etoile',geste:'Ouvre « Compétences » sur la carte.'},
 {id:'niveau2',m:2,nom:'Niveau 2',txt:'Touche une défense : elle apprend quelque chose de nouveau.',ic:'k_niveau',geste:'La flèche verte te dit quand tu peux.'},
 {id:'crapouillot',m:2,geste:'Pose-le loin derrière : de près, il ne tire pas.'},
 {id:'section',m:3,geste:'Touche-la, puis touche l’endroit où elle doit aller.'},
 {id:'canon',m:3,geste:'Garde-le pour les chars.'},
 {id:'projecteur',m:4,geste:'Pose-le à côté de tes soldats.'},
 {id:'niveau3',m:5,nom:'Spécialités',txt:'Au niveau 3, chaque défense choisit entre deux spécialités.',ic:'k_niveau',geste:'Choisis bien : le choix est définitif.'},
 {id:'auto',m:5,geste:'Envoie-la là où ça craque.'},
 {id:'fougasse',m:6,geste:'Pose-la sur la route de l’ennemi.'},
 {id:'sapeurs',m:7,geste:'Pose-le au milieu de tes défenses.'},
 {id:'niveau4',m:6,nom:'Niveau 4',txt:'Une seule unité de chaque sorte devient géante.',ic:'k_niveau',geste:'Choisis ta meilleure : les autres restent au niveau 3.'},
 {id:'schneider',m:6,geste:'Envoie-le sur la route : il passe devant.'}
];
