'use strict';
// La simulation : vagues, défenses, obus, feu, météo. Pas fixe, sans écran : test/ et l'équilibrage la font tourner dans Node.
const PI=Math.PI,NORD=172;                       // NORD : on ne construit pas plus près de la ligne adverse
let attentes={},rideaux=[],allie=null;           // cartes pouvoir : attente de chacune, écrans de fumée, avion d'appui
let hero=null;                                  // {id, niv, t : attente du pouvoir, blesse, actif : fin du Rassemblement}, fixé au départ de la mission
// Le vent du saillant. s : 1 vers le joueur, -1 vers l'ennemi ; v : sa force du moment, il tombe avant de tourner ; l : de travers
let vent={s:1,v:1,l:0,t:9};
let bonus={},resteP=0,passesV=0,moralV=0;                  // bonus : {id: niveau}, fixés au départ de la mission ; resteP : fraction de prime en attente
const bon=id=>bonus[id]?BONUS[id].n[bonus[id]-1]:0;
let cadeaux={};                                 // ce que les missions secrètes ont donné : {bonnet, robot}, fixé au départ de la mission
let craie=0;                                     // poussière en suspension, sur la craie de Champagne
let T=0,etat='titre',argent=0,moral=0,vague=0,phase='prep',compte=-1,file=[],prochaine=[],tVague=0,evVague=null,tirsPrets=0;
let ennemis=[],defs=[],obus=[],feux=[],fumees=[],fx=[],balles=[],eclairs=[],gazs=[],bombier=null,barrage=0,abattus=[],morts=[],pertes=[],secousse=0,stats={tues:0,passes:0,perdues:0};
let heure=7,meteo='accalmie',tMeteo=0,pluieF=0,brume=0,flocons=0,eclairT=9,flash=0,neigeVue=-1,obscur=0,idDef=1,tFlux=0,camions=[],fileC=[],moralMax=MORAL,comps=[],gagnees=99;
const METEOS={pluie:{l:'pluie',p:1},orage:{l:'orage',p:1.7},brouillard:{l:'brouillard',b:1},fumee:{l:'fumée',b:.55},vent:{l:'vent de sable',b:.12},neige:{l:'neige',f:1},aube:{l:'brume de l’aube',b:1},accalmie:{l:'temps clair'}};
// Ce que l'interface écoute (remplacé par interface.js ; muet dans les tests)
const ui={dire(){},bandeau(){},maj(){},fin(){},sauver(){},neuf(){}};
const dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),dir8=a=>((Math.round(a/(PI/4))%8)+8)%8;
const nuit=()=>clamp((Math.cos((heure-1)/24*2*PI)+.3)/.95,0,1);
const st=d=>statsDef(d.id,d.niv,d.spe);
// Moins de vagues, même bataille (0.36.0, demande de Jérôme : les parties étaient trop longues). Chaque vague avance de « foulee » crans dans l'ancienne montée, et rapporte d'autant plus.
const foulee=()=>mission.av?(mission.av-1)/(mission.vagues-1):1,cran=n=>1+(n-1)*foulee();
const rang=n=>Math.round(cran(n))+mission.depart;                  // place de la vague dans la courbe de difficulté
const lecon=()=>mission.id===PREMIERE&&gagnees===0;
// Plus la bataille avance, moins chaque ennemi rapporte (0.39.0, demande de Jérôme : trop riche trop vite, plus rien à choisir)
const butin=()=>{const[a,b,m]=difD().butin;return Math.max(m,a-b*(cran(Math.max(1,vague))-1))};
let dif='normal';const difD=()=>DIFFICULTES[dif]||DIFFICULTES.normal;   // la difficulté de la bataille, sauvée avec elle
function composerVague(n){if(lecon()&&LECON[n-1])return LECON[n-1].map(q=>({...q,n:Math.round(q.n*(1+(difD().lecon-1)*Math.min(1,(n-1)/2)))}));
  const fin=n===mission.vagues&&mission.boss,l=composer({...fr(),chars:!fin&&fr().chars?.some(r=>r>(n>1?rang(n-1):0)&&r<=rang(n))?[rang(n)]:null,dur:fr().dur*mission.k*difD().k*(1+(cran(n)-1)*difD().pente)*(fin?.6:1)},rang(n),alea);if(fin)l.push({t:mission.boss,n:1,x:.5,d:5});if(mission.uhlans?.[n])l.push({t:'cavalier',n:mission.uhlans[n],x:.5,d:2});if(evenement(n)==='gaz')l.push({t:'gazier',n:1+(n>>1),x:.5,d:3});l.sort((a,b)=>a.d-b.d);if(mission.type==='fort')for(const g of l)g.c=ENNEMIS[g.t].lourd||n<2?0:pris(n<4?[0,0,1+n%2]:[0,0,1,2]);const r=assauts(l,n);if(!mission.usine)return r;
  let q=r.filter(g=>ENNEMIS[g.t].geant||!fours[fourDe(g)]?.mort);const o=fours.find(f=>!f.mort);if(!q.length&&o){q=r;for(const g of q)g.x=[.1,.5,.9][o.s]}const v=[...new Set(q.map(g=>g.s))].sort(),d0=Math.min(...q.map(g=>g.d));for(const g of q){g.s=v.indexOf(g.s);g.d-=d0}return q}   // un fourneau éteint ne fabrique plus rien
// Une vague frappe en plusieurs assauts : un d'abord, deux dès la deuxième vague, trois à partir de la cinquième.
// Chacun vise un autre secteur avec un autre rôle : une seule bonne position ne suffit plus, il faut couvrir large ou garder une réserve mobile.
const nbAssauts=n=>n<2?1:n<4.9?2:3;
function assauts(l,n){
  const k=nbAssauts(cran(n));if(k<2){for(const g of l)g.s=0;return l}
  const role=g=>k===3?ROLES[g.t]:ROLES[g.t]===undefined?undefined:ROLES[g.t]?1:0,part=k===3?ASSAUTS.map(a=>a.part):[.42,.58],poids=Array(k).fill(0),cout=g=>g.n*ENNEMIS[g.t].cout;
  for(const g of l){g.s=role(g);if(g.s!==undefined)poids[g.s]+=cout(g)}
  const tot=l.reduce((a,g)=>a+cout(g),0);for(const g of l)if(g.s===undefined){let b=0,q=-1e9;part.forEach((p,i)=>{const m=p*tot-poids[i];if(m>q){q=m;b=i}});g.s=b;poids[b]+=cout(g)}
  // les secteurs, tous différents ; les blindés d'un fort n'arrivent que de face
  const v=[0,1,2];for(let i=2;i>0;i--){const j=alea()*(i+1)|0;[v[i],v[j]]=[v[j],v[i]]}
  if(mission.type==='fort'&&l.some(g=>ENNEMIS[g.t].lourd)){const j=v.indexOf(0);[v[k-1],v[j]]=[v[j],v[k-1]]}
  // avec des routes : chaque assaut prend une autre arrivée, tant qu'il en reste
  const ordre=voies?v.filter(i=>i<voies.entrees.length):[];if(ordre.length&&mission.type==='fort'&&l.some(g=>ENNEMIS[g.t].lourd)){const i=(k-1)%ordre.length,j=ordre.indexOf(0);[ordre[i],ordre[j]]=[ordre[j],ordre[i]]}
  const vifs=[...new Set(l.map(g=>g.s))].sort(),duree=(10+n*1.3)/k;
  for(const g of l){g.s=vifs.indexOf(g.s);const q=v[k-1-(vifs.length-1-g.s)],geant=ENNEMIS[g.t].geant;if(voies)g.e=ordre[(k-1-(vifs.length-1-g.s))%ordre.length];if(mission.type==='fort'){g.c=q;g.x=.5+(alea()-.5)*.5}else g.x=clamp([.08,.5,.92][q]+(geant?0:(alea()-.5)*.12),.02,.98);g.d=g.s*(duree+REPIT)+(geant?1:alea()*duree)}
  return l.sort((a,b)=>a.d-b.d)}
// Où frappe un assaut, tel qu'on le voit à l'écran
const secteur=l=>{const g=l[0];if(!g)return '';if(voies){const x=(depart(g).x-X0)/(X1-X0);return x<0?'par le haut':x>1?'par le bas':voies.entrees.length<2?'de face':x<.36?'en haut':x>.64?'en bas':'au centre'}if(g.c)return g.c===1?'par le haut':'par le bas';if(mission.type==='fort')return 'de face';const x=l.reduce((a,q)=>a+q.x*q.n,0)/l.reduce((a,q)=>a+q.n,0);return x<.36?'en haut':x>.64?'en bas':'au centre'};
const deLAssaut=s=>prochaine.filter(g=>(g.s||0)===s);
const ALERTE=7;                                  // secondes d'avance sur chaque assaut, pour déplacer ses réserves
let fours=[];                                   // l'usine : {x, y, pv, max, s}
const fourDe=g=>g.x<.3?0:g.x<.7?1:2;
let departs=[];                                  // l'heure de chaque assaut de la vague en cours
const assaut=()=>departs.filter(d=>d<=tVague).length||1;
// Point de départ d'un groupe : le nord, ou un flanc pour les forts
const depart=(g,d=0)=>voies?departVoie(g.r??routesDe(g)[0],d):g.c?{x:g.c===1?X0-60:X1+60,y:clamp(400+g.x*300+d,380,720)}:mission.usine&&!ENNEMIS[g.t]?.geant?{x:FOURS_X[fourDe(g)]+d*.5,y:122}:{x:clamp(X0+16+g.x*384+d,X0+8,X1-8),y:40};

// L'arsenal ouvert à cet instant. 99 victoires : tout (essais, tests, parties d'avant la 0.5)
const faites=()=>phase==='prep'?vague:vague-1,acces=id=>id==='robot'?!!cadeaux.robot:(mission.prete||[]).includes(id)||debloque(id,gagnees,faites()),arsenal=()=>Object.keys(DEFENSES).filter(acces);
const quatre_=d=>defs.some(q=>q!==d&&q.id===d.id&&q.niv>2);   // le niveau 4 : une seule unité de chaque sorte
const suite=d=>!(d.niv===2&&quatre_(d))&&prixNiveau(d.id,d.niv)&&acces('niveau'+(d.niv+2))?prixNiveau(d.id,d.niv):0;   // prix du niveau suivant, 0 s'il n'y en a pas
function nouvellePartie(id,g,apprises=[],victoires=99,d='normal',b={},h=null,cad={}){
  cadeaux={...cad};
  attentes={};rideaux=[];allie=null;hero=h&&HEROS[h.id]?{id:h.id,niv:clamp(h.niv||1,1,5),t:0,blesse:0,actif:-99,xp:h.xp??XP_HEROS[clamp(h.niv||1,1,5)-1],gain:0,reste:0,pas:0,verse:0,monte:-99}:null;
  bonus={...b};resteP=0;charge=null;chargee=0;entres=[];vent={s:1,v:1,l:0,t:9};
  dif=DIFFICULTES[d]?d:'normal';  gagnees=victoires;  mission={...(MISSIONS[id]||missionLibre(id)),id};id=mission.front;fours=mission.usine?FOURS_X.map((x,s)=>({t:'fourneau',x,y:104,s,pv:ENNEMIS.fourneau.pv*difD().pv,max:ENNEMIS.fourneau.pv*difD().pv,a:PI/2,c:0,stop:1,vu:9,mal:0,k:.5})):[];comps=apprises.slice();MODS=modsDe(comps);camions=[];fileC=[];
  graine=(g===undefined?Date.now():g)>>>0;palette(id);T=0;craie=0;abattus=[];ennemis=[];defs=[];colis=[];colisN=0;obus=[];feux=[];fumees=[];fx=[];balles=[];eclairs=[];gazs=[];bombier=null;barrage=0;morts=[];pertes=[];tombees=[];file=[];stats={tues:0,passes:0,perdues:0};idDef=1;secousse=0;flash=0;tEau=tFeu=tLum=tFlux=quart=0;eclairT=9;officiers=[];foule.fill(0);evVague=null;tVague=0;
  fondation(id);garnir();degagerFort();preparerEv();sales.clear();neigeVue=neige;moyennes(0,0,W-1,HT-1);argent=mission.argent+MODS.argent+difD().argent;moralMax=MORAL+MODS.moral;moral=moralMax;vague=0;phase='prep';compte=-1;tirsPrets=0;prochaine=composerVague(1);chemins();etat='jeu';if(bon('mines'))miner(bon('mines'));appelerHeros();
}
/* ---------- les cartes pouvoir ---------- */
const cartesP=()=>Object.keys(bonus).filter(k=>BONUS[k]?.p);
function refusCarte(id){if(!bon(id))return 'Tu n’as pas cette carte.';if(phase==='prep')return 'Garde-le pour la bataille.';if(attentes[id]>0)return BONUS[id].nom+' : encore '+Math.ceil(attentes[id])+' s.';return ''}
function jouerCarte(id,x=W/2,y=600){const n=refusCarte(id);if(n)return n;const v=bon(id),b=BONUS[id];attentes[id]=b.p.attente;
  if(id==='fumee'){rideaux.push({x,y,r:b.p.zone,t:v,d:v});S.fusee(x,y)}
  if(id==='appui'){allie={x:x-300,y,vx:260};S.avion();for(let i=0;i<v;i++)tirer(clamp(x+(i-(v-1)/2)*15,X0+4,X1-4),y+rnd(-8,8),12,34,true,1.1+i*.09)}
  if(id==='ravitaille'){argent+=v;S.caisse();ui.maj()}
  if(id==='genie'){for(const d of defs){const m=st(d).pv;d.pv=Math.min(m,d.pv+m*v);d.trav=T}S.pelle();ui.maj()}
  ui.maj();return ''}
const enfume=e=>rideaux.some(r=>Math.hypot(r.x-e.x,r.y-e.y)<r.r);
/* ---------- le héros ---------- */
// L'expérience du héros. xp : au départ de la mission ; gain : ce que la bataille rapporte ; reste et pas : la part de la vague, et ce que vaut chaque ennemi ; verse : déjà gardé dans la campagne ; monte : l'heure du dernier niveau gagné, pour le dessin
function gagnerXp(q){if(!hero||!(q>0))return;hero.reste=Math.max(0,hero.reste-q);hero.gain+=q;const n=niveauHeros(hero.xp+hero.gain+1e-6);if(n<=hero.niv)return;hero.niv=n;hero.monte=T;const d=leHeros();if(d)d.pv=st(d).pv;S.elan();ui.maj()}
const partXp=()=>{const x=hero.xp+hero.gain,a=XP_HEROS[hero.niv-1],b=XP_HEROS[hero.niv];return b?clamp((x-a)/(b-a),0,1):1};
const leHeros=()=>hero&&defs.find(d=>d.id===hero.id);
// Il sort de la tranchée ou du fort, au départ puis après chaque blessure
function appelerHeros(){if(!hero||leHeros())return;hero.blesse=0;const y0=mission.type==='fort'?FY+46:mission.type==='convoi'?0:YF-70;for(let k=0;k<160;k++){const x=clamp((mission.type==='fort'?FX:W/2)+Math.sin(k*2.4)*k*.9,X0+20,X1-20),y=(y0||routeC(x)-60)+Math.cos(k*2.4)*k*.45;if(refusOrdre(hero.id,x,y))continue;sortir(hero.id,x,y);return}}
function refusPouvoir(){if(!hero)return 'Aucun héros.';if(hero.blesse)return HEROS[hero.id].nom+' est à l’infirmerie jusqu’à la prochaine vague.';if(phase==='prep')return 'Garde-le pour la bataille.';if(hero.t>0)return 'Encore '+Math.ceil(hero.t)+' s.';if(hero.id==='tireuse'&&!cibleParfaite())return 'Personne à sa portée.';if(hero.id==='dynamiteur'&&!ennemis.some(e=>!e.mort&&e.y>NORD))return 'Attends qu’ils approchent.';if(hero.id==='costaud'&&!cibleSaut())return 'Attends qu’ils approchent.';if(hero.id==='infirmiere'&&moral>=moralMax&&!defs.some(d=>d.pv<st(d).pv*.7)&&!aRelever().length)return 'Personne n’a besoin d’elle.';return ''}
// Les ennemis à sa portée, du plus précieux au plus faible
const ciblesOr=()=>{const d=leHeros();if(!d)return[];const r=relever(st(d).r,d.x,d.y)*1.35,v=e=>e.pv*(ENNEMIS[e.t].armure?1.5:1)+(HEROS.tireuse.prio[e.t]||0)*.05;return ennemis.filter(e=>!e.mort&&dst(e,d)<=r).map(e=>[v(e),e]).sort((a,b)=>b[0]-a[0]).map(q=>q[1])},cibleParfaite=()=>ciblesOr()[0]||null;
// La salve de la tireuse : elle choisit d'abord toutes ses cibles, puis tire balle après balle. Une cible tombée entre-temps est remplacée
function preparerSalve(){const P=HEROS.tireuse.pouvoir,n=P.balles+hero.niv-1,l=[];for(const e of ciblesOr())for(let k=ENNEMIS[e.t].lourd&&!ENNEMIS[e.t].geant?P.char:1;k>0&&l.length<n;k--)l.push(e);hero.salve={l,t:0,i:0,v:0,n:l.length}}
function salveTick(dt){const s=hero&&hero.salve;if(!s)return;const d=leHeros(),P=HEROS.tireuse.pouvoir;if(!d||etat!=='jeu'||phase!=='vague'){hero.salve=null;return}
  s.t+=dt;d.cd=Math.max(d.cd,1.2);while(s.v<s.n&&s.t>=P.visee*(.3+s.v/s.n*.55)+.07){s.v++;S.mire(d.x,d.y,s.v)}
  while(s.i<s.n&&s.t>=P.visee+s.i*P.cadence){let e=s.l[s.i];if(e.mort||!ennemis.includes(e))e=s.l[s.i]=cibleParfaite();s.i++;if(!e)continue;const c=ENNEMIS[e.t];
    d.a=Math.atan2(e.y-d.y,e.x-d.x);d.tire=T;e.marque=0;balles.push({x0:d.x,y0:d.y-3,x:e.x,y:e.y,t:.5,salve:1,h:e.t});fx.push({n:'impact',x:e.x,y:e.y,t:0,v:8,k:3});eclairs.push({x:d.x,y:d.y,r:60,t:.15},{x:e.x,y:e.y,r:34,t:.12});secousse=Math.max(secousse,3);S.salve(d.x,d.y,s.i);
    if(c.geant){e.pv-=Math.min(e.pv-1,e.max*(P.geant+.02*hero.niv));e.mal=.3}else if(c.lourd&&e.pv>e.max/P.char+.01){e.pv-=e.max/P.char;e.mal=.3}else toucher(e,1e6)}
  if(s.t>P.visee+s.n*P.cadence+.12)hero.salve=null}
function pouvoir(){const n=refusPouvoir();if(n)return n;const h=HEROS[hero.id],d=leHeros();hero.t=h.pouvoir.attente*(1-.06*(hero.niv-1));
  if(hero.id==='capitaine'){hero.actif=T+8;d.onde=T;S.elan();ui.maj()}
  if(hero.id==='dynamiteur')preparerMeche();
  if(hero.id==='infirmiere')preparerSecours(d);
  if(hero.id==='costaud')preparerSaut(d);
  if(hero.id==='tireuse')preparerSalve();
  ui.maj();return ''}
// La grande mèche du dynamiteur (0.46.0) : des paquets de dynamite là où il y a le plus de monde, reliés par une mèche. Ceux qui les voient se figent de peur jusqu'à l'explosion.
// Avant : cinq mines, qui ne sortaient jamais avant la sixième victoire (elles demandaient l'arsenal), et qu'on ne voyait pas ensuite.
function preparerMeche(){const P=HEROS.dynamiteur.pouvoir,n=P.paquets+hero.niv-1,d=leHeros(),l=ennemis.filter(e=>!e.mort&&e.y>NORD-30),poids=e=>Math.min(6,ENNEMIS[e.t].cout||6),pts=[],vus_=new Set(),libre=q=>pts.every(p=>Math.hypot(p.x-q.x,p.y-q.y)>P.R*1.05);
  while(pts.length<n){let m=null,s=0;for(const e of l){if(vus_.has(e)||!libre(e)||pts[0]&&Math.hypot(e.x-pts[0].x,e.y-pts[0].y)>P.loin)continue;let q=0;for(const o of l)if(!vus_.has(o)&&dst(o,e)<P.R*1.3)q+=poids(o);if(q>s){s=q;m=e}}if(!m)break;pts.push({x:m.x,y:m.y});for(const o of l)if(dst(o,m)<P.R*1.3)vus_.add(o)}
  // moins de groupes que de paquets : le reste suit la route, juste devant et juste derrière eux
  const e=l.slice().sort((a,b)=>Math.hypot(a.x-pts[0].x,a.y-pts[0].y)-Math.hypot(b.x-pts[0].x,b.y-pts[0].y))[0],t=trajet(e.x,e.y,champE(e));for(let i=2;i<t.length-1&&pts.length<n;i+=2){const q={x:t[i],y:t[i+1]};if(q.y<YF-24&&libre(q))pts.push(q)}
  const o=[];let a=d;while(pts.length){let b=0;pts.forEach((p,i)=>{if(Math.hypot(p.x-a.x,p.y-a.y)<Math.hypot(pts[b].x-a.x,pts[b].y-a.y))b=i});a=pts.splice(b,1)[0];o.push(a)}
  hero.meche={l:o,x:d.x,y:d.y,t:0,i:0,jets:[],vols:[]};d.tire=T;S.meche(d.x,d.y)}
function mecheTick(dt){const m=hero&&hero.meche;if(!m)return;const P=HEROS.dynamiteur.pouvoir,d=leHeros(),n=m.l.length;m.t+=dt;for(const v of m.vols)v.t+=dt;if(m.i>=n){if(m.t>P.prep+n*P.pas+2.2)hero.meche=null;return}
  if(etat!=='jeu'||phase!=='vague'){hero.meche=null;return}if(d)d.cd=Math.max(d.cd,1);
  for(const e of ennemis)if(!e.mort&&!ENNEMIS[e.t].geant&&m.l.some((q,i)=>i>=m.i&&Math.hypot(q.x-e.x,q.y-e.y)<P.R*1.5))e.sonne=Math.max(e.sonne||0,.12);
  while(m.i<n&&m.t>=P.prep+m.i*P.pas){const q=m.l[m.i++],fin=m.i===n,R=P.R*(fin?1.5:1),av=ennemis.filter(e=>!e.mort&&Math.hypot(e.x-q.x,e.y-q.y)<R*1.8);boum(q.x,q.y,R,P.deg*forceHeros(hero.niv)*(fin?1.5:1),true,1);
    let k=0;for(const e of av){if(!e.mort){if(!ENNEMIS[e.t].geant)e.sonne=Math.max(e.sonne||0,1.2);continue}if(!ENNEMIS[e.t].lourd&&k++<4){const h=(j)=>hs(m.i*31+k*7+j,5);m.vols.push({x:e.x,y:e.y,t:0,k:h(1),vx:(e.x-q.x)*1.4+(h(2)-.3)*50,vy:(e.y-q.y)*2+(h(3)-.5)*90,h:80+h(4)*70})}}
    m.jets.push({x:q.x,y:q.y,t:m.t,g:fin?1.5:1,s:m.i});secousse=Math.max(secousse,fin?9:5)}}
// Le coup de tonnerre du costaud (0.47.0) : il bondit au milieu du plus gros groupe, l'onde fait voler les hommes et étourdit tout ce qui n'est pas un géant. Avant, il fallait déjà quelqu'un contre lui, et l'on ne voyait qu'un cercle.
function cibleSaut(){const d=leHeros(),P=HEROS.costaud.pouvoir,R=onde(hero?.niv||1);if(!d)return null;let m=null,s=0;const l=ennemis.filter(e=>!e.mort&&e.y>NORD-10&&dst(e,d)<P.loin+R*.5);for(const e of l){let q=0,x=0,y=0,n=0;for(const o of l){const k=dst(o,e);if(k<R*.8){q+=Math.min(6,ENNEMIS[o.t].cout||6)*(1-k/R*.5);x+=o.x;y+=o.y;n++}}q-=dst(e,d)*.004;if(q>s){s=q;m={x:x/n,y:y/n}}}if(!m)return null;
  const net=(x,y)=>x>X0+10&&x<X1-10&&y>NORD&&y<YF-14&&eauAt(x,y)<.3&&!(mAt(x,y)===PIERRE&&hAt(x,y)>.8)&&!decor.some(q=>q.lourd&&Math.hypot(q.x-x,q.y-y)<16)&&Math.hypot(x-d.x,y-d.y)<=P.loin;for(let k=0;k<90;k++){const x=m.x+Math.sin(k*2.4)*Math.sqrt(k)*6,y=m.y+Math.cos(k*2.4)*Math.sqrt(k)*6;if(net(x,y))return{x,y}}return{x:d.x,y:d.y}}
function preparerSaut(d){const q=cibleSaut()||{x:d.x,y:d.y};hero.saut={x0:d.x,y0:d.y,x:q.x,y:q.y,t:0,boum:0,vols:[]};d.face=null;d.a=d.cap=Math.atan2(q.y-d.y,q.x-d.x)||-PI/2;S.elan()}
function sautTick(dt){const s=hero&&hero.saut;if(!s)return;const P=HEROS.costaud.pouvoir,d=leHeros();s.t+=dt;for(const v of s.vols)v.t+=dt;
  if(s.boum){if(d&&s.t>s.boum+1.4&&!s.fini){s.fini=1;if(!d.va&&Math.hypot(d.x-d.ox,d.y-d.oy)>3){d.va=1;d.vieux=1}}if(s.t>s.boum+3.4)hero.saut=null;return}
  if(!d||etat!=='jeu'||phase!=='vague'){hero.saut=null;return}const u=clamp((s.t-P.elan)/P.vol,0,1);d.x=s.x0+(s.x-s.x0)*u;d.y=s.y0+(s.y-s.y0)*u;d.cd=Math.max(d.cd,.4);if(u>=1){s.boum=s.t;tonnerre(d)}}
function tonnerre(d){const s=hero.saut,P=HEROS.costaud.pouvoir,R=onde(hero.niv);let n=0;for(const e of[...ennemis]){const l=dst(e,d),c=ENNEMIS[e.t],x=e.x,y=e.y;if(e.mort||l>R)continue;const a=Math.atan2(e.y-d.y,e.x-d.x),k=26*(1-l/R*.5);toucher(e,P.deg*forceHeros(hero.niv));
    if(e.mort){if(s&&!c.lourd&&n++<9){const h=j=>hs(n*7+j,8);s.vols.push({x,y,t:0,k:h(1),vx:Math.cos(a)*(40+h(2)*40),vy:Math.sin(a)*(40+h(3)*40),h:90+h(4)*70})}continue}if(c.geant)continue;e.sonne=P.sonne;e.saute=T+l/R*.22;if(!c.lourd){e.x=clamp(e.x+Math.cos(a)*k,X0+3,X1-3);e.y=clamp(e.y+Math.sin(a)*k,6,HT-6)}}
  d.tire=T;secousse=11;eclairs.push({x:d.x,y:d.y,r:R*2.4,t:.3});S.coup(d.x,d.y)}
// Les secours de l'infirmière (0.47.0) : un cœur géant éclate, son onde soigne la ligne et remet debout les dernières unités perdues. tombees : ce qu'elle peut relever, sauvé avec la partie
let tombees=[];
const releveN=()=>HEROS.infirmiere.pouvoir.releve+(hero.niv>>1);
function relevable(q){const o=offert;offert=1;const r=DEFENSES[q.id].mobile?refusOrdre(q.id,q.x,q.y):refusLieu(q.id,q.x,q.y);offert=o;return !r}
function aRelever(){const l=[];for(const q of tombees.slice().reverse())if(l.length<releveN()&&!l.some(p=>Math.hypot(p.x-q.x,p.y-q.y)<14||DEFENSES[q.id].mobile&&p.id===q.id)&&relevable(q))l.push(q);return l}
function relever_(q){tombees=tombees.filter(o=>o!==q);if(!relevable(q))return null;const a=argent;argent=1e6;offert=1;const n=defs.length,r=poser(q.id,q.x,q.y);offert=0;argent=a;if(r||defs.length===n)return null;const d=defs[defs.length-1];Object.assign(d,{niv:q.niv,base:q.base,spe:q.spe,ne:-99,leve:T});if(DEFENSES[q.id].mobile){d.x=d.ox=q.x;d.y=d.oy=q.y;d.va=0}d.pv=st(d).pv*.7;return d}
function preparerSecours(d){hero.soin={x:d.x,y:d.y,t:0,boum:0,l:aRelever(),vus:new Set(),faits:[]};S.secours()}
function soinTick(dt){const s=hero&&hero.soin;if(!s)return;const P=HEROS.infirmiere.pouvoir;s.t+=dt;if(etat!=='jeu'||phase!=='vague'){if(!s.boum)hero.soin=null;else if(s.t>s.boum+3)hero.soin=null;return}
  if(!s.boum){const d=leHeros();if(!d){hero.soin=null;return}s.x=d.x;s.y=d.y;if(s.t<P.prep)return;s.boum=s.t;moral=Math.min(moralMax,moral+P.coeurs);secousse=5;S.eclot(d.x,d.y);ui.maj()}
  const r=(s.t-s.boum)*P.vite,soin=.4+.08*hero.niv;for(const q of s.l.slice())if(dst(q,s)<r){s.l.splice(s.l.indexOf(q),1);const d=relever_(q);if(d){s.vus.add(d.k);s.faits.push({x:d.x,y:d.y,t:s.t,k:d.k,leve:1});S.niveau();ui.maj()}}
  for(const q of defs)if(!DEFENSES[q.id].trait&&!s.vus.has(q.k)&&dst(q,s)<r){s.vus.add(q.k);const m=st(q).pv;q.pv=Math.min(m,q.pv+m*soin);s.faits.push({x:q.x,y:q.y,t:s.t,k:q.k,leve:0})}
  if(r>P.loin+260)hero.soin=null}
// Travail de nuit : des fougasses déjà posées là où passera la première vague
function miner(n){offert=1;const pts=[];for(const g of prochaine)for(const l of trajetsDe({...g,t:0}))pts.push(...l);const a=argent;argent=1e6;for(let k=0;k<400&&n&&pts.length;k++){const i=(alea()*pts.length/2|0)*2,x=pts[i]+rnd(-12,12),y=pts[i+1]+rnd(-6,6);if(y<NORD+60||refusLieu('fougasse',x,y))continue;poser('fougasse',x,y);n--}argent=a;offert=0}
/* ---------- construire ---------- */
let offert=0;                                   // 1 : le jeu offre des mines, l'arsenal n'a pas son mot à dire
function refus(id,x,y){                          // '' si on peut poser, sinon la raison, dite à voix haute
  const p=DEFENSES[id].prix;return argent<p?'Il manque '+(p-argent)+' caisses.':refusLieu(id,x,y)}
function refusLieu(id,x,y){
  const d=DEFENSES[id];if(!offert&&!acces(id))return 'Cette défense arrive plus tard.';
  if(d.mobile)return refusOrdre(id,x,y);
  if(x<X0+9||x>X1-9||y>HT-14)return 'Hors du champ de bataille.';if(y<NORD)return 'Trop près de la ligne ennemie.';
  if(y>YF-10&&y<YF+26)return 'La tranchée doit rester libre.';
  if(aPlaces()){                                 // ronds : les défenses fixes sur un rond, les pièges sur la route
    if(d.trait){if(surRoute(x,y)>LARGE+3)return 'Pose-les sur la route.'}
    else{const p=placeA(x,y);if(!p)return 'Bâtis sur la terre tassée.';if(placePrise(p))return 'La place est déjà prise.';return ennemis.some(e=>Math.hypot(e.x-p.x,e.y-p.y)<16)?'L’ennemi est dessus.':''}}
  else if(voies&&!d.trait&&surRoute(x,y)<LARGE+8)return 'La route doit rester libre.';
  if(mission.type==='fort'){if(Math.hypot(x-FX,y-FY)<24)return 'Laisse la place au drapeau.';if(x<X0+46||x>X1-46)return 'Trop près du bord, l’ennemi arrive par là.'}
  if(mission.type==='convoi'&&Math.abs(y-routeC(x))<(d.trait?10:17))return 'La route doit rester libre.';
  if(ponts.some(p=>p.vif&&Math.abs(p.x-x)<(d.trait?0:20)&&Math.abs(p.y-y)<p.demi))return 'Le pont doit rester libre.';
  if(!d.trait&&eauAt(x,y)>.25)return 'Le sol est noyé ici.';if(d.trait&&eauAt(x,y)>.7)return 'L’eau est trop profonde.';
  if(mAt(x,y)===PIERRE&&hAt(x,y)>.8)return 'Un mur occupe la place.';
  if(!d.trait&&decor.some(q=>q.lourd&&Math.hypot(q.x-x,q.y-y)<20))return 'Un obstacle occupe la place.';
  if(defs.some(q=>!DEFENSES[q.id].mobile&&Math.hypot(q.x-x,q.y-y)<(d.ecart+DEFENSES[q.id].ecart)*.82))return 'Trop près d’une autre défense.';
  if(!d.trait&&ennemis.some(e=>Math.hypot(e.x-x,e.y-y)<22))return 'L’ennemi est dessus.';
  return ''}
const orientDe=(x,y)=>mission.type==='fort'?Math.round(Math.atan2(y-FY,x-FX)/(PI/4))*PI/4:-PI/2;   // vers l'ennemi, ou dos au fort
function poser(id,x,y){
  const r=refus(id,x,y);if(r)return r;const d=DEFENSES[id];let lieu='';if(surPlace(id)){const p=placeA(x,y);x=p.x;y=p.y;lieu=p.g}argent-=d.prix;if(d.mobile)return sortir(id,x,y);fluxSale=true;
  if(!d.trait){for(const t of[...arbres])if(Math.hypot(t.x-x,t.y-y)<13){arbres.splice(arbres.indexOf(t),1);decor.unshift({n:'souche',x:t.x,y:t.y,i:0})}
    feuillage();decor=decor.filter(q=>q.lourd||Math.hypot(q.x-x,q.y-y)>16);
    const z=[];for(let j=-6;j<=6;j+=3)for(let i=-6;i<=6;i+=3)z.push(hAt(x+i,y+j));const h=surPlace(id)?/* la croix creusée ne compte pas */z.sort((a,b)=>a-b)[14]:z.reduce((a,b)=>a+b)/z.length;const q=id==='sapeurs'?13:10;for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(inb(x+i|0,y+j|0)&&i*i+j*j<q*q){const k=(y+j|0)*W+(x+i|0);H[k]=h+N[k]*.06;M[k]=id==='sapeurs'?BOIS:BOUE}
    touche(x-q,y-q,x+q,y+q)}
  const o={k:idDef++,id,x,y,lieu,niv:MODS.niv[id]||0,base:MODS.niv[id]||0,spe:-1,a:orientDe(x,y),w:0,cd:1.1,ne:T,tc:0,gaz:0,pv:0,mal:0,rec:0,cible:null};o.pv=st(o).pv;defs.push(o);S.pelle();ui.maj();return ''}
/* ---------- unités mobiles ---------- */
function refusOrdre(id,x,y,moi){                 // moi : l'unité qui reçoit l'ordre, absente quand on l'achète
  const d=DEFENSES[id];if(!moi&&defs.filter(q=>q.id===id).length>=d.max)return d.nom+' : '+d.max+' au plus à la fois.';
  if(x<X0+9||x>X1-9)return 'Hors du champ de bataille.';if(y<NORD)return 'Trop près de la ligne ennemie.';if(y>YF-14)return 'Les unités restent devant la tranchée.';
  if(mission.type==='convoi'&&Math.abs(y-routeC(x))<15)return 'La route doit rester libre.';
  if(mission.type==='fort'&&mission.id!=='fort'&&Math.hypot(x-FX,y-FY)<26)return 'Laisse la place au drapeau.';
  if(eauAt(x,y)>(d.roues?.4:.75)&&!ponts.some(p=>p.vif&&Math.abs(p.x-x)<15&&Math.abs(p.y-y)<p.demi))return 'L’eau est trop profonde.';if(mAt(x,y)===PIERRE&&hAt(x,y)>.8)return 'Un mur occupe la place.';
  if(decor.some(q=>q.lourd&&Math.hypot(q.x-x,q.y-y)<18))return 'Un obstacle occupe la place.';
  if(defs.some(q=>q!==moi&&(DEFENSES[q.id].mobile?Math.hypot(q.ox-x,q.oy-y)<(d.ecart+DEFENSES[q.id].ecart)*.8:q.id!=='fougasse'&&Math.hypot(q.x-x,q.y-y)<d.ecart+9)))return 'Une autre unité occupe la place.';
  return ''}
function sortir(id,x,y){                         // l'unité sort de la tranchée, ou du fort, et rejoint son poste
  const f=mission.type==='fort',o={k:idDef++,id,x:f?FX+(x<FX?-9:9):clamp(x,X0+14,X1-14),y:f?FY:YF-9,ox:x,oy:y,va:1,vieux:1,cap:-PI/2,p:0,niv:MODS.niv[id]||0,base:MODS.niv[id]||0,spe:-1,a:-PI/2,cd:.6,tc:0,tm:0,gr:1,gaz:0,pv:0,mal:0,rec:0,cible:null,face:null};o.pv=st(o).pv;defs.push(o);S.sifflet();ui.maj();return ''}
function ordonner(d,x,y){const r=refusOrdre(d.id,x,y,d);if(r)return r;d.ox=x;d.oy=y;d.va=1;d.vieux=1;d.face=null;S.ordre();ui.maj();return ''}
let fluxTour=0;                                  // un seul champ recalculé par pas
function marcher(d,dt,c,s){
  if(d.va&&(d.vieux||!d.flux)&&fluxTour!==T){fluxTour=T;d.vieux=0;d.flux=d.flux||new Float32Array(GW*GH);etendre(c.roues?coutC:coutP,d.flux,[gAt(d.ox,d.oy)])}
  d.tm-=dt;d.prises=0;
  if(!d.va&&c.bloque){                           // au contact : il retient ceux qui passent, et la section va à leur rencontre
    const R=c.ecrase?21:14;for(const e of ennemis){if(e.mort||d.prises>=(s.n4.retient||c.bloque))continue;if(e.t==='cavalier'&&!c.ecrase||ENNEMIS[e.t].geant||ENNEMIS[e.t].lourd&&!c.ecrase)continue;if(dst(e,d)<R+(ENNEMIS[e.t].r||0)){e.tenu=.25;d.prises++}}
    if(!c.ecrase&&d.tm<0){d.tm=.25;d.face=null;let q=s.appris?84:52;for(const e of ennemis){if(e.mort||ENNEMIS[e.t].lourd||e.t==='cavalier')continue;const l=dst(e,d);if(l<q&&Math.hypot(e.x-d.ox,e.y-d.oy)<(s.appris?78:46)){q=l;d.face=e}}}}
  if(d.face&&d.face.mort)d.face=null;
  let tx=d.ox,ty=d.oy,pres=1;const reste=Math.hypot(tx-d.x,ty-d.y);d.m=0;
  if(d.va){if(reste<2.5){d.va=0;ui.maj();return}if(reste>13){if(!d.flux)return;pres=0;const k=suivant(d.x,d.y,d.flux,0);tx=(k%GW)*8+4;ty=(k/GW|0)*8+4}}
  else if(d.face){tx=d.face.x;ty=d.face.y;if(dst(d.face,d)<10){d.cap=Math.atan2(ty-d.y,tx-d.x);return}}
  else if(reste<2.5){if(c.ecrase&&d.cible){const da=Math.atan2(Math.sin(d.a-d.cap),Math.cos(d.a-d.cap));d.cap+=clamp(da,-dt*.7,dt*.7)}return}
  const but=Math.atan2(ty-d.y,tx-d.x),da=Math.atan2(Math.sin(but-d.cap),Math.cos(but-d.cap)),tour=c.ecrase?1.5:c.roues?3.4:8;d.cap+=clamp(da,-dt*tour,dt*tour);
  const h=hAt(d.x,d.y),eau=eauAt(d.x,d.y),m=Math.max(0,hAt(d.x+Math.cos(d.cap)*4,d.y+Math.sin(d.cap)*4)-h),bois=mAt(d.x,d.y)===BOIS,boue=bois?0:mud[cAt(d.x,d.y)]*fr().glu;
  const planche=mAt(d.x,d.y)===BOIS,frein=fr().sable&&c.roues&&!planche?(c.ecrase?.7:.5):1;let v=frein*s.v*(s.appris&&!c.roues&&d.face?1.7:1)/(1+m*(mAt(d.x,d.y)===PIERRE?2.4:.8))*(c.roues?1/(1+c.roues*boue)*(h<-.4?.6:1)*(eau>.5?.4:1):(1-boue*.8)*(eau>.6?.45:eau>.15?.75:1));
  if(c.roues&&!pres&&Math.abs(da)>.9)v*=.3;v=Math.max(v,3);const dir=pres?but:d.cap,pas=pres?Math.min(v*dt,Math.hypot(tx-d.x,ty-d.y)):v*dt;
  d.x=clamp(d.x+Math.cos(dir)*pas,X0+6,X1-6);d.y+=Math.sin(dir)*pas;d.p+=pas/(c.roues?3:4.6);d.m=1;if(!d.cible&&!c.roues)d.a=d.cap;
  if(s.n4.belier)for(const e of ennemis)if(!e.mort&&!ENNEMIS[e.t].lourd&&dst(e,d)<17&&!(e.sonne>0)){toucher(e,s.n4.belier);if(!e.mort)e.sonne=1.2;fx.push({n:'impact',x:e.x,y:e.y,t:0,v:12,k:3})}
  if(c.ecrase){for(const t of[...arbres])if(dst(t,d)<14)tomber(t,d.cap);for(const e of ennemis)if(!ENNEMIS[e.t].lourd&&dst(e,d)<11)toucher(e,30*dt)}}
function ameliorer(d,spe=0){const p=suite(d);if(!p)return d.niv===2&&quatre_(d)?'Une seule de chaque sorte au niveau 4.':prixNiveau(d.id,d.niv)?'Ce niveau arrive plus tard.':'Déjà au plus haut niveau.';if(argent<p)return 'Il manque '+(p-argent)+' caisses.';const k=d.pv/st(d).pv;argent-=p;d.niv++;d.trav=T;if(d.niv===2)d.spe=spe;d.pv=st(d).pv*Math.max(k,.6);if(d.id==='sapeurs'&&(d.niv===1||st(d).n4.mines))minerAutour(d);S.niveau();ui.maj();return ''}
function demonter(d){argent+=valeurReprise(d.id,d.niv,d.pv/st(d).pv,d.base||0);defs.splice(defs.indexOf(d),1);if(!DEFENSES[d.id].mobile)fluxSale=true;S.pelle();ui.maj()}
const zDe=(id,x,y)=>hAt(x,y)+DEFENSES[id].z;
const relever=(r,x,y)=>(fr().clarte||1)*r*(1+clamp(hAt(x,y),-.6,1.6)*.12);   // une hauteur porte plus loin
const ABRI=.6;                                   // ce qu'un rond creux laisse passer des coups
const porteeDe=d=>relever(st(d).r,d.x,d.y);
/* ---------- vagues ---------- */
function lancerVague(){
  if(etat!=='jeu'||phase!=='prep')return false;if(compte>0&&vague>0){const p=avance(compte);if(p){argent+=p;ui.maj()}}
  if(fr().brasier)incendie(6);vague++;passesV=stats.passes;moralV=moral;phase='vague';compte=-1;tVague=0;file=[];const f=fr();
  for(const g of prochaine)for(let i=0;i<g.n;i++)file.push({t:g.t,c:g.c||0,r:voies?routesDe(g)[(i+vague)%routesDe(g).length]:undefined,f:mission.usine&&!ENNEMIS[g.t].geant?fourDe(g):-1,...depart(g,rnd(-16,16)-(i%3-1)*6),d:g.d+i*.42+rnd(.3)});
  if(hero){hero.reste=xpVague(mission.vagues,mission.av);hero.pas=hero.reste/Math.max(1,file.length)}
  if(mission.type==='convoi')for(let i=0,s=vague%2;i<nbCamions(cran(vague));i++)fileC.push({s,d:7+i*5});
  departs=[];for(const g of prochaine){const k=g.s||0;departs[k]=Math.min(departs[k]??1e9,g.d)}departs=departs.filter(d=>d!==undefined);departs[0]=0;
  file.sort((a,b)=>b.d-a.d);const e=evenement(vague);evVague=e&&e!=='gaz'?{n:e,t:(departs[1]!==undefined?departs[1]-3:0)+rnd(6,9)}   /* après le départ du deuxième assaut, pour ne pas couvrir son annonce */:null;S.sifflet();ui.maj();return true}
// La première vague ne change pas ; ensuite chaque vague est plus coriace de « dure », réglé par mission. Les blindés, déjà épais, n'en profitent pas.
const pvVague=t=>pvEnnemi(t,ENNEMIS[t].geant?1:rang(vague))*difD().pv*(ENNEMIS[t].geant&&mission.geant?.[dif]||1)*(ENNEMIS[t].lourd?1:1+(mission.dure||0)*difD().dure*(cran(vague)-1));
function naitre(q){const c=ENNEMIS[q.t];ennemis.push({t:q.t,r:q.r,x:q.x,y:q.r!==undefined||q.c||q.f>=0?q.y:rnd(14,34),a:q.r!==undefined?q.a:q.c===1?0:q.c===2?PI:PI/2,p:rnd(4),pv:pvVague(q.t),max:pvVague(q.t),c:0,k:rnd(),cd:rnd(1,2),vu:0,ne:T})}
function finVague(){
  phase='prep';if(hero){hero.actif=-99;gagnerXp(hero.reste)}const s=Math.round(solde(rang(vague))*difD().solde*foulee());argent+=s;const aide=renfort(moralV-moral);argent+=aide;peur.forEach((v,i)=>peur[i]=v*.5);
  if(bon('colis')&&stats.passes===passesV)moral=Math.min(moralMax,moral+bon('colis'));
  if(hero&&hero.id==='infirmiere'&&!hero.blesse)moral=Math.min(moralMax,moral+1);
  if(vague>=mission.vagues){etat='fini';ui.fin(true);return}
  if(mission.usine&&vague<mission.vagues-1&&fours.every(f=>f.mort))vague=mission.vagues-1;
  appelerHeros();prochaine=composerVague(vague+1);if(MODS.nuit)for(const d of defs)if(!DEFENSES[d.id].trait){const m=st(d).pv;if(d.pv<m){d.pv=Math.min(m,d.pv+m*MODS.nuit);d.trav=T}}for(const d of[...defs])if(d.id==='sapeurs'&&d.niv>0)minerAutour(d);compte=lecon()?-1:35;ui.bandeau('Vague '+vague+' repoussée',aide?'+'+(s+aide)+' caisses, dont '+aide+' de secours.':'+'+s+' caisses.');fluxSale=true;const n=DEBLOCAGES.filter(d=>d.m===gagnees&&d.v===vague+1);if(n.length)ui.neuf(n);ui.sauver();ui.maj()}
/* ---------- ponts et camions ---------- */
// Les ponts (0.39.0, demande de Jérôme) : plus de charge à poser. Tout ce qui tombe dessus les use, balles comprises ; celui du milieu tient toujours, sinon plus personne ne passe.
// Un pont tombé devient un pont militaire de bois, que l'ennemi construit pendant la vague (refait : de 0 à 1), et qui peut tomber à son tour.
const solide=p=>p===ponts[ponts.length>>1],pvPont=p=>p.bois?PONT.bois:PONT.pv,surPont=(p,x,y,r=0)=>p.vif&&Math.abs(x-p.x)<14+r&&Math.abs(y-p.y)<p.demi;
function userPont(x,y,R,deg){for(const p of ponts)if(!solide(p)&&surPont(p,x,y,R*.6)){p.pv=Math.min(p.pv??PONT.pv,pvPont(p))-deg;p.mal=.15;if(p.pv<=0)p.tombe=1}}
function sauterPont(p){p.vif=0;p.tombe=0;p.pv=0;p.refait=0;const d=p.demi-8;for(const j of[-d*.7,0,d*.7])boum(p.x,p.y+j,13,80,true);for(let j=-d;j<=d;j++)for(let i=-14;i<14;i++){const x=p.x+i|0,y=p.y+j|0;if(inb(x,y)){const k=y*W+x;H[k]=Math.min(H[k],-1.55+N[k]*.2);M[k]=BOUE;const c=cAt(x,y);if(!gel)wat[c]=Math.max(wat[c],1)}}touche(p.x-16,p.y-d-2,p.x+16,p.y+d+2);for(let i=0;i<5;i++)decor.push({n:'debris',pont:1,x:p.x+rnd(-22,22),y:p.y+rnd(-1,1)*(p.demi+6),i:alea()*8|0});ui.maj()}
function rebatir(p){p.vif=1;p.bois=1;p.refait=0;p.pv=PONT.bois;const d=p.demi;for(let j=-d-14;j<=d+14;j++)for(let i=-12;i<12;i++){const x=p.x+i|0,y=p.y+j|0;if(!inb(x,y))continue;const k=y*W+x;H[k]=Math.abs(j)<d?.36:Math.max(H[k],.2);if(Math.abs(j)<d+4)M[k]=BOIS}decor=decor.filter(q=>!q.pont||Math.abs(q.x-p.x)>16||Math.abs(q.y-p.y)>d+16);touche(p.x-16,p.y-d-16,p.x+16,p.y+d+16);S.pelle();ui.maj()}
function pontsTick(dt){for(const p of ponts){if(p.mal>0)p.mal-=dt;if(p.vif){if(p.tombe)sauterPont(p)}else if(phase==='vague'&&ennemis.length&&(p.refait=(p.refait||0)+dt/PONT.chantier)>=1)rebatir(p)}}
function camionTick(c,dt){c.mal-=dt;c.x+=c.s*CAMION.v*dt*(hAt(c.x,routeC(c.x))<-.3?.5:1);c.y=routeC(c.x);c.a=Math.atan2(routeC(c.x+c.s*4)-c.y,c.s*4);if(c.s>0?c.x>X1+90:c.x<X0-90){c.fini=1;argent+=CAMION.prime;stats.camions=(stats.camions||0)+1;S.prend();ui.maj();ui.maj()}}
// Dernier sursaut : quand le moral tombe bas pour la première fois, les hommes sortent de la tranchée et chargent à la baïonnette.
// Sans lui, une vague passait de vingt cœurs à zéro d'un coup, sans que le joueur puisse réagir.
// Refait en 0.42.0 (Jérôme : l'ennemi disparaissait avant la tranchée et nos soldats apparaissaient au hasard) : un rayon invisible tuait, et un rideau d'hommes défilait sur toute la largeur. Maintenant chaque homme sort en face d'un ennemi, court sur lui, le frappe, puis rentre.
const CHARGE={seuil:8,loin:125,vite:125,grimpe:.32,frappe:.4,max:26,min:9,garde:3};
let charge=null,chargee=0,entres=[];           // la charge en cours ; déjà faite dans cette mission ; entres : ennemis qui sautent dans la tranchée (dessin seul)
const loinDuBut=(x,y)=>mission.type==='fort'?Math.hypot(x-FX,y-FY):mission.type==='convoi'?Math.abs(routeC(x)-y):YF-y;
// D'où l'on sort pour aller vers (x,y) : la porte du fort, le bord de la route, ou la tranchée juste en face
function sortieVers(x,y,ec){if(mission.type==='fort'){const a=Math.atan2(y-FY,x-FX)+ec*.02;return[FX+Math.cos(a)*15,FY+Math.sin(a)*15]}const X=clamp(x+ec,X0+12,X1-12);return[X,mission.type==='convoi'?routeC(X)+(y<routeC(X)?-4:4):yTr(X)-2]}
function sonnerCharge(){let loin=1e9;for(const e of ennemis)if(!e.mort&&!ENNEMIS[e.t].geant)loin=Math.min(loin,loinDuBut(e.x,e.y)+45);loin=clamp(loin,CHARGE.loin,240);   // personne au contact : on va chercher les plus proches
  const c=ennemis.filter(e=>!e.mort&&!ENNEMIS[e.t].geant&&loinDuBut(e.x,e.y)<loin).sort((a,b)=>loinDuBut(a.x,a.y)-loinDuBut(b.x,b.y)),h=[],o=c[0]||[...ennemis].sort((a,b)=>loinDuBut(a.x,a.y)-loinDuBut(b.x,b.y))[0]||{x:W/2,y:YF-60};
  const un=(e,x,y)=>{const i=h.length,[a,b]=sortieVers(x,y,((i*7)%5-2)*7);h.push({x:a,y:b,hx:a,hy:b,e,vx:x,vy:y,d:(i%6)*.07,etat:0,t:0,p:0,a:Math.atan2(y-b,x-a),k:(i*.618)%1})};
  for(const e of c)for(let i=0;i<(ENNEMIS[e.t].lourd?3:1)&&h.length<CHARGE.max;i++)un(e,e.x,e.y);
  while(h.length<CHARGE.min){const i=h.length,[a,b]=sortieVers(o.x,o.y,((i%5)-2)*13);un(null,a+(o.x-a)*.2+((i*37)%30-15),mission.type==='fort'?FY+(o.y-FY)*.8:b-(b<o.y?-1:1)*(44+(i*23)%30))}
  charge={t:0,h,loin};S.sifflet();ui.bandeau('Baïonnette au canon !','Tes hommes chargent, une seule fois.')}
// Le prochain ennemi : le plus proche de l'homme, encore près de nos lignes, et que personne d'autre ne vise si possible ; trois coups au plus sur un blindé
function proieDe(h){let m=null,q=1e9;for(const e of ennemis){const c=ENNEMIS[e.t];if(e.mort||c.geant||(e.coups||0)>=3||loinDuBut(e.x,e.y)>charge.loin*1.15)continue;const l=dst(e,h)+(!c.lourd&&charge.h.some(o=>o!==h&&o.e===e&&o.etat<3)?70:0);if(l<q){q=l;m=e}}return q<150?m:null}
function charger(dt){charge.t+=dt;const pas=(h,x,y,v)=>{const l=Math.hypot(x-h.x,y-h.y),q=Math.min(l,v*dt);if(l>.1){h.a=Math.atan2(y-h.y,x-h.x);h.x+=(x-h.x)/l*q;h.y+=(y-h.y)/l*q}h.p+=q/5;return l-q};
  for(const h of charge.h){if((h.d-=dt)>0)continue;h.t+=dt;const e=h.e;if(e&&!e.mort&&h.etat<3&&dst(e,h)<34)e.tenu=Math.max(e.tenu||0,.15);   // surpris, il s'arrête et fait face
    if(h.etat===0){if(h.t>CHARGE.grimpe){h.etat=1;h.t=0}}
    else if(h.etat===1){if(e?e.mort||(e.coups||0)>=3:h.t>.5&&proieDe(h)){h.e=proieDe(h);if(!h.e){h.etat=3;h.t=0}continue}
      if(!e){if(pas(h,h.vx,h.vy,CHARGE.vite)<1&&h.t>1.1){h.etat=3;h.t=0}continue}
      if(pas(h,e.x,e.y,CHARGE.vite)<(ENNEMIS[e.t].r||3)+6){h.etat=2;h.t=0;h.fait=0;h.a=Math.atan2(e.y-h.y,e.x-h.x)}else if(h.t>3){h.etat=3;h.t=0}}
    else if(h.etat===2){if(e&&!e.mort)e.tenu=Math.max(e.tenu||0,.2);if(!h.fait&&h.t>.16){h.fait=1;if(e&&!e.mort){const c=ENNEMIS[e.t];e.marque=0;e.coups=(e.coups||0)+1;toucher(e,c.lourd?e.max*.17:1e5);fx.push({n:'impact',x:e.x,y:e.y,t:0,v:12,k:3})}}
      if(h.t>CHARGE.frappe){h.e=proieDe(h);h.etat=h.e?1:3;h.t=0}}
    else if(h.etat===3){if(pas(h,h.hx,h.hy,CHARGE.vite*.72)<1){h.etat=4;h.t=0}}
    else if(h.t>.3)h.fini=1}
  charge.h=charge.h.filter(h=>!h.fini);if(!charge.h.length||charge.t>9)charge=null}
function perdreMoral(n){if(charge&&charge.t<CHARGE.garde)return;moral=Math.max(0,moral-n);S.alerte();ui.maj();if(moral<=0&&etat==='jeu'){etat='fini';ui.fin(false)}else if(moral<=CHARGE.seuil&&!chargee&&phase==='vague'){chargee=1;sonnerCharge()}}
function toucherFour(f,deg,perce){if(f.mort)return;f.pv-=perce?deg*1.4:degatsRecus(deg,ENNEMIS.fourneau.armure);f.mal=.12;if(f.pv>0)return;f.mort=1;f.pv=0;argent+=ENNEMIS.fourneau.prime;file=file.filter(q=>q.f!==f.s);stats.fours=(stats.fours||0)+1;
  for(let i=0;i<9;i++)fx.push({n:'explosion',x:f.x+rnd(-26,26),y:f.y+rnd(-22,16),t:-i*.7,v:10,k:8,R:14});feux.push({x:f.x-12,y:f.y+8,t:26,s:1},{x:f.x+14,y:f.y+4,t:20,s:2});secousse=8;S.boum(16,f.x,f.y);const n=fours.filter(q=>q.mort).length;ui.bandeau('Fourneau détruit !',n<3?n+' sur 3. Encore '+(3-n)+'.':'Plus un robot ! Mais le Colosse se réveille…');ui.maj()}
function boum(x,y,R,deg,ami,perce,pied){                    // ami : un tir français épargne les Français
  if(ami)for(const f of fours){const q=Math.hypot(f.x-x,f.y-y)-20;if(q<R*1.4)toucherFour(f,deg*(q<R*.4?1:.6),perce)}
  const mouille=eauAt(x,y)>.12;bombarder(x,y,R);ebranler(x,y);userPont(x,y,R,deg);if(mouille)fx.push({n:'gerbe',x,y,t:0,v:10,k:5});
  fx.push({n:'explosion',x,y,t:mouille?1.5:R<10?1:0,v:14,k:8,R});eclairs.push({x,y,r:R*7,t:.3});for(let i=0;i<3;i++)fumees.push({n:'fumee',x:x+rnd(-R,R),y:y+rnd(-R,R),t:-i*.12,d:rnd(2,4)});
  
  if(!mission.neige)decor=decor.filter(d=>{const q=Math.hypot(d.x-x,d.y-y);if(d.anime||d.fixe)return true;if(d.lourd){if(q<R*.8){cratere(d.x,d.y,9,.4);return false}return true}return q>R*.8});
  if(!mission.neige)for(const t of[...arbres]){const q=Math.hypot(t.x-x,t.y-y);if(q>=R+14||t.feu||t.tombe)continue;const pres=q<R*.8;   // un obus allume l'arbre ; sous la pluie, ou déjà noirci, il le couche
    if(!t.brule&&pluieF<.5&&rnd()<(pres?.85:.5))t.feu=rnd(9,17);else if(pres||rnd()<.3)tomber(t,Math.atan2(t.y-y,t.x-x))}
  for(const e of ennemis){const q=Math.hypot(e.x-x,e.y-y)-(ENNEMIS[e.t].r||3);if(q<R*1.6){const abri=e.c>0&&hAt(e.x,e.y)<-.4?.55:1;toucher(e,deg*(q<R*.5?1:1-(q-R*.5)/(R*1.1)*.75)*abri*(ami?1:.6)*(pied?contre(e,pied):1),perce);if(!ENNEMIS[e.t].lourd&&rnd()<.6)e.c=Math.max(e.c,rnd(.5,1.5))}}
  if(!ami)for(const d of defs){const q=Math.hypot(d.x-x,d.y-y);if(q<R*1.7)blesserDef(d,deg*(1-q/(R*2.2))*(fr().beton&&Math.abs(d.x-FX)<FL&&Math.abs(d.y-FY)<FH?.5:1))}
  if(fr().poussiere)craie=Math.min(.45,craie+R*.007);
  if(!ami)for(const c of camions){const q=Math.hypot(c.x-x,c.y-y);if(q<R*1.7)blesserDef(c,deg*(1-q/(R*2.2)))}
  secousse=Math.max(secousse,clamp(R*.25-1,0,5));S.boum(R,x,y)}
// Un arbre soufflé, écrasé ou consumé (toujours plutôt de côté à l'écran, sinon on ne lit pas sa chute) bascule pendant CHUTE_A secondes ; ensuite seulement son tronc devient du relief
const CHUTE_A=1.3;function tomber(t,a){if(t.tombe)return;t.tombe=CHUTE_A;t.vers=Math.abs(Math.cos(a))>.5?(Math.sin(a)<0?-1:1)*(Math.cos(a)>0?PI/3:PI*2/3):a;S.arbre(t.x,t.y)}
function abattre(t){const a=t.vers;abattus.push({t,x:t.x,y:t.y,a,ne:T});if(abattus.length>14)abattus.shift();for(let i=1;i<3;i++)fumees.push({n:'fumee',x:t.x+Math.cos(a)*i*17,y:t.y+Math.sin(a)*i*17,t:0,d:rnd(.6,1)});arbres.splice(arbres.indexOf(t),1);const L=rnd(28,36);tronc(t.x,t.y,a,L,3,t.feu||t.brule?BRULE:ECORCE);decor.unshift({n:'souche',x:t.x,y:t.y,i:alea()*2|0});if(t.feu)for(let i=0;i<2;i++)feux.push({x:t.x+Math.cos(a)*L*(.3+i*.4),y:t.y+Math.sin(a)*L*(.3+i*.4),t:rnd(6,14),s:rnd(6)});feuillage()}
// Un tiers de vie en moins, une phase de plus : 0 intact, 1 troué, 2 en morceaux
const phaseDe=e=>e.pv>e.max*2/3?0:e.pv>e.max/3?1:2;
function toucher(e,deg,perce){if(e.t==='fourneau')return toucherFour(e,deg,perce);if(e.mort)return;const c=ENNEMIS[e.t];if(e.marque>0)deg*=1.25;if(c.lourd)deg*=1+bon('chasse');e.pv-=perce&&c.armure?deg*1.4:degatsRecus(deg,c.armure);e.mal=.12;if(c.geant&&e.pv>0&&phaseDe(e)>(e.phase||0)){e.phase=phaseDe(e);for(let i=0;i<3;i++)fx.push({n:'explosion',x:e.x+(i-1)*c.r*.4,y:e.y+(i%2?-1:1)*c.r*.25,t:-i*1.6,v:10,k:8,R:9});secousse=5;S.boum(12,e.x,e.y);if(e.t==='colosse')ui.maj()}if(e.pv<=0){e.mort=1;{const p=c.prime*(1+bon('primes'))*(c.geant?1:foulee())*butin()+resteP;argent+=Math.floor(p+1e-9);resteP=p-Math.floor(p+1e-9)}tirsPrets=Math.max(0,tirsPrets-bon('fusees'));stats.tues++;if(hero)gagnerXp(Math.min(hero.reste,hero.pas));if(c.gaz&&!e.vide){lacherGaz(e.x,e.y,GAZ.casse);S.boum(4,e.x,e.y)}lacherColis(e);const g=gAt(e.x,e.y);peur[g]=Math.min(8,peur[g]+.8);if(c.lourd){fx.push({n:'explosion',x:e.x,y:e.y,t:0,v:10,k:8});const r=c.r,m=EPAVES[e.t]?{n:'ep_'+e.t,x:e.x,y:e.y,i:dir8(e.a+PI/2),lourd:1,ne:T}:{n:'char',x:e.x,y:e.y,i:0,lourd:1};decor.push(m);bloc(e.x,e.y,Math.max(14,r*.8),Math.max(18,r*.8),1.5);touche(e.x-r-4,e.y-r-6,e.x+r+4,e.y+r+6);
      if(c.geant){for(let i=0;i<r/4;i++){const x=e.x+rnd(-r,r),y=e.y+rnd(-r,r);fx.push({n:'explosion',x,y,t:-i*.8,v:10,k:8});if(i%2&&!mission.neige)feux.push({x,y,t:rnd(10,18),s:i})}secousse=8;S.boum(16,e.x,e.y)}mission.neige?ui.bandeau('Splatch !','Le bonhomme géant s’écroule en un gros tas de neige.'):ui.bandeau(c.nom+' détruit','Son épave fait un mur.')}else if(mission.neige)morts.push({fin:T+4.2,n:'rire',x:e.x,y:e.y,i:e.k*9|0,ap:0});   // touché : il rit, et il rentre chez lui
    else if(c.machine){fx.push({n:'explosion',x:e.x,y:e.y,t:0,v:12,k:8,R:8});morts.push({fin:T+3.2,n:'piece',x:e.x+4,y:e.y+3,i:e.k*3|0,ap:0},{fin:T+3.2,n:'piece',x:e.x-5,y:e.y-2,i:(e.k*7|0)%3,ap:0})}else{const v=e.t==='cavalier';const o=((e.k*97|0)%3)*2+(Math.sin(e.a)>0?1:0),qui=/^e_/.test(c.sprite)?c.sprite:'de';fx.push({n:v?'cheval_chute':qui+'_chute',x:e.x,y:e.y,t:0,v:7,k:3,i:v?o*3:dir8(e.a+PI/2)*3});if(v)morts.push({fin:T+2.6,n:'uhlan_mort',x:e.x+7,y:e.y-9,i:e.k*8|0,ap:T+.42});morts.push({fin:T+2.6,n:v?'cheval':qui+'_mort',x:e.x,y:e.y,i:v?o:alea()*8|0,ap:T+.42});if(morts.length>200)morts.splice(0,40)}ui.maj()}}
// Une caisse bonus tombe de temps en temps d'un ennemi arrêté (demande de Jérôme) : il faut la toucher. Le compte des ennemis décide, pas le hasard : la même graine donne la même bataille.
let colis=[],colisN=0;
const colisTous=()=>dif==='facile'?COLIS.tous:COLIS.rare;
function lacherColis(e){if(!gagnees||++colisN%colisTous())return;const n=colisN/colisTous(),q=mission.type==='fort'?8:0;colis.push({x:clamp(e.x,X0+16+q,X1-16-q),y:clamp(e.y,90,YF-40),t:0,v:Math.round((COLIS.base+COLIS.vague*vague)*butin()),c:n%COLIS.coeur===0?1:0})}
const colisSous=(x,y,r=COLIS.rayon)=>{let b=null;for(const c of colis){const d=Math.hypot(c.x-x,c.y-y);if(!c.pris&&d<r){r=d;b=c}}return b};
function ramasser(c){if(!c||c.pris)return false;c.pris=T||1e-3;if(c.c&&moral<moralMax)moral++;else{c.c=0;argent+=c.v}stats.colis=(stats.colis||0)+1;S.caisse();ui.maj();return true}
function colisTick(dt){for(const c of colis)if(!c.pris)c.t+=dt;if(colis.length)colis=colis.filter(c=>c.pris?T-c.pris<1.1:c.t<COLIS.duree)}
const sauver_=d=>{if(bon('sauve'))argent+=Math.round(investi(d.id,d.niv||0,d.base||0)*bon('sauve'))};
// Une défense vient de tomber : le dessin montre où (jamais relu par la simulation, jamais sauvé)
function sauvetage(d){const q=defs.find(q=>q!==d&&q.id==='sapeurs'&&q.sauve!==vague&&st(q).n4.sauve&&dst(q,d)<st(q).r);if(!q)return false;q.sauve=vague;d.pv=st(d).pv*st(q).n4.sauve;d.trav=T;S.elan();ui.maj();return true}   // l'usine des sapeurs : une défense par vague ne tombe pas
function perdue(d){if(DEFENSES[d.id].trait)return;tombees=[...tombees.slice(-7),{id:d.id,x:d.ox??d.x,y:d.oy??d.y,niv:d.niv||0,base:d.base||0,spe:d.spe}];pertes=pertes.filter(p=>Math.hypot(p.x-d.x,p.y-d.y)>12);pertes.push({id:d.id,x:d.x,y:d.y,a:d.a,k:d.k,t:T});S.alerte()}
function blesserDef(d,deg){if(d.pv<=0)return;if(d.lieu==='creux')deg*=ABRI;const c=DEFENSES[d.id],av=d.pv;d.pv-=c&&c.armure?degatsRecus(deg,c.armure):deg;d.mal=.15;if(d.pv<=0&&c&&!c.trait&&!c.heros&&sauvetage(d))return;
  if(d.id==='section'){const m=st(d).pv,n=debouts(av,m)-(d.pv>0?debouts(d.pv,m):0);for(let i=0;i<n;i++)morts.push({fin:T+2.6,n:(fr().tenue||'fr')+'_mort',x:d.x+(i%2?6:-5),y:d.y+(i>1?6:-4),i:(d.k*3+morts.length)%8,ap:0})}
  if(c&&c.heros){if(d.pv<=0){defs.splice(defs.indexOf(d),1);hero.blesse=1;S.alerte();ui.maj();ui.maj()}return}
  if(c&&c.mobile&&d.pv<=0){sauver_(d);perdue(d);defs.splice(defs.indexOf(d),1);stats.perdues++;if(c.roues){fx.push({n:'explosion',x:d.x,y:d.y,t:0,v:11,k:8});feux.push({x:d.x,y:d.y,t:9,s:2});for(let i=0;i<5;i++)decor.push({n:'debris',x:d.x+rnd(-10,10),y:d.y+rnd(-10,10),i:alea()*8|0});S.boum(10,d.x,d.y)}ui.maj();return}
  if(d.camion){if(d.pv<=0){d.fini=1;fx.push({n:'explosion',x:d.x,y:d.y,t:0,v:11,k:8});feux.push({x:d.x,y:d.y,t:8,s:1});ui.maj();perdreMoral(CAMION.moral)}return}if(d.pv<=0){sauver_(d);perdue(d);defs.splice(defs.indexOf(d),1);stats.perdues++;fluxSale=true;for(let i=0;i<5;i++)fumees.push({n:'vapeur',x:d.x+rnd(-8,8),y:d.y+rnd(-8,8),t:0,d:rnd(3,6)});for(let i=0;i<3;i++)decor.push({n:'debris',x:d.x+rnd(-9,9),y:d.y+rnd(-9,9),i:alea()*8|0});if(!DEFENSES[d.id].trait)ui.maj();ui.maj()}}
function tirer(x,y,R,deg,ami,vol=1.5,o,perce=0,plus,pied){obus.push({pied,x,y,R,deg,ami,perce,t:vol,d:vol,o,plus});if(!ami||vol>1)S.siffle(x,y)}
/* ---------- défenses ---------- */
const ecartA=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// Une pièce a du poids : elle s'ébranle, tourne à sa vitesse, puis freine en arrivant. Rend l'écart qui reste.
function pivoter(d,but,dt,tour){const da=ecartA(but,d.a),v=clamp(da*4,-tour,tour),ac=tour*4*dt;d.w=clamp(v,(d.w||0)-ac,(d.w||0)+ac);d.a+=d.w*dt;return Math.abs(da)}
// Personne à portée : la pièce se tourne d'elle-même vers l'ennemi le plus proche, puis revient face au front quand il n'y a plus personne (0.32.1, demande de Jérôme : plus de bouton pour la tourner)
function versQui(d){let m=null,q=1e9;for(const e of ennemis)if(!e.mort){const l=dst(e,d);if(l<q){q=l;m=e}}return m?Math.atan2(m.y-d.y,m.x-d.x):orientDe(d.x,d.y)}
// Niveau 4 : les autres cibles, les plus proches qu'on voit ; ce que font les gros obus en tombant ; ce qui revient toutes les quelques secondes
function autres(d,s,e,n){const r=relever(s.r,d.x,d.y),z=zDe(d.id,d.x,d.y),l=[];for(const o of ennemis){const q=dst(o,d);if(o!==e&&!o.mort&&q<porteeVue(r,obscur,o.vu>0||q<60))l.push([q,o])}l.sort((a,b)=>a[0]-b[0]);const k=[];for(let i=0;i<l.length&&i<9&&k.length<n;i++){const o=l[i][1];if(vue(d.x,d.y,z,o.x,o.y,hAt(o.x,o.y)+(ENNEMIS[o.t].r?2:1.2)))k.push(o)}return k}
function secouer(o){for(const e of ennemis){const c=ENNEMIS[e.t],l=dst(e,o);if(e.mort||c.geant||l>o.R*1.9)continue;if(o.plus.sonne)e.sonne=Math.max(e.sonne||0,o.plus.sonne*(c.lourd?.5:1));if(o.plus.souffle&&!c.lourd){const a=Math.atan2(e.y-o.y,e.x-o.x);e.x=clamp(e.x+Math.cos(a)*o.plus.souffle,X0+3,X1-3);e.y=clamp(e.y+Math.sin(a)*o.plus.souffle,20,YF-20);e.c=Math.max(e.c,.8)}}}
function quatrieme(d,s,e,dt){const n=s.n4,k=n.or||n.orgue||n.eclair;if(!k||(d.t4=(d.t4??2)-dt)>0)return;d.t4=k;d.lance=T;
  if(n.or){const o=[e,...autres(d,s,e,8)].sort((a,b)=>b.pv-a.pv)[0];balles.push({x0:d.x,y0:d.y-3,x:o.x,y:o.y,t:.4,or:1});fx.push({n:'impact',x:o.x,y:o.y,t:0,v:8,k:3});eclairs.push({x:d.x,y:d.y,r:46,t:.15});toucher(o,s.deg*7,1);S.canon(d.x,d.y)}
  if(n.orgue)for(let i=0;i<6;i++)tirer(e.x+rnd(-26,26),e.y+rnd(-26,26),s.R,s.deg*.6,true,1.1+i*.14,{x:d.x,y:d.y,n:'bombe'});
  if(n.eclair){eclairs.push({x:d.x,y:d.y,r:s.r,t:.3});for(const o of ennemis)if(!o.mort&&!ENNEMIS[o.t].geant&&dst(o,d)<s.r&&Math.abs(ecartA(Math.atan2(o.y-d.y,o.x-d.x),d.a))<s.large)o.sonne=Math.max(o.sonne||0,ENNEMIS[o.t].lourd?.7:1.5);S.elan()}}
function defenseTick(d,dt){
  if(d.neige>0){d.neige-=dt;d.cible=null;return}if(d.trempe>0)d.trempe-=dt;   // ensevelie par l'avalanche ; les pieds dans la crue
  const c=DEFENSES[d.id],s=st(d);d.mal-=dt;d.rec=Math.max(0,d.rec-dt*5);d.gaz=Math.max(0,d.gaz-dt);
  if(phase==='prep'&&d.pv<s.pv)d.pv=Math.min(s.pv,d.pv+s.pv*dt*.05);else if(phase!=='prep'&&d.pv<s.pv&&bon('soin'))d.pv=Math.min(s.pv,d.pv+s.pv*dt*bon('soin'));
  if(c.mobile){if(hero&&hero.saut&&!hero.saut.boum&&c.heros)return;marcher(d,dt,c,s);if((d.id==='section'||c.heros)&&d.va){d.cible=null;return}}
  if(s.n4.releve&&phase!=='prep')d.pv=Math.min(s.pv,d.pv+s.pv*dt*s.n4.releve);
  if(c.repare){d.tc-=dt;if(d.tc<0){d.tc=.5;for(const q of defs)if(q!==d&&dst(q,d)<s.r){const m=st(q).pv;if(q.pv<m)q.pv=Math.min(m,q.pv+s.repare*.5)}}return}
  if(d.id==='fougasse'){for(const e of ennemis)if(Math.hypot(e.x-d.x,e.y-d.y)<(ENNEMIS[e.t].r||3)+5){defs.splice(defs.indexOf(d),1);boum(d.x,d.y,c.R,s.deg,true);fluxSale=true;return}return}
  if(d.id==='infirmiere'){for(const q of defs)if(q!==d&&!DEFENSES[q.id].trait&&dst(q,d)<c.r){const m=st(q).pv;if(q.pv<m)q.pv=Math.min(m,q.pv+m*dt*(.012+.003*hero.niv))}return}
  d.cd-=dt;d.tc-=dt;if(s.appris&&d.id==='schneider')caisseMitr(d,dt);
  if(d.tc<0||d.cible&&d.cible.mort){d.tc=.22;const n=viser(d,s);if(n!==d.cible){d.cible=n;d.neuf=1;d.mire=(c.rafale?.15:.35)/(1+bon('pivot'))}}
  const e=d.cible;if(!e){if((d.repos=(d.repos||0)-dt)<0){if(c.rafale)d.raf=0;pivoter(d,(c.mobile?d.cap:versQui(d))+(c.lampe?Math.sin(T*.4+d.k)*.5:0),dt,c.tour*.7)}return}
  d.repos=1.6;quatrieme(d,s,e,dt);
  if(s.appris&&d.id==='tirailleurs'&&!ENNEMIS[e.t].geant&&(d.gr=(d.gr??1.5)-dt)<0&&dst(d,e)<100){d.gr=5.5;tirer(e.x+rnd(-5,5),e.y+rnd(-5,5),8,17*NIVEAUX[d.niv].deg/1.45,true,.8,{x:d.x,y:d.y,n:'oeuf'})}
  if(s.gren&&(d.gr-=dt)<0){d.gr=3.2;d.lance=T;for(let i=1;i<(s.n4.gerbe||0);i++)tirer(e.x+rnd(-20,20),e.y+rnd(-20,20),8,15*NIVEAUX[d.niv].deg/2,true,.8+i*.12,{x:d.x,y:d.y,n:'oeuf'});tirer(e.x+rnd(-4,4),e.y+rnd(-4,4),8,15*NIVEAUX[d.niv].deg/2,true,.8,{x:d.x,y:d.y,n:'oeuf'})}
  const but=Math.atan2(e.y-d.y,e.x-d.x),reste=pivoter(d,but,dt,s.tour*(1+bon('pivot'))),juste=reste<(c.rafale?.3:.16);if(juste)d.mire=(d.mire||0)-dt;   // il aligne, prend sa visée, puis tire
  if(c.lampe||d.cd>0||!juste||d.mire>0)return;
  let att=s.cad;if(c.rafale&&(d.raf=(d.raf||0)+1)>=s.rafale){d.raf=0;att=s.pause}
  d.cd=att*(d.gaz>0||d.trempe>0?GAZ.ralenti:1)*rnd(.9,1.1)/(moral<=moralMax/2?1+bon('carre'):1)/elanDe(d);if(d.neuf){s.deg*=1+bon('premier');d.neuf=0}if(bon('seul')&&!defs.some(q=>q!==d&&!DEFENSES[q.id].trait&&dst(q,d)<70))s.deg*=1+bon('seul');d.rec=1;d.tire=T;
  if(c.courbe){const v=1.25,k=e.c>0||e.stop?0:v*.8*ENNEMIS[e.t].v*.7,tx=e.x+Math.cos(e.a)*k+rnd(-6,6),ty=e.y+Math.sin(e.a)*k+rnd(-6,6);tirer(tx,ty,s.R,s.deg*(s.appris?.7:1),true,v,{x:d.x,y:d.y,n:c.heros?'dynamite':'bombe'},0,s.n4.sonne&&s.n4);if(s.appris)tirer(tx+rnd(-13,13),ty+rnd(-13,13),s.R,s.deg*.7,true,v+.4,{x:d.x,y:d.y,n:'bombe'});S.fusee(d.x,d.y);return}
  if(c.R){const v=.1+dst(d,e)/900;tirer(e.x+Math.cos(e.a)*3+rnd(-3,3),e.y+Math.sin(e.a)*3+rnd(-3,3),s.R,s.deg,true,v,{x:d.x,y:d.y,droit:1,n:s.n4.souffle?'gros':'obus'},s.perce,s.n4.souffle&&s.n4,s.pied);
    for(const o of autres(d,s,e,(s.n4.cibles||1)-1))tirer(o.x+rnd(-3,3),o.y+rnd(-3,3),s.R,s.deg*.7,true,v+.12,{x:d.x,y:d.y,droit:1,n:'obus'},s.perce,0,s.pied);
    if(s.n4.ligne){const X=Math.cos(but),Y=Math.sin(but),L=s.r*1.15;balles.push({x0:d.x+X*20,y0:d.y+Y*20,x:d.x+X*L,y:d.y+Y*L,t:.4,or:1});for(const o of ennemis){const u=(o.x-d.x)*X+(o.y-d.y)*Y;if(o!==e&&!o.mort&&u>0&&u<L&&Math.abs((o.y-d.y)*X-(o.x-d.x)*Y)<9+(ENNEMIS[o.t].r||0)*.5)toucher(o,s.deg*.7*(s.pied?contre(o,s.pied):1),1)}}
    eclairs.push({x:d.x+Math.cos(d.a)*18,y:d.y+Math.sin(d.a)*18,r:40,t:.12});S.canon(d.x,d.y);return}
  if(c.poings){toucher(e,s.deg);if(s.n4.tonnerre){eclairs.push({x:e.x,y:e.y,r:s.n4.tonnerre*1.4,t:.12});for(const o of ennemis)if(o!==e&&!o.mort&&dst(o,d)<s.n4.tonnerre){toucher(o,s.deg*.6);if(!ENNEMIS[o.t].lourd)o.sonne=Math.max(o.sonne||0,.6);fx.push({n:'impact',x:o.x,y:o.y,t:0,v:12,k:3})}}if(d.id==='robot'&&s.appris&&!ENNEMIS[e.t].lourd)e.sonne=1;fx.push({n:'impact',x:e.x,y:e.y,t:0,v:12,k:3});S.fusil(d.x,d.y);return}
  const p=e.c>0?.42:fr().bles&&!ENNEMIS[e.t].lourd&&mAt(e.x,e.y)===HERBE?.62:.86,ok=rnd()<(d.id==='tireuse'?1:p),x=e.x+(ok?0:rnd(-9,9)),y=e.y+(ok?0:rnd(-9,9)),nh=d.id==='tirailleurs'?3:d.id==='section'?debouts(d.pv,s.pv):0,i=nh?(d.homme=((d.homme||0)+1)%nh):0;if(nh){(d.tirs=d.tirs||[])[i]=T}const mel=d.id==='section'&&dst(e,d)<18?1.6*s.melee:1;
  balles.push({x0:d.x+(i?(i===1?-7:7):0),y0:d.y-3,x,y,t:.07,n:c.rafale?'mitr':'fusil'});if(ponts.length)userPont(x,y,0,s.deg*PONT.balle);if(ok)toucher(e,s.deg*mel);else fx.push({n:'impact',x,y,t:0,v:12,k:3});
  for(const o of autres(d,s,e,(s.n4.cibles||1)-1)){balles.push({x0:d.x,y0:d.y-3,x:o.x,y:o.y,t:.07,n:c.rafale?'mitr':'fusil'});if(rnd()<p)toucher(o,s.deg*.7)}
  const mur=s.n4.mur||16;if(c.cloue)for(const q of ennemis)if((!q.elan||s.n4.mur)&&!(s.n4.mur?ENNEMIS[q.t].lourd||ENNEMIS[q.t].geant:ENNEMIS[q.t].armure)&&q.c<=0&&Math.abs(q.x-x)<mur&&Math.abs(q.y-y)<mur&&rnd()<s.cloue)q.c=rnd(.5,1.3);
  c.cloue?S.balle(d.x,d.y):S.fusil(d.x,d.y)}
// Char Schneider de niveau 2 : sa mitrailleuse de caisse vise seule l'homme le plus proche, par rafales de quatre
function caisseMitr(d,dt){if((d.mg=(d.mg||0)-dt)>0)return;let q=96,e=null;for(const o of ennemis)if(!o.mort&&!ENNEMIS[o.t].lourd&&dst(o,d)<q&&vue(d.x,d.y,zDe(d.id,d.x,d.y),o.x,o.y,hAt(o.x,o.y)+1.5)){q=dst(o,d);e=o}
  if(!e){d.mg=.3;return}d.mgn=((d.mgn||0)+1)%4;d.mg=d.mgn?.13:1.7;balles.push({x0:d.x,y0:d.y,x:e.x,y:e.y,t:.07,n:'mitr'});if(rnd()<.8)toucher(e,9);S.balle(d.x,d.y)}
// Sapeurs de niveau 2 : deux mines sur la route, près de leur abri, remplacées quand elles ont sauté
function minerAutour(d){const r=st(d).r,pres=()=>defs.filter(q=>q.id==='fougasse'&&dst(q,d)<r).length,l=[];for(const t of voies?[...voies.routes]:prochaine.flatMap(g=>trajetsDe({...g,t:0})))for(let i=0;i<t.length-1;i+=2){const q=Math.hypot(t[i]-d.x,t[i+1]-d.y);if(q<r&&q>24)l.push([t[i],t[i+1],Math.abs(q-r*.6)])}l.sort((a,b)=>a[2]-b[2]);const m=argent;argent=1e6;for(const[x,y]of l){if(pres()>=(st(d).n4.mines||2))break;if(!refusLieu('fougasse',x,y)&&!defs.some(q=>q.id==='fougasse'&&Math.hypot(q.x-x,q.y-y)<26))poser('fougasse',x,y)}argent=m}
// Le capitaine : ses voisins tirent plus vite, et toute la ligne pendant le Rassemblement
const elanDe=d=>elanCap(d)*(defs.some(q=>q!==d&&q.id==='projecteur'&&q.niv>2&&st(q).n4.alerte&&dst(q,d)<110)?NIVEAU4.projecteur[1].alerte:1);
function elanCap(d){if(!hero||hero.id!=='capitaine')return 1;if(hero.actif>T)return 1.7;const h=leHeros();return h&&h!==d&&dst(h,d)<HEROS.capitaine.r?1+auraHeros(hero.niv):1}
function viser(d,s){                             // le plus avancé qu'on voit vraiment
  const c=DEFENSES[d.id],r=relever(s.r,d.x,d.y),z=zDe(d.id,d.x,d.y);let l=[];
  for(const e of ennemis){if(e.mort)continue;const q=dst(e,d);if(q<(c.min||0)||q>(c.lampe?r:porteeVue(r,obscur,e.vu>0||q<60)))continue;let v=champE(e)[gAt(e.x,e.y)]+q*.05;if(c.R&&!c.courbe&&(ENNEMIS[e.t].armure||s.pied&&ENNEMIS[e.t].arme))v-=s.pied?400:60;v+=Math.abs(ecartA(Math.atan2(e.y-d.y,e.x-d.x),d.a))*8;if(e===d.cible)v-=c.lampe?20:c.R&&!c.courbe&&!ENNEMIS[e.t].armure&&!(s.pied&&ENNEMIS[e.t].arme)?50:1e4;if(c.lampe&&e.vu>0)v+=25;if(c.prio)v-=c.prio[e.t]||0;l.push([v,e])}
  l.sort((a,b)=>a[0]-b[0]);for(let i=0;i<l.length&&i<9;i++){const e=l[i][1];if(c.courbe||vue(d.x,d.y,z,e.x,e.y,hAt(e.x,e.y)+(ENNEMIS[e.t].r?2:e.c>0?.45:1.5)))return e}
  if(phase==='vague'&&!c.lampe)for(const f of fours)if(!f.mort&&dst(f,d)<r&&dst(f,d)>(c.min||0))return f;return null}   // personne en vue : on tire sur le fourneau
/* ---------- assaillants ---------- */
function ennemiTick(e,dt){
  const c=ENNEMIS[e.t],g=gAt(e.x,e.y);e.mal-=dt;e.vu-=dt;e.elan=0;e.fumee=rideaux.length>0&&!c.geant&&enfume(e);if(e.fumee)e.cd=Math.max(e.cd,.3);
  if(e.sonne>0){e.sonne-=dt;e.stop=1;return}
  e.marque=(e.marque||0)-dt;if(arrive(e.x,e.y)){e.mort=1;stats.passes++;entres.push({e,x:e.x,y:e.y,t:T});if(entres.length>40)entres.shift();ui.passe(e);perdreMoral(c.geant&&mission.passe?.[dif]||c.moral||1);return}
  if(!c.lourd)for(const o of officiers)if(o!==e&&!o.mort&&Math.hypot(o.x-e.x,o.y-e.y)<ENNEMIS.officier.elan){e.elan=1;break}
  e.cd-=dt;e.stop=0;if((e.tenu=(e.tenu||0)-dt)>0)e.stop=1;if(e.endormi>0){e.endormi-=dt;e.cd=Math.max(e.cd,.4)}if(c.gaz&&!e.vide)ouvrir(e,dt);
  // il s'en prend aux défenses à portée
  const pt=c.tir||c.grenade||c.feu||c.canon||14;e.ct=(e.ct||0)-dt;if(e.ct<0){e.ct=.4;e.but=null;let q=1e9;const cx=Math.cos(e.a),cy=Math.sin(e.a);for(const d of camions.length?[...camions,...defs]:defs){if(d.id==='fougasse')continue;const r=dst(d,e);if(r>=pt)continue;const der=(d.x-e.x)*cx+(d.y-e.y)*cy<-8;if(der&&c.tir&&!c.arret&&r>18)continue;const l=r+(der?400:0);if(l<q&&(c.grenade||r<16||vue(e.x,e.y,hAt(e.x,e.y)+(c.r?2.2:1.5),d.x,d.y,hAt(d.x,d.y)+1.3))){q=l;e.but=d}}}
  if(e.but&&e.but.pv>0&&e.y>70){const d=e.but,l=dst(d,e);if(c.arret)e.stop=1;
    if(e.cd<0){e.tire=T;if(e.tenu>0&&l<20&&!c.canon&&!c.feu&&!c.arret){e.cd=.7;blesserDef(d,c.cogne||(c.armure?5:3))}else if(c.canon){e.cd=c.cad||3.6;const[R,deg]=c.obus||[9,26],l=c.canons?defs.filter(q=>q.id!=='fougasse'&&q!==d&&dst(q,e)<c.canon).sort((a,b)=>dst(a,e)-dst(b,e)).slice(0,c.canons-1):[];
        for(const[i,q]of[d,...l].entries()){const a=Math.atan2(q.y-e.y,q.x-e.x);tirer(q.x+rnd(-6,6),q.y+rnd(-6,6),R,deg,false,.35+i*.12,{x:e.x+Math.cos(a)*c.r*.6,y:e.y+Math.sin(a)*c.r*.6,droit:1,n:c.geant?'gros':'obus'})}e.cap=Math.atan2(d.y-e.y,d.x-e.x);S.canon(e.x,e.y)}
      else if(c.grenade){e.cd=3.4;tirer(d.x+rnd(-7,7),d.y+rnd(-7,7),7,15,false,.9,{x:e.x,y:e.y,n:'manche'})}
      else if(c.feu){e.cd=.12;e.halte=.3;e.raf=(e.raf||0)+1;if(e.raf===1)S.flamme(e.x,e.y);if(e.raf>=15){e.raf=0;e.cd=1.3}blesserDef(d,1.1);const k=rnd();feuFx(e.x+(d.x-e.x)*k,e.y+(d.y-e.y)*k)}
      else if(c.tir){if(c.arret&&(e.raf=(e.raf||0)+1)>=5){e.raf=0;e.cd=1.5}else e.cd=c.arret?.13:1.7;if(!c.arret)e.halte=.62;balles.push({x0:e.x,y0:e.y,x:d.x+rnd(-5,5),y:d.y+rnd(-5,5),t:.07,e:1,n:c.arret?'mitr':'fusil'});blesserDef(d,c.deg);if(c.arret)S.balle(e.x,e.y)}
      else if(l<15){e.cd=.6;blesserDef(d,c.cogne||(c.r?6:3))}}}
  if(e.cap!==undefined)e.vise=(e.vise??e.a)+clamp(ecartA(e.cap,e.vise??e.a),-dt*.7,dt*.7);   // la tourelle du Colosse suit lentement
  if(e.c>0&&fr().gue&&eauAt(e.x,e.y)>.15)e.c=0;   // dans l'eau, personne ne se couche
  if(e.c>0){e.c-=dt*(e.elan?3:1);return}if((e.halte=(e.halte||0)-dt)>0)return;if(e.stop)return;
  const flux=champE(e),k=suivant(e.x,e.y,flux,!c.lourd),tx=(k%GW)*8+4+(e.k-.5)*6,ty=(k/GW|0)*8+4,but=Math.atan2(ty-e.y,tx-e.x),da=Math.atan2(Math.sin(but-e.a),Math.cos(but-e.a));e.a+=clamp(da,-dt*(c.lourd?1.1:6),dt*(c.lourd?1.1:6));
  const h=hAt(e.x,e.y),m=hAt(e.x+Math.cos(e.a)*4,e.y+Math.sin(e.a)*4)-h,eau=eauAt(e.x,e.y),sol_=mAt(e.x,e.y);if(e.ebloui>0)e.ebloui-=dt;let v=c.v*(.9+e.k*.2)*(e.ebloui>0&&!c.geant?.68:1)*(e.fumee?.5:1)*(e.endormi>0?GAZ.dort:1)*(e.elan?1.22:1);
  if(c.lourd)v*=(eau>.5?troue[cAt(e.x,e.y)]?TROU.frein:.4:1)*(fr().sable&&sol_!==BOIS?.72:1);else{const l=1/(1+Math.max(0,m)*(sol_===PIERRE?2.4:1))*(sol_===BOIS?1.06:1-fr().glu*mud[cAt(e.x,e.y)])*(eau>.6?.42:eau>.15?.7:1);v*=(troue[cAt(e.x,e.y)]?Math.max(TROU.frein,l):l)*(fr().poudreuse&&sol_!==GRAVATS&&sol_!==BOIS?.8:1)}   // un trou d'obus gêne, il n'arrête plus (0.39.0, demande de Jérôme : un terrain criblé rendait l'ennemi inoffensif)
  
  if(Math.abs(da)>1.2&&c.lourd)v*=.3;
  e.x=clamp(e.x+Math.cos(e.a)*v*dt,X0-70,X1+70);e.y+=Math.sin(e.a)*v*dt;e.p+=dt*v/(c.r?7:4.6);
  if(c.lourd)for(const t of[...arbres])if(dst(t,e)<Math.max(14,c.r))tomber(t,e.a);
  if(c.geant)for(const d of[...defs])if(d.id!=='fougasse'&&dst(d,e)<c.r*.8)blesserDef(d,70*dt);
  if(!c.r&&rnd()<dt*TROU.abri&&(hAt(e.x,e.y)<-.4))e.c=rnd(.4,1.2)}
let officiers=[];const feuFx=(x,y)=>{fx.push({n:'feu',x,y,t:rnd(3),v:14,k:6});eclairs.push({x,y,r:26,t:.15})};
/* ---------- événements ---------- */
// Ce qui tombera pendant la vague n : connu et montré avant, pour qu'on puisse décider. 
const evenement=n=>(mission.ev?mission.ev[n]:(fr().ev.find(e=>e[0]===rang(n))||[])[1])||'';
// Le gaz (0.36.0, demande de Jérôme : payer des masques n'était pas un choix). Le gazier s'arrête près des défenses et ouvre sa bouteille ; abattu avant, elle éclate sur les siens. Ensuite, le vent décide.
function lacherGaz(x,y,n){for(let i=0;i<n;i++){const a=rnd(6.283),r=Math.sqrt(rnd())*(n>20?34:24);gazs.push({x:x+Math.cos(a)*r*1.25,y:y+Math.sin(a)*r*.8,t:rnd(13,19),f:rnd(4)})}}
function ouvrir(e,dt){if(e.vide||!(e.ouvre>0)&&!(e.y>470||e.y>NORD&&defs.some(d=>!DEFENSES[d.id].trait&&dst(d,e)<GAZ.portee)))return;e.stop=1;e.ouvre=(e.ouvre||0)+dt/GAZ.ouvre;if(e.ouvre<1)return;e.vide=1;lacherGaz(e.x,e.y,GAZ.plein);S.alerte()}
function ventTick(dt){vent.t-=dt;if(vent.t<0){vent.s=-vent.s;vent.t=vent.s>0?rnd(9,13):rnd(8,12);vent.l=rnd(-.6,.6)}vent.v+=clamp(vent.s-vent.v,-dt*.55,dt*.55)}
function gazTick(dt){for(const z of gazs){z.t-=dt;z.y+=vent.v*GAZ.v*dt*(hAt(z.x,z.y)<-.4?.35:1);z.x+=(vent.l*9+Math.sin(T+z.f*3)*4)*dt;for(const d of defs)if(Math.abs(d.x-z.x)<16&&Math.abs(d.y-z.y)<16)d.gaz=1.5;for(const e of ennemis)if(Math.abs(e.x-z.x)<16&&Math.abs(e.y-z.y)<16){const c=ENNEMIS[e.t];if(!c.lourd&&!c.machine&&!c.gaz)e.endormi=1.4}}gazs=gazs.filter(z=>z.t>0&&z.y<HT&&z.y>0)}
const EVS={
  barrage(){barrage=9*MODS.contre;S.alerte()},
  avion(){const y=defs.length?pris(defs).y:rnd(400,700),g=rnd()<.5;bombier={x:g?-60:W+60,y,vx:g?105:-105,vy:rnd(-6,6),b:.4};S.avion();ui.maj()}};
/* ---------- artillerie du joueur ---------- */
function artillerie(x,y){if(!acces('artillerie'))return 'L’artillerie arrive plus tard.';if(tirsPrets>0)return 'L’artillerie recharge : '+Math.ceil(tirsPrets)+' s.';tirsPrets=ARTILLERIE.attente*MODS.attente;for(let i=0;i<ARTILLERIE.obus+MODS.obus;i++){const a=rnd(6.3),d=Math.sqrt(rnd())*ARTILLERIE.rayon;tirer(clamp(x+Math.cos(a)*d,X0+4,X1-4),clamp(y+Math.sin(a)*d,40,YF-20),ARTILLERIE.R,ARTILLERIE.deg,true,1.3+i*.22)}ui.maj();return ''}
/* ---------- un pas ---------- */
let tEau=0,tFeu=0,tLum=0;
function tick(dt){
  colisTick(dt);  T+=dt;tEau+=dt;if(tEau>.0625){tEau=0;eauTick()}
  heure=fr().fixe?fr().heure+Math.sin(T/70)*.4:(heure+dt/24)%24;tMeteo-=dt;if(tMeteo<0){const l=fr().meteos.filter(k=>k!==meteo);if(l.length)meteo=pris(l);tMeteo=fr().bancs?rnd(16,26):rnd(45,75)}
  const m=METEOS[meteo],pas=dt*.25,vers=(a,b)=>a+clamp(b-a,-pas,pas);pluieF=vers(pluieF,m.p||0);brume=vers(brume,meteo==='aube'?Math.max(0,.7-Math.max(0,vague-1)*.14):m.b||0);if(craie>0)craie=Math.max(0,craie-dt*.07);flocons=vers(flocons,m.f||0);S.pluie(pluieF);
  neige=clamp(neige+(fr().froid&&flocons<.5?0:1)*dt*(flocons>.5?.03:pluieF>.5?-.03:-.004),0,.9);const g=neige>.42;if(Math.abs(neige-neigeVue)>.09||g!==gel){neigeVue=neige;gel=g;salir(0,0,W-1,HT-1)}
  flash=Math.max(0,flash-dt*2.2);if(meteo==='orage'){eclairT-=dt;if(eclairT<0){eclairT=rnd(6,13);flash=1;S.tonnerre()}}
  obscur=Math.min(1,visibiliteDe(nuit()*(fr().clair??1),brume,flocons)+craie);tirsPrets=Math.max(0,tirsPrets-dt);
  if(etat==='jeu'){if(ponts.length)pontsTick(dt);
    if(phase==='prep'){if(compte>0){compte-=dt;if(compte<=0){compte=0;lancerVague()}}}
    else{const av=assaut(),pr=departs[av],loin=pr-tVague;tVague+=dt;if(assaut()>av)S.peaux();else if(loin>ALERTE&&pr-tVague<=ALERTE){S.annonce();ui.maj()}while(file.length&&file[file.length-1].d<=tVague)naitre(file.pop());if(evVague&&(evVague.t-=dt)<0){EVS[evVague.n]();evVague=null}while(fileC.length&&fileC[0].d<=tVague){const c=fileC.shift(),s=c.s?1:-1,x=s>0?X0-90:X1+90;camions.push({camion:1,x,y:routeC(x),s,a:0,pv:CAMION.pv,mal:0})}for(const c of camions)camionTick(c,dt);camions=camions.filter(c=>!c.fini);
    if(etat==='jeu'&&!file.length&&!fileC.length&&!camions.length&&!ennemis.length&&!obus.some(o=>!o.ami))finVague()}}
  if(charge&&etat==='jeu')charger(dt);if(phase==='vague')for(const k in attentes)attentes[k]=Math.max(0,attentes[k]-dt);for(const r of rideaux)r.t-=dt;rideaux=rideaux.filter(r=>r.t>0);if(allie&&(allie.x+=allie.vx*dt)>W+80)allie=null;if(hero&&phase==='vague')hero.t=Math.max(0,hero.t-dt);salveTick(dt);mecheTick(dt);sautTick(dt);soinTick(dt);
  tFlux-=dt;if(fluxSale&&tFlux<0){tFlux=.5;chemins()}
  // qui est éclairé ?
  tLum-=dt;if(tLum<0){tLum=.25;officiers=ennemis.filter(e=>e.t==='officier');foule.fill(0);for(const e of ennemis){const k=gAt(e.x,e.y);if(foule[k]<9)foule[k]++;
    if(obscur>.12){for(const f of eclairs)if(Math.hypot(f.x-e.x,f.y-e.y)<f.r)e.vu=.8;if(fr().phares)for(const c of camions){const u=(e.x-c.x)*c.s;if(u>-26&&u<120&&Math.abs(e.y-c.y)<26+Math.max(0,u)*.4)e.vu=.5}for(const t of arbres)if(t.feu&&dst(t,e)<56)e.vu=.4;for(const d of defs)if(d.id==='projecteur'&&d.cible){const s=porteeDe(d),l=dst(d,e),a=Math.atan2(e.y-d.y,e.x-d.x);if(l<s&&Math.abs(Math.atan2(Math.sin(a-d.a),Math.cos(a-d.a)))<st(d).large&&vue(d.x,d.y,zDe(d.id,d.x,d.y),e.x,e.y,hAt(e.x,e.y)+1.6)){e.vu=.5;if(d.niv>0)e.ebloui=.5;if(st(d).marque)e.marque=.5}}}}}
  for(const d of[...defs])if(d.pv>0)defenseTick(d,dt);
  for(const e of[...ennemis]){if(!e.mort)ennemiTick(e,dt);if(etat!=='jeu'&&etat!=='fini')break}ennemis=ennemis.filter(e=>!e.mort);
  for(const o of obus){o.t-=dt;if(o.t<=0){o.fini=1;boum(o.x,o.y,o.R,o.deg,o.ami,o.perce,o.pied);if(o.plus)secouer(o)}}obus=obus.filter(o=>!o.fini);
  if(barrage>0){barrage-=dt;if(rnd()<dt*1.5){const d=defs.length&&rnd()<.75?pris(defs):{x:rnd(X0,X1),y:rnd(400,YF-40)};tirer(clamp(d.x+rnd(-34,34),X0+4,X1-4),clamp(d.y+rnd(-34,34),120,YF-22),rnd(9,14),22,false)}}
  if(bombier){const b=bombier;b.x+=b.vx*dt;b.y+=b.vy*dt;b.b-=dt;if(b.b<0&&b.x>X0&&b.x<X1){b.b=.5;tirer(b.x,clamp(b.y+rnd(-10,10),120,YF-20),rnd(9,12),24,false,.9)}if(b.x<-70||b.x>W+70)bombier=null}
  if(evc)evTick(dt);if(fr().manche)ventTick(dt);if(gazs.length)gazTick(dt);
  // Un homme à terre s'efface dans un petit nuage : le terrain reste lisible, et rien ne s'entasse sous les yeux d'un enfant
  if(morts.length)morts=morts.filter(m=>{if(T<m.fin)return true;if(m.fin)fumees.push({n:'vapeur',x:m.x,y:m.y,t:0,d:.9});return false});
  for(const e of eclairs)e.t-=dt;eclairs=eclairs.filter(e=>e.t>0);for(const f of fx)f.t+=dt*f.v;fx=fx.filter(f=>f.t<f.k);
  for(const f of fumees){f.t+=dt;f.x+=dt*4;f.y-=dt*2.5}fumees=fumees.filter(f=>f.t<f.d);if(fumees.length>120)fumees.splice(0,fumees.length-120);for(const f of fours)f.mal-=dt;for(const b of balles)b.t-=dt;balles=balles.filter(b=>b.t>0);
  tFeu-=dt;const prop=tFeu<0;if(prop)tFeu=.45;
  for(const t of[...arbres])if(t.tombe&&(t.tombe-=dt)<=0)abattre(t);
  for(const t of[...arbres])if(t.feu&&!t.tombe){const lent=fr().brasier;if(lent&&phase==='prep')continue;t.feu-=dt;t.brule=1;if(lent&&prop)for(const d of[...defs])if(dst(d,t)<24&&d.id!=='fougasse')blesserDef(d,.9);if(prop){fumees.push({n:'vapeur',x:t.x+rnd(-7,7),y:t.y-4,t:0,d:rnd(3,5)});for(const u of arbres)if(!u.feu&&!u.brule&&pluieF<.5&&dst(t,u)<(lent?44:30)&&rnd()<(lent?.028:.03))u.feu=lent?rnd(16,26):rnd(9,16);for(const e of ennemis)if(dst(e,t)<(lent?24:11))toucher(e,lent?3:2)}if(t.feu<=0){t.feu=0;feuillage();if(rnd()<.35)tomber(t,rnd(2*PI))}}   // le feu passé, deux sur trois restent debout, noirs
  for(const f of feux){f.t-=dt;if(prop)for(const e of ennemis)if(dst(e,f)<9)toucher(e,2)}feux=feux.filter(f=>f.t>0);
  for(let i=0;i<peur.length;i+=1)if(peur[i]>0)peur[i]=Math.max(0,peur[i]-dt*.02);
  secousse=Math.max(0,secousse-dt*14)}
ui.passe=()=>{};
/* ---------- sauvegarde (au repos seulement : entre deux vagues) ---------- */
const etatPartie=()=>({v:2,trous_:trous_.slice(),evc:evc&&(evc.passe||evc.t>=0||evc.trou?2:evc.charge),colis:colis.filter(c=>!c.pris),colisN,tombees,cadeaux,fours,attentes,hero:hero&&{...hero,t:hero.salve||hero.meche&&hero.meche.i<hero.meche.l.length||hero.saut&&!hero.saut.boum||hero.soin&&!hero.soin.boum?0:hero.t,salve:null,meche:null,saut:null,soin:null,actif:-99,monte:-99},bonus,chargee,vent,gagnees,dif,mission:mission.id,comps,ponts,ph:plan.ph,moralMax,front,graine,argent,moral,vague,compte,prochaine,tirsPrets,heure,meteo,neige,nappe,pluieF,brume,flocons,arbres,decor,voies,defs:defs.map(({onde,cible,face,flux,tirs,tire,ne,trav,lance,w,mire,raf,repos,neuf,tousse,poud,bain,noirci,leve,...d})=>d),morts,stats,idDef,H,M,N,wat,mud});
function restaurer(p){
  if(!p||!FRONTS[p.front]||!p.H||p.H.length!==H.length||p.v>2)return false;
  if(p.v===1)p={...p,mission:p.front,comps:[],ponts:[],ph:0,moralMax:MORAL};   // 0.1.x : une bataille libre, qu'on peut finir
  mission={...(MISSIONS[p.mission]||missionLibre(p.front)),id:p.mission};comps=compsDe(p.comps);trous_=p.trous_||[];trouer();pertes=[];tombees=p.tombees||[];colis=p.colis||[];colisN=p.colisN||0;bonus=p.bonus||{};resteP=0;charge=null;chargee=p.chargee||0;entres=[];vent=p.vent||{s:1,v:1,l:0,t:9};attentes=p.attentes||{};rideaux=[];allie=null;hero=p.hero&&HEROS[p.hero.id]?{xp:XP_HEROS[p.hero.niv-1],gain:0,reste:0,pas:0,verse:0,monte:-99,...p.hero}:null;gagnees=p.gagnees??99;dif=DIFFICULTES[p.dif]?p.dif:'normal';MODS=modsDe(comps);ponts=p.ponts;voies=p.voies||null;mesurerVoies();plan={ph:p.ph,murs:[],ponts:[]};moralMax=p.moralMax;camions=[];fileC=[];cadeaux=p.cadeaux||{};fours=p.fours||[];palette(p.front);({graine,argent,moral,vague,compte,prochaine,tirsPrets,heure,meteo,neige,nappe,pluieF,brume,flocons,arbres,decor,morts,stats,idDef}=p);prochaine=prochaine.map(g=>ENNEMIS[g.t]?g:{...g,t:'fantassin'});
  nappeMax=fr().eau[1];H.set(p.H);M.set(p.M);N.set(p.N);wat.set(p.wat);mud.set(p.mud);defs=p.defs.map(d=>({...d,cible:null,vieux:1}));ennemis=[];obus=[];feux=[];fumees=[];fx=[];balles=[];eclairs=[];gazs=[];bombier=null;barrage=0;file=[];evVague=null;phase='prep';if(vague>0&&!(compte>4))compte=lecon()?-1:35;gel=neige>.42;neigeVue=neige;tMeteo=50;vu.fill(-9);peur.fill(0);moyennes(0,0,W-1,HT-1);sales.clear();feuillage();chemins();if(vague>mission.vagues-1)vague=mission.vagues-1;   // sauvée quand la mission était plus longue
  preparerEv(p.evc??undefined);etat='jeu';return true}
