'use strict';
// Les six événements de la 0.41.0 : la règle, sans écran. Pour chacun, pose(v) prépare la carte (rappelée après une reprise : elle doit donner le même terrain), tick(v,dt) fait avancer.
// Le dessin est dans evenements-scenes.js.
const hs=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
let hzN=0;const hz=()=>hs(hzN=(hzN+1)%997,3);   // pour ce qui ne fait que se dessiner (les casques qui volent) : sans toucher à la graine du jeu
// Un point le long d'une ligne brisée, u de 0 à 1
const surP=(P,u)=>{let L=0;const l=[];for(let i=1;i<P.length;i++)l.push(Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));L=l.reduce((a,b)=>a+b,0);let q=clamp(u,0,1)*L;for(let i=0;i<l.length;i++){if(q<=l[i]||i===l.length-1){const k=Math.min(1,q/l[i]);return[P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k]}q-=l[i]}};
const vide=(x,y,r)=>{arbres=arbres.filter(t=>Math.hypot(t.x-x,t.y-y)>r);decor=decor.filter(t=>Math.hypot(t.x-x,t.y-y)>r*.8)};
/* ---------- le feu qui court ---------- */
// Quand chaque case de quatre pixels s'allume. L'eau et la terre tassée l'arrêtent, le vent le pousse. Rien n'est tiré au sort : une reprise retrouve le même brûlis.
function courirFeu(v){const x0=Math.max(8,Math.min(...v.tas.map(q=>q.x))-230)|0,x1=Math.min(W-8,Math.max(...v.tas.map(q=>q.x))+230)|0,y0=8,y1=478,w=(y1-y0)>>2,h=(x1-x0)>>2,t=new Float32Array(w*h).fill(1e9),dur=new Float32Array(w*h),f=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+j*4+2,y=y1-i*4-2;let k=.62+.75*(.5+.5*Math.sin(x*.07+Math.sin(y*.05)*2))*(.5+.5*Math.sin(y*.09-x*.03))+hs(i,j)*.75;if(eauAt(x,y)>.02||ponts.some(p=>Math.abs(p.x-x)<44&&Math.abs(p.y-y)<60)||voies.places.some(p=>Math.hypot(p.x-x,p.y-y)<35+Math.sin(i*.9+j)*2))k=1e9;dur[j*w+i]=k}
  const q=v.tas[0],i0=(y1-q.y)>>2,j0=(q.x-x0)>>2;t[j0*w+i0]=0;f.push([0,j0*w+i0]);
  while(f.length){let m=0;for(let a=1;a<f.length;a++)if(f[a][0]<f[m][0])m=a;const[c,k]=f[m];f[m]=f[f.length-1];f.pop();if(c>t[k]+1e-4||c>v.fin)continue;const i=k%w,j=k/w|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if((a||b)&&i+a>=0&&i+a<w&&j+b>=0&&j+b<h){const n=(j+b)*w+i+a,z=c+Math.hypot(a,b)*4/v.vite*dur[n]*(v.souffle?(a>0?(b?.6:.3):a<0?4:2):a>0?.85:1.1);if(z<t[n]){t[n]=z;f.push([z,n])}}}
  v.plan={x0,y1,w,h,t};for(const q of v.tas)q.feu=t[((q.x-x0)>>2)*w+((y1-q.y)>>2)]}
const allume=(x,y)=>{const v=evc,p=v.plan;if(!p||v.t<0)return-1;const i=(p.y1-y)>>2,j=(x-p.x0)>>2;if(i<0||j<0||i>=p.w||j>=p.h)return-1;const q=v.t-.5-p.t[j*p.w+i];return q>0&&p.t[j*p.w+i]<v.fin?q:-1};
function meulesTick(v,dt){if(v.t<0)return;if(!v.t||!v.plan)courirFeu(v);v.t+=dt;
  for(const e of[...ennemis])if(!e.mort){const q=allume(e.x,e.y),c=ENNEMIS[e.t];if(q>=0&&q<v.feu&&!c.geant){toucher(e,e.max*(c.lourd?v.lourd:v.brule)*dt,1);e.ebloui=Math.max(e.ebloui||0,.3)}}
  for(const d of defs){let n=0;for(let a=0;a<8;a++){const q=allume(d.x+Math.cos(a*.785)*46,d.y+Math.sin(a*.785)*46);if(q>=0&&q<3.4)n++}if(n){d.trempe=.25;d.tousse=T}}
  for(const d of decor)if(d.n==='moyette'&&allume(d.x,d.y)>.6){d.n='cendre';d.i=0}
  if(v.t>12){v.t=-1;v.passe=1}}
// Projeté en l'air : un casque, un fusil, jamais un corps
function jeter(e,x,y,F){evc.vus.add(e);const c=ENNEMIS[e.t];if(c.geant){e.sonne=3;return}if(c.lourd){toucher(e,e.max*evc.lourd);e.sonne=3;return}evc.restes.push({x:e.x,y:e.y,t:0,k:hz(),vx:(e.x-x)*.8+(hz()-.3)*F,vy:(e.y-y)*2+(hz()-.5)*F*1.4,h:60+hz()*50});toucher(e,1e5);
  for(let i=morts.length-1,n=0;i>=0&&n<2;i--,n++)if(Math.abs(morts[i].x-e.x)<12&&Math.abs(morts[i].y-e.y)<14)morts.splice(i,1);for(let i=fx.length-1;i>=0;i--)if(/_chute$/.test(fx[i].n)&&Math.hypot(fx[i].x-e.x,fx[i].y-e.y)<2)fx.splice(i,1)}
function tunnelTick(v,dt){
  if(v.t<0&&!v.trou){if(phase!=='vague')return;if(v.charge>=1)v.su+=dt;const s=v.charge<1?v.charge*.74:.74+Math.min(1,v.su/v.sursis)*.26;v.tete_=Math.max(v.tete_,s);[v.x,v.y]=surP(v.pts,v.tete_);if(v.tete_>=1){v.derniere=vague;v.charge=0;v.sort=0;v.trou=T;S.boum(8,v.x,v.y);secousse=4}return}
  if(v.t>=0){v.t+=dt;const u=clamp((v.t-.35)/1.5,0,1),n=u*v.tete_*13|0;while(v.t>.35&&(v.rang||0)<=n&&v.rang!==99){const k=v.rang||0,s=v.tete_-k/13;if(s<0){v.rang=99;break}const[x,y]=surP(v.pts,s);v.rang=k+1;bombarder(x,y,k===0?15:11);secousse=Math.max(secousse,k?4:7);S.boum(k?8:15,x,y);(v.jets=v.jets||[]).push({x,y,t:T,g:k===0?1.5:1,s:k});
      for(let i=0;i<(k===0?3:k%2);i++)v.restes.push({x,y,t:0,k:hz(),vx:(hz()-.2)*50,vy:(hz()-.5)*110,h:90+hz()*60});for(const e of[...ennemis])if(!e.mort&&Math.hypot(e.x-x,e.y-y)<26)jeter(e,x,y,40)}
    if(v.t>4){v.t=-1;v.derniere=vague;recreuser(v)}return}
  // trop tard : ils sortent de terre
  if(v.trou&&v.sort<v.nb&&T-v.trou>1&&(v.at=(v.at||0)-dt)<0){v.at=.42;v.sort++;naitre({t:v.sort%4===3?'grenadier':'fantassin',x:v.x+5+alea()*8,y:v.y+(alea()-.5)*16,r:0,a:PI/2});}
  if(v.sort>=v.nb&&T-v.trou>9){v.vieux={x:v.x,y:v.y};recreuser(v)}}
function recreuser(v){v.trou=v.rang=v.su=v.tete_=v.sort=v.at=0;v.sil=null}
const finR=r=>1.02-.05*(r.i%3)-(r.i===4?.12:0);   // chaque rocher s'arrête un peu plus loin ou plus près
function rochersTick(v,dt){if(v.t<0)return;v.t+=dt;const q=v.t-.7;if(q<0){secousse=Math.max(secousse,1+v.t*3);return}
  for(const r of v.rocs){if(r.etat>1)continue;const l=q-r.ret*.8;if(l<0)continue;const av=r.u;if(!r.etat){r.etat=1;r.z=40;r.vz=30;r.vu=.13}
    r.vu=Math.min(.52,r.vu+dt*.3)*(r.u>.84?1-dt*2.6:1);r.u+=r.vu*dt;const f=finR(r);const[x,y]=surP(v.pas,r.u/f);const k=1-Math.min(1,r.u*3);r.x=x+(r.i%2?6:-6)*(1-k);r.y=y-r.dy*k-r.ec*(1-k);
    r.rot+=(r.u-av)*470/r.R*2.55;r.vz-=260*dt;r.z+=r.vz*dt;if(r.z<0){r.z=0;if(r.vz<-34){const F=-r.vz;r.vz=F*.46+(r.u<.75?22+alea()*34:0);secousse=Math.max(secousse,Math.min(6,1+r.g+F/60));if(F>50){S.boum(5+r.g*3,r.x,r.y);(v.chocs=v.chocs||[]).push({x:r.x,y:r.y,t:T,g:r.g})}}else r.vz=0}
    if(r.z<16){for(const e of[...ennemis])if(!e.mort&&!v.vus.has(e)&&Math.hypot(e.x-r.x,e.y-r.y)<r.R+(ENNEMIS[e.t].r||3)+3)jeter(e,r.x-14,r.y,50);for(const d of[...defs])if(!v.vus.has(d)&&Math.hypot(d.x-r.x,d.y-r.y)<r.R+6){v.vus.add(d);if(DEFENSES[d.id].trait){defs.splice(defs.indexOf(d),1);boum(d.x,d.y,14,40,true)}else blesserDef(d,st(d).pv*.25)}}
    for(const t of[...arbres])if(!t.tombe&&Math.hypot(t.x-r.x,t.y-r.y)<r.R+5)tomber(t,PI/3);
    if(r.u>=f||r.vu<.03){r.etat=2;r.z=0;r.pose=T}}
  if(q>5.5){v.t=-1;v.passe=1}}
// Le cratère de la mine : une cuvette de craie, à sec
function cuvette(cx,cy,R){for(let y=cy-R-8|0;y<cy+R+8;y++)for(let x=cx-R-8|0;x<cx+R+8;x++){if(!inb(x,y))continue;const k=y*W+x,a=Math.atan2(y-cy,x-cx),q=Math.hypot(x-cx,y-cy)/(R*contour(a,1.3))+N[k]*.05;if(q>=1)continue;const m=(a,b)=>{const u=clamp((q-a)/(b-a),0,1);return u*u*(3-2*u)},ra=Math.sin(a*13+q*4)*.12*m(.3,.6)*(1-m(.8,1));H[k]=-2+1.15*m(.2,.5)+2.6*m(.55,.86)-1.3*m(.86,1)+ra+N[k]*.12;M[k]=q<.3+N[k]*.06?BRULE:BOUE}touche(cx-R-9|0,cy-R-9|0,cx+R+9|0,cy+R+9|0)}
function garer(v){v.boum=v.u=v.va=v.sauve=v.fb=0;v.fus=[];v.cap=-PI*.1;v.charge=Math.min(v.charge,.999);[v.x,v.y]=v.arrive[0]}
const REGLES_EV={
 meules:{pose(v){v.tas=v.tas.map(([x,y],i)=>({x,y,i}));v.x=v.tas[0].x;v.y=v.tas[0].y;v.tas.forEach(q=>vide(q.x,q.y,30));if(v.passe)courirFeu(v)},
  tick:meulesTick},
 tunnel:{pose(v){recreuser(v);[v.x,v.y]=v.pts[0];for(let i=0;i<=20;i++){const[x,y]=surP(v.pts,i/20);vide(x,y,20)}},
  tick:tunnelTick},
 rochers:{pose(v){v.x=v.x0;v.y=v.y0;vide(v.x0,v.y0,64);for(const j of[-52,-18,18,52])vide(v.x0+28,v.y0+j,40);
  for(let y=v.y0-96|0;y<v.y0+96;y++)for(let x=v.x0-46|0;x<v.x0+72;x++){const k=y*W+x;if(M[k]===PIERRE&&H[k]>1.15){M[k]=HERBE;H[k]=.5}}touche(v.x0-50|0,v.y0-100|0,v.x0+80|0,v.y0+100|0);for(let i=0;i<=16;i++){const[x,y]=surP(v.pas,i/16);vide(x,y,i>14?30:14)}
    v.rocs=[[-42,1,.0,-20],[-17,2,.34,-6],[12,2,.1,12],[38,1,.62,24],[-29,0,.95,-30],[0,1,1.25,2],[26,0,1.5,30]].map(([dy,g,ret,ec],i)=>({dy,g,ret,ec,i,R:[9,12,15][g],u:0,z:0,vz:0,rot:i*3,x:v.x0,y:v.y0-dy,etat:0}));
  if(v.passe)for(const r of v.rocs){const f=finR(r),[x,y]=surP(v.pas,r.u=1/f>1?1:f);r.etat=2;r.x=x+(r.i%2?6:-6);r.y=y}},
  tick:rochersTick},
 camion:{pose(v){v.epaves=[];garer(v);const[x,y]=v.pts[0];vide(x,y,36);v.arrive.forEach(q=>vide(q[0],q[1],24))},
 tick(v,dt){const L=v.pts,n=L.length-1;
  if(v.boum){const a=T-v.boum;for(const f of v.fus)if(!f.mort&&a>f.d+f.vol){f.mort=1;boum(f.x,f.y,11,evc.fusees,false)}if(v.t>=0){v.t+=dt;if(v.t>9){v.t=-1;v.epaves.push({x:v.x,y:v.y,f:v.epave});garer(v)}}return}
  if(v.t<0&&v.charge<1){const u=Math.min(1,v.charge/.4),p=surP(v.arrive,u),q=surP(v.arrive,Math.min(1,u+.05));if(u<.95)v.cap=Math.atan2(q[0]-p[0],-(q[1]-p[1]));v.roule=u<1&&chargeEv(v);[v.x,v.y]=p}
  if(v.t<0)return;v.t+=dt;if(v.t<.55)return;v.va=Math.min(118,v.va+dt*105);v.u+=v.va*dt/(n*36);const p=surP(L,v.u),q=surP(L,Math.min(1,v.u+.03));if(v.u<.97){const a=Math.atan2(q[0]-p[0],-(q[1]-p[1]));v.cap=a}[v.x,v.y]=p;
  let gros=0;for(const e of[...ennemis])if(!e.mort){const r=Math.hypot(e.x-v.x,e.y-v.y);if(r<17&&!v.vus.has(e)&&!ENNEMIS[e.t].lourd)jeter(e,v.x,v.y+14,60);if(r<44)gros++}
  if(v.u>=1||v.u>.35&&(gros>=6||ennemis.some(e=>ENNEMIS[e.t].lourd&&!e.mort&&Math.hypot(e.x-v.x,e.y-v.y)<30))){v.boum=T;v.epave=(Math.round(v.cap/(PI/8))+32)%16;
   for(let i=0;i<4;i++)boum(v.x+(alea()-.5)*34,v.y+(alea()-.5)*44,i?17:30,i?90:260,true,1);for(const e of[...ennemis])if(!e.mort&&Math.hypot(e.x-v.x,e.y-v.y)<62)jeter(e,v.x,v.y,120);secousse=9;S.boum(18,v.x,v.y);
   for(let i=0;i<13;i++){const a=i*2.4+alea()*.6,r=60+alea()*85;v.fus.push({x:v.x+Math.cos(a)*r*.9,y:v.y+Math.sin(a)*r*1.25,d:.25+i*.2+alea()*.15,vol:.75+alea()*.4,h:60+alea()*70})}
   feux.push({x:v.x,y:v.y-8,t:22,s:1},{x:v.x+4,y:v.y+10,t:18,s:4})}}},
 mine:{pose(v){v.x=v.x0;v.y=v.y0;vide(v.x,v.y,34);for(let i=1;i<8;i++)vide(v.x0+(v.mx-v.x0)*i/8,v.y0+(v.my-v.y0)*i/8,12);vide(v.mx,v.my,44);v.fil=[[v.x0+5,v.y0-27]];for(let i=1;i<13;i++){const u=i/12;v.fil.push([v.x0+5+(v.mx-v.x0-5)*u+Math.sin(u*9)*7*Math.sin(u*PI),v.y0-27+(v.my-v.y0+27)*u+Math.cos(u*7)*5*Math.sin(u*PI)])}if(v.passe)v.boum=-99},
 tick(v,dt){if(v.boum)for(let j=(v.my-90)>>2;j<=(v.my+90)>>2;j++)for(let i=(v.mx-90)>>2;i<=(v.mx+90)>>2;i++)if(j>=0)wat[j*CW+i]=0;   // un trou de craie, sec
  if(v.t<0)return;v.t+=dt;if(v.t>.95&&v.t<1.75)secousse=Math.max(secousse,1+(v.t-.95)*5);
  if(v.t>1.75&&!v.boum){v.boum=T;for(const q of defs)if(Math.hypot(q.x-v.mx,q.y-v.my)<v.R+95){q.trempe=4;q.poud=T}bombarder(v.mx,v.my,32);decor=decor.filter(d=>Math.hypot(d.x-v.mx,d.y-v.my)>66);cuvette(v.mx,v.my,62);
   for(const e of[...ennemis])if(!e.mort){const r=Math.hypot(e.x-v.mx,e.y-v.my);if(r<v.R){if(r<v.coeur||ENNEMIS[e.t].lourd)jeter(e,v.mx,v.my,130);else{toucher(e,e.max*v.deg,1);e.sonne=Math.max(e.sonne||0,2)}}else if(r<v.R+70)e.sonne=Math.max(e.sonne||0,2)}secousse=12;S.boum(20,v.mx,v.my);eclairs.push({x:v.mx,y:v.my,r:260,t:.35});
   for(const t of arbres)if(!t.tombe&&Math.hypot(t.x-v.mx,t.y-v.my)<v.R+20)tomber(t,PI/3)}
  if(v.t>7){v.t=-1;v.passe=1}}},
 rafales:{pose(v){const[x,y]=v.src;v.tas=[{x,y,i:0}];v.x=x;v.y=y;v.raf=0;v.bois=[[0,0],[-20,8],[17,11],[-9,-19],[10,-15],[-34,-6]].map(([a,b],i)=>({x:x+a,y:y+b,v:i%4,feu:30,brule:0}));vide(x,y,42);arbres.push(...v.bois);feuillage()},
 tick(v,dt){for(const t of v.bois)t.feu=30;v.raf+=((v.t>=0&&v.t<4.6?1:0)-v.raf)*Math.min(1,dt*3);if(v.t<0)return;if(!v.t||!v.plan){v.vieux=v.toile||v.vieux;v.toile=null;courirFeu(v)}v.t+=dt;
  for(const e of[...ennemis])if(!e.mort){const q=allume(e.x,e.y),c=ENNEMIS[e.t];if(q>=0&&q<v.feu&&!c.geant){toucher(e,e.max*(c.lourd?v.lourd:v.brule)*dt,1);e.ebloui=Math.max(e.ebloui||0,.4)}}
  for(const t of arbres)if(!t.feu&&!t.tombe){const q=allume(t.x,t.y);if(q>0&&q<.3)t.feu=6+alea()*5}
  for(const d of defs){let n=0;for(let a=0;a<8;a++){const q=allume(d.x+Math.cos(a*.785)*44,d.y+Math.sin(a*.785)*44);if(q>=0&&q<1.6)n++}if(n){d.tousse=T;blesserDef(d,n*dt*v.roussit)}}
  if(v.t>9)v.t=-1}}
};
