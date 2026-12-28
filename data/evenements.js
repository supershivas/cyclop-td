'use strict';
// Les événements de carte (0.40.0, demande de Jérôme) : un par carte. Une seule règle : ça se charge tout seul pendant la vague, une bulle rouge bat, on la touche, ça part.
// attente : secondes de charge ; la tourelle aide seulement, l'avalanche et l'écluse aident et gênent.
const EV_CARTE={
 fort:{n:'tourelle',attente:26,tirs:5,R:13,deg:44},
 col:{n:'avalanche',attente:28,y:243,demi:52,x0:X0+24,x1:X0+318,enfoui:8,lourd:.45},
 canal:{n:'ecluse',attente:30,x0:X0+20,x1:X1+24,rive:104,duree:9,lourd:.45}
};
