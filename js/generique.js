'use strict';
// La bande-son de l'intro : une seule piste stéréo, fabriquée d'un bloc, donc toujours calée à l'image (data/generique.js donne les instants).
// Mêmes matières que le reste du jeu (air, bois, peau, corne en ré) : ni sifflet, ni note tenue dans l'aigu.
const DUREE_G=6.6;
// Un générateur : il rend la main après chaque son, sinon le téléphone se figeait plus d'une seconde au chargement (js/son.js le fait avancer par petites tranches).
function*bandeSon(){
  const{TP,r,neuf,pb,ph,bruit_,env,onde,vague_,air,bois,peau,explosion,mix}=MAT_SON,P=PLANS,G=neuf(DUREE_G),D=neuf(DUREE_G);
  // pose un son à l'instant t ; c : de -1 (gauche) à 1 (droite), fixe ou de l'un à l'autre
  const pose=(x,t,v,c=0,c2=c)=>{let m=1e-9;for(const q of x)m=Math.max(m,Math.abs(q));const s=Math.round(t*FE),n=x.length;v*=(t<P.noir?.55:1)/m;for(let i=0;i<n&&i+s<G.length;i++){if(i+s<0)continue;const a=(c+(c2-c)*i/n+1)*Math.PI/4;G[i+s]+=x[i]*v*Math.cos(a);D[i+s]+=x[i]*v*Math.sin(a)}};
  const souffle=(d,f,g)=>vague_(pb(ph(bruit_(d),180),t=>f+(g-f)*t/d),d*.55,d*.4);
  // la corne : des dents de scie sourdes qui s'ouvrent puis se ferment
  const corne=(d,l,ouv,mont,desc)=>{const x=neuf(d);for(const f of l)for(const k of[.994,1.007]){let p=Math.random();for(let i=0;i<x.length;i++){p+=f*k/FE;x[i]+=(p%1)*2-1}}return vague_(pb(x,t=>220+ouv*Math.exp(-t/(d*.35))),mont,desc)};
  // la clameur : des voix d'hommes, chacune sa hauteur, passées dans une bouche ouverte
  const bouche=(x,f,q)=>{const w=TP*f/FE,a=Math.sin(w)/(2*q),c=2*Math.cos(w),y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=(a*(x[i]-x2)+c*y1-(1-a)*y2)/(1+a);x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y};
  const clameur=d=>{const x=neuf(d);for(let k=0;k<16;k++){const f=r(125,250),t0=r(0,.09),v=r(.5,1),tr=r(4,7);let p=Math.random();for(let i=t0*FE|0;i<x.length;i++){const t=i/FE-t0;p+=f*(1+.22*Math.min(1,t/.3)+.02*Math.sin(TP*tr*t))/FE;x[i]+=((p%1)*2-1)*v*Math.min(1,t/.06)}}const b=bruit_(d);for(let i=0;i<x.length;i++)x[i]+=b[i]*5;
    return vague_(pb(mix([bouche(x,720,5),1],[bouche(x,1150,6),.6],[bouche(x,380,3),.5]),2600),.1,d*.45)};
  // l'acier : quelques modes qui ne s'accordent pas, éteints vite
  const acier=(f,tau)=>mix(...[[1,1],[1.51,.7],[2.32,.5],[3.13,.26]].map(([k,v])=>[env(onde(tau*6,f*k,f*k*.996,.1),.003,tau/k**.7),v]));
  const coup=(t,f,v,c=0)=>{pose(peau(f,.17),t,v,c);pose(onde_(f*.62,.34),t,v*.7,c)},onde_=(f,tau)=>env(onde(tau*5,f*1.9,f,.045),.004,tau);
  yield;
  // --- une rumeur monte sous les regards
  pose(vague_(pb(ph(bruit_(P.ombre+.1),45),t=>150+260*(t/P.ombre)**2),P.ombre*.92,.15),0,.3);yield;pose(corne(P.ombre,[73.4,110],420,P.ombre*.85,.12),0,.16);
  yield;
  // --- les regards : une peau, un froissement qui traverse avec la bande, un éclat dans l'œil
  coup(P.capitaine,73,.8,-.2);pose(souffle(.34,1500,420),P.capitaine,.42,-.9,.5);pose(bois(587.3,.12),P.capitaine+.3,.13,.2);
  coup(P.tireuse,82,.85,.2);pose(souffle(.32,1700,460),P.tireuse,.44,.9,-.5);pose(bois(698.5,.12),P.tireuse+.29,.13,-.1);
  for(let i=0;i<3;i++){const t=P.trois[i];yield;const s=i%2?1:-1;coup(t,[98,110,130.8][i],.72+i*.08,s*.3);pose(bois([293.7,349.2,440][i],.07),t,.34,s*.4);pose(souffle(.2,1900,600),t-.02,.34,s*.9,-s*.4)}
  yield;
  // --- la charge : les voix, le galop des souliers, un obus derrière
  pose(clameur(P.ombre-P.charge+.12),P.charge-.03,.62,-.35,.35);yield;coup(P.charge,65,.85);for(let i=0;i<9;i++)pose(peau(r(105,150),.035),P.charge+.02+i*.052+r(0,.012),r(.16,.3),r(-.7,.7));pose(explosion(1,1500,70,.2),P.charge+.17,.34,.6);
  yield;
  // --- le noir : tout tombe, la machine respire ; les yeux claquent et la corne gronde
  pose(vague_(mix([onde(1,43,39,.4),1],[onde(1,86,78,.4),.6],[pb(ph(bruit_(1),60),190),1.4]),.1,.35),P.ombre,.6);pose(env(pb(ph(bruit_(.4),500),1500),.05,.09),P.ombre+.03,.16,-.5);
  for(const c of[-.4,.4])pose(bois(98,.05),P.yeux+(c>0?.03:0),.5,c);pose(corne(.62,[36.7,73.4,110,155.6],1900,.03,.36),P.yeux,.75);coup(P.yeux,58,.7);
  yield;
  // --- la gueule : l'air est aspiré, de plus en plus haut, puis plus rien
  {const d=P.noir-P.gueule;coup(P.gueule,52,.6);pose(vague_(mix([air(d,t=>120+520*(t/d)**2,60),1],[pb(ph(bruit_(d),150),t=>300+1700*(t/d)**2),1.6]),d*.9,.02),P.gueule,.62)}
  const seuil=Math.round(P.noir*FE),q0=.012*FE|0,q1=Math.round(P.impact*FE);for(let i=seuil-q0;i<q1;i++){const k=i<seuil?(seuil-i)/q0:0;G[i]*=k;D[i]*=k}   // le silence d'une image
  yield;
  // --- l'impact, puis le titre
  pose(explosion(2.2,3000,48,.42),P.impact,1.15);yield;pose(onde_(41,.4),P.impact,.9);pose(env(pb(ph(bruit_(2),300),1000),.02,.5),P.impact,.22,-.6,.6);
  pose(souffle(.16,700,1700),P.haut-.15,.3,-.5,0);coup(P.haut,82,.85);pose(explosion(.9,1900,78,.14),P.haut,.55);pose(corne(.5,[73.4,146.8,220],1500,.02,.4),P.haut,.42);
  pose(souffle(.18,600,1900),P.bas-.17,.36,.5,0);yield;coup(P.bas,73,.9);pose(explosion(.7,2200,68,.12),P.bas,.6);yield;coup(P.pas,65,1);pose(explosion(1.6,2600,56,.3),P.pas,.95);yield;pose(corne(2.9,[73.4,110,146.8,220,293.7],1700,.02,2.6),P.pas,.62);
  yield;
  // --- le sabre
  pose(souffle(.24,700,2300),P.sabre-.12,.5,-.9,.9);pose(acier(760,.1),P.sabre,.17,-.2,.5);pose(bois(146.8,.1),P.sabre+.02,.4);coup(P.sabre+.02,73,.5);
  yield;
  // --- la braise qui reste : une peau, loin, et le dernier obus
  coup(P.sabre+.625,73,.26);pose(explosion(1.8,700,60,.4),P.sabre+1,.12,-.6);
  const n=G.length,f=1.2*FE|0;let m=0;for(let i=0;i<n;i++){if(i>n-f){const k=(n-i)/f;G[i]*=k*k;D[i]*=k*k}m=Math.max(m,Math.abs(G[i]),Math.abs(D[i]))}
  for(const x of[G,D])for(let i=0;i<n;i++)x[i]=Math.tanh(x[i]/m*1.5)/Math.tanh(1.5)*.92;return[G,D]}
