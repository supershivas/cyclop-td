'use strict';
// Où la fumée sert : la bataille, la carte, l'intro, les scènes et les écrans de choix. Le moteur est dans js/fumee.js.
/* ---------- la bataille : une seule grille, posée sur tout le terrain ---------- */
const fuE=new WeakMap();let fuG=null,fuPlan=null,fuT=0,fuVu=new WeakSet(),fuR={};
const FXx=(x,y)=>HT-1-y,cadence=(cle,par,dt)=>{const v=(fuR[cle]||0)+par*dt,n=v|0;fuR[cle]=v-n;return n};   // tant par seconde, quel que soit le rythme de l'écran
function fumer(genre,x,y,o,dy=0){fuG.emettre(genre,FXx(x,y),x+dy,o)}
const ventDe=()=>{const A=fr();return A.vent?[-34,2]:meteo==='orage'?[-22,1]:[7,0]};
function fumees_(dt){
  if(fuPlan!==plan||!fuG){fuPlan=plan;fuG=new Fumee(HT,W,{cell:8,max:460,vent:ventDe()});fuR={};fuVu=new WeakSet()}
  if(!dt)return;fuG.vent=ventDe();const neige_=!!mission.neige,sol_=blanche()?'blanche':'terre';
  // les explosions : une boule de feu, de la terre soulevée, et l'air qui pousse tout autour
  for(const f of fx)if(f.n==='explosion'&&f.t>=0&&!fuVu.has(f)){fuVu.add(f);if(!enVue(f.x,f.y,120))continue;const R=f.R||10,X=FXx(f.x,f.y);if(neige_){fuG.souffle(X,f.x,90,R*4);fumer('blanche',f.x,f.y,{n:4+R*.5|0,r:R*.42,etal:R*.8,vie:.55,vy:-16},-4);continue}
    fuG.souffle(X,f.x-4,60+R*9,R*5);fumer('noire',f.x,f.y,{n:3+R*.55|0,r:R*.56,etal:R*.75,chaud:1.1,vy:-24-R,vie:.62},-6);fumer(sol_,f.x,f.y,{n:3+R*.3|0,r:R*.42,etal:R*1.5,vie:.8},2)}
  // ce que la simulation annonce : poussière, vapeur, chantier
  for(const f of fumees)if(f.t>=0&&!fuVu.has(f)){fuVu.add(f);if(enVue(f.x,f.y,40)&&!neige_)fumer(f.n==='fumee'?'grise':sol_==='terre'&&f.d<2?'terre':'blanche',f.x,f.y,{r:f.n==='fumee'?6:4.5,vie:Math.min(1.1,f.d/2.6),vy:-8},-4)}
  // les feux : plus ils sont gros, plus la colonne est noire et haute
  const feu=(cle,x,y,t,h=0)=>{if(!enVue(x,y,110))return;for(let n=cadence(cle,[1.2,2,3,3.6,4.4][t],dt);n>0;n--)fumer('noire',x,y,{r:[2.6,3.6,5,6.4,8][t],vy:-22-t*5,chaud:.34,vie:.75+t*.14,etal:2+t*1.6},-[6,12,20,30,42][t]*.8-h)};
  let k=0;for(const d of decor)if(d.n==='feu')feu('d'+k++,d.x,d.y,tailleFeu(d.x,d.y));k=0;for(const t of arbres)if(t.feu&&k<26)feu('a'+k++,t.x,t.y,3,8);k=0;for(const f of feux)feu('f'+k++,f.x,f.y,f.t>6?2:f.t>2.5?1:0);
  for(const d of decor)if(d.n==='char'||/^ep_/.test(d.n)&&!neige_)if(enVue(d.x,d.y,60))for(let n=cadence('e'+(d.x|0)+(d.y|0),1.1,dt);n>0;n--)fumer('noire',d.x,d.y,{r:4,vy:-18,vie:.7},-20);
  // les bouches à feu, une bouffée dans l'axe du tir
  if(!neige_)for(const d of defs){const t=depuis(d.tire);if(t<.1&&fuR['t'+d.k]!==d.tire&&/^(canon|schneider|crapouillot)$/.test(d.id)&&enVue(d.x,d.y,50)){fuR['t'+d.k]=d.tire;const l=d.id==='crapouillot'?6:24,c=Math.cos(d.a),s=Math.sin(d.a);fumer('blanche',d.x+c*l,d.y+s*l,{n:d.id==='crapouillot'?5:8,r:4.6,vx:-s*95,vy:d.id==='crapouillot'?-70:c*95-8,vie:.62,etal:5},-7)}}
  for(const e of ennemis){const c=ENNEMIS[e.t];if(e.mort||!enVue(e.x,e.y,90))continue;const t=depuis(e.tire);
    if(!neige_&&c.canon&&e.but&&t<.1&&fuE.get(e)!==e.tire){fuE.set(e,e.tire);const X=PX(e.but.x,e.but.y)-PX(e.x,e.y),Y=PY(e.but.x,e.but.y)-PY(e.x,e.y),l=Math.hypot(X,Y)||1,r=c.geant?c.r*1.2:24;fuG.emettre('grise',FXx(e.x,e.y)+X/l*r,e.x-9+Y/l*r,{n:c.geant?12:7,r:c.geant?6:4.6,vx:X/l*100,vy:Y/l*100-8,vie:.7,etal:6})}
    if(c.lourd&&!e.stop&&!neige_&&!c.fixe)for(let n=cadence('v'+(e.k*1e5|0),c.geant?4:2.2,dt);n>0;n--){fumer('noire',e.x-Math.cos(e.a)*c.r*.7,e.y-Math.sin(e.a)*c.r*.7,{r:c.geant?5:3.4,vy:-20,vie:.55},-(c.geant?hauteurDe(e.t)*.8:20));fumer(sol_,e.x-Math.cos(e.a)*c.r,e.y-Math.sin(e.a)*c.r,{r:4,vie:.6,etal:8})}
    else if((e.t==='cavalier'||e.t==='bobine')&&!e.stop)for(let n=cadence('v'+(e.k*1e5|0),5,dt);n>0;n--)fumer(mission.usine?'grise':sol_,e.x-Math.cos(e.a)*8,e.y-Math.sin(e.a)*8,{r:2.8,vie:.42,vy:-4});
    if(c.feu&&e.but&&t<.3)for(let n=cadence('j'+(e.k*1e5|0),7,dt);n>0;n--)fumer('noire',e.but.x,e.but.y,{r:4,vy:-24,vie:.6,chaud:.5},-10)}
  for(const d of defs)if(DEFENSES[d.id].roues&&(d.va||d.m)&&enVue(d.x,d.y,40))for(let n=cadence('r'+d.k,3,dt);n>0;n--){fumer(sol_,d.x-Math.cos(d.cap)*14,d.y-Math.sin(d.cap)*14,{r:3.4,vie:.5});fumer('grise',d.x-Math.cos(d.cap)*12,d.y-Math.sin(d.cap)*12,{r:2.6,vie:.4,vy:-14},-12)}
  for(const f of fours)if(enVue(f.x,f.y,130))for(let n=cadence('o'+f.s,f.mort?3:7,dt);n>0;n--){const q=n&1?-12:12;f.mort?fumer('noire',f.x,f.y,{r:7,vy:-20,chaud:.5,etal:16},-10):fuG.emettre('noire',FXx(f.x,f.y)+q,f.x-64,{r:5,vy:-34,chaud:.45,vie:.9})}
  // l'écran de fumée et le gaz : la simulation dit où, les volutes font le reste
  for(const[i,r]of rideaux.entries())if(enVue(r.x,r.y,130)&&r.t>1.2)for(let n=cadence('w'+i,r.d-r.t<.6?90:26,dt);n>0;n--){const a=fuG.al()*6.28,l=Math.sqrt(fuG.al())*r.r*.92;fumer('blanche',r.x+Math.cos(a)*l*.8,r.y+Math.sin(a)*l,{r:11,vie:1.25,vy:-3})}
  k=0;for(const z of gazs){k++;if(enVue(z.x,z.y,40))for(let n=cadence('g'+k,1.5,dt);n>0;n--)fumer('gaz',z.x,z.y,{r:9,etal:12,vie:.9})}
  fuG.pas(dt)}
function peindreFumees(){if(!fuG)return;fuG.peindre(g,Math.round(cam.x),Math.round(cam.y),vw,vh,.9)}
// Début de bataille : la fumée couvre l'écran, puis un coup de vent la chasse
function leverRideau(){fumees_(0);if(!sec||!fuG)return;const w=Math.min(vw,620),n=Math.min(150,w*vh/900|0);for(let i=0;i<n;i++)fuG.emettre(mission.neige||blanche()?'blanche':fr().sombre||mission.usine?'noire':'terre',cam.x+fuG.al()*vw,cam.y+fuG.al()*vh*1.05,{r:15*Math.max(1,vh/330),vie:.5+fuG.al()*.4,etal:6});fuG.souffle(cam.x+vw/2,cam.y+vh/2,230,vw*.7)}
/* ---------- les écrans : une fumée légère entre l'affiche et les cartes ---------- */
// Couleur des volutes d'après la mission, puis d'où elles viennent
const TON_F={col:'blanche',treve:'rose',saillant:'gaz',canal:'blanche',redoute:'nuit',cretes:'or',fort:'blanche',voie:'nuit',oise:'nuit',caillebotis:'nuit',lisiere:'blanche',meuse:'or',coquelicots:'blanche'};
let voS=null;
function fumeeEcran(cle,w,h,genre,force){if(!voS||voS.cle!==cle||voS.w!==w||voS.h!==h){voS={cle,w,h,genre,force,f:new Fumee(w,h,{cell:10,max:200,vent:[14,0]}),r:0,t:0};for(let i=0;i<70;i++)animerFumeeEcran(1/15)}return voS}
function animerFumeeEcran(dt){const s=voS;if(!s)return;s.t+=dt;s.r+=dt*s.force;while(s.r>1){s.r--;const f=s.f,a=f.al(),bas=a<.55;bas?f.emettre(s.genre,f.al()*s.w*1.1-s.w*.1,s.h+6-f.al()*8,{r:s.h*.05+f.al()*s.h*.03,vy:-10,vx:8,vie:1.5}):f.emettre(s.genre,[.12,.36,.86][(a*97|0)%3]*s.w,s.h*.8,{r:s.h*.026,vy:-26,vie:1.7,chaud:s.genre==='noire'?.4:0})}
  if((s.t*.23|0)!==((s.t-dt)*.23|0))s.f.souffle(s.f.al()*s.w,s.h*.8,46,s.h*.5);s.f.pas(dt)}
let voT=0;
function animerVolutes(dt){const c=$('volutes'),id=document.querySelector('.ecran.vu')?.id,oui=/^(herosE|bonus|arbre|neuf)$/.test(id||'')&&!$('toile').hidden;c.hidden=!oui;if(!oui||calmeI()&&voT)return;const[W_,H_]=tailleScene(),h=Math.round(clamp(H_/2,190,300)),w=Math.round(h*W_/H_),m=missionSel;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  fumeeEcran('choix'+m,w,h,TON_F[m]||'noire',7);animerFumeeEcran(dt);voT+=dt;const x=c.getContext('2d');x.clearRect(0,0,w,h);voS.f.peindre(x,0,0,w,h,.62)}
