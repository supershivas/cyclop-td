'use strict';
// Les événements de carte : la règle, sans écran. evc : l'événement de la mission, ou null. Seule sa charge se sauve.
// restes (corps emportés) et rec, bain, crue ne servent qu'au dessin.
let evc=null;
// charge : 2 dit que l'événement a déjà servi (une seule fois par mission)
function preparerEv(charge){const c=EV_CARTE[mission.id];evc=null;if(!c)return;const passe=charge>=2?1:0;charge=passe?0:charge??(c.vague?0:.25);evc={...c,passe,charge,t:-1,pret:charge>=1?0:-9,vus:new Set(),restes:[],crue:0,f:0};
  if(c.n==='tourelle'){let q=1e9,m=null;for(const d of decor)if(d.n==='tourelle'){const l=Math.hypot(d.x-FX,d.y-FY);if(l<q){q=l;m=d}}if(!m){evc=null;return}m.fixe=1;Object.assign(evc,{x:m.x,y:m.y,haut:0,rec:[-9,-9],tirs_:0})}
  if(c.n==='avalanche'){Object.assign(evc,{x:c.x0,cy:c.y,y:c.y,tas:passe?-99:0,f:passe?c.x1:0});arbres=arbres.filter(t=>!(t.x<c.x0+44&&Math.abs(t.y-c.y)<74));decor=decor.filter(t=>!(t.x<c.x0+46&&Math.abs(t.y-c.y)<96));
    for(let y=c.y-100|0;y<c.y+100;y++)for(let x=c.x0-60|0;x<c.x0+48;x++){const k=y*W+x;if(M[k]===PIERRE){M[k]=HERBE;H[k]=Math.min(H[k],.5)}}touche(c.x0-62|0,c.y-102|0,c.x0+50|0,c.y+102|0)}   // pas de rocher sur la congère
  if(c.n==='ecluse'){evc.eau=x=>500+Math.sin(x/64+plan.ph)*18;evc.x=c.x0;evc.y=evc.eau(c.x0);decor=decor.filter(t=>!(t.x<c.x0+20&&Math.abs(t.y-evc.y)<60));arbres=arbres.filter(t=>!(t.x<c.x0+60&&Math.abs(t.y-evc.y)<64))}
  if(REGLES_EV[c.n])REGLES_EV[c.n].pose(evc)}
// Se charge-t-il pendant cette vague ?
const chargeEv=v=>phase==='vague'&&v.t<0&&!v.passe&&!v.trou&&vague>=(v.vague||0);
// tire : la boue attend un effort de plus, donc un nouveau toucher (seule exception à « on touche une fois »)
const refusEv=()=>!evc?'Pas ici.':evc.tire&&phase==='vague'?'':evc.passe||evc.trou?'C’est déjà fait.':phase!=='vague'?'Garde ça pour la bataille.':evc.t>=0?'C’est déjà parti !':evc.charge<1?'Pas encore prêt.':'';
// Une seule fois par mission, pour tous : l'événement est passé dès qu'il se termine
function finirEv(v){v.t=-1;v.charge=0;v.passe=1}
function lancerEv(){const r=refusEv();if(r)return r;if(evc.tire){tirerBoue();return ''}evc.t=0;evc.charge=0;evc.tirs_=0;evc.vus.clear();evc.gronde=evc.fini=0;S.evenement(evc.n,evc.x,evc.y);stats.evs=(stats.evs||0)+1;return ''}
// Les groupes les plus serrés, pour les obus de la tourelle
function paquets(){const l=ennemis.filter(e=>!e.mort&&e.y>90),r=[];for(const a of l){let n=0;for(const b of l)if(dst(a,b)<30)n+=ENNEMIS[b.t].lourd?3:1;r.push([n,a])}r.sort((a,b)=>b[0]-a[0]);return r.map(q=>q[1])}
const largeurEv=u=>evc.demi*(.8+.35*Math.min(1,u*1.6));
function emporter(e,loin){const c=ENNEMIS[e.t],v=evc;if(v.vus.has(e))return;v.vus.add(e);if(c.geant){e.sonne=3;return}if(c.lourd){toucher(e,e.max*v.lourd);e.sonne=3.5;return}
  v.restes.push({x:Math.min(v.x1-8,e.x+loin),y:e.y+(alea()-.5)*24,t:0,k:alea()});if(v.restes.length>26)v.restes.shift();toucher(e,1e5);
  for(let i=morts.length-1,n=0;i>=0&&n<2;i--,n++)if(Math.abs(morts[i].x-e.x)<12&&Math.abs(morts[i].y-e.y)<14)morts.splice(i,1);for(let i=fx.length-1;i>=0;i--)if(/_chute$/.test(fx[i].n)&&Math.hypot(fx[i].x-e.x,fx[i].y-e.y)<2)fx.splice(i,1)}
// Un obus tombé près de la corniche la charge un peu, mais ne la fait plus partir : il n'y en a qu'une, c'est au joueur de choisir
function ebranler(x,y){const v=evc;if(!v||v.n!=='avalanche'||v.t>=0||phase!=='vague'||Math.hypot(x-v.x,y-v.y)>96)return;v.charge=Math.max(v.charge,Math.min(.99,v.charge+.12))}
function evTick(dt){const v=evc;if(chargeEv(v)&&v.charge<1){v.charge=Math.min(1,v.charge+dt/v.attente);if(v.charge>=1){v.pret=T;S.ordre()}}
  for(const r of v.restes)r.t+=dt;
  if(REGLES_EV[v.n])return REGLES_EV[v.n].tick(v,dt);
  if(v.n==='tourelle'){v.haut=clamp(v.haut+(phase==='vague'&&v.charge>=1||v.t>=0?dt/.9:-dt/1.2),0,1);if(v.t<0||v.haut<1)return;v.t+=dt;
    while(v.tirs_<v.tirs&&v.t>v.tirs_*.42+.15){const c=v.tirs_&1,l=paquets(),e=l.length?l[Math.min(l.length-1,(v.tirs_>>1)*3)]:null;v.rec[c]=T;v.tirs_++;if(e)tirer(e.x+Math.cos(e.a)*5+rnd(-5,5),e.y+Math.sin(e.a)*5+rnd(-5,5),v.R,v.deg,true,.42,{x:v.x-6+c*4,y:v.y-46+c*8,droit:1,n:'gros'},1);eclairs.push({x:v.x-4,y:v.y-50,r:70,t:.14});secousse=Math.max(secousse,3);S.canon(v.x,v.y)}
    if(v.t>v.tirs*.42+.7)finirEv(v);return}
  if(v.n==='avalanche')avalancheTick(v,dt);else ecluseTick(v,dt)}
function avalancheTick(v,dt){
  if(v.tas)for(const e of ennemis)if(T-v.tas<14&&Math.abs(e.y-v.cy)<54&&e.x>v.x0+80&&e.x<v.x1+8&&!ENNEMIS[e.t].geant)e.ebloui=Math.max(e.ebloui||0,.12);   // le tas de neige ralentit encore quatorze secondes
  if(v.t<0)return;v.t+=dt;const q=v.t-1.1;if(q<=0){secousse=Math.max(secousse,1+v.t*2.4);return}
  const u=Math.min(1,q/2.1),w=largeurEv(u);v.f=v.x0+(v.x1-v.x0)*(u*u*.45+u*.55);if(!v.gronde){v.gronde=1;S.boum(18,v.x,v.y)}
  if(u<1){secousse=Math.max(secousse,4);for(const e of[...ennemis])if(!e.mort&&Math.abs(e.y-v.cy)<w&&e.x<v.f+8&&e.x>v.f-60)emporter(e,30+alea()*90);
    for(const t of[...arbres])if(!t.tombe&&Math.abs(t.y-v.cy)<w-4&&t.x<v.f&&t.x>v.x0){t.tombe=CHUTE_A*.55;t.vers=(t.y<v.cy?1:-1)*PI/3}
    for(const d of[...defs])if(!v.vus.has(d)&&!DEFENSES[d.id].trait&&Math.abs(d.y-v.cy)<w&&d.x<v.f){v.vus.add(d);d.neige=v.enfoui;blesserDef(d,st(d).pv*.12)}}
  else if(!v.fini){v.fini=1;v.tas=T}if(q>3.4)finirEv(v)}
// Jusqu'où va l'eau : une rive qui ondule
const bordC=x=>evc.rive*(.86+.1*Math.sin(x/23)+.06*Math.sin(x/9+2));
const noye=(x,y)=>evc.crue?clamp((bordC(x)*evc.crue-Math.abs(y-evc.eau(x)))/14,0,1):0;
function ecluseTick(v,dt){if(v.t<0)return;v.t+=dt;const q=v.t-.9;if(q<=0)return;const u=q/2.3,f=v.f=v.x0+(v.x1-v.x0)*Math.min(1.15,u);if(!v.gronde){v.gronde=1;S.boum(14,v.x,v.y)}
  if(u<1.05){secousse=Math.max(secousse,3);for(const e of[...ennemis])if(!e.mort&&e.x<f+6&&e.x>f-56&&Math.abs(e.y-evc.eau(e.x))<44)emporter(e,40+alea()*120);
    for(const d of[...defs])if(DEFENSES[d.id].mobile&&!v.vus.has(d)&&d.x<f&&Math.abs(d.y-evc.eau(d.x))<40){v.vus.add(d);blesserDef(d,st(d).pv*.4)}}
  const k=v.crue=clamp(q<v.duree?q/1.2:(v.duree+2.5-q)/2.5,0,1);   // la crue monte derrière la vague, puis se retire
  if(k>.3)for(const e of ennemis)if(!ENNEMIS[e.t].geant&&e.x<f&&Math.abs(e.y-evc.eau(e.x))<v.rive){e.ebloui=Math.max(e.ebloui||0,.1);e.crue=T}
  for(const d of defs)if(d.x<f&&noye(d.x,d.y)>.35){d.trempe=.2;d.bain=T}
  if(q>v.duree+2.5){v.crue=0;finirEv(v)}}
