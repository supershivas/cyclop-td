'use strict';
// Les événements de carte, à l'écran : la tourelle, la vague et la crue, et la bulle qu'on touche. Ne modifie jamais la partie.
const nuitEv=()=>{const v=evc,N=v&&SCENES_EV[v.n];if(N&&N.nuit)N.nuit(v)};   // ce qui brille passe par-dessus la nuit
const imV=(n,i)=>D[n][i];
function pileV(n,i,x,y,dy=0,sol=0,a=1){const f=imV(n,i),X=PX(x,y),Y=PY(x,y);pileD.push([Y+sol,f,X-f[4],Y-f[5]+dy,a,f[3],0,X,Y,imgD])}
// Une masse qui roule d'eau : des boules peintes en trois passes, un seul contour pour toutes
function masse(l,t){for(const[c,k,dx,dy]of[[t[0],2,0,0],[t[1],0,0,0],[t[2],-.14,-.1,-.16],[t[3],-.42,-.18,-.3],[t[4],-.68,-.24,-.4]]){g.fillStyle=c;for(const[x,y,r]of l){const R=k>1?r+k:r*(1+k);if(R<1)continue;disque_(Math.round(x+dx*r),Math.round(y+dy*r),R|0)}}}
const EAU_=['#143a4c','#2f7e92','#58aeb4','#a6dcd6','#ffffff'];
function solEv(){const v=evc;if(!v)return;const N=SCENES_EV[v.n];if(N)return N.sol&&N.sol(v);
  if(v.n==='ecluse'&&v.crue>0){const x1=Math.min(W,v.f-8);
    for(let x=Math.max(v.x0+8,cam.y-4|0);x<Math.min(x1,cam.y+vh+4);x+=2){const w=Math.min(bordC(x)*v.crue,26+(x-v.x0)*1.25,20+Math.sqrt(Math.max(0,x1-x))*(x1<W-2?9:99)),c=evc.eau(x),X=PX(0,c+w)|0,Y=PY(x,0),l=w*2|0;g.fillStyle='rgba(52,122,138,.74)';g.fillRect(X,Y,l,2);g.fillStyle='rgba(222,246,240,.9)';const o=Math.sin(x*.4+T*5)*1.5|0;g.fillRect(X+o,Y,3,2);g.fillRect(X+l-3+o,Y,3,2);g.fillStyle='rgba(150,214,212,.75)';for(let i=0;i<7;i++)if(((x*3+i*37-T*95|0)%64+64)%64<9)g.fillRect(X+(i+.6)*l/7.4+Math.sin(i*9+x*.02)*7|0,Y,2,2)}}}
function deboutEv(){const v=evc;if(!v||!pileD)return;const N=SCENES_EV[v.n];if(N){N.debout&&N.debout(v);return casquesEv(v)}
  if(v.n==='tourelle'){const r0=T-v.rec[0]<.16,r1=T-v.rec[1]<.16,i=v.haut<.25?0:v.haut<.55?1:v.haut<.95?2:r0?4:r1?5:3;pileV('tourelle_',i,v.x,v.y,0,2)}
  if(v.n==='ecluse'){const q=v.t;pileV('ecluse_',q>=0?(q<.45?2:q<.9?3:4):v.charge>=1?2:v.charge>.5?1:0,v.x,v.y,0,-20);for(const r of v.restes)if(r.t<5)flotte(r)}}
// Un casque et deux bras qui dépassent de la neige
function tete(r){const X=PX(r.x,r.y)|0,Y=PY(r.x,r.y)|0,b=Math.sin(T*9+r.k*9)>0?1:0;dessus.push(()=>{g.fillStyle='#2a1c22';g.fillRect(X-4,Y-6,8,6);g.fillRect(X-7,Y-7-b*2,3,6);g.fillRect(X+4,Y-9+b*2,3,6);g.fillStyle='#6d7a55';g.fillRect(X-3,Y-6,6,3);g.fillStyle='#93a06e';g.fillRect(X-2,Y-6,3,1);g.fillStyle='#e8b08a';g.fillRect(X-3,Y-3,6,2);g.fillRect(X-6,Y-6-b*2,1,2);g.fillRect(X+5,Y-8+b*2,1,2);g.fillStyle='#eef1f0';g.fillRect(X-6,Y-1,5,2);g.fillRect(X,Y-1,6,2);g.fillStyle='#bfc8cc';g.fillRect(X-4,Y+1,8,1)})}
// Emporté par l'eau : il flotte, le casque dehors, et descend le courant
function flotte(r){const x=r.x+r.t*58,y=evc.eau(x)+(r.k-.5)*30;if(x>W-4)return;const X=PX(x,y)|0,Y=PY(x,y)+Math.sin(T*6+r.k*9)*1.5|0,b=Math.sin(T*11+r.k*9)>0?1:0;dessus.push(()=>{if(r.k>.62){g.fillStyle='#2a1c22';g.fillRect(X-8,Y-3,16,5);g.fillStyle='#a27444';g.fillRect(X-7,Y-2,14,3);g.fillStyle='#c4965e';g.fillRect(X-7,Y-2,14,1);return}g.fillStyle='#2a1c22';g.fillRect(X-4,Y-6,8,5);g.fillRect(X+4,Y-9+b*3,3,5);g.fillStyle='#6d7a55';g.fillRect(X-3,Y-5,6,2);g.fillStyle='#e8b08a';g.fillRect(X-3,Y-3,6,2);g.fillRect(X+5,Y-8+b*3,1,2);g.fillStyle='#d8f4ec';g.fillRect(X-7,Y-1,14,1)})}
function frontEv(){const v=evc;if(!v)return;const N=SCENES_EV[v.n];if(N){N.front&&N.front(v);return quinteux()}
  if(v.n==='ecluse'&&v.t>.9&&v.f<v.x1+40){const w=30,l=[];
    for(let r=0;r<3;r++)for(let i=0;i<9;i++){const s=i/8*2-1,k=(T*(2.6+i%3*.5)+i*.41+r*.33)%1,b=Math.sin(k*PI),x=v.f-r*13-Math.abs(s)**2*16+k*6,y=evc.eau(clamp(x,0,W-1))-s*(w+6),R=(12-r*2.4)*(.6+.5*b);l.push([PX(x,y),PY(x,y)-R*.7-b*8,R,x])}
    l.sort((a,b)=>a[3]-b[3]);masse(l,EAU_);g.fillStyle='#ffffff';for(let i=0;i<40;i++){const k=(T*2.4+i*.137)%1,s=((i*.618)%1)*2-1,x=v.f+4+k*16,y=evc.eau(clamp(x,0,W-1))-s*w*1.25;g.fillRect(PX(x,y)|0,PY(x,y)-Math.sin(k*PI)*(20+i%5*5)|0,2,2)}}
  // les pieds dans l'eau : des remous
  for(const d of defs){
    if(d.bain&&T-d.bain<.2){const X=PX(d.x,d.y),Y=PY(d.x,d.y);for(let i=0;i<3;i++){const k=(T*.8+i/3)%1;g.globalAlpha=1-k;g.strokeStyle='#e4faf4';g.lineWidth=1;g.beginPath();g.ellipse(X,Y+5,14+k*13,5+k*5,0,0,7);g.stroke()}g.globalAlpha=1}}
  for(const e of ennemis)if(e.crue&&T-e.crue<.1){const X=PX(e.x,e.y)|0,Y=PY(e.x,e.y)|0;g.fillStyle='#58aeb4';g.fillRect(X-6,Y+1,12,4);g.fillStyle='#e4faf4';g.fillRect(X-7+(T*8&1),Y,14,1)}}
// La bulle : grise et qui se remplit pendant la charge, rouge et qui bat quand on peut toucher
const hautB=()=>evc.n==='tourelle'?58:evc.n==='avalanche'?-40:62;
// Jamais sous un bouton, ni sous le panneau d'une leçon
function placeBulle(){const v=evc;return[clamp(PX(v.x,v.y),Math.min(vw/3,112/ech),vw-Math.min(vw/4,40/ech))|0,clamp(PY(v.x,v.y)-hautB(),$('tuto').hidden?Math.min(vh/3,72/ech):Math.min(vh*.62,212/ech),vh-Math.min(vh/4,64/ech))|0]}
function bulleEv(){const v=evc;const tire=v&&v.tire;if(!v||phase!=='vague'||etat!=='jeu'||!tire&&!chargeEv(v))return;const[X,Y0]=placeBulle(),pr=tire||v.charge>=1,q=tire?T-v.der:pr?T-v.pret:0,Y=Y0+(pr?Math.round(Math.sin(T*5)*2):0),R=pr?Math.round(17+Math.max(0,1-q*3)*9+Math.sin(T*5)):12;
  g.fillStyle='#22121a';disque_(X,Y,R+3);if(pr){for(let i=0;i<9;i++)g.fillRect(X-(9-i),Y+R+i,(9-i)*2,1);g.fillStyle='#ff4a34';disque_(X,Y,R+1);for(let i=0;i<7;i++)g.fillRect(X-(6-i),Y+R+i-1,(6-i)*2,1);g.fillStyle='#fff1d2';disque_(X,Y,R-3)}else{g.fillStyle='#5b6480';disque_(X,Y,R);g.fillStyle='#ffd45a';for(let a=0;a<v.charge*60;a++){const q=a/60*6.283-1.57;g.fillRect(Math.round(X+Math.cos(q)*R)-1,Math.round(Y+Math.sin(q)*R)-1,3,3)}g.fillStyle='#2c3450';disque_(X,Y,R-4)}
  const ic={tourelle:null,avalanche:'ic_flocon',ecluse:'ic_vague',maree:'ic_vague'}[v.n]??(SCENES_EV[v.n]?'v_ic_'+v.n:null);if(!pr)g.globalAlpha=.75;if(ic){const f=D[ic][0];g.drawImage(imgD,f[0],f[1],f[2],f[3],X-f[4],Y-f[5],f[2],f[3])}else{const f=D.t_obus?D.t_obus[4%D.t_obus.length]:null;g.fillStyle='#22121a';for(const x of[-5,3]){g.fillRect(X+x-1,Y-8,5,16);g.fillStyle='#e0a83c';g.fillRect(X+x,Y-1,3,8);g.fillStyle='#ffe08a';g.fillRect(X+x,Y-1,1,8);g.fillStyle='#8f98a6';g.fillRect(X+x,Y-7,3,6);g.fillStyle='#22121a'}}g.globalAlpha=1;
  if(pr&&v.sursis){const k=1-Math.min(1,v.su/v.sursis),r=R+5;g.fillStyle='#ffd45a';for(let a=0;a<k*64;a++){const q=-a/64*6.283-1.57;g.fillRect(Math.round(X+Math.cos(q)*r)-1,Math.round(Y+Math.sin(q)*r)-1,3,3)}}   // le tunnel : le temps qui reste
  if(pr&&q>.3)for(let i=0;i<2;i++){const k=(q*.9+i*.5)%1;g.globalAlpha=(1-k)*.8;cercle(X,Y,R+4+k*14,40,2)}g.globalAlpha=1;
  if(tire)for(let i=0;i<TRACTIONS;i++){const a=(-90+(i-1.5)*27)*PI/180,x=Math.round(X+Math.cos(a)*31),y=Math.round(Y+Math.sin(a)*31),ok=i<v.coups;g.fillStyle='#22121a';disque_(x,y,6);g.fillStyle=ok?'#ffd45a':'#5b6480';disque_(x,y,4);if(ok){g.fillStyle='#fff6c8';g.fillRect(x-2,y-2,2,2)}}}   // un point par effort
const toucheBulle=p=>{if(!evc||phase!=='vague'||!evc.tire&&(evc.t>=0||evc.charge<1))return false;const[X,Y]=placeBulle();return Math.hypot(PX(p.x,p.y)-X,PY(p.x,p.y)-Y)<Math.max(24,30/ech)};
// La fumée, la poudreuse et les embruns
function fumeesEv(dt){const v=evc;if(!v||!dt||!fuG)return;const em=(ge,x,y,n,o,dy)=>{for(let i=cadence('ev'+ge+n,n,dt);i>0;i--)fumer(ge,x(),y(),o(),dy)};
  if(SCENES_EV[v.n]){if(SCENES_EV[v.n].fumee)SCENES_EV[v.n].fumee(v,(c,n,f)=>{for(let i=cadence('n'+c,n,dt);i>0;i--)f()});return}
  if(v.n==='tourelle'){for(const c of[0,1])if(T-v.rec[c]<.05&&fuR['tv'+c]!==v.rec[c]){fuR['tv'+c]=v.rec[c];for(let i=0;i<9;i++)fuG.emettre('blanche',FXx(v.x,v.y)+44-c*11,v.x-8+c*5,{r:5.5,vx:120+alea2()*60,vy:18+alea2()*20-10,vie:.8,etal:7})}if(v.haut>.1&&v.haut<.9)em('blanche',()=>v.x+8,()=>v.y+(alea2()-.5)*50,30,()=>({r:4,vie:.6,vy:-14}),0)}
  if(v.n==='ecluse'&&v.t>.9&&v.f<v.x1)em('blanche',()=>v.f-6-alea2()*12,()=>evc.eau(clamp(v.f,0,W-1))+(alea2()-.5)*70,60,()=>({r:5,vie:.7,vy:-20,etal:8}),-10)}
// Dans la fumée, une défense tousse
function quinteux(){for(const d of defs)if(d.tousse&&T-d.tousse<.4){const X=PX(d.x,d.y),Y=PY(d.x,d.y);for(let i=0;i<3;i++){const k=(T*.9+i/3)%1;g.fillStyle='#2a2024';disque_(X-8+i*8|0,Y-24-k*12|0,3.6*(1-k*.4)+1|0);g.fillStyle='#c4bcb8';disque_(X-8+i*8|0,Y-24-k*12|0,3.6*(1-k*.4)|0)}}}
