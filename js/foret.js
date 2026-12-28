'use strict';
// La forêt : chaque arbre pousse, il n'est pas choisi dans une planche. Demande de Jérôme : sa propre taille, sa propre charpente, d'après la réalité.
//   1. pousser() : la graine vient de la place de l'arbre. L'essence donne la hauteur, l'âge la réduit, les voisins décident du reste : serré dans un bois, il monte, perd ses branches basses et fuit l'ombre ; seul, il s'étale.
//      Les branches poussent vers des points de lumière semés dans la couronne (colonisation de l'espace), puis le bois s'épaissit selon la règle de Léonard : une branche a la section de toutes celles qu'elle porte.
//   2. habiller() : le bois et les feuilles, au pixel, avec une profondeur. Un arbre mort, en feu ou brûlé garde sa charpente : c'est le même arbre.
//   Dessin seul : la simulation n'en sait rien, et rien ne se sauve. x : à droite, h : vers le haut, z : vers nous.
function hasardDe(s){let a=(s*4294967296)>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const enPixels=m=>13.2*m**.52;                    // un homme fait 17 pixels : à l'échelle vraie, un chêne en ferait 250. On garde l'ordre des tailles, pas l'écart.
const AGE_DE={jeune:[.2,.42],adulte:[.55,.85],vieux:[.88,1],mort:[.6,1],brule:[.6,1]};
const GENE=46;                                    // au-delà, un voisin ne gêne plus
// voisins : [dx, dz] à l'écran. Rend la charpente : nœuds {x,h,z,p (parent),r (rayon)}, et ce qu'il faut pour l'habiller.
function pousser(e,age,graine_,voisins=[]){
  const E=ESSENCES[e],al=hasardDe(graine_),en=(a,b)=>a+(b-a)*al();let gene=0;const ombre=[];
  for(const[dx,dz]of voisins){const d=Math.hypot(dx,dz)||1;if(d>GENE)continue;const f=1-d/GENE;gene+=f;ombre.push([dx/d,dz/d,f])}
  const serre=Math.min(1,gene/2.6),m=en(...E.m)*(.32+.68*age**.8),haut=enPixels(m)*(1+.1*serre),nu=Math.min(.72,E.nu*(.62+.38*age)+(E.verticilles?.16:.2)*serre)*en(.88,1.12),large=haut*E.large*(1-.3*serre)*en(.86,1.14);
  const lumiere=(x,z)=>{let k=1;const l=Math.hypot(x,z)||1;for(const[a,b,f]of ombre)k-=Math.max(0,(x*a+z*b)/l)*f*.55;return Math.max(.4,k)};
  const N=[{x:0,h:0,z:0,p:-1}],pas=Math.max(2.4,haut/19),fl=en(-1,1),penche=(E.penche||.32)*en(-.16,.16),bas=haut*nu,cime=haut-bas;
  let hx=0,hz=0;for(const[a,b,f]of ombre){hx-=a*f;hz-=b*f}                 // il se penche vers le jour
  const axe=h=>({x:penche*h+Math.sin(h/haut*3+fl*3)*haut*.016*(1+(E.tord||0)*3)+hx*(h/haut)**2*5,z:hz*(h/haut)**2*4});
  const tige=jusque=>{for(let h=pas;h<=jusque;h+=pas)N.push({...axe(h),h,p:N.length-1})};
  if(E.verticilles){tige(haut);return{e,E,age,haut,large,bas,serre,N,lumiere,graine:graine_,al}}
  tige(bas+cime*E.fleche);
  // les points de lumière, plus nombreux vers le dehors, où sont les feuilles
  const P=[],port=PORTS[E.port],n=Math.round(34+large*1.5+cime*.55),trous=[];for(let i=0;i<2+(age>.86?2:0);i++)trous.push([en(0,6.3),en(.25,.95),en(.2,.42)]);
  for(let i=0;P.length<n&&i<n*6;i++){const t=al(),a=al()*6.283,q=al()**.42,x=Math.cos(a),z=Math.sin(a),l=port(t)*large*lumiere(x,z)*q;if(trous.some(([b,u,r])=>Math.cos(a-b)>.6&&Math.abs(t-u)<r*.5&&q>.45))continue;const o=axe(bas+t*cime);P.push({x:o.x+x*l,h:bas+t*cime,z:o.z+z*l,n:-1,d:1e9})}
  let neufs=N.map((_,i)=>i).filter(i=>N[i].h>=bas*.92||i===N.length-1);
  for(let tour=0;tour<26&&P.length&&neufs.length;tour++){
    for(const q of P)for(const i of neufs){const b=N[i],d=(q.x-b.x)**2+(q.h-b.h)**2+(q.z-b.z)**2;if(d<q.d){q.d=d;q.n=i}}
    const tire=new Map();for(const q of P){const b=N[q.n],l=Math.sqrt(q.d)||1,v=tire.get(q.n)||[0,0,0];v[0]+=(q.x-b.x)/l;v[1]+=(q.h-b.h)/l;v[2]+=(q.z-b.z)/l;tire.set(q.n,v)}
    neufs=[];for(const[i,v]of tire){if(N.length>420)break;const l=Math.hypot(...v)||1,b=N[i],to=E.tord||0;let x=v[0]/l+en(-to,to),h=v[1]/l+(E.monte||0)+en(-to,to)*.6,z=v[2]/l+en(-to,to);const k=Math.hypot(x,h,z)||1;x/=k;h/=k;z/=k;neufs.push(N.length);N.push({x:b.x+x*pas,h:Math.max(bas*.55,b.h+h*pas),z:b.z+z*pas,p:i})}
    const tue=(pas*1.25)**2;for(let j=P.length-1;j>=0;j--)for(const i of neufs){const b=N[i];if((P[j].x-b.x)**2+(P[j].h-b.h)**2+(P[j].z-b.z)**2<tue){P.splice(j,1);break}}}
  // l'épaisseur, des rameaux vers le pied
  const s=new Float32Array(N.length),fils_=new Uint16Array(N.length);for(let i=N.length-1;i>0;i--){if(!fils_[i])s[i]=1;s[N[i].p]+=s[i];fils_[N[i].p]++}
  const pied=E.tronc*(.34+.66*age)*(1-.14*serre)*en(.9,1.12)/2;N.forEach((b,i)=>{b.r=Math.max(.42,pied*(s[i]/s[0])**.46);b.bout=!fils_[i];b.s=s[i]});
  return{e,E,age,haut,large,bas,serre,N,lumiere,graine:graine_,al}}

/* ---------- l'habit ---------- */
const coul=c=>typeof c==='number'?c:(255<<24|parseInt(c.slice(5,7),16)<<16|parseInt(c.slice(3,5),16)<<8|parseInt(c.slice(1,3),16))>>>0;
const melerC=(a,b,k)=>{const q=s=>Math.round((a>>>s&255)*(1-k)+(b>>>s&255)*k);return(255<<24|q(16)<<16|q(8)<<8|q(0))>>>0};
const BOIS_MORT=['#4a4240','#7a706a','#a89c92'],BOIS_NOIR=['#120e10','#241c1e','#40343a'];
// saison : '', 'automne', 'neige'. etat : 'vif', 'mort', 'brule'
function habiller(A,etat,saison=''){
  const{E,N,haut,large,age,al:_}=A,al=hasardDe((A.graine*7919)%1),en=(a,b)=>a+(b-a)*al(),nu_e=etat!=='vif',MX=Math.ceil(large*1.5+12),L=MX*2+1,HA=Math.ceil(haut+large*.5+14),BAS_=Math.ceil(large*.34+6),HT_=HA+BAS_;
  const zb=new Float32Array(L*HT_).fill(-1e9),px=new Uint32Array(L*HT_),ty=new Uint8Array(L*HT_),gris=(x,y,n)=>{const q=Math.sin(x*12.9898+y*78.233+n*37.7+A.graine*91)*43758.5453;return q-Math.floor(q)};
  const EX=b=>MX+b.x,EY=b=>HA-b.h+b.z*.3;
  // chaque arbre a sa nuance : un peu plus clair, un peu plus jaune, et plus ou moins avancé dans l'automne
  const cl=en(-.13,.13),av=saison==='automne'&&E.automne?Math.min(1,en(.45,1.3)):0,T=E.ete.map((c,i)=>{let q=melerC(coul(c),coul((E.automne||E.ete)[i]),av);q=melerC(q,cl>0?0xff8ce8d8:0xff2a2010,Math.abs(cl));return q});
  const Q=(etat==='brule'?BOIS_NOIR:etat==='mort'&&E.peau!=='bouleau'?BOIS_MORT:E.ecorce).map(coul),noir=coul('#2a2426');
  const poser_=(X,Y,z,c,t)=>{if(X<0||Y<0||X>=L||Y>=HT_)return;const k=Y*L+X;if(z<zb[k])return;zb[k]=z;px[k]=c;ty[k]=t};
  const bois_=(X,Y,z,r,h)=>{const R=Math.max(.5,r),n=Math.ceil(R-.3);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const d=i*i+j*j;if(d>R*R+.2)continue;const x=Math.round(X)+i,y=Math.round(Y)+j;if(y>HA+(Math.abs(i)<R*.5?1:0))continue;let c=R<.9?Q[1]:Q[i<-R*.32?2:i>R*.36?0:1];
      if(!nu_e||E.peau==='bouleau'){if(E.peau==='bouleau'&&(y+(gris(0,y,1)*3|0))%5===0&&gris(x,y,2)<.62&&R>.8)c=noir;else if(E.peau==='plaques'&&gris(x>>1,y>>1,3)<.24)c=coul(gris(x>>1,y>>1,4)<.5?'#8e8a60':'#e8e0c0')}
      if(E.peau==='gercee'&&R>1.4&&gris(x,y>>2,5)<.2)c=Q[0];if(etat==='vif'&&R>2&&i<0&&h<haut*.16&&gris(x,y,6)<.3)c=coul('#5c7a34');   // un peu de mousse au pied
      poser_(x,y,z+Math.sqrt(Math.max(0,R*R-d)),c,1)}};
  const branche=(a,b,ra,rb)=>{const x0=EX(a),y0=EY(a),x1=EX(b),y1=EY(b),l=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*1.6));for(let i=0;i<=l;i++){const k=i/l,h=a.h+(b.h-a.h)*k;let r=ra+(rb-ra)*k;if(a.p<0||h<haut*.09)r*=1+.5*Math.exp(-h/(haut*.03+1));bois_(x0+(x1-x0)*k,y0+(y1-y0)*k,a.z+(b.z-a.z)*k,r,h)}};
  // un paquet de feuilles : une boule irrégulière, éclairée en haut à gauche, sombre dessous
  const mil=A.bas+(haut-A.bas)*.5,demi=(haut-A.bas)*.56;
  const touffe=(b,r,ap)=>{const X=EX(b),Y=EY(b),gx=b.x/(large+1),gy=(mil-b.h)/demi,n=Math.ceil(r+1),g0=al()*99,fond=-gx*.24-gy*.3+b.z/(large+1)*.07;for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const x=Math.round(X)+i,y=Math.round(Y)+j,u=i/r,v=j/(r*ap),d=u*u+v*v+(gris(x>>1,y,g0)-.5)*.42;if(d>1)continue;const z=Math.sqrt(Math.max(0,1-d)),l=.45+fond-u*.2-v*.3+z*.07+(gris(x+(y&1)>>1,y,8)-.5)*.3-(d>.74&&v>.1?.2:0);let c=T[clamp(Math.floor(l*5),0,4)];if(saison==='neige'&&v<.1&&gris(x>>1,y,9)<.75)c=coul(u<.2?'#ffffff':'#cbd9ea');poser_(x,y,b.z+z*r*.9,c,2)}};
  const rameau=(b,l)=>{let x=EX(b),y=EY(b);const s=en(-.14,.14)+b.x/(large+1)*.2,t0=clamp(Math.floor(2.1-b.x/(large+1)*1.3+b.z/(large+1)*.8+en(-1,1)),0,4),fin=HA+b.z*.3-en(2,7);for(let i=0;i<l&&y<fin;i++,y++){x+=s*(1-i/l);const c=T[clamp(t0+(i%4===0?1:0)-(i>l*.75?1:0),0,4)];poser_(Math.round(x+Math.sin(i*.45+b.x)*.6),Math.round(y),b.z+3,c,2)}};
  if(E.verticilles){                               // sapin : des étages de branches autour du fût, plus longues en bas, qui ploient
    const r0=E.tronc*(.34+.66*age)/2,casse=nu_e?(etat==='brule'?haut*.7:haut*en(.75,1)):haut;for(let i=1;i<N.length;i++)if(N[i].h<=casse)branche(N[N[i].p],N[i],r0*(1-N[N[i].p].h/haut)+.5,r0*(1-N[i].h/haut)+.5);
    const ecart=Math.max(2.7,haut/21),axe=h=>N[Math.min(N.length-1,Math.round(h/haut*(N.length-1)))];
    for(let h=A.bas+en(0,2);h<haut-2;h+=ecart*en(.8,1.2)){const t=(h-A.bas)/(haut-A.bas),o=axe(h),n=5+(al()*3|0),a0=al()*6.3;if(nu_e&&h>casse)break;
      for(let k=0;k<n;k++){const a=a0+k*6.283/n+en(-.25,.25),c=Math.cos(a),s=Math.sin(a);let l=(large*PORTS.cone(t)*A.lumiere(c,s)+1.6)*en(.78,1.16);if(al()<(age>.86?.12:.04))l*=.4;if(nu_e){if(al()<(etat==='brule'?.6:.35))continue;l*=en(.3,.85)}
        const ploie=(.34+.3*(1-t))*l;for(let i=0;i<=l;i+=.7){const u=i/Math.max(1,l),b={x:o.x+c*i,z:o.z+s*i,h:h-ploie*u**1.3+(u>.75?(u-.75)*l*.35:0)};if(nu_e){bois_(EX(b),EY(b),b.z,.5,h);continue}
          const p=Math.max(1,Math.round((1-u*.65)*ecart*.95+1));for(let q=0;q<p;q++){const x=Math.round(EX(b)+(q?en(-.8,.8):0)),y=Math.round(EY(b))+q,m_=.5-c*.2*(.4+u)-q/p*.4+s*.12+(u-.5)*.16+(t-.5)*.12+en(-.13,.13);let k_=T[clamp(Math.floor(m_*5),0,4)];if(saison==='neige'&&q<=p*.4&&al()<.86)k_=coul(c<.3?(al()<.8?'#ffffff':'#e2ecf8'):'#c4d4e8');poser_(x,y,b.z+(1-q/p)*.6,k_,2)}}}}
    if(!nu_e){const c=N[N.length-1];for(let q=-1;q<4;q++)poser_(Math.round(EX(c)),Math.round(EY(c))-q,99,saison==='neige'&&q>1?0xffffffff:T[3],2)}
  }else{
    // un arbre mort perd ses rameaux ; brûlé, il ne garde que ses grosses branches
    const perdu=new Uint8Array(N.length),seuil=etat==='brule'?.13:.08;if(nu_e)for(let i=1;i<N.length;i++){const b=N[i];if(perdu[b.p]||b.h>A.bas&&(al()<seuil*(b.r<1?1:.25)||etat==='brule'&&b.bout&&al()<.6))perdu[i]=1}
    for(let i=1;i<N.length;i++)if(!perdu[i]){const b=N[i],a=N[b.p];branche(a,b,Math.min(a.r,b.r*1.6+.3),b.r)}
    if(age>.86||nu_e&&age>.8){const b=N.find(q=>q.h>haut*.14);if(b&&b.r>1.8)for(const[i,j]of[[0,0],[0,1],[0,-1],[1,0],[1,1]])poser_(Math.round(EX(b))+i,Math.round(EY(b))+j,b.z+99,coul('#1c1414'),1)}   // un trou de pic
    if(!nu_e){const[r,ap]=E.touffe,k=(.52+.48*age)*(1-av*.1);for(let i=1;i<N.length;i++){const b=N[i];if(b.h<A.bas*.9||!(b.bout||b.s<5&&al()<.7*E.dense))continue;if(al()>E.dense*(1-av*.22)&&!b.bout)continue;if(al()>E.dense+.18)continue;touffe(b,Math.max(1.7,r*k*en(.72,1.25)),ap);if(E.pend&&b.bout){const n=E.pend>12?6:2;for(let j=0;j<n;j++)rameau({...b,x:b.x+en(-r,r)*k,z:b.z+en(-2,2)},E.pend*k*en(.5,1.2))}}
      if(E.fruits&&age>.5)for(let i=0;i<16;i++){const x=Math.round(MX+en(-1,1)*large*.8),y=Math.round(HA-A.bas-en(.05,.8)*(haut-A.bas)),q=y*L+x;if(ty[q]===2){px[q]=coul(E.fruits);if(ty[q+1]===2)px[q+1]=coul('#a02018')}}}}
  // le cerne, puis on recadre
  const enc=coul(etat==='brule'?'#22121a':'#2e2818'),o=new Uint32Array(px);let x0=L,x1=0,y0=HT_,y1=0;for(let y=1;y<HT_-1;y++)for(let x=1;x<L-1;x++){const k=y*L+x;if(!ty[k]&&(ty[k-1]||ty[k+1]||ty[k-L]||ty[k+L]))o[k]=enc;if(o[k]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  const w=x1-x0+1,h=y1-y0+1,im=new Uint32Array(w*h);for(let y=0;y<h;y++)im.set(o.subarray((y+y0)*L+x0,(y+y0)*L+x1+1),y*w);
  return{im,w,h,ax:MX-x0,ay:HA-y0}}
// Le vent : quatre images. Le pied ne bouge pas, la cime balance ; un bouleau plie, un chêne à peine.
const SOUPLE={bouleau:1.7,peuplier:1.9,saule:1.6,chene:.9,sapin:1,pin:1.1};
function auVent(q,k){const M_=3,w=q.w+M_*2,o=new Uint32Array(w*3*q.h);for(let f=0;f<3;f++)for(let y=0;y<q.h;y++){const t=Math.max(0,(q.ay-6-y)/q.ay),d=Math.round([0,1,-1][f]*k*t**1.3);o.set(q.im.subarray(y*q.w,(y+1)*q.w),y*w*3+f*w+M_+d)}return{im:o,w,h:q.h,ax:q.ax+M_,ay:q.ay}}

/* ---------- dans la bataille ---------- */
// Chaque arbre du terrain garde sa charpente et ses images, une par état. Quelques millisecondes d'images par passage : le reste attend son tour derrière l'illustration.
const poussesA=new WeakMap();let budgetA=0;
function habitDe(t){let p=poussesA.get(t);const n=p?p.n:nomArbre({x:t.x,y:t.y}),etat=t.feu?'mort':t.brule?'brule':/_mort$/.test(n)?'mort':/_brule$/.test(n)?'brule':'vif';if(p&&p[etat])return p[etat];if(budgetA<=0)return p?.dernier;
  const t0=performance.now();if(!p){const m=n.split('_'),age=AGE_DE[m[m.length-1]]||AGE_DE.adulte,v=[];for(const o of arbres)if(o!==t&&Math.abs(o.x-t.x)<GENE&&Math.abs(o.y-t.y)<GENE)v.push([t.y-o.y,o.x-t.x]);
    p={n,saison:m[2]==='automne'||m[2]==='neige'?m[2]:'',A:pousser(m[1],age[0]+(age[1]-age[0])*hasard(t.x,t.y,5),hasard(t.x,t.y,7),v)};poussesA.set(t,p)}
  const q=auVent(habiller(p.A,etat,p.saison),etat==='vif'?SOUPLE[p.A.e]||1.3:.5),s=etat!=='brule'&&fr().sombre;if(s){const k=coul(s[0]);for(let i=0;i<q.im.length;i++)if(q.im[i])q.im[i]=melerC(q.im[i],k,s[1])}
  const c=document.createElement('canvas');c.width=q.w*3;c.height=q.h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(q.im.buffer),q.w*3,q.h),0,0);
  budgetA-=performance.now()-t0;return p.dernier=p[etat]={c,w:q.w,h:q.h,ax:q.ax,ay:q.ay,r:clamp(p.A.large*(etat==='vif'?.72:.4),4,20)}}
const hauteurArbre=t=>habitDe(t)?.ay||D[nomArbre(t)][0][5];
// L'arbre qui tombe : il frémit, bascule de plus en plus vite, rebondit à peine et reste couché quelques secondes avec son feuillage. k : 0 debout, 1 à terre
function arbrePenche(t,x,y,vers,k,rebond=0,voile=1){const q=habitDe(t);if(!q)return;const X=PX(x,y),sol=PY(x,y),ux=-Math.sin(vers),uy=Math.cos(vers),th=1.5708*(k<.12?Math.sin(k*160)*.012:((k-.12)/.88)**2.6)-rebond,s=Math.sin(th),c=Math.cos(th);
  const vx=ux*s,vy=uy*s*.85-c,l=Math.hypot(vx,vy)||1,wx=-vy/l,wy=vx/l;   // la cime suit V, et tout l'arbre tourne avec elle
  pileD.push([Math.min(sol,sol+uy*s*q.ay*.8)-(k<1?0:6),[0,0,q.w,q.h],-q.ax,-q.ay,voile,q.h,k<1?q.r:0,X,sol+4,q.c,undefined,[wx,wy,-vx,-vy,X,sol+2]]);
  if(t.feu)for(const u of[.3,.6,.85])empiler(sol+1,()=>dessinerFeu(g,u>.8?1:2,X+vx*q.ay*u,sol+vy*q.ay*u,T+u,u*9|0));return q}
function dessinerAbattus(){for(const o of abattus){const u=T-o.ne;if(u>9||!enVue(o.x,o.y,90))continue;const q=arbrePenche(o.t,o.x,o.y,o.a,1,u<.3?Math.sin(u/.3*3.14)*.1:0,u<7?1:(9-u)/2);if(!q||u>1.6||o.t.brule)continue;
    const E=poussesA.get(o.t).A.E.ete,X=PX(o.x,o.y)-Math.sin(o.a)*q.ay*.65,Y=PY(o.x,o.y)+Math.cos(o.a)*q.ay*.55;dessus.push(()=>{for(let i=0;i<16;i++){const h=n=>hasard(o.x+i*3,o.y,n),d=1.6*(.5+h(1)*.5);if(u>d)continue;g.fillStyle=E[i%E.length];g.fillRect(X+(h(2)-.5)*q.w*.9+(h(3)-.5)*22*u|0,Y-Math.sin(Math.min(1,u/d)*3.14)*(6+h(4)*13)|0,2,1)}})}}   // les feuilles volent au choc
function arbreDebout(t,x=t.x,y=t.y){if(t.tombe)return arbrePenche(t,x,y,t.vers,1-t.tombe/CHUTE_A);const q=habitDe(t);if(!q)return spr(nomArbre(t),t.v,x,y);const X=Math.round(HT-1-y-cam.x),sol=Math.round(x-cam.y),Y=sol+4,f=[0,1,0,2][(T*1.7+t.x*.37+t.y*.61|0)&3];
  const cache=(o,m)=>Math.abs(PX(o.x,o.y)-X)<q.w/2+m&&sol-PY(o.x,o.y)>-2&&sol-PY(o.x,o.y)<q.ay-2,a=!t.feu&&!t.brule&&(ennemis.some(e=>!e.mort&&cache(e,-3))||defs.some(d=>cache(d,2)))?.4:g.globalAlpha;
  pileD.push([sol,[f*q.w,0,q.w,q.h],X-q.ax,Y-q.ay,a,q.h,q.r,X,Y,q.c])}
// Les arbres qu'on ne voit pas encore poussent quand il reste du temps
function pousserEnAvance(){for(const t of arbres){if(budgetA<=0)return;if(!poussesA.has(t))habitDe(t)}}
