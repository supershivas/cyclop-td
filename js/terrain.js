// Terrain : un relief au pixel près. Tout (cratères, murs, troncs, trous creusés) vit dans H,
// et la ligne de vue se calcule sur ce même relief.
// Le terrain est plus large que le champ de bataille : on se bat entre X0 et X1, le reste est du vrai paysage pour les grands écrans.
const OX=144,W=416+2*OX,X0=OX,X1=W-OX,HT=1008,CS=4,CW=W/CS,CHh=HT/CS;
const BOUE=0,HERBE=1,PIERRE=2,BOIS=3,GRAVATS=4,BRULE=5,ECORCE=6,NEIGE=7,TERRE=8;
let neige=0,gel=false;                 // manteau de neige (0 à 1) et eau gelée
let H=new Float32Array(W*HT),M=new Uint8Array(W*HT),N=new Float32Array(W*HT);
let ch=new Float32Array(CW*CHh),wat=new Float32Array(CW*CHh),mud=new Float32Array(CW*CHh),vu=new Float32Array(CW*CHh);
let nappe=-1.15;                      // nappe phréatique : elle monte avec la pluie
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const hex=h=>{const n=parseInt(h.slice(1),16);return (255<<24)|((n&255)<<16)|(n&0xff00)|(n>>16)};
const YF=HT-140,BAS=YF-34;              // tranchée française, limite sud des tirs
let nappeMax=-.55;
const RAMP=ATLAS.matieres.map(m=>m[1].map(hex)),EAU=ATLAS.eau.map(hex);
const sol=document.createElement('canvas');sol.width=HT;sol.height=W;const sg=sol.getContext('2d');
// Tout le hasard passe par une graine (conventions, section 10)
let graine=(Date.now()^0x5bd1e995)>>>0;
const alea=()=>{graine=(graine+0x6d2b79f5)>>>0;let t=graine;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const rnd=(a=1,b)=>b===undefined?alea()*a:a+alea()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<HT;
const hAt=(x,y)=>H[clamp(y|0,0,HT-1)*W+clamp(x|0,0,W-1)];
const mAt=(x,y)=>M[clamp(y|0,0,HT-1)*W+clamp(x|0,0,W-1)];
const cAt=(x,y)=>clamp(y>>2,0,CHh-1)*CW+clamp(x>>2,0,CW-1);
const surf=c=>wat[c]>.04?ch[c]+wat[c]:-9;
const eauAt=(x,y)=>gel?0:Math.max(0,surf(cAt(x,y))-hAt(x,y));   // profondeur d'eau

function bruit(){                      // bruit de valeur, 3 octaves
  N.fill(0);
  for(const [p,a] of [[46,.5],[17,.3],[5,.2]]){
    const gw=Math.ceil(W/p)+2,gh=Math.ceil(HT/p)+2,g=Float32Array.from({length:gw*gh},()=>alea()*2-1);
    for(let y=0;y<HT;y++){const gy=y/p|0;let fy=y/p-gy;fy=fy*fy*(3-2*fy);
      for(let x=0;x<W;x++){const gx=x/p|0;let fx=x/p-gx;fx=fx*fx*(3-2*fx);const i=gy*gw+gx;
        N[y*W+x]+=a*((g[i]*(1-fx)+g[i+1]*fx)*(1-fy)+(g[i+gw]*(1-fx)+g[i+gw+1]*fx)*fy)}}}
}
const sales=new Set();                 // blocs de 16 px à redessiner
function salir(x0,y0,x1,y1){
  x0=clamp(x0-2,0,W-1);y0=clamp(y0-2,0,HT-1);x1=clamp(x1+2,0,W-1);y1=clamp(y1+2,0,HT-1);
  for(let by=y0>>4;by<=y1>>4;by++)for(let bx=x0>>4;bx<=x1>>4;bx++)sales.add(by*64+bx);
}
function moyennes(x0,y0,x1,y1){        // hauteur moyenne par case de 4 px, pour l'eau
  x0=clamp(x0>>2,0,CW-1);y0=clamp(y0>>2,0,CHh-1);x1=clamp(x1>>2,0,CW-1);y1=clamp(y1>>2,0,CHh-1);
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){let s=0;
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)s+=H[(cy*4+j)*W+cx*4+i];
    ch[cy*CW+cx]=s/16}
}
let fluxSale=true;                     // le relief a changé : les chemins sont à recalculer
function touche(x0,y0,x1,y1){fluxSale=true;moyennes(x0|0,y0|0,x1|0,y1|0);salir(x0|0,y0|0,x1|0,y1|0)}

// Le monde se calcule nord en haut ; l'écran le montre couché : le nord (l'ennemi) est à droite.
// Un point (x,y) du monde s'affiche en (HT-1-y, x) : la lumière, en haut à gauche de l'écran, vient donc du sud-ouest du monde.
// L'habit des tranchées (dessin seul, demande de Jérôme) : caillebotis au fond, parois clayonnées tenues par des piquets, niches, et un bourrelet de mottes que l'herbe reprend.
// Une fois pour toutes, chaque pixel connaît sa distance au milieu (d), son abscisse le long de la tranchée (s) et son côté (signe de d : négatif, vers l'ennemi).
const trD=[],HAB=20;
function habitTranchee(y0,amp){const h=amp+HAB*2,D=new Float32Array(W*h).fill(99),A_=new Float32Array(W*h),pts=[];for(let x=-56,i=0;x<=W+56;x+=56,i++){const y=i%2?amp:0;pts.push([x+4,y],[x+52,y])}let s=0;
  for(let i=0;i<pts.length-1;i++){const[ax,ay]=pts[i],[bx,by]=pts[i+1],dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy);for(let y=0;y<h;y++)for(let x=Math.max(0,ax-HAB|0);x<Math.min(W,bx+HAB);x++){const t=clamp(((x-ax)*dx+(y-HAB-ay)*dy)/(l*l),0,1),u=x-ax-t*dx,v=y-HAB-ay-t*dy,d=Math.hypot(u,v),k=y*W+x;if(d<Math.abs(D[k])){D[k]=dx*v-dy*u<0?-d-.001:d;A_[k]=s+t*l}}s+=l}
  return{y0:y0-HAB,y1:y0-HAB+h,D,A:A_}}
function peindre(x0,y0,w,h){
  if(!trD.length)trD.push(habitTranchee(YF,14),habitTranchee(24,10));const rude=!!fr().uni14,trs=trD.filter(t=>y0<t.y1&&y0+h>t.y0);
  w=Math.min(w,W-x0);h=Math.min(h,HT-y0);if(w<=0||h<=0)return;
  const im=sg.createImageData(h,w),d=new Uint32Array(im.data.buffer);
  for(let j=0;j<h;j++){const y=y0+j,cy=y>>2,ny=clamp(cy+((y&3)>1?1:-1),0,CHh-1);
    for(let i=0;i<w;i++){const x=x0+i,k=y*W+x,hh=H[k],b=B4[(y&3)*4+(x&3)],n=N[k];
      const cx=x>>2,nx=clamp(cx+((x&3)>1?1:-1),0,CW-1);
      const s=Math.max(surf(cy*CW+cx),surf(cy*CW+nx),surf(ny*CW+cx));
      const dep=s-hh;
      if(dep>.03){let v=dep<.1?4.3:3.4-dep*3.2;v+=n*1.6+b*.9;
        const up=x>0?s-H[k-1]:1;if(up<=.03)v-=1.6;       // ombre de berge
        d[i*h+h-1-j]=gel?RAMP[NEIGE][clamp(Math.floor(v+.6),0,5)]:EAU[clamp(Math.floor(v),0,5)];continue}
      const a=H[Math.max(y-1,0)*W+Math.min(x+1,W-1)],c=H[Math.min(y+1,HT-1)*W+Math.max(x-1,0)];
      let v=3.1+clamp((a-c)*3.4,-2.6,2.6)+clamp(hh,-1.6,1.2)*.75+n*.95+b*.95,m=M[k];
      {const o=y<HT-3&&x>3?H[k+3*W-3]-hh:0,o2=y<HT-7&&x>7?H[k+7*W-7]-hh:0;if(o>.55||o2>1.15)v-=1.5}     // ombre portée, soleil au nord-ouest
      const gr=(x*73856093^y*19349663)>>>0;if(m!==BOIS&&m!==PIERRE){if(gr%61===0)v+=1.5;else if(gr%47===0)v-=1.3}
      if(m===BOIS){if(x%6===0)v-=1.5;else if(x%6===1)v+=.5}
      else if(m===PIERRE){if(y%4===0||(x+((y>>2)&1)*3)%6===0)v-=1.3}
      else if(m===GRAVATS)v+=((x*7+y*13)%11<3?1.3:-.3);
      else if(m===TERRE&&x>5&&y>5&&x<W-6&&y<HT-6){v-=clamp((a-c)*3.4,-2.6,2.6)*.55;v+=clamp((hh-(H[k-5]+H[k+5]+H[k-5*W]+H[k+5*W])*.25)*6,-2.8,1)}   // un coup de bêche est sombre au fond, quel que soit son sens
      else if(m===HERBE){if((x*5+y*3+(n*9|0))%7===0)v+=1.1}
      else if(m===BOUE&&mud[cy*CW+cx]>.55&&n>.16&&n<.24)v+=1.8;   // reflets de boue
      let fond=0;for(const t of trs)if(y>=t.y0&&y<t.y1){const q=(y-t.y0)*W+x,d=t.D[q],e=Math.abs(d),s=t.A[q]|0;if(e>17||m!==BOIS&&m!==BOUE)continue;const c_=gr%7;
        if(e<8.5&&hh<.3){fond=1;const niche=d>0&&(s+30)%118;
          if(e<4.3){if(rude&&s%74>30){m=TERRE;v=1.7+n*2+(c_?0:1.2)}else{m=BOIS;v=s%4===0?.6:3.7+((s>>2)*7%5)*.28+n*.6-(e>3.3?1.3:0)+(e<1?.4:0);if(s%4===2&&e>2.2&&e<3.2)v-=1.4}}
          else if(niche>40&&niche<54&&e>4.6){m=BOIS;v=niche<42||niche>51?4.6:e>7.4?4:0}                                    // une niche, avec son linteau
          else{m=rude?ECORCE:BOIS;const p=s%11;v=(d<0?3.1:1.5)+((((e-4.3)*1.15|0)+(s/11|0))&1?.55:-.75)+n*.5;if(p<2)v=p?1.1:d<0?5:3.6;if(e<5.1)v-=1.4;if(e>7.8)v+=d<0?1.3:.3}}
        else if(e>=8.5){const k_=clamp(y+(d<0?-13:13),0,HT-1)*W+x,m2=M[k_],g_=((x>>1)*37^(y>>1)*91)%9/9;if(e>10.5+g_*6+n*5&&m2!==BOIS){m=m2;v+=.2+(m2===HERBE&&(x*5+y*3)%7===0?1.1:0)}else{m=TERRE;v+=g_*1.7-.9+(e<9.6?-1.1:0)}}}
      if(!fond&&neige>.02&&m!==BRULE&&(m!==TERRE||trs.length)&&!(m===GRAVATS&&dV[k]<LARGE&&voies)&&n*.7+.5+b*.3-Math.abs(a-c)*.35<neige*1.25-.12){v+=1.3;m=NEIGE}
      d[i*h+h-1-j]=RAMP[m][clamp(Math.floor(v),0,6)]}}
  sg.putImageData(im,HT-y0-h,x0);if(typeof monterMurs==='function')monterMurs(x0,y0,w,h,d);
}
function repeindre(max){
  const hy=HT-cam.x,gx=Math.max(0,cam.y);
  for(let by=Math.max(0,hy-vw)>>4;by<=hy>>4&&max>0;by++)for(let bx=gx>>4;bx<=(cam.y+vh)>>4&&bx<W>>4;bx++){const b=by*64+bx;if(sales.delete(b)){peindre(bx<<4,by<<4,16,16);max--}}   // d'abord ce qu'on voit
  if(max>0)for(const b of sales){sales.delete(b);peindre((b&63)<<4,(b>>6)<<4,16,16);if(--max<=0)break}}

let quart=0;
function eauTick(){                    // les creux se remplissent, l'eau s'écoule vers le plus bas
  nappe=Math.min(nappeMax,nappe+.00011);const y0=quart*(CHh>>2)|0,y1=quart===3?CHh:y0+(CHh>>2);quart=(quart+1)&3;
  for(let y=y0;y<y1;y++)for(let x=0;x<CW;x++){const c=y*CW+x,s=ch[c]+wat[c];
    if(s<nappe)wat[c]+=Math.min(.006,nappe-s);else if(wat[c]>0&&!fr().mares)wat[c]=Math.max(0,wat[c]-.0012);
    if(wat[c]>.004){let w0=wat[c];
      for(const q of [x>0?c-1:-1,x<CW-1?c+1:-1,y>0?c-CW:-1,y<CHh-1?c+CW:-1]){if(q<0)continue;
        const f=ch[c]+w0-ch[q]-wat[q];if(f>.01){const m=Math.min(w0,f*.22);w0-=m;wat[q]+=m}}
      wat[c]=w0}
    const n=surf(c);if(Math.abs(n-vu[c])>.06){vu[c]=n;sales.add((y>>2)*64+(x>>2))}}
}

// Les trous d'obus (demande de Jérôme : réalistes et organiques). Chacun garde sa place, son rayon et son contour `ph`, pour que les suivants composent avec lui.
let trous_=[];
const TROU={max:32,meme:.62,pres:1.28,lien:.42,frein:.84,abri:.012};   // frein : au pire, ce qu'il reste de vitesse dans un trou d'obus ; abri : chance par seconde de s'y coucher
const troue=new Uint8Array(CW*CHh);   // les cases criblées, déduites de trous_
function cribler(n){const e=n.R*1.6;for(let j=Math.max(0,n.y-e>>2);j<=Math.min(CHh-1,n.y+e>>2);j++)for(let i=Math.max(0,n.x-e>>2);i<=Math.min(CW-1,n.x+e>>2);i++)if(Math.hypot(i*4+2-n.x,j*4+2-n.y)<e)troue[j*CW+i]=1}
const trouer=()=>{troue.fill(0);trous_.forEach(cribler)};
// Le contour : jamais un rond. Un obus tombe en biais, la terre cède par paquets
const contour=(a,ph)=>1+.1*Math.sin(2*a+ph*1.7)+.08*Math.sin(3*a+ph)+.055*Math.sin(5*a-ph)+.035*Math.sin(8*a+ph*3);
const fondre=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k*.25};
// Au même endroit, les volumes de terre s'additionnent : le rayon suit la racine cubique (deux obus de 11 font un trou de 14, huit un trou de 22). Le centre glisse vers le dernier impact.
// À côté, les deux trous gardent leur place et leurs contours se fondent : la cloison s'effondre, le bourrelet disparaît entre eux et n'entoure plus que l'ensemble.
function bombarder(x,y,R){
  let c=null,m=1;for(const t of trous_){const q=Math.hypot(t.x-x,t.y-y)/(t.R*TROU.meme+R*.15);if(q<m){m=q;c=t}}
  const n={x,y,R,ph:rnd(6)};let prof=.3+R*.04;
  if(c){const v=R**3,w=c.R**3,k=v/(v+w);n.x=c.x+(x-c.x)*k;n.y=c.y+(y-c.y)*k;n.R=Math.max(c.R,Math.min(TROU.max,Math.cbrt(v+w*(1-m*m*.3))));n.ph=c.ph+k*.5;prof=.14+R*.028;trous_.splice(trous_.indexOf(c),1)}
  const L=trous_.filter(t=>Math.hypot(t.x-n.x,t.y-n.y)<(t.R+n.R)*TROU.pres);trous_.push(n);
  creuser_(n,L,prof);if(c||L.length)trainees(n)}
function creuser_(n,L,prof){cribler(n);
  const e=n.R*1.75;const x0=n.x-e|0,x1=Math.ceil(n.x+e),y0=n.y-e|0,y1=Math.ceil(n.y+e);
  const dans=(t,i,j)=>Math.hypot(i-t.x,j-t.y)/(t.R*contour(Math.atan2(j-t.y,i-t.x),t.ph));
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){if(!inb(i,j))continue;const k=j*W+i,g_=N[k]*.05,q0=dans(n,i,j)+g_;if(q0>=1.75)continue;let q=q0;for(const t of L)if(Math.hypot(i-t.x,j-t.y)<(q+TROU.lien+.1)*t.R*1.28)q=fondre(q,dans(t,i,j)+g_,TROU.lien);
    if(M[k]===PIERRE&&H[k]>.7&&q0<1.45){H[k]=rnd(.1,.45);M[k]=GRAVATS}
    if(q<1){if(q0>=1&&q>q0-.004)continue;                              // le trou voisin, loin de nous : on n'y touche pas
      const v=Math.min(H[k],.6)-(q0<1?prof*(1-q0*q0):0);H[k]=Math.max(-2,Math.min(v,.34-(1-q)*(L.length?3.4:0)));if(M[k]!==PIERRE)M[k]=q<.45&&N[k]>-.2?BRULE:BOUE}
    else if(q0<1.55){H[k]=Math.min(H[k]+.34*(1-(q-1)/.55)*(1+N[k]),2.1);if(M[k]!==PIERRE&&M[k]!==GRAVATS&&M[k]!==TERRE&&(q<1.25||N[k]>.1))M[k]=BOUE}}
  for(let j=y0>>2;j<=y1>>2;j++)for(let i=x0>>2;i<=x1>>2;i++)if(i>=0&&j>=0&&i<CW&&j<CHh){const r=Math.hypot(i*4-n.x,j*4-n.y),c=j*CW+i;if(r<n.R*1.6)mud[c]=Math.min(1,mud[c]+.35);if(r<n.R*.8)wat[c]*=.35}
  touche(x0,y0,x1,y1)}
// La terre retombe plus loin, en traînées
function trainees(n){const r=n.R;for(let i=0;i<9;i++){const a=rnd(6.28),d=r*rnd(1.45,2.1),l=r*rnd(.12,.3),ca=Math.cos(a),sa=Math.sin(a);for(let j=0;j<l;j+=.7){const X=n.x+ca*(d+j)|0,Y=n.y+sa*(d+j)|0;if(!inb(X,Y))continue;const p=Y*W+X;if(M[p]!==PIERRE&&M[p]!==TERRE&&H[p]>-.3){M[p]=BOUE;H[p]=Math.min(2.1,H[p]+.07)}}}const e=Math.ceil(r*2.5);touche(n.x-e|0,n.y-e|0,n.x+e|0,n.y+e|0)}
// Les trous du relief de départ
function cratere(x,y,R,prof){const n={x,y,R,ph:rnd(6)};trous_.push(n);creuser_(n,[],prof)}
function tronc(x,y,a,L,ep,mat){        // un arbre couché devient du relief : abri, pont
  const ca=Math.cos(a),sa=Math.sin(a),x2=x+ca*L,y2=y+sa*L,h1=hAt(x,y),h2=hAt(x2,y2);
  const seg=(ax,ay,bx,by,e,z)=>{const x0=Math.min(ax,bx)-e|0,x1=Math.max(ax,bx)+e+1|0,y0=Math.min(ay,by)-e|0,y1=Math.max(ay,by)+e+1|0,dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){if(!inb(i,j))continue;const t=clamp(((i-ax)*dx+(j-ay)*dy)/l,0,1),d=Math.hypot(i-ax-t*dx,j-ay-t*dy),ee=e*(1-t*.35);
      if(d<ee){const k=j*W+i,v=Math.max(h1,-.3)*(1-t)+Math.max(h2,-.3)*t+z*Math.sqrt(1-(d/ee)**2)+.12;if(v>H[k]){H[k]=v;M[k]=mat}}}};
  seg(x,y,x2,y2,ep,.8);
  for(let i=0;i<5;i++){const t=rnd(.4,.95),b=a+(i%2?1:-1)*rnd(.5,1),bx=x+ca*L*t,by=y+sa*L*t,l=rnd(6,12);seg(bx,by,bx+Math.cos(b)*l,by+Math.sin(b)*l,1.3,.35)}
  touche(Math.min(x,x2)-14,Math.min(y,y2)-14,Math.max(x,x2)+14,Math.max(y,y2)+14);
}
function modeler(x,y,r,dz,min,max,mat){ // pelle, corps, traces de pas
  for(let j=y-r|0;j<=y+r;j++)for(let i=x-r|0;i<=x+r;i++){if(!inb(i,j))continue;const q=((i-x)**2+(j-y)**2)/(r*r);if(q>1)continue;
    const k=j*W+i;if(M[k]===PIERRE)continue;const v=H[k]+dz*(1-q*.7);
    if(dz<0?H[k]>min:H[k]<max){H[k]=clamp(v,Math.min(min,H[k]),Math.max(max,H[k]));if(mat>=0)M[k]=mat}}
  touche(x-r,y-r,x+r,y+r);
}
function tranchee(y0,amp,pas,bois,pf=-1.05,par=.5){
  const pts=[];for(let x=-pas,i=0;x<=W+pas;x+=pas,i++){const y=y0+(i%2?amp:0);pts.push([x+4,y],[x+pas-4,y])}
  for(let y=y0-26;y<y0+amp+26;y++)for(let x=0;x<W;x++){let d=99;
    for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1];if(x<ax-24||x>bx+24)continue;const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);d=Math.min(d,Math.hypot(x-ax-t*dx,y-ay-t*dy))}
    const k=y*W+x;
    if(d<6){H[k]=pf+N[k]*.1;M[k]=bois?BOIS:BOUE}else if(d<8.5){H[k]=pf+(d-6)/2.5*(.15-pf);M[k]=bois&&d<7.6?BOIS:BOUE}
    else if(d<17){H[k]=Math.max(H[k],.15+par*Math.sin((d-8.5)/8.5*Math.PI))+N[k]*.12;M[k]=BOUE}}
}
function mur(x0,y0,w,h,trous){
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){if(!inb(x,y))continue;const k=y*W+x,b=x<x0+4||x>=x0+w-4||y<y0+4||y>=y0+h-4;
    if(b&&!trous.some(([a,c,r])=>Math.hypot(x-x0-a,y-y0-c)<r)){H[k]=1.9+N[k]*.15;M[k]=PIERRE}else{H[k]=N[k]*.3+(b?.25:0);M[k]=GRAVATS}}
}
const PI2=Math.PI/2;
// Feuillage : chaque case de 4 px sous un arbre épais gêne la vue
const feuil=new Uint8Array(CW*CHh);
// Vue dégagée entre deux points (hauteurs absolues), sur le relief et à travers les bois
function vue(x0,y0,z0,x1,y1,z1){
  const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),n=Math.max(2,d/3|0);let bois=0;
  for(let i=1;i<n;i++){const t=i/n;if(t*d<13||(1-t)*d<3)continue;const x=x0+dx*t,y=y0+dy*t;if(hAt(x,y)>z0+(z1-z0)*t)return false;if(feuil[cAt(x,y)]&&++bois>9)return false}
  return true;
}
