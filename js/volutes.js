'use strict';
// Où la fumée sert : la bataille, la carte, l'intro, les scènes et les écrans de choix. Le moteur est dans js/fumee.js.
/* ---------- la bataille : une seule grille, posée sur tout le terrain ---------- */
const fuE=new WeakMap();let fuG=null,fuPlan=null,fuT=0,fuVu=new WeakSet(),fuR={};
const FXx=(x,y)=>HT-1-y,cadence=(cle,par,dt)=>{const v=(fuR[cle]||0)+par*dt,n=v|0;fuR[cle]=v-n;return n};   // tant par seconde, quel que soit le rythme de l'écran
function fumer(genre,x,y,o,dy=0){fuG.emettre(genre,FXx(x,y),x+dy,o)}
const ventDe=()=>{const A=fr();return A.vent?[-34,2]:meteo==='orage'?[-22,1]:[7,0]};
// Les échappements (0.35.0, demande de Jérôme) : une fumée noire violacée, d'un seul tuyau. [recul, côté, hauteur, taille, bouffées par seconde, durée], mesurés sur les dessins
const ECHAP={colosse:[0,22,102,7,11,1.1],kwagen:[26,7,37,4.8,7,.75],beute:[23,8,27,4.2,6.4,.66],char:[18,6,24,3.6,6,.6],schneider:[20,5,16,3.2,5.6,.55],auto:[17,4,7,2.4,5.6,.42],camion:[16,4,7,2.5,5,.44]};
function echapper(t,cle,x,y,a,dt,va){const q=ECHAP[t];if(!q||!enVue(x,y,130))return;const[b,s,h,r,n_,vie]=q,c=Math.cos(a),n=Math.sin(a),droit=t==='colosse',X=droit?FXx(x,y)+s:FXx(x,y)+n*b-c*s,Y=droit?x:x-(c*b+n*s)*.8;for(let n=cadence('z'+cle,va?n_:n_*.45,dt);n>0;n--)fuG.emettre('echap',X,Y-h,{r,vy:-2-r*.7,vie,etal:r*.22})}
function fumees_(dt){
  if(fuPlan!==plan||!fuG){fuPlan=plan;fuG=new Fumee(HT,W,{cell:8,max:460,vent:ventDe()});fuR={};fuVu=new WeakSet()}
  if(!dt)return;fuG.vent=ventDe();const neige_=!!mission.neige,sol_=blanche()?'blanche':'terre';
  // les explosions : une boule de feu, de la terre soulevée, et l'air qui pousse tout autour
  for(const f of fx)if(f.n==='explosion'&&f.t>=0&&!fuVu.has(f)){fuVu.add(f);if(!enVue(f.x,f.y,120))continue;const R=f.R||10,X=FXx(f.x,f.y);if(neige_){fuG.souffle(X,f.x,90,R*4);fumer('blanche',f.x,f.y,{n:4+R*.5|0,r:R*.42,etal:R*.8,vie:.55,vy:-16},-4);continue}
    semerEclats(f.x,f.y,R,matiereA(f.x,f.y));fuG.souffle(X,f.x-4,60+R*9,R*5);fumer('noire',f.x,f.y,{n:3+R*.55|0,r:R*.56,etal:R*.75,chaud:1.1,vy:-24-R,vie:.62},-6);fumer(sol_,f.x,f.y,{n:3+R*.3|0,r:R*.42,etal:R*1.5,vie:.8},2)}
  // ce que la simulation annonce : poussière, vapeur, chantier
  for(const f of fumees)if(f.t>=0&&!fuVu.has(f)){fuVu.add(f);if(enVue(f.x,f.y,40)&&!neige_)fumer(f.n==='fumee'?'grise':sol_==='terre'&&f.d<2?'terre':'blanche',f.x,f.y,{r:f.n==='fumee'?6:4.5,vie:Math.min(1.1,f.d/2.6),vy:-8},-4)}
  // les feux : plus ils sont gros, plus la colonne est noire et haute
  const feu=(cle,x,y,t,h=0)=>{if(!enVue(x,y,110))return;for(let n=cadence(cle,[1.2,2,3,3.6,4.4][t],dt);n>0;n--)fumer('noire',x,y,{r:[2.6,3.6,5,6.4,8][t],vy:-22-t*5,chaud:.34,vie:.75+t*.14,etal:2+t*1.6},-[6,12,20,30,42][t]*.8-h)};
  let k=0;for(const d of decor)if(d.n==='feu')feu('d'+k++,d.x,d.y,tailleFeu(d.x,d.y));k=0;for(const t of arbres)if(t.feu&&k<26)feu('a'+k++,t.x,t.y,3,8);k=0;for(const f of feux)feu('f'+k++,f.x,f.y,f.t>6?2:f.t>2.5?1:0);
  fumeeMeche();fumeeSaut();
  for(const d of decor)if(d.n==='char'||/^ep_/.test(d.n)&&!neige_)if(enVue(d.x,d.y,60))for(let n=cadence('e'+(d.x|0)+(d.y|0),1.1,dt);n>0;n--)fumer('noire',d.x,d.y,{r:4,vy:-18,vie:.7},-20);
  // les bouches à feu, une bouffée dans l'axe du tir
  if(!neige_)for(const d of defs){const t=depuis(d.tire);if(t<.1&&fuR['t'+d.k]!==d.tire&&/^(canon|schneider|crapouillot)$/.test(d.id)&&enVue(d.x,d.y,50)){fuR['t'+d.k]=d.tire;const l=d.id==='crapouillot'?6:24,c=Math.cos(d.a),s=Math.sin(d.a);fumer('blanche',d.x+c*l,d.y+s*l,{n:d.id==='crapouillot'?5:8,r:4.6,vx:-s*95,vy:d.id==='crapouillot'?-70:c*95-8,vie:.62,etal:5},-7)}}
  for(const e of ennemis){const c=ENNEMIS[e.t];if(e.mort||!enVue(e.x,e.y,90))continue;const t=depuis(e.tire);
    if(!neige_&&c.canon&&e.but&&t<.1&&fuE.get(e)!==e.tire){fuE.set(e,e.tire);const X=PX(e.but.x,e.but.y)-PX(e.x,e.y),Y=PY(e.but.x,e.but.y)-PY(e.x,e.y),l=Math.hypot(X,Y)||1,r=c.geant?c.r*1.2:24;fuG.emettre('grise',FXx(e.x,e.y)+X/l*r,e.x-9+Y/l*r,{n:c.geant?12:7,r:c.geant?6:4.6,vx:X/l*100,vy:Y/l*100-8,vie:.7,etal:6})}
    if(c.lourd&&!e.stop&&!neige_&&!c.fixe)for(let n=cadence('v'+(e.k*1e5|0),c.geant?4:2.2,dt);n>0;n--)fumer(sol_,e.x-Math.cos(e.a)*c.r,e.y-Math.sin(e.a)*c.r,{r:4,vie:.6,etal:8});if(!neige_)echapper(e.t,e.k*1e5|0,e.x,e.y,e.a,dt,!e.stop)
    if(c.lourd&&!c.fixe&&!neige_&&phaseDe(e))for(let n=cadence('x'+(e.k*1e5|0),c.geant?3:2.4,dt);n>0;n--)fumer('noire',e.x,e.y,{r:c.geant?5:4,vy:-28,vie:.7,chaud:phaseDe(e)>1?.5:0},-(e.t==='colosse'?(phaseDe(e)>1&&n&1?56:98):c.geant?30:16));   // touché, il fume ; presque détruit, il brûle
    if(!c.lourd&&(e.t==='cavalier'||e.t==='bobine')&&!e.stop)for(let n=cadence('v'+(e.k*1e5|0),5,dt);n>0;n--)fumer(mission.usine?'grise':sol_,e.x-Math.cos(e.a)*8,e.y-Math.sin(e.a)*8,{r:2.8,vie:.42,vy:-4});
    if(c.feu&&e.but&&t<.3)for(let n=cadence('j'+(e.k*1e5|0),7,dt);n>0;n--)fumer('noire',e.but.x,e.but.y,{r:4,vy:-24,vie:.6,chaud:.5},-10)}
  for(const e of ennemis)if(ENNEMIS[e.t].geant&&!e.mort){const p=phaseDe(e);if(p>(voltP.get(e)||0)&&enVue(e.x,e.y,60))arracher(e,neige_);voltP.set(e,p)}
  for(const v of volt_){v.t+=dt;v.x+=v.vx*dt;v.z+=v.vz*dt;v.vz-=190*dt;if(v.z<0&&v.vz<0){v.z=0;v.vz*=-.32;v.vx*=.5;v.y+=1;if(v.vz<9){v.vz=0;v.vx=0;v.pose??=v.t}}}volt_=volt_.filter(v=>v.t<2.2);
  for(const d of defs)if(DEFENSES[d.id].roues&&(d.va||d.m)&&enVue(d.x,d.y,40))for(let n=cadence('r'+d.k,3,dt);n>0;n--)fumer(sol_,d.x-Math.cos(d.cap)*14,d.y-Math.sin(d.cap)*14,{r:3.4,vie:.5});
  if(!neige_){for(const d of defs)if(DEFENSES[d.id].roues)echapper(d.id,'d'+d.k,d.x,d.y,d.cap,dt,d.va||d.m);camions.forEach((c,i)=>echapper('camion','c'+i,c.x,c.y,c.a||0,dt,1))}
  for(const f of fours)if(enVue(f.x,f.y,130))for(let n=cadence('o'+f.s,f.mort?4:9,dt);n>0;n--){f.mort?fumer('noire',f.x,f.y,{r:7,vy:-20,chaud:.5,etal:16},-10):fuG.emettre('noire',FXx(f.x,f.y)+(alea2()-.5)*9,f.x-95,{r:6,vy:-30,vx:34,chaud:.7,vie:.95,etal:4})}
  // l'écran de fumée et le gaz : la simulation dit où, les volutes font le reste
  for(const[i,r]of rideaux.entries())if(enVue(r.x,r.y,130)&&r.t>1.2)for(let n=cadence('w'+i,r.d-r.t<.6?90:26,dt);n>0;n--){const a=fuG.al()*6.28,l=Math.sqrt(fuG.al())*r.r*.92;fumer('blanche',r.x+Math.cos(a)*l*.8,r.y+Math.sin(a)*l,{r:11,vie:1.25,vy:-3})}
  k=0;for(const z of gazs){k++;if(z.t>1.5&&enVue(z.x,z.y,40))for(let n=cadence('g'+k,1.5,dt);n>0;n--)fumer('gaz',z.x,z.y,{r:9,etal:12,vie:.9,vx:-vent.v*14,vy:vent.l*8})}
  for(const e of ennemis)if(e.ouvre>0&&!e.vide&&enVue(e.x,e.y,40))for(let n=cadence('b'+(e.k*1e5|0),4,dt);n>0;n--)fumer('gaz',e.x,e.y,{r:3+e.ouvre*3,etal:4,vie:.5,vx:-vent.v*20,vy:-10},-12)
  if(evc)fumeesEv(dt);
  fuG.pas(dt)}
// Les plaques qui s'envolent quand un géant perd un tiers de sa vie : dessin seul, elles rebondissent et disparaissent
let volt_=[];const voltP=new WeakMap();
function arracher(e,neige_){const h=hauteurDe(e.t);for(let i=0;i<13;i++)volt_.push({x:FXx(e.x,e.y)+(alea2()-.5)*30,y:e.x+(alea2()-.5)*14,z:h*(.3+alea2()*.5),vx:(alea2()-.5)*170,vz:50+alea2()*90,t:0,l:2+alea2()*5,r:alea2()*6,f:alea2()*6|0,w:(alea2()-.5)*16,m:neige_?'neige':['fer','feldgrau','rouille','fer'][i&3]})}
function voltige(){for(const v of volt_){if(v.t>1.7&&(v.t*16&1))continue;const X=v.x-cam.x|0,Y=v.y-cam.y|0,l=v.l;if(l>=2.5){g.fillStyle='rgba(18,12,28,.35)';g.fillRect(X-l*.7|0,Y,l*1.4|0,1)}eclat(g,v.m,v.f,l,v.r+(v.pose??v.t)*v.w,X,Y-v.z-l*.4)}}
function peindreFumees(){voltige();if(!fuG)return;fuG.peindre(g,Math.round(cam.x),Math.round(cam.y),vw,vh,.9)}
