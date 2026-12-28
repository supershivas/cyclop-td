'use strict';
// Essais filmés, troisième série : les six cartes qui n'ont pas encore d'événement. Rien n'est servi au joueur : filmer-prochains3.cjs injecte ce fichier dans le jeu.
// Même règle que les autres : ça se charge pendant la vague, une bulle rouge, un toucher, une seule fois par mission.
Object.assign(EV_CARTE,{
 oise:{n:'fusees',attente:22,x:330,y:270,lum:[[262,250],[372,300],[318,150]],R:104},
 bourbier:{n:'boue',attente:18,x:378,y:330},
 caillebotis:{n:'maree',attente:24,x:270,y:330,loin:352,x1:999,lourd:.35},
 crete:{n:'foudre',attente:22,x:420,y:520,lourd:.42},
 treve:{n:'traineau',attente:20,x:424,y:500},
 usine:{n:'pont',attente:22,x:352,y:210}});
const liB=(n,x,y)=>liA(bruitA(n),x|0,y|0),rgbB=(a,c)=>{const v=parseInt(c.slice(1),16);return((a<<24)|(v&255)<<16|v&0xff00|v>>16)>>>0},tramB=(x,y)=>B4[(y&3)*4+(x&3)];
const toilesB={};const toileP=(n,w,h)=>{const q=toilesB[n];return q&&q.w===w&&q.h===h?q:toilesB[n]=toileA(w,h)};
const imB=(n,i,X,Y,ctx=g)=>{const l=D['v_'+n],f=l[((i|0)%l.length+l.length)%l.length];ctx.drawImage(imgD,f[0],f[1],f[2],f[3],Math.round(X-f[4]),Math.round(Y-f[5]),f[2],f[3])};
const apresNuit={};{const L=lueurs;lueurs=()=>{L();const v=evc;if(v&&apresNuit[v.n])apresNuit[v.n](v)}}     // ce qui brille se dessine par-dessus la nuit
// La silhouette d'une image, d'une seule couleur
const silB=new Map();const silhouette=(f,src,c)=>{const k=f.join()+c+(src===imgD);let q=silB.get(k);if(!q){q=document.createElement('canvas');q.width=f[2];q.height=f[3];const x=q.getContext('2d');x.drawImage(src,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,f[2],f[3]);silB.set(k,q)}return q};
const deQui=o=>pileD.filter(q=>q[1]&&!q[13]&&Math.abs(q[7]-PX(o.x,o.y))<3&&Math.abs(q[8]-PY(o.x,o.y))<4);

/* ================= Les ponts de la Somme : la brume et les fusées ================= */
REGLES_EV.fusees={pose(v){v.br=0;v.feux_=[]},tick(v,dt){
  const but=v.t>=0?(v.t>12?.6:.95):v.passe?.35:.35+.65*v.charge;v.br+=clamp(but-v.br,-dt*.3,dt*.3);
  if(v.t<0)return;v.t+=dt;v.lum.forEach(([x,y],i)=>{const t=v.t-.3-i*.45;if(t<0)return;let f=v.feux_[i];if(!f){const l=ennemis.filter(e=>!e.mort&&e.y>60&&!v.feux_.some(q=>q&&Math.hypot(q.vx_-e.x,q.vy_-e.y)<100)),m=l.map(a=>[l.filter(b=>dst(a,b)<70).length,a]).sort((a,b)=>b[0]-a[0])[0];const X_=m?m[1].x-6:x,Y_=m?m[1].y+(i?-34:14):y;f=v.feux_[i]={i,x:X_,y:Y_,vx_:X_,vy_:Y_,k:0}}f.t=t;if(t<1.1)return;const u=t-1.1;f.x=f.vx_+u*2;f.y=f.vy_+u*6;f.z=118-u*7;f.k=Math.min(1,u*3)*clamp((11.4-u)/2,0,1);if(!f.o){f.o=1;S.boum(6,f.x,f.y)}
    for(const e of ennemis)if(!e.mort&&dst(e,f)<v.R*f.k){e.vu=.6;e.ebloui=Math.max(e.ebloui||0,.4)}});
  if(v.t>14)finirEv(v)}};
const BRUME_=['#7f99a2','#9db3b7','#bfcfcd','#dfe8e0'].map(c=>c),lumB=(v,x,y)=>{let m=0;for(const f of v.feux_)if(f&&f.k>0){const d=Math.hypot(x-f.x,(y-f.y)*.92)/v.R;if(d<1.25)m=Math.max(m,f.k*(1-douxA(.72,1.25,d)))}return m};
SCENES_EV.fusees={
 sol(v){                     // les ombres s'allongent et tournent pendant que la fusée descend
  g.fillStyle='rgba(4,14,26,.5)';const un=(x,y,h,r)=>{for(const f of v.feux_)if(f&&f.k>.1){const X=PX(x,y),Y=PY(x,y),dx=X-PX(f.x,f.y),dy=Y-PY(f.x,f.y),l=Math.hypot(dx,dy);if(l>v.R*1.05)continue;const L=Math.min(64,h*l/Math.max(26,f.z)*1.15+4),a=dx/(l||1),b=dy/(l||1),n=Math.ceil(L);for(let i=0;i<n;i++){const w=Math.max(1,Math.round(r*(1-i/n*.45)));g.fillRect(Math.round(X+a*i-w/2),Math.round(Y+b*i*.8+1),w,2)}return}};
  for(const e of ennemis)if(enVue(e.x,e.y))un(e.x,e.y,ENNEMIS[e.t].r?30:17,ENNEMIS[e.t].r?16:6);for(const d of defs)un(d.x,d.y,15,13);for(const t of arbres)if(enVue(t.x,t.y,60))un(t.x,t.y,46,6)},
 front(v){if(v.br<.05)return;const w=(vw>>1)+1,h=(vh>>1)+1,q=toileP('brume',w,h),o=q.o,cx=cam.x|0,cy=cam.y|0,A=bruitA(32),B=bruitA(16),C=bruitA(8),t=T;o.fill(0);const D_=(q.z=q.z||new Float32Array(w*h));
  const L=defs.filter(d=>enVue(d.x,d.y,90)).map(d=>[(PX(d.x,d.y))/2,(PY(d.x,d.y)-6)/2]);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i*2+cx,k=j*2+cy;let n=liA(A,u*.42+t*9|0,k*.9+liA(B,u*.3+t*5|0,k|0)*22|0)*.6+liA(B,u*.55-t*7|0,k*1.1|0)*.28+liA(C,u*.7+t*12|0,k|0)*.12,m=0;
    for(const[X,Y]of L){const d=Math.hypot(i-X,(j-Y)*1.25)/27;if(d<1)m=Math.max(m,1-d)}m=Math.min(1,m*1.7);const l=lumB(v,HT-1-u,k);D_[j*w+i]=(n*1.75-.2)*v.br*1.2*(1-m*.92)*(1-l*.97)+(l>.04&&l<.5?.06*l:0)}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=j*w+i,d=D_[p]+tramB(i,j)*.05;if(d<.3)continue;const a=d<.42?74:d<.56?128:d<.74?182:222,s=(D_[p]-(D_[p-w-1]??D_[p]))*9,l=lumB(v,HT-1-(i*2+cx),j*2+cy),c=clamp(Math.floor(1.35+s+l*2.2+tramB(i,j)*.5+(d>.74?.35:0)),0,3);o[p]=rgbB(a,BRUME_[c])}
  q.x.putImageData(q.im,0,0);g.drawImage(q.c,-(cx&1),-(cy&1),w*2,h*2)}};
let poolB=null;apresNuit.fusees=v=>{if(!poolB){const n=v.R*2+20;poolB=toileA(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=Math.hypot(x-n/2,(y-n/2)*1.09)/v.R+(liB(16,x,y)-.5)*.1,k=Math.floor((1.06-d)*6+tramB(x,y)*.7);if(k>0)poolB.o[y*n+x]=rgbB(Math.min(158,46+k*30),'#e6fff0')}poolB.x.putImageData(poolB.im,0,0)}
  for(const f of v.feux_)if(f){const X=PX(f.x,f.y),Y=PY(f.x,f.y);if(f.t<1.1){const k=f.t/1.1,x0=PX(f.x+30,YF),X1_=PX(f.vx_,f.vy_),Y1=PY(f.vx_,f.vy_)-128,y0=PY(f.x+30,YF);for(let i=0;i<34;i++){const s=k-i*.013;if(s<0)break;const e=1-(1-s)**2;g.fillStyle=i<2?'#ffffff':i<8?'#ffe9a0':i<18?'#d8e4dc':'#93a8ac';const z=i<3?3:i<16?2:1;g.fillRect(x0+(X1_-x0)*s+(i>8?Math.sin(i*2.1+f.i)*2:0)|0,y0+(Y1-y0)*e|0,z,z)}continue}
    if(f.k<=0)continue;const cl=f.k*(.86+.14*Math.sin(T*17+f.i*3)*Math.sin(T*7.3+f.i));g.globalCompositeOperation='color-dodge';g.globalAlpha=cl*.46;g.drawImage(poolB.c,X-poolB.w/2|0,Y-poolB.h/2|0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
    const Z=Y-f.z+Math.sin(T*1.7+f.i*2)*2,x=X+Math.sin(T*1.1+f.i*2)*4;     // la fumée monte de l'étoile, le parachute la retient
    for(let i=0;i<16;i++){const s=(T*.5+i/16)%1;g.globalAlpha=(1-s)*.55*f.k;g.fillStyle=s<.3?'#ffffff':'#c4d4d0';const r=1+s*4|0;g.fillRect(x-10-s*26+Math.sin(s*9+i)*3|0,Z-s*30-r/2|0,r,r)}g.globalAlpha=1;
    imB('para',(T*4+f.i)|0,x,Z-3);for(const[r,c]of[[7,'rgba(214,255,232,.28)'],[4,'#e2fff0'],[2,'#ffffff']]){g.fillStyle=c;disque_(x|0,Z|0,r+(T*22+f.i&1&&r>3?1:0))}g.fillStyle='#f4fff8';for(let a=0;a<4;a++){const l=6+(T*19+a*3&3);g.fillRect(x+(a===0?0:a===1?-l:a===2?0:3)|0,Z+(a===0?-l:a===2?3:0)|0,a&1?l-2:1,a&1?1:l-2)}
    for(let i=0;i<5;i++){const s=(T*1.4+i*.21+f.i*.3)%1;g.fillStyle=s<.5?'#ffffff':'#ffe9a0';g.fillRect(x+Math.sin(i*7+f.i)*5*s|0,Z+s*s*46|0,1,2)}}};

/* ================= Le bourbier : la pièce s'enlise, on la tire de là ================= */
// Demande de Jérôme : plusieurs touchers. Le premier appelle les hommes ; chacun des suivants fait tirer tout le monde d'un coup. Rien ne se perd si l'on s'arrête.
const TIREURS=6,TRACTIONS=4;
const tirerBoue=()=>{const v=evc;if(!v||v.n!=='boue'||!v.tire||T-v.der<.4)return;v.coups++;v.der=T;secousse=Math.max(secousse,1+v.coups);S.boum(3+v.coups*2,v.d.x,v.d.y)};
REGLES_EV.boue={pose(v){v.enf=v.coups=v.tire=v.effort=0;v.der=-9;v.u=-1;v.d=null;v.h=null},tick(v,dt){
  if(!v.d&&(v.charge>.15)){const l=defs.filter(d=>!DEFENSES[d.id].trait&&!DEFENSES[d.id].mobile&&!DEFENSES[d.id].heros).sort((a,b)=>(b.id==='canon')-(a.id==='canon')||dst(a,v)-dst(b,v));v.d=l[0]||null;if(v.d){v.x=v.d.x;v.y=v.d.y}}
  const d=v.d;if(!d||v.passe)return;if(v.t<0){v.enf=douxA(.2,1,v.charge)*.92+(v.charge>=1?Math.min(.08,(T-v.pret)*.03):0);if(v.enf>.5)d.neige=.12;return}
  if(!v.t){v.enf0=v.enf;v.h=Array.from({length:TIREURS},(_,i)=>({i,c:i&1,r:i>>1,k:hs(i,9),x0:d.x+(i&1?26:-6)+hs(i,4)*8,y0:d.y+190+i*13,x:0,y:0}))}v.t+=dt;const t=v.t,s=T-v.der;
  const p=v.coups?(v.coups-1+douxA(0,.36,s))/TRACTIONS:0;v.effort=v.coups&&s<.5?1:0;if(!v.fini){v.enf=v.enf0*(1-p);d.neige=.12;v.tire=t>1.5&&v.coups<TRACTIONS?1:0}
  if(v.coups>=TRACTIONS&&s>.34&&!v.fini){v.fini=1;v.enf=0;v.ft=t;for(const e of ennemis)if(!e.mort&&dst(e,d)<96){e.ebloui=5;e.boueux=T+5}}
  v.u=v.fini?t-v.ft:-1;
  for(const h of v.h){const a=douxA(0,1.4,t-h.r*.05),r=v.u>1.5+h.i*.07?v.u-1.5-h.i*.07:0,x1=d.x+(h.c?19:-3),y1=d.y+42+h.r*17+h.c*6;h.x=h.x0+(x1-h.x0)*a;h.y=h.y0+(y1-h.y0)*a+p*17+r*52;h.m=a<1||r>0?1:0;h.v=r>0?1:0}
  if(v.u>4)finirEv(v)}};
// La bulle revient tant qu'il faut tirer, avec un point par effort
{const B=bulleEv;bulleEv=()=>{const v=evc;if(!v||v.n!=='boue'||!v.tire||v.passe||phase!=='vague')return B();const[t,c,q]=[v.t,v.charge,v.pret];v.t=-1;v.charge=1;v.pret=Math.max(v.der,T-(v.t0=v.t0??T,T-v.t0));B();v.t=t;v.charge=c;v.pret=q;
  const[X,Y]=placeBulle();for(let i=0;i<TRACTIONS;i++){const a=(-90+(i-1.5)*27)*PI/180,x=Math.round(X+Math.cos(a)*31),y=Math.round(Y+Math.sin(a)*31),ok=i<v.coups;g.fillStyle='#22121a';disque_(x,y,6);g.fillStyle=ok?'#ffd45a':'#5b6480';disque_(x,y,4);if(ok){g.fillStyle='#fff6c8';g.fillRect(x-2,y-2,2,2)}}}}
const VASE=['#120c0c','#221812','#37271b','#503a28','#6e523a','#957555','#c8b28c'].map(c=>rgbB(255,c));
SCENES_EV.boue={
 mare(v){const d=v.d;if(!d||v.enf<.02&&!(v.t>=0||v.fini))return;const w=132,h=104,q=toileP('vase',w,h+10),z=q.z||(q.z=new Float32Array(w*h)),p=Math.floor(T*14);
  if(q.p!==p){q.p=p;const E=v.enf,R=v.fini?40:v.t>=0?40+4*E:24+20*E,A=bruitA(32),B=bruitA(16),C=bruitA(8);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=x-w/2,b=(y-h/2-3)*1.42,n=liA(B,x+40,y)*.62+liA(C,x,y)*.38,r=Math.hypot(a,b)/(R*(.62+n*.72));let e=0;if(r<1){const l=Math.hypot(a,b);e=1.4+(1-r)*1.2+Math.sin(l*.42+T*2.6+liA(A,x,y)*9)*.75*E+(liA(C,x+T*3|0,y+l*.3|0)-.5)*2.2;if(v.effort)e+=Math.sin(l*.5-T*22)*1.3}z[y*w+x]=e>0?e:0}
   peindreA(q,z,w,h,0,h,8,(k,L,x,y)=>{const e=Math.min(1,z[k]*2);return z[k]<.7&&tramB(x,y)>e-.6?0:VASE[clamp(Math.floor(2.1+L*1.5+(liA(C,x*2+9,y*2)-.5)*1.1+tramB(x,y)*.5),0,6)]})}
  const X=PX(d.x,d.y),Y=PY(d.x,d.y);g.drawImage(q.c,X-w/2|0,Y-h/2-5|0);
  for(let i=0;i<9;i++){const s=(T*(.5+hs(i,1)*.4)+hs(i,2))%1,c=Math.floor(T*(.5+hs(i,1)*.4)+hs(i,2)),x=X+(hs(i,c)-.5)*58*Math.min(1,.4+v.enf)|0,y=Y+3+(hs(i,c+7)-.5)*32|0;if(v.enf<.15)break;const r=s<.8?1+s*3.4:0;if(r){g.fillStyle='#120c0c';disque_(x,y,r+1|0);g.fillStyle='#5e4630';disque_(x,y,r|0);g.fillStyle='#d8c4a0';g.fillRect(x-r/2|0,y-r/2-.5|0,1,1)}else{g.strokeStyle='#8f7050';cercle(x,y,4+(s-.8)*14,12,1)}}},   // des bulles qui crèvent
 debout(v){const d=v.d;if(!d)return;const X=PX(d.x,d.y),Y=PY(d.x,d.y),e=v.enf,saut=v.u>0&&v.u<.45?Math.sin(v.u/.45*PI)*10:0,bas=Y+7,s=Math.round(e*12-saut),pen=e*.2*(v.effort?1+.4*Math.sin(T*40):1);
  if(s||pen>.02)for(const q of pileD)if(q[10]===d&&q[1]){q[3]+=s;if(e>.03){const m=[Math.cos(pen),Math.sin(pen)*.7,-Math.sin(pen),Math.cos(pen)*1,0,0];m[4]=X-m[0]*X-m[2]*bas;m[5]=bas-m[1]*X-m[3]*bas;q[11]=m;q[5]=Math.max(1,Math.min(q[5],bas-q[3]));q[10]=undefined}}
  if(e>.08)empiler(Y+17,()=>{for(let i=-19;i<=19;i++){const b=Math.sin(i*.8+T*3)*1+Math.sin(i*.33)*1.6,l=Math.round((1-(i/20)**2)*6+b+2);if(l<=0)continue;const y=bas+Math.round((1-(i/20)**2)*2)-l+3;g.fillStyle='#120c0c';g.fillRect(X+i,y-1,1,l+1);g.fillStyle=(i*7&15)<4?'#957555':'#503a28';g.fillRect(X+i,y,1,1);g.fillStyle='#37271b';g.fillRect(X+i,y+1,1,Math.max(0,l-1))}});
  if(v.h&&v.t>=0&&!v.passe){const s_=T-v.der,f=v.effort?(s_<.3?2:1):Math.sin(T*2.2)>.3?1:0;D.fr_hale=D.v_hale;
   for(const h of v.h){if(!enVue(h.x,h.y))continue;const X=PX(h.x,h.y),Y=PY(h.x,h.y);qui_(h.k);
    if(h.m)spr('fr_canon',(h.v?4:0)*4+((T*10+h.i|0)&3),h.x,h.y);else if(v.fini)spr('fr_joie',2+((T*6+h.i*.7|0)&1),h.x,h.y);else spr('fr_hale',f,h.x+(v.effort?(T*30+h.i&1)*.6:0),h.y);qui_(null);
    if(v.effort&&!h.m&&!v.fini)empiler(Y+1,()=>{for(let i=0;i<4;i++){const s=(s_*2.4+i*.13)%1;g.fillStyle=i&1?'#6e523a':'#37271b';g.fillRect(X+5+s*(7+i*3)|0,Y-Math.sin(s*PI)*(4+i*2)|0,2,2)}g.fillStyle='#d8f0ff';const s=(T*3+h.i*.3)%1;g.fillRect(X-9-s*5|0,Y-16-s*6|0,1,2)})}
   if(v.t>1.45&&!v.fini)for(let c=0;c<2;c++){const l=v.h.filter(h=>h.c===c).sort((a,b)=>b.y-a.y),H=h=>[PX(h.x,h.y),PY(h.x,h.y)-4],P=[...l.map(H)];P.unshift([P[0][0]-7,P[0][1]+4]);P.push([X-7,bas-8+c*3+s*.4|0]);
     empiler(PY(l[0].x,l[0].y)+2,()=>{for(let k=1;k<P.length;k++){const[a,b]=P[k-1],[u,w]=P[k],n=Math.max(1,Math.ceil(Math.hypot(u-a,w-b))),m=v.effort?0:k===P.length-1?6:k>1?1.4:0;for(let i=0;i<=n;i++){const q=i/n,x=a+(u-a)*q|0,y=Math.round(b+(w-b)*q+Math.sin(q*PI)*m);g.fillStyle='#22121a';if(k===P.length-1)g.fillRect(x,y-1,1,4);else g.fillRect(x,y+2,1,1);g.fillStyle=(x&3)<2?'#e4c890':'#a87c48';g.fillRect(x,y,1,2)}}
      for(const h of l){const[x,y]=H(h);for(const o of[3,7]){g.fillStyle='#ecb48a';g.fillRect(x+o,y-1,2,3);g.fillStyle='#b87a58';g.fillRect(x+o,y+1,2,1)}}})}}
  if(v.u>=0&&v.u<1.2&&!v.passe){const u=v.u;for(let i=0;i<46;i++){const a=hs(i,1)*6.283,F=30+hs(i,2)*88,z=(40+hs(i,3)*70)*u*2-150*u*u;if(z<0)continue;const x=X+Math.cos(a)*F*u*1.3,y=Y+Math.sin(a)*F*u*.8;empiler(y,()=>eclat(g,'terre',i%6,1+hs(i,4)**2*5,u*6+i,x,y-z))}}},
 front(v){const d=v.d;if(d&&v.enf>.5&&v.t<0){const X=PX(d.x,d.y)|0,Y=PY(d.x,d.y)-30-Math.abs(Math.sin(T*6))*3|0;if(v.charge<1){g.fillStyle='#22121a';g.fillRect(X+15,Y-1,5,12);g.fillStyle='#ffd45a';g.fillRect(X+16,Y,3,6);g.fillRect(X+16,Y+8,3,2)}}
  for(const e of ennemis)if(e.boueux>T&&enVue(e.x,e.y)){const X=PX(e.x,e.y)|0,Y=PY(e.x,e.y)|0;for(let i=0;i<7;i++){g.fillStyle=i&1?'#503a28':'#221812';g.fillRect(X-4+hs(i,e.k*9|0)*7|0,Y-13+hs(i+4,e.k*9|0)*13|0,2+(i%3>1),2)}}}};
// Après : des planches sous la pièce, elle ne s'enlisera plus
{const F=SCENES_EV.boue.mare,Q=SCENES_EV.boue.debout;SCENES_EV.boue.debout=v=>{empiler(-1e5,()=>SCENES_EV.boue.mare(v));Q(v)};SCENES_EV.boue.mare=v=>{F(v);if(v.fini&&v.d&&(v.passe||v.u>.5)){const n=v.passe?9:Math.min(9,(v.u-.5)*7|0),X=PX(v.d.x,v.d.y)-24,Y=PY(v.d.x,v.d.y);for(let i=0;i<n;i++){const x=X+i*5+(i>4?1:0),y=Y-14+(i*7%4);g.fillStyle='#160f10';g.fillRect(x-1,y-1,6,31);g.fillStyle=['#8a6038','#7a5230','#96693e'][i%3];g.fillRect(x,y,4,29);g.fillStyle='#b88a56';g.fillRect(x,y,1,29);g.fillStyle='#3a2416';g.fillRect(x+2,y+4,1,1);g.fillRect(x+2,y+23,1,1)}}}}

D.v_ic_maree=D.ic_vague;
/* ================= Les caillebotis : la marée ================= */
REGLES_EV.maree={pose(v){v.m=0;v.haut=0;v.rv=new Float32Array(HT);for(let y=0;y<HT;y++){let x=120;while(x<250&&eauA(x,y))x++;v.rv[y]=x>249?190:x}const s=Float32Array.from(v.rv);for(let y=0;y<HT;y++){let a=0,n=0;for(let k=-9;k<10;k++){const u=clamp(y+k,0,HT-1);a+=s[u];n++}v.rv[y]=a/n}},tick(v,dt){
  if(v.t<0){v.m=v.passe?0:Math.max(0,v.charge-.5)*.16;return}v.t+=dt;const t=v.t,hausse=t<4?(douxA(.3,2,t)*.5+douxA(1.9,3.9,t)*.5):1,m=t<10.5?hausse:1-douxA(10.5,14.5,t);v.m=.08+m*.92;if(t>14.5)v.m=.08*(1-douxA(14.5,16,t));if(m>=v.haut){v.haut=m;v.sec=T}v.monte=t<3.9?1:0;if(v.monte)secousse=Math.max(secousse,1.6);
  for(const e of[...ennemis])if(!e.mort){const p=bordM(v,e.y)-e.x;if(p<2)continue;const c=ENNEMIS[e.t];e.ebloui=.25;if(!v.vus.has(e)&&v.monte&&p<40){if(!c.lourd&&!c.geant&&hs(e.k*99|0,4)<.62){emporter(e,0)}else{v.vus.add(e);toucher(e,e.max*(c.geant?.05:.35));if(!e.mort)e.sonne=1.2}}}
  for(const d of defs)if(bordM(v,d.y)-d.x>0){d.trempe=.2;d.bain=T}
  if(t>16)finirEv(v)}};
const bordM=(v,y)=>{const k=clamp(y|0,0,HT-1);return v.rv[k]+v.m*(v.loin-190)*(.74+.26*liB(128,y,40)+.17*liB(64,y,7)+.07*liB(32,y,60)+.03*liB(16,y,20))+(Math.sin(T*1.25+y*.011)*5+Math.sin(T*2.1+y*.05)*2.4)*Math.min(1,v.m*3)};
const EAUM=['#070f1c','#0d1a2c','#16283c','#223c52','#35566c','#527a8a','#86aab0','#c4dcd8','#f2faf4'].map(c=>rgbB(255,c));
SCENES_EV.maree={
 sol(v){if(v.m<=.002&&!v.haut)return;const w=vw,h=clamp(v.loin+60-cam.y|0,1,vh),q=toileP('mer',w,h),o=q.o,p=Math.floor(T*16);if(q.p!==p||q.cx!==cam.x){q.p=p;q.cx=cam.x;o.fill(0);const A=bruitA(32),B=bruitA(16),C=bruitA(8),mm=v.m,sec=v.sec?clamp(1-(T-v.sec-6)/14,0,1):0;
   for(let X=0;X<w;X++){const u=X+cam.x|0,y=HT-1-u,E=bordM(v,y);v.m=Math.max(mm,v.haut*.98);const M_=bordM(v,y);v.m=mm;
    for(let j=0;j<h;j++){const x=j+cam.y|0,dep=E-x+(liA(C,u,x)-.5)*5;if(x<v.rv[clamp(y,0,HT-1)]-14)continue;
     if(dep<0){if(v.haut&&x<M_-4+(liA(C,u,x)-.5)*9){const k=.52*(.55+.45*sec);if(k>.5+tramB(u,x)*.96)o[j*w+X]=rgbB(120,'#0a1220');else if(liA(B,u,x)>.66&&liA(C,u+9,x)>.5)o[j*w+X]=rgbB(110,'#5c7c94')}continue}    // le sable mouillé, et des flaques qui brillent
     const n=liA(B,u+T*5|0,x-T*4|0),n2=liA(C,u-T*7|0,x+T*3|0),wo=(liA(A,u,x+T*2|0)-.5)*13,ph=dep*.2+T*1.9+wo*.55,c=Math.sin(ph),ec=1-dep/90;
     let i=1.9+c*1.15+(n-.5)*2.2+(n2-.5)*1.2+Math.max(0,1-dep/26)*2;if(dep<3.2)i=8;else if(dep<9&&n2>.42)i=7;else if(Math.abs(dep-16-n*13)<1.5&&n2>.36)i=7;else if(c>.9&&n>.5&&n2>.4)i=c>.96?8:7;
     const a=dep<9?235:dep<22?Math.min(235,150+dep*4):238;const f=(EAUM[clamp(Math.floor(i+tramB(u,x)*.7),0,8)]&0xffffff);o[j*w+X]=((a<<24)|f)>>>0}}q.x.putImageData(q.im,0,0)}
  v.mer=q},
 debout(v){if(v.mer&&(v.m>.002||v.haut))empiler(-1e5,()=>g.drawImage(v.mer.c,0,0));const f=[];                             // ceux qui sont dans l'eau n'ont plus de jambes
  if(v.m>.05)for(const q of pileD){if(!q[1]||q[13])continue;const y=HT-1-(q[7]+cam.x),x=q[8]+cam.y,p=bordM(v,y)-x;if(p<3||y<0||y>=HT||x<v.rv[clamp(y|0,0,HT-1)]-8)continue;const c=Math.min(8,2+p*.09)|0;q[5]=Math.max(4,q[5]-c);q[3]+=Math.min(3,c>>1);q[6]=0;if(Math.abs(q[7])<vw+20)f.push([q[7],q[3]+q[5],q[0],Math.min(12,(q[1][2]>>2)+3)])}
  for(const[X,Y,s,r]of f)empiler(s+.1,()=>{const o=Math.sin(T*5+X)*1.4|0;g.fillStyle='#c4dcd8';g.fillRect(X-r+o,Y-1,r*2,1);g.fillStyle='rgba(242,250,244,.7)';g.fillRect(X-r-2-o,Y+1,4,1);g.fillRect(X+r-2+o,Y+1,4,1)});
  // le rouleau : une seule crête continue, soulevée au pixel, qui s'écroule en écume
  if(v.t>.3&&v.t<4.2){const w=vw,h=clamp(v.loin+60-cam.y|0,40,vh),k=douxA(.3,.9,v.t)*(1-douxA(3.4,4.2,v.t)),z=v.zr&&v.zr.length===w*h?v.zr:(v.zr=new Float32Array(w*h)),A=bruitA(32),B=bruitA(16),C=bruitA(8);z.fill(0);let a=h,b=0;
   for(let X=0;X<w;X++){const u=X+cam.x|0,E=bordM(v,HT-1-u)-cam.y+3,H=(7+9*liA(A,u*.6|0,T*9|0)+3*(liA(B,u+T*18|0,3)-.5))*k;for(let d=0;d<40;d++){const j=E-d|0;if(j<0||j>=h)continue;const r=d/9,f=d<9?Math.sin(r*PI/2):Math.exp(-(d-9)/10),n=liA(C,u+T*16|0,j-T*42|0),n1=liA(B,u,j-T*30|0);z[j*w+X]=Math.max(0,H*f*(.62+.5*n1+.34*(n-.5)));if(j<a)a=j;if(j>b)b=j}}
   const bd=v.bd||(v.bd=[]);let i=0;for(let y=a;y<=b;y+=16){const q=bd[i]&&bd[i].w===w?bd[i]:(bd[i]=toileA(w,16+44)),e=Math.min(b+1,y+16),y0=y;i++;peindreA(q,z,w,h,y0,e,44,(k_,L,x,y)=>{const u=x+cam.x|0,n=liA(C,u+T*16|0,y-T*42|0);return z[k_]<1.4?0:EAUM[clamp(Math.floor(5.2+L*1.1+(n-.5)*4.6+z[k_]*.06+tramB(u,y)*.7),3,8)]},(k_,j,n,x,y)=>{const u=x+cam.x|0,s=liA(C,u*1.5+T*6|0,y+j*2-T*36|0);return EAUM[clamp(Math.floor(j<3?8:6.4-j/n*4.4+(s-.5)*4.4+tramB(u,y+j)*.6),1,8)]});empiler(e,()=>g.drawImage(q.c,0,y0-44))}}
  for(const r of v.restes)if(r.t<7){const x=Math.min(r.x+4,bordM(v,r.y)-12)-r.t*5,y=r.y+Math.sin(r.t+r.k*9)*8-r.t*4;flotteM({...r,x,y})}},
 front(v){if(!(v.t>.4&&v.t<4.1))return;for(let i=0;i<130;i++){const q=T*(1.2+hs(i,1)*.8)+hs(i,2),u=q%1,X=hs(i,(q|0)%97)*vw,y=clamp(HT-1-cam.x-X,0,HT-1),Y=bordM(v,y)-cam.y+2+u*5-Math.sin(u*PI)*(12+hs(i,5)*20);g.fillStyle=i%3?'#c4dcd8':'#f2faf4';const l=i%7?1:2;g.fillRect(X+(hs(i,6)-.5)*14*u|0,Y|0,l,l)}}};
// Il barbote, son casque dehors ; ou c'est son fusil de bois qui flotte
function flotteM(r){const X=PX(r.x,r.y)|0,Y=PY(r.x,r.y)+Math.sin(T*4+r.k*9)*1.5|0,b=Math.sin(T*10+r.k*9)>0?1:0;empiler(PY(r.x,r.y),()=>{if(r.k>.72){g.fillStyle='#22121a';g.fillRect(X-8,Y-3,16,5);g.fillStyle='#a27444';g.fillRect(X-7,Y-2,14,3);g.fillStyle='#c4965e';g.fillRect(X-7,Y-2,14,1)}else{g.fillStyle='#22121a';g.fillRect(X-4,Y-7,8,7);g.fillRect(X+4,Y-9+b*3,3,6);g.fillRect(X-7,Y-6-b*3,3,6);g.fillStyle='#5c6850';g.fillRect(X-3,Y-6,6,3);g.fillStyle='#8a9870';g.fillRect(X-2,Y-6,3,1);g.fillStyle='#e8b08a';g.fillRect(X-3,Y-3,6,2);g.fillRect(X+5,Y-8+b*3,1,2);g.fillRect(X-6,Y-5-b*3,1,2)}g.fillStyle='#c4dcd8';g.fillRect(X-8,Y,16,1);g.fillStyle='#86aab0';g.fillRect(X-5+b,Y+2,9,1)})}

/* ================= La dernière crête : la foudre ================= */
const EFFORTS_=[.7,1.75,2.7,3.75,4.8];
REGLES_EV.foudre={pose(v){v.nu=0;v.coups=[];v.brul=[]},tick(v,dt){v.nu+=clamp((v.t>=0?1:v.passe?0:v.charge)-v.nu,-dt*.35,dt*.6);if(v.t<0)return;v.t+=dt;
  EFFORTS_.forEach((h,i)=>{if(!v.coups[i]&&v.t>h-.55){const pris_=new Set(v.coups.map(c=>c&&c.o)),l=ennemis.filter(e=>!e.mort&&e.y>60&&!pris_.has(e)&&!v.coups.some(c=>c&&!c.def&&dst(c,e)<34)),gr=l.filter(e=>ENNEMIS[e.t].lourd).sort((a,b)=>hauteurDe(b.t)-hauteurDe(a.t)),b=defs.filter(d=>!DEFENSES[d.id].trait&&!DEFENSES[d.id].mobile);let o=i===2?b.find(d=>placeA(d.x,d.y,2)?.g==='butte')||b[0]:gr[0];if(!o)o=paquets().find(e=>l.includes(e))||l[0]||paquets()[0];if(o)v.coups[i]={o,def:defs.includes(o),x:o.x,y:o.y,t:T+.55,i,h:defs.includes(o)?22:ENNEMIS[o.t]?.lourd?hauteurDe(o.t)*.8:18}}
    const c=v.coups[i];if(!c||c.fait)return;if(!c.o.mort){c.x=c.o.x;c.y=c.o.y}if(v.t<h)return;c.fait=1;c.t=T;c.l=[];S.boum(18,c.x,c.y);if(S.tonnerre)S.tonnerre();secousse=Math.max(secousse,6);v.brul.push({x:c.x,y:c.y,t:T,i});
    if(c.def){blesserDef(c.o,st(c.o).pv*.3);c.o.trempe=5;c.o.noirci=T+5}for(const e of[...ennemis])if(!e.mort&&dst(e,c)<(c.def?0:36)){const q=ENNEMIS[e.t];c.l.push(e);if(q.lourd){toucher(e,e.max*(q.geant?.15:v.lourd));e.sonne=4;e.elec=T+4}else{e.sonne=3.2;e.elec=T+3.2;e.noirci=T+9;toucher(e,Math.min(e.pv-1,e.max*.7))}}});
  if(v.t>7)finirEv(v)}};
const NUE=['#07060c','#110f1a','#1d1a2a','#2d2a3e','#454058','#6e6a86','#b4b2d8','#eef0ff'].map(c=>rgbB(255,c));
SCENES_EV.foudre={
 sol(v){for(const b of v.brul){const a=T-b.t,X=PX(b.x,b.y),Y=PY(b.x,b.y);g.fillStyle=a<.5?'#fff2c0':a<1.6?'#ff8a3a':a<3?'#8a2c18':'#0a0608';const n=9;for(let k=0;k<n;k++){let an=k/n*6.283+hs(b.i,k)*.7,x=X,y=Y+3,l=10+hs(b.i,k+20)*20;for(let s=0;s<l;s++){an+=(hs(b.i*31+k,s)-.5)*.9;x+=Math.cos(an)*1.5;y+=Math.sin(an);g.fillRect(x|0,y|0,s<l*.4?2:1,1);if(s%7===5){let bn=an+(hs(s,k)>.5?1:-1),u=x,w=y;for(let r=0;r<6;r++){u+=Math.cos(bn)*1.4;w+=Math.sin(bn);g.fillRect(u|0,w|0,1,1)}}}}}},
 debout(v){for(const o of[...ennemis,...defs]){if(!(o.noirci>T)||!enVue(o.x,o.y))continue;const k=o.noirci-T,d=DEFENSES[o.id],a=Math.min(.82,k*.4),l=d?pileD.filter(q=>q[10]===o&&q[1]):deQui(o);for(const q of l){const s=silhouette(q[1],q[9]||imgD,'#120e18'),X=q[2],Y=q[3],h=q[5],w=q[1][2];if(d)continue;empiler(q[0]+.01,()=>{g.globalAlpha=a;g.drawImage(s,0,0,w,h,X,Y,w,h);g.globalAlpha=1})}
    if(!d&&k>1){const X=PX(o.x,o.y)|0,Y=PY(o.x,o.y)|0;empiler(Y+.02,()=>{g.fillStyle='#f4f0e0';g.fillRect(X-2,Y-11,2,2);g.fillRect(X+1,Y-11,2,2);g.fillStyle='#120e18';for(const[a,b]of[[-4,-19],[-1,-21],[2,-20],[4,-18]])g.fillRect(X+a,Y+b,1,4)})}}},   // tout noir, les cheveux dressés, deux yeux ronds
 front(v){if(v.nu<.04)return;                                     // le nuage descend du haut de l'écran
  const w=vw,h=112,q=toileP('nue',w,h),p=Math.floor(T*12);if(q.p!==p){q.p=p;q.o.fill(0);const A=bruitA(32),B=bruitA(16),C=bruitA(8),z=q.z||(q.z=new Float32Array(w*h)),ecl=v.coups.some(c=>c&&c.fait&&T-c.t<.22)?1:0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x+cam.x*.7|0,a=liA(A,u+T*7|0,y*1.3|0),b=liA(B,u-T*4|0,y*1.4-T*2|0),c=liA(C,u+T*9|0,y*1.3|0);z[y*w+x]=(1-Math.abs(a*2-1)*.5)*.5+b*.36+c*.2-y/(22+40*v.nu*(.7+.6*liA(A,u+T*7|0,200)))*.62}
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=z[y*w+x];if(e<.12)continue;const L=(e-(z[(y+3)*w+x-2]??e))*7,lu=ecl*Math.max(0,...v.coups.map(c=>c&&T-c.t<.22&&c.fait?1-Math.abs(x-PX(c.x,c.y))/110:0))*4;const i=e<.15?0:2.5+L+lu+(e-.3)*1.8+tramB(x,y)*.6;q.o[y*w+x]=((e<.2?205:e<.3?232:248)<<24|NUE[clamp(Math.floor(i),0,7)]&0xffffff)>>>0}q.x.putImageData(q.im,0,0)}
  g.drawImage(q.c,0,0)}};
// Un éclair : une ligne brisée, toujours la même pour un même coup, avec ses branches
function eclairB(x0,y0,x1,y1,s){const P=[[x0,y0]],n=Math.max(4,Math.abs(y1-y0)/13|0);for(let i=1;i<n;i++){const k=i/n;P.push([x0+(x1-x0)*k+(hs(s,i)-.5)*30*(1-k*.6),y0+(y1-y0)*(k+(hs(s,i+50)-.5)*.5/n)])}P.push([x1,y1]);return P}
function traitB(P,l){for(const[w,c]of l){g.fillStyle=c;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[u,v]=P[i],n=Math.max(1,Math.ceil(Math.max(Math.abs(u-a),Math.abs(v-b))));for(let k=0;k<=n;k++)g.fillRect(Math.round(a+(u-a)*k/n-w/2),Math.round(b+(v-b)*k/n-w/2),w,w)}}}
let lueurB=null;apresNuit.foudre=v=>{if(!lueurB){lueurB=toileA(260,220);for(let y=0;y<220;y++)for(let x=0;x<260;x++){const k=Math.floor((1-Math.hypot((x-130)/130,(y-110)/110)-(liB(16,x,y)-.5)*.1)*6+tramB(x,y)*.8);if(k>0)lueurB.o[y*260+x]=rgbB(Math.min(190,k*36),'#b8b0ff')}lueurB.x.putImageData(lueurB.im,0,0)}
  const arcs=(X,Y,r,h,n)=>{const f=T*14|0;for(let i=0;i<n;i++){if(hs(i,f)>.62)continue;const a=hs(i,f+1)*6.283,P=[[X+Math.cos(a)*r,Y-h*hs(i,f+2)]];for(let k=1;k<4;k++)P.push([P[k-1][0]+(hs(i*7+k,f)-.5)*r*.95,P[k-1][1]+(hs(i*7+k,f+3)-.5)*h*.6]);traitB(P,[[2,'#6a58ff'],[1,'#f2f4ff']])}};
  if(v.t<0&&v.charge>.35&&!v.passe)for(const d of defs)if(enVue(d.x,d.y)&&hs(d.k*99|0,T*3|0)>.7)arcs(PX(d.x,d.y),PY(d.x,d.y)-4,11,16,2);
  for(const c of v.coups){if(!c)continue;const X=PX(c.x,c.y),Y=PY(c.x,c.y),a=T-c.t;if(!c.fait){arcs(X,Y,12+c.h*.2,c.h,4);continue}if(a>.55)continue;
    g.globalCompositeOperation='color-dodge';g.globalAlpha=clamp(1-a/.55,0,1)*.9;g.drawImage(lueurB.c,X-130|0,Y-112|0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
    const P=eclairB(X+(hs(c.i,77)-.5)*110,18,X,Y-c.h,c.i+3),ga=a<.2?1:a<.3?.6:a<.42?.3:0;if(!ga)continue;g.globalAlpha=ga;const gros=a<.2;for(const b of[.28,.45,.62,.78]){const k=P.length*b|0,[x,y]=P[k],s=hs(c.i,k)>.5?1:-1,l=26+hs(c.i,k+9)*46,Q=[[x,y]];for(let i=1;i<6;i++)Q.push([x+s*l*i/5+(hs(k,i)-.5)*9,y+l*.8*i/5+(hs(k,i+9)-.5)*11]);traitB(Q,gros?[[4,'#1a1030'],[2,'#8a7aff'],[1,'#ffffff']]:[[1,'#b4acff']])}
    traitB(P,gros?[[9,'#1a1030'],[6,'#7a68ff'],[4,'#cfd2ff'],[2,'#ffffff']]:[[3,'#7a68ff'],[1,'#ffffff']]);g.globalAlpha=1;
    for(let i=0;i<18;i++){const an=hs(i,c.i)*6.283,r=(12+hs(i,5)*40)*Math.sqrt(a*3),z=Math.sin(Math.min(1,a*2.4)*PI)*16;g.fillStyle=i%3?'#ffffff':'#b8b0ff';g.fillRect(X+Math.cos(an)*r|0,Y+Math.sin(an)*r*.6-z|0,i%4?1:2,i%4?1:2)}}
  for(const e of ennemis)if(e.elec>T&&!e.mort&&enVue(e.x,e.y)){const L=ENNEMIS[e.t].lourd;arcs(PX(e.x,e.y),PY(e.x,e.y)-2,L?26:6,L?30:14,L?6:2)}for(const d of defs)if(d.noirci>T)arcs(PX(d.x,d.y),PY(d.x,d.y)-2,13,16,3)};
SCENES_EV.foudre.fumee=(v,em)=>{const l=[...ennemis,...defs].filter(o=>o.noirci>T);if(l.length)em('grise',Math.min(26,l.length*5),()=>{const o=l[alea2()*l.length|0];fumer('grise',o.x,o.y,{r:2.4,vie:.9,vy:-16},-13)})};

/* ================= La trêve de Noël : le traîneau ================= */
REGLES_EV.traineau={pose(v){v.cad=[];v.n_=0},tick(v,dt){if(v.t<0)return;v.t+=dt;v.sy=820-v.t*104;v.sx=v.x-36+Math.sin(v.t*.8)*26;v.z=74+Math.sin(v.t*2.2)*6;
  if(v.t>1.2+v.n_*.42&&v.n_<13&&v.sy>90){const i=v.n_++,nous=i%4===1&&v.sy>300,l=ennemis.filter(e=>!e.mort&&!ENNEMIS[e.t].geant&&!e.cad&&Math.abs(e.y-v.sy+20)<120&&Math.abs(e.x-v.sx)<150).sort((a,b)=>Math.abs(a.y-v.sy)-Math.abs(b.y-v.sy)),c=l[i%3]||null,x=nous||!c?v.sx+(i%2?1:-1)*(34+hs(i,2)*50):c.x+(hs(i,4)-.5)*20,y=nous||!c?v.sy-20-hs(i,3)*30:c.y+14;v.cad.push({x:clamp(x,X0+20,X1-20),y,x0:v.sx,y0:v.sy+34,z0:v.z,t:0,nous,i,l:[]})}
  for(const c of v.cad){const a=c.t;c.t+=dt;if(a<1.05&&c.t>=1.05){S.boum(3,c.x,c.y);if(c.nous){colis.push({x:c.x,y:c.y,t:.9,v:45,c:0});c.fini=1}else for(const e of ennemis.filter(e=>!e.mort&&!e.cad&&!ENNEMIS[e.t].geant&&dst(e,c)<74).sort((a,b)=>dst(a,c)-dst(b,c)).slice(0,4)){e.cad=c;c.l.push(e)}}
    if(c.fini||c.t<1.05)continue;c.l=c.l.filter(e=>!e.mort);c.l.forEach((e,i)=>{const q=i/Math.max(1,c.l.length)*6.283+.6,x=c.x+Math.sin(q)*15,y=c.y+Math.cos(q)*17,d=Math.hypot(x-e.x,y-e.y);e.sonne=.12;if(d>2.5){const s=Math.min(d,46*dt);e.x+=(x-e.x)/d*s;e.y+=(y-e.y)/d*s;e.court=T;e.vers=Math.atan2(y-e.y,x-e.x)}else e.vers=Math.atan2(c.y-e.y,c.x-e.x)});
    if(c.t>4.4&&!c.ouvert)c.ouvert=T;if(c.t>8.4){c.fini=2;for(const e of c.l){e.sonne=0;const x=e.x,y=e.y;toucher(e,1e5)}}}
  if(v.t>11)finirEv(v)}};
SCENES_EV.traineau={
 sol(v){if(v.t<0)return;const X=PX(v.sx,v.sy),Y=PY(v.sx,v.sy);g.fillStyle='rgba(38,26,92,.3)';for(const[a,r,b]of[[0,24,7],[54,12,4],[83,12,4],[112,12,4],[141,12,4]]){for(let j=-b;j<=b;j++){const l=Math.sqrt(1-(j/b)**2)*r|0;g.fillRect(X+a-l|0,Y+j|0,l*2,1)}}},
 debout(v){for(const c of v.cad){const X=PX(c.x,c.y),Y=PY(c.x,c.y);if(c.fini)continue;if(c.t<1.05){const k=c.t/1.05,x=PX(c.x0,c.y0)+(X-PX(c.x0,c.y0))*k,s=PY(c.x0,c.y0)+(Y-PY(c.x0,c.y0))*k,z=c.z0*(1-k*k);const f=D.cadeau[(c.i%3)*4];empiler(s+1,()=>{g.fillStyle='rgba(38,26,92,.3)';g.fillRect(x-5|0,s|0,10,3);g.save();g.translate(x|0,s-z-6|0);g.rotate(Math.round(k*9+c.i)*.39*(1-k*k));g.drawImage(imgD,f[0],f[1],f[2],f[3],-f[4],-f[5]+6,f[2],f[3]);g.restore()});continue}
    const im=D.cadeau,f=im[(c.i%3)*4],b=c.t<1.5?Math.abs(Math.sin((c.t-1.05)*14))*5*(1.5-c.t)*2:0,o=c.ouvert?T-c.ouvert:-1,sec_=c.l.length&&o<0?Math.round(Math.sin(T*26+c.i)):0;
    if(o<0)empiler(Y+2,()=>g.drawImage(imgD,f[0],f[1],f[2],f[3],X-f[4]+sec_|0,Y-f[5]+4-b|0,f[2],f[3]));
    for(const[i,e]of c.l.entries()){const marche=T-(e.court||-9)<.08;pileD=pileD.filter(q=>!(q[1]&&!q[13]&&Math.abs(q[7]-PX(e.x,e.y))<2&&Math.abs(q[8]-PY(e.x,e.y))<2));qui_(e.k*31.7%1);if(marche)spr('de_marche',dE(e.vers)*4+((T*10+i|0)&3),e.x,e.y);else if(o>=0){const s=Math.abs(Math.sin(T*8+i*1.3))*4;spr('de_joie',2+((T*6+i|0)&1),e.x,e.y,0,-s|0);const x=PX(e.x,e.y),y=PY(e.x,e.y);empiler(y+.5,()=>imB('jouet',c.i+i,x,y-23-s))}else spr('de_marche',dE(e.vers)*4+((T*5+i|0)&1),e.x,e.y);qui_(null)}
    if(o>=0&&o<1.4)empiler(Y+30,()=>{const C=['#ff5a4a','#ffd45a','#46a04a','#5ab4e8','#ffffff'];for(let i=0;i<40;i++){const a=hs(i,c.i)*6.283,r=(10+hs(i,2)*30)*Math.min(1,o*2),z=(50+hs(i,3)*50)*o-62*o*o;if(z<0)continue;g.fillStyle=C[i%5];g.fillRect(X+Math.cos(a)*r+Math.sin(T*9+i)*2|0,Y+Math.sin(a)*r*.6-z-6|0,(T*9+i&1)?3:1,(T*9+i&1)?1:2)}})}},
 front(v){if(v.t<0||v.sy<-200)return;const X=PX(v.sx,v.sy),Y=PY(v.sx,v.sy)-v.z,R=[[54,2],[83,-1],[112,-3],[141,-4]],P=i=>Math.sin(T*6+i*1.1)*2.4;
  for(let i=0;i<90;i++){const s=(hs(i,1)+T*.55)%1,x=X-26-s*150,y=Y+10+Math.sin(s*9+hs(i,2)*6)*7+s*s*34+(hs(i,3)-.5)*22*s;if((T*8+i|0)%4===0)continue;g.fillStyle=i%4?'#ffd45a':i%8?'#ffffff':'#ff9ad0';const l=s<.35&&i%5===0;g.fillRect(x|0,y|0,1,1);if(l){g.fillRect(x-1|0,y|0,3,1);g.fillRect(x|0,y-1|0,1,3)}}
  // les rênes
  g.fillStyle='#5a1420';const a=[X+17,Y-12],b=[X+R[3][0]+4,Y+R[3][1]-2+P(3)];for(let i=0;i<=100;i++){const k=i/100,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k+Math.sin(k*PI)*7;g.fillRect(x|0,y|0,1,1);g.fillRect(x|0,y+3|0,1,1)}
  for(let i=0;i<4;i++)imB(i===3?'chef':'renne',(T*9+i*1.5)|0,X+R[i][0],Y+R[i][1]+P(i));imB('traineau',(T*4)|0,X,Y+Math.sin(T*6)*1.6)}};
apresNuit.traineau=v=>{if(v.t<0||v.sy<-200)return;const X=PX(v.sx,v.sy)+141+8,Y=PY(v.sx,v.sy)-v.z-12+Math.sin(T*6+3.3)*2.4;g.globalCompositeOperation='lighter';for(const[r,a]of[[15,.12],[9,.2],[5,.3]]){g.fillStyle=`rgba(255,60,40,${a})`;disque_(X|0,Y|0,r)}g.globalCompositeOperation='source-over'};

/* ================= L'usine du Colosse : le pont roulant ================= */
const COULE=2.35,VERS=58,LONG=172;
REGLES_EV.pont={pose(v){v.gx=352;v.gy=196;v.pen=0;v.plein=0},tick(v,dt){
  if(v.t<0){v.plein=v.passe?0:v.charge;if(!v.passe){v.gx=352;v.gy=196+Math.sin(T*.5)*2}return}
  if(!v.t){let m=-1;for(const x of[212,352,492]){const l=ennemis.filter(e=>!e.mort&&Math.abs(e.x-x)<40&&e.y>110&&e.y<640);if(l.length>m){m=l.length;v.lx=x;const s=l.map(e=>e.y).sort((a,b)=>b-a);v.ly=clamp((s[s.length>>3]||360)+34,250,620)}}v.gx0=v.gx;v.gy0=v.gy;v.dep=T}v.t+=dt;const t=v.t,k=douxA(0,1.7,t);v.gx=v.gx0+(v.lx-v.gx0)*k;v.gy=v.gy0+(v.ly-54-v.gy0)*k-clamp(t-COULE,0,LONG/VERS)*VERS;v.pen=clamp((t-1.75)/.55,0,1)*(1-douxA(COULE+LONG/VERS,COULE+LONG/VERS+.6,t));v.verse=t>COULE-.12&&t<COULE+LONG/VERS+.1?1:0;v.plein=1-clamp((t-COULE)/(LONG/VERS),0,1)*.97;
  if(v.verse)secousse=Math.max(secousse,1.4);for(const e of[...ennemis])if(!e.mort){const a=ageM(v,e.x,e.y);if(a<0||a>5)continue;const c=ENNEMIS[e.t];if(c.geant){toucher(e,e.max*.03*dt,1);continue}e.sonne=.2;e.fond=(e.fond||0)+dt;if(e.fond>.55&&!v.vus.has(e)){v.vus.add(e);v.restes.push({x:e.x,y:e.y,t:0,k:e.k,n:c.sprite,i:dE(e.a)*4+1});const n=morts.length;toucher(e,1e6,1);morts.length=Math.min(morts.length,n);fx=fx.filter(f=>!(/_chute$|explosion/.test(f.n)&&Math.hypot(f.x-e.x,f.y-e.y)<3))}}
  if(t>14)finirEv(v)}};
const ageM=(v,x,y)=>{if(!(v.t>=0)&&!v.passe||v.lx==null)return-1;const u=v.ly-y,n=liB(16,y+40,x)*.62+liB(8,y,x+30)*.38,uu=clamp(u,0,LONG),d=Math.hypot(x-v.lx-Math.sin(y*.05)*4,u-uu)/(38*(.5+n*.95));if(d>1)return-1;return T-v.dep-COULE-uu/VERS-d**1.7*1.15};
const METAL=['#fffbe0','#ffe88a','#ffc03a','#ff8a22','#e85414','#a82c12','#5c1a14','#2e1618','#1c1418','#383238'].map(c=>rgbB(255,c));
SCENES_EV.pont={
 sol(v){const X=PX(0,v.gy);g.fillStyle='rgba(16,6,12,.34)';g.fillRect(X+8|0,0,9,vh);g.fillRect(X+22|0,0,9,vh);const Y=PY(v.gx,0);for(let j=-8;j<=8;j++){const l=Math.sqrt(1-(j/9)**2)*22|0;g.fillRect(X-18-l|0,Y+j|0,l*2,1)}
  if(v.lx==null||v.t<COULE&&!v.passe)return;const w=LONG+100,h=104,x0=v.lx-h/2|0,y1=v.ly+50|0,q=toileP('metal',w,h),p=Math.floor(T*12),z=q.z||(q.z=new Float32Array(w*h));if(q.p!==p){q.p=p;q.o.fill(0);const B=bruitA(16),C=bruitA(8);for(let j=0;j<h;j++)for(let i=0;i<w;i++)z[j*w+i]=ageM(v,x0+j,y1-i);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=z[j*w+i];if(a<0)continue;const u=i,n=liA(B,u,j),m=liA(C,u,j),fl=a<3?liA(C,u-T*22|0,j)*1.6-.8:0,bord=[z[j*w+i-1],z[j*w+i+1],z[(j-1)*w+i],z[(j+1)*w+i]].some(b=>!(b>=0)),L=(m-liA(C,u+2,j+2))*3.4;
     let c;if(a<5.2){c=.35+a*1.12+(n-.5)*1.8+fl-.4+tramB(i,j)*.5;if(a>2.6&&Math.abs(n-.5)>.17)c+=1.6}else{const f=Math.abs(m-.5)<.05+Math.max(0,8.5-a)*.018;c=f&&a<12?(a<8?3+(T*5+i*.1&1):5):a<13||1?8.4-L*.7+tramB(i,j)*.4:8;if(!f||a>=12)c=clamp(c,7,9.4)}
     if(bord)c=a<4?Math.max(c,3.5):7;q.o[j*w+i]=METAL[clamp(Math.floor(c),0,9)]}q.x.putImageData(q.im,0,0)}
  g.drawImage(q.c,PX(0,y1)|0,PY(x0,0)|0)},
 debout(v){for(const r of v.restes){if(!enVue(r.x,r.y))continue;const f=D[r.n]&&D[r.n][r.i%D[r.n].length];if(!f)continue;const X=PX(r.x,r.y)-f[4]|0,s=Math.min(7,r.t*2.2)|0,Y=PY(r.x,r.y)-f[5]+4+s|0,h=f[3]-s,a=r.t;   // il s'enfonce un peu, rougit, puis reste figé, tout noir
   empiler(PY(r.x,r.y),()=>{g.drawImage(silhouette(f,imgD,a<.8?'#ffe88a':a<1.8?'#ff8a22':a<3.2?'#c23c14':a<4.6?'#5c1a14':'#1c1418'),0,0,f[2],h,X,Y,f[2],h);g.globalAlpha=a<4.6?.35:.3;g.drawImage(imgD,f[0],f[1],f[2],h,X,Y,f[2],h);g.globalAlpha=1})}},
 fumee(v,em){if(v.t>COULE&&v.t<9)em('grise',9,()=>{const u=alea2()*Math.min(LONG,(v.t-COULE)*VERS),y=v.ly-u,x=v.lx+(alea2()-.5)*44;if(ageM(v,x,y)>.4)fumer('grise',x,y,{r:3.4,vie:1.3,vy:-22,etal:6,chaud:.4},-4)});if(v.plein>.4&&!v.passe)em('grise',5,()=>fumer('grise',v.gx,v.gy,{r:2.6,vie:1,vy:-14},-84))}};
apresNuit.pont=v=>{const X=PX(0,v.gy)|0,Y=PY(v.gx,0),H=84,BR=25,bal=(v.t>=0&&v.t<2.4?Math.sin(v.t*4.2)*3.4*Math.max(0,1-v.t/2.4):Math.sin(T*.9)*.8);
  g.globalCompositeOperation='lighter';const lu=(x,y,r,a)=>{for(const k of[1,.66,.36]){g.fillStyle=`rgba(255,120,30,${a})`;disque_(x|0,y|0,r*k|0)}};
  if(v.t>COULE&&v.t<7.4){const f=clamp((7.4-v.t)/2.5,0,1),n=Math.min(LONG,(v.t-COULE)*VERS);for(let u=0;u<=n;u+=34)lu(PX(0,v.ly-u),PY(v.lx,0),46,.05*f)}g.globalCompositeOperation='source-over';
  const cy=Y-H-10;for(let y=-((cam.y|0)&31)-32;y<vh+32;y+=32)imB('poutre',0,X,y);
  const lx=X-BR+bal,ly=Y-H+44;if(v.verse){const bx=lx-22*Math.min(1,v.pen*1.1),by=ly+1,fy=Y+2,fx_=bx-7;   // la coulée
    for(const[w,c]of[[9,'#a82c12'],[7,'#ff8a22'],[5,'#ffc03a'],[2,'#fffbe0']])for(let j=by;j<fy;j++){const k=(j-by)/(fy-by),x=bx+(fx_-bx)*Math.sqrt(k)+Math.sin(j*.35-T*24)*.8,l=Math.max(1,w*(1-k*.25)+(liB(8,j-T*90,w*9)-.5)*2.4);g.fillStyle=c;g.fillRect(Math.round(x-l/2),j|0,Math.round(l),1)}
    for(let i=0;i<34;i++){const s=(T*(1.5+hs(i,1))+hs(i,2))%1,a=hs(i,3+(T|0))*6.283,r=(8+hs(i,4)*34)*s,z=Math.sin(s*PI)*(8+hs(i,5)*24);g.fillStyle=s<.4?'#fffbe0':s<.7?'#ffc03a':'#ff6a22';g.fillRect(fx_+Math.cos(a)*r|0,fy+Math.sin(a)*r*.6-z|0,i%4?1:2,i%4?1:2)}}
  // la chaîne, la poche, le chariot, la poutre
  for(let j=cy;j<ly-22;j+=4){const x=X-BR+bal*(j-cy)/(ly-22-cy);g.fillStyle='#22121a';g.fillRect(x-3|0,j,6,5);g.fillStyle=(j-cy)/4&1?'#c4d0d4':'#6a7680';g.fillRect(x-1|0,j,(j-cy)/4&1?2:3,4)}
  g.fillStyle='#22121a';g.fillRect(lx-5|0,ly-26,10,9);g.fillStyle='#8e9ca6';g.fillRect(lx-4|0,ly-25,8,3);g.fillStyle='#56626e';g.fillRect(lx-3|0,ly-22,6,4);
  imB('poche',v.plein<.12&&v.pen<.12?5:Math.round(v.pen*4),lx,ly);
  imB('chariot',0,X-12,cy);{const cl=T*3&1;g.fillStyle='#22121a';disque_(X+10,cy-13,4);g.fillStyle=cl?'#ffb02e':'#7a3a10';disque_(X+10,cy-13,3)}};
