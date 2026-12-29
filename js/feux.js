'use strict';
// Balles, obus, explosions, flammes et jet du lance-flammes. Les premières fonctions ne connaissent que l'écran (g, X, Y) : la bible du jeu les réutilise telles quelles.
// Chaque munition a sa silhouette, sa couleur et sa façon de voler ; ami en or ou bleu, ennemi en rouge.
const brF=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
const imgF=(g,n,i,X,Y)=>{const q=D[n],f=q[((i|0)%q.length+q.length)%q.length];g.drawImage(imgD,f[0],f[1],f[2],f[3],Math.round(X)-f[4],Math.round(Y)-f[5],f[2],f[3])};
const pointF=(g,c,x,y,w=1,h=w)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
// age : depuis le départ du coup, en secondes. fusil : un trait fin ; mitr : des traçantes épaisses et des douilles ; or : le tir de la tireuse
const VIE_TRAIT={fusil:.2,mitr:.42,or:.4,salve:.42};
// Une balle d'or de la tireuse : un trait épais cerné d'encre qui s'amincit, une gerbe au bout du fusil, un éclat de manga sur la cible. age en secondes de jeu, k de 0 à 1
function eclatOr(g,X,Y,R,s,cs=['#140a18','#ff8a1e','#ffe28a','#ffffff']){cs.forEach((c,j)=>{const r=R*(1-j*.22)+(j?0:2),n=9;g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n+s,l=i&1?r*.42:r*(.78+brF(i*3+s*7)*.4);g.lineTo(Math.round(X+Math.cos(a)*l),Math.round(Y+Math.sin(a)*l*.86))}g.fill()})}
function dessinerSalve(g,x0,y0,x1,y1,age,s=0){const k=clamp(age/VIE_TRAIT.salve,0,1),l=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/l,uy=(y1-y0)/l,av=Math.min(1,age/.035),ar=clamp((age-.13)/.26,0,1)*l;
  const w=9*(1-k)**1.3;if(w>.6)for(const[c,e]of[['#140a18',3],['#ff8a1e',0],['#ffd45a',-2.5],['#ffffff',-5]]){const z=w+e*(1-k);if(z<=.4)continue;for(let i=ar;i<l*av;i+=1){const q=z*(.55+.45*i/l),h=Math.max(1,Math.round(q));g.fillStyle=c;g.fillRect(Math.round(x0+ux*i-h/2),Math.round(y0+uy*i-h/2),h,h)}}
  if(age<.09)eclatOr(g,x0,y0,22*(1-age/.13),s);
  if(av>=1){const t=clamp((age-.035)/.26,0,1);if(t<1)eclatOr(g,x1,y1,14+30*Math.sin(Math.min(1,t*1.5+.25)*Math.PI*.62)*(1-t*t),s*1.7);
    for(let i=0;i<14;i++){const a=i*.449+s,r=14+t*52*(.6+brF(i+s)*.7);g.globalAlpha=1-t;pointF(g,'#140a18',x1+Math.cos(a)*r-1,y1+Math.sin(a)*r*.8-1,4);pointF(g,i&1?'#ffe28a':'#ff9a1e',x1+Math.cos(a)*r,y1+Math.sin(a)*r*.8,2)}g.globalAlpha=1}}
function dessinerTrait(g,n,e,x0,y0,x1,y1,age,s=0){
  const l=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/l,uy=(y1-y0)/l;
  if(n==='or'){g.globalAlpha=Math.max(0,1-age/.4);for(let i=0;i<l;i+=1)pointF(g,i%7<4?'#fff6d0':'#ffc83c',x0+ux*i,y0+uy*i,2);g.globalAlpha=1;return}
  const v=n==='mitr'?.1:.085,k=age/v,L=n==='mitr'?8:11,C=n==='mitr'?(e?['#fff0d0','#ff5a2a','#8a2010']:['#fffbe0','#ffb81e','#b05a10']):e?['#ffd8c0','#ff8a5a','#b04a2a']:['#ffffff','#ffe9a8','#c09a50'];
  if(k<1)for(let j=0;j<L;j++){const p=k*l-j;if(p<0)break;const c=C[j<3?0:j<L*.65?1:2];pointF(g,c,x0+ux*p,y0+uy*p,n==='mitr'&&j<L*.65?2:1)}
  else if(k<1.8){const r=2+(k-1)*5;for(let i=0;i<4;i++){const a=i*1.57+.8+s;pointF(g,i%2?C[1]:C[0],x1+Math.cos(a)*r,y1+Math.sin(a)*r*.7)}}
  if(n==='mitr'&&age<.42){const t=age/.42,d=ux<0?1:-1;pointF(g,'#2a1808',x0+d*(3+t*9+brF(s)*4)-1,y0-2-Math.sin(t*2.6)*9+t*9,3,2);pointF(g,'#ffd050',x0+d*(3+t*9+brF(s)*4),y0-2-Math.sin(t*2.6)*9+t*9,2,1)}}
// Obus et grenades en vol. k : de 0 au départ à 1 à l'arrivée
const VOL={oeuf:[26,'t_oeuf',1],manche:[28,'t_manche',1],dynamite:[34,'t_dynamite',1],bombe:[74,'t_bombe'],obus:[4,'t_obus'],gros:[8,'t_gros']};
function dessinerVol(g,n,x0,y0,x1,y1,k,T,e,s=0){const[h,im,tourne]=VOL[n]||VOL.oeuf,p=q=>[x0+(x1-x0)*q,y0+(y1-y0)*q-Math.sin(q*Math.PI)*h-6*(1-q)],[X,Y]=p(k),[A,B]=p(Math.min(1,k+.02)),[a,b]=p(Math.max(0,k-.02)),dir=Math.round(Math.atan2(B-b,A-a)/(Math.PI/8));
  if(h>9){const r=n==='bombe'?5:3,w=r*(1-Math.sin(k*Math.PI)*.45);g.fillStyle='rgba(24,10,20,.4)';g.beginPath();g.ellipse(x0+(x1-x0)*k,y0+(y1-y0)*k+3,w,w*.45,0,0,7);g.fill()}
  if(n==='bombe')for(let j=1;j<9;j++){const q=k-j*.035;if(q<0)break;const[u,v]=p(q);g.globalAlpha=.55-j*.06;pointF(g,'#ece4d4',u-1-j*.2+brF(j+s)*2,v-1+brF(j*3+s)*2,2+(j>>2))}
  if(n==='obus'||n==='gros'){const l=Math.hypot(x1-x0,y1-y0),N=n==='gros'?26:18;for(let j=4;j<N;j++){const q=k-j/l;if(q<0)break;const[u,v]=p(q);g.globalAlpha=1-j/N;pointF(g,n==='gros'?(j<11?'#ffb04a':'#ff4a24'):e?(j<9?'#ffd8a0':'#ff6a3a'):(j<9?'#fff6c8':'#ffc83c'),u-(n==='gros'?1:0),v-(n==='gros'?1:0),n==='gros'?3:j<9?2:1)}}
  g.globalAlpha=1;imgF(g,im,tourne?dir+T*15:dir,X,Y);
  if(n==='dynamite'){pointF(g,T*20&1?'#fff6c4':'#ff8a1e',X+4,Y-5,2);pointF(g,'#ffcb3c',X+3+brF(T*30|0)*5,Y-8+brF(T*31|0)*5)}}
// Un obus d'artillerie ou une bombe d'avion qui tombe du ciel. q : secondes avant l'impact
function dessinerChute(g,n,X,Y,q){if(q>.5)return;const k=q/.5,x=X+34*k,y=Y-190*k;for(let j=1;j<9;j++){g.globalAlpha=.8-j*.09;pointF(g,n==='t_gros'?'#ff7a4a':'#cfe4ff',x+j*.9,y-6-j*5,1,4)}g.globalAlpha=1;imgF(g,n,4,x,y-4)}
// f : de 0 à 1. La taille suit le rayon de l'obus : grenade, obus de 75, grosse bombe
function dessinerExplosion(g,R,X,Y,f,s=0,nus=0){const t=R<10?0:R<13.5?1:2,i=Math.min(9,f*10|0);imgF(g,'explosion_'+t,i,X,Y+2);if(f<.75)for(let j=0;j<[4,8,14][t];j++){const a=brF(j+s)*6.28,r=[14,26,40][t]*Math.sqrt(f)*(.5+brF(j*3+s)*.8);eclat(g,'braise',j,t&&j%3===0?1.6:1,a,X+Math.cos(a)*r,Y+Math.sin(a)*r*.5-Math.sin(f*4)*(5+brF(j*7)*16)*(t+1)*.6)}
  if(!nus)for(let j=0;j<[4,8,13][t];j++){const q=brF(j*5+s),a=brF(j*11+s)*2-1,h=[16,26,38][t]*(.5+brF(j*9+s)*.8);eclat(g,j%4===3?'pierre':'sol',j+s,1.2+q*q*q*[3,5,7][t],j+f*(8+j%3*4),X+a*[16,28,42][t]*f*1.3,Y-Math.sin(Math.min(1,f*1.05)*Math.PI)*h)}}
// Un feu : taille de 0 (braise) à 4 (brasier) ; fumée et étincelles à partir de 2
function dessinerFeu(g,taille,X,Y,T,s=0){imgF(g,'flamme_'+taille,(s&1)*8+((T*11+s*3|0)&7),X,Y)}
function dessinerFumeeFeu(g,taille,X,Y,T,s=0){const h=[7,14,23,33,46][taille];if(taille>1)for(let i=0;i<4;i++){const k=(T*.32+i/4+brF(s))%1,r=(1.5+k*5)*(.7+taille*.16);g.globalAlpha=.34*(1-k)*Math.min(1,k*5);g.fillStyle='#2c2428';g.beginPath();g.arc(X+Math.sin(k*5+s+i)*3+k*7,Y-h*.85-k*(22+taille*8),r,0,7);g.fill()}g.globalAlpha=1;
  for(let i=0;i<taille*2+1;i++){const k=(T*.75+brF(i+s))%1;if(k>.92)continue;pointF(g,k<.35?'#fff0a8':k<.7?'#ffa02a':'#d8481a',X+(brF(i*5+s)-.5)*h*.6+Math.sin(T*3+i)*3,Y-h*(.3+k*1.25))}}
// Le jet du lance-flammes : blanc et serré à la buse, il s'ouvre, rougit, fume, et met le feu à ce qu'il touche
function dessinerJet(g,x0,y0,x1,y1,T,s=0){let l=Math.hypot(x1-x0,y1-y0)||1;const ux=(x1-x0)/l,uy=(y1-y0)/l,N=34,L=[];if(l<34){l=34;x1=x0+ux*l;y1=y0+uy*l}
  for(let i=0;i<N;i++){const k=(i/N+T*2.1+brF(i+s)*.02)%1,o=(brF(i*7+(T*2.1+i/N|0)*13+s)-.5)*2;L.push([k,x0+ux*l*k*1.06-uy*o*(.6+k*7),y0+uy*l*k*1.06+ux*o*(.6+k*5)-k*k*6*brF(i),1+k*5*(.7+brF(i*3)*.5)])}L.sort((a,b)=>b[0]-a[0]);
  const rond=(c,x,y,r)=>{g.fillStyle=c;const R=Math.round(r);for(let j=-R;j<=R;j++){const w=Math.sqrt(R*R+.8-j*j)|0;g.fillRect(Math.round(x)-w,Math.round(y)+j,w*2+1,1)}};
  for(const[k,x,y,r]of L)if(k>.78){g.globalAlpha=.22;rond('#3a2c2c',x+ux*4,y-5-(k-.72)*26,r*.9)}g.globalAlpha=1;
  for(const[,x,y,r]of L)rond('#a8240c',x,y,r+1);for(const[k,x,y,r]of L)rond(k>.75?'#d83a10':'#ff6a14',x,y,r);for(const[k,x,y,r]of L)if(k<.86)rond(k>.6?'#ff8a1e':'#ffb82c',x,y-.4,r*.66);for(const[k,x,y,r]of L)if(k<.62)rond('#fff2b0',x,y-.4,r*.36);
  for(let i=0;i<9;i++){const k=(T*1.6+brF(i*9+s))%1;pointF(g,k<.5?'#fff0a8':'#ff8a1e',x0+ux*l*(.4+k*.8)+(brF(i)-.5)*12,y0+uy*l*(.4+k*.8)-k*16+(brF(i*4)-.5)*8)}
  for(let i=0;i<4;i++)dessinerFeu(g,i===1?2:1,x1+(brF(i+s)-.5)*20,y1+8+(brF(i*3+s)-.5)*8,T+i*.13,i)}
// La fumée et la poussière au départ d'un gros coup
function dessinerSouffle(g,X,Y,a,age,gros=1){if(age>.8)return;const k=age/.8;for(let i=0;i<7;i++){const d=(6+i*3.4)*Math.sqrt(k)*gros,o=(brF(i*3)-.5)*9*k*gros;g.globalAlpha=(1-k)*.62;g.fillStyle=i%3?'#e4dccb':'#b4a894';g.beginPath();g.arc(X+Math.cos(a)*d-Math.sin(a)*o,Y+Math.sin(a)*d*.8+Math.cos(a)*o-k*7,(1.5+k*5.5)*gros*(.7+brF(i)*.5),0,7);g.fill()}g.globalAlpha=1}
/* ---------- dans la bataille : du monde vers l'écran. La simulation n'en sait rien. ---------- */
const departsO=new WeakMap();let traitsL=[];const vusB=new WeakSet();
// La trêve : des boules de neige en cloche, et un pouf blanc à l'arrivée
function boule_(X,Y,r){g.fillStyle='#3a3a78';g.beginPath();g.arc(X,Y,r+1,0,7);g.fill();g.fillStyle='#ffffff';g.beginPath();g.arc(X,Y,r,0,7);g.fill();g.fillStyle='#b8bce4';g.fillRect(X,Y+r*.4|0,Math.max(1,r*.6|0),1)}
function pouf(X,Y,R,f,s=0){if(f<0||f>1)return;for(let i=0;i<10;i++){const a=i*.628+s,d=R*(.3+f*1.1),r=Math.max(1,R*.3*(1-f)*(i%3?.8:1.2));g.fillStyle=i%2?'#ffffff':'#d4d8f4';g.beginPath();g.arc(X+Math.cos(a)*d,Y-4+Math.sin(a)*d*.6-Math.sin(f*3.1)*R*.5,r,0,7);g.fill()}for(let i=0;i<8;i++){const a=brF(i+s)*6.3,d=R*(.5+f*1.6)*(.5+brF(i*3+s)*.6);pointF(g,'#ffffff',X+Math.cos(a)*d,Y-4+Math.sin(a)*d*.6-Math.sin(f*3.1)*R*.9,2)}}
function vol_(x0,y0,x1,y1,k,r,h){const Y=q=>y0+(y1-y0)*q-Math.sin(q*Math.PI)*h-6*(1-q);for(let j=3;j>0;j--){const q=k-j*.05;if(q>0){g.fillStyle='rgba(255,255,255,'+(.5-j*.12)+')';g.fillRect(x0+(x1-x0)*q-1|0,Y(q)-1|0,2,2)}}boule_(x0+(x1-x0)*k|0,Y(k)|0,r)}
function traits_(){for(const b of balles)if(!vusB.has(b)){vusB.add(b);traitsL.push({g:mission.neige?null:gueuleDe(b.x0,b.y0),x0:b.x0,y0:b.y0,x:b.x,y:b.y,h:b.h,n:b.salve?'salve':b.or?'or':b.n||'fusil',e:b.e,t:T,s:traitsL.length})}
  traitsL=traitsL.filter(b=>T-b.t<(mission.neige?.62:VIE_TRAIT[b.n])&&T>=b.t);if(traitsL.length>140)traitsL.splice(0,traitsL.length-140);
  for(const b of traitsL){let x0=PX(b.x0,b.y0)+(b.g?b.g[0]:0),y0=PY(b.x0,b.y0)+(b.g?b.g[1]:-7);const x1=PX(b.x,b.y),y1=PY(b.x,b.y)-7,l=Math.hypot(x1-x0,y1-y0)||1,q=b.g?2:Math.min(14,l*.4);if(mission.neige){const k=(T-b.t)/.42;k<1?vol_(x0,y0,x1,y1+5,k,b.n==='mitr'?1.6:2.2,Math.min(26,l*.2)):pouf(x1,y1+5,5,(k-1)/.48,b.s);continue}if(b.n==='salve'){const z=Math.min(40,hauteurDe(b.h))*.45-7;dessinerSalve(g,x0+(x1-x0)/l*q,y0+(y1-y0)/l*q,x1,y1-z,T-b.t,b.s);continue}dessinerTrait(g,b.n,b.e,x0+(x1-x0)/l*q,y0+(y1-y0)/l*q,x1,y1,T-b.t,b.s)}}
function munition(o,k){if(mission.neige){const x=o.o?PX(o.o.x,o.o.y):PX(o.x,o.y)+40,y=o.o?PY(o.o.x,o.o.y):PY(o.x,o.y)-190;return vol_(x,y,PX(o.x,o.y),PY(o.x,o.y),clamp(k,0,1),clamp(o.R*.42,2.5,6),o.o?o.o.droit?12:38:0)}if(o.o){if(!departsO.has(o))departsO.set(o,o.o.droit&&gueuleDe(o.o.x,o.o.y)||[0,0]);const[u,v]=departsO.get(o);return dessinerVol(g,o.o.n||(o.o.droit?'obus':'oeuf'),PX(o.o.x,o.o.y)+u,PY(o.o.x,o.o.y)+v,PX(o.x,o.y),PY(o.x,o.y),clamp(k,0,1),T,!o.ami,o.x|0)}
  if(enVue(o.x,o.y,60))dessinerChute(g,allie&&o.ami||bombier&&!o.ami?'t_aerien':o.ami?'t_ami':'t_gros',PX(o.x,o.y),PY(o.x,o.y),o.t)}
function souffles(){if(mission.neige)return;for(const e of ennemis){const c=ENNEMIS[e.t];if(!c.feu||e.mort||!enVue(e.x,e.y,90)||!e.but||depuis(e.tire)>=.3)continue;const X=PX(e.x,e.y),Y=PY(e.x,e.y),x=PX(e.but.x,e.but.y),y=PY(e.but.x,e.but.y),l=Math.hypot(x-X,y-Y)||1;empiler(Math.max(Y,y)+3,()=>dessinerJet(g,X+(x-X)/l*13,Y-7+(y-Y)/l*13,x,y-5,T,e.k*9|0))}}   // les bouffées des canons sont dans js/volutes.js
const tailleFeu=(x,y)=>[2,3,1,4,3,2][(x*7+y*13|0)%6];
function foyerDebout(x,y){const t=tailleFeu(x,y),s=x+y|0,X=PX(x,y),Y=PY(x,y)+2;if(X<-60||X>vw+60||Y<-20||Y>vh+70)return;const q=D['flamme_'+t],un=(k,dx,dy)=>{const f=D['flamme_'+k][((s+dx)&1)*8+((T*11+s*3+dx|0)&7)];pileD.push([Y+dy+.6,f,X+dx,Y+dy,1,f[3],0,X,Y,imgD])};un(t,0,0);if(t>2){un(t-2,-13,2);un(t-2,12,3)}}
// Chaque feu prend son rang dans la scène : un arbre en flammes ne passe plus devant l'homme ou le feu du premier plan
function incendies(){
  for(const t of arbres)if(t.feu&&!t.tombe&&enVue(t.x,t.y,60)){const h=hauteurArbre(t)*.86,X=PX(t.x,t.y),Y=PY(t.x,t.y)+3,s=t.x*3+t.y|0,G=h>40;   // le feu monte le long du tronc et prend dans les branches
    for(const[k,dx,dy]of[[1,-9,-h*.62],[1,9,-h*.7],[G?2:1,-5,-h*.45],[G?2:1,6,-h*.36],[G?3:2,0,-h*.12],[1,-9,1],[2,7,2]])empiler(PY(t.x,t.y)+(dy>0?2:1),()=>dessinerFeu(g,k,X+dx,Y+dy,T+dx*.07,s+(dx&3)));}
  for(const f of feux)if(enVue(f.x,f.y)){const k=f.t>6?2:f.t>2.5?1:0,X=PX(f.x,f.y),Y=PY(f.x,f.y)+2,s=f.s*7+f.x|0;empiler(Y,()=>{if(k)dessinerFeu(g,k-1,X-6,Y+2,T+.2,s+1);dessinerFeu(g,k,X,Y,T,s);if(k>1)dessinerFeu(g,0,X+7,Y+1,T+.4,s)})}}
// Les lueurs suivent les flammes ; plafonnées, elles ne blanchissent jamais l'écran
function lueursFeu(un){if(fr().fete)for(const d of decor)if((d.n==='sapin_fete'||d.n==='guirlande')&&enVue(d.x,d.y,50))un(d.x-14,d.y,d.n==='guirlande'?30:40,.2+.04*Math.sin(T*3+d.x));for(const f of fours)if(!f.mort)un(f.x-4,f.y+4,58,.2+.04*Math.sin(T*8+f.s*2));if(mission.usine)for(let y=136;y<600;y+=24)for(const x of[OX+138,OX+278])if(((y+x*.7|0)%118)>30)un(x+Math.sin(y/60+x)*6,y,26,.17+.03*Math.sin(T*2+y));if(lanterne)un(lanterne.x-14,lanterne.y,40,.42+.07*Math.sin(T*2.4));const v=(s,b)=>b*(.86+.14*Math.sin(T*9+s)+.08*Math.sin(T*23+s*2)),j=nuit()>.3||fr().noir?1:.45;let n=0;
  for(const d of decor)if(d.n==='feu'&&enVue(d.x,d.y,50))un(d.x,d.y,26+tailleFeu(d.x,d.y)*9,v(d.x,.3*j));for(const t of arbres)if(t.feu&&enVue(t.x,t.y,40)&&n++<14)un(t.x-14,t.y,46,v(t.x,.24*j));
  for(const e of ennemis){const c=ENNEMIS[e.t];if(c.feu&&!e.mort&&e.but&&depuis(e.tire)<.3)for(const k of[.4,1])un(e.x+(e.but.x-e.x)*k,e.y+(e.but.y-e.y)*k,k<1?22:38,v(e.k*9,.42))}}
