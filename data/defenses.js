'use strict';
// Les défenses. Tout le réglage est ici : prix en matériel, portée en pixels du monde, cadence en secondes, dégâts par coup.
// rafale : coups d'affilée, séparés par cad, puis une pause ; tour : vitesse de rotation en radians par seconde.
// z : hauteur de tir au-dessus du sol ; courbe : tir en cloche, qui passe par-dessus le relief ; min : portée minimale.
const DEFENSES={
 tirailleurs:{nom:'Tirailleurs',txt:'Trois soldats. Pas chers et précis.',prix:45,r:115,cad:1.4,deg:13.5,tour:3.6,z:1.6,pv:60,ecart:15,camp:'poste'},
 mitrailleuse:{nom:'Mitrailleuse',txt:'Tire en rafales sur les groupes. Il lui faut une vue dégagée.',prix:115,r:138,cad:.13,rafale:5,pause:1.4,deg:10,tour:1.8,z:1.8,pv:80,ecart:17,cloue:.4,arme:'a_mitrailleuse',camp:'poste'},
 crapouillot:{nom:'Crapouillot',txt:'Tire par-dessus les murs.',prix:130,r:185,min:55,cad:5,deg:36,tour:1.3,R:13,z:3,pv:70,ecart:17,courbe:1,arme:'a_crapouillot',camp:'poste'},
 canon:{nom:'Canon de 75',txt:'Tire très loin et perce les chars.',prix:185,r:235,min:40,cad:4,deg:66,tour:1,R:11,z:1.9,pv:110,ecart:21,arme:'a_canon'},
 projecteur:{nom:'Projecteur',txt:'Éclaire l’ennemi la nuit et dans la brume.',prix:60,r:225,tour:1.2,z:2.6,pv:50,ecart:15,lampe:1,arme:'a_projecteur'},
 sapeurs:{nom:'Abri des sapeurs',txt:'Répare tout autour de lui.',prix:90,r:95,z:1.5,pv:140,ecart:22,repare:4},
 fougasse:{nom:'Mine',txt:'Une mine : elle explose quand on marche dessus.',prix:30,ecart:9,trait:1,deg:70,R:13,icone:'a_mine'},
 // Unités mobiles : elles sortent de la tranchée et vont où on les envoie. v : vitesse ; bloque : hommes retenus au contact ; max : combien à la fois.
 section:{nom:'Section',txt:'Quatre soldats qui vont où tu veux et bloquent l’ennemi.',prix:80,r:80,cad:1.2,deg:11.5,tour:4,z:1.6,pv:110,ecart:12,mobile:1,v:27,bloque:4,max:4},
 auto:{nom:'Auto-mitrailleuse',txt:'Très rapide. Attention à la boue.',prix:160,r:115,cad:.13,rafale:5,pause:1.4,deg:8.5,tour:2,z:2.2,pv:130,ecart:15,cloue:.3,mobile:1,v:48,roues:1.7,max:2},
 schneider:{nom:'Char Schneider',txt:'Ton char ! Lent, solide, il écrase tout.',prix:320,r:130,cad:4.5,deg:78,tour:.9,R:11,z:2.4,pv:420,armure:1.2,ecart:19,mobile:1,v:14,roues:.4,bloque:6,ecrase:1,max:2},
 // Offert par l'usine du Colosse
 robot:{nom:'Petit robot',txt:'Ton robot ! Il fonce au contact et cogne sans s’arrêter.',prix:130,r:34,cad:.75,deg:19,tour:6,z:1.6,pv:260,armure:1,ecart:12,mobile:1,v:26,bloque:4,max:1,poings:1}
};
// Chaque niveau multiplie dégâts et portée ; prix en part du prix d'achat.
const NIVEAUX=[{deg:1,r:1,pv:1},{deg:1.45,r:1.1,pv:1.5,prix:.8},{deg:2.4,r:1.22,pv:2.2,prix:1.35,plus:'Tire plus loin, plus fort'}];
// Au niveau 2, chaque unité apprend une action nouvelle, gardée au niveau 3. Elle doit se voir sur le terrain, pas seulement dans les chiffres.
const NIVEAU2={
 tirailleurs:{nom:'Grenades',txt:'lancent aussi des grenades'},
 mitrailleuse:{nom:'Longues rafales',txt:'huit balles par rafale au lieu de cinq',rafale:3},
 crapouillot:{nom:'Coup double',txt:'tire deux obus à la suite'},
 canon:{nom:'Pivot rapide',txt:'tourne deux fois plus vite',tour:2},
 projecteur:{nom:'Éblouir',txt:'l’ennemi éclairé avance moins vite'},
 sapeurs:{nom:'Mines gratuites',txt:'posent deux mines avant chaque vague'},
 section:{nom:'À la baïonnette',txt:'court au contact de l’ennemi proche'},
 auto:{nom:'Plein gaz',txt:'roule presque deux fois plus vite',v:1.8},
 schneider:{nom:'Mitrailleuse',txt:'fauche aussi les hommes autour de lui'},
 robot:{nom:'Poings électriques',txt:'étourdit ceux qu’il frappe'}
};
// Le gaz (0.36.0) : l'ennemi l'apporte en bouteilles, le vent le pousse. portee : à quelle distance d'une défense il ouvre ; ouvre : secondes pour ouvrir ; plein, casse : bouffées d'une bouteille ouverte ou cassée ; dort : ce qui reste de la vitesse d'un ennemi endormi ; ralenti : attente d'une défense gazée
const GAZ={portee:125,ouvre:5.5,plein:26,casse:13,v:17,dort:.35,ralenti:2.6};
const REPRISE=.7;                       // part rendue quand on démonte
const ARTILLERIE={attente:42,obus:8,R:12,deg:26,rayon:46};
// Au niveau 3, chaque défense prend une spécialité parmi deux. Facteurs appliqués en plus du niveau.
const SPECIALITES={
 tirailleurs:[{nom:'Tireurs',txt:'visent loin et juste',r:1.3,deg:1.5},{nom:'Fusil-mitr.',txt:'tirent deux fois plus vite',cad:.48}],
 mitrailleuse:[{nom:'Jumelée',txt:'tire bien plus vite',cad:.65},{nom:'Barrage',txt:'plaque presque tout le monde au sol',cloue:2.6,r:1.1}],
 crapouillot:[{nom:'Gros calibre',txt:'grosses explosions',R:1.5,deg:1.55,cad:1.2},{nom:'Cadence',txt:'tire deux fois plus vite',cad:.52}],
 canon:[{nom:'Perforant',txt:'ignore les blindages',perce:1,deg:1.3},{nom:'Shrapnel',txt:'arrose une large zone',R:1.7,cad:.85}],
 projecteur:[{nom:'Phare',txt:'éclaire plus loin et plus large',r:1.3,large:1.9},{nom:'Repérage',txt:'les ennemis éclairés prennent 25 % de dégâts en plus',marque:1}],
 sapeurs:[{nom:'Atelier',txt:'répare deux fois plus vite',repare:2},{nom:'Équipe',txt:'travaille bien plus loin',r:1.6}],
 section:[{nom:'Grenadiers',txt:'lancent des grenades',gren:1},{nom:'Nettoyeurs',txt:'plus solides, redoutables au contact',pv:1.4,melee:2}],
 auto:[{nom:'Double affût',txt:'tire bien plus vite',cad:.62},{nom:'Blindage',txt:'encaisse deux fois plus',pv:2}],
 schneider:[{nom:'Obus lourds',txt:'grosses explosions',R:1.5,deg:1.4},{nom:'Chenilles larges',txt:'plus rapide et plus solide',v:1.7,pv:1.3}],
 robot:[{nom:'Gros poings',txt:'cogne presque deux fois plus fort',deg:1.8},{nom:'Double blindage',txt:'encaisse deux fois plus',pv:2}]
};
