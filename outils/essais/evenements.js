'use strict';
// ESSAIS, hors du jeu : trois événements de carte, chargés par le film (outils/essais/filmer.cjs) après le jeu. Rien ici n'est servi au joueur.
// Une seule règle pour les trois : ça se charge tout seul pendant la vague, une bulle rouge apparaît, on touche, ça part. La tourelle aide ; l'avalanche et l'écluse aident ET gênent.
const imgV=new Image();let V_=null,ev_=null;
const EV={
 fort:{n:'tourelle',attente:16,tirs:6,R:13,deg:48},
 col:{n:'avalanche',attente:14,cy:243,demi:52,x0:X0+24,x1:X0+318,enfoui:8},
 canal:{n:'ecluse',attente:16,x0:X0+20,x1:X1+24,rive:104,duree:9}};
const alV=()=>alea2();
function poserEv(){const c=EV[mission.id];if(!c)return ev_=null;ev_={...c,charge:.25,t:-1,vus:new Set(),restes:[],eau:[]};
  if(c.n==='tourelle'){let q=1e9,m=null;for(const d of decor)if(d.n==='tourelle'){const l=Math.hypot(d.x-FX,d.y-FY);if(l<q){q=l;m=d}}ev_.x=m.x;ev_.y=m.y;ev_.haut=0;ev_.rec=[-9,-9];ev_.d=m}
  if(c.n==='avalanche'){ev_.x=c.x0;ev_.y=c.cy;arbres=arbres.filter(t=>!(t.x<c.x0+44&&Math.abs(t.y-c.cy)<74));decor=decor.filter(t=>!(t.x<c.x0+30&&Math.abs(t.y-c.cy)<70))}
  if(c.n==='ecluse'){ev_.x=c.x0;ev_.y=plan.eau(c.x0);decor=decor.filter(t=>!(t.x<c.x0+20&&Math.abs(t.y-ev_.y)<60));arbres=arbres.filter(t=>!(t.x<c.x0+60&&Math.abs(t.y-ev_.y)<64))}}
const pretEv=()=>ev_&&ev_.charge>=1&&ev_.t<0&&phase==='vague';
function lancerEv(){if(!pretEv())return 'Pas encore prêt.';ev_.t=0;ev_.charge=0;ev_.vus.clear();ev_.tirs_=0;if(ev_.n!=='tourelle'){S.alerte()}return ''}
// Les groupes les plus serrés, pour les obus de la tourelle
function paquets(){const l=ennemis.filter(e=>!e.mort&&e.y>90),r=[];for(const a of l){let n=0;for(const b of l)if(dst(a,b)<30)n+=ENNEMIS[b.t].lourd?3:1;r.push([n,a])}r.sort((a,b)=>b[0]-a[0]);return r.map(q=>q[1])}
const largeur=u=>ev_.demi*(.8+.35*Math.min(1,u*1.6));
function emporter(e,loin){const c=ENNEMIS[e.t];if(ev_.vus.has(e))return;ev_.vus.add(e);if(c.geant){e.sonne=3;return}if(c.lourd){toucher(e,e.max*.45);e.sonne=3.5;return}ev_.restes.push({x:Math.min(ev_.x1-8,e.x+loin),y:e.y+(alV()-.5)*24,t:0,k:alV()});e.marque=0;toucher(e,1e5);const m=morts;for(let i=m.length-1;i>=0&&i>m.length-3;i--)if(Math.abs(m[i].x-e.x)<12&&Math.abs(m[i].y-e.y)<14)m.splice(i,1);for(let i=fx.length-1;i>=0;i--)if(fx[i].n==='de_chute'&&Math.hypot(fx[i].x-e.x,fx[i].y-e.y)<2)fx.splice(i,1)}
function evTick(dt){const v=ev_;if(!v||etat!=='jeu')return;
  if(phase==='vague'&&v.t<0){const av=v.charge;v.charge=Math.min(1,v.charge+dt/v.attente);if(av<1&&v.charge>=1){v.pret=T;S.annonce()}}
  if(v.n==='tourelle'){const but=pretEv()||v.t>=0?1:0;v.haut=clamp(v.haut+(but?dt/.9:-dt/1.2),0,1);
    if(v.t>=0&&v.haut>=1){v.t+=dt;while(v.tirs_<v.tirs&&v.t>v.tirs_*.42+.15){const c=v.tirs_&1,l=paquets(),e=l.length?l[Math.min(l.length-1,(v.tirs_>>1)*3)]:null;v.rec[c]=T;v.tirs_++;if(e){const [bx,by]=[v.x-6+c*4,v.y-46+c*8];tirer(e.x+Math.cos(e.a)*5+rnd(-5,5),e.y+Math.sin(e.a)*5+rnd(-5,5),v.R,v.deg,true,.42,{x:bx,y:by,droit:1,n:'gros'},1)}eclairs.push({x:v.x-4,y:v.y-50,r:70,t:.14});secousse=Math.max(secousse,3);S.canon(v.x,v.y)}
      if(v.t>v.tirs*.42+.7)v.t=-1}}
  if(v.n==='avalanche'){
    // le barrage ennemi, ou nos obus tombés trop près, la font partir aussi
    for(const f of fx)if(f.n==='explosion'&&f.t>=0&&!v.vus.has(f)&&v.t<0&&Math.hypot(f.x-v.x,f.y-v.y)<96){v.vus.add(f);if(v.charge>=1)lancerEv();else v.charge=Math.min(1,v.charge+.2)}
    if(v.t>=0){v.t+=dt;const q=v.t-1.1;if(q<=0)secousse=Math.max(secousse,1+v.t*2.4);else{const u=Math.min(1,q/2.1);v.f=v.x0+(v.x1-v.x0)*(u*u*.45+u*.55);if(!v.gronde){v.gronde=1;S.boum(18,v.x,v.y)}secousse=Math.max(secousse,u<1?4:0);const w=largeur(u);
        for(const e of[...ennemis])if(Math.abs(e.y-v.cy)<w&&e.x<v.f+8&&e.x>v.f-60&&u<1)emporter(e,30+alV()*90);
        for(const t of[...arbres])if(!t.tombe&&Math.abs(t.y-v.cy)<w-4&&t.x<v.f&&t.x>v.x0){t.tombe=CHUTE_A*.55;t.vers=(t.y<v.cy?1:-1)*PI/3}
        for(const d of defs)if(!v.vus.has(d)&&Math.abs(d.y-v.cy)<w&&d.x<v.f&&u<1){v.vus.add(d);d.neige=v.enfoui;blesserDef(d,st(d).pv*.12)}
        if(u>=1&&!v.fini){v.fini=1;v.tas=T}if(q>3.4){v.t=-1;v.gronde=0;v.fini=0}}}
    if(v.tas)for(const e of ennemis)if(T-v.tas<14&&Math.abs(e.y-v.cy)<54&&e.x>v.x0+80&&e.x<v.x1+8&&!ENNEMIS[e.t].geant)e.ebloui=Math.max(e.ebloui||0,.12)}
  if(v.n==='ecluse'&&v.t>=0){v.t+=dt;const q=v.t-.9;if(q>0){const u=q/2.3,f=v.x0+(v.x1-v.x0)*Math.min(1.15,u);v.f=f;if(!v.gronde){v.gronde=1;S.boum(14,v.x,v.y)}
      if(u<1.05){secousse=Math.max(secousse,3);for(const e of[...ennemis])if(e.x<f+6&&e.x>f-56&&Math.abs(e.y-plan.eau(e.x))<44)emporter(e,40+alV()*120);
        for(const d of[...defs])if(DEFENSES[d.id].mobile&&!v.vus.has(d)&&d.x<f&&Math.abs(d.y-plan.eau(d.x))<40){v.vus.add(d);blesserDef(d,st(d).pv*.5)}}
      const k=clamp(q<v.duree?q/1.2:(v.duree+2.5-q)/2.5,0,1);v.crue=k;   // la crue : elle monte derrière la vague, puis se retire
      for(const e of ennemis)if(!ENNEMIS[e.t].geant&&e.x<f&&Math.abs(e.y-plan.eau(e.x))<v.rive&&k>.3){e.ebloui=.1;e.crue=T}
      for(const d of defs)if(d.x<f&&noye(d.x,d.y)>.35){d.gaz=Math.max(d.gaz,.2);d.bain=T}
      if(q>v.duree+2.5){v.t=-1;v.gronde=0;v.crue=0}}}
  for(const d of defs)if(d.neige>0)d.neige-=dt;for(const r of v.restes)r.t+=dt;if(v.restes.length>26)v.restes.splice(0,v.restes.length-26)}
// Jusqu'où va l'eau : une rive qui ondule, moins loin là où le sol monte
const bordC=x=>EV.canal.rive*(.86+.1*Math.sin(x/23)+.06*Math.sin(x/9+2));
const noye=(x,y)=>ev_&&ev_.crue?clamp((bordC(x)*ev_.crue-Math.abs(y-plan.eau(x)))/14,0,1):0;
/* ---------- le dessin ---------- */
const imV=(n,i)=>V_[n][i];
function pileV(n,i,x,y,dy=0,sol=0,a=1){const f=imV(n,i),X=PX(x,y),Y=PY(x,y);pileD.push([Y+sol,f,X-f[4],Y-f[5]+dy,a,f[3],0,X,Y,imgV])}
// Une masse qui roule (neige ou eau) : des boules peintes en trois passes, un seul contour pour toutes
function masse(l,t){for(const[c,k,dx,dy]of[[t[0],2,0,0],[t[1],0,0,0],[t[2],-.14,-.1,-.16],[t[3],-.42,-.18,-.3],[t[4],-.68,-.24,-.4]]){g.fillStyle=c;for(const[x,y,r]of l){const R=k>1?r+k:r*(1+k);if(R<1)continue;disque_(Math.round(x+dx*r),Math.round(y+dy*r),R|0)}}}
const NEIGE_=['#4a5a86','#9fb2d2','#c9d6ea','#e9f0f8','#ffffff'],EAU_=['#143a4c','#2f7e92','#58aeb4','#a6dcd6','#ffffff'];
function solEv(){const v=ev_;if(!v)return;
  if(v.n==='avalanche'){    // le couloir : une traînée lisse, et des blocs là où elle est passée
    const n=v.t>1.1?v.f:v.tas?v.x1:0,vie=v.tas?clamp((26-(T-v.tas))/6,0,1):1;if(n){g.globalAlpha=.9*vie;for(let x=v.x0+16;x<n-4;x+=3){const u=(x-v.x0)/(v.x1-v.x0),w=largeur(u)*(.92+.08*Math.sin(x/7)),Y=PY(x,0);g.fillStyle='#dfe8f3';g.fillRect(PX(0,v.cy+w)|0,Y,w*2|0,3);g.fillStyle='#b3c3dc';for(let i=0;i<9;i++){const h=Math.sin(x*.13+i*2.3)*4;if((x/3+i*5|0)%7<4)g.fillRect(PX(0,v.cy-w+(i+.5)*w/4.5+h)|0,Y,2,3)}g.fillStyle='#8c9fc2';g.fillRect(PX(0,v.cy+w)-1|0,Y,2,3);g.fillStyle='#ffffff';g.fillRect(PX(0,v.cy-w)-1|0,Y,2,3)}g.globalAlpha=1}}
  if(v.n==='ecluse'&&v.crue>0){const x1=Math.min(W,v.f-8);
    for(let x=Math.max(v.x0+8,cam.y-4|0);x<Math.min(x1,cam.y+vh+4);x+=2){const w=Math.min(bordC(x)*v.crue,26+(x-v.x0)*1.25,20+Math.sqrt(Math.max(0,x1-x))*(x1<W-2?9:99)),c=plan.eau(x),X=PX(0,c+w)|0,Y=PY(x,0),l=w*2|0;g.fillStyle='rgba(52,122,138,.74)';g.fillRect(X,Y,l,2);g.fillStyle='rgba(222,246,240,.9)';const o=Math.sin(x*.4+T*5)*1.5|0;g.fillRect(X+o,Y,3,2);g.fillRect(X+l-3+o,Y,3,2);g.fillStyle='rgba(150,214,212,.75)';for(let i=0;i<7;i++)if(((x*3+i*37-T*95|0)%64+64)%64<9)g.fillRect(X+(i+.6)*l/7.4+Math.sin(i*9+x*.02)*7|0,Y,2,2)}}}
function deboutEv(){const v=ev_;if(!v||!pileD)return;
  if(v.n==='tourelle'){const r0=T-v.rec[0]<.16,r1=T-v.rec[1]<.16,i=v.haut<.25?0:v.haut<.55?1:v.haut<.95?2:r0?4:r1?5:3;pileV('tourelle_',i,v.x,v.y,0,2)}
  if(v.n==='avalanche'){const i=v.t>1.1||v.tas&&T-v.tas<8?3:v.t>=0||pretEv()?2:v.charge>.55?1:0;pileV('corniche_',i,v.x,v.y,v.t>=0&&v.t<1.1?(T*30&1):0,-6);
    if(v.tas){const k=clamp((26-(T-v.tas))/6,0,1);for(let i=0;i<15;i++){const a=i/14*2-1,x=v.x1-8-a*a*26+Math.sin(i*2.7)*5;dessusTas(x-9,v.cy+a*54,(8+i*5%4)*k);dessusTas(x,v.cy+a*58,(6+i*7%4)*(1-a*a*.35)*k)}for(let i=0;i<9;i++)bloc_(v.x0+90+i*61%120,v.cy+(((i*.618)%1)*2-1)*46,k,i)}
    for(const r of v.restes)if(r.t>1.2&&r.t<9)tete(r)}
  if(v.n==='ecluse'){const q=v.t;pileV('ecluse_',q>=0?(q<.45?2:q<.9?3:4):v.charge>=1?2:v.charge>.5?1:0,v.x,v.y,0,-20);for(const r of v.restes)if(r.t<5)flotte(r)}
  if(v.t>=0&&v.f&&v.n==='avalanche'&&!v.fini)pileD.push([PY(v.f,0)+6,[0,0,0,0],0,0,1,0,0,0,0,imgV])}
function bloc_(x,y,k,i){if(k<.3||defs.some(d=>Math.hypot(d.x-x,d.y-y)<26))return;const r=3+i%3;dessusTas(x,y,r*k);dessusTas(x+1,y+r*1.3,r*.75*k);dessusTas(x+2,y-r*1.2,r*.6*k)}
const tas_=[];function dessusTas(x,y,r){if(r<2)return;const X=PX(x,y),Y=PY(x,y);tas_.push([X,Y-r*.4,r,x])}
// Un casque et deux bras qui dépassent de la neige
function tete(r){const X=PX(r.x,r.y)|0,Y=PY(r.x,r.y)|0,b=Math.sin(T*9+r.k*9)>0?1:0;dessus.push(()=>{g.fillStyle='#2a1c22';g.fillRect(X-4,Y-6,8,6);g.fillRect(X-7,Y-7-b*2,3,6);g.fillRect(X+4,Y-9+b*2,3,6);g.fillStyle='#6d7a55';g.fillRect(X-3,Y-6,6,3);g.fillStyle='#93a06e';g.fillRect(X-2,Y-6,3,1);g.fillStyle='#e8b08a';g.fillRect(X-3,Y-3,6,2);g.fillRect(X-6,Y-6-b*2,1,2);g.fillRect(X+5,Y-8+b*2,1,2);g.fillStyle='#ffffff';g.fillRect(X-6,Y-1,12,2);g.fillStyle='#c9d6ea';g.fillRect(X-5,Y+1,10,1)})}
// Emporté par l'eau : il flotte, le casque dehors, et descend le courant
function flotte(r){const x=r.x+r.t*58,y=plan.eau(x)+(r.k-.5)*30;if(x>W-4)return;const X=PX(x,y)|0,Y=PY(x,y)+Math.sin(T*6+r.k*9)*1.5|0,b=Math.sin(T*11+r.k*9)>0?1:0;dessus.push(()=>{if(r.k>.62){g.fillStyle='#2a1c22';g.fillRect(X-8,Y-3,16,5);g.fillStyle='#a27444';g.fillRect(X-7,Y-2,14,3);g.fillStyle='#c4965e';g.fillRect(X-7,Y-2,14,1);return}g.fillStyle='#2a1c22';g.fillRect(X-4,Y-6,8,5);g.fillRect(X+4,Y-9+b*3,3,5);g.fillStyle='#6d7a55';g.fillRect(X-3,Y-5,6,2);g.fillStyle='#e8b08a';g.fillRect(X-3,Y-3,6,2);g.fillRect(X+5,Y-8+b*3,1,2);g.fillStyle='#d8f4ec';g.fillRect(X-7,Y-1,14,1)})}
function frontEv(){const v=ev_;if(!v)return;
  if(tas_.length){tas_.sort((a,b)=>a[3]-b[3]);masse(tas_,NEIGE_);tas_.length=0}
  if(v.n==='avalanche'&&v.t>1.1&&!v.fini){const u=(v.f-v.x0)/(v.x1-v.x0),w=largeur(u),l=[];
    for(let r=0;r<4;r++)for(let i=0;i<11;i++){const s=i/10*2-1,k=(T*(2.2+i%3*.5)+i*.37+r*.29)%1,b=Math.sin(k*PI),x=v.f-r*15-Math.abs(s)**2*20+k*8,y=v.cy-s*w,R=(15-r*2.4)*(.62+.5*b)*(.6+.6*Math.min(1,u*3));l.push([PX(x,y),PY(x,y)-R*.6-b*9*(1-r*.2),R,x])}
    l.sort((a,b)=>a[3]-b[3]);masse(l,NEIGE_);g.fillStyle='#ffffff';for(let i=0;i<34;i++){const k=(T*2.6+i*.137)%1,s=((i*.618)%1)*2-1,x=v.f+6+k*20,y=v.cy-s*w;g.fillRect(PX(x,y)|0,PY(x,y)-Math.sin(k*PI)*(18+i%5*6)|0,i%3?2:3,i%3?2:3)}}
  if(v.n==='ecluse'&&v.t>.9&&v.f<v.x1+40){const w=30,l=[];
    for(let r=0;r<3;r++)for(let i=0;i<9;i++){const s=i/8*2-1,k=(T*(2.6+i%3*.5)+i*.41+r*.33)%1,b=Math.sin(k*PI),x=v.f-r*13-Math.abs(s)**2*16+k*6,y=plan.eau(clamp(x,0,W-1))-s*(w+6),R=(12-r*2.4)*(.6+.5*b);l.push([PX(x,y),PY(x,y)-R*.7-b*8,R,x])}
    l.sort((a,b)=>a[3]-b[3]);masse(l,EAU_);g.fillStyle='#ffffff';for(let i=0;i<40;i++){const k=(T*2.4+i*.137)%1,s=((i*.618)%1)*2-1,x=v.f+4+k*16,y=plan.eau(clamp(x,0,W-1))-s*w*1.25;g.fillRect(PX(x,y)|0,PY(x,y)-Math.sin(k*PI)*(20+i%5*5)|0,2,2)}}
  // défenses sous la neige : un bonnet blanc, et une pelle qui dégage ; les pieds dans l'eau : des remous
  for(const d of defs){if(d.neige>0){const X=PX(d.x,d.y),Y=PY(d.x,d.y),k=Math.min(1,d.neige/2.5);masse([[X-11,Y-1,8*k],[X+11,Y,8*k],[X-4,Y-8,10*k],[X+6,Y-7,9*k],[X,Y+3,10*k]],NEIGE_);jauge(X,Y-27,1-d.neige/EV.col.enfoui,22)}
    if(d.bain&&T-d.bain<.2){const X=PX(d.x,d.y),Y=PY(d.x,d.y);for(let i=0;i<3;i++){const k=(T*.8+i/3)%1;g.globalAlpha=1-k;g.strokeStyle='#e4faf4';g.lineWidth=1;g.beginPath();g.ellipse(X,Y+5,14+k*13,5+k*5,0,0,7);g.stroke()}g.globalAlpha=1}}
  for(const e of ennemis)if(e.crue&&T-e.crue<.1){const X=PX(e.x,e.y)|0,Y=PY(e.x,e.y)|0;g.fillStyle='#58aeb4';g.fillRect(X-6,Y+1,12,4);g.fillStyle='#e4faf4';g.fillRect(X-7+(T*8&1),Y,14,1)}}
// La bulle : grise et qui se remplit pendant la charge, rouge et qui bat quand on peut toucher
const hautB=()=>ev_.n==='tourelle'?58:ev_.n==='avalanche'?-40:62;
function placeBulle(){const v=ev_;return[clamp(PX(v.x,v.y),30,vw-30)|0,clamp(PY(v.x,v.y)-hautB(),64,vh-40)|0]}
function bulleEv(){const v=ev_;if(!v||phase!=='vague'||v.t>=0||etat!=='jeu')return;const[X,Y0]=placeBulle(),pr=v.charge>=1,q=pr?T-v.pret:0,Y=Y0+(pr?Math.round(Math.sin(T*5)*2):0),R=pr?Math.round(17+Math.max(0,1-q*3)*9+Math.sin(T*5)):12;
  g.fillStyle='#22121a';disque_(X,Y,R+3);if(pr){for(let i=0;i<9;i++)g.fillRect(X-(9-i),Y+R+i,(9-i)*2,1);g.fillStyle='#ff4a34';disque_(X,Y,R+1);for(let i=0;i<7;i++)g.fillRect(X-(6-i),Y+R+i-1,(6-i)*2,1);g.fillStyle='#fff1d2';disque_(X,Y,R-3)}else{g.fillStyle='#5b6480';disque_(X,Y,R);g.fillStyle='#ffd45a';for(let a=0;a<v.charge*60;a++){const q=a/60*6.283-1.57;g.fillRect(Math.round(X+Math.cos(q)*R)-1,Math.round(Y+Math.sin(q)*R)-1,3,3)}g.fillStyle='#2c3450';disque_(X,Y,R-4)}
  const ic={tourelle:null,avalanche:'ic_flocon',ecluse:'ic_vague'}[v.n];if(!pr)g.globalAlpha=.75;if(ic){const f=V_[ic][0];g.drawImage(imgV,f[0],f[1],f[2],f[3],X-f[4],Y-f[5],f[2],f[3])}else{const f=D.t_obus?D.t_obus[4%D.t_obus.length]:null;g.fillStyle='#22121a';for(const x of[-5,3]){g.fillRect(X+x-1,Y-8,5,16);g.fillStyle='#e0a83c';g.fillRect(X+x,Y-1,3,8);g.fillStyle='#ffe08a';g.fillRect(X+x,Y-1,1,8);g.fillStyle='#8f98a6';g.fillRect(X+x,Y-7,3,6);g.fillStyle='#22121a'}}g.globalAlpha=1;
  if(pr&&q>.3)for(let i=0;i<2;i++){const k=(q*.9+i*.5)%1;g.globalAlpha=(1-k)*.8;cercle(X,Y,R+4+k*14,40,2)}g.globalAlpha=1}
// Les accroches : on enveloppe les fonctions du jeu sans y toucher
{const t0=tick,p0=dessinerPlaces,d0=poserDebout,b0=bordsRouges,df=defenseTick,sp=spr,fu=fumees_,ma=munition;
 tick=dt=>{t0(dt);evTick(dt)};dessinerPlaces=()=>{solEv();p0()};poserDebout=()=>{deboutEv();d0();frontEv()};bordsRouges=dt=>{b0(dt);bulleEv()};
 defenseTick=(d,dt)=>{if(d.neige>0){d.cible=null;return}df(d,dt)};
 spr=(n,i,x,y,...r)=>{if(n==='tourelle'&&ev_&&ev_.n==='tourelle'&&ev_.d.x===x&&ev_.d.y===y)return;return sp(n,i,x,y,...r)};
 fumees_=dt=>{fu(dt);const v=ev_;if(!v||!dt||!fuG)return;const em=(ge,x,y,n,o,dy)=>{for(let i=cadence('ev'+ge+n,n,dt);i>0;i--)fumer(ge,x(),y(),o(),dy)};
  if(v.n==='tourelle'){for(const c of[0,1])if(T-v.rec[c]<.05&&fuR['tv'+c]!==v.rec[c]){fuR['tv'+c]=v.rec[c];for(let i=0;i<9;i++)fuG.emettre('blanche',FXx(v.x,v.y)+44-c*11,v.x-8+c*5,{r:5.5,vx:120+alV()*60,vy:18+alV()*20-10,vie:.8,etal:7})}if(v.haut>.1&&v.haut<.9)em('blanche',()=>v.x+8,()=>v.y+(alV()-.5)*50,30,()=>({r:4,vie:.6,vy:-14}),0)}
  if(v.n==='avalanche'&&v.t>=0){if(v.t<1.1)em('blanche',()=>v.x+12,()=>v.cy+(alV()-.5)*110,34,()=>({r:4,vie:.6,vy:10}),0);else if(!v.fini)em('blanche',()=>v.f-14-alV()*46,()=>v.cy+(alV()-.5)*2*largeur(.8),150,()=>({r:10,vie:1.3,vy:-16,etal:16}),-10);else if(T-v.tas<.7)em('blanche',()=>v.x1-alV()*70,()=>v.cy+(alV()-.5)*130,120,()=>({r:11,vie:1.5,vy:-12,etal:18}),-6)}
  if(v.n==='ecluse'&&v.t>.9&&v.f<v.x1)em('blanche',()=>v.f-6-alV()*12,()=>plan.eau(clamp(v.f,0,W-1))+(alV()-.5)*70,60,()=>({r:5,vie:.7,vy:-20,etal:8}),-10)}}
