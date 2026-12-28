'use strict';
// Le passage de l'illustration au champ de bataille. L'illustration est figée sur #passage, la bataille vit déjà dessous : elle est trouée par l'explosion. Choix de Jérôme parmi quatre essais (mur de fumée, canon, sabre, plongée). À la trêve, c'est une boule de neige.
const PASSAGES={canon:1.45};
let passage=null;
const tonP=()=>mission.neige||blanche()?'blanche':fr().sombre||mission.usine?'noire':'poudre';
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1);
function passer(genre){const s=$('intro');if(!sec||!s.width||!PASSAGES[genre])return;const c=$('passage'),w=c.width=s.width,h=c.height=s.height,A=document.createElement('canvas');A.width=w;A.height=h;A.getContext('2d').drawImage(s,0,0);
  passage={genre,t:0,w,h,A,x:c.getContext('2d'),f:new Fumee(w,h,{max:900}),ton:tonP()};passage.f.opaque=1;passage.x.imageSmoothingEnabled=false;c.hidden=false;scene.classList.add('passe_');S.percee(mission.neige);PREPARE[genre]?.(passage);animerPassage(0)}
function animerPassage(dt){const p=passage;if(!p)return;p.t+=dt;const d=PASSAGES[p.genre];if(p.t>=d)return finirPassage();
  p.x.setTransform(1,0,0,1,0,0);p.x.globalAlpha=1;p.x.globalCompositeOperation='source-over';p.x.clearRect(0,0,p.w,p.h);PEINDRE_P[p.genre](p,p.x,p.t,p.t/d)}
function finirPassage(){if(!passage)return;passage=null;$('passage').hidden=true;scene.classList.remove('passe_')}
// Une grosse volute placée à la main : age de 0 (pleine) à 1 (dissoute)
const grosse=(p,g,x,y,r,s,age,c=0,tour=0)=>p.f.l.push({x,y,r:r/1.3,g,k:1,V:1000,t:1000*age+tour,c,s,vx:0,vy:0});
// Le moteur ne peint pas le tout premier rang : on déborde de deux pixels
const fumerP=(p,x)=>{x.save();x.translate(-2,-2);p.f.peindre(x,-2,-2,p.w+4,p.h+4);x.restore()};
const PREPARE={
  canon(p){const{w,h}=p;p.an=new Float32Array(w*h);p.ra=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=i-w*.5,Y=(j-h*.54)*1.12;p.an[j*w+i]=Math.atan2(Y,X);p.ra[j*w+i]=Math.hypot(X,Y)}p.B=document.createElement('canvas');p.B.width=w;p.B.height=h;p.bx=p.B.getContext('2d');p.im=p.bx.createImageData(w,h);p.u=new Uint32Array(p.im.data.buffer);
    p.pi=Array.from({length:128},(_,i)=>{const k=i%2;return(k?.62:1)*(.82+brF(i*7)*.42)})}};
// Rayon d'une étoile d'impact à 32 pointes inégales
const pointe=(p,a,n)=>{const q=(a/6.2832+1)%1*n*2,i=q|0,f=q-i;return p.pi[i%(n*2)]*(1-f)+p.pi[(i+1)%(n*2)]*f};
const PEINDRE_P={
  // Un obus éclate sur l'image : étoile d'impact, puis un anneau de feu qui s'ouvre sur la bataille
  canon(p,x,t){const{w,h,u,ra,an}=p,M=Math.hypot(w,h)*.62,a=part(t,0,.2),b=part(t,.17,1.3),R=M*1.7*a*a+6,o=b>0?M*1.35*(1-(1-b)**1.75):0,sec_=t<.17?Math.round(Math.sin(t*90)*3):0;x.drawImage(p.A,sec_,0);
    const nei=mission.neige,C=(nei?['#22265a','#6a7cc8','#a8bcec','#dce6fa','#ffffff']:['#140a18','#d8301e','#ff8a2a','#ffd04a','#fffbe8']).map(hex);
    for(let i=0;i<u.length;i++){const q=pointe(p,an[i],22),r=ra[i],E=R*q,T_=o*(.75+pointe(p,an[i]+.3,13)*.35);if(o&&r<T_){u[i]=1;continue}u[i]=r>E?0:r>E-4?C[0]:r>E*.86-3?C[1]:r>E*.68?C[2]:r>E*.46?C[3]:C[4]}
    if(o){for(let i=0;i<u.length;i++)if(u[i]===1)u[i]=0;p.bx.putImageData(p.im,0,0);x.clearRect(0,0,w,h);if(a<1)x.drawImage(p.A,0,0);x.drawImage(p.B,0,0)}else{p.bx.putImageData(p.im,0,0);x.drawImage(p.B,0,0)}
    if(b>0){p.f.l=[];const N=34;for(let i=0;i<N*2;i++){const an_=i/N*3.1416+brF(i)*.12,ex=i%2,d=o*(.98+ex*.22)+8+brF(i*3)*12;if(d>M*1.3)continue;grosse(p,nei?'blanche':'noire',w*.5+Math.cos(an_)*d,h*.54+Math.sin(an_)*d*.9,24+brF(i*5)*16+b*16,brF(i*9),.3,nei?0:Math.max(0,1.2-b*1.9+ex*.3),b*2)}fumerP(p,x)}}};
