'use strict';
/* L'écran-titre animé, façon générique d'animé des années 90. Images : data/intro.js. Rien ici ne touche au jeu.
   Les instants viennent de data/generique.js, que la bande-son lit aussi : deux regards, trois regards d'un coup, la charge, le colosse, la gueule du canon, l'impact, puis l'affiche et le titre.
   Un navigateur refuse tout son avant un premier geste : l'intro attend donc un toucher sur « Jouer » (attente), sinon elle partait muette. */
const FIN_INTRO=PLANS.fin,DECAL=PLANS.affiche-1.68,LMIN=384;let HI=240,HAUT=0;                   // HAUT : ciel ajouté sur les écrans presque carrés, pour que le titre tienne en largeur
const intro={t:0,vu:0,dernier:0,l:0,pas:-1,img:null,braises:[],fumees:[],actif:false,attente:false};
{const i=new Image();i.src=INTRO_SRC;i.onload=()=>intro.img=i}
const rgbI=k=>[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)),u32=(r,g_,b)=>(255<<24|b<<16|g_<<8|r)>>>0;
const PALI={soir:['#1c0b2e','#3d1140','#76183f','#b8262e','#e8551f','#ff9630','#ffd05a','#fff0b0'],rouge:['#3a0410','#8a0f1c','#d8281e','#ff6a30','#ffd9a0'],vert:['#03201c','#0c4a3a','#1c8a58','#6ad070','#e8ffc8'],bleu:['#040c2a','#0c2a6a','#1c62b8','#5ab8f0','#e0f8ff'],rose:['#2a0424','#7a1450','#d83a78','#ff8a98','#ffe8d8'],or:['#3a1404','#9a3408','#e87a14','#ffc03a','#fff4c0'],nuit:['#08040f','#1c0b2e','#4a1440','#b8262e','#ff9630']};
const PALU=Object.fromEntries(Object.entries(PALI).map(([k,v])=>[k,v.map(c=>u32(...rgbI(c)))]));
const sortie=x=>1-(1-clamp(x,0,1))**4,entre=(t,a,b)=>clamp((t-a)/(b-a),0,1),bruitI=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
function tailleIntro(){const[w,h]=tailleScene(),l=clamp(Math.round(240*w/h),LMIN,620),H_=Math.max(240,Math.min(860,Math.round(l*h/w)));if(l===intro.l&&H_===HI&&intro.x)return;HI=H_;HAUT=HI-240;const c=$('intro');c.width=intro.l=l;c.height=HI;intro.x=c.getContext('2d');intro.x.imageSmoothingEnabled=false;intro.d=intro.x.createImageData(l,HI);intro.u=new Uint32Array(intro.d.data.buffer);intro.fond=document.createElement('canvas');intro.fond.width=l;intro.fond.height=HI;intro.fx=intro.fond.getContext('2d');intro.pas=-1;
  // l'angle et la distance au soleil de chaque pixel, une fois pour toutes
  const cx=l/2,cy=96+HAUT;intro.ang=new Float32Array(l*HI);intro.ray=new Float32Array(l*HI);for(let y=0;y<HI;y++)for(let x=0;x<l;x++){intro.ang[y*l+x]=(Math.atan2(y-cy,x-cx)/6.2832+1)%1;intro.ray[y*l+x]=Math.hypot(x-cx,(y-cy)*1.15)}}
/* ---- les fonds, douze images par seconde ---- */
function fondI(genre,pas){const{l,u,ang,ray}=intro,n=pas;
  if(genre==='soir'){const C=PALU.soir;for(let y=0;y<HI;y++)for(let x=0;x<l;x++){const i=y*l+x,b=B4[(y&3)*4+(x&3)]+.5,r=ray[i],rayon=((ang[i]*28+n*.018)%1)<.5?.75:0;if(r<62){u[i]=C[r<58||b<.5?7:6];continue}const q=clamp(5.9-(r-62)/46+rayon-Math.max(0,60+HAUT-y)*.012,0,6.99),k=q|0;u[i]=C[q-k>b?Math.min(7,k+1):k]}}
  else if(genre==='nuit'||genre==='impact'){const C=PALU.nuit,creme=u32(255,244,214),encre=u32(20,10,24);for(let i=0;i<u.length;i++){const a=ang[i]*150,k=a|0,h=bruitI(k+n*17),bord=34+bruitI(k*3+n*7)*80,p=Math.abs(a-k-.5)*2,dedans=ray[i]>bord&&h>.42&&p<Math.min(.95,(ray[i]-bord)/90);
      if(genre==='impact')u[i]=dedans?encre:creme;else u[i]=dedans?C[h>.85?4:h>.65?3:2]:C[ray[i]<120?1:0]}}
  else{const C=PALU[genre];for(let y=0;y<HI;y++){const h=bruitI((y>>1)+n*31),v=bruitI((y>>1)*5+n*13),x0=(v*l*1.5-l*.4)|0,x1=x0+(h*l*.9|0),c=C[h>.86?4:h>.6?3:2],f=C[(y%9)<4?1:0];for(let x=0;x<l;x++)u[y*l+x]=x>x0&&x<x1&&h>.35?c:f}}
  intro.fx.putImageData(intro.d,0,0)}
function spI(n,x,y,g_=intro.x){const p=INTRO.p[n];g_.drawImage(intro.img,p[0],p[1],p[2],p[3],Math.round(x)+p[4],Math.round(y)+p[5],p[2],p[3])}
function grosI(n,cx,cy,k){const p=INTRO.p[n],w=p[2]*k,h=p[3]*k;intro.x.drawImage(intro.img,p[0],p[1],p[2],p[3],cx-w/2|0,cy-h/2|0,w|0,h|0)}
/* ---- un regard dans une bande en biais ---- */
function bande(n,pts,dx,dy,genre,pas){const x=intro.x;x.save();x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.clip();fondI(genre,pas);x.drawImage(intro.fond,0,-HAUT);spI(n,dx,dy);x.restore();
  x.fillStyle='#140a18';for(let i=0;i<pts.length;i++){const[a,b]=pts[i],[c,d]=pts[(i+1)%pts.length];if(Math.abs(d-b)>Math.abs(c-a))continue;const m=Math.abs(c-a);for(let j=0;j<=m;j++)x.fillRect(Math.round(a+(c-a)*j/m),Math.round(b+(d-b)*j/m)-2,1,5)}}
function etoileI(X,Y,r,c='#ffffff'){const x=intro.x;x.fillStyle=c;for(let i=-r;i<=r;i++){const e=Math.max(1,Math.round((1-Math.abs(i)/r)*3));x.fillRect(X+i|0,Y-(e>>1)|0,1,e);x.fillRect(X-(e>>1)|0,Y+i|0,e,1)}}
/* ---- l'écharpe et la capote claquent au vent ---- */
function ruban(X,Y,sens,L,ep,c1,c2,pas,ph){const x=intro.x;for(let i=0;i<L;i++){const k=i/L,y=Y+Math.sin(i*.085-pas*.75+ph)*(2+k*9)-k*16,e=ep*(1-k*.45)+Math.sin(i*.13-pas*.6)*1.5,xx=X+sens*i|0,creux=Math.cos(i*.085-pas*.75+ph)*sens>.15;x.fillStyle='#140a18';x.fillRect(xx,y-1|0,1,e+3|0);if(i<L-2){x.fillStyle=creux?c2:c1;x.fillRect(xx,y+1|0,1,e-1|0)}}}
/* ---- le titre ---- */
// Trois lignes (demande de Jérôme, 0.43.1) : « Passe pas » d'un seul tenant couvrait la bouche du capitaine et la joue de la tireuse
let logo=null;
function logoI(){if(logo)return logo;const f=(n,h)=>{const c=document.createElement('canvas'),d=INTRO.l[n];c.width=d.w+44;c.height=h;const g_=c.getContext('2d');d.x.forEach((x,i)=>spI(n+i,x+14,0,g_));return c};return logo={haut:f('haut',60),bas:f('bas',80),fin:f('fin',80)}}
const Y_PASSE=65,Y_PAS=125;
function mot(c,X,Y,t,t0,force){const k=entre(t,t0,t0+.13);if(k<=0)return;const e=1+(force-1)*(1-k)**1.6,x=intro.x;if(k<1){x.globalAlpha=.35;const f=e*1.25;x.drawImage(c,X+c.width/2-c.width*f/2|0,Y+c.height/2-c.height*f/2|0,c.width*f|0,c.height*f|0);x.globalAlpha=1;x.drawImage(c,X+c.width/2-c.width*e/2|0,Y+c.height/2-c.height*e/2|0,c.width*e|0,c.height*e|0)}else x.drawImage(c,X|0,Y|0)}
function refletI(c,X,Y,r){if(r<=0||r>=.55)return;const x=intro.x,q=X-60+r/.55*(c.width+100);if(!logo.r){logo.r=document.createElement('canvas');logo.r.width=logo.bas.width;logo.r.height=80}
  const s=logo.r,m=s.getContext('2d');m.globalCompositeOperation='source-over';m.clearRect(0,0,s.width,80);m.drawImage(c,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#fffdf0';m.fillRect(0,0,s.width,80);x.save();x.beginPath();for(const[o,e]of[[0,16],[24,5]]){x.moveTo(q+o+20,Y);x.lineTo(q+o+e+20,Y);x.lineTo(q+o+e,Y+80);x.lineTo(q+o,Y+80);x.closePath()}x.clip();x.globalAlpha=.75;x.drawImage(s,X|0,Y|0);x.restore()}
function titreI(t,dx,dy){const x=intro.x,l=intro.l,{haut,bas,fin}=logoI(),X=(l-bas.width)/2+6+dx,Y=Y_PASSE+dy,YP=Y_PAS+dy;mot(haut,X+4,Y-39,t,PLANS.haut-.12,3.4);
  const coupe=entre(t,PLANS.sabre,PLANS.sabre+.06);if(!coupe)mot(bas,X,Y,t,PLANS.bas-.12,4.6);
  else{                                        // le coup de sabre : les deux moitiés de « passe » glissent le long de l'entaille
    const g_=coupe*2,p=(a,b)=>{x.save();x.beginPath();if(a){x.moveTo(0,-HAUT);x.lineTo(l,-HAUT);x.lineTo(l,Y+23);x.lineTo(0,Y+49)}else{x.moveTo(0,HI);x.lineTo(l,HI);x.lineTo(l,Y+24);x.lineTo(0,Y+50)}x.closePath();x.clip();x.drawImage(bas,X+b|0,Y+(a?-.5:.5)*g_|0);x.restore()};p(1,g_*1.5);p(0,-g_*1.5)}
  mot(fin,X-4,YP,t,PLANS.pas-.12,4.6);
  // un reflet passe sur les lettres, toutes les cinq secondes
  const r=(t-FIN_INTRO)%5;refletI(bas,X,Y,r);refletI(fin,X-4,YP,r-.12)}
/* ---- les colonnes de fumée : de grandes volutes qui montent lentement, couleur de feu à la base, noires en haut. Elles ne dépendent que de t ---- */
// La forme d'une volute (s) reste la même toute sa vie : la faire varier avec la hauteur la faisait bouillonner à toute vitesse (0.22.0)
function fumeeIntro(t){const l=intro.l,m=l/2;let f=intro.f;if(!f||f.w!==l+4||f.h!==HI+4)f=intro.f=new Fumee(l+4,HI+4,{max:9999});f.opaque=1;f.l=[];
  // [pied x, pied y, rayon au pied, rayon en haut, penche, pixels par seconde, écart entre deux volutes]
  const bas=HAUT+196,C=[[m-l*.25,bas,24,62,-l*.07,9,11],[m+l*.25,bas,24,62,l*.07,8,11]];if(HAUT>24)C.push([m-56,HAUT+6,8,34,-30,8,6],[m+56,HAUT+6,8,34,30,7.4,6]);
  C.forEach(([X,Y,r0,r1,p,v,e],c)=>{const H=Y+r1*1.3,N=Math.ceil(H/e);for(let i=0;i<N;i++){const a=t*v/H+i/N+c*.37,u=a%1,n=i*7+Math.floor(a)*N+c*31,s=brF(n),s2=brF(n*3+1),r=(r0+(r1-r0)*u**.8)*(.72+s*.5)*Math.min(1,u*7+.2),k=clamp((u-.24)*1.85+(s2-.5)*.08,.07,.999);
    f.l.push({x:X+p*u*u*2+Math.sin(u*5-t*.12+c*2)*r*.16+(s2-.5)*r*1.5+2,y:Y-u*H+2,r:r/1.3,g:'colonne'+(k*16|0),d:k*16|0,k:1,V:1000,t:300+t*.16,c:0,s,vx:0,vy:0})}})}
/* ---- le no man's land, à contre-jour : crête, piquets et barbelés ; et les braises qui montent ---- */
function creteI(){const x=intro.x,l=intro.l;
  x.fillStyle='#1c0b2e';for(let X=-8;X<l+8;X+=2)x.fillRect(X,168+Math.sin(X/31)*4+Math.sin(X/11)*2|0,2,HI);for(let i=-1;i<l/38+1;i++){const X=i*38+i*i%7,Y=170+Math.sin(X/31)*4|0;for(let j=0;j<22;j++){x.fillRect(X+j*.5|0,Y+4-j,2,1);x.fillRect(X+11-j*.5|0,Y+4-j,2,1)}for(let j=0;j<38;j++)for(const q of[-10,-3])x.fillRect(X+5+j,Y+q+Math.sin(j/38*PI)*4|0,1,1)}}
function braisesI(t){const x=intro.x,l=intro.l;
  for(let i=0;i<34;i++){const v=(t*(.12+bruitI(i)*.16)+bruitI(i*3))%1,X=(bruitI(i*7)*l+Math.sin(t*1.3+i)*9+v*26)%l,Y=240-v*(HI+20);x.fillStyle=i%3?'#ff9630':'#ffe88a';x.fillRect(X|0,Y|0,i%5?1:2,i%5?1:2)}}
/* ---- la relève : des soldats passent à contre-jour sur la crête. Les images de marche du jeu, agrandies et noircies, faisaient des boules : ces silhouettes ont donc
   les proportions de celles des affiches. Un squelette à douze temps, rempli au pixel, sans lissage. Tout ne dépend que de t ---- */
const CONTREJ=new Map(),TEMPS_R=12;
function ombreI(n,i,k,c){const cle=n+i+'_'+k+c;if(CONTREJ.has(cle))return CONTREJ.get(cle);const L=Math.ceil(76*k),H=Math.ceil(56*k),o=document.createElement('canvas');o.width=L;o.height=H;const q=o.getContext('2d');q.fillStyle=c;
  const ox=L/2,oy=H-2,rang=(y,a,b)=>{const A=Math.round(a),B=Math.max(A+1,Math.round(b));q.fillRect(A,y,B-A,1)};
  const poly=l=>{const P=l.map(([x,y])=>[ox+x*k,oy+y*k]);let a=1e9,b=-1e9;for(const m of P){a=Math.min(a,m[1]);b=Math.max(b,m[1])}for(let y=Math.round(a);y<Math.max(b,a+1);y++){const xs=[],Y=y+.5;for(let j=0;j<P.length;j++){const[A,B]=P[j],[C,D_]=P[(j+1)%P.length];if(B<=Y&&D_>Y||D_<=Y&&B>Y)xs.push(A+(Y-B)/(D_-B)*(C-A))}xs.sort((m,z)=>m-z);for(let j=0;j+1<xs.length;j+=2)rang(y,xs[j],xs[j+1])}};
  const os=(x0,y0,x1,y1,e0,e1=e0)=>{const d=Math.hypot(x1-x0,y1-y0)||1,u=(y1-y0)/d/2,v=-(x1-x0)/d/2;poly([[x0+u*e0,y0+v*e0],[x1+u*e1,y1+v*e1],[x1-u*e1,y1-v*e1],[x0-u*e0,y0-v*e0]])};
  const trait=(x0,y0,x1,y1)=>{const N=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*k)||1;for(let j=0;j<=N;j++)q.fillRect(Math.round(ox+(x0+(x1-x0)*j/N)*k),Math.round(oy+(y0+(y1-y0)*j/N)*k),1,1)};
  const f=i/TEMPS_R*6.2832;
  const homme=(X,ph,genre)=>{const s_=Math.sin(ph),h=-17.5-Math.abs(Math.cos(ph))*.9,hx=X;
    for(const m of[ph,ph+PI]){const a=Math.sin(m)*.5+.06,g_=Math.max(0,Math.cos(m))*.95+.08,kx=hx+Math.sin(a)*9,ky=h+Math.cos(a)*9,b=a-g_,fx=kx+Math.sin(b)*8.6,fy=Math.min(-1,ky+Math.cos(b)*8.6);os(hx,h,kx,ky,4.6,3.6);os(kx,ky,fx,fy,3.6,2.6);poly([[fx-1.6,fy-1.4],[fx+1.4,fy-1.4],[fx+3.6,fy+.2],[fx+3.6,fy+1.2],[fx-1.6,fy+1.2]])}
    const y=h-1;poly([[hx-3.6,y-9],[hx+4.4,y-9.5],[hx+4.6,y],[hx+5+s_*1.6,y+7],[hx-5-s_*1.2,y+7.5],[hx-3.8,y]]);                               // le buste et les pans de la capote
    poly([[hx-1,y-12],[hx+4,y-12],[hx+5,y-8],[hx-3,y-8]]);os(hx+2,y-11,hx+2.8,y-14,3);
    poly([[hx+.2,y-18],[hx+5.4,y-18],[hx+6,y-15.4],[hx+5,y-13],[hx+1.4,y-12.8]]);                                                             // la tête
    if(genre==='chef'){poly([[hx-.2,y-21.4],[hx+5,y-21.8],[hx+5.4,y-17.6],[hx-.4,y-17.4]]);poly([[hx+5,y-18.4],[hx+8,y-17],[hx+5,y-17]]);os(hx+1,y-8,hx+3-s_*4,y-1,2.6,2);trait(hx-3,y,hx-9+s_,y+9);trait(hx-3,y+1,hx-9+s_,y+10)}   // le képi et le sabre au côté
    else{poly([[hx-1.6,y-17.2],[hx-.4,y-20.2],[hx+2.6,y-21.6],[hx+5.2,y-20],[hx+6.2,y-17.6],[hx+8,y-16.6],[hx-2.4,y-16.2]]);                    // le casque et son bord
      if(genre!=='porte'){poly([[hx-9,y-11.4],[hx-3,y-12],[hx-3,y-2.6],[hx-8.6,y-2.2]]);poly([[hx-9.4,y-13.6],[hx-2.4,y-13.8],[hx-2.4,y-11],[hx-9.4,y-11]]);       // le sac et la couverture roulée
        os(hx+2,y-9,hx+7,y-5,2.6,2.2);os(hx+7,y-5,hx+6.6,y-9,2);os(hx+7.4,y-6.4,hx-4.6,y-20,2.2,1.6);trait(hx-4.6,y-20,hx-12.5,y-29);poly([[hx-6,y+1],[hx-2.6,y],[hx-2.4,y+4],[hx-5.6,y+4.6]])}}
    return y};
  if(n==='brancard'){const y=homme(-19,f,'porte');homme(19,f+2.2,'porte');os(-17,y-8,-13,y-1,2.4);os(18,y-8,15,y-1,2.4);os(-21,y-.4,23,y-.4,1.4);poly([[-12,y-1],[-11,y-4],[-6,y-5.6],[6,y-4.6],[11,y-5.4],[12,y-1]]);poly([[-12.6,y-3],[-11,y-6],[-8,y-5.6],[-8,y-2]])}
  else if(n==='chien'){const u=Math.sin(f),w=Math.cos(f);poly([[-8,-10.6],[5,-11],[7,-14.6],[8,-16.6],[9.4,-14.8],[13.6,-13],[13,-11.4],[9.6,-10.8],[7,-6.6],[-7,-6.4]]);for(const[x,m]of[[-6,u],[-5,-u],[5,w],[6,-w]])os(x,-7,x+m*3.4,-.4,2,1.4);os(-8,-10,-12.4,-13.6-u,1.6,1)}
  else homme(0,f,n);
  const r=[o,Math.round(ox),oy];CONTREJ.set(cle,r);return r}
const solI=X=>168+Math.sin(X/31)*4+Math.sin(X/11)*2;
const DEFILE=[['chef',0],['h',30],['h',21],['h',23],['h',20],['h',24],['chien',26],['h',84],['h',22],['h',21],['brancard',58],['h',52],['h',22],['h',20],['h',95],['h',21],['chef',24]],LONG_D=DEFILE.reduce((a,b)=>a+b[1],0)+70;
// deux rangs : taille, vitesse, décalage de départ, enfoncement dans la crête
const RELEVE=[[.62,8.5,150,-1],[1,15,60,3]];
function releveI(t,c=['#4a1440','#160822']){const x=intro.x,l=intro.l;RELEVE.forEach(([k,v,d,bas],r)=>{if(!c[r])return;const tour=LONG_D*k,n=Math.ceil((l+120)/tour);let q=0;DEFILE.forEach(([g_,e],i)=>{q+=e;for(let j=0;j<n;j++){
  const X=(((-q*k+t*v+d*k+l*.62+j*tour)%(tour*n))+tour*n)%(tour*n)-50;if(X>l+50)continue;const f=Math.floor((t*v/(29*k)+bruitI(i*3+r))*TEMPS_R)%TEMPS_R,o=ombreI(g_,f,k,c[r]);x.drawImage(o[0],Math.round(X)-o[1],Math.round(solI(X)+bas)-o[2])}})})}
/* ---- avant le premier toucher : la nuit, une lueur qui bat comme un cœur derrière la crête ---- */
const BAS_I=22;   // l'horizon de l'attente, plus bas que celui de l'affiche : le bouton est au milieu
function peindreAttente(t){const c=intro.chaud||0;if(c<5&&deboutPour()){intro.chaud=c+1;c<4?chargeI(PLANS.charge+(c+.1)/14):peindreIntro(FIN_INTRO)}   // la charge et l'affiche se préparent ici : au premier passage, elles perdaient trois images
  const x=intro.x,l=intro.l,b=t%1.7,bat=Math.exp(-b*5)+.7*Math.exp(-Math.abs(b-.28)*9),{u,ray}=intro,C=PALU.nuit;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;
  if(Math.floor(t*12)!==intro.pas){intro.pas=Math.floor(t*12);for(let y=0;y<HI;y++)for(let X=0;X<l;X++){const i=y*l+X,dy=y-(HAUT+178+BAS_I),q=clamp(3.7+bat*.35-Math.hypot((X-l/2)*.36,dy*1.15)/48,0,4),k=q|0;u[i]=C[q-k>B4[(y&3)*4+(X&3)]+.5?k+1:k]}intro.fx.putImageData(intro.d,0,0)}
  x.drawImage(intro.fond,0,0);x.setTransform(1,0,0,1,0,HAUT+BAS_I);releveI(t);creteI();x.setTransform(1,0,0,1,0,HAUT);braisesI(t);x.setTransform(1,0,0,1,0,0)}
/* ---- la charge : les vrais soldats du jeu, leurs images de marche, agrandis quatre fois avec leur décor. Jérôme a refusé des silhouettes lisses : tout le plan a donc la même taille de pixel ---- */
const GROS_I=4;
function chargeI(t){const L=Math.ceil(intro.l/GROS_I),h=Math.ceil(HI/GROS_I),q=t-PLANS.charge,pas=Math.floor(t*14);let p=intro.petit;if(!p||p.width!==L||p.height!==h){p=intro.petit=document.createElement('canvas');p.width=L;p.height=h;intro.px=p.getContext('2d');intro.pd=intro.px.createImageData(L,h);intro.pu=new Uint32Array(intro.pd.data.buffer)}
  const x=intro.px,u=intro.pu,C=PALU.soir,cx=L*.56,sy=h-36,S1=u32(74,42,48),S2=u32(56,30,40),S3=u32(98,58,52);
  // le soleil au ras de la terre, puis la terre, en bandes qui filent
  for(let y=0;y<h;y++)for(let X=0;X<L;X++){const b=B4[(y&3)*4+(X&3)]+.5,sol=h-31+Math.sin((X+q*26)/9)*1.3;if(y>sol){const n=bruitI((y>>1)*7+((X+q*(40+(y-sol)*5))/7|0));u[y*L+X]=n>.9?S3:n<.3?S2:S1;continue}const d=Math.hypot(X-cx,(y-sy)*1.1),a=(Math.atan2(y-sy,X-cx)/6.2832+1)%1,v=d<13?7:clamp(6-(d-13)/11+((a*24+q*.3)%1<.5?.8:0),0,6.9),k=v|0;u[y*L+X]=C[v-k>b?Math.min(7,k+1):k]}
  x.putImageData(intro.pd,0,0);
  const im=(n,i,X,Y)=>{const f=D[n]?.[i];if(f)x.drawImage(imgD,f[0],f[1],f[2],f[3],Math.round(X)-f[4],Math.round(Y)-f[5],f[2],f[3])},cote=dE(-PI/2)*4;
  const homme=(n,X,Y,i)=>{const k=cote+((pas+i)&3);x.fillStyle='#1c0e18';x.fillRect(Math.round(X)-6,Math.round(Y)-1,12,2);qui_((i*.2371+.13)%1);const f=lHomme(n,k),s=f?pageH:imgD,g_=f||D[n][k];qui_(null);x.drawImage(s,g_[0],g_[1],g_[2],g_[3],Math.round(X)-g_[4],Math.round(Y)-g_[5],g_[2],g_[3])};
  // l'arrière : des arbres morts, un obus qui éclate ; puis les hommes, du fond vers nous, les héros parmi eux
  for(const[n,i,X]of[['ar_chene_mort',0,.1],['ar_hetre_brule',0,.9],['ar_chene_brule',4,.36]])im(n,i,X*L-q*14,h-27);
  const e=q/.045|0;if(e<10)im('explosion_1',e,L*.76-q*14,h-25);if(q>.17&&(q-.17)/.045<10)im('explosion_2',(q-.17)/.045|0,L*.2-q*14,h-24);
  const l=[];for(let r=0;r<3;r++){const ec=[17,21,30][r],n=Math.ceil(L/ec)+2;for(let i=0;i<n;i++)l.push([(i-1.5)*ec+bruitI(i*7+r*31)*7+q*[26,38,56][r],h-[22,13,3][r]+(bruitI(i*3+r)*3|0),i+r*5,'fr_marche',r])}
  const pose=(r,X,n)=>{let m=null;for(const o of l)if(o[4]===r&&(!m||Math.abs(o[0]-X)<Math.abs(m[0]-X)))m=o;if(m)m[3]=n};pose(2,L*.5+q*56,'h_capitaine_marche');pose(1,L*.27+q*38,'h_costaud_marche');pose(1,L*.78+q*38,'h_tireuse_marche');
  l.sort((a,b)=>a[1]-b[1]);for(const[X,Y,i,n]of l)homme(n,X,Y,i);
  im('barbele',pas&3,L*.14-q*70+20,h+1);
  for(let i=0;i<16;i++){const X=(bruitI(i*3)*L*1.3-q*(110+bruitI(i)*120)+L*2)%(L+16)-8;x.fillStyle=i%3?'#ffd05a':'#ff9630';x.fillRect(X|0,h-34+bruitI(i*5)*32|0,3+bruitI(i*9)*6|0,1)}
  intro.x.drawImage(p,0,-HAUT,L*GROS_I,h*GROS_I)}
/* ---- la gueule du canon : celle du colosse, repeinte au pixel ; on y entre, le fond rougeoie ---- */
const GUEULE_I=Object.fromEntries(Object.entries({e:'#140a18',plaque:'#2a1530',pan:'#43203e',noir:'#1a0e20',bague:'#5a2a3c',creux:'#1c0e1e',levre:'#7a383c',fond:'#080408',raie:'#3a1a24',lum:'#ff9a3c',clair:'#ffd98a',feu:'#c8603a',clou:'#a84a34',g1:'#a8321a',g2:'#e8641c',g3:'#ffb040',g4:'#fff0b0'}).map(([k,c])=>[k,u32(...rgbI(c))]));
function gueuleI(t){const{l,u}=intro,G=GUEULE_I,k=entre(t,PLANS.gueule,PLANS.noir),z=Math.max(1,HI/240)*(3.9+k*k*2.3),cx=l/2+(k>.5?Math.round(Math.sin(t*140)*2):0),cy=HI/2,feu=3+k*k*15;
  for(let y=0;y<HI;y++)for(let X=0;X<l;X++){const a=(X-cx)/z,b=(y-cy)/z,r=Math.hypot(a,b),t_=B4[(y&3)*4+(X&3)]+.5,A=Math.abs(a),B=Math.abs(b);let c;
    if(r<17){const g_=(1-r/feu)*3.4+t_*.9;if(r<feu&&g_>.45)c=g_>2.7?G.g4:g_>1.8?G.g3:g_>1?G.g2:G.g1;else c=r>7&&(((Math.atan2(b,a)/6.2832+1)*14+r*.09)%1)<.42?G.raie:G.fond}
    else if(r<17.6||r>21&&r<21.6||r>26.6&&r<27.3||r>32&&r<32.8)c=G.e;
    else if(r<21)c=b<-r*.3&&r>19.8?G.feu:G.levre;
    else if(r<27)c=r>23.4&&r<24.5&&b<-r*.25?G.feu:G.creux;
    else if(r<32){const n=Math.round(Math.atan2(b,a)/6.2832*16)/16*6.2832,p=a-Math.cos(n)*29.6,q=b-Math.sin(n)*29.6,d=Math.hypot(p,q);c=d<1.6?(d>1.15?G.e:p+q<-.4?G.clair:G.clou):b<-r*.3&&r>29.8?G.lum:G.bague}
    else{const o=Math.max(A,B,(A+B)*.74);if(o<37.5)c=G.noir;else if(o<38.4)c=G.e;else{const p=A-48,j=((b+90)%18)-9;if(A>64){const m=(b+88)%11;c=A<65.2||m<1.6?G.e:m<2.8?G.clou:G.pan}else c=Math.abs(p-3)<1.5&&Math.abs(j)<1.5?G.clou:A<46&&o<44+t_*2?G.pan:G.plaque}}
    u[y*l+X]=c}
  intro.fx.putImageData(intro.d,0,0);intro.x.drawImage(intro.fond,0,-HAUT)}
/* ---- une image de la séquence ---- */
function peindreIntro(t){const x=intro.x,l=intro.l,pas=Math.floor(t*12),neuf=pas!==intro.pas;intro.pas=pas;const fond=()=>x.drawImage(intro.fond,0,-HAUT);x.setTransform(1,0,0,1,0,HAUT);x.globalAlpha=1;
  const P=PLANS;
  if(t<P.trois[0]){                           // les deux regards
    x.fillStyle='#140a18';x.fillRect(0,-HAUT,l,HI);const T1=P.tireuse,a=sortie(entre(t,0,.2)),b=sortie(entre(t,T1-.03,T1+.15)),m=l/2-280,q=t<T1?0:Math.sin(t*90)*3*(1-entre(t,T1,T1+.26));
    bande('yeuxC',[[(a-1)*l*1.3,6],[l*a+(a-1)*l*.3,-4],[l*a+(a-1)*l*.3,112],[(a-1)*l*1.3,126]],m-20+(a-1)*l*1.2+t*16,q-8,'rouge',pas);
    if(b>0)bande('yeuxT',[[(1-b)*l*1.3,132+q],[l+(1-b)*l,118+q],[l+(1-b)*l,236],[(1-b)*l*1.3,246]],m-20+(1-b)*l*1.2-t*16,117+q,'vert',pas);
    if(t>.28&&t<.46)etoileI(m+236+t*16,48,Math.sin(entre(t,.28,.46)*PI)*22|0);if(t>T1+.27&&t<P.trois[0])etoileI(m+214-t*16,166,Math.sin(entre(t,T1+.27,P.trois[0])*PI)*22|0);return}
  if(t<P.charge){                             // trois regards de plus, une bande par coup : elles s'empilent, l'écran ne clignote pas
    x.fillStyle='#140a18';x.fillRect(0,-HAUT,l,HI);const h=HI/3,y0=-HAUT;
    [['yeuxD','or'],['yeuxI','rose'],['yeuxB','bleu']].forEach(([n,c],i)=>{const e=sortie(entre(t,P.trois[i]-.02,P.trois[i]+.09));if(e<=0)return;const s=i%2?1:-1,d=(1-e)*l*1.15*s,Y=y0+i*h,p=i%2?-5:5,choc=Math.round(Math.sin(t*110)*3*(1-entre(t,P.trois[i]+.05,P.trois[i]+.16)));
      bande(n,[[d-4,Y+4+p],[d+l+4,Y+4-p],[d+l+4,Y+h-3+(i<2?p:9)],[d-4,Y+h-3-(i<2?p:-9)]],l/2-300+d-s*(t-P.trois[i])*46,Y+h/2-59+choc,c,pas)});return}
  if(t<P.ombre)return chargeI(t);
  if(t<P.gueule){                             // le colosse sort de l'ombre et ouvre les yeux
    const k=entre(t,P.ombre,P.gueule),s=(t<P.yeux+.06?1:3)*(pas&1?1:-1);fondI('nuit',pas);fond();const z=1.25+k*.35;grosI('colosse',l/2+s,150-k*18,z);
    if(t<P.yeux){x.fillStyle='#120814';for(const q of[-1,1])x.fillRect(l/2+s+q*35*z-16*z|0,146-k*18-3*z|0,32*z|0,13*z|0)}
    else{const f=entre(t,P.yeux,P.yeux+.1),Y=150-k*18+(90-87)*z|0;for(const q of[-1,1])etoileI(l/2+q*36*z|0,Y|0,(34*Math.sin(Math.min(1,f)*PI*.75)+6)|0,'#fff2b0')}
    return}
  if(t<P.noir)return gueuleI(t);
  if(t<P.impact){x.fillStyle='#08040f';x.fillRect(0,-HAUT,l,HI);return}   // un souffle retenu : noir et silence
  if(t<P.affiche){                            // une seule image d'impact, à l'encre
    fondI('impact',7);fond();return}
  if(neuf||!intro.soir){fondI('soir',Math.floor(t*12));intro.soir=1}
  const secousse=(t0,d,f)=>t>t0?f*(1-entre(t,t0,t0+d)):0,choc=secousse(P.affiche,.2,5)+secousse(P.haut,.16,3)+secousse(P.bas,.14,5)+secousse(P.pas,.32,7)+secousse(P.sabre,.16,3),dx=Math.round(Math.sin(t*97)*choc),dy=Math.round(Math.cos(t*83)*choc);
  fond();x.translate(dx,dy);
  // nuages et fumées
  x.fillStyle='#76183f';for(let i=0;i<7;i++){const w=60+i*17%50,X=((i*97+t*(3+i%3*2))%(l+160))-120|0,Y=18+i*19%90|0;for(let j=0;j<4;j++)x.fillRect(X+j*7,Y-j,w-j*15,1)}
  const m=l/2,vie=Math.floor(t*6);x.fillStyle='#2a1530';if(HAUT)for(const q of[-1,1])x.fillRect(m+q*55-6|0,-30,11,40);{const Y=4+(vie%8<4?0:1);spI('colosse',m-120,Y);if(t>P.haut-.05){x.fillStyle='#120814';for(const X of[93,130])x.fillRect(m-120+X|0,Y+34,17,8)}}   // ses petits yeux dépassaient entre les lettres du titre
  fumeeIntro(t);x.save();x.setTransform(1,0,0,1,dx,dy);x.translate(-2,-2);intro.f.peindre(x,0,0,l+4,HI+4);x.restore();
  releveI(t,[null,'#1c0b2e']);creteI();   // un seul rang ici : le second brouillait les flammes
  const lueur=Math.sin(t*2.2)>.2?1:0;x.fillStyle='#fff2b0';for(const q of[-1,1])if(lueur)x.fillRect(m+q*36-9|0,93,18,1);
  // les héros bondissent, puis respirent
  const R=clamp((l-520)*.18,-52,0),a=sortie(entre(t,P.affiche+.02,P.affiche+.2)),b=sortie(entre(t,P.affiche+.08,P.affiche+.26)),so=vie%10<5?0:1,cX=R-42+(a-1)*230,tX=l-182-R+(1-b)*230,Yh=44;
  ruban(tX+148,Yh+150,1,74,13,'#d8301e','#8a1622',pas,0);ruban(tX+150,Yh+158,1,54,10,'#ff6a42','#a81c1c',pas,1.4);
  spI('capitaine',cX,Yh-12+so);spI('tireuse',tX,Yh-30+(so^1));
  // ils clignent des yeux
  if(t>FIN_INTRO+.3&&t%4.3<.1)spI('closC',cX,Yh-12+so);
  if(t>FIN_INTRO+.3&&(t+1.7)%3.7<.1)spI('closT',tX,Yh-30+(so^1));
  braisesI(t);
  // bas de l'image assombri, pour les boutons
  for(let y=202;y<248;y++)for(let X=-(y&1);X<l;X+=2){if((y-202)/34>B4[(y&3)*4+(X&3)]+.5){x.fillStyle='#140a18';x.fillRect(X,y,2,1)}}
  // l'onde de choc du titre
  const o=entre(t,P.pas,P.pas+.4);if(o>0&&o<1){x.strokeStyle=o<.5?'#fff6d8':'#ffb040';x.lineWidth=Math.max(1,9*(1-o));x.beginPath();x.ellipse(m,165,40+o*l*.62,14+o*120,0,0,7);x.stroke();x.fillStyle='#1c0b2e';for(let i=0;i<22;i++){const A=i*.285,D=30+o*(110+i%5*34),z=2+i%3*2;x.fillStyle=i%3?'#2a1530':'#ff9630';x.fillRect(m+Math.cos(A)*D*1.5|0,165+Math.sin(A)*D*.7+o*o*50|0,z,z)}}
  titreI(t,0,0);
  // l'entaille
  const s=entre(t,P.sabre-.07,P.sabre+.08);if(s>0&&s<1){const n=sortie(s*1.6),f=Math.max(0,s-.5)*2;x.fillStyle='#ffffff';for(let X=l*f|0;X<l*n;X++){const e_=Math.max(1,Math.sin(X/l*PI)*6*(1-f)|0);x.fillRect(X,Y_PASSE+50-X*26/l-e_/2|0,1,e_)}}
  x.setTransform(1,0,0,1,0,0);
  const v=entre(t,P.affiche,P.affiche+.12);if(v<1){const u=intro.u,c=u32(255,244,214);for(let y=0;y<HI;y++)for(let X=0;X<l;X++)u[y*l+X]=(1-v)*1.05>B4[(y&3)*4+(X&3)]+.55?c:0;intro.fx.putImageData(intro.d,0,0);x.drawImage(intro.fond,0,0);intro.soir=0}}   // d'un seul bloc : pixel par pixel, cette image coûtait 60 ms
/* ---- la boucle ---- */
const calmeI=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const majAttente=()=>{$('titre').classList.toggle('attend',intro.attente||intro.t<FIN_INTRO-.2);$('lancer').hidden=!intro.attente};
function ouvrirIntro(){if(!intro.actif||intro.scene){const calme=calmeI();intro.scene=null;intro.actif=true;intro.attente=!calme&&!intro.vu;intro.t=calme?FIN_INTRO+.9:intro.vu?PLANS.affiche:0;intro.soir=0;intro.dernier=0;if(!calme&&intro.vu)S.generique(intro.t,.6)}intro.vu=1;tailleIntro();majAttente()}
// le premier geste : c'est lui qui ouvre le son
function lancerIntro(){if(!intro.actif||!intro.attente)return false;intro.attente=false;intro.t=0;intro.pas=-1;S.init();S.generique(0);majAttente();return true}
function passerIntro(){if(intro.actif&&!intro.scene&&!intro.attente&&intro.t<FIN_INTRO-.2){if(intro.t<PLANS.sabre-.06){intro.t=PLANS.sabre-.06;S.generique(intro.t)}return true}return false}
function animerIntro(dt){if(!intro.actif||!intro.img)return;if(calmeI()&&intro.dernier)return;intro.dernier=1;tailleIntro();if(intro.scene){peindreScene(intro.t);intro.t+=dt;return}
  if(intro.attente){peindreAttente(intro.t);intro.t+=dt;return}
  const q=S.heureG();if(q!==null&&intro.t<FIN_INTRO){const e=q-intro.t;intro.t=Math.abs(e)>.09?Math.max(0,q):intro.t+Math.max(0,dt+e*.2)}else intro.t+=dt;   // le son mène, l'image suit
  peindreIntro(intro.t);if(intro.t>=FIN_INTRO)S.finG();majAttente()}
/* ---- les scènes : entrée en mission, victoire, défaite. L'affiche de la mission, le héros en grand, des lignes de vitesse au démarrage ---- */
function ouvrirScene(genre,id,qui){S.taireG();intro.attente=false;const k=[genre,id,qui].join();if(intro.scene?.k!==k||!intro.actif){intro.scene={k,genre,id,qui};intro.t=calmeI()?2:0;intro.dernier=0;intro.soir=0}intro.actif=true;tailleIntro()}
function peindreScene(t){const x=intro.x,l=intro.l,s=intro.scene,pas=Math.floor(t*12);if(s.l!==l||s.h!==HI){s.l=l;s.h=HI;s.c=document.createElement('canvas');affiche(s.c,s.id,Math.ceil(l/2)+1,{issue:s.genre==='mission'?'':s.genre,centre:s.genre==='mission'?(s.qui?.4:.62):.6})}
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;const A=AFFICHES[s.id]||AFFICHES.titre;x.fillStyle=A.ciel[0];x.fillRect(0,0,l,HI);x.drawImage(s.c,0,HI-260,s.c.width*2,260);
  if(t<.9){const{u,ang,ray}=intro,n=pas,cr=s.genre==='perdu'?u32(20,10,24):u32(255,244,214),en=u32(20,10,24),b0=50+t*330;for(let i=0;i<u.length;i++){const a=ang[i]*170,k=a|0,h=bruitI(k+n*17),b=b0+bruitI(k*3+n*7)*80,p=Math.abs(a-k-.5)*2;u[i]=ray[i]>b&&h>.4&&p<(ray[i]-b)/80?(h>.72?en:cr):0}intro.fx.putImageData(intro.d,0,0);x.drawImage(intro.fond,0,0)}
  if(s.qui&&s.genre!=='perdu'){const c=s.qui!=='tireuse',e=sortie(entre(t,.08,.3)),so=Math.floor(t*6)%10<5?0:1,Y=HI-164+so,D=s.genre==='mission',X=D?l-(c?212:204)+(1-e)*240:l*.635-(c?138:196)-(1-e)*l*.8;
    if(!c)ruban(X+148,Y+150,1,Math.max(20,l-X-148|0),13,'#d8301e','#8a1622',pas,0);if(c&&D){x.save();x.translate(X+230|0,0);x.scale(-1,1);spI(s.qui,0,Y);x.restore()}else spI(s.qui,X,Y)}
  }
/* ---- un regard qui traverse l'écran : pouvoir d'un héros, arrivée du colosse. Le jeu continue dessous ---- */
let coupe_=null;
const REGARDS={capitaine:['regC','rouge',-300,0],tireuse:['regT','vert',-300,0],dynamiteur:['regD','or',-300,0],infirmiere:['regI','rose',-300,0],costaud:['regB','bleu',-300,0],colosse:['','rouge',0,0]};
function bandeau_(qui){if(calmeI()||!intro.img)return;tailleIntro();const c=$('regard');c.width=intro.l;c.height=92;coupe_={qui,t:0};c.hidden=false}
function animerRegard(dt){if(!coupe_)return;const c=$('regard'),x=c.getContext('2d'),l=c.width,t=coupe_.t,pas=Math.floor(t*12),q=coupe_.qui,a=sortie(entre(t,0,.16)),z=entre(t,.72,.9),dx=(a-1)*l*1.15+z*z*l*1.2|0;coupe_.t+=dt;if(t>.92){coupe_=null;c.hidden=true;return}
  x.imageSmoothingEnabled=false;x.clearRect(0,0,l,92);x.save();x.beginPath();x.moveTo(dx-20,12);x.lineTo(dx+l+20,2);x.lineTo(dx+l+20,80);x.lineTo(dx-20,90);x.closePath();x.clip();fondI(REGARDS[q][1],pas);x.drawImage(intro.fond,0,0);
  if(q==='colosse'){const p=INTRO.p.colosse,k=2.1;x.drawImage(intro.img,p[0],p[1]+66-p[5],p[2],44,dx+l/2-p[2]*k/2|0,0,p[2]*k|0,44*k|0)}else spI(REGARDS[q][0],dx+l/2+REGARDS[q][2]+t*22,REGARDS[q][3],x);x.restore();
  x.fillStyle='#140a18';for(let X=Math.max(0,dx-20);X<Math.min(l,dx+l+20);X++){const y=12-(X-dx+20)/(l+40)*10;x.fillRect(X,y-2|0,1,5);x.fillRect(X,y+76|0,1,5)}}
