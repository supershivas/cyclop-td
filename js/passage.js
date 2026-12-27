'use strict';
// Le passage de l'illustration au champ de bataille. L'illustration est figée sur #passage, la bataille vit déjà dessous : chaque passage troue l'image à sa façon.
const PASSAGES={mur:1.6,canon:1.45,sabre:1.15,plongee:1.35};
let passage=null;
const PAR_PASSAGE='sabre',tonP=()=>mission.neige||blanche()?'blanche':fr().sombre||mission.usine?'noire':'poudre';
const lisse=k=>k*k*(3-2*k),part=(t,a,b)=>clamp((t-a)/(b-a),0,1);
function passer(genre){const s=$('intro');if(!sec||!s.width||!PASSAGES[genre])return;const c=$('passage'),w=c.width=s.width,h=c.height=s.height,A=document.createElement('canvas');A.width=w;A.height=h;A.getContext('2d').drawImage(s,0,0);
  passage={genre,t:0,w,h,A,x:c.getContext('2d'),f:new Fumee(w,h,{max:900}),ton:tonP()};passage.f.opaque=1;passage.x.imageSmoothingEnabled=false;c.hidden=false;scene.classList.add('passe_');PREPARE[genre]?.(passage);animerPassage(0)}
function animerPassage(dt){const p=passage;if(!p)return;p.t+=Math.min(dt,.05);const d=PASSAGES[p.genre];if(p.t>=d){passage=null;$('passage').hidden=true;cv.style.transform='';scene.classList.remove('passe_');return}
  p.x.setTransform(1,0,0,1,0,0);p.x.globalAlpha=1;p.x.globalCompositeOperation='source-over';p.x.clearRect(0,0,p.w,p.h);PEINDRE_P[p.genre](p,p.x,p.t,p.t/d)}
// Une grosse volute placée à la main : age de 0 (pleine) à 1 (dissoute)
const grosse=(p,g,x,y,r,s,age,c=0,tour=0)=>p.f.l.push({x,y,r:r/1.3,g,k:1,V:1000,t:1000*age+tour,c,s,vx:0,vy:0});
// Un masque au pixel près, sans bord flou
function masque(w,h,dans){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),u=new Uint32Array(im.data.buffer);for(let j=0;j<h;j++)for(let i=0;i<w;i++)u[j*w+i]=dans(i,j);x.putImageData(im,0,0);return c}
const PREPARE={
  sabre(p){const{w,h}=p,a=-.42,n=[Math.sin(a),Math.cos(a)],D=(i,j)=>-(i-w*.5)*n[0]+(j-h*.5)*n[1]+Math.sin(i*.09)*.7,ink=hex('#140a18'),or=hex('#fff2c8');p.n=[-n[0],n[1]];p.l_=[n[1],n[0]];
    p.moities=[-1,1].map(s=>{const m=masque(w,h,(i,j)=>{const d=D(i,j)*s;return d>=0?ink:0}),b=masque(w,h,(i,j)=>{const d=D(i,j)*s;return d>=0&&d<3?ink:d>=3&&d<8?or:d>=8&&d<10?ink:0}),x=m.getContext('2d');x.globalCompositeOperation='source-in';x.drawImage(p.A,0,0);x.globalCompositeOperation='source-over';x.drawImage(b,0,0);return m})},
  canon(p){const{w,h}=p;p.an=new Float32Array(w*h);p.ra=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=i-w*.5,Y=(j-h*.54)*1.12;p.an[j*w+i]=Math.atan2(Y,X);p.ra[j*w+i]=Math.hypot(X,Y)}p.B=document.createElement('canvas');p.B.width=w;p.B.height=h;p.bx=p.B.getContext('2d');p.im=p.bx.createImageData(w,h);p.u=new Uint32Array(p.im.data.buffer);
    p.pi=Array.from({length:128},(_,i)=>{const k=i%2;return(k?.62:1)*(.82+brF(i*7)*.42)})}};
// Rayon d'une étoile d'impact à 32 pointes inégales
const pointe=(p,a,n)=>{const q=(a/6.2832+1)%1*n*2,i=q|0,f=q-i;return p.pi[i%(n*2)]*(1-f)+p.pi[(i+1)%(n*2)]*f};
const PEINDRE_P={
  // 1. Un mur de fumée déboule du côté ennemi et avale l'image ; la bataille est derrière
  mur(p,x,t,k){const{w,h}=p,e=k*k*.35+k*.65,L=w*.6,front=w*1.14-(w*1.34+L)*e,pas_=40;p.f.l=[];
    x.drawImage(p.A,0,0);const bord=j=>front+Math.sin(j*.035+1)*16+Math.sin(j*.083)*7;x.globalCompositeOperation='destination-out';x.fillStyle='#000';for(let j=0;j<h;j++){const b=bord(j)+18|0;if(b<w)x.fillRect(Math.max(0,b),j,w,1)}x.globalCompositeOperation='source-over';
    x.fillStyle=GENRES_F[p.ton][0][1];for(let j=0;j<h;j++){const b=bord(j)+16|0;x.fillRect(b,j,L*.55|0,1)}
    for(let c=0,X=0;X<L;c++,X+=pas_)for(let r=-1;r*pas_<h+40;r++){const s=brF(c*31+r*7+3),y=(r+.5*(c&1))*pas_+(s-.5)*16,u=X/L,av=c<2?1.25:1;grosse(p,p.ton,bord(y)+X+(brF(c+r*13)-.5)*20+18,y-Math.sin(t*3+s*6)*4,(34+s*24)*av*(u<.55?1:Math.max(.05,1-(u-.55)*2.1)*(.6+s*.6)),s*.7+(c<1?.5:0),.3,0,t*1.6)}
    p.f.peindre(x,0,0,w,h)},
  // 2. Un obus éclate sur l'image : étoile d'impact, puis un anneau de feu qui s'ouvre sur la bataille
  canon(p,x,t){const{w,h,u,ra,an}=p,M=Math.hypot(w,h)*.62,a=part(t,0,.2),b=part(t,.17,1.3),R=M*1.7*a*a+6,o=b>0?M*1.35*(1-(1-b)**1.75):0,sec_=t<.17?Math.round(Math.sin(t*90)*3):0;x.drawImage(p.A,sec_,0);
    const C=[hex('#140a18'),hex('#d8301e'),hex('#ff8a2a'),hex('#ffd04a'),hex('#fffbe8')];
    for(let i=0;i<u.length;i++){const q=pointe(p,an[i],22),r=ra[i],E=R*q,T_=o*(.75+pointe(p,an[i]+.3,13)*.35);if(o&&r<T_){u[i]=1;continue}u[i]=r>E?0:r>E-4?C[0]:r>E*.86-3?C[1]:r>E*.68?C[2]:r>E*.46?C[3]:C[4]}
    if(o){for(let i=0;i<u.length;i++)if(u[i]===1)u[i]=0;p.bx.putImageData(p.im,0,0);x.clearRect(0,0,w,h);if(a<1)x.drawImage(p.A,0,0);x.drawImage(p.B,0,0)}else{p.bx.putImageData(p.im,0,0);x.drawImage(p.B,0,0)}
    if(b>0){p.f.l=[];const N=34;for(let i=0;i<N*2;i++){const an_=i/N*3.1416+brF(i)*.12,ex=i%2,d=o*(.98+ex*.22)+8+brF(i*3)*12;if(d>M*1.3)continue;grosse(p,'noire',w*.5+Math.cos(an_)*d,h*.54+Math.sin(an_)*d*.9,24+brF(i*5)*16+b*16,brF(i*9),.3,Math.max(0,1.2-b*1.9+ex*.3),b*2)}p.f.peindre(x,0,0,w,h)}},
  // 3. Un coup de sabre : un éclair, l'image se fend en deux et les moitiés glissent
  sabre(p,x,t){const{w,h}=p,a=part(t,.06,.2),b=part(t,.36,1.12),e=b*b*(1.6-.6*b),[nx,ny]=p.n,[lx,ly]=p.l_,g=t<.36?part(t,.16,.2)*3:3+e*h*1.05;
    if(t<.16)x.drawImage(p.A,0,0);else[-1,1].forEach((s,i)=>x.drawImage(p.moities[i],Math.round(nx*s*g+lx*s*e*w*.22),Math.round(ny*s*g+ly*s*e*w*.22)));
    if(a>0&&t<.5){const Lg=w*.72,c=1-part(t,.3,.5),q0=-Lg+Lg*2*part(t,.2,.42),q1=-Lg+Lg*2*a;for(const[v,cl]of[[11,'#140a18'],[8,'#ffc83c'],[5,'#ffffff']]){x.fillStyle=cl;for(let q=q0;q<q1;q+=1){const u=(q+Lg)/(2*Lg),r=v*c*Math.sin(Math.min(1,u*1.04)*Math.PI)**.6;if(r>.6)x.fillRect(Math.round(w*.5+lx*q)-1,Math.round(h*.5+ly*q-r),2,Math.round(r*2))}}}
    if(t>.3&&t<.85){const k=part(t,.3,.85);for(let i=0;i<46;i++){const s=i%2?1:-1,q=(brF(i)-.5)*w*1.1,d=k*(14+brF(i*3)*60),r=Math.round((1-k)*(2+brF(i*5)*3));if(r<1)continue;const X=w*.5+lx*(q+s*d*.7)+nx*s*d|0,Y=h*.5+ly*(q+s*d*.7)+ny*s*d+k*k*22|0;x.fillStyle='#140a18';x.fillRect(X-1,Y-1,r+2,r+2);x.fillStyle=i%3?'#ffd04a':'#ffffff';x.fillRect(X,Y,r,r)}}},
  // 4. La plongée : la caméra quitte l'horizon et bascule vers le sol
  plongee(p,x,t){const{w,h}=p,k=part(t,.05,1.22),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2,v=Math.sin(k*Math.PI),y=-Math.round(e*(h+70));cv.style.transform='translateY('+((1-e)*46).toFixed(2)+'%)';
    x.drawImage(p.A,0,y);const s=y+h;x.fillStyle=GENRES_F[p.ton][0][0];if(s<h)x.fillRect(0,s,w,26);
    if(v>.6)for(let i=0;i<22;i++){const X=brF(i*3)*w|0,l=(20+brF(i)*70)*v,Y=((brF(i*7)-e*2.4)%1+1)%1*(h+80)-40;if(Y<s-20){x.fillStyle=i%3?'#fff2c8':'#140a18';x.fillRect(X,Y|0,2,l|0)}}
    p.f.l=[];const n=Math.ceil(w/24)+2;for(let r=0;r<3;r++)for(let i=0;i<n;i++){const q=brF(i*5+r*17);grosse(p,p.ton,i*24+(r&1)*12+(q-.5)*12,s+[2,22,42][r]+(q-.5)*12,[31,30,20][r]+q*14,q*.6+(r===0?.35:0),.3,0,t*1.5)}p.f.peindre(x,0,0,w,h)}};
