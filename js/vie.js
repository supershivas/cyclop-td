'use strict';
// La vie du champ de bataille : hommes au repos, bêtes, traces de pas, joie et fuite. Dessin seul : la simulation n'en sait rien, et le hasard est celui du dessin.
const FAUNE={lisiere:{corbeau:3,lapin:2,papillon:4},meuse:{pigeon:3,lapin:1,chien:1},col:{lapin:2,corbeau:3},saillant:{rat:2,corbeau:3,chien:1},redoute:{lapin:1,rat:1,chien:1},canal:{mouette:3,rat:1,chien:1},cretes:{lapin:2,corbeau:3},fort:{corbeau:3,rat:2,chien:1},voie:{rat:2,chien:1},coquelicots:{lapin:2,papillon:6,pigeon:3},casemates:{rat:3,chien:1},oise:{mouette:3,rat:1},bourbier:{rat:2,corbeau:3,chien:1},caillebotis:{mouette:3,rat:1},crete:{corbeau:3,rat:2,chien:1},treve:{lapin:3,corbeau:3,chien:1},usine:{rat:3,chien:1}};   // peu de bêtes : Jérôme en trouvait trop
let betes=[],vieCle=null,phaseV='',joieT=-99,fuyards=[],pasL=[],colombe=null;const pasDe=new WeakMap(),blanche=()=>['col','treve','fort'].includes(mission.id)||neige>.42;
const dansJeu=(m=20)=>({x:X0+m+alea2()*(X1-X0-2*m),y:210+alea2()*(YF-300)}),secBete=p=>eauAt(p.x,p.y)<.1&&!(mAt(p.x,p.y)===PIERRE&&hAt(p.x,p.y)>.8),coinSec=()=>{let p;for(let i=0;i<12;i++){p=dansJeu();if(secBete(p))return p}return p};
function peuplerVie(){betes=[];fuyards=[];pasL=[];lanterne=placerLanterne();colombe=null;joieT=-99;phaseV=phase;const f=FAUNE[mission.id]||{};
  for(const n in f)for(let i=0,c=null;i<f[n];i++){const vol=/corbeau|mouette|pigeon/.test(n);if(vol&&i%3===0)c=coinSec();const p=vol?{x:c.x+alea2()*26-13,y:c.y+alea2()*30-15}:n==='chien'?{x:X0+40+i*60,y:YF-22}:n==='rat'?{x:X0+20+alea2()*380,y:YF-40-alea2()*160}:coinSec();betes.push({n,x:p.x,y:p.y,g:i,a:'pose',t:alea2()*4,s:alea2()*9,h:0,vx:0,vy:0,d:alea2()<.5?4:0})}}
const danger=(b,r)=>ennemis.some(e=>!e.mort&&Math.abs(e.x-b.x)<r&&Math.abs(e.y-b.y)<r)||fx.some(f=>f.n==='explosion'&&Math.hypot(f.x-b.x,f.y-b.y)<r*2.2)||defs.some(d=>(d.va||d.m||T-d.ne<1.5)&&Math.hypot(d.x-b.x,d.y-b.y)<r*.6);
const versB=(b,x,y,v)=>{const l=Math.hypot(x-b.x,y-b.y)||1;b.vx=(x-b.x)/l*v;b.vy=(y-b.y)/l*v;b.bx=x;b.by=y;if(Math.abs(b.vy)>1)b.d=b.vy<0?0:4};
function vivre(dt){
  if(plan!==vieCle){vieCle=plan;peuplerVie()}
  if(phase!==phaseV){if(phase==='prep'&&vague>0){joieT=T;for(let i=0;i<5;i++)fuyards.push({x:X0+50+alea2()*(X1-X0-100),y:190+alea2()*70,p:i,t:0})}else if(phase==='vague')colombe={x:W/2+alea2()*120-60,y:YF-10,t:0};phaseV=phase}
  if(!dt)return;for(const f of fuyards){f.t+=dt;f.y-=dt*46;f.p+=dt*11}fuyards=fuyards.filter(f=>f.t<4.5&&f.y>8);
  if(colombe){colombe.t+=dt;colombe.y+=dt*62;colombe.x-=dt*16;if(colombe.t>7)colombe=null}
  const combat=phase==='vague'||ennemis.length>0;
  for(const b of betes){b.t-=dt;const vol=/corbeau|mouette|pigeon/.test(b.n);
    if(b.n==='papillon'){b.cache=combat;b.x+=Math.sin(T*1.3+b.s*5)*14*dt;b.y+=Math.cos(T*.9+b.s*7)*14*dt;continue}
    if(vol){
      if(b.a==='pose'){if(combat||danger(b,46)){b.a='fuit';b.vx=-40-alea2()*50;b.vy=(alea2()-.4)*90;b.vh=34;b.d=b.vy<0?0:4;b.t=9+alea2()*7}}
      else if(b.a==='fuit'){b.x+=b.vx*dt;b.y+=b.vy*dt;b.h=Math.min(130,b.h+b.vh*dt*1.6);if(b.t<0&&phase==='prep'&&!ennemis.length){const m=betes.find(o=>o!==b&&o.n===b.n&&o.a!=='fuit'&&(o.g/3|0)===(b.g/3|0)),p=m?{x:(m.bx??m.x)+alea2()*24-12,y:(m.by??m.y)+alea2()*28-14}:coinSec();b.x=p.x-170;b.y=p.y+(alea2()-.5)*150;b.h=120;b.a='vient';versB(b,p.x,p.y,62)}}
      else{const l=Math.hypot(b.bx-b.x,b.by-b.y);b.x+=b.vx*dt;b.y+=b.vy*dt;b.h=Math.min(b.h,l*.75);if(l<3){b.a='pose';b.h=0}}continue}
    // à terre : on attend, on file ailleurs, on s'arrête
    // dès que la vague part, tout le monde détale par le plus court : le chien derrière la tranchée, les autres hors du champ. Ils ne reviennent qu'au calme
    if(combat&&b.a!=='sauve'){b.a='sauve';b.t=99;const q=b.n==='chien'?{x:b.x,y:YF+62}:{x:b.x<W/2?X0-70:X1+70,y:b.y+(alea2()-.5)*60};versB(b,q.x,q.y,b.n==='chien'?96:b.n==='lapin'?104:84);b.d=Math.abs(b.vy)>1?(b.vy<0?0:4):b.d}
    if(b.a==='sauve'){const l=Math.hypot(b.bx-b.x,b.by-b.y);if(l>3){b.x+=b.vx*dt;b.y+=b.vy*dt;b.p=(b.p||0)+Math.hypot(b.vx,b.vy)*dt/5}else{b.cache=b.n!=='chien';b.fini=1}if(!combat){b.t=Math.min(b.t,4+b.s*.8);if(b.t<0){b.cache=false;b.fini=0;const p=b.n==='chien'?{x:b.x,y:YF-24}:coinSec();versB(b,p.x,p.y,50);b.a='va'}}continue}
    if(b.a==='va'){const l=Math.hypot(b.bx-b.x,b.by-b.y),v=Math.hypot(b.vx,b.vy);b.x+=b.vx*dt;b.y+=b.vy*dt;b.p=(b.p||0)+v*dt/(b.n==='chien'?5:4);if(l<v*dt+1){b.a='pose';b.t=b.n==='chien'?4+alea2()*7:1.5+alea2()*6}}
    else if(b.n==='chien'){if(b.t<0){const l=defs.filter(d=>!DEFENSES[d.id].trait&&d.y>YF-230),d=phase==='prep'&&l.length&&alea2()<.7?l[alea2()*l.length|0]:null;versB(b,d?d.x+17:X0+30+alea2()*(X1-X0-60),d?d.y+5:YF-20-alea2()*16,58);b.a='va'}}
    else if(b.t<0||danger(b,40)){const loin=danger(b,60),rat=b.n==='rat';let p=null;for(let i=0;i<8;i++){const q={x:clamp(b.x+(alea2()-.5)*(loin?150:70),X0+8,X1-8),y:clamp(b.y+(loin?alea2()*110:(alea2()-.5)*70),190,YF-16)};if(secBete(q)){p=q;break}}if(p){versB(b,p.x,p.y,(rat?46:52)*(loin?1.6:1));b.a='va'}else b.t=1}}}
function dessinerBetes(){
  for(const b of betes){if(b.cache||!enVue(b.x,b.y,30+b.h))continue;
    if(b.n==='papillon'){if(phase!=='prep'&&pluieF>.3)continue;const X=PX(b.x,b.y),Y=PY(b.x,b.y)-12-Math.sin(T*2+b.s)*4|0,o=sec&&(T*9+b.s|0)&1;dessus.push(()=>{g.fillStyle=['#fff0a0','#ffffff','#ff9a5a','#8ac8ff'][b.s*4&3];if(o)g.fillRect(X,Y-1,1,3);else{g.fillRect(X-2,Y-1,2,2);g.fillRect(X+1,Y-1,2,2)}g.fillStyle='#3a2430';g.fillRect(X,Y,1,1)});continue}
    if(b.h>0||b.a==='fuit'){const X=PX(b.x,b.y),Y=PY(b.x,b.y),i=b.d+((T*(b.a==='vient'?7:11)+b.s*3|0)&3);g.fillStyle='rgba(30,16,36,.24)';g.fillRect(X-2,Y,4,1);dessus.push(()=>imgF(g,b.n+'_vol',i,X,Y-b.h));continue}
    if(b.n==='chien')spr(b.a==='va'||b.a==='sauve'&&!b.fini?'chien':'chien_assis',b.d+(b.a==='va'||b.a==='sauve'&&!b.fini?(b.p|0)&3:(T*4+b.s|0)&3),b.x,b.y);
    else if(b.a==='va'||b.a==='sauve')spr(b.n,b.d+((b.p||0)&3),b.x,b.y);else if(b.n==='rat'||b.n==='lapin')spr(b.n,b.d,b.x,b.y);
    else spr(b.n,[0,0,1,2,1,0,3,3][(T*2.2+b.s*3|0)&7],b.x,b.y)}
  for(const f of fuyards)if(enVue(f.x,f.y))spr(mission.usine?'e_robot':'de_marche',dE(-PI/2)*4+(f.p&3),f.x,f.y);
  if(colombe&&enVue(colombe.x,colombe.y,60)){const X=PX(colombe.x,colombe.y),Y=PY(colombe.x,colombe.y),h=Math.min(46,colombe.t*30),i=4+(T*11&3);dessus.push(()=>imgF(g,'pigeon_vol',i,X,Y-h))}}
// Les traces : des pas dans la neige, la boue ou le sable, des ornières derrière ce qui roule, des ronds dans l'eau
function marquer(o,r,v){let m=pasDe.get(o);if(!m||Math.hypot(m.x-o.x,m.y-o.y)>40){pasDe.set(o,{x:o.x,y:o.y,c:1});return}const dx=o.x-m.x,dy=o.y-m.y,l=Math.hypot(dx,dy);if(l<(v?3:5))return;m.x=o.x;m.y=o.y;m.c=-m.c;const e=eauAt(o.x,o.y)>.12,s=mAt(o.x,o.y);
  if(!e&&(s===PIERRE||s===BOIS||s===HERBE&&!v&&!blanche()))return;const nx=-dy/l,ny=dx/l;for(const c of v&&!e?[-1,1]:[e?0:m.c])pasL.push({x:o.x+nx*c*r,y:o.y+ny*c*r,t:T,v,e});if(pasL.length>700)pasL.splice(0,pasL.length-700)}
function traces(){
  for(const e of ennemis){const c=ENNEMIS[e.t];if(!e.mort&&!c.fixe)marquer(e,c.lourd?c.r*.62:c.r?3:2.2,c.lourd?1:0)}for(const d of defs)if((d.va||d.m)&&DEFENSES[d.id].mobile)marquer(d,DEFENSES[d.id].roues?8:2.4,DEFENSES[d.id].roues?1:0);
  const D_=26,nette=blanche();pasL=pasL.filter(p=>T-p.t<(p.e?.7:D_)&&T>=p.t);
  for(const[a,b,o]of[[0,.55,1],[.55,1,.5]]){g.fillStyle=nette?`rgba(84,112,160,${.55*o})`:`rgba(16,8,14,${.3*o})`;for(const p of pasL)if(!p.e){const k=(T-p.t)/D_;if(k<a||k>=b)continue;const X=PX(p.x,p.y),Y=PY(p.x,p.y)+2;if(X<0||Y<0||X>vw||Y>vh)continue;p.v?g.fillRect(X-2,Y-1,4,2):g.fillRect(X-1,Y,2,1)}}
  g.fillStyle='rgba(236,246,255,.6)';for(const p of pasL)if(p.e){const r=2+(T-p.t)*9,X=PX(p.x,p.y),Y=PY(p.x,p.y)+3;for(let i=0;i<8;i++)g.fillRect(X+Math.cos(i*.785)*r|0,Y+Math.sin(i*.785)*r*.45|0,1,1)}}
// Un homme qui n'a rien à faire : il fume, mange, salue le héros qui passe ; un obus qui siffle, et il se couche. Vague repoussée : tout le monde saute de joie
const alerteObus=(x,y)=>obus.some(o=>!o.ami&&Math.abs(o.x-x)<70&&Math.abs(o.y-y)<70);
function auRepos(x,y,a,s){const p=poilu('marche').slice(0,-7);if(!tq||!D[p+'_joie'])return spr(poilu('marche'),dE(a)*4,x,y);
  if(alerteObus(x,y)&&!coupe)return spr(p+'_rampe',dE(a)*4,x,y);
  if(T-joieT<3.4||etat==='fini'&&issueFin==='gagne')return spr(p+'_joie',2+(sec?(T*5+s*1.7|0)&1:0),x,y,0,sec?-Math.abs(Math.sin(T*8+s*2))*3:0);
  if(phase==='prep'&&!ennemis.length){const h=hero&&leHeros();if(h&&Math.hypot(h.x-x,h.y-y)<46&&(h.va||(T*.2+s*.3)%1<.3))return spr(p+'_salue',h.y<y-6?0:1,x,y);
    const k=Math.floor(T/6.5+s*1.618)%5,q=T/6.5+s*1.618-Math.floor(T/6.5+s*1.618);if(q<.86&&(k===1||k===3))return spr(p+(k===1?'_fume':'_mange'),4+(sec?[0,1,2,3][(T*(k===1?1.1:2.2)+s|0)&3]:0),x,y)}
  spr(poilu('marche'),dE(a)*4,x,y)}
// Le bonnet de Noël, gagné à la trêve : posé sur la tête du héros, où qu'elle soit dans l'image
const tetes_={};function teteDe(n,i){const f=D[n][i],k=n+i;if(tetes_[k])return tetes_[k];const c=document.createElement('canvas');c.width=f[2];c.height=f[3];const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(imgD,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);const d=x.getImageData(0,0,f[2],f[3]).data;for(let j=0;j<f[3];j++)for(let q=Math.max(0,f[4]-9),n=0;q<=Math.min(f[2],f[4]+9);q++){if(q<f[2]&&q<f[4]+9&&d[(j*f[2]+q)*4+3]>90)n++;else{if(n>=6)return tetes_[k]=[Math.round(q-n/2-.5)-f[4],j-f[5]+3];n=0}}return tetes_[k]=[0,-f[5]+4]}
const bonnetDe=(r,t)=>(r===0||r===1||r===7?2:r===3||r===4||r===5?4:0)+(t&1);
/* ---------- les missions secrètes ---------- */
let lanterne=null,lanterneT=-9,lanterneP=null;
function placerLanterne(){const q=LANTERNES[mission.id];if(!q||mission.id&&campagne.lanternes?.[mission.id]||essai_)return null;const net=(x,y)=>x>X0+14&&x<X1-14&&y>200&&!(mAt(x,y)===PIERRE&&hAt(x,y)>.6)&&eauAt(x,y)<.1&&!arbres.some(t=>Math.hypot(t.x-x,t.y-y)<24||Math.abs(t.y-y)<16&&t.x>x&&t.x-x<56)&&!decor.some(d=>d.lourd&&Math.hypot(d.x-x,d.y-y)<30)&&!duree(x,y,9);for(let k=0;k<700;k++){const x=q[0]+Math.cos(k*2.4)*Math.sqrt(k)*5,y=q[1]+Math.sin(k*2.4)*Math.sqrt(k)*5;if(net(x,y))return{x,y}}return null}
function toucherLanterne(p){if(!lanterne||Math.abs(p.y-lanterne.y)>16||p.x>lanterne.x+12||p.x<lanterne.x-40)return false;campagne.lanternes={...campagne.lanternes,[mission.id]:1};pref();lanterneP=lanterne;lanterneT=T;lanterne=null;S.prend();S.elan();const n=nbLanternes(campagne.lanternes);ui.bandeau('Une lanterne de Noël !',n<5?n+' sur 5. Quelque chose s’allume sur la carte…':'Cinq sur cinq ! Un sapin brille sur la carte.');return true}
function dessinerFours(){
  if(lanterne)spr('lanterne',(T*2.4|0)&3,lanterne.x,lanterne.y);
  if(lanterneP&&T-lanterneT<1.4){const k=(T-lanterneT)/1.4,X=PX(lanterneP.x,lanterneP.y),Y=PY(lanterneP.x,lanterneP.y)-16-k*60;dessus.push(()=>{g.globalAlpha=1-k*k;imgF(g,'lanterne',0,X,Y+16);for(let i=0;i<12;i++){const a=i*.524+k*3,r=8+k*26;pointF(g,i%2?'#ffe08a':'#ffffff',X+Math.cos(a)*r,Y+Math.sin(a)*r,2)}g.globalAlpha=1})}
  for(const f of fours)if(enVue(f.x,f.y,100)){spr('fourneau',(f.mort?8:f.pv<f.max*.5?4:0)+((T*7|0)&3),f.x+10,f.y);if(!f.mort)dessus.push(()=>{const X=PX(f.x,f.y),Y=PY(f.x,f.y);jauge(X,Y-70,f.pv/f.max,'#ff7a45',44);if(phase==='prep'&&sec)imgF(g,'t_ami',4,X,Y-84-Math.abs(Math.sin(T*3))*6)})}}
function dessinerRobot(d,fantome){const va=d.va||d.m,a=va?d.cap:d.cible?d.a:regard(d.cap??-PI/2,d.k),t=depuis(d.tire),k=!va&&t<.24?1:0;spr('m_robot'+(d.niv?rangN(d):''),dE(a)*4+(va?Math.floor(d.p)&3:k?1:0),d.x+(k?Math.cos(a)*4:0),d.y+(k?Math.sin(a)*4:0));if(!fantome&&st(d).appris&&t<.2&&d.cible){const X=PX(d.cible.x,d.cible.y),Y=PY(d.cible.x,d.cible.y)-8;dessus.push(()=>{for(let i=0;i<7;i++)pointF(g,i%2?'#8af0ff':'#ffffff',X+Math.cos(i*.9+T*20)*8,Y+Math.sin(i*.9+T*20)*7,2)})}}
// Touché par une boule de neige : il éclate de rire, tout blanc, puis rentre dans sa tranchée
function dessinerRire(m){const t=T-(m.fin-4.2);if(t<1.3){if(enVue(m.x,m.y,14)){spr('de_joie',2+(sec?(T*6+m.i|0)&1:0),m.x,m.y,0,sec?-Math.abs(Math.sin(T*9+m.i))*3:0);const X=PX(m.x,m.y),Y=PY(m.x,m.y)-14;dessus.push(()=>{g.fillStyle='#ffffff';g.fillRect(X-3,Y-1,6,2);g.fillRect(X+2,Y+7,3,2)})}return}
  const y=m.y-(t-1.3)*44;if(enVue(m.x,y,14)){g.globalAlpha=clamp((m.fin-T)*2,0,1);spr('de_marche',dE(-PI/2)*4+((T*8+m.i|0)&3),m.x+Math.sin(t*3+m.i)*2,y);g.globalAlpha=1}}
