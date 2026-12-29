'use strict';
// Secours et Coup de tonnerre (0.47.0, demande de Jérôme : des pouvoirs qui servent et qui impressionnent). Dessin seul : la règle est dans jeu.js (preparerSecours, soinTick, preparerSaut, sautTick).
const sautVif=()=>!!(hero&&hero.saut&&!hero.saut.boum),soinVif=()=>!!(hero&&hero.soin&&(!hero.soin.boum||hero.soin.t-hero.soin.boum<.5));
/* ---------- le cœur ---------- */
// Peint au pixel, à la taille voulue : un gros cœur n'est pas un petit cœur agrandi, tous les pixels de l'écran ont la même taille
const coeursP={};
function coeurP(r){r=Math.max(3,Math.round(r));if(coeursP[r])return coeursP[r];const w=r*2+8,c=document.createElement('canvas');c.width=c.height=w;const x=c.getContext('2d'),f=(i,j)=>{const u=(i-w/2+.5)/r*1.22,v=-(j-w/2+.5)/r*1.22+.18,q=u*u+v*v-1;return q*q*q-u*u*v*v*v};
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){if(f(i,j)>0){if([[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,1],[1,-1],[-1,-1]].some(([a,b])=>f(i+a,j+b)<=0)){x.fillStyle='#140a18';x.fillRect(i,j,1,1)}continue}
    const u=(i-w/2)/r,v=(j-w/2)/r,L=-u*.7-v*.9+((i+j)&1?.05:-.05),h=Math.hypot(u+.42,(v+.38)*1.25);x.fillStyle=h<.16?'#ffffff':h<.25?'#ffd0dc':L>.42?'#ff8fae':L>-.2?'#ff4a6e':L>-.62?'#d8264e':'#96143e';x.fillRect(i,j,1,1)}
  return coeursP[r]=c}
const poserCoeur=(X,Y,r,G=g)=>{const c=coeurP(r);G.drawImage(c,Math.round(X-c.width/2),Math.round(Y-c.width/2))};
function anneauP(X,Y,r,l,ry=1,G=g){for(const[c,w,d]of l){const R=r+d;if(R<2)continue;const n=Math.ceil(R*3.4);G.fillStyle=c;for(let k=0;k<n;k++){const a=k/n*6.283,x=X+Math.cos(a)*R|0,y=Y+Math.sin(a)*R*ry|0;if(x>-9&&x<vw+9&&y>-9&&y<vh+9)G.fillRect(x-(w>>1),y-(w>>1),w,w)}}}
function dessinerSoin(){const s=hero&&hero.soin;if(!s)return;const P=HEROS.infirmiere.pouvoir,X=PX(s.x,s.y),Y=PY(s.x,s.y);
  if(!s.boum){const u=clamp(s.t/P.prep,0,1),bat=1+Math.abs(Math.sin(s.t*9))*.12*u,r=(4+u*u*30)*bat;
    dessus.push(()=>{for(let i=0;i<26;i++){const a=hs(i,3)*6.283,k=(s.t*1.5+hs(i,7))%1,q=(1-k)*(44+hs(i,9)*70);pointF(g,i%3?'#ff8fae':'#ffe0ea',X+Math.cos(a)*q,Y-46*u-8+Math.sin(a)*q*.8,k>.6?2:3)}   // la lumière se rassemble
      if(u>.55)eclatOr(g,X,Y-46,r*1.75+(T*30&1)*3,T*1.3,['#140a18','#d8264e','#ff8fae','#ffe0ea']);poserCoeur(X,Y-8-38*u,r)});return}
  const a=s.t-s.boum,r=a*P.vite;
  if(a<.16)dessus.push(()=>eclatOr(g,X,Y-46,96-a*260,1,['#140a18','#ff4a6e','#ffd0dc','#ffffff']));
  empiler(-1e5,()=>{if(r>26&&r<P.loin+60)anneauP(X,Y,r,[['#140a18',7,3],['#ff4a6e',5,1],['#ffd0dc',3,3],['#d8264e',2,-9],['#ff8fae',2,-20]])});
  dessus.push(()=>{for(let i=0;i<34;i++){const w=i/34*6.283+hs(i,4)*.3,q=r*(.72+hs(i,5)*.25),x=X+Math.cos(w)*q,y=Y+Math.sin(w)*q-Math.sin(Math.min(1,a*1.4)*PI)*18;if(r>26&&r<P.loin&&x>-20&&x<vw+20&&y>-20&&y<vh+20)poserCoeur(x,y,3+(i%3)*2)}
    for(let i=0;i<P.coeurs;i++){const k=clamp((a-.1-i*.14)/.75,0,1);if(k<=0||k>=1)continue;const e=k*k*(3-2*k),x=X+(112-X)*e,y=Y-46+(16-Y+46)*e-Math.sin(k*PI)*34;for(let q=1;q<5;q++)pointF(g,'#ff8fae',x-(112-X)*.02*q,y+q*3,3-q/2|0);poserCoeur(x,y,13-k*5)}});   // ils rejoignent le compteur
  for(const f of s.faits){const q=s.t-f.t,D=f.leve?1.5:.9;if(q>D||!enVue(f.x,f.y,70))continue;const x=PX(f.x,f.y),y=PY(f.x,f.y),u=q/D,w=Math.round((f.leve?15:9)*(1-u)*(q<.08?q/.08:1)),h=f.leve?150:62;
    empiler(y-14,()=>{for(const[c,k,o]of[[f.leve?'#ffb03c':'#d8264e',1,.45],[f.leve?'#ffe28a':'#ff8fae',.62,.6],['#ffffff',.28,.85]]){const l=Math.round(w*k);if(l<1)continue;g.globalAlpha=o*(1-u*.5);g.fillStyle=c;for(let j=0;j<h;j+=6){const z=Math.max(1,Math.round(l*(1-j/h*.55)));g.fillRect(x-z,y-j-2,z*2,6)}g.globalAlpha=1}});
    dessus.push(()=>{if(f.leve&&q<.18)eclatOr(g,x,y-10,40-q*120,f.k);const n=f.leve?7:3;for(let i=0;i<n;i++){const k=u*1.2-hs(i,f.k)*.3;if(k>0&&k<1)poserCoeur(x+(hs(i,f.k+3)-.5)*30+Math.sin(k*9+i)*3,y-10-k*(34+hs(i,f.k+6)*30),(f.leve?5:4)*(1-k*.4))}})}}
/* ---------- le bond ---------- */
function hautSaut(){const s=hero.saut,P=HEROS.costaud.pouvoir,u=clamp((s.t-P.elan)/P.vol,0,1);return Math.sin(u*PI)*(58+Math.hypot(s.x-s.x0,s.y-s.y0)*.16)}
// Le costaud lui-même : il se ramasse, bondit poings levés, retombe. Rend vrai s'il s'est dessiné ici
function herosSaut(d){const s=hero&&hero.saut;if(!s||d.id!=='costaud'||!pileD)return false;const P=HEROS.costaud.pouvoir,r=dE(d.cap);if(s.boum){if(s.t-s.boum>.5)return false;spr('h_costaud_tir',r*2+1,d.x,d.y);return true}
  if(s.t<P.elan){const k=s.t/P.elan;spr('h_costaud_tir',r*2,d.x,d.y,(T*40&1)&&k>.4?1:0,Math.round(k*2));dessus.push(()=>{const X=PX(d.x,d.y),Y=PY(d.x,d.y);for(let i=0;i<14;i++){const a=i*.449+T,q=(1-((s.t*2.2+hs(i,2))%1))*30;pointF(g,i&1?'#ffd45a':'#fff6c4',X+Math.cos(a)*q,Y-8+Math.sin(a)*q*.7,2)}});return true}
  const l=D.h_costaud_tir,z=t=>{const a=s.t;s.t=Math.max(P.elan,t);const h=hautSaut(),u=clamp((s.t-P.elan)/P.vol,0,1);s.t=a;return[PX(s.x0+(s.x-s.x0)*u,s.y0+(s.y-s.y0)*u),PY(s.x0+(s.x-s.x0)*u,s.y0+(s.y-s.y0)*u)-h]};
  dessus.push(()=>{const f=l[r*2+1];for(let i=4;i>=0;i--){const[x,y]=z(s.t-i*.035);if(i){g.globalAlpha=.5-i*.09;g.drawImage(silhouette(f,imgD,i&1?'#ffd45a':'#ff8a1e'),0,0,f[2],f[3],Math.round(x-f[4]),Math.round(y-f[5]),f[2],f[3]);g.globalAlpha=1}else g.drawImage(imgD,f[0],f[1],f[2],f[3],Math.round(x-f[4]),Math.round(y-f[5]),f[2],f[3])}});
  const X=PX(s.x,s.y),Y=PY(s.x,s.y),q=(s.t-P.elan)/P.vol;empiler(-1e5,()=>{g.fillStyle='rgba(20,10,24,.45)';const w=6+q*9;for(let j=-4;j<=4;j++){const l_=Math.round(w*Math.sqrt(1-j*j/20));g.fillRect(X-l_,Y+j,l_*2,1)}});return true}
// L'onde : le vrai sol se soulève en anneau et se fend en étoile (Soulevement), les fentes se referment
let ondeS=null;
function dessinerSaut(){const s=hero&&hero.saut;if(!s||!s.boum){ondeS=null;return}const a=s.t-s.boum,R=onde(hero.niv),X=PX(s.x,s.y),Y=PY(s.x,s.y);
  if(!ondeS||ondeS.de!==s){const m=R+26;ondeS=new Soulevement(s.x-m,s.x+m,s.y-m,s.y+m);ondeS.de=s;ondeS.vu=-1}
  const o=ondeS;if(a<2.9&&(o.vu<0||T-o.vu>.03)){o.vu=T;const cx=HT-1-s.y-o.X,cy=s.x-o.Y,fin=clamp((2.9-a)/1.1,0,1),e=clamp(a/.12,0,1),N=9;
    for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++){const i=y*o.w+x,dx=x-cx,dy=y-cy,l=Math.hypot(dx,dy),n=o.n[i];let z=0,t=0;if(l<R+24){
      for(const[v,h,w]of[[250,17,11],[165,8,8]]){const q=(l-a*v)/w,m=h*Math.max(0,1-l/(R+20));if(q>-2.4&&q<2.4)z+=Math.exp(-q*q)*m*(.75+n*.5);if(q<0&&q>-3)t=Math.max(t,(1.2+q*.3)*(m/h)*(n+.45))}
      const an=Math.atan2(dy,dx),w=an/6.2832*N+Math.sin(l*.17)*.13+(n-.5)*.42,k=Math.round(w),f=Math.abs(w-k)*6.2832/N*l,L=R*(.62+hs((k+N)%N,4)*.36)*e,g_=(1-l/L)*(3.6+hs((k+N)%N,6)*2.2)*fin;
      if(l<L&&l>3){if(f<g_)t=2.6;else if(f<g_+2.6*fin)t=Math.max(t,1.2)}const c=13*(.8+n*.5);if(l<c)t=Math.max(t,(l<c*.55?2.2:1.3)*(fin>.2?1:0))}o.z[i]=z;o.terre[i]=t}
    o.peindre()}
  if(a<2.9)empiler(-1e5,()=>o.poser(a<.3&&(T*30&1)?1:0));
  if(a<.34){dessus.push(()=>{if(a<.12)eclatOr(g,X,Y-10,74-a*260,2,['#140a18','#ffb03c','#fff0a8','#ffffff']);for(let i=0;i<7;i++){const w=i*.898+.4,q=R*(.5+hs(i,3)*.45),x=X+Math.cos(w)*q,y=Y+Math.sin(w)*q;if(a<.09+hs(i,6)*.25)traitB(eclairB(x+(hs(i,2)-.5)*50,y-120-hs(i,1)*60,x,y,i*7+(a*22|0)),[[4,'#140a18'],[3,'#ffb03c'],[1,'#ffffff']])}})}
  if(a<.45)empiler(-9e4,()=>anneauP(X,Y,a*250,[['#140a18',5,2],['#ffd45a',3,1],['#ffffff',1,3]]));
  if(a<1.1)empiler(Y+3,()=>{const u=a/1.1;for(let i=0;i<40;i++){const w=hs(i,5)*6.283,q=8+u*(20+hs(i,8)*R),z=Math.sin(Math.min(1,u*1.05)*PI)*(16+hs(i,2)*60);eclat(g,i%5?(mission.neige?'sol':'sol'):'pierre',i,1.4+hs(i,9)**3*8,u*9*(i&1?1:-1)+i,X+Math.cos(w)*q,Y+Math.sin(w)*q-z)}});
  casquesEv({restes:s.vols})}
// Ceux que l'onde fait sauter : un bond en l'air, chacun quand elle passe ; et le sol qui monte les porte
function monterSaut(){const s=hero&&hero.saut;if(!s||!s.boum||!ondeS||!pileD)return;const H=new Map();for(const e of ennemis)if(e.saute){const u=(T-e.saute)/.62;if(u>0&&u<1)H.set(PX(e.x,e.y)+','+PY(e.x,e.y),Math.sin(u*PI)*(ENNEMIS[e.t].lourd?7:34))}
  for(const q of pileD)if(q[1]&&!q[13]){const h=H.get(q[7]+','+q[8])||ondeS.haut(q[7],q[8])*(s.t-s.boum<1?1:0);if(h>1)q[3]-=Math.round(h)}}
function fumeeSaut(){const s=hero&&hero.saut;if(!s||!s.boum||s.f)return;s.f=1;if(!enVue(s.x,s.y,120))return;const R=onde(hero.niv);fuG.souffle(FXx(s.x,s.y),s.x,150,R);for(let i=0;i<14;i++){const a=i*.449,q=R*(.8+(i&1)*.16);fumer(mission.neige?'blanche':'terre',s.x+Math.sin(a)*q,s.y+Math.cos(a)*q,{n:1,r:5,vy:-9,vie:.6,etal:8},-2)}}
