'use strict';
// Les événements de carte (0.40.0, demande de Jérôme) : un par carte. Une seule règle : ça se charge tout seul pendant la vague, une bulle rouge bat, on la touche, ça part, une seule fois par mission (0.42.0, demande de Jérôme : une avalanche à chaque vague, c'était trop).
// attente : secondes de charge ; la tourelle aide seulement, l'avalanche et l'écluse aident et gênent.
const EV_CARTE={
 fort:{n:'tourelle',attente:26,tirs:5,R:13,deg:44},
 col:{n:'avalanche',attente:28,y:243,demi:52,x0:X0+24,x1:X0+318,enfoui:8,lourd:.45},
 canal:{n:'ecluse',attente:30,x0:X0+20,x1:X1+24,rive:104,duree:9,lourd:.45},
 // 0.41.0, choix de Jérôme sur films. vague : à partir de cette vague ; brule : part de vie perdue par seconde dans les flammes
 meuse:{n:'meules',attente:26,vite:50,fin:3.9,brule:.3,lourd:.06,feu:2.2,tas:[[377,259],[342,354],[304,209],[392,186]]},
 redoute:{n:'tunnel',attente:24,vague:2,sursis:9,nb:4,pts:[[470,322],[478,352],[466,384],[472,414],[454,442],[430,462],[424,490],[416,512]]},
 cretes:{n:'rochers',attente:26,vague:2,x0:172,y0:172,lourd:.5,pas:[[172,172],[265,244],[345,292],[405,300],[456,310]]},
 voie:{n:'camion',attente:34,vague:2,fusees:18,lourd:.5,arrive:[[440,720],[426,625],[400,580],[388,545]],pts:[[388,545],[362,520],[366,480],[392,440],[401,415],[388,372],[362,334],[326,292],[306,262],[318,228],[352,204]]},
 coquelicots:{n:'mine',attente:22,vague:4,x0:404,y0:214,mx:478,my:124,R:78,coeur:48,deg:.6,lourd:.6},
 casemates:{n:'rafales',attente:32,vague:2,souffle:1,vite:58,fin:2.5,brule:.32,lourd:.08,feu:1.7,roussit:.3,src:[392,432]},
 // 0.44.0, choix de Jérôme sur films. Les deux dernières sont des missions secrètes.
 oise:{n:'fusees',attente:22,x:330,y:270,lum:[[262,250],[372,300],[318,150]],R:104},
 bourbier:{n:'boue',attente:18,vague:2,x:378,y:330},
 caillebotis:{n:'maree',attente:24,vague:2,x:270,y:330,loin:352,x1:999,lourd:.35},
 crete:{n:'foudre',attente:22,vague:2,x:420,y:520,lourd:.42},
 treve:{n:'traineau',attente:20,x:424,y:500},
 usine:{n:'coulee',attente:22,vague:2,x:352,y:210}
};
