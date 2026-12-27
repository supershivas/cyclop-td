'use strict';
// Les routes de l'ennemi, mission par mission : aucune ne ressemble à une autre (demande de Jérôme). Une mission absente d'ici garde l'ancien système, où l'ennemi cherche son chemin.
//   routes : des points [u, y]. u : de 0 à 416 en travers du champ, du haut au bas de l'écran ; y : de l'ennemi (20, à droite) à la tranchée (870, à gauche).
//     Un départ à u = -140 arrive par le haut de l'écran, à u = 556 par le bas.
//     Deux routes qui commencent au même point forment une seule arrivée : le groupe se partage là où elles se séparent. Des points communs à la fin : elles se rejoignent.
//     Pour un fort, l'arrivée principale vient en premier : les blindés passent par elle.
//   ['pont', u] : la route passe la rivière là, et c'est là que le pont se construit. Un pont ne se pose jamais ailleurs. ['convoi', u] : la route des camions.
//   liens : chemins de traverse, pris seulement quand un pont est tombé. ['rive', u] : au bord de l'eau, côté ennemi.
//   places : où l'on bâtit, [u, y, genre]. Sans places, on construit où l'on veut, sauf sur la route.
//   sol : 'planches' (caillebotis), 'neige' (ornières de neige sale, sinon la neige cache tout), 'rue' (la rue existe déjà, on ne repeint rien). droit : des angles, pas de courbes.
//   P : le plan du terrain (P.ph, la phase tirée de la graine ; P.eau, la rivière)
const VOIES={
 // deux routes, un seul pont
 lisiere:()=>({places:[[250,215,''],[168,290,'butte'],[330,300,''],[276,404,'creux'],[164,404,''],[216,606,'butte'],[128,640,''],[228,680,'creux'],[158,742,''],[256,782,'']],
  routes:[
  [[208,20],[252,130],[196,240],[228,350],['pont',205],[172,645],[214,755],[208,870]],
  [[380,20],[350,130],[376,250],[318,360],[228,400],['pont',205],[172,645],[214,755],[208,870]]]}),
 // trois ponts, deux routes se rejoignent devant la tranchée
 meuse:()=>({routes:[
  [[60,20],[56,120],[104,215],[58,320],['pont',78],[122,650],[74,750],[90,870]],
  [[208,20],[250,120],[182,225],[240,330],['pont',208],[252,680],[202,775],[208,870]],
  [[356,20],[330,130],[372,240],[322,340],['pont',340],[322,625],[252,680],[202,775],[208,870]]],
  liens:[[['rive',78],['rive',143],['rive',208],['rive',274],['rive',340]]],
  places:[[140,318,'butte'],[288,300,''],[143,398,''],[276,398,'creux'],[143,562,'creux'],[274,566,'butte'],[28,640,''],[184,668,'butte'],[378,640,'creux'],[138,775,''],[292,772,'']]}),
 // un défilé, puis trois branches vers la route du convoi
 col:P=>{const m=y=>208+Math.sin(y/95+P.ph)*60,t=[[m(20),20],[m(110),110],[m(200),200],[m(290),290],[m(370),370]];return{sol:'neige',places:[[186,210,''],[180,276,'butte'],[156,384,''],[192,456,'creux'],[258,468,''],[300,522,'creux'],[150,522,'butte'],[108,576,''],[330,606,'butte'],[156,642,''],[384,642,'creux']],
  routes:[
  [...t,[150,460],[70,570],['convoi',80]],[...t,[226,480],[190,600],['convoi',208]],[...t,[290,460],[356,570],['convoi',344]]]}},
 // les rues d'Ypres : des angles droits, une colonne qui se partage, une autre par le bas
 saillant:()=>({sol:'rue',droit:1,places:[[180,222,'creux'],[162,294,'butte'],[102,384,''],[372,444,'butte'],[180,462,''],[102,570,'creux'],[180,570,''],[372,576,'creux'],[102,642,'butte'],[270,660,''],[102,756,'butte'],[240,762,'']],
  routes:[
  [[208,20],[208,261],[74,261],[74,691],[74,870]],
  [[208,20],[208,261],[208,401],[208,691],[208,870]],
  [[556,401],[342,401],[342,691],[208,691],[208,870]]]}),
 // trois côtés, trois portes
 redoute:()=>({places:[[208,228,''],[268,252,'creux'],[238,312,'butte'],[238,480,''],[172,486,'butte'],[364,516,''],[310,552,'creux'],[52,576,''],[358,600,'creux'],[100,624,'butte'],[58,672,'']],
  routes:[
  [[208,20],[272,110],[254,200],['pont',208],[208,440],[208,580]],
  [[-140,640],[-64,650],[30,655],[92,588],[208,580]],
  [[556,530],[480,520],[400,535],[322,580],[208,580]]]}),
 // les digues : on se sépare avant le canal, on se retrouve sur la digue du milieu
 canal:P=>{const a=y=>56+Math.sin(y/70+P.ph)*16,b=y=>206+Math.sin(y/84+P.ph+2)*18,c=y=>356+Math.sin(y/66+P.ph+4)*16,v=(y0,A,k,q)=>u=>y0+Math.sin((u+144)/k+P.ph)*A,h=v(240,10,70),l=v(640,10,80),
   le=(f,d,e)=>{const r=[];for(let y=d;y<=e;y+=44)r.push([f(y),y]);return r},vers=(f,u,w)=>{const r=[],s=Math.sign(w-u);for(let x=u+s*34;(w-x)*s>24;x+=s*40)r.push([x,f(x)]);return r};
  return{places:[[306,216,''],[78,252,'creux'],[306,288,''],[372,372,'creux'],[192,378,'butte'],[42,384,''],[258,390,'butte'],[114,600,''],[330,606,'creux'],[228,618,''],[156,678,'creux'],[240,726,'butte']],
  routes:[
   [...le(a,20,430),['pont',a(500)],...le(a,570,620),...vers(l,a(640),b(640)),...le(b,665,870)],
   [...le(c,20,220),...vers(h,c(240),b(240)),...le(b,265,430),['pont',b(500)],...le(b,570,870)],
   [...le(c,20,220),...le(c,262,430),['pont',c(500)],...le(c,570,620),...vers(l,c(640),b(640)),...le(b,665,870)]],
   liens:[[['rive',a(500)],['rive',130],['rive',b(500)],['rive',280],['rive',c(500)]]]}},
 // par le haut et par la droite : un carrefour, puis chacun se partage
 cretes:()=>{const h=[[-140,240],[-64,250],[60,262],[200,340]],d=[[340,20],[372,140],[310,260],[200,340]],g=[[116,440],[60,560],['convoi',96]],b=[[290,440],[352,560],['convoi',316]];return{places:[[306,216,'creux'],[366,234,''],[42,288,'creux'],[246,342,'butte'],[150,342,''],[198,402,'butte'],[126,480,''],[282,486,'creux'],[318,540,''],[90,558,'creux'],[102,624,'butte'],[312,630,'']],
  routes:[[...h,...g],[...h,...b],[...d,...g],[...d,...b]]}},
 // deux routes qui se croisent et prennent le fort par les côtés
 fort:()=>({places:[[94,210,'butte'],[322,210,''],[256,258,'creux'],[154,270,''],[208,306,'creux'],[64,348,'butte'],[100,402,''],[322,414,'butte'],[352,480,''],[64,516,'creux'],[334,540,''],[88,612,'creux'],[310,624,'butte']],
  routes:[
  [[90,20],[70,130],[208,262],[330,370],[384,500],[330,580],[208,580]],
  [[326,20],[346,130],[208,262],[86,370],[32,500],[86,580],[208,580]]]}),
 // trois arrivées : la droite, le haut, le bas
 voie:()=>({places:[[246,210,'butte'],[198,258,''],[216,384,'creux'],[390,390,''],[48,408,'creux'],[288,438,'butte'],[78,474,''],[246,528,'butte'],[102,570,''],[384,588,'creux'],[252,624,''],[126,630,'creux'],[378,654,'butte']],
  routes:[
  [[-140,330],[-64,338],[40,350],[112,470],[70,580],['convoi',130]],
  [[208,20],[270,140],[160,260],[262,390],[214,520],[282,620],['convoi',282]],
  [[556,300],[480,310],[384,340],[346,460],[414,580],['convoi',408]]]}),
 // un sablier : deux flancs, un étranglement, trois sorties
 coquelicots:()=>{const h=[[70,20],[84,130],[36,260],[60,350],[126,440],[208,560]],b=[[346,20],[332,130],[380,260],[350,350],[266,440],[208,560]];return{places:[[336,228,'butte'],[66,276,''],[348,294,'creux'],[300,360,''],[114,378,'creux'],[198,462,'butte'],[246,546,''],[168,558,'butte'],[180,630,''],[294,684,'creux'],[102,756,''],[240,780,'creux'],[318,780,'butte']],
  routes:[
  [...h,[90,660],[64,870]],[...h,[214,690],[208,870]],[...b,[214,690],[208,870]],[...b,[326,660],[352,870]]]}},
 // une seule colonne qui encercle le fort
 casemates:()=>{const t=[[208,20],[214,90],[208,160]];return{places:[[214,216,'butte'],[250,270,''],[154,288,'butte'],[316,336,''],[76,360,'creux'],[136,384,''],[268,384,'creux'],[340,450,'butte'],[70,462,''],[184,486,'butte'],[364,510,''],[52,522,'creux'],[310,552,''],[106,612,'creux']],
  routes:[
  [...t,[124,244],[140,340],[208,430],[208,580]],[...t,[124,244],[110,360],[24,470],[40,572],[208,580]],[...t,[282,250],[290,360],[388,460],[382,570],[208,580]]]}},
 // une route se partage entre deux ponts, une autre vient par le bas
 oise:()=>({sol:'planches',places:[[108,204,'butte'],[168,246,''],[324,270,'creux'],[162,312,''],[324,342,'creux'],[84,348,'butte'],[276,390,''],[240,444,'butte'],[360,546,''],[102,552,'creux'],[372,612,''],[240,612,'creux'],[168,618,'butte']],
  routes:[
  [[100,20],[96,140],[186,255],[98,350],['pont',92],[196,655],[106,745],[96,870]],
  [[100,20],[96,140],[186,255],[262,350],['pont',232],[196,655],[106,745],[96,870]],
  [[556,190],[480,200],[396,270],[318,370],['pont',334],[402,650],[332,770],[330,870]]],
  liens:[[['rive',92],['rive',162],['rive',232],['rive',283],['rive',334]]]}),
 // un long serpent de planches, rejoint par le bas à mi-chemin
 bourbier:()=>{const f=[[300,500],[110,580],[96,660],[270,740],[208,870]];return{sol:'planches',places:[[378,210,'creux'],[288,216,'butte'],[84,312,''],[234,330,'butte'],[120,366,''],[312,462,'creux'],[156,474,''],[216,498,'creux'],[348,516,'butte'],[162,594,''],[120,642,'butte'],[234,774,''],[288,810,'creux']],
  routes:[
  [[80,20],[96,110],[320,190],[330,270],[96,340],[100,420],...f],[[556,470],[470,478],[380,470],...f]]}},
 // la mer en haut : une route par la plage, une par le bas qui se partage
 caillebotis:()=>({sol:'planches',places:[[198,204,'butte'],[132,228,''],[192,306,'creux'],[270,330,''],[336,336,'creux'],[390,372,'butte'],[120,402,''],[360,456,'butte'],[162,462,''],[342,582,'creux'],[126,612,''],[186,636,'creux'],[336,654,'butte']],
  routes:[
  [[190,20],[130,160],[236,310],[120,470],[156,600],['convoi',140]],
  [[556,280],[480,290],[390,310],[236,310],[120,470],[156,600],['convoi',140]],
  [[556,280],[480,290],[390,310],[330,470],[376,600],['convoi',346]]]}),
 // on contourne : la porte de derrière est la plus menacée
 crete:()=>({places:[[292,222,''],[238,276,'creux'],[178,348,''],[70,372,'creux'],[88,444,'butte'],[238,462,''],[178,480,'butte'],[352,540,''],[76,582,'creux'],[364,642,''],[58,654,'creux'],[328,696,'butte'],[100,702,''],[244,708,'butte'],[166,708,'']],
  routes:[
  [[320,20],[348,140],[220,240],[208,400],[208,580]],
  [[-140,360],[-64,368],[40,390],[60,520],[24,660],[110,744],[208,720],[208,580]],
  [[556,460],[480,470],[384,500],[396,660],[306,744],[208,720],[208,580]]]})
};
