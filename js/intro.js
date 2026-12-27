'use strict';
/* L'écran-titre animé, façon générique d'animé des années 90. Images : data/intro.js. Rien ici ne touche au jeu.
   0,0 le regard du capitaine ; 0,5 celui de la tireuse ; 1,0 le colosse allume ses yeux ; 1,6 l'impact ; 1,7 l'affiche et le titre ; 2,7 la boucle calme. */
const FIN_INTRO=2.75,LMIN=384;let HI=240,HAUT=0;                   // HAUT : ciel ajouté sur les écrans presque carrés, pour que le titre tienne en largeur
const intro={t:0,vu:0,dernier:0,l:0,pas:-1,img:null,braises:[],fumees:[],actif:false};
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
let logo=null;
function logoI(){if(logo)return logo;const f=(n,h)=>{const c=document.createElement('canvas'),d=INTRO.l[n];c.width=d.w+44;c.height=h;const g_=c.getContext('2d');d.x.forEach((x,i)=>spI(n+i,x+14,0,g_));return c};return logo={haut:f('haut',64),bas:f('bas',86)}}
function mot(c,X,Y,t,t0,force){const k=entre(t,t0,t0+.13);if(k<=0)return;const e=1+(force-1)*(1-k)**1.6,x=intro.x;if(k<1){x.globalAlpha=.35;const f=e*1.25;x.drawImage(c,X+c.width/2-c.width*f/2|0,Y+c.height/2-c.height*f/2|0,c.width*f|0,c.height*f|0);x.globalAlpha=1;x.drawImage(c,X+c.width/2-c.width*e/2|0,Y+c.height/2-c.height*e/2|0,c.width*e|0,c.height*e|0)}else x.drawImage(c,X|0,Y|0)}
function titreI(t,dx,dy){const x=intro.x,l=intro.l,{haut,bas}=logoI(),X=(l-bas.width)/2+6+dx,Y=120+dy;mot(haut,X+4,Y-43,t,1.78,3.4);
  const coupe=entre(t,2.34,2.4);if(!coupe){mot(bas,X,Y,t,1.98,4.6);return}
  // le coup de sabre : les deux moitiés du mot glissent le long de l'entaille
  const g_=coupe*2,p=(a,b)=>{x.save();x.beginPath();if(a){x.moveTo(0,0);x.lineTo(l,0);x.lineTo(l,Y+30);x.lineTo(0,Y+56)}else{x.moveTo(0,HI);x.lineTo(l,HI);x.lineTo(l,Y+31);x.lineTo(0,Y+57)}x.closePath();x.clip();x.drawImage(bas,X+b|0,Y+(a?-.5:.5)*g_|0);x.restore()};p(1,g_*1.5);p(0,-g_*1.5);
  // un reflet passe sur les lettres, toutes les cinq secondes
  const r=(t-2.7)%5;if(r>0&&r<.55){const q=X-60+r/.55*(bas.width+100);if(!logo.r){logo.r=document.createElement('canvas');logo.r.width=bas.width;logo.r.height=bas.height}const c=logo.r,m=c.getContext('2d');m.globalCompositeOperation='source-over';m.clearRect(0,0,c.width,c.height);m.drawImage(bas,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#fffdf0';m.fillRect(0,0,c.width,c.height);x.save();x.beginPath();for(const[o,e]of[[0,16],[24,5]]){x.moveTo(q+o+20,Y);x.lineTo(q+o+e+20,Y);x.lineTo(q+o+e,Y+86);x.lineTo(q+o,Y+86);x.closePath()}x.clip();x.globalAlpha=.75;x.drawImage(c,X|0,Y|0);x.restore()}}
/* ---- les colonnes de fumée : de grandes volutes qui montent lentement, couleur de feu à la base, noires en haut. Elles ne dépendent que de t ---- */
// La forme d'une volute (s) reste la même toute sa vie : la faire varier avec la hauteur la faisait bouillonner à toute vitesse (0.22.0)
function fumeeIntro(t){const l=intro.l,m=l/2;let f=intro.f;if(!f||f.w!==l+4||f.h!==HI+4)f=intro.f=new Fumee(l+4,HI+4,{max:9999});f.opaque=1;f.l=[];
  // [pied x, pied y, rayon au pied, rayon en haut, penche, pixels par seconde, écart entre deux volutes]
  const bas=HAUT+196,C=[[m-l*.25,bas,24,62,-l*.07,9,11],[m+l*.25,bas,24,62,l*.07,8,11]];if(HAUT>24)C.push([m-56,HAUT+6,8,34,-30,8,6],[m+56,HAUT+6,8,34,30,7.4,6]);
  C.forEach(([X,Y,r0,r1,p,v,e],c)=>{const H=Y+r1*1.3,N=Math.ceil(H/e);for(let i=0;i<N;i++){const a=t*v/H+i/N+c*.37,u=a%1,n=i*7+Math.floor(a)*N+c*31,s=brF(n),s2=brF(n*3+1),r=(r0+(r1-r0)*u**.8)*(.72+s*.5)*Math.min(1,u*7+.2),k=clamp((u-.24)*1.85+(s2-.5)*.08,.07,.999);
    f.l.push({x:X+p*u*u*2+Math.sin(u*5-t*.12+c*2)*r*.16+(s2-.5)*r*1.5+2,y:Y-u*H+2,r:r/1.3,g:'colonne'+(k*16|0),d:k*16|0,k:1,V:1000,t:300+t*.16,c:0,s,vx:0,vy:0})}})}
/* ---- une image de la séquence ---- */
function peindreIntro(t){const x=intro.x,l=intro.l,pas=Math.floor(t*12),neuf=pas!==intro.pas;intro.pas=pas;const fond=()=>x.drawImage(intro.fond,0,-HAUT);x.setTransform(1,0,0,1,0,HAUT);x.globalAlpha=1;
  if(t<1.02){                                 // les deux regards
    x.fillStyle='#140a18';x.fillRect(0,-HAUT,l,HI);const a=sortie(entre(t,0,.2)),b=sortie(entre(t,.44,.62)),m=l/2-280,q=t<.44?0:Math.sin(t*90)*3*(1-entre(t,.44,.7));
    bande('yeuxC',[[(a-1)*l*1.3,6],[l*a+(a-1)*l*.3,-4],[l*a+(a-1)*l*.3,112],[(a-1)*l*1.3,126]],m+70+(a-1)*l*1.2+t*16,q,'rouge',pas);
    if(b>0)bande('yeuxT',[[(1-b)*l*1.3,132+q],[l+(1-b)*l,118+q],[l+(1-b)*l,236],[(1-b)*l*1.3,246]],m-20+(1-b)*l*1.2-t*16,120+q,'vert',pas);
    if(t>.28&&t<.46)etoileI(m+318+t*16,98,Math.sin(entre(t,.28,.46)*PI)*22|0);if(t>.74&&t<.94)etoileI(m+300-t*16,184,Math.sin(entre(t,.74,.94)*PI)*22|0);return}
  if(t<1.58){                                 // le colosse sort de l'ombre et ouvre les yeux
    const k=entre(t,1.02,1.58),s=(t<1.3?1:3)*(pas&1?1:-1);fondI('nuit',pas);fond();const z=1.25+k*.35;x.save();grosI('colosse',l/2+s,150-k*18,z);x.restore();
    if(t<1.24){x.fillStyle='#120814';for(const q of[-1,1])x.fillRect(l/2+s+q*35*z-16*z|0,146-k*18-3*z|0,32*z|0,13*z|0)}
    else{const f=entre(t,1.24,1.34),Y=150-k*18+(90-87)*z|0;for(const q of[-1,1]){etoileI(l/2+q*36*z|0,Y|0,(34*Math.sin(Math.min(1,f)*PI*.75)+6)|0,'#fff2b0');}}
    return}
  if(t<1.68){                                 // une seule image d'impact, à l'encre
    fondI('impact',7);fond();return}
  if(neuf||!intro.soir){fondI('soir',Math.floor(t*12));intro.soir=1}
  const choc=Math.max(0,1-entre(t,1.98,2.34))*(t>1.98?6:0)+Math.max(0,1-entre(t,1.78,1.95))*(t>1.78?3:0)+Math.max(0,1-entre(t,2.34,2.5))*(t>2.34?3:0),dx=Math.round(Math.sin(t*97)*choc),dy=Math.round(Math.cos(t*83)*choc);
  fond();x.translate(dx,dy);
  // nuages et fumées
  x.fillStyle='#76183f';for(let i=0;i<7;i++){const w=60+i*17%50,X=((i*97+t*(3+i%3*2))%(l+160))-120|0,Y=18+i*19%90|0;for(let j=0;j<4;j++)x.fillRect(X+j*7,Y-j,w-j*15,1)}
  const m=l/2,vie=Math.floor(t*6);x.fillStyle='#2a1530';if(HAUT)for(const q of[-1,1])x.fillRect(m+q*55-6|0,-30,11,40);spI('colosse',m-120,4+(vie%8<4?0:1));
  fumeeIntro(t);x.save();x.setTransform(1,0,0,1,dx,dy);x.translate(-2,-2);intro.f.peindre(x,0,0,l+4,HI+4);x.restore();
  // le no man's land, à contre-jour : crête, piquets et barbelés
  x.fillStyle='#1c0b2e';for(let X=-8;X<l+8;X+=2)x.fillRect(X,168+Math.sin(X/31)*4+Math.sin(X/11)*2|0,2,HI);for(let i=-1;i<l/38+1;i++){const X=i*38+i*i%7,Y=170+Math.sin(X/31)*4|0;for(let j=0;j<22;j++){x.fillRect(X+j*.5|0,Y+4-j,2,1);x.fillRect(X+11-j*.5|0,Y+4-j,2,1)}for(let j=0;j<38;j++)for(const q of[-10,-3])x.fillRect(X+5+j,Y+q+Math.sin(j/38*PI)*4|0,1,1)}
  const lueur=Math.sin(t*2.2)>.2?1:0;x.fillStyle='#fff2b0';for(const q of[-1,1])if(lueur)x.fillRect(m+q*36-9|0,93,18,1);
  // les héros bondissent, puis respirent
  const R=clamp((l-520)*.18,-52,0),a=sortie(entre(t,1.7,1.9)),b=sortie(entre(t,1.76,1.96)),so=vie%10<5?0:1,cX=R-42+(a-1)*230,tX=l-190-R+(1-b)*230,Yh=28;
  ruban(tX+148,Yh+150,1,74,13,'#d8301e','#8a1622',pas,0);ruban(tX+150,Yh+158,1,54,10,'#ff6a42','#a81c1c',pas,1.4);
  spI('capitaineT',cX,Yh+so);spI('tireuse',tX,Yh+(so^1));
  // ils clignent des yeux
  if(t>3&&t%4.3<.1){x.fillStyle='#b8683c';x.fillRect(cX+75,Yh+so+83,22,10);x.fillRect(cX+113,Yh+so+82,13,8);x.fillStyle='#140a18';x.fillRect(cX+74,Yh+so+92,24,2);x.fillRect(cX+113,Yh+so+89,14,2)}
  if(t>3&&(t+1.7)%3.7<.1){const q=X=>tX+229-X;x.fillStyle='#b8683c';x.fillRect(q(98),Yh+(so^1)+70,26,18);x.fillRect(q(125),Yh+(so^1)+68,15,17);x.fillStyle='#140a18';x.fillRect(q(98),Yh+(so^1)+87,27,2);x.fillRect(q(125),Yh+(so^1)+84,15,2)}
  const e=(t-2.5)%6;if(e>0&&e<.35)etoileI(cX+210,Yh+10,Math.sin(e/.35*PI)*17|0);
  // braises
  for(let i=0;i<34;i++){const v=(t*(.12+bruitI(i)*.16)+bruitI(i*3))%1,X=(bruitI(i*7)*l+Math.sin(t*1.3+i)*9+v*26)%l,Y=240-v*(HI+20);x.fillStyle=i%3?'#ff9630':'#ffe88a';x.fillRect(X|0,Y|0,i%5?1:2,i%5?1:2)}
  // bas de l'image assombri, pour les boutons
  for(let y=202;y<248;y++)for(let X=-(y&1);X<l;X+=2){if((y-202)/34>B4[(y&3)*4+(X&3)]+.5){x.fillStyle='#140a18';x.fillRect(X,y,2,1)}}
  // l'onde de choc du titre
  const o=entre(t,1.98+.13,2.5);if(o>0&&o<1){x.strokeStyle=o<.5?'#fff6d8':'#ffb040';x.lineWidth=Math.max(1,9*(1-o));x.beginPath();x.ellipse(m,165,40+o*l*.62,14+o*120,0,0,7);x.stroke();x.fillStyle='#1c0b2e';for(let i=0;i<22;i++){const A=i*.285,D=30+o*(110+i%5*34),z=2+i%3*2;x.fillStyle=i%3?'#2a1530':'#ff9630';x.fillRect(m+Math.cos(A)*D*1.5|0,165+Math.sin(A)*D*.7+o*o*50|0,z,z)}}
  titreI(t,0,0);
  // l'entaille
  const s=entre(t,2.27,2.42);if(s>0&&s<1){const n=sortie(s*1.6),f=Math.max(0,s-.5)*2;x.fillStyle='#ffffff';for(let X=l*f|0;X<l*n;X++){const e_=Math.max(1,Math.sin(X/l*PI)*6*(1-f)|0);x.fillRect(X,177-X*26/l-e_/2|0,1,e_)}}
  x.setTransform(1,0,0,1,0,0);
  const v=entre(t,1.68,1.8);if(v<1){x.fillStyle='#fff4d6';for(let y=0;y<HI;y++)for(let X=0;X<l;X+=1)if((1-v)*1.05>B4[(y&3)*4+(X&3)]+.55)x.fillRect(X,y,1,1)}}
/* ---- la boucle ---- */
const calmeI=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function ouvrirIntro(){if(!intro.actif||intro.scene){intro.scene=null;intro.actif=true;intro.t=calmeI()?FIN_INTRO+.9:intro.vu?1.68:0;intro.soir=0;intro.dernier=0}intro.vu=1;$('titre').classList.toggle('attend',intro.t<FIN_INTRO-.2);tailleIntro()}
function passerIntro(){if(intro.actif&&intro.t<FIN_INTRO-.2){intro.t=Math.max(intro.t,2.42);return true}return false}
function animerIntro(dt){if(!intro.actif||!intro.img)return;if(calmeI()&&intro.dernier)return;intro.dernier=1;tailleIntro();if(intro.scene){peindreScene(intro.t);intro.t+=dt;return}peindreIntro(intro.t);intro.t+=dt;$('titre').classList.toggle('attend',intro.t<FIN_INTRO-.2)}
/* ---- les scènes : entrée en mission, victoire, défaite. L'affiche de la mission, le héros en grand, des lignes de vitesse au démarrage ---- */
function ouvrirScene(genre,id,qui){const k=[genre,id,qui].join();if(intro.scene?.k!==k||!intro.actif){intro.scene={k,genre,id,qui};intro.t=calmeI()?2:0;intro.dernier=0;intro.soir=0}intro.actif=true;tailleIntro()}
function peindreScene(t){const x=intro.x,l=intro.l,s=intro.scene,pas=Math.floor(t*12);if(s.l!==l||s.h!==HI){s.l=l;s.h=HI;s.c=document.createElement('canvas');affiche(s.c,s.id,Math.ceil(l/2)+1,{issue:s.genre==='mission'?'':s.genre,centre:s.genre==='mission'?(s.qui?.4:.62):.6})}
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;const A=AFFICHES[s.id]||AFFICHES.titre;x.fillStyle=A.ciel[0];x.fillRect(0,0,l,HI);x.drawImage(s.c,0,HI-260,s.c.width*2,260);
  if(t<.9){const{u,ang,ray}=intro,n=pas,cr=s.genre==='perdu'?u32(20,10,24):u32(255,244,214),en=u32(20,10,24),b0=50+t*330;for(let i=0;i<u.length;i++){const a=ang[i]*170,k=a|0,h=bruitI(k+n*17),b=b0+bruitI(k*3+n*7)*80,p=Math.abs(a-k-.5)*2;u[i]=ray[i]>b&&h>.4&&p<(ray[i]-b)/80?(h>.72?en:cr):0}intro.fx.putImageData(intro.d,0,0);x.drawImage(intro.fond,0,0)}
  if(s.qui&&s.genre!=='perdu'){const c=s.qui!=='tireuse',e=sortie(entre(t,.08,.3)),so=Math.floor(t*6)%10<5?0:1,Y=HI-212+so,D=s.genre==='mission',X=D?l-(c?212:204)+(1-e)*240:l*.635-(c?138:196)-(1-e)*l*.8;
    if(!c)ruban(X+148,Y+150,1,Math.max(20,l-X-148|0),13,'#d8301e','#8a1622',pas,0);if(c&&D){x.save();x.translate(X+230|0,0);x.scale(-1,1);spI(s.qui,0,Y);x.restore()}else spI(s.qui,X,Y)}
  }
/* ---- un regard qui traverse l'écran : pouvoir d'un héros, arrivée du colosse. Le jeu continue dessous ---- */
let coupe_=null;
const REGARDS={capitaine:['yeuxC','rouge',-240,-32],tireuse:['yeuxT','vert',-250,-34],dynamiteur:['yeuxD','or',-480,-18],infirmiere:['yeuxI','rose',-480,-18],costaud:['yeuxB','bleu',-480,-18],colosse:['','rouge',0,0]};
function bandeau_(qui){if(calmeI()||!intro.img)return;tailleIntro();const c=$('regard');c.width=intro.l;c.height=92;coupe_={qui,t:0};c.hidden=false}
function animerRegard(dt){if(!coupe_)return;const c=$('regard'),x=c.getContext('2d'),l=c.width,t=coupe_.t,pas=Math.floor(t*12),q=coupe_.qui,a=sortie(entre(t,0,.16)),z=entre(t,.72,.9),dx=(a-1)*l*1.15+z*z*l*1.2|0;coupe_.t+=dt;if(t>.92){coupe_=null;c.hidden=true;return}
  x.imageSmoothingEnabled=false;x.clearRect(0,0,l,92);x.save();x.beginPath();x.moveTo(dx-20,12);x.lineTo(dx+l+20,2);x.lineTo(dx+l+20,80);x.lineTo(dx-20,90);x.closePath();x.clip();fondI(REGARDS[q][1],pas);x.drawImage(intro.fond,0,0);
  if(q==='colosse'){const p=INTRO.p.colosse,k=2.1;x.drawImage(intro.img,p[0],p[1]+66-p[5],p[2],44,dx+l/2-p[2]*k/2|0,0,p[2]*k|0,44*k|0)}else spI(REGARDS[q][0],dx+l/2+REGARDS[q][2]+t*22,REGARDS[q][3],x);x.restore();
  x.fillStyle='#140a18';for(let X=Math.max(0,dx-20);X<Math.min(l,dx+l+20);X++){const y=12-(X-dx+20)/(l+40)*10;x.fillRect(X,y-2|0,1,5);x.fillRect(X,y+76|0,1,5)}}
