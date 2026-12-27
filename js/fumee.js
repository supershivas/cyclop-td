'use strict';
// Le simulateur de fumée. Deux étages :
//  1. l'air : une grille grossière où l'on résout vraiment le mouvement d'un fluide (inertie, chaleur qui monte, tourbillons, pression) ;
//  2. les volutes : des boules portées par cet air, qui gonflent, refroidissent et s'effilochent, peintes en aplats cernés d'encre comme dans un manga.
// Il ne connaît que des pixels : la bataille, la carte, l'intro, les scènes et les cartes bonus en ont chacune un exemplaire. La simulation du jeu n'en sait rien.
// Par genre : du creux à la lumière, l'encre, l'opacité, la poussée (vers le haut), et la durée de vie en secondes
const GENRES_F={echap:[['#130b18','#21142a','#34203c','#553c5b'],'#0a0510',.92,1.1,4.2],noire:[['#1a141a','#2a222a','#41363e','#6e5e64'],'#0e080e',.86,1.15,4.6],grise:[['#4c424a','#736870','#9c9094','#cabfba'],'#231a22',.8,.8,2.6],blanche:[['#8c93b2','#b9c1d6','#dfe6f0','#ffffff'],'#3c3c60',.84,.9,2.2],terre:[['#4a3324','#705136','#9a744c','#c89e6c'],'#24160e',.74,.35,1.7],
 gaz:[['#57661a','#87972a','#b2c242','#dde97c'],'#2c340c',.7,-.05,2.4],soir:[['#1c0b2e','#33143e','#5c1c44','#b8432e'],'#12061e',1,.9,3.6],nuit:[['#181d32','#1f263f','#28304e','#343f62'],'#12162a',.9,.05,5],poudre:[['#8f6236','#c4965c','#ecca92','#fff4d4'],'#2c1610',1,.4,1.6],
 or:[['#8a3408','#e87a14','#ffc03a','#fff4c0'],'#3a1404',.95,.6,1.6],rose:[['#7a4a8a','#b478ac','#e4a8c4','#ffe0e4'],'#3a1c4a',.85,.3,3.2]};
// Les colonnes de l'écran-titre : seize teintes qui se suivent, de la flamme (colonne0) au noir (colonne15)
{const cles=[['#c8381a','#f47a22','#ffb23e','#ffe690','#4a0e14'],['#a02a1c','#d8521e','#f88a2c','#ffc25a','#420c16'],['#6c1a24','#a23222','#d4562a','#f08a3c','#320a18'],['#421230','#6a1e30','#963430','#c45632','#220818'],['#260c28','#3e1430','#5a1e34','#80303a','#140616'],['#160820','#220e26','#32142e','#4a1e36','#0a030e'],['#100618','#190a1e','#251026','#36182e','#08020c']],
  mel=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
  for(let n=0;n<16;n++){const u=n/15*(cles.length-1),i=Math.min(cles.length-2,u|0),c=cles[i].map((a,j)=>mel(a,cles[i+1][j],u-i));GENRES_F['colonne'+n]=[c.slice(0,4),c[4],1,1,3]}}
const CHAUD=[['#a01a10','#e8461a','#ffa22e','#fff0a0'],['#3c1012','#7c2014','#c4421a','#ff8c2e']];   // en feu, puis braise
const paletteF=(()=>{const h=(c,a)=>((Math.round(a*255)<<24)|(parseInt(c.slice(5,7),16)<<16)|(parseInt(c.slice(3,5),16)<<8)|parseInt(c.slice(1,3),16))>>>0,o={};let i=0;for(const k in GENRES_F){const[t,e,a]=GENRES_F[k];o[k]={i:i++,plein:[...CHAUD.map(l=>l.map(c=>h(c,.96))),t.map(c=>h(c,a)),t.map(c=>h(c,a*.62))],encre:[h(e,.96),h(e,.96),h(e,Math.min(1,a+.08)),h(e,a*.6)]}}return o})();
const genresF=Object.keys(GENRES_F);
// Un bruit doux qui se répète, 64 sur 64 : il troue les volutes et tire les bourgeons
const brume_=(()=>{const f=(i,j,m)=>{const v=Math.sin(((i%m)+m)%m*12.9898+((j%m)+m)%m*78.233+m)*43758.5453;return v-Math.floor(v)},o=new Float32Array(4096);let a=9,b=-9;for(let y=0;y<64;y++)for(let x=0;x<64;x++){let v=0;for(const[m,p]of[[8,.6],[16,.4]]){const u=x*m/64,w=y*m/64,i=u|0,j=w|0,s=u-i,t=w-j,S=s*s*(3-2*s),T=t*t*(3-2*t);v+=p*((f(i,j,m)*(1-S)+f(i+1,j,m)*S)*(1-T)+(f(i,j+1,m)*(1-S)+f(i+1,j+1,m)*S)*T)}o[y*64+x]=v;a=Math.min(a,v);b=Math.max(b,v)}return o.map(v=>(v-a)/(b-a))})();
class Fumee{
  constructor(w,h,{cell=8,max=340,vent=[6,0]}={}){this.w=w;this.h=h;this.c=cell;this.max=max;this.vent=vent;const a=this.gw=Math.ceil(w/cell)+2,b=this.gh=Math.ceil(h/cell)+2,n=a*b;for(const k of['u','v','u0','v0','p','d','ch'])this[k]=new Float32Array(n);this.l=[];this.reste=0;this.t=0;this.g=1;this.calme=0}
  al(){return(this.g=this.g*16807%2147483647)/2147483647}
  // Une bouffée : n volutes de rayon r. chaud : de 0 (froid) à 1 (en feu) ; vx, vy : l'élan donné à l'air autant qu'à la fumée ; etal : dispersion
  emettre(genre,x,y,{n=1,r=6,vx=0,vy=0,vie=1,chaud=0,etal=3}={}){const G=GENRES_F[genre];for(let i=0;i<n;i++){if(this.l.length>=this.max)this.l.shift();const a=this.al()*6.283,q=Math.sqrt(this.al())*etal;this.l.push({x:x+Math.cos(a)*q,y:y+Math.sin(a)*q*.7,r:r*(.7+this.al()*.6),g:genre,k:G[3],V:G[4]*vie*(.75+this.al()*.5),t:0,c:chaud*(.8+this.al()*.35),s:this.al(),vx:vx+(this.al()-.5)*6,vy:vy+(this.al()-.5)*6})}if(vx||vy)this.pousser(x,y,vx*.5,vy*.5,1.5);this.calme=0}
  pousser(x,y,vx,vy,R=2){const c=this.c,i0=Math.round(x/c),j0=Math.round(y/c);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const a=i0+i,b=j0+j;if(a<1||b<1||a>=this.gw-1||b>=this.gh-1)continue;const f=Math.exp(-(i*i+j*j)/R),k=b*this.gw+a;this.u[k]+=vx*f;this.v[k]+=vy*f}}
  // Le souffle d'une explosion : l'air part de tous les côtés et bouscule la fumée déjà là
  souffle(x,y,F,R){const c=this.c,m=Math.ceil(R/c);const i0=Math.round(x/c),j0=Math.round(y/c);for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){const a=i0+i,b=j0+j;if(a<1||b<1||a>=this.gw-1||b>=this.gh-1)continue;const dx=a*c-x,dy=b*c-y,l=Math.hypot(dx,dy)||1;if(l>R)continue;const f=F*(1-l/R)*Math.min(1,l/c),k=b*this.gw+a;this.u[k]+=dx/l*f;this.v[k]+=dy/l*f}
    for(const q of this.l){const dx=q.x-x,dy=q.y-y,l=Math.hypot(dx,dy)||1;if(l<R){const f=F*.7*(1-l/R);q.vx+=dx/l*f;q.vy+=dy/l*f}}}
  lire(t,x,y){const c=this.c,w=this.gw;x=Math.max(0,Math.min(w-1.001,x/c));y=Math.max(0,Math.min(this.gh-1.001,y/c));const i=x|0,j=y|0,a=x-i,b=y-j,k=j*w+i;return(t[k]*(1-a)+t[k+1]*a)*(1-b)+(t[k+w]*(1-a)+t[k+w+1]*a)*b}
  air(dt){const{gw:w,gh:h,c,u,v,u0,v0,p,d,ch}=this,[vx,vy]=this.vent,n=w*h;
    // la chaleur des volutes tire l'air vers le haut ; le vent le ramène doucement à lui
    ch.fill(0);for(const q of this.l){const i=q.x/c|0,j=q.y/c|0;if(i>0&&j>0&&i<w-1&&j<h-1)ch[j*w+i]+=q.k*(q.r/7)*(1+q.c*2.2)*(1-q.t/q.V*.6)}
    const f=Math.min(1,dt*.5);for(let k=0;k<n;k++){v[k]-=Math.min(5,ch[k])*46*dt;u[k]+=(vx-u[k])*f;v[k]+=(vy-v[k])*f}
    // tourbillons : on rend à l'air les remous que la grille efface
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;d[k]=(v[k+1]-v[k-1]-u[k+w]+u[k-w])*.5}
    for(let j=2;j<h-2;j++)for(let i=2;i<w-2;i++){const k=j*w+i,gx=Math.abs(d[k+1])-Math.abs(d[k-1]),gy=Math.abs(d[k+w])-Math.abs(d[k-w]),l=Math.sqrt(gx*gx+gy*gy)+.4,e=9*dt;u[k]+=e*gy/l*d[k];v[k]-=e*gx/l*d[k]}
    // pression : l'air ne se comprime pas, donc il tourne autour de ce qui monte
    p.fill(0);for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;d[k]=(u[k+1]-u[k-1]+v[k+w]-v[k-w])*.5}
    for(let q=0;q<9;q++)for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;p[k]+=1.55*((p[k-1]+p[k+1]+p[k-w]+p[k+w]-d[k])*.25-p[k])}
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;u[k]-=(p[k+1]-p[k-1])*.5;v[k]-=(p[k+w]-p[k-w])*.5}
    // chaque case va chercher sa vitesse là d'où vient son air
    u0.set(u);v0.set(v);const m=dt/c;for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;let x=i-u0[k]*m,y=j-v0[k]*m;x=x<0?0:x>w-1.01?w-1.01:x;y=y<0?0:y>h-1.01?h-1.01:y;const a=x|0,b=y|0,s=x-a,t=y-b,q=b*w+a;u[k]=((u0[q]*(1-s)+u0[q+1]*s)*(1-t)+(u0[q+w]*(1-s)+u0[q+w+1]*s)*t)*.992;v[k]=((v0[q]*(1-s)+v0[q+1]*s)*(1-t)+(v0[q+w]*(1-s)+v0[q+w+1]*s)*t)*.992}}
  pas(dt){this.reste=Math.min(.12,this.reste+dt);while(this.reste>=1/30){this.reste-=1/30;this.un(1/30)}}
  un(dt){if(!this.l.length){if(this.calme++>40)return}this.t+=dt;this.air(dt);const fr_=Math.exp(-dt*3.2);
    for(const q of this.l){q.t+=dt;q.c=Math.max(0,q.c-dt*(1.1+q.s*.7));q.vx*=fr_;q.vy*=fr_;const o=this.t*1.7+q.s*40;q.x+=(this.lire(this.u,q.x,q.y)+q.vx+Math.sin(o+q.y*.09)*4)*dt;q.y+=(this.lire(this.v,q.x,q.y)+q.vy-q.k*7+Math.cos(o*.8+q.x*.08)*3)*dt}
    this.l=this.l.filter(q=>q.t<q.V&&q.x>-40&&q.x<this.w+40&&q.y>-60&&q.y<this.h+40)}
  // Gonfle vite, tient, puis fond : jamais de disparition d'un coup
  rayon(q){const k=q.t/q.V;return q.r*(.45+.75*Math.min(1,q.t*3.2)+k*.55)*(k>.7?1-(k-.7)*.9:1)}
  peindre(g,ox,oy,w,h,alpha=1){if(!this.l.length)return;if(this.pw!==w||this.ph!==h){this.pw=w;this.ph=h;this.z=new Float32Array(w*h);this.n=new Uint16Array(w*h);this.cv=document.createElement('canvas');this.cv.width=w;this.cv.height=h;this.cx=this.cv.getContext('2d');this.im=this.cx.createImageData(w,h);this.o=new Uint32Array(this.im.data.buffer);this.b=[0,0,w,h]}
    const{z,n,o}=this,B=this.b;for(let y=B[1];y<B[3];y++){const k=y*w;z.fill(0,k+B[0],k+B[2]);o.fill(0,k+B[0],k+B[2])}let x0=w,y0=h,x1=0,y1=0;
    for(const q of this.l){const R=this.rayon(q),QX=q.x-ox,QY=q.y-oy;if(R<.8||QX<-R*1.6||QY<-R*1.6||QX>w+R*1.6||QY>h+R*1.6)continue;
      const age=q.t/q.V,us=age>.5?(age-.5)*2.1:0,et=q.c>.5?0:q.c>.16?1:2,code=genresF.indexOf(q.g)*16+et*4,tour=q.t*(q.s>.5?.9:-.9)+q.s*6.28,zb=10+q.s*R*.5+(1-age)*3,nx=q.s*911|0,ny=q.s*3571|0;
      // un cœur et six bourgeons qui roulent autour : c'est ce qui fait le chou-fleur, et non une pile de billes
      for(let L=0;L<7;L++){const h1=brume_[(L*97+nx)&4095],h2=brume_[(L*531+ny)&4095],an=tour*(1+h1*.6)+L*1.047,di=L?R*(.56+h1*.26):0,r=R*(L?.27+h2*.27:.68)*(L?1-us*h1*.9:1),X=QX+Math.cos(an)*di,Y=QY+Math.sin(an)*di*.92;if(r<.9)continue;
        const a=Math.max(0,X-r|0),b=Math.max(0,Y-r|0),c=Math.min(w-1,Math.ceil(X+r)),d=Math.min(h-1,Math.ceil(Y+r)),r2=r*r,zc=zb+(L?R*(.12+h2*.34):0);if(c<a||d<b)continue;
        if(a<x0)x0=a;if(b<y0)y0=b;if(c>x1)x1=c;if(d>y1)y1=d;for(let j=b;j<=d;j++){const dy=j-Y,m=r2-dy*dy;if(m<=0)continue;const co=q.d?code+Math.max(-q.d,Math.min(15-q.d,Math.round((QY-j)/R*2.6)))*16:code,e=Math.sqrt(m),i0=Math.max(a,Math.ceil(X-e)),i1=Math.min(c,Math.floor(X+e)),ly=((j-QY|0)*3+ny&63)<<6;for(let i=i0,k=j*w+i0;i<=i1;i++,k++){
          if(us>0&&brume_[ly|((i-QX|0)*3+nx&63)]<us*.92)continue;                       // en fin de vie, elle se troue et s'effiloche
          const dx=i-X,s=Math.sqrt(m-dx*dx),H=zc+s;if(H>z[k]){z[k]=H;const u=(dx*.62+(i-QX)*.38*r/R)/r,v=(dy*.62+(j-QY)*.38*r/R)/r,t=-u*.5-v*.78+s/r*.4;n[k]=co+(t>.74?3:t>.3?2:t>-.18?1:0)}}}}}
    if(x1<x0){this.b=[0,0,0,0];return}x0=Math.max(1,x0-1);y0=Math.max(1,y0-1);x1=Math.min(w-1,x1+2);y1=Math.min(h-1,y1+2);this.b=[x0,y0,x1,y1];
    for(let y=y0;y<y1;y++)for(let x=x0,k=y*w+x0;x<x1;x++,k++){const H=z[k];if(!H){const m=z[k-1]?k-1:z[k+1]?k+1:z[k-w]?k-w:z[k+w]?k+w:-1;if(m>=0){const c=n[m];o[k]=paletteF[genresF[c>>4]].encre[c>>2&3]}continue}
      const c=n[k],P=paletteF[genresF[c>>4]];let t=c&3;if(z[k-w]>H+2||z[k-1]>H+2.8||z[k+1]>H+2.8)t=t>1?t-1:0;o[k]=P.plein[c>>2&3][t];if(this.opaque)o[k]|=0xff000000}
    this.cx.putImageData(this.im,0,0,x0,y0,x1-x0,y1-y0);const al=g.globalAlpha;g.globalAlpha=al*alpha;g.drawImage(this.cv,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);g.globalAlpha=al}
  vider(){this.l.length=0;this.u.fill(0);this.v.fill(0)}
}
