'use strict';
// ESSAIS, hors du jeu, deuxième série : les meules en feu (Meuse), le tunnel ennemi (redoute), les rochers (crêtes). Chargé par filmer-prochains.cjs après le jeu ; rien n'est servi au joueur.
// Même règle que les trois premiers : ça se charge pendant la vague, une bulle rouge bat, on la touche une fois.
const imgN=new Image();let N_=null;
EV_CARTE.meuse={n:'meules',attente:16,vite:50,fin:3.9,tas:[[259,377],[354,342],[209,304],[186,392]]};
EV_CARTE.redoute={n:'tunnel',attente:16,sursis:7,nb:8,pts:[[470,322],[478,352],[466,384],[472,414],[454,442],[430,462],[424,490],[416,512]]};
EV_CARTE.cretes={n:'rochers',attente:16,x0:172,y0:172,pas:[[172,172],[265,244],[345,292],[405,300],[456,310]]};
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
  if(v.n==='rochers'){v.x=v.x0;v.y=v.y0;vide(v.x0,v.y0,64);for(const j of[-52,-18,18,52])vide(v.x0+28,v.y0+j,40);for(let y=v.y0-96|0;y<v.y0+96;y++)for(let x=v.x0-46|0;x<v.x0+72;x++){const k=y*W+x;if(estMur(x,y)){M[k]=HERBE;H[k]=.5}}peindre(v.x0-50|0,v.y0-100|0,130,200);for(let i=0;i<=16;i++){const[x,y]=surP(v.pas,i/16);vide(x,y,i>14?30:14)}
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
/* ---------- le sol qui se soulève ---------- */
// Demande de Jérôme : ni mottes posées, ni bosse peinte. On prend le vrai sol de la mission, herbe et fleurs comprises, et on le pousse vers le haut au pixel ; la terre apparaît là où il se déchire.
class Soulevement{
  constructor(x0,x1,y0,y1){this.X=Math.max(0,HT-1-y1|0);this.Y=Math.max(0,x0|0);this.w=y1-y0|0;this.h=x1-x0|0;this.m=44;this.src=new Uint32Array(sol.getContext('2d').getImageData(this.X,this.Y,this.w,this.h).data.buffer);this.c=document.createElement('canvas');this.c.width=this.w;this.c.height=this.h+this.m;this.g=this.c.getContext('2d');this.im=this.g.createImageData(this.w,this.h+this.m);this.o=new Uint32Array(this.im.data.buffer);this.z=new Float32Array(this.w*this.h);this.terre=new Float32Array(this.w*this.h);this.n=new Float32Array(this.w*this.h);
    for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const X=x+this.X,Y=y+this.Y;this.n[y*this.w+x]=ondeM(X,Y,5)*.6+ondeM(X+40,Y+9,2.3)*.4}}
  // z : hauteur en pixels ; terre : 0 le sol intact, 1 la terre nue, plus de 2 une fente
  peindre(){const{w,h,m,z,terre,o,src,n}=this,R=RAMP[TERRE];o.fill(0);const nuit=fr().clair&&fr().clair<.7;for(let x=0;x<w;x++){let bas=1e9;for(let y=h-1;y>=0;y--){const k=y*w+x,e=z[k],t=terre[k];if(e<.35&&t<.3)continue;
      const l=x?z[k-1]:e,r=x<w-1?z[k+1]:e,u=y?z[k-w]:e,d=y<h-1?z[k+w]:e,L=(r-l)*.42+(d-u)*.34;let c;
      if(t>=2)c=R[0];else if(t>.5+(n[k]-.5)*.9){let i=3.1+L*1.7+(n[k]-.5)*3.4+((x+y)&1?.25:-.25);c=R[Math.max(0,Math.min(6,Math.round(i)))]}else{const q=Math.max(.42,Math.min(1.5,1+Math.round(L*3.2+((x+y)&1?.24:-.24))*.13)),s=src[k];c=0xff000000|Math.min(255,(s>>16&255)*q)<<16|Math.min(255,(s>>8&255)*q)<<8|Math.min(255,(s&255)*q)}
      const Y=y+m-Math.round(e),fin=Math.min(bas,Y+Math.max(1,Math.ceil(d<e?e-d+1:1)));if(Y<bas){for(let j=Math.max(0,Y);j<fin&&j<h+m;j++)o[j*w+x]=j-Y>1?R[(n[k]*7+j*1.7|0)%3===0?1:2]:c;bas=Y}}}
    this.g.putImageData(this.im,0,0)}
  poser(dx=0){g.drawImage(this.c,Math.round(this.X-cam.x)+dx,Math.round(this.Y-cam.y)-this.m)}
  haut(X,Y){const x=X+cam.x-this.X|0,y=Y+cam.y-this.Y|0;return x<0||y<0||x>=this.w||y>=this.h?0:this.z[y*this.w+x]}}
// Ceux qui marchent dessus montent avec lui
const poserAv=poserDebout;poserDebout=function(){const b=miens()&&evc.sols_;if(b&&pileD)for(const s of b)for(const q of pileD)if(q[1]&&q[9]!==imgN){const h=s.haut(q[7],q[8]);if(h>1)q[3]-=Math.round(h)}poserAv()};
const eauA=(x,y)=>wat[Math.min(CHh-1,y/(HT/CHh)|0)*CW+Math.min(CW-1,x/(W/CW)|0)]>.05;
function sillon(v){       // le tunnel : un seul bourrelet, qui avance avec la tête
  if(!v.sil){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,y]of v.pts){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}const s=v.sil=new Soulevement(a-26,b+26,c-26,d+26);s.u=new Float32Array(s.w*s.h).fill(-1);s.d=new Float32Array(s.w*s.h);const N=90,P=[];for(let i=0;i<=N;i++){const[x,y]=surP(v.pts,i/N);P.push([HT-1-y-s.X,x-s.Y])}
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){let q=1e9,m=0;for(let i=0;i<=N;i++){const e=(P[i][0]-x)**2+((P[i][1]-y)*1.25)**2;if(e<q){q=e;m=i}}const k=y*s.w+x;s.u[k]=m/N;s.d[k]=Math.sqrt(q)}for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){let e=0;for(let a=0;a<8;a++)e+=eauA(s.Y+y+Math.sin(a*.785)*6,HT-1-s.X-x-Math.cos(a*.785)*6);s.d[y*s.w+x]+=e*(2+s.n[y*s.w+x]*3)}v.silT=-9}
  const s=v.sil;if(T-v.silT>.07){v.silT=T;const t=v.tete_,ur=v.charge>=1;for(let k=0;k<s.z.length;k++){const u=s.u[k],n=s.n[k],d=s.d[k];s.z[k]=0;s.terre[k]=0;if(d>24||u>t+.09)continue;const larg=(9.5+3.2*Math.sin(u*43)+2.6*Math.sin(u*97+1))*(.6+n*.85),tt=Math.exp(-(((u-t)/.045)**2)),lim=u>t?1-(u-t)/.09:1,L=larg*(1+tt*.45)*Math.sqrt(Math.max(0,lim));if(d>L){if(d<L+5&&n>.74&&u<t)s.terre[k]=1;continue}
      // des mottes serrées les unes contre les autres : deux tailles de bosses, et quelques fentes courtes entre elles
      const X=k%s.w+s.X,Y=(k/s.w|0)+s.Y;
      const q=d/L,b=1-q*q,vie=tt*(1+.35*Math.sin(T*(ur?23:13)+n*7)),m1=ondeM(X+7,Y*1.3,6.5),m2=ondeM(X,Y*1.3+31,3.2),bo=m1*.65+m2*.35;s.z[k]=b*(2+Math.max(0,bo-.22)*15)+b*vie*6;s.terre[k]=Math.min(1.4,(1.25-q*.85)*(.2+n*.6+m2*.65)+tt*.35);if(q<.6&&Math.abs(m1-.5)<.045&&m2>.35&&u<t-.01)s.terre[k]=2.2}
    s.peindre()}
  v.sols_=[s];s.poser()}
/* ---------- le dessin ---------- */
const FEU_=[[255,246,190],[255,196,64],[250,120,34],[196,58,24],[104,32,24]],hs=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
solEv=function(){if(!miens())return avN.solEv();const v=evc;
  if(NEUFS[v.n]&&NEUFS[v.n].sol)NEUFS[v.n].sol(v);
  if(v.plan){const p=v.plan,d=v.im.data,q=v.t>=0?v.t-.5:99,w=p.w*4,n=w*p.h*4,o=T*9|0;for(let k=0;k<n;k++){const a=q-v.px[k],j=k*4;if(a<0||v.px[k]>v.fin){d[j+3]=0;continue}const r=(k*7919%101)/101;let c;if(a<.1)c=FEU_[0];else if(a<.28)c=FEU_[1];else if(a<.55)c=FEU_[2];else if(a<.95+r*.4)c=FEU_[3];else if(a<1.7+r*.8)c=FEU_[4];else c=r<.018&&(k+o)%5<3&&q<30?FEU_[2]:r<.3?[58,42,36]:r<.62?[43,31,29]:r<.93?[34,25,25]:[84,72,64];d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=a>1.7&&r>.86&&(k*31%7)<2?0:255}
    v.toile.getContext('2d').putImageData(v.im,0,0);g.drawImage(v.toile,PX(0,p.y1)|0,PY(p.x0,0)|0)}
  if(v.n==='rochers'&&v.t>.7||v.n==='rochers'&&v.passe){g.fillStyle='rgba(74,44,28,.55)';for(const r of v.rocs){const m=Math.min(r.u,1);for(let u=.1;u<m;u+=.0045){const b=Math.sin(u*31+r.i*2);if(b<-.1)continue;const[x,y]=surP(v.pas,u/(1.02-.05*(r.i%3)-(r.i===4?.12:0))),k=1-Math.min(1,u*3);g.fillRect(PX(0,y-r.dy*k-r.ec*(1-k))-r.R*.45+hs(u*900,r.i)*3|0,PY(x+(r.i%2?6:-6)*(1-k),0)|0,r.R*.9|0,2)}}}
  if(v.n==='tunnel'){if(v.t<0&&v.tete_>0&&!(v.passe&&!v.trou))sillon(v);else v.sols_=null}};
deboutEv=function(){if(!miens())return avN.deboutEv();if(!pileD)return;const v=evc;if(NEUFS[v.n])NEUFS[v.n].debout(v);
  if(v.n==='meules'){const q=v.t>=0?v.t-.5:v.passe?99:-1;for(const m of v.tas){const a=v.plan&&m.feu<v.fin?q-m.feu:-1,i=a<.5?0:a<3.4?1:a<6.5?2:3,tr=v.t>=0&&v.t<.5&&!m.i||a>=0&&a<.5;posN('meule',i,m.x,m.y,0,0,1,tr?(T*24&1):0);if(a>0&&a<8){const k=a<3.6?4:a<5.6?3:a<7?2:1,Y=PY(m.x,m.y),X=PX(m.x,m.y);empiler(Y+1,()=>{const h=[0,8,14,22,34][k];if(a>.25&&k>2){dessinerFeu(g,k,X-9,Y-h*.55,T,m.i*3+1);dessinerFeu(g,k,X+9,Y-h*.45,T+.2,m.i*3+2)}dessinerFeu(g,Math.min(4,1+a*5|0,k),X,Y-h*.8,T,m.i+3);dessinerFeu(g,Math.max(1,k-1),X-15,Y,T,m.i+7);dessinerFeu(g,Math.max(1,k-1),X+14,Y+1,T+.3,m.i+4)})}}
    if(v.plan&&q<30)for(const b of v.brins){const a=q-b.t;if(a<0||a>b.d)continue;const X=PX(b.x,b.y),Y=PY(b.x,b.y);if(X<-20||X>vw+20||Y<-20||Y>vh+30)continue;const u=a/b.d,k=u<.15?0:u<.7?(b.g<.16?2:1):0;empiler(Y,()=>dessinerFeu(g,k,X,Y,T,b.s))}
    if(v.t>=0&&v.t<.5){const u=v.t/.5,X=PX(v.x,v.y),Y=PY(v.x,v.y);dessus.push(()=>dessinerFeu(g,0,X-70*(1-u),Y-26-Math.sin(u*PI)*46,T*2,1))}}
  if(v.n==='tunnel'){if(v.t<0&&!(v.passe&&!v.trou)){
      if(!v.trou){const ur=v.charge>=1;const X=PX(v.x,v.y),Y=PY(v.x,v.y);dessus.push(()=>{for(let i=0;i<(ur?9:5);i++){const k=(T*(1.7+i%3*.3)+i*.23)%1,a=i*2.4;eclat(g,i%4===3?'pierre':'sol',i,1.3+hs(i,3)*2.4,k*7+i,X+Math.cos(a)*(4+k*15),Y-9-Math.sin(k*PI)*(12+i%4*5))}})}
      else{posN('trappe',T-v.trou<.9?0:1,v.x,v.y,T-v.trou<.9?(T*24&1):0,-6)}}}
  if(v.n==='rochers'){const e=v.t>=0?(v.t<.7?1:2):v.passe?2:v.charge>=1?1:0;posN('eperon',0,v.x0,v.y0,0,-30);
    for(const r of v.rocs){if(!r.etat){const X=PX(v.x0,v.y0)+r.dy,tr=e===1&&(T*22+r.i|0)&1;posN('roc'+r.g,r.rot,v.x0,v.y0,-46+(r.g===2?2:0)+(r.i>3?-9:0),-19+(r.i>3?-.5:0),1,r.dy+(tr?1:0));continue}
      const a=r.etat>1?1:1;posN('roc'+r.g,r.rot,r.x,r.y,-r.z,r.etat>1?0:2,a);const X=PX(r.x,r.y),Y=PY(r.x,r.y),s=1-Math.min(.6,r.z/110);empiler(Y-8,()=>{g.fillStyle='rgba(36,18,26,.42)';g.beginPath();g.ellipse(X+3,Y,r.R*1.15*s,r.R*.45*s,0,0,7);g.fill()})}
    posN('etais',e,v.x0,v.y0,-24,-18,1,e===1&&v.t>=0?(T*26&1):0);
    if(v.t>.7&&v.t<1.9)for(let i=0;i<9;i++){const u=v.t-.7,a=i*1.9,X=PX(v.x0,v.y0)-54+i*13+Math.cos(a)*u*46,Y=PY(v.x0,v.y0)-46-(60+i%4*22)*u+190*u*u;dessus.push(()=>eclat(g,'bois',i,4+i%4*2.4,a+u*9,X,Y))}}
  // les casques et les hommes projetés : une cabriole, jamais un corps
  for(const r of v.restes)if(r.t<1.5){const u=r.t/1.1,X=PX(r.x+r.vx*r.t,r.y+r.vy*r.t),Y=PY(r.x+r.vx*r.t,0),z=Math.max(0,Math.sin(Math.min(1,u)*PI)*r.h*.62);dessus.push(()=>{const t=u<1?r.t*11+r.k*6:r.k*6;if(r.k<.4){const f=D.casque[4];g.save();g.translate(X|0,Y-z-6|0);g.imageSmoothingEnabled=false;g.rotate(Math.round(t*2)/2);g.drawImage(imgD,f[0],f[1],f[2],f[3],-f[4],-f[5]+2,f[2],f[3]);g.restore()}else if(r.k<.68){eclat(g,'bois',r.k*50,7,t,X,Y-z-6);eclat(g,'fer',r.k*70,3,t,X+Math.cos(t)*7,Y-z-6+Math.sin(t)*7)}else eclat(g,r.k<.85?'feldgrau':'bois',r.k*90,3+r.k*3,t,X,Y-z-6)})}};
frontEv=function(){if(!miens())return avN.frontEv();const v=evc;if(NEUFS[v.n]&&NEUFS[v.n].front)NEUFS[v.n].front(v);
  if(v.jets)for(const j of v.jets){const a=T-j.t;if(a<0||a>1.15)continue;const u=a/1.15,X=PX(j.x,j.y),Y=PY(j.x,j.y);for(let i=0;i<30;i++){const s=hs(i,j.s+3)*2-1,q=hs(i,j.s+9),z=Math.sin(Math.min(1,u*(1+.1*q))*PI)*(26+hs(i,2)*84)*(1-Math.abs(s)*.35)*j.g,a=u*(5+q*9)*(i%2?1:-1)+i;eclat(g,i%6===5?'pierre':i%4?'sol':'herbe',i,1.2+q*q*q*7*j.g,a,X+s*(10+u*48)*j.g,Y-z-3)}}
  if(v.chocs)for(const c of v.chocs){const a=(T-c.t)/.45;if(a<0||a>1)continue;const X=PX(c.x,c.y),Y=PY(c.x,c.y);for(let i=0;i<12;i++){const s=i/11*2-1;eclat(g,i%3?'terre':'pierre',i+c.g,1.2+hs(i,c.g+5)**2*3,a*8+i,X+s*(10+a*26+c.g*4),Y-Math.sin(a*PI)*(8+hs(i,c.g)*20))}}
  for(const d of defs)if(d.tousse&&T-d.tousse<.4){const X=PX(d.x,d.y),Y=PY(d.x,d.y);for(let i=0;i<3;i++){const k=(T*.9+i/3)%1;g.fillStyle='#2a2024';disque_(X-8+i*8|0,Y-24-k*12|0,3.6*(1-k*.4)+1|0);g.fillStyle='#c4bcb8';disque_(X-8+i*8|0,Y-24-k*12|0,3.6*(1-k*.4)|0)}}};
bulleEv=function(){if(miens()&&evc.passe)return;avN.bulleEv();if(!miens()||phase!=='vague'||evc.t>=0||etat!=='jeu'||evc.passe)return;const[X,Y0]=placeBulle(),pr=evc.charge>=1,Y=Y0+(pr?Math.round(Math.sin(T*5)*2):0);g.fillStyle=pr?'#fff1d2':'#2c3450';disque_(X,Y,pr?12:8);const f=N_['ic_'+evc.n][0];if(!pr)g.globalAlpha=.8;g.drawImage(imgN,f[0],f[1],f[2],f[3],X-f[4],Y-f[5],f[2],f[3]);g.globalAlpha=1;
  if(evc.n==='tunnel'&&pr){const k=1-Math.min(1,(T-evc.pret)/evc.sursis),R=Math.round(17+Math.sin(T*5))+5;g.fillStyle='#ffd45a';for(let a=0;a<k*64;a++){const q=-a/64*6.283-1.57;g.fillRect(Math.round(X+Math.cos(q)*R)-1,Math.round(Y+Math.sin(q)*R)-1,3,3)}}};
fumeesEv=function(dt){if(!miens())return avN.fumeesEv(dt);const v=evc;if(!dt||!fuG)return;const em=(c,n,f)=>{for(let i=cadence('n'+c,n,dt);i>0;i--)f()};if(NEUFS[v.n])return NEUFS[v.n].fumee(v,em);
  if(v.n==='meules'&&v.t>=.5){const q=v.t-.5;for(const m of v.tas){const a=q-m.feu;if(a>.3&&a<9)em('m'+m.i,a<5?9:4,()=>fumer('noire',m.x,m.y+(alea2()-.5)*20,{r:a<5?8:6,vy:-46,chaud:a<4?.6:.2,vie:1.2,etal:6},-34))}
    const l=v.brins.filter(b=>q-b.t>.2&&q-b.t<2.4);if(l.length)em('b',Math.min(26,l.length*.35),()=>{const b=l[alea2()*l.length|0];fumer(alea2()<.5?'noire':'grise',b.x,b.y,{r:4.5+alea2()*3,vy:-24,chaud:.25,vie:.85,etal:5},-9)})}
  if(v.n==='tunnel'){if(v.t<0&&!v.passe)em('t',v.charge>=1?7:3,()=>fumer('terre',v.x,v.y+(alea2()-.5)*18,{r:3.4,vie:.5,vy:-12},-2));for(const j of v.jets||[])if(!j.f){j.f=1;fuG.souffle(FXx(j.x,j.y),j.x,120,50);for(let q=0;q<4;q++)fumer('terre',j.x,j.y,{n:4,r:(7-q)*j.g,vy:-30-q*38*j.g,vie:.9,etal:11},-4-q*9*j.g);fumer('noire',j.x,j.y,{n:3,r:6*j.g,vy:-60,chaud:1.1,vie:.6,etal:6},-8)}if(v.trou&&!v.tf&&T-v.trou>.85){v.tf=1;fumer('terre',v.x,v.y,{n:16,r:7,vy:-26,vie:.9,etal:20},-4)}}
  if(v.n==='rochers'){for(const c of v.chocs||[])if(!c.f){c.f=1;fumer('terre',c.x,c.y,{n:3+c.g*2,r:4.5+c.g,vie:.7,etal:10,vy:-8},0)}for(const r of v.rocs)if(r.etat===1&&r.z<4)em('r'+r.i,12,()=>fumer('terre',r.x-8,r.y+(alea2()-.5)*r.R,{r:3.5+r.g,vie:.6,vy:-6},0));if(v.t>.7&&v.t<1.3)em('e',50,()=>fumer('terre',v.x0+6,v.y0+(alea2()-.5)*110,{r:5,vie:.7,vy:-6},-20))}};
