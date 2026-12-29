'use strict';
// La grande mèche du dynamiteur (0.46.0, demande de Jérôme : un pouvoir clair et spectaculaire). Dessin seul : la règle est dans jeu.js (preparerMeche, mecheTick).
// Une étincelle part de lui, court le long d'une mèche, et des paquets de dynamite sautent l'un après l'autre sous les ennemis.
const mecheVive=()=>!!(hero&&hero.meche&&hero.meche.i<hero.meche.l.length);
// Le tracé à l'écran, d'un point à l'autre, avec un peu de mou : [x, y, instant où l'étincelle y passe]
function filM(m){const P=HEROS.dynamiteur.pouvoir,l=[];let a={x:m.x,y:m.y};m.l.forEach((b,i)=>{const X0_=PX(a.x,a.y),Y0_=PY(a.x,a.y),X1_=PX(b.x,b.y),Y1_=PY(b.x,b.y),L=Math.hypot(X1_-X0_,Y1_-Y0_)||1,n=Math.max(2,L/2|0),t0=i?P.prep+(i-1)*P.pas:P.pose*.6,t1=P.prep+i*P.pas;
  for(let k=0;k<n;k++){const u=k/n,w=Math.sin(u*PI)*Math.sin(u*L*.085+i*2)*Math.min(7,L*.09);l.push([X0_+(X1_-X0_)*u-(Y1_-Y0_)/L*w|0,Y0_+(Y1_-Y0_)*u+(X1_-X0_)/L*w|0,t0+(t1-t0)*u])}a=b});return l}
function dessinerMeche(){const m=hero&&hero.meche;if(!m)return;const P=HEROS.dynamiteur.pouvoir,neige_=mission.neige,l=filM(m),pousse=clamp(m.t/P.pose*2-1,0,1)*l.length|0;
  empiler(-9e4,()=>{   // la mèche se déroule, puis brûle : par-dessus l'ombre, sous les hommes
    for(const[c,w]of[['#140a18',4],['#f4e2b4',2]])for(let k=0;k<pousse;k++){const[x,y,t]=l[k];if(m.t<t)pointF(g,w===2&&k%5>3?'#b8925a':c,x-(w>>1),y-(w>>1),w)}
    for(let k=0;k<pousse;k+=2){const[x,y,t]=l[k];if(m.t>=t&&m.t<t+.5)pointF(g,m.t<t+.14?'#ff8a1e':'#3a2018',x-1,y-1,2)}});
  if(mecheVive()&&m.t>P.pose*.5){let e=l[0];for(const q of l)if(q[2]<=m.t)e=q;const r=9+(T*40&1)*4;dessus.push(()=>{eclatOr(g,e[0],e[1],r+4,T*9%6.28);for(let i=0;i<9;i++){const a=brF(i+(T*24|0))*6.283,z=6+brF(i*3+(T*24|0))*17;pointF(g,i&1?'#ffe28a':'#ff8a1e',e[0]+Math.cos(a)*z,e[1]+Math.sin(a)*z*.8-3,2)}})}
  // les paquets sortent de terre avec un petit rebond, et tremblent juste avant de sauter
  m.l.forEach((q,i)=>{if(i<m.i)return;const t=m.t-P.pose*(.5+.5*i/m.l.length);if(t<0)return;const u=Math.min(1,t/.16),reste=P.prep+i*P.pas-m.t,dx=reste<.3&&(T*50&1)?1:0,X=PX(q.x,q.y)+dx,Y=PY(q.x,q.y)-Math.round(Math.sin(u*PI)*11);
    empiler(PY(q.x,q.y)+3,()=>{if(neige_){for(const[c,r]of[['#22304a',9],['#dfeaf6',8],['#ffffff',5]]){g.fillStyle=c;g.beginPath();g.arc(X-(r<8?2:0),Y-6-(r<8?2:0),r,0,7);g.fill()}return}imgF(g,'botte',reste<.3?1:0,X,Y)})});
  if(neige_)return;
  // la terre jaillit en gerbe, et les casques volent
  for(const j of m.jets){const a=m.t-j.t,d=j.g>1.2?1.5:1.1;if(a<0||a>d)continue;const u=a/d,X=PX(j.x,j.y),Y=PY(j.x,j.y);
    if(a<.1)dessus.push(()=>eclatOr(g,X,Y-10,(46-a*170)*j.g,j.s));
    if(a<.34)empiler(-8e4,()=>{const r=(12+a*170)*j.g,n=r*4|0;for(let k=0;k<n;k++){const w=k/n*6.283;pointF(g,a<.14?'#ffffff':'#ffd45a',X+Math.cos(w)*r,Y+Math.sin(w)*r*.62,a<.2?3:2)}});
    empiler(Y+4,()=>{for(let i=0;i<34;i++){const s=hs(i,j.s+3)*2-1,q=hs(i,j.s+9),z=Math.sin(Math.min(1,u*(1+.1*q))*PI)*(30+hs(i,2)*96)*(1-Math.abs(s)*.35)*j.g;eclat(g,i%6===5?'pierre':i%4?'sol':'herbe',i,1.2+q*q*q*7*j.g,u*(5+q*9)*(i%2?1:-1)+i,X+s*(12+u*56)*j.g,Y-z-3)}})}
  casquesEv({restes:m.vols})}
// La fumée : une colonne de feu qui noircit en montant
function fumeeMeche(){const m=hero&&hero.meche;if(!m||mission.neige)return;for(const j of m.jets)if(!j.f){j.f=1;if(!enVue(j.x,j.y,90))continue;fuG.souffle(FXx(j.x,j.y),j.x,130*j.g,54);for(let q=0;q<4;q++)fumer('noire',j.x,j.y,{n:3,r:(8-q)*j.g,vy:-34-q*34*j.g,chaud:1.2-q*.12,vie:.95,etal:8},-6-q*12*j.g);fumer('terre',j.x,j.y,{n:4,r:6*j.g,vy:-18,vie:.7,etal:16},-2)}}
