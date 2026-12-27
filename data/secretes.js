'use strict';
// Les missions secrètes. Elles vivent dans MISSIONS en propriétés non énumérables : lisibles par MISSIONS[id], absentes des quinze, de leurs étoiles et des bonus dus.
// neige : on se bat à coups de boules de neige, personne ne meurt ; usine : trois fourneaux à détruire, d'où sortent les ennemis.
const SECRETES={
 treve:{nom:'La trêve de Noël',front:'ardennes',type:'ligne',secret:1,neige:1,date:'Décembre 1914',txt:'Pas de fusils ce soir : une bataille de boules de neige !',vagues:8,boss:'bonhomme',depart:1,k:1.7,dure:.45,argent:420,x:.05,y:.81,suites:[],don:{ic:'bonnet',i:0,nom:'Bonnets de Noël',txt:'Tes héros en portent un dans toutes les missions.',demo:'bonnet'}},
 usine:{nom:'L’usine du Colosse',front:'passchendaele',type:'usine',secret:1,usine:1,date:'Novembre 1917',txt:'Trois fourneaux fabriquent des robots. Fais-les sauter !',vagues:9,boss:'colosse',depart:3,k:1.8,dure:.4,argent:620,x:.95,y:.81,suites:[],don:{ic:'m_robot',i:8,nom:'Le petit robot',txt:'Il se bat avec toi : pose-le comme une unité mobile.',demo:'robot'}}
};
for(const id in SECRETES)Object.defineProperty(MISSIONS,id,{value:SECRETES[id],enumerable:false});
TYPES.usine={nom:'Trois fourneaux',but:'Détruis les trois fourneaux. Un fourneau, une étoile.',ic:'i_barrage'};
// Cinq lanternes cachées dans le décor de cinq missions : [x, y] souhaités, décalés jusqu'à un endroit dégagé
// Il y en a une à chaque étape, des deux côtés : chaque chemin en croise cinq.
const LANTERNES={meuse:[OX+60,380],canal:[OX+350,330],voie:[OX+60,420],coquelicots:[OX+356,430],col:[OX+352,470],saillant:[OX+40,360],redoute:[OX+380,300],cretes:[OX+60,430],fort:[OX+392,340]};
const nbLanternes=l=>Math.min(5,Object.keys(LANTERNES).filter(k=>l&&l[k]).length),ETOILES_USINE=18;   // un chemin rapporte vingt-sept étoiles au plus
const decouverte=(id,res,l)=>id==='treve'?nbLanternes(l)>0||!!res.treve?.e:!!res.crete?.e;             // se voit sur la carte
const secreteOuverte=(id,res,l)=>!!res[id]?.e||(id==='treve'?nbLanternes(l)===5:!!res.crete?.e&&totalEtoiles(res)>=ETOILES_USINE);
const cadeauxDe=res=>({bonnet:res.treve?.e?1:0,robot:res.usine?.e?1:0});
const ambianceSecrete=(id,a)=>Object.defineProperty(AMBIANCES,id,{value:a,enumerable:false});
ambianceSecrete('treve',{lieu:'Entre les lignes, le soir de Noël',trace:'noel',heure:18.6,fixe:1,clair:.5,nuitC:[26,18,74],sombre:['#2a2468',.26],meteos:['neige'],froid:1,fete:1,arbre:'sapin_neige',epais:0,voile:['#b4a4f4',.62],
  sols:{0:['#4a4a80','#6262a0','#7e80bc','#9c9fd2','#babde4','#d8daf3','#f6f4ff'],1:['#50508a','#6a6caa','#888ac4','#a6a9da','#c4c7ea','#dfe0f6','#ffffff']},eau6:['#5a6cb0','#7488c8','#92a8dc','#b2c8ec','#d2e4f8','#ffffff'],
  troupe:[['fantassin',1,10],['sapeur',2,2],['grenadier',3,3],['officier',4,1.6]],ev:[],
  bois:[[OX+30,330,60,14],[OX+390,300,60,14],[OX+20,640,50,10],[OX+400,660,50,10],[60,400,90,34],[W-60,420,90,34],[60,700,70,22],[W-60,700,70,22]],semis:4,lourds:{rocher:2},petits:{sapin_fete:15,cadeau:20,bonhomme:14,guirlande:11,givre:120}});
ambianceSecrete('usine',{lieu:'Sous la dernière crête',trace:'usine',heure:12,fixe:1,noir:.4,nuitC:[30,10,14],meteos:['accalmie'],braises:1,froid:0,voile:['#ffd8b8',.25],arbre:'pin',epais:0,sombre:['#1c0a0a',.1],
  sols:{0:['#1a171c','#2a262c','#3b363e','#4d4751','#625a65','#7a717c','#988d98'],1:['#2c1a16','#43271f','#5e372a','#7a4a36','#965f45','#b57a5a','#d49c78'],4:['#1e222c','#2e3442','#40495a','#566174','#6e7b90','#8c9aae','#b4c0d0']},eau6:['#5a1408','#8c220c','#c43c10','#ec6a1a','#ffa63a','#fff0a8'],teinte:['#3a3038',.35],
  troupe:[['robot',1,10],['bobine',2,4],['cuirasse',4,1.6],['mitrailleur',3,2.4],['flamme',4,2.4]],chars:[],ev:[[7,'barrage'],[10,'barrage']],
  bois:[],lourds:{},petits:{tuyau:16,engrenage:16,caisson:20,bras:12,lingot:22,piece:44}});
