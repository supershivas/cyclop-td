'use strict';
// Les six événements de la 0.44.0 (choix de Jérôme sur films) : la règle, sans écran. Même contrat que evenements-regles.js ; le dessin est dans evenements-scenes2.js.
// Un bruit qui se répète tous les 256 pixels, calculé une fois : le lire coûte presque rien. L'avalanche, la marée et la brume le partagent.
const grainM=(x,y)=>{const q=Math.sin(x*12.9898+y*78.233)*43758.5453;return q-Math.floor(q)};
const bruitA=(()=>{const c={};return n=>{if(c[n])return c[n];const t=new Float32Array(65536),q=256/n;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const a=x/n|0,b=y/n|0,u=x/n-a,v=y/n-b,G=(i,j)=>grainM((i%q)+n*7,(j%q)+n*3),l=(p,r,k)=>p+(r-p)*k*k*(3-2*k);t[y<<8|x]=l(l(G(a,b),G(a+1,b),u),l(G(a,b+1),G(a+1,b+1),u),v)}return c[n]=t}})();
const liA=(t,x,y)=>t[(y&255)<<8|x&255],douxA=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
const liB=(n,x,y)=>liA(bruitA(n),x|0,y|0);
/* ---------- la Somme : la brume et les fusées ---------- */
REGLES_EV.fusees={pose(v){v.br=0;v.feux_=[]},tick(v,dt){
  const but=v.t>=0?(v.t>12?.6:.95):phase==='prep'?.2:v.passe?.35:.35+.65*v.charge;v.br+=clamp(but-v.br,-dt*.3,dt*.3);
  if(v.t<0)return;v.t+=dt;v.lum.forEach(([x,y],i)=>{const t=v.t-.3-i*.45;if(t<0)return;let f=v.feux_[i];if(!f){const l=ennemis.filter(e=>!e.mort&&e.y>60&&!v.feux_.some(q=>q&&Math.hypot(q.vx_-e.x,q.vy_-e.y)<100)),m=l.map(a=>[l.filter(b=>dst(a,b)<70).length,a]).sort((a,b)=>b[0]-a[0])[0];const X_=m?m[1].x-6:x,Y_=m?m[1].y+(i?-34:14):y;f=v.feux_[i]={i,x:X_,y:Y_,vx_:X_,vy_:Y_,k:0}}f.t=t;if(t<1.1)return;const u=t-1.1;f.x=f.vx_+u*2;f.y=f.vy_+u*6;f.z=118-u*7;f.k=Math.min(1,u*3)*clamp((11.4-u)/2,0,1);if(!f.o){f.o=1;S.boum(6,f.x,f.y)}
    for(const e of ennemis)if(!e.mort&&dst(e,f)<v.R*f.k){e.vu=.6;e.ebloui=Math.max(e.ebloui||0,.4)}});
  if(v.t>14)finirEv(v)}};
/* ---------- le bourbier : la pièce s'enlise, on la tire de là ---------- */
// Demande de Jérôme : plusieurs touchers. Le premier appelle les hommes ; chacun des suivants fait tirer tout le monde d'un coup. Rien ne se perd si l'on s'arrête.
const TIREURS=6,TRACTIONS=4;
const tirerBoue=()=>{const v=evc;if(T-v.der<.4)return;v.coups++;v.der=T;secousse=Math.max(secousse,1+v.coups);S.boum(3+v.coups*2,v.d.x,v.d.y)};
REGLES_EV.boue={pose(v){v.enf=v.coups=v.tire=v.effort=0;v.der=-9;v.u=-1;v.d=null;v.h=null},tick(v,dt){
  if(v.d&&!defs.includes(v.d)){if(v.t>=0)return finirEv(v);v.d=null}      // démontée ou perdue : la boue cherche une autre pièce
  if(phase!=='vague'&&v.d&&!v.passe){if(v.t<0){v.d=null;v.charge=Math.min(v.charge,.1);v.enf=0;return}v.coups=TRACTIONS}   // la vague est finie : on ne laisse pas une pièce dans la boue
  if(!v.d&&!v.passe&&(v.charge>.15)){const l=defs.filter(d=>!DEFENSES[d.id].trait&&!DEFENSES[d.id].mobile&&d!==hero&&d.id!==hero?.id).sort((a,b)=>(b.id==='canon')-(a.id==='canon')||dst(a,v)-dst(b,v));v.d=l[0]||null;if(v.d){v.x=v.d.x;v.y=v.d.y}}
  const d=v.d;if(!d&&!v.passe)v.charge=Math.min(v.charge,.16);if(!d||v.passe)return;if(v.t<0){v.enf=douxA(.2,1,v.charge)*.92+(v.charge>=1?Math.min(.08,(T-v.pret)*.03):0);if(v.enf>.5)d.neige=.12;return}
  if(!v.t){v.enf0=v.enf;v.h=Array.from({length:TIREURS},(_,i)=>({i,c:i&1,r:i>>1,k:hs(i,9),x0:d.x+(i&1?26:-6)+hs(i,4)*8,y0:d.y+190+i*13,x:0,y:0}))}v.t+=dt;const t=v.t,s=T-v.der;
  const p=v.coups?(v.coups-1+douxA(0,.36,s))/TRACTIONS:0;v.effort=v.coups&&s<.5?1:0;if(!v.fini){v.enf=v.enf0*(1-p);d.neige=.12;v.tire=t>1.5&&v.coups<TRACTIONS?1:0}
  if(v.coups>=TRACTIONS&&s>.34&&!v.fini){v.fini=1;v.enf=0;v.ft=t;for(const e of ennemis)if(!e.mort&&dst(e,d)<96){e.ebloui=5;e.boueux=T+5}}
  v.u=v.fini?t-v.ft:-1;
  for(const h of v.h){const a=douxA(0,1.4,t-h.r*.05),r=v.u>1.5+h.i*.07?v.u-1.5-h.i*.07:0,x1=d.x+(h.c?19:-3),y1=d.y+42+h.r*17+h.c*6;h.x=h.x0+(x1-h.x0)*a;h.y=h.y0+(y1-h.y0)*a+p*17+r*52;h.m=a<1||r>0?1:0;h.v=r>0?1:0}
  if(v.u>4)finirEv(v)}};
/* ---------- les caillebotis : la marée ---------- */
const eauA=(x,y)=>wat[Math.min(CHh-1,y/(HT/CHh)|0)*CW+Math.min(CW-1,x/(W/CW)|0)]>.05;
REGLES_EV.maree={pose(v){v.m=0;v.haut=0;v.rv=new Float32Array(HT);for(let y=0;y<HT;y++){let x=120;while(x<250&&eauA(x,y))x++;v.rv[y]=x>249?190:x}const s=Float32Array.from(v.rv);for(let y=0;y<HT;y++){let a=0,n=0;for(let k=-9;k<10;k++){const u=clamp(y+k,0,HT-1);a+=s[u];n++}v.rv[y]=a/n}},tick(v,dt){
  if(v.t<0){v.m=v.passe?0:Math.max(0,v.charge-.5)*.16;return}v.t+=dt;const t=v.t,hausse=t<4?(douxA(.3,2,t)*.5+douxA(1.9,3.9,t)*.5):1,m=t<10.5?hausse:1-douxA(10.5,14.5,t);v.m=.08+m*.92;if(t>14.5)v.m=.08*(1-douxA(14.5,16,t));if(m>=v.haut){v.haut=m;v.sec=T}v.monte=t<3.9?1:0;if(v.monte)secousse=Math.max(secousse,1.6);
  for(const e of[...ennemis])if(!e.mort){const p=bordM(v,e.y)-e.x;if(p<2)continue;const c=ENNEMIS[e.t];e.ebloui=.25;if(!v.vus.has(e)&&v.monte&&p<40){if(!c.lourd&&!c.geant&&hs(e.k*99|0,4)<.62){emporter(e,0)}else{v.vus.add(e);toucher(e,e.max*(c.geant?.05:.35));if(!e.mort)e.sonne=1.2}}}
  for(const d of defs)if(bordM(v,d.y)-d.x>0){d.trempe=.2;d.bain=T}
  if(t>16)finirEv(v)}};
const bordM=(v,y)=>{const k=clamp(y|0,0,HT-1);return v.rv[k]+v.m*(v.loin-190)*(.74+.26*liB(128,y,40)+.17*liB(64,y,7)+.07*liB(32,y,60)+.03*liB(16,y,20))+(Math.sin(T*1.25+y*.011)*5+Math.sin(T*2.1+y*.05)*2.4)*Math.min(1,v.m*3)};
/* ---------- la dernière crête : la foudre ---------- */
const EFFORTS_=[.7,1.75,2.7,3.75,4.8];
REGLES_EV.foudre={pose(v){v.nu=0;v.coups=[];v.brul=[]},tick(v,dt){v.nu+=clamp((v.t>=0?1:v.passe?0:v.charge)-v.nu,-dt*.35,dt*.6);if(v.t<0)return;v.t+=dt;
  EFFORTS_.forEach((h,i)=>{if(!v.coups[i]&&v.t>h-.55){const pris_=new Set(v.coups.map(c=>c&&c.o)),l=ennemis.filter(e=>!e.mort&&e.y>60&&!pris_.has(e)&&!v.coups.some(c=>c&&!c.def&&dst(c,e)<34)),gr=l.filter(e=>ENNEMIS[e.t].lourd).sort((a,b)=>ENNEMIS[b.t].r-ENNEMIS[a.t].r),b=defs.filter(d=>!DEFENSES[d.id].trait&&!DEFENSES[d.id].mobile);let o=i===2?b.find(d=>placeA(d.x,d.y,2)?.g==='butte')||b[0]:gr[0];if(!o)o=paquets().find(e=>l.includes(e))||l[0]||paquets()[0];if(o)v.coups[i]={o,def:defs.includes(o),x:o.x,y:o.y,t:T+.55,i}}
    const c=v.coups[i];if(!c||c.fait)return;if(!c.o.mort){c.x=c.o.x;c.y=c.o.y}if(v.t<h)return;c.fait=1;c.t=T;c.l=[];S.boum(18,c.x,c.y);secousse=Math.max(secousse,6);v.brul.push({x:c.x,y:c.y,t:T,i});
    if(c.def){blesserDef(c.o,st(c.o).pv*.3);c.o.trempe=5;c.o.noirci=T+5}for(const e of[...ennemis])if(!e.mort&&dst(e,c)<(c.def?0:36)){const q=ENNEMIS[e.t];c.l.push(e);if(q.lourd){toucher(e,e.max*(q.geant?.15:v.lourd));e.sonne=4;e.elec=T+4}else{e.sonne=3.2;e.elec=T+3.2;e.noirci=T+9;toucher(e,Math.min(e.pv-1,e.max*.7))}}});
  if(v.t>7)finirEv(v)}};
/* ---------- la trêve : le traîneau ---------- */
REGLES_EV.traineau={pose(v){v.cad=[];v.n_=0},tick(v,dt){if(v.t<0)return;v.t+=dt;v.sy=820-v.t*104;v.sx=v.x-36+Math.sin(v.t*.8)*26;v.z=74+Math.sin(v.t*2.2)*6;
  if(v.t>1.2+v.n_*.42&&v.n_<13&&v.sy>90){const i=v.n_++,nous=i%4===1&&v.sy>300,l=ennemis.filter(e=>!e.mort&&!ENNEMIS[e.t].geant&&!e.cad&&Math.abs(e.y-v.sy+20)<120&&Math.abs(e.x-v.sx)<150).sort((a,b)=>Math.abs(a.y-v.sy)-Math.abs(b.y-v.sy)),c=l[i%3]||null,x=nous||!c?v.sx+(i%2?1:-1)*(34+hs(i,2)*50):c.x+(hs(i,4)-.5)*20,y=nous||!c?v.sy-20-hs(i,3)*30:c.y+14;v.cad.push({x:clamp(x,X0+20,X1-20),y,x0:v.sx,y0:v.sy+34,z0:v.z,t:0,nous,i,l:[]})}
  for(const c of v.cad){const a=c.t;c.t+=dt;if(a<1.05&&c.t>=1.05){S.boum(3,c.x,c.y);if(c.nous){colis.push({x:c.x,y:c.y,t:.9,v:45,c:0});c.fini=1}else for(const e of ennemis.filter(e=>!e.mort&&!e.cad&&!ENNEMIS[e.t].geant&&dst(e,c)<74).sort((a,b)=>dst(a,c)-dst(b,c)).slice(0,4)){e.cad=c;c.l.push(e)}}
    if(c.fini||c.t<1.05)continue;c.l=c.l.filter(e=>!e.mort);c.l.forEach((e,i)=>{const q=i/Math.max(1,c.l.length)*6.283+.6,x=c.x+Math.sin(q)*15,y=c.y+Math.cos(q)*17,d=Math.hypot(x-e.x,y-e.y);e.sonne=.12;if(d>2.5){const s=Math.min(d,46*dt);e.x+=(x-e.x)/d*s;e.y+=(y-e.y)/d*s;e.court=T;e.vers=Math.atan2(y-e.y,x-e.x)}else e.vers=Math.atan2(c.y-e.y,c.x-e.x)});
    if(c.t>4.4&&!c.ouvert)c.ouvert=T;if(c.t>8.4){c.fini=2;for(const e of c.l){e.sonne=0;const x=e.x,y=e.y;toucher(e,1e5)}}}
  if(v.t>11)finirEv(v)}};
/* ---------- l'usine : le pont roulant ---------- */
const COULE_P=2.35,VERS_P=58,LONG_P=172;
REGLES_EV.coulee={pose(v){v.gx=352;v.gy=196;v.pen=0;v.plein=0},tick(v,dt){
  if(v.t<0){v.plein=v.passe?0:v.charge;if(!v.passe){v.gx=352;v.gy=196+Math.sin(T*.5)*2}return}
  if(!v.t){let m=-1;for(const x of[212,352,492]){const l=ennemis.filter(e=>!e.mort&&Math.abs(e.x-x)<40&&e.y>110&&e.y<640);if(l.length>m){m=l.length;v.lx=x;const s=l.map(e=>e.y).sort((a,b)=>b-a);v.ly=clamp((s[s.length>>3]||360)+34,250,620)}}v.gx0=v.gx;v.gy0=v.gy;v.dep=T}v.t+=dt;const t=v.t,k=douxA(0,1.7,t);v.gx=v.gx0+(v.lx-v.gx0)*k;v.gy=v.gy0+(v.ly-54-v.gy0)*k-clamp(t-COULE_P,0,LONG_P/VERS_P)*VERS_P;v.pen=clamp((t-1.75)/.55,0,1)*(1-douxA(COULE_P+LONG_P/VERS_P,COULE_P+LONG_P/VERS_P+.6,t));v.verse=t>COULE_P-.12&&t<COULE_P+LONG_P/VERS_P+.1?1:0;v.plein=1-clamp((t-COULE_P)/(LONG_P/VERS_P),0,1)*.97;
  if(v.verse)secousse=Math.max(secousse,1.4);for(const e of[...ennemis])if(!e.mort){const a=ageM(v,e.x,e.y);if(a<0||a>5)continue;const c=ENNEMIS[e.t];if(c.geant){toucher(e,e.max*.03*dt,1);continue}e.sonne=.2;e.fond=(e.fond||0)+dt;if(e.fond>.55&&!v.vus.has(e)){v.vus.add(e);v.restes.push({x:e.x,y:e.y,t:0,k:e.k,n:c.sprite,a:e.a});const n=morts.length;toucher(e,1e6,1);morts.length=Math.min(morts.length,n);fx=fx.filter(f=>!(/_chute$|explosion/.test(f.n)&&Math.hypot(f.x-e.x,f.y-e.y)<3))}}
  if(t>14)finirEv(v)}};
const ageM=(v,x,y)=>{if(!(v.t>=0)&&!v.passe||v.lx==null)return-1;const u=v.ly-y,n=liB(16,y+40,x)*.62+liB(8,y,x+30)*.38,uu=clamp(u,0,LONG_P),d=Math.hypot(x-v.lx-Math.sin(y*.05)*4,u-uu)/(38*(.5+n*.95));if(d>1)return-1;return T-v.dep-COULE_P-uu/VERS_P-d**1.7*1.15};
