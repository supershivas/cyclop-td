'use strict';
// Les essences, d'après les vrais arbres. Rien n'est dessiné ici : js/foret.js fait pousser chaque arbre à partir de ces chiffres.
//   m : hauteur à maturité, en mètres (du plus petit au plus grand). tronc : épaisseur du fût, en pixels. nu : part du fût sans branches. large : rayon de la couronne, en part de la hauteur.
//   port : la silhouette de la couronne (voir PORTS). fleche : jusqu'où monte le tronc principal (1 : il traverse tout l'arbre, comme le sapin ; 0 : il se divise tout de suite, comme le chêne).
//   monte : les branches se redressent (+) ou pendent (-). tord : branches tortueuses. touffe : rayon d'un paquet de feuilles, et son aplatissement. dense : combien de branches portent des feuilles. pend : longueur des rameaux qui tombent.
//   ete, automne : du plus sombre au plus clair. ecorce : ombre, milieu, lumière.
const ESSENCES={
 chene:{nom:'Chêne',m:[18,27],tronc:9,nu:.24,large:.46,port:'dome',fleche:.12,monte:.05,tord:.55,touffe:[5.6,.82],dense:1,ete:['#24381a','#3c5624','#567830','#7a9a40','#a8c05c'],automne:['#4a2412','#7a3e18','#a85c20','#cc842e','#ecb452'],ecorce:['#3a261a','#66462e','#8e6844'],peau:'gercee'},
 hetre:{nom:'Hêtre',m:[24,33],tronc:7,nu:.26,large:.4,port:'ovale',fleche:.62,monte:.28,tord:.16,touffe:[5,.8],dense:1,ete:['#2a4a22','#42702e','#60963c','#8aba50','#bcdc7a'],automne:['#5a2410','#943c14','#c45e1c','#e48a30','#fabc5c'],ecorce:['#4a4844','#78746c','#a49e92'],peau:'lisse'},
 bouleau:{nom:'Bouleau',m:[14,22],tronc:3.8,nu:.3,large:.32,port:'fuseau',fleche:.85,monte:.12,tord:.22,touffe:[3.3,.8],dense:.8,pend:6,ete:['#4a6a2a','#6a8e36','#92b448','#bcd468','#e2ee9c'],automne:['#8a6418','#b88a20','#dcb034','#f2d05a','#fcec98'],ecorce:['#a8a8a4','#e4e2da','#ffffff'],peau:'bouleau'},
 peuplier:{nom:'Peuplier',m:[25,34],tronc:5.4,nu:.12,large:.15,port:'colonne',fleche:.95,monte:1.5,tord:.1,touffe:[3.4,1.5],dense:1,ete:['#3e4a22','#5c6a2c','#7c8a38','#a4a848','#c8c464'],automne:['#7a5418','#a87820','#d09c30','#ecc050','#fae088'],ecorce:['#4a4844','#78746c','#a49e92'],peau:'gercee'},
 saule:{nom:'Saule pleureur',m:[11,17],tronc:9,nu:.3,large:.46,port:'dome',fleche:.1,monte:.1,tord:.3,touffe:[4.4,.75],dense:.9,pend:26,ete:['#46603a','#648248','#86a45a','#aac274','#d0dc9c'],automne:['#6a6424','#94882e','#bca840','#dcc862','#f4e698'],ecorce:['#3a261a','#66462e','#8e6844'],peau:'gercee'},
 platane:{nom:'Platane',m:[22,31],tronc:7.4,nu:.34,large:.42,port:'dome',fleche:.35,monte:.2,tord:.3,touffe:[5.4,.8],dense:.95,ete:['#2e4c26','#466c32','#648c40','#8cb056','#bad27c'],automne:['#6a3c1a','#966024','#bc8432','#dcac50','#f2d080'],ecorce:['#7a7258','#b4aa88','#dcd4b4'],peau:'plaques'},
 pommier:{nom:'Pommier',m:[4.5,8],tronc:5,nu:.26,large:.56,port:'dome',fleche:0,monte:.05,tord:.6,touffe:[4.2,.8],dense:1,fruits:'#d83a2c',ete:['#2c4a22','#44682c','#628a3a','#8aae4e','#b8d272'],automne:['#5c3a18','#8a5c22','#b48432','#d4ac4c','#eed080'],ecorce:['#3a261a','#66462e','#8e6844'],peau:'gercee'},
 sapin:{nom:'Sapin',m:[22,38],tronc:5,nu:.08,large:.29,port:'cone',fleche:1,verticilles:1,ete:['#0e2a26','#1a4034','#285a42','#3e7852','#66a070'],ecorce:['#3a261a','#66462e','#8e6844'],peau:'gercee'},
 pin:{nom:'Pin maritime',m:[17,27],tronc:4.6,nu:.6,large:.42,port:'parasol',fleche:.3,monte:.1,tord:.42,penche:1,touffe:[5.4,.52],dense:.9,ete:['#1c3a2a','#2c543a','#40704a','#5e9260','#8cb482'],ecorce:['#6a3420','#a45a34','#d08850'],peau:'gercee'}
};
// La silhouette d'une couronne : son rayon, de la base (0) à la cime (1)
const PORTS={dome:t=>Math.sqrt(1-t**2.6)*Math.min(1,.62+t*1.5),ovale:t=>Math.sin(PI*(.13+t*.84))**.75,fuseau:t=>Math.sin(PI*(.16+t*.8))**.9*(1-t*.22),colonne:t=>Math.sin(PI*(.18+t*.76))**.6,cone:t=>(1-t)**.86,parasol:t=>Math.min(1,.55+t)*Math.sqrt(1-t**3)};
