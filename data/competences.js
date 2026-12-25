'use strict';
// Trois arbres de compétences. prix en étoiles ; apres : il en faut au moins une ; l, c : ligne et colonne dans l'arbre ; mod : lu par modsDe (js/regles.js).
const ARBRES={infanterie:'Infanterie',artillerie:'Artillerie',genie:'Génie'};
const COMPETENCES={
 tireurs:{arbre:'infanterie',l:0,c:.5,prix:1,nom:'Tireurs d’élite',txt:'Les tirailleurs font 30 % de dégâts en plus.',ic:'o_cartouches',mod:{deg:{tirailleurs:1.3}}},
 bandes:{arbre:'infanterie',l:1,c:0,prix:2,apres:['tireurs'],nom:'Bandes longues',txt:'Les mitrailleuses tirent 20 % plus vite.',ic:'i_tir',mod:{cad:{mitrailleuse:.8}}},
 masques:{arbre:'infanterie',l:1,c:1,prix:2,apres:['tireurs'],nom:'Masques à gaz',txt:'Tes hommes ont toujours leur masque. Plus besoin d’en acheter.',ic:'o_masque',mod:{masque:1}},
 croises:{arbre:'infanterie',l:2,c:0,prix:3,apres:['bandes'],nom:'Feux croisés',txt:'Les mitrailleuses portent 10 % plus loin et plaquent deux fois plus d’hommes au sol.',ic:'a_mitrailleuse',mod:{r:{mitrailleuse:1.1},cloue:2}},
 veterans:{arbre:'infanterie',l:2,c:1,prix:3,apres:['masques'],nom:'Vétérans',txt:'Les tirailleurs arrivent directement au niveau 2.',ic:'fr_marche',mod:{niv:{tirailleurs:1}}},
 tenir:{arbre:'infanterie',l:3,c:.5,prix:4,apres:['croises','veterans'],nom:'Tenir bon',txt:'Cinq points de moral en plus à chaque mission.',ic:'i_vie',mod:{moral:5}},
 reglage:{arbre:'artillerie',l:0,c:.5,prix:1,nom:'Téléphone',txt:'Le tir d’artillerie recharge en 30 s au lieu de 42.',ic:'i_barrage',mod:{attente:.72}},
 explosifs:{arbre:'artillerie',l:1,c:0,prix:2,apres:['reglage'],nom:'Obus explosifs',txt:'Canons et crapouillots font 20 % de dégâts en plus.',ic:'a_crapouillot',mod:{deg:{canon:1.2,crapouillot:1.2}}},
 observateurs:{arbre:'artillerie',l:1,c:1,prix:2,apres:['reglage'],nom:'Observateurs',txt:'Canons et crapouillots portent 15 % plus loin.',ic:'a_projecteur',mod:{r:{canon:1.15,crapouillot:1.15}}},
 perforants:{arbre:'artillerie',l:2,c:0,prix:3,apres:['explosifs'],nom:'Obus perforants',txt:'Les canons ignorent les blindages et font 40 % de dégâts en plus aux chars et aux cuirassés.',ic:'a_canon',mod:{perce:1}},
 salve:{arbre:'artillerie',l:2,c:1,prix:3,apres:['observateurs'],nom:'Grande salve',txt:'Le tir d’artillerie envoie 13 obus au lieu de 8.',ic:'o_grenade',mod:{obus:5}},
 contre:{arbre:'artillerie',l:3,c:.5,prix:4,apres:['perforants','salve'],nom:'Contre-batterie',txt:'Les tirs de barrage ennemis durent trois fois moins longtemps.',ic:'explosion',i:2,mod:{contre:.33}},
 depot:{arbre:'genie',l:0,c:.5,prix:1,nom:'Dépôt avancé',txt:'60 de matériel en plus au début de chaque mission.',ic:'caisse',mod:{argent:60}},
 fils:{arbre:'genie',l:1,c:0,prix:2,apres:['depot'],nom:'Fil épais',txt:'Les barbelés tiennent deux fois plus longtemps.',ic:'barbele',mod:{fil:.5}},
 beton:{arbre:'genie',l:1,c:1,prix:2,apres:['depot'],nom:'Béton armé',txt:'Toutes les défenses sont 40 % plus solides.',ic:'a_poste',i:2,mod:{pv:1.4}},
 charges:{arbre:'genie',l:2,c:0,prix:3,apres:['fils'],nom:'Charges lourdes',txt:'Les fougasses font 70 % de dégâts en plus. Faire sauter un pont ne coûte rien.',ic:'a_mine',mod:{deg:{fougasse:1.7},pont:0}},
 recup:{arbre:'genie',l:2,c:1,prix:3,apres:['beton'],nom:'Récupération',txt:'Démonter rend tout le prix, et chaque vague repoussée rapporte 25 % de plus.',ic:'o_cisailles',mod:{reprise:1,solde:1.25}},
 ateliers:{arbre:'genie',l:3,c:.5,prix:4,apres:['charges','recup'],nom:'Ateliers',txt:'Les améliorations coûtent 25 % de moins.',ic:'i_reglages',mod:{ameli:.75}}
};
