'use strict';
// ESSAIS, hors du jeu, deuxième série : les meules en feu (Meuse), le tunnel ennemi (redoute), les rochers (crêtes). Chargé par filmer-prochains.cjs après le jeu ; rien n'est servi au joueur.
// Même règle que les trois premiers : ça se charge pendant la vague, une bulle rouge bat, on la touche une fois.
const imgN=new Image();let N_=null;
EV_CARTE.meuse={n:'meules',attente:16,vite:50,fin:3.9,tas:[[259,377],[354,342],[209,304],[186,392]]};
EV_CARTE.redoute={n:'tunnel',attente:16,sursis:7,nb:8,pts:[[470,322],[478,352],[466,384],[472,414],[454,442],[430,462],[424,490],[416,512]]};
EV_CARTE.cretes={n:'rochers',attente:16,x0:172,y0:192,pas:[[172,192],[265,244],[345,292],[405,300],[456,310]]};
const NEUFS={};   // les essais du deuxième fichier, prochains2.js
const miens=()=>evc&&N_&&(/^(meules|tunnel|rochers)$/.test(evc.n)||NEUFS[evc.n]);
const posN=(n,i,x,y,dy=0,sol=0,a=1,dx=0)=>{const f=N_[n][((i|0)%N_[n].length+N_[n].length)%N_[n].length],X=PX(x,y)+dx,Y=PY(x,y);pileD.push([Y+sol,f,Math.round(X-f[4]),Math.round(Y-f[5]+dy),a,f[3],0,X,Y,imgN])};
const surP=(P,u)=>{let L=0;const l=[];for(let i=1;i<P.length;i++)l.push(Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));L=l.reduce((a,b)=>a+b,0);let q=clamp(u,0,1)*L;for(let i=0;i<l.length;i++){if(q<=l[i]||i===l.length-1){const k=Math.min(1,q/l[i]);return[P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k]}q-=l[i]}};
const vide=(x,y,r)=>{arbres=arbres.filter(t=>Math.hypot(t.x-x,t.y-y)>r);decor=decor.filter(t=>Math.hypot(t.x-x,t.y-y)>r*.8)};
/* ---------- la règle ---------- */
const avN={preparerEv,evTick,solEv,deboutEv,frontEv,bulleEv,fumeesEv};
preparerEv=function(c=.25){avN.preparerEv(c);if(!evc)return;const v=evc;
  if(v.n==='meules'){v.tas=v.tas.map(([y,x],i)=>({x,y,i}));v.x=v.tas[0].x;v.y=v.tas[0].y;v.tas.forEach(q=>vide(q.x,q.y,30));v.plan=null}
  if(NEUFS[v.n])return NEUFS[v.n].pose(v);
  if(v.n==='tunnel'){[v.x,v.y]=v.pts[0];v.tete_=0;for(let i=0;i<=20;i++){const[x,y]=surP(v.pts,i/20);vide(x,y,20)}}
  if(v.n==='rochers'){v.x=v.x0;v.y=v.y0;vide(v.x0,v.y0,64);for(let i=0;i<=16;i++){const[x,y]=surP(v.pas,i/16);vide(x,y,i>14?30:14)}
    v.rocs=[[-42,1,.0,-20],[-17,2,.34,-6],[12,2,.1,12],[38,1,.62,24],[-29,0,.95,-30],[0,1,1.25,2],[26,0,1.5,30]].map(([dy,g,ret,ec],i)=>({dy,g,ret,ec,i,R:[9,12,15][g],u:0,z:0,vz:0,rot:i*3,x:v.x0,y:v.y0-dy,etat:0}))}};
// Le feu dans les blés : quand chaque pixel s'allume. L'eau et la terre tassée l'arrêtent, la route le retarde.
function semer(v){const x0=Math.max(8,Math.min(...v.tas.map(q=>q.x))-230)|0,x1=Math.min(W-8,Math.max(...v.tas.map(q=>q.x))+230)|0,y0=8,y1=478,w=(y1-y0)>>2,h=(x1-x0)>>2,t=new Float32Array(w*h).fill(1e9),dur=new Float32Array(w*h),f=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+j*4+2,y=y1-i*4-2;let k=.62+.75*(.5+.5*Math.sin(x*.07+Math.sin(y*.05)*2))*(.5+.5*Math.sin(y*.09-x*.03))+alea2()*.75;if(eauAt(x,y)>.02||ponts.some(p=>Math.abs(p.x-x)<44&&Math.abs(p.y-y)<60)||voies.places.some(p=>Math.hypot(p.x-x,p.y-y)<35+Math.sin(i*.9+j)*2))k=1e9;dur[j*w+i]=k}
  const q=v.tas[0],i0=(y1-q.y)>>2,j0=(q.x-x0)>>2;t[j0*w+i0]=0;f.push([0,j0*w+i0]);
  while(f.length){let m=0;for(let a=1;a<f.length;a++)if(f[a][0]<f[m][0])m=a;const[c,k]=f[m];f[m]=f[f.length-1];f.pop();if(c>t[k]+1e-4||c>v.fin)continue;const i=k%w,j=k/w|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if((a||b)&&i+a>=0&&i+a<w&&j+b>=0&&j+b<h){const n=(j+b)*w+i+a,z=c+Math.hypot(a,b)*4/v.vite*dur[n]*(v.souffle?(a>0?(b?.6:.3):a<0?4:2):a>0?.85:1.1);if(z<t[n]){t[n]=z;f.push([z,n])}}}
  v.plan={x0,y1,w,h,t};const c=document.createElement('canvas');c.width=w*4;c.height=h*4;v.toile=c;const rt=(X,Y)=>X>=0&&Y>=0&&X<W&&Y<HT&&dV[(Y|0)*W+(X|0)]<LARGE+1+N[(Y|0)*W+(X|0)]*2;v.im=c.getContext('2d').createImageData(w*4,h*4);
  // au pixel : un bord qui ondule, jamais un carré
  const p=v.px=new Float32Array(w*h*16);for(let y=0;y<h*4;y++)for(let x=0;x<w*4;x++){const u=clamp((x-1.5)/4,0,w-1.01),s=clamp((y-1.5)/4,0,h-1.01),i=u|0,j=s|0,a=u-i,b=s-j,g=(i,j)=>Math.min(v.fin+3,t[j*w+i]);p[y*w*4+x]=(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b+(alea2()-.5)*.22;if(rt(x0+y,y1-x))p[y*w*4+x]=1e9}
  v.brins=[];for(let j=0;j<h;j+=2)for(let i=(j>>1)%2;i<w;i+=3){const z=t[j*w+i];if(z<v.fin&&!rt(x0+j*4+2,y1-i*4-2))v.brins.push({x:x0+j*4+alea2()*7,y:y1-i*4-alea2()*10,t:z,s:alea2()*99|0,d:.8+alea2()*1.1,g:alea2()})}
  for(const q of v.tas)q.feu=t[((q.x-x0)>>2)*w+((y1-q.y)>>2)]}
const allume=(x,y)=>{const v=evc,p=v.plan;if(!p||v.t<0)return-1;const i=(p.y1-y)>>2,j=(x-p.x0)>>2;if(i<0||j<0||i>=p.w||j>=p.h)return-1;const q=v.t-.5-p.t[j*p.w+i];return q>0&&p.t[j*p.w+i]<v.fin?q:-1};
evTick=function(dt){if(!miens())return avN.evTick(dt);const v=evc;for(const r of v.restes)r.t+=dt;
  if(phase==='vague'&&v.t<0&&!v.passe&&v.charge<1){v.charge=Math.min(1,v.charge+dt/v.attente);if(v.charge>=1)v.pret=T}
  if(NEUFS[v.n])NEUFS[v.n].tick(v,dt);else if(v.n==='meules')meulesTick(v,dt);else if(v.n==='tunnel')tunnelTick(v,dt);else rochersTick(v,dt)};
function meulesTick(v,dt){if(v.t<0)return;if(!v.t||!v.plan)semer(v);v.t+=dt;
  for(const e of[...ennemis])if(!e.mort){const q=allume(e.x,e.y),c=ENNEMIS[e.t];if(q>=0&&q<2.2&&!c.geant){e.roussi=T;toucher(e,e.max*(c.lourd?.1:.55)*dt,1);e.ebloui=Math.max(e.ebloui||0,.3)}}
  for(const d of defs){let n=0;for(let a=0;a<8;a++){const q=allume(d.x+Math.cos(a*.785)*46,d.y+Math.sin(a*.785)*46);if(q>=0&&q<3.4)n++}if(n){d.trempe=.25;d.tousse=T}}
  for(const d of decor)if(d.n==='moyette'&&allume(d.x,d.y)>.6){d.n='cendre';d.i=0}
  if(v.t>12){v.t=-1;v.passe=1}}
function jeter(e,x,y,F){v_vus(e);const c=ENNEMIS[e.t];if(c.geant){e.sonne=3;return}if(c.lourd){toucher(e,e.max*.5);e.sonne=3;return}evc.restes.push({x:e.x,y:e.y,t:0,k:alea2(),vx:(e.x-x)*.8+(alea2()-.3)*F,vy:(e.y-y)*2+(alea2()-.5)*F*1.4,h:60+alea2()*50});toucher(e,1e5);
  for(let i=morts.length-1,n=0;i>=0&&n<2;i--,n++)if(Math.abs(morts[i].x-e.x)<12&&Math.abs(morts[i].y-e.y)<14)morts.splice(i,1);for(let i=fx.length-1;i>=0;i--)if(/_chute$/.test(fx[i].n)&&Math.hypot(fx[i].x-e.x,fx[i].y-e.y)<2)fx.splice(i,1)}
const v_vus=e=>evc.vus.add(e);
function tunnelTick(v,dt){
  if(v.t<0&&!v.passe){const s=v.charge<1?v.charge*.74:.74+Math.min(1,(T-v.pret)/v.sursis)*.26;v.tete_=Math.max(v.tete_,s);[v.x,v.y]=surP(v.pts,v.tete_);if(v.tete_>=1){v.passe=1;v.sort=0;v.trou=T;S.boum(8,v.x,v.y);secousse=4}return}
  if(v.t>=0){v.t+=dt;const u=clamp((v.t-.35)/1.5,0,1),n=u*v.tete_*13|0;while(v.t>.35&&(v.rang||0)<=n&&v.rang!==99){const k=v.rang||0,s=v.tete_-k/13;if(s<0){v.rang=99;break}const[x,y]=surP(v.pts,s);v.rang=k+1;bombarder(x,y,k===0?15:11);secousse=Math.max(secousse,k?4:7);S.boum(k?8:15,x,y);(v.jets=v.jets||[]).push({x,y,t:T,g:k===0?1.5:1,s:k});
      for(let i=0;i<(k===0?3:k%2);i++)v.restes.push({x,y,t:0,k:alea2(),vx:(alea2()-.2)*50,vy:(alea2()-.5)*110,h:90+alea2()*60});for(const e of[...ennemis])if(!e.mort&&Math.hypot(e.x-x,e.y-y)<26)jeter(e,x,y,40)}
    if(v.t>4){v.t=-1;v.passe=1}return}
  // trop tard : ils sortent de terre
  if(v.trou&&v.sort<v.nb&&T-v.trou>1&&(v.at=(v.at||0)-dt)<0){v.at=.42;v.sort++;naitre({t:v.sort%4===3?'grenadier':'fantassin',x:v.x+5+alea()*8,y:v.y+(alea()-.5)*16,r:0,a:PI/2});const e=ennemis[ennemis.length-1];e.saut=T}}
function rochersTick(v,dt){if(v.t<0)return;v.t+=dt;const q=v.t-.7;if(q<0){secousse=Math.max(secousse,1+v.t*3);return}
  for(const r of v.rocs){if(r.etat>1)continue;const l=q-r.ret*.8;if(l<0)continue;const av=r.u;if(!r.etat){r.etat=1;r.z=40;r.vz=30;r.vu=.13}
    r.vu=Math.min(.52,r.vu+dt*.3)*(r.u>.84?1-dt*2.6:1);r.u+=r.vu*dt;const f=1.02-.05*(r.i%3)-(r.i===4?.12:0);const[x,y]=surP(v.pas,r.u/f);const k=1-Math.min(1,r.u*3);r.x=x+(r.i%2?6:-6)*(1-k);r.y=y-r.dy*k-r.ec*(1-k);
    r.rot+=(r.u-av)*470/r.R*2.55;r.vz-=260*dt;r.z+=r.vz*dt;if(r.z<0){r.z=0;if(r.vz<-34){const F=-r.vz;r.vz=F*.46+(r.u<.75?22+alea()*34:0);secousse=Math.max(secousse,Math.min(6,1+r.g+F/60));if(F>50){S.boum(5+r.g*3,r.x,r.y);(v.chocs=v.chocs||[]).push({x:r.x,y:r.y,t:T,g:r.g})}}else r.vz=0}
    if(r.z<16){for(const e of[...ennemis])if(!e.mort&&!v.vus.has(e)&&Math.hypot(e.x-r.x,e.y-r.y)<r.R+(ENNEMIS[e.t].r||3)+3)jeter(e,r.x-14,r.y,50);for(const d of[...defs])if(!v.vus.has(d)&&Math.hypot(d.x-r.x,d.y-r.y)<r.R+6){v_vus(d);if(DEFENSES[d.id].trait){defs.splice(defs.indexOf(d),1);boum(d.x,d.y,14,40,true)}else blesserDef(d,st(d).pv*.25)}}
    for(const t of[...arbres])if(!t.tombe&&Math.hypot(t.x-r.x,t.y-r.y)<r.R+5)tomber(t,PI/3);
    if(r.u>=f||r.vu<.03){r.etat=2;r.z=0;r.pose=T}}
  if(q>5.5){v.t=-1;v.passe=1}}
/* ---------- le dessin ---------- */
const FEU_=[[255,246,190],[255,196,64],[250,120,34],[196,58,24],[104,32,24]],hs=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
solEv=function(){if(!miens())return avN.solEv();const v=evc;
  if(NEUFS[v.n]&&NEUFS[v.n].sol)NEUFS[v.n].sol(v);
  if(v.plan){const p=v.plan,d=v.im.data,q=v.t>=0?v.t-.5:99,w=p.w*4,n=w*p.h*4,o=T*9|0;for(let k=0;k<n;k++){const a=q-v.px[k],j=k*4;if(a<0||v.px[k]>v.fin){d[j+3]=0;continue}const r=(k*7919%101)/101;let c;if(a<.1)c=FEU_[0];else if(a<.28)c=FEU_[1];else if(a<.55)c=FEU_[2];else if(a<.95+r*.4)c=FEU_[3];else if(a<1.7+r*.8)c=FEU_[4];else c=r<.018&&(k+o)%5<3&&q<30?FEU_[2]:r<.3?[58,42,36]:r<.62?[43,31,29]:r<.93?[34,25,25]:[84,72,64];d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=a>1.7&&r>.86&&(k*31%7)<2?0:255}
    v.toile.getContext('2d').putImageData(v.im,0,0);g.drawImage(v.toile,PX(0,p.y1)|0,PY(p.x0,0)|0)}
  if(v.n==='rochers'&&v.t>.7||v.n==='rochers'&&v.passe){g.fillStyle='rgba(74,44,28,.55)';for(const r of v.rocs){const m=Math.min(r.u,1);for(let u=.1;u<m;u+=.0045){const b=Math.sin(u*31+r.i*2);if(b<-.1)continue;const[x,y]=surP(v.pas,u/(1.02-.05*(r.i%3)-(r.i===4?.12:0))),k=1-Math.min(1,u*3);g.fillRect(PX(0,y-r.dy*k-r.ec*(1-k))-r.R*.45+hs(u*900,r.i)*3|0,PY(x+(r.i%2?6:-6)*(1-k),0)|0,r.R*.9|0,2)}}}
  if(v.n==='tunnel'){const m=v.t>=0?0:v.tete_;if(m>0&&!(v.passe&&!v.trou)){g.fillStyle='rgba(20,14,26,.42)';for(let u=0;u<m;u+=.012){const[x,y]=surP(v.pts,u);g.beginPath();g.ellipse(PX(x,y)+2,PY(x,y)+2,11,5.5,0,0,7);g.fill()}}}};
deboutEv=function(){if(!miens())return avN.deboutEv();if(!pileD)return;const v=evc;if(NEUFS[v.n])NEUFS[v.n].debout(v);
  if(v.n==='meules'){const q=v.t>=0?v.t-.5:v.passe?99:-1;for(const m of v.tas){const a=v.plan&&m.feu<v.fin?q-m.feu:-1,i=a<.5?0:a<3.4?1:a<6.5?2:3,tr=v.t>=0&&v.t<.5&&!m.i||a>=0&&a<.5;posN('meule',i,m.x,m.y,0,0,1,tr?(T*24&1):0);if(a>0&&a<8){const k=a<3.6?4:a<5.6?3:a<7?2:1,Y=PY(m.x,m.y),X=PX(m.x,m.y);empiler(Y+1,()=>{const h=[0,8,14,22,34][k];if(a>.25&&k>2){dessinerFeu(g,k,X-9,Y-h*.55,T,m.i*3+1);dessinerFeu(g,k,X+9,Y-h*.45,T+.2,m.i*3+2)}dessinerFeu(g,Math.min(4,1+a*5|0,k),X,Y-h*.8,T,m.i+3);dessinerFeu(g,Math.max(1,k-1),X-15,Y,T,m.i+7);dessinerFeu(g,Math.max(1,k-1),X+14,Y+1,T+.3,m.i+4)})}}
    if(v.plan&&q<30)for(const b of v.brins){const a=q-b.t;if(a<0||a>b.d)continue;const X=PX(b.x,b.y),Y=PY(b.x,b.y);if(X<-20||X>vw+20||Y<-20||Y>vh+30)continue;const u=a/b.d,k=u<.15?0:u<.7?(b.g<.16?2:1):0;empiler(Y,()=>dessinerFeu(g,k,X,Y,T,b.s))}
    if(v.t>=0&&v.t<.5){const u=v.t/.5,X=PX(v.x,v.y),Y=PY(v.x,v.y);dessus.push(()=>dessinerFeu(g,0,X-70*(1-u),Y-26-Math.sin(u*PI)*46,T*2,1))}}
  if(v.n==='tunnel'){if(v.t<0&&!(v.passe&&!v.trou)){const L=26;let i=0;for(let k=0;k<L;k++){const u=k/L;if(u>v.tete_)break;const[x,y]=surP(v.pts,u),pr=v.tete_-u<.06;posN('motte',k*7%5,x+(k%2?2:-2),y,0,0,1,pr&&(T*20|0)&1?1:0);i++}
      if(!v.trou){const b=Math.sin(T*11)>0?1:0,ur=v.charge>=1;posN('tete',(T*(ur?9:5)|0)&1,v.x,v.y,b,3,1,ur?(T*22&1):0);const X=PX(v.x,v.y),Y=PY(v.x,v.y);dessus.push(()=>{for(let i=0;i<(ur?9:5);i++){const k=(T*(1.7+i%3*.3)+i*.23)%1,a=i*2.4;g.fillStyle=['#22141c','#7e6250','#a08068'][i%3];g.fillRect(X+Math.cos(a)*(4+k*15)|0,Y-6-Math.sin(k*PI)*(12+i%4*5)|0,i%3?2:3,2)}})}
      else{posN('trappe',T-v.trou<.9?0:1,v.x,v.y,T-v.trou<.9?(T*24&1):0,-6)}}}
  if(v.n==='rochers'){const e=v.t>=0?(v.t<.7?1:2):v.passe?2:v.charge>=1?1:0;posN('eperon',0,v.x0,v.y0,0,-20);
    for(const r of v.rocs){if(!r.etat){const X=PX(v.x0,v.y0)+r.dy,tr=e===1&&(T*22+r.i|0)&1;posN('roc'+r.g,r.rot,v.x0,v.y0,-46+(r.g===2?2:0)+(r.i>3?-9:0),-19+(r.i>3?-.5:0),1,r.dy+(tr?1:0));continue}
      const a=r.etat>1?1:1;posN('roc'+r.g,r.rot,r.x,r.y,-r.z,r.etat>1?0:2,a);const X=PX(r.x,r.y),Y=PY(r.x,r.y),s=1-Math.min(.6,r.z/110);empiler(Y-8,()=>{g.fillStyle='rgba(36,18,26,.42)';g.beginPath();g.ellipse(X+3,Y,r.R*1.15*s,r.R*.45*s,0,0,7);g.fill()})}
    posN('etais',e,v.x0,v.y0,0,-18,1,e===1&&v.t>=0?(T*26&1):0);
    if(v.t>.7&&v.t<1.9)for(let i=0;i<9;i++){const u=v.t-.7,a=i*1.9,X=PX(v.x0,v.y0)-54+i*13+Math.cos(a)*u*46,Y=PY(v.x0,v.y0)-46-(60+i%4*22)*u+190*u*u;dessus.push(()=>{g.save();g.translate(X|0,Y|0);g.rotate(Math.round((a+u*9)*4)/4);g.fillStyle='#22121a';g.fillRect(-9,-3,18,6);g.fillStyle='#a27444';g.fillRect(-8,-2,16,4);g.fillStyle='#d8b07a';g.fillRect(-8,-2,16,1);g.restore()})}}
  // les casques et les hommes projetés : une cabriole, jamais un corps
  for(const r of v.restes)if(r.t<1.5){const u=r.t/1.1,X=PX(r.x+r.vx*r.t,r.y+r.vy*r.t),Y=PY(r.x+r.vx*r.t,0),z=Math.max(0,Math.sin(Math.min(1,u)*PI)*r.h*.62);dessus.push(()=>{g.save();g.translate(X|0,Y-z-6|0);if(u<1)g.rotate(Math.round(r.t*11+r.k*6));g.fillStyle='#22141a';if(r.k<.55){g.fillRect(-6,-4,12,8);g.fillStyle='#6d7a55';g.fillRect(-5,-3,10,5);g.fillStyle='#93a06e';g.fillRect(-4,-3,5,2);g.fillStyle='#4a5640';g.fillRect(-5,2,10,1)}else{g.fillRect(-9,-2,18,4);g.fillStyle='#a27444';g.fillRect(-8,-1,11,2);g.fillStyle='#9aa8b4';g.fillRect(3,-2,5,4)}g.restore()})}};
frontEv=function(){if(!miens())return avN.frontEv();const v=evc;if(NEUFS[v.n]&&NEUFS[v.n].front)NEUFS[v.n].front(v);
  if(v.jets)for(const j of v.jets){const a=T-j.t;if(a<0||a>1.15)continue;const u=a/1.15,X=PX(j.x,j.y),Y=PY(j.x,j.y);for(let i=0;i<7;i++){const s=i/6*2-1,h=(1-Math.abs(s)*.55)*92*j.g*Math.sin(Math.min(1,u*1.15+.08)*PI);if(h<4)continue;for(let q=0;q<h;q+=3){const k=q/h,w=(1-k)*7*(1-u*.7)*j.g+1.5,x=X+s*(6+k*k*30+u*12)*j.g+Math.sin(q*.7+i)*1.5;g.fillStyle='#22141a';g.fillRect(x-w/2-1|0,Y-q-4|0,w+2|0,4);g.fillStyle=(q/3+i)%3<1?'#a08068':k>.5?'#7e6250':'#5e4840';g.fillRect(x-w/2|0,Y-q-3|0,w|0,3)}}g.fillStyle='#22141a';for(let i=0;i<16;i++){const s=hs(i,j.s+3)*2-1,z=Math.sin(Math.min(1,u*1.05)*PI)*(50+hs(i,2)*60)*j.g;g.fillRect(X+s*(20+u*50)|0,Y-z|0,3,3)}}
  if(v.chocs)for(const c of v.chocs){const a=(T-c.t)/.45;if(a<0||a>1)continue;const X=PX(c.x,c.y),Y=PY(c.x,c.y);for(let i=0;i<12;i++){const s=i/11*2-1;g.fillStyle=i%2?'#e8c08a':'#7a4a2c';g.fillRect(X+s*(10+a*26+c.g*4)|0,Y-Math.sin(a*PI)*(8+hs(i,c.g)*16)|0,a<.6?3:2,2)}}
  for(const d of defs)if(d.tousse&&T-d.tousse<.4){const X=PX(d.x,d.y),Y=PY(d.x,d.y);for(let i=0;i<3;i++){const k=(T*.9+i/3)%1;g.fillStyle='#2a2024';disque_(X-8+i*8|0,Y-24-k*12|0,3.6*(1-k*.4)+1|0);g.fillStyle='#c4bcb8';disque_(X-8+i*8|0,Y-24-k*12|0,3.6*(1-k*.4)|0)}}};
bulleEv=function(){if(miens()&&evc.passe)return;avN.bulleEv();if(!miens()||phase!=='vague'||evc.t>=0||etat!=='jeu'||evc.passe)return;const[X,Y0]=placeBulle(),pr=evc.charge>=1,Y=Y0+(pr?Math.round(Math.sin(T*5)*2):0);g.fillStyle=pr?'#fff1d2':'#2c3450';disque_(X,Y,pr?12:8);const f=N_['ic_'+evc.n][0];if(!pr)g.globalAlpha=.8;g.drawImage(imgN,f[0],f[1],f[2],f[3],X-f[4],Y-f[5],f[2],f[3]);g.globalAlpha=1;
  if(evc.n==='tunnel'&&pr){const k=1-Math.min(1,(T-evc.pret)/evc.sursis),R=Math.round(17+Math.sin(T*5))+5;g.fillStyle='#ffd45a';for(let a=0;a<k*64;a++){const q=-a/64*6.283-1.57;g.fillRect(Math.round(X+Math.cos(q)*R)-1,Math.round(Y+Math.sin(q)*R)-1,3,3)}}};
fumeesEv=function(dt){if(!miens())return avN.fumeesEv(dt);const v=evc;if(!dt||!fuG)return;const em=(c,n,f)=>{for(let i=cadence('n'+c,n,dt);i>0;i--)f()};if(NEUFS[v.n])return NEUFS[v.n].fumee(v,em);
  if(v.n==='meules'&&v.t>=.5){const q=v.t-.5;for(const m of v.tas){const a=q-m.feu;if(a>.3&&a<9)em('m'+m.i,a<5?9:4,()=>fumer('noire',m.x,m.y+(alea2()-.5)*20,{r:a<5?8:6,vy:-46,chaud:a<4?.6:.2,vie:1.2,etal:6},-34))}
    const l=v.brins.filter(b=>q-b.t>.2&&q-b.t<2.4);if(l.length)em('b',Math.min(26,l.length*.35),()=>{const b=l[alea2()*l.length|0];fumer(alea2()<.5?'noire':'grise',b.x,b.y,{r:4.5+alea2()*3,vy:-24,chaud:.25,vie:.85,etal:5},-9)})}
  if(v.n==='tunnel'){if(v.t<0&&!v.passe)em('t',v.charge>=1?7:3,()=>fumer('terre',v.x,v.y+(alea2()-.5)*18,{r:3.4,vie:.5,vy:-12},-2));for(const j of v.jets||[])if(!j.f){j.f=1;fuG.souffle(FXx(j.x,j.y),j.x,120,50);for(let q=0;q<4;q++)fumer('terre',j.x,j.y,{n:4,r:(7-q)*j.g,vy:-30-q*38*j.g,vie:.9,etal:11},-4-q*9*j.g);fumer('noire',j.x,j.y,{n:3,r:6*j.g,vy:-60,chaud:1.1,vie:.6,etal:6},-8)}if(v.trou&&!v.tf&&T-v.trou>.85){v.tf=1;fumer('terre',v.x,v.y,{n:16,r:7,vy:-26,vie:.9,etal:20},-4)}}
  if(v.n==='rochers'){for(const c of v.chocs||[])if(!c.f){c.f=1;fumer('terre',c.x,c.y,{n:3+c.g*2,r:4.5+c.g,vie:.7,etal:10,vy:-8},0)}for(const r of v.rocs)if(r.etat===1&&r.z<4)em('r'+r.i,12,()=>fumer('terre',r.x-8,r.y+(alea2()-.5)*r.R,{r:3.5+r.g,vie:.6,vy:-6},0));if(v.t>.7&&v.t<1.3)em('e',50,()=>fumer('terre',v.x0+6,v.y0+(alea2()-.5)*110,{r:5,vie:.7,vy:-6},-20))}};
