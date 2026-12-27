'use strict';
// Trois arbres de compétences. prix en étoiles ; apres : il en faut au moins une ; l, c : ligne et colonne dans l'arbre ; mod : lu par modsDe (js/regles.js).
const ARBRES={infanterie:'Infanterie',artillerie:'Artillerie',genie:'Génie'};
const COMPETENCES={
 tireurs:{arbre:'infanterie',l:0,c:.5,prix:1,nom:'Tireurs d’élite',txt:'Les tirailleurs font 30 % de dégâts en plus.',ic:'k_tireurs',mod:{deg:{tirailleurs:1.3}}},
 bandes:{arbre:'infanterie',l:1,c:0,prix:2,apres:['tireurs'],nom:'Bandes longues',txt:'Les mitrailleuses tirent 20 % plus vite.',ic:'k_bandes',mod:{cad:{mitrailleuse:.8}}},
 masques:{arbre:'infanterie',l:1,c:1,prix:2,apres:['tireurs'],nom:'Masques à gaz',txt:'Tes hommes ont toujours leur masque, sans en acheter.',ic:'k_masques',mod:{masque:1}},
 croises:{arbre:'infanterie',l:2,c:0,prix:3,apres:['bandes'],nom:'Feux croisés',txt:'Les mitrailleuses portent plus loin et couchent deux fois plus d’hommes.',ic:'k_croises',mod:{r:{mitrailleuse:1.1},cloue:2}},
 veterans:{arbre:'infanterie',l:2,c:1,prix:3,apres:['masques'],nom:'Vétérans',txt:'Les tirailleurs arrivent directement au niveau 2.',ic:'k_veterans',mod:{niv:{tirailleurs:1}}},
 tenir:{arbre:'infanterie',l:3,c:.5,prix:4,apres:['croises','veterans'],nom:'Tenir bon',txt:'Cinq cœurs de plus à chaque mission.',ic:'k_tenir',mod:{moral:5}},
 reglage:{arbre:'artillerie',l:0,c:.5,prix:1,nom:'Téléphone',txt:'Le tir d’artillerie recharge en 30 s au lieu de 42.',ic:'k_reglage',mod:{attente:.72}},
 explosifs:{arbre:'artillerie',l:1,c:0,prix:2,apres:['reglage'],nom:'Obus explosifs',txt:'Canons et crapouillots font 20 % de dégâts en plus.',ic:'k_explosifs',mod:{deg:{canon:1.2,crapouillot:1.2}}},
 observateurs:{arbre:'artillerie',l:1,c:1,prix:2,apres:['reglage'],nom:'Observateurs',txt:'Canons et crapouillots portent 15 % plus loin.',ic:'k_observateurs',mod:{r:{canon:1.15,crapouillot:1.15}}},
 perforants:{arbre:'artillerie',l:2,c:0,prix:3,apres:['explosifs'],nom:'Obus perforants',txt:'Les canons percent les blindages : 40 % de dégâts en plus aux chars.',ic:'k_perforants',mod:{perce:1}},
 salve:{arbre:'artillerie',l:2,c:1,prix:3,apres:['observateurs'],nom:'Grande salve',txt:'Le tir d’artillerie envoie 13 obus au lieu de 8.',ic:'k_salve',mod:{obus:5}},
 contre:{arbre:'artillerie',l:3,c:.5,prix:4,apres:['perforants','salve'],nom:'Contre-batterie',txt:'Les tirs de barrage ennemis durent trois fois moins longtemps.',ic:'k_contre',mod:{contre:.33}},
 depot:{arbre:'genie',l:0,c:.5,prix:1,nom:'Dépôt avancé',txt:'60 caisses de plus au début de chaque mission.',ic:'k_depot',mod:{argent:60}},
 nuit:{arbre:'genie',l:1,c:0,prix:2,apres:['depot'],nom:'Équipe de nuit',txt:'Entre deux vagues, tes défenses se réparent toutes seules.',ic:'k_nuit',mod:{nuit:.6}},
 beton:{arbre:'genie',l:1,c:1,prix:2,apres:['depot'],nom:'Béton armé',txt:'Toutes les défenses sont 40 % plus solides.',ic:'k_beton',mod:{pv:1.4}},
 charges:{arbre:'genie',l:2,c:0,prix:3,apres:['nuit'],nom:'Charges lourdes',txt:'Les mines font 70 % de dégâts en plus. Faire sauter un pont est gratuit.',ic:'k_charges',mod:{deg:{fougasse:1.7},pont:0}},
 recup:{arbre:'genie',l:2,c:1,prix:3,apres:['beton'],nom:'Récupération',txt:'Démonter rend tout le prix. Une vague repoussée rapporte 25 % de plus.',ic:'k_recup',mod:{reprise:1,solde:1.25}},
 ateliers:{arbre:'genie',l:3,c:.5,prix:4,apres:['charges','recup'],nom:'Ateliers',txt:'Les améliorations coûtent 25 % de moins.',ic:'k_ateliers',mod:{ameli:.75}}
};
