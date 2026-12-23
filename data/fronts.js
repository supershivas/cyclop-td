'use strict';
// Les six fronts, dans l'ordre de la guerre. troupe : [type, vague d'arrivée, poids]. ev : [vague, événement].
const FRONTS={
 ardennes:{tenue:'f14',nom:'Les Ardennes',date:'Août 1914',txt:'Forêts et prairies. Les bois cachent les vagues, la cavalerie va vite.',heure:6,meteos:['brouillard','accalmie','accalmie','pluie'],uni14:1,
  eau:[-1.3,-1],herbe:-.62,relief:.34,glu:.12,arbre:'feuillu',epais:1,argent:290,dur:.92,dispo:['tirailleurs','mitrailleuse','canon','sapeurs','barbeles','fougasse'],
  troupe:[['fantassin',1,10],['cavalier',2,5],['officier',4,1.4]],ev:[[6,'barrage'],[10,'barrage']],
  lourds:{meule:5,charrette:2,rocher:2},petits:{touffe:90,buisson:14,coquelicot:14},vignette:['feuillu','feuillu','haie','feuillu','meule','touffe']},
 ypres:{tenue:'f15',nom:'Ypres',date:'Avril 1915',txt:'Un canal, trois ponts, des rues en ruine. Tiens les ponts, et méfie-toi du gaz.',heure:17,meteos:['accalmie','pluie','accalmie'],
  eau:[-1.2,-.75],herbe:.2,relief:.2,glu:.2,arbre:'arbre',argent:300,dur:1,dispo:['tirailleurs','mitrailleuse','crapouillot','canon','projecteur','sapeurs','barbeles','fougasse'],
  troupe:[['fantassin',1,10],['sapeur',2,2],['grenadier',4,2.4],['officier',5,1.2]],ev:[[4,'gaz'],[7,'barrage'],[9,'gaz'],[12,'gaz']],
  lourds:{charrette:2,puits:1},petits:{debris:50,reverbere:9,tonneau:6,touffe:16,caisse:4},vignette:['mur','reverbere','debris','charrette','mur','tonneau']},
 vosges:{nom:'Les Vosges',date:'Décembre 1915',txt:'Pente, rochers, neige. Les hauteurs portent loin : prends-les.',heure:9,meteos:['neige','accalmie','brouillard','neige'],froid:1,
  eau:[-1.2,-.8],herbe:.1,relief:.62,glu:.16,arbre:'sapin_neige',epais:1,argent:310,dur:1.02,dispo:['tirailleurs','mitrailleuse','crapouillot','canon','projecteur','sapeurs','barbeles','fougasse'],
  troupe:[['fantassin',1,10],['sapeur',2,2],['grenadier',3,2.6],['flamme',6,1.6],['officier',5,1.2]],ev:[[5,'barrage'],[8,'avion'],[11,'barrage']],
  lourds:{rocher:9},petits:{souche:9,buisson:7,debris:12,croix:4},vignette:['sapin_neige','rocher','sapin_neige','sapin_neige','rocher','croix']},
 somme:{nom:'La Somme',date:'Juillet 1916',txt:'Terrain ouvert et grand jour. Peu d’abris, mais on voit venir de loin.',heure:7,meteos:['accalmie','accalmie','pluie','orage'],
  eau:[-1.35,-.95],herbe:-.1,relief:.28,glu:.2,arbre:'arbre',argent:310,dur:1.1,dispo:['tirailleurs','mitrailleuse','crapouillot','canon','projecteur','sapeurs','barbeles','fougasse'],
  troupe:[['fantassin',1,11],['sapeur',2,2],['grenadier',3,3],['officier',4,1.4],['mitrailleur',5,1.8],['flamme',7,1.5]],ev:[[4,'avion'],[6,'barrage'],[8,'gaz'],[10,'avion'],[12,'barrage']],
  lourds:{canon:1,charrette:1,meule:3},petits:{coquelicot:90,touffe:44,debris:20,croix:4},vignette:['coquelicot','coquelicot','meule','touffe','coquelicot','canon']},
 verdun:{nom:'Verdun',date:'Octobre 1916',txt:'Des trous dans des trous, et le brouillard. L’artillerie ennemie ne s’arrête pas.',heure:16,meteos:['brouillard','pluie','brouillard','accalmie'],
  eau:[-1.1,-.6],herbe:.5,relief:.42,glu:.3,arbre:'arbre',argent:330,dur:1.16,dispo:['tirailleurs','mitrailleuse','crapouillot','canon','projecteur','sapeurs','barbeles','fougasse'],
  troupe:[['fantassin',1,9],['sapeur',2,2],['grenadier',2,3.4],['officier',4,1.4],['mitrailleur',4,2],['flamme',5,2.2],['cuirasse',7,1.6]],ev:[[3,'barrage'],[5,'barrage'],[7,'gaz'],[8,'barrage'],[10,'barrage'],[12,'barrage']],
  lourds:{canon:1,rocher:2},petits:{souche:14,croix:9,debris:34,douilles:6},vignette:['souche','tourelle','croix','debris','souche','croix']},
 passchendaele:{nom:'Passchendaele',date:'Automne 1917',txt:'La boue ralentit tout le monde, sauf les chars. Les caillebotis canalisent les vagues.',heure:18,meteos:['pluie','orage','pluie','brouillard'],
  eau:[-.66,-.42],herbe:.42,relief:.3,glu:.42,arbre:'arbre',argent:350,dur:1.24,dispo:['tirailleurs','mitrailleuse','crapouillot','canon','projecteur','sapeurs','barbeles','fougasse'],pf:-.52,
  troupe:[['fantassin',1,9],['sapeur',2,2],['grenadier',2,3.4],['officier',3,1.5],['mitrailleur',4,2],['flamme',5,2.2],['cuirasse',5,2.4]],chars:[7,10,12],ev:[[4,'barrage'],[6,'gaz'],[8,'avion'],[9,'barrage'],[11,'gaz'],[12,'barrage']],
  lourds:{char:1,charrette:1},petits:{souche:12,debris:26,croix:5,touffe:16,tonneau:3},vignette:['souche','blockhaus','char','debris','souche','touffe']}
};
const NB_VAGUES=12,MORAL=20;
// Budget d'une vague : c'est la courbe de difficulté du jeu.
const budget=(n,dur)=>dur*(13+n*6.5+n*n*1.15);
// Compose une vague : groupes {t type, n nombre, x centre (0..1), d départ en s}. alea : tirage de 0 à 1.
function composer(f,n,alea){
  let b=budget(n,f.dur);const g=[],l=f.troupe.filter(t=>t[1]<=n),tot=l.reduce((a,t)=>a+t[2],0),duree=10+n*1.3;
  if(f.chars&&f.chars.includes(n)){const k=n===NB_VAGUES?2:1;for(let i=0;i<k;i++){g.push({t:'char',n:1,x:.25+alea()*.5,d:4+i*9});b-=ENNEMIS.char.cout*.8}}
  let garde=60;while(b>=1&&garde--){let q=alea()*tot,t=l[0];for(const c of l){q-=c[2];if(q<=0){t=c;break}}
    const c=ENNEMIS[t[0]].cout,k=Math.max(1,Math.min(Math.floor(b/c),t[0]==='fantassin'?4+Math.floor(alea()*(4+n*.6)):1+Math.floor(alea()*(1+n*.32))));
    if(c>b)t=l[0];g.push({t:t[0],n:Math.min(k,Math.max(1,Math.floor(b/ENNEMIS[t[0]].cout))),x:.1+alea()*.8,d:alea()*duree});b-=k*ENNEMIS[t[0]].cout}
  return g.sort((a,b)=>a.d-b.d);
}
