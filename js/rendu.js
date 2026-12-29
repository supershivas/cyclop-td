'use strict';
// Le dessin. Le monde est couché : écran X = HT-1-y (l'ennemi à droite), écran Y = x. cam est en pixels du monde affiché.
const $=i=>document.getElementById(i),F=ATLAS.frames;
const cv=$('c'),g=cv.getContext('2d'),img=new Image(),scene=$('scene');
const TACTILE=matchMedia('(pointer:coarse)').matches;
let vw=400,vh=200,ech=2,cam={x:0,y:0},debout_=false,zoom=null,sec=!matchMedia('(prefers-reduced-motion:reduce)').matches;
let tq=false,pileD=null,dessus=[],coupe=0;       // vue de trois quarts : js/debout.js
const HAUTBAR=62,BASBAR=92;                      // marges où la carte peut glisser sous les boutons
const PX=(x,y)=>Math.round(HT-1-y-cam.x),PY=(x,y)=>Math.round(x-cam.y);
const enVue=(x,y,m=34)=>{const X=HT-1-y-cam.x,Y=x-cam.y;return X>-m&&X<vw+m&&Y>-m&&Y<vh+m};
const dS=a=>((Math.round(a/(PI/8))+4)%16+16)%16;   // la même en seize, pour les pièces lourdes et les véhicules
const dE=a=>(dir8(a)+2)%8;                       // angle du monde -> rangée de la planche, un quart de tour plus loin
function spr(n,i,x,y,ox=0,oy=0){if(tq&&debout(n,i,x,y,ox,oy))return;const q=F[n],f=q[i%q.length];g.drawImage(img,f[0],f[1],f[2],f[3],Math.round(HT-1-y-cam.x-f[2]/2+ox),Math.round(x-cam.y-f[3]/2+oy),f[2],f[3])}
const COUCHE={fantassin:'de',grenadier:'e_grenadier',officier:'e_officier',flamme:'e_flamme',gazier:'e_gazier',mitrailleur:'e_mitrailleur',cuirasse:'e_cuirasse'};   // qui se plaque au sol sous les balles
const poilu=s=>(fr().tenue||'fr')+'_'+s;
function borner(){const a=X0-HAUTBAR/ech-4,b=X1-vh+BASBAR/ech+4;cam.x=vw>HT?(HT-vw)/2:clamp(cam.x,0,HT-vw);cam.y=a>b?(a+b)/2:clamp(cam.y,a,b)}
let lc,lg,lim,ld,lb,lj,lw,lh;const ombre=document.createElement('canvas');lg=ombre.getContext('2d');
// Taille réelle de l'écran. Installé sur iPhone, innerHeight oublie la barre d'état (47 à 62 points) : une bande restait vide au bout du terrain.
function fenetre(){let w=innerWidth,h=innerHeight;if(navigator.standalone===true){const a=Math.min(screen.width,screen.height),b=Math.max(screen.width,screen.height),H=h>w?b:a,L=h>w?a:b;if(H>h&&H-h<90&&Math.abs(L-w)<2)h=H}return[w,h]}
function crans(){                                // échelles possibles : pixels d'écran entiers, du plus large au plus près
  const[iw,ih]=fenetre(),h=debout_?iw:ih,w=debout_?ih:iw,dpr=devicePixelRatio||1,l=[];for(let k=1;k<=12;k++){const e=k/dpr;if(w/e<=HT&&h/e<=560&&h/e>=120)l.push(e)}return l.length?l:[Math.max(1/dpr,w/HT)]}
function tailler(){
  const[iw,ih]=fenetre();document.documentElement.style.height=document.body.style.height=ih>innerHeight?ih+'px':'';debout_=TACTILE&&ih>iw;const w=debout_?ih:iw,h=debout_?iw:ih,cx=cam.x+vw/2,cy=cam.y+vh/2;
  scene.style.width=w+'px';scene.style.height=h+'px';scene.style.transform=debout_?`translateX(${iw}px) rotate(90deg)`:'';scene.classList.toggle('debout',debout_);
  const l=crans(),but=zoom||h/(TACTILE?305:360);ech=l.reduce((a,b)=>Math.abs(b-but)<Math.abs(a-but)?b:a);
  vw=Math.ceil(w/ech);vh=Math.ceil(h/ech);cv.width=vw;cv.height=vh;cv.style.width=vw*ech+'px';cv.style.height=vh*ech+'px';g.imageSmoothingEnabled=false;
  lw=(vw>>1)+2;lh=(vh>>1)+2;ombre.width=lw;ombre.height=lh;lim=lg.createImageData(lw,lh);ld=new Uint32Array(lim.data.buffer);lb=new Float32Array(lw*lh);lc=new Float32Array(lw*lh);lj=new Float32Array(lw*lh);cam.x=cx-vw/2;cam.y=cy-vh/2;borner()}
function zoomer(s){const l=crans(),i=l.indexOf(ech),n=clamp((i<0?0:i)+s,0,l.length-1);if(l[n]!==ech){zoom=l[n];tailler()}}
addEventListener('resize',tailler);
function centrer(x=W/2,y=640){cam.x=HT-1-y-vw/2;cam.y=x-vh/2;borner()}
/* ---------- lumière ---------- */
function halo(buf,x,y,r,k,plat){const cx=(HT-1-y)/2-(cam.x>>1),cy=x/2-(cam.y>>1),q=r/2,x0=Math.max(0,cx-q|0),x1=Math.min(lw-1,cx+q|0),y0=Math.max(0,cy-q|0),y1=Math.min(lh-1,cy+q|0);
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const d=Math.hypot(i-cx,j-cy)/q;if(d<1){const v=k*(d<plat?1:(1-d)/(1-plat)),p=j*lw+i;if(v>buf[p])buf[p]=v}}}
function faisceau(n){const ox=cam.x>>1,oy=cam.y>>1,hw=st(n).large-.04,port=porteeDe(n),a0=n.cible?n.a:-PI/2+Math.sin(T*.5+n.k)*.7,z=zDe(n.id,n.x,n.y);
  for(let r=0;r<=90;r++){const u=r/90*2-1,a=a0+u*hw,ca=Math.cos(a),sa=Math.sin(a);let max=-99;
    for(let d=11;d<port;d+=2.5){const x=n.x+ca*d,y=n.y+sa*d,xe=HT-1-y;if(x<0||x>=W||y<0||y>=HT)break;const h=H[(y|0)*W+(x|0)],p=(h-z)/d;
      if((h+.34-z)/d>=max){const i=(xe>>1)-ox,j=(x>>1)-oy;if(i>=0&&j>=0&&i<lw-1&&j<lh-1){const v=(1-u*u*.4)*(1-d/port*.25),q=j*lw+i;if(v>lb[q])lb[q]=v;if(v>lb[q+1])lb[q+1]=v;if(v>lb[q+lw])lb[q+lw]=v}}
      if(p>max)max=p}}}
function eclairer(){
  const nu=Math.max(nuit(),fr().noir||0),bn=brume*.8+flocons*.15;if(nu<.04&&bn<.04&&!eclairs.length&&!feux.length&&!arbres.some(t=>t.feu)&&!fr().brasier)return;const f_=fr(),bc=f_.brumeC;
  lb.fill(0);lc.fill(0);lj.fill(0);if(obscur>.12)for(const d of defs)if(d.id==='projecteur')faisceau(d);lj.set(lb);
  for(const d of defs)if(!DEFENSES[d.id].trait&&enVue(d.x,d.y,60))halo(lb,d.x,d.y,64,.6,.3);
  for(const t of arbres)if(t.feu){const q=f_.brasier?30:0;halo(lb,t.x,t.y,56+q,.9,.2);halo(lc,t.x,t.y,46+q,1,.1)}for(const d of decor)if((d.foyer||d.n==='feu')&&enVue(d.x,d.y,60)){halo(lb,d.x,d.y,60,.9,.2);halo(lc,d.x,d.y,50,1,.1)}for(const f of feux){halo(lb,f.x,f.y,34,.8,.2);halo(lc,f.x,f.y,28,.9,.1)}
  for(const e of eclairs){halo(lb,e.x,e.y,e.r,Math.min(1,e.t/.3),.3);halo(lc,e.x,e.y,e.r*.7,Math.min(1,e.t/.3),.1)}
  const ox=cam.x>>1,oy=cam.y>>1,cr=clamp(1-Math.abs(nu-.3)/.3,0,1),fond=f_.nuitC?(f_.nuitC[2]<<16)|(f_.nuitC[1]<<8)|f_.nuitC[0]:((22+cr*10|0)<<16)|((14+cr*14|0)<<8)|(10+cr*62|0),pas=20*nu*(f_.clair??1)*(1-flash*.8),gris=bc?(bc[2]<<16)|(bc[1]<<8)|bc[0]:nu>.5?(92<<16)|(84<<8)|78:(168<<16)|(166<<8)|160;
  for(let j=0;j<lh;j++)for(let i=0;i<lw;i++){const p=j*lw+i,b=B4[((j+oy)&3)*4+((i+ox)&3)],n=clamp(Math.floor((1-lb[p])*5+b*.95+.5),0,5);let c=n?((n*pas|0)<<24)|fond:0;
    if(lj[p]>.3)c=((lj[p]>.55+b*.3?58:32)<<24)|(120<<16)|(205<<8)|255;
    if(n<4&&lc[p]>0){const q=Math.floor(lc[p]*3+b);if(q>0)c=((q*26)<<24)|(28<<16)|(110<<8)|230}
    if(bn>.04&&!f_.doux&&lj[p]<.3&&bn*(1-lb[p]*.7)*.62>b+.5)c=(96<<24)|gris;
    ld[p]=c}
  lg.putImageData(lim,0,0);g.drawImage(ombre,-(cam.x&1),-(cam.y&1),lw*2,lh*2)}
/* ---------- petites formes ---------- */
const cercle=(X,Y,r,n,s,o=0)=>{for(let i=0;i<n;i++){const a=i/n*2*PI+o;g.fillRect(Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r),s,s)}};
// Les barres de vie : rouges pour tout le monde (0.34.0, demande de Jérôme). Sous un tiers, elles clignotent. Le héros montre toujours la sienne, et l'or de son expérience dessous.
const barre_=(X,Y,k,l,a,b,f)=>{X-=l>>1;g.fillStyle='#140a18';g.fillRect(X-1,Y,l+2,4);g.fillStyle=f;g.fillRect(X,Y+1,l,2);const w=k>0?Math.max(1,Math.round(l*k)):0;g.fillStyle=a;g.fillRect(X,Y+1,w,1);g.fillStyle=b;g.fillRect(X,Y+2,w,1)};
const jauge=(X,Y,k,l=14)=>k<.34&&T*6&1?barre_(X,Y,k,l,'#ffe0d0','#ff8a6a','#5a1218'):barre_(X,Y,k,l,'#ff6a50','#d8281e','#4a0e16');
// Les ponts : leur barre de vie, et le pont militaire de bois que l'ennemi rebâtit, k allant de 0 à 1. Demande de Jérôme (0.45.0) : on doit voir les étapes.
// Pieux battus sur les rives, bateaux amenés un par un, poutres poussées des deux bords, planches clouées une à une, puis les cordes.
const ETAPES_P={pieux:[0,.17],bateaux:[.17,.47],poutres:[.47,.62],planches:[.62,.93],cordes:[.93,1]},etapeP=(n,k)=>{const[a,b]=ETAPES_P[n];return clamp((k-a)/(b-a),0,1)};
const PIEUX_P=[[1,-13],[-1,13],[-1,-13],[1,13]];      // rive (1 à gauche de l'écran), rangée : l'ordre où on les bat
const bateauP=(k,i)=>{const e=clamp(etapeP('bateaux',k)*3-i,0,1);return[e,(1-e*e*(3-2*e))*-74]};
function pontBois(p,k){const Y=PY(p.x,p.y)|0,L=p.demi*2+10,X0_=PX(p.x,p.y+p.demi+5)|0,R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)},N=Math.ceil(L/4);
  [.24,.76,.5].forEach((c,i)=>{const[e,dy]=bateauP(k,i);if(e<=0)return;const x=X0_+(L*c|0),b=Y+dy+Math.sin(T*2+c*9)*.8|0;
    if(e<1){g.globalAlpha=.6;for(let j=0;j<3;j++){const w=5+j*4+(T*6+j&1);R('#dceaf0',x-w,b-24-j*5,3,1);R('#dceaf0',x+w-3,b-24-j*5,3,1)}g.globalAlpha=1}   // le sillage
    R('#160f16',x-6,b-21,12,43);R('#160f16',x-4,b-23,8,47);R('#5f6a50',x-5,b-20,10,41);R('#82906a',x-5,b-20,3,41);R('#3c4436',x+3,b-20,2,41);
    if(k<ETAPES_P.poutres[1]){R('#2a2f26',x-2,b-16,4,33);for(const q of[-11,0,11])R('#9a7448',x-4,b+q,8,2)}});                                          // vide : on voit le fond et les bancs
  const q=etapeP('poutres',k)*L/2|0;if(q)for(const y of[-10,8])for(const x of[X0_-3,X0_+L+3-q]){R('#1c1216',x-1,Y+y-1,q+2,6);R('#8a6238',x,Y+y,q,4);R('#c79a60',x,Y+y,q,1);for(let i=5;i<q;i+=11)R('#5b3c22',x+i,Y+y+1,1,3)}
  const pose=etapeP('planches',k)*N/2;for(let n=0;n<N;n++){const m=Math.min(n,N-1-n),f=clamp(pose-m,0,1);if(f<=0)continue;const x=X0_+n*4,h=f<.35?Math.round((1-f/.35)*9):0,j=(n*28%5)-2;
    if(h){g.globalAlpha=.35;R('#120a14',x,Y-12,4,26);g.globalAlpha=1}
    R('#1c1216',x,Y-14-h,4,29);R(['#b98a52','#a87a45','#c79a60'][n%3],x,Y-13-h+(j>1),3,26);R('#d9b27a',x,Y-13-h+(j>1),3,1);if(f>.6){R('#5b3c22',x+1,Y-9,1,1);R('#5b3c22',x+1,Y+8,1,1)}}
  PIEUX_P.forEach(([s,y],i)=>{const f=clamp(etapeP('pieux',k)*4-i,0,1);if(f<=0)return;const x=s>0?X0_-4:X0_+L+1,h=17-Math.floor(f*4)*2;R('#1c1216',x-1,Y+y-h-1,5,h+3);R('#8a6238',x,Y+y-h,3,h+1);R('#d9b27a',x,Y+y-h,3,2);R('#c79a60',x,Y+y-h+2,1,h-1)});
  const c=etapeP('cordes',k)*L/2;if(c)for(const y of[-14,13])for(let i=0;i<L;i++)if(Math.min(i,L-1-i)<c){if(i%12===0){R('#1c1216',X0_+i-1,Y+y-7,4,8);R('#8a6238',X0_+i,Y+y-6,2,6)}else if(i%12>2)R('#d8c79a',X0_+i,Y+y-4+(i%12>4&&i%12<10),1,1)}}
// Ceux qui le bâtissent : deux par rive, sans fusil. i va d'une rive à l'autre, en pixels d'écran ; o est l'écart en travers du pont
function batisseurs(p,k){const L=p.demi*2+10,Y=PY(p.x,p.y)|0,X0_=PX(p.x,p.y+p.demi+5)|0,homme=(i,o,a,marche,n)=>{const x=p.x+o,y=p.y+p.demi+5-i;spr('ombre',0,x,y,2,3);qui_((.3+n*.17)%1,2);spr('de_marche',dE(a)*4+(marche?Math.floor(T*7+n)&3:0),x,y);qui_(null);return[PX(x,y)|0,PY(x,y)|0]};
  const D_=-PI/2,G=PI/2,R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)},masse=([X,Y],s,n)=>{const b=Math.sin(T*7+n)>0;dessus.push(()=>{const x=X+s*7,y=Y-(b?19:9);R('#1c1216',x-4,y-3,8,6);R('#9aa3ad',x-3,y-2,6,4);R('#e0e6ea',x-3,y-2,6,1);R('#1c1216',Math.min(x,x-s*5)-1,y+3,7,3);R('#b98a52',Math.min(x,x-s*5),y+4,5,1);if(!b)for(let j=0;j<3;j++)R('#ffe9a0',x+s*(4+j*2),y+1-j*2,1,1)})};
  const loin=k<ETAPES_P.bateaux[0]?'pieux':k<ETAPES_P.poutres[0]?'bateaux':k<ETAPES_P.planches[0]?'poutres':k<ETAPES_P.cordes[0]?'planches':'cordes';
  for(const s of[1,-1]){const de=i=>s>0?i:L-i,a=s>0?D_:G;                                                                                      // de(i) : i pixels depuis la rive de ce côté
    if(loin==='pieux'){const n=Math.min(3,etapeP('pieux',k)*4|0),y=PIEUX_P[n][0]===s?PIEUX_P[n][1]:0;const m=homme(de(-13),y+2,a,0,s);if(PIEUX_P[n][0]===s)masse(m,s,s);homme(de(-24),-7*s,a,0,s+3)}
    else if(loin==='bateaux'){homme(de(-10),-6,a,0,s);homme(de(-19),7,a,1,s+3)}
    else if(loin==='poutres'){homme(de(-8),-8,a,1,s);homme(de(-15),10,a,1,s+3)}
    else{const f=loin==='planches'?etapeP('planches',k)*L/2:L/2-8;masse(homme(de(Math.max(-8,f-9)),-7,a,0,s),s,s*2);
      const u=(T*.42+(s>0?0:.5))%1,va=u<.5,i=(va?u*2:2-u*2)*(f+12)-20,[X,Z]=homme(de(i),8,va?a:-a,1,s+3);if(va&&loin==='planches')dessus.push(()=>{R('#1c1216',X-10,Z-14,20,5);R('#c79a60',X-9,Z-13,18,3);R('#e6c48c',X-9,Z-13,18,1)})}}   // l'un cloue au bout, l'autre fait la navette avec une planche
  if(loin==='bateaux'){const i=Math.min(2,etapeP('bateaux',k)*3|0),[e,dy]=bateauP(k,i);const[X,Z]=homme(L*[.24,.76,.5][i],dy+6,PI/2*0,0,i+7),b=Math.sin(T*3)*3;dessus.push(()=>{for(let j=0;j<24;j++)R(j&1?'#8a6238':'#b98a52',X+5+b*j/24,Z-18+j,2,1)});}}   // le batelier, à la perche
function dessinerPonts(){for(const p of ponts)if(enVue(p.x,p.y,60)){const X=PX(p.x,p.y)|0,Y=PY(p.x,p.y)|0,k=p.vif?1:p.refait||0;
    if(tq&&p.vif&&!p.bois){spr('t_rail',0,p.x-12,p.y);spr('t_rail_bas',0,p.x+12,p.y)}
    if((p.bois&&p.vif)||k>0)pontBois(p,k);
    if(!p.vif&&k>0&&phase==='vague')batisseurs(p,k);
    if(etat==='jeu'&&!pause&&!solide(p)){const f=()=>{if(p.vif){const q=clamp((p.pv??PONT.pv)/pvPont(p),0,1);g.fillStyle='#140a18';g.fillRect(X-21,Y-31,42,7);jaugeP(X,Y-30,q,38,p.mal>0?'#fff0d8':'#ff6a50',p.mal>0?'#ffb090':'#d8281e','#4a0e16')}else if(k>0){g.fillStyle='#140a18';g.fillRect(X-21,Y-31,42,7);jaugeP(X,Y-30,k,38,'#f4d48a','#b98a52','#3a2a1c')}};tq?dessus.push(f):f()}}}
const jaugeP=(X,Y,k,l,a,b,f)=>{X-=l>>1;g.fillStyle=f;g.fillRect(X,Y,l,5);const w=Math.round(l*k);g.fillStyle=b;g.fillRect(X,Y,w,5);g.fillStyle=a;g.fillRect(X,Y,w,2)};
const cadre4=(X,Y,r,c,l=5)=>{g.fillStyle=c;for(const[a,b,w,h]of[[-r,-r,l,1],[-r,-r,1,l],[r-l+1,-r,l,1],[r,-r,1,l],[-r,r,l,1],[-r,r-l+1,1,l],[r-l+1,r,l,1],[r,r-l+1,1,l]])g.fillRect(X+a,Y+b,w,h)};
const pluie=Array.from({length:260},()=>({x:rnd(1000),y:rnd(440),v:rnd(270,380)})),neiges=Array.from({length:240},()=>({x:rnd(1000),y:rnd(440),v:rnd(18,42)}));
/* ---------- animations ---------- */
// Tout se déduit de l'heure du dernier coup (tire, tirs, lance), du chantier (ne, trav) et de T : le dessin ne change jamais la partie.
// Seule mémoire : la place des hommes à l'écran, pour qu'ils marchent au lieu de sauter.
const places=new Map();let dtR=.016;
const depuis=t=>t===undefined||T<t?99:T-t;
const poseTir=t=>t<.12?1:t>.5&&t<1.15?2:0;       // recul, puis culasse, puis en joue
// La flamme sort toujours du bout de l'arme (0.40.1, demande de Jérôme). Pour un homme, ce bout se lit dans son image : le pixel le plus avancé du côté où il tire.
// gueules_ : les bouches à feu de cette image, pour que la balle et l'obus partent du même point que la flamme (dessin seul).
let gueules_=[];const noterG=(x,y,X,Y)=>{gueules_.push({x,y,X:X-PX(x,y),Y:Y-PY(x,y)})},gueuleDe=(x,y)=>{let b=null,q=26;for(const u of gueules_){const l=Math.hypot(u.x-x,u.y-y);if(l<q){q=l;b=u}}return b&&[PX(b.x,b.y)+b.X-PX(x,y),PY(b.x,b.y)+b.Y-PY(x,y)]};
const bouts_=new Map(),toileB=document.createElement('canvas');
function boutIm(n,i,r){if(n.startsWith('de_')&&(fr().tenue||'fr')==='fr')n='d16'+n.slice(2);const k=n+i;if(bouts_.has(k))return bouts_.get(k);const f=D[n]?.[i];if(!f||!deboutPour())return null;
  const c=toileB.getContext('2d',{willReadFrequently:true}),w=toileB.width=f[2],h=toileB.height=f[3];c.drawImage(imgD,f[0],f[1],w,h,0,0,w,h);const q=c.getImageData(0,0,w,h).data,A=r*PI/4,ux=Math.abs(Math.cos(A))>.1?Math.sign(Math.cos(A)):0,uy=ux?0:Math.sin(A);let m=-1e9,x=0,y=0,o=0;
  for(let v=0;v<h;v++)for(let u=0;u<w;u++)if(q[(v*w+u)*4+3]>90){const p=u*ux+v*uy;if(p>m+.5){m=p;x=y=o=0}if(p>m-.5){x+=u;y+=v;o++}}
  const b=[x/o-f[4],y/o-f[5]];bouts_.set(k,b);return b}
// n, i : l'image du tireur ; par : combien d'images par direction. Un fusil dessiné à plat garde une flamme à plat, même quand l'homme vise de biais.
function flammeH(n,i,par,x,y,t,sacs=0){if(mission.neige||t>=.1)return;let r=i/par|0;const b=boutIm(n,i,r);if(!b)return;const uy=Math.sin(r*PI/4),fond=PY(x,y)+(uy>.1?uy*(10+sacs):uy<-.1?uy*10:4);if(r&1){const p=r===1||r===7?0:4,q=boutIm(n,p*par+i%par,p);if(q&&Math.abs(q[1]-b[1])<2)r=p}noterG(x,y,PX(x,y)+b[0],PY(x,y)+b[1]+4);spr('bouche',r*2+(t<.05?0:1),x,y,Math.round(b[0]),Math.round(b[1])+7);if(pileD){const q=pileD[pileD.length-1];q[0]=fond}}
// Pour une pièce ou un engin, la même projection que ses images (Sol.p dans debout_outils.py) : u vers l'avant, v sur le côté, z la hauteur.
const bout3=(a,u,v,z)=>{const A=dS(a)*PI/8,c=Math.cos(A),s=Math.sin(A);return[u*c-v*s,(u*s+v*c)*.62-z*.88+4]};
function jet(X,Y,ux,uy,n,t,sol){if(t>=.3||mission.neige)return;const L=(9+n*8)*(1-t/.3);empiler(sol,()=>{for(const[c_,w]of[['#7a1c14',1.3],['#ff7a24',1],['#ffd860',.7],['#fffbe0',.4]]){g.fillStyle=c_;const m=L*w;for(let i=0;i<m;i++){const e=Math.max(1,Math.sin(Math.min(1,i/m+.18)*PI)*L*w*.5)|0;g.fillRect(X+ux*i-e/2|0,Y+uy*i-e/2|0,e,e)}}})}
const jet3=(x,y,a,[u,v,z],n,t,h=0)=>{const A=dS(a)*PI/8,[p,q]=bout3(a,u,v,z);if(t<.3)noterG(x,y,PX(x,y)+p,PY(x,y)+q-h);const s=Math.sin(A),pied=(u*s+v*Math.cos(A))*.62;jet(PX(x,y)+p,PY(x,y)+q-h,Math.cos(A),s*.62,n,t,PY(x,y)+(h?s<-.1?-1:16:s<-.1||Math.abs(v)>12?pied:Math.max(pied,3)+1))};
const coin=(a,av,co)=>[Math.cos(a)*av-Math.sin(a)*co,Math.sin(a)*av+Math.cos(a)*co];   // devant, à côté
function allerA(cle,x,y,v){                       // fait glisser un homme vers sa place, rend sa position et son pas
  let p=places.get(cle);if(!p||Math.hypot(p.x-x,p.y-y)>90){p={x,y,p:0,a:-PI/2};places.set(cle,p);if(places.size>400)places.delete(places.keys().next().value)}
  const dx=x-p.x,dy=y-p.y,l=Math.hypot(dx,dy);p.m=l>.8;if(p.m){const q=Math.min(l,v*dtR);p.x+=dx/l*q;p.y+=dy/l*q;p.p+=q/4.6;p.a=Math.atan2(dy,dx)}return p}
const regard=(a,s)=>{const k=Math.floor(T/1.9+s*1.37);return a+(k%4===0?.8:k%7===3?-.8:0)};   // au repos, on tourne la tête
function soldat(x,y,a,t,vise){                    // un homme posté : tire, recharge, ou guette
  if(vise||t<1.2){const n=poilu('tir'),i=dE(a)*3+poseTir(t);spr(n,i,x,y);flammeH(n,i,3,x,y,t,14)}else auRepos(x,y,a,x*.37+y*.61)}
const soldat_=(x,y,a,t,v)=>v||t<1.2?soldat(x,y,a,t,v):auRepos(x,y,a,x*.05+y*.03);
// Ce que porte chaque homme de la section : baïonnette, puis sac de grenades ou bouclier ; au niveau 4, le drapeau
function equiper(d,i,p,a){const n=d.niv||0;if(!n||!tq)return;const b=d.spe===1;
  if(n===1||n>1&&!b)spr('p_baio',dS(a),p.x+.8,p.y);if(n>1&&!b)spr('p_besace'+(n>2?1:0),dS(a),p.x+(Math.cos(a)>.3?-.8:.8),p.y);if(n>1&&b)spr('p_ecu'+(n>2?1:0),dS(a),p.x+(Math.cos(a)<-.3?-.8:.8),p.y);if(n>2&&i===1)spr('p_drap',0,p.x-.6,p.y,-5,-2)}
function dessinerSection(d,fantome){
  const n=fantome?4:debouts(d.pv,st(d).pv),va=d.va||d.m,c=va?d.cap:d.cible?d.a:d.cap??-PI/2,l=!fantome&&depuis(d.lance)<.5;
  for(let i=0;i<n;i++){const[ox,oy]=va?coin(c,-i*9+12,i%2?5:-5):coin(c,i===1||i===2?3:-4,(i-(n-1)/2)*9);
    if(fantome){spr(poilu('marche'),dE(-PI/2)*4,d.x+ox,d.y+oy);continue}
    qui_((d.k*.377+i*.618034)%1);const p=allerA(d.k*8+i,d.x+ox,d.y+oy,st(d).v*1.6+6);spr('ombre',0,p.x,p.y,2,3);equiper(d,i,p,p.m&&(va||d.face)?p.a:d.cible?d.a:regard(c,i+d.k));
    if(p.m&&(va||d.face))spr(poilu('marche'),dE(p.a)*4+(Math.floor(p.p)&3),p.x,p.y);
    else if(d.prises&&d.cible&&dst(d.cible,d)<24){const k=(T*3.2+i*.37)%1;const[a,b]=coin(d.a,k<.3?4:0,0);spr(poilu('tir'),dE(d.a)*3,p.x+a,p.y+b);if(k<.12)flammeH(poilu('tir'),dE(d.a)*3,3,p.x+a,p.y+b,.06)}
    else if(l&&i===0)spr(poilu('lance'),dE(d.a)*2+(depuis(d.lance)<.18?0:1),p.x,p.y);
    else soldat_(p.x,p.y,d.cible?d.a:regard(c,i+d.k),d.tirs?depuis(d.tirs[i]):99,!!d.cible)}}
// Un halo rouge au bord de l'écran, du côté des ennemis qu'on ne voit pas, et de l'assaut qui arrive (0.36.0, demande de Jérôme : à la place des annonces). Des tranches le long des quatre bords, qui s'allument et s'éteignent doucement.
const bords_={};
function bordsRouges(dt){for(const k in bords_)bords_[k].but=0;
  const note=(x,y,n)=>{const X=HT-1-y-cam.x,Y=x-cam.y,m=6;if(X>-m&&X<vw+m&&Y>-m&&Y<vh+m)return;const cx=clamp(X,0,vw),cy=clamp(Y,0,vh),cote=X>vw||X<0?(X<0?'g':'d'):Y<0?'h':'b',l=cote==='g'||cote==='d'?cy:cx,k=cote+(l/56|0),h=bords_[k]||(bords_[k]={v:0,x:0,y:0,but:0});if(!h.but){h.x=cote==='g'?0:cote==='d'?vw:((l/56|0)+.5)*56;h.y=cote==='h'?0:cote==='b'?vh:((l/56|0)+.5)*56;h.cote=cote}h.but=Math.min(1,h.but+n)};
  if(etat==='jeu'&&phase==='vague'){for(const e of ennemis)if(!e.mort)note(e.x,e.y,ENNEMIS[e.t].geant?1:.22);const a=assaut();if(departs[a]-tVague<=ALERTE)for(const q of deLAssaut(a)){const p=depart(q);note(clamp(p.x,X0-60,X1+60),p.y,.6)}}
  const n=nuage(255,34,20),b=.82+.18*Math.sin(T*4);for(const k in bords_){const h=bords_[k];if(!pause)h.v+=clamp(h.but-h.v,-dt*1.4,dt*2.2);if(h.v<.02)continue;const L=h.cote==='g'||h.cote==='d',l=L?58:124,H=L?124:58;g.globalAlpha=(.3+h.v*.6)*Math.min(1,h.v*3)*b;g.drawImage(n,h.x-l/2|0,h.y-H/2|0,l,H)}g.globalAlpha=1}
// Le vent du saillant : une manche à air plantée au milieu du champ, et des traits qui filent dans son sens, visibles où que soit la carte
let mancheP=null;
function placeManche(){if(mancheP&&mancheP.v===voies&&mancheP.m===mission.id)return mancheP;let b=null,q=1e9;for(let y=230;y<560;y+=12)for(let x=X0+30;x<X1-30;x+=12){if(voies&&(surRoute(x,y)<LARGE+14||voies.places.some(p=>Math.hypot(p.x-x,p.y-y)<54))||eauAt(x,y)>.1)continue;const l=Math.abs(y-380)+Math.abs(x-W/2)*.7;if(l<q){q=l;b={x,y}}}return mancheP={x:W/2,y:380,...b,v:voies,m:mission.id}}
function dessinerManche(){const p=placeManche();if(enVue(p.x,p.y,60))spr('manche_air',clamp(Math.round(-vent.v*3),-3,3)*4+12+((T*(3+Math.abs(vent.v)*6)|0)&3),p.x,p.y)}
let ventX=0;
function dessinerVent(){const f=vent.v;if(!pause)ventX-=f*1.9;if(Math.abs(f)<.25)return;const l=vw+120;for(let i=0;i<13;i++){const v=.7+(i*37%10)/16,x=((i*173+ventX*v)%l+l)%l-60|0,y=(i*97+13)%vh+Math.sin(x/38+i)*4|0,n=14+(i*29)%22;g.globalAlpha=.3*Math.abs(f);g.fillStyle='#fffbe0';g.fillRect(x,y,n*Math.abs(f)|0,1);g.globalAlpha*=.5;g.fillRect(x+4,y+2,n*.5|0,1)}g.globalAlpha=1}
// Endormi par le gaz : trois bulles vertes montent de la tête
function bulles_(X,Y,k){for(let i=0;i<3;i++){const m=(T*.8+i/3+k)%1,r=m<.3?1:2,x=X+Math.sin(m*6+i*2)*4|0,y=Y-m*12|0;g.fillStyle='#2c340c';g.fillRect(x-r,y-r,r*2+1,r*2+1);g.fillStyle=m<.7?'#dde97c':'#b2c242';g.fillRect(x-r+1,y-r+1,Math.max(1,r*2-1),Math.max(1,r*2-1))}}
// Ombres portées : la silhouette de chacun, étirée à l'opposé du soleil, longue le matin et le soir. Un seul voile, donc deux ombres qui se croisent ne noircissent pas.
let atlasNoir=null;const voileO=document.createElement('canvas'),go=voileO.getContext('2d');
function ombres(){if(tq)return;
  if(!atlasNoir){atlasNoir=document.createElement('canvas');atlasNoir.width=img.width;atlasNoir.height=img.height;const x=atlasNoir.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#120c1c';x.fillRect(0,0,img.width,img.height)}
  if(voileO.width!==vw||voileO.height!==vh){voileO.width=vw;voileO.height=vh}else go.clearRect(0,0,vw,vh);
  const h=heure,haut=h>5.5&&h<20.5?Math.sin((h-5.5)/15*PI):.45,l=clamp(1/Math.max(.2,haut)-.35,.6,2.6),nu=nuit(),jette=(n,i,x,y,k)=>{const q=F[n],f=q[i%q.length],X=Math.round(HT-1-y-cam.x-f[2]/2),Y=Math.round(x-cam.y-f[3]/2),m=Math.max(2,Math.round(k*l));for(let j=2;j<=m;j+=2)go.drawImage(atlasNoir,f[0],f[1],f[2],f[3],X+j,Y+Math.round(j*.62),f[2],f[3])};
  const a=fr().arbre;for(const t of arbres)if(enVue(t.x,t.y,60)&&!t.feu)jette(t.brule?'arbre_brule':a,t.v,t.x,t.y,t.brule?8:12);
  for(const e of ennemis)if(!e.mort&&enVue(e.x,e.y)){const c=ENNEMIS[e.t],i=c.lourd?(e.t==='colosse'?dS(e.a):dS(e.a)*2):dE(e.a)*4+(e.stop||e.c>0?0:Math.floor(e.p)&3);if(!(e.c>0))jette(c.sprite,i,e.x,e.y,c.geant?11:c.lourd?7:5)}
  const d=leHeros();if(d)jette(DEFENSES[d.id].sprite+'_marche',dE(d.m?d.cap:d.a)*4,d.x,d.y,5);
  for(const c of camions)if(enVue(c.x,c.y))jette('camion',dE(c.a),c.x,c.y,7);
  g.globalAlpha=.34*(1-nu*.55)*(1-Math.min(.7,brume));g.drawImage(voileO,0,0);g.globalAlpha=1}
// Chaque coup éclaire le sol autour de lui, un court instant
let halo_=null;
function lueurs(){if(!tq&&!eclairs.length&&!feux.length&&!lanterne)return;
  if(!halo_){halo_=document.createElement('canvas');halo_.width=halo_.height=64;const x=halo_.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff0b8');r.addColorStop(.25,'#ffb84a');r.addColorStop(.6,'#8a2c0c');r.addColorStop(1,'#000');x.fillStyle=r;x.fillRect(0,0,64,64)}
  g.globalCompositeOperation='lighter';const un=(x,y,r,a)=>{if(!enVue(x,y,r))return;g.globalAlpha=a;g.drawImage(halo_,PX(x,y)-r|0,PY(x,y)-r|0,r*2|0,r*2|0)};
  const jour_=tq&&nuit()<.3&&!fr().noir?.55:1;if(!mission.neige)for(const e of eclairs)un(e.x,e.y,e.r*.9,Math.min(.62,e.t*2.1)*(e.r>60?1:.6)*jour_);for(const f of feux)un(f.x,f.y,24,.26+.05*Math.sin(T*7+f.s*2));if(tq){lueursFeu(un);const o=fortD();if(o&&o.feux)for(const[i,[a,b,h]]of o.feux.entries())un(FX+b-h-8,FY-a,46+Math.sin(T*9+i*2)*3,.42)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
// Des mottes et des braises jaillissent de l'explosion et retombent
function gerbe(f){const k=f.t/8;if(k>1)return;const X=PX(f.x,f.y),Y=PY(f.x,f.y);for(let i=0;i<9;i++){const a=i*.7+f.x,r=(10+i%3*8)*Math.sqrt(k),h=Math.sin(k*PI)*(8+i%4*5);g.fillStyle=i%3?'#3a2718':k<.5?'#fff0b8':'#ff8a3a';const q=i%3===1&&k<.7?2:1;g.fillRect(X+Math.cos(a)*r|0,Y+Math.sin(a)*r*.7-h|0,q,q)}}
function dessinerCharge(){for(const[i,h]of charge.h.entries()){if(h.d>0||!enVue(h.x,h.y))continue;qui_(h.k);const u=h.etat===0?h.t/CHARGE.grimpe:h.etat===4?1-h.t/.3:1,saut=u<1?Math.sin(u*PI)*5:0;
    if(u<.5)coupe=5;else spr('ombre',0,h.x,h.y,2,3);
    if(h.etat===2){const k=h.t<.16?h.t/.16:Math.max(0,1-(h.t-.16)/.2),[a,b]=coin(h.a,-3+k*7,0);if(tq)spr('p_baio',dS(h.a),h.x+a+.8,h.y+b);spr(poilu('tir'),dE(h.a)*3,h.x+a,h.y+b)}
    else{if(tq&&!coupe){spr('p_baio',dS(h.a),h.x+.8,h.y);if(i===1)spr('p_drap',0,h.x-.6,h.y,-5,-2)}spr(poilu('marche'),dE(h.a)*4+(u<1?1:Math.floor(h.p)&3),h.x,h.y,0,-Math.round(saut))}
    coupe=0}qui_(null)}
// L'ennemi qui passe : il court jusqu'à la tranchée, saute dedans et disparaît derrière le parapet. Avant, il s'effaçait net sur une ligne invisible, quelques pas trop tôt (vu par Jérôme, 0.42.0)
function dessinerEntres(){entres=entres.filter(q=>T-q.t<1.1&&T>=q.t);for(const q of entres){const e=q.e,c=ENNEMIS[e.t],t=T-q.t,fort=mission.type==='fort',l=fort?Math.hypot(FX-q.x,FY-q.y):mission.type==='convoi'?12:Math.max(0,yTr(q.x)-2-q.y)+(c.lourd?22:0),a=fort?Math.atan2(FY-q.y,FX-q.x):PI/2,v=Math.min(l,t*(c.lourd?26:42)),d=l/(c.lourd?26:42),s=clamp((t-d)/.3,0,1);if(s>=1)continue;
    const x=q.x+Math.cos(a)*v,y=q.y+Math.sin(a)*v,n=pileD?pileD.length:0;if(!enVue(x,y))continue;qui_(e.k*31.7%1);if(c.lourd)spr(c.sprite,dS(a)*(e.t==='colosse'?1:2),x,y);else if(e.t==='cavalier')spr('e_cavalier',(e.k*97|0)%3*64+dE(a)*8+(T*14&7),x,y);else{if(s>.35)coupe=6;spr(c.sprite,dE(a)*4+(s>0?1:T*9&3),x,y,0,s>0?Math.round(s*9-Math.sin(s*PI)*7):0);coupe=0}
    if(pileD&&(c.lourd||e.t==='cavalier'||s>.6))for(let i=n;i<pileD.length;i++)pileD[i][4]*=1-s}qui_(null)}
// L'aura d'un héros qui aide les siens : un halo sous chaque unité qui en profite, et la zone entière dès qu'on le choisit, qu'on le déplace ou qu'on pose une défense
const AURAS={capitaine:['#ffc83c','#fff0a8','255,196,60'],infirmiere:['#ff6f98','#ffe0ea','255,111,152']},halos={};
function haloAura(q,R){const k=q+R;if(halos[k])return halos[k];const c=document.createElement('canvas'),n=c.width=c.height=R*2+8,x=c.getContext('2d'),[a,b]=AURAS[q];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const l=Math.hypot(i-n/2+.5,j-n/2+.5);if(l>R+2.4)continue;if(l>R+1){x.fillStyle='#2a1408'}else if(l>R-1){x.fillStyle=b}else if(l>R-3.4){x.fillStyle=a}else if((l-R*.3)/(R*.7)>(B4[(j&3)*4+(i&3)]+.5)){x.fillStyle=l>R*.8?b:a}else continue;x.fillRect(i,j,1,1)}return halos[k]=c}
const aideDe=(d,x,y)=>!DEFENSES[d.id].trait&&!DEFENSES[d.id].heros&&Math.hypot(d.x-x,d.y-y)<HEROS[hero.id].r;
function dessinerAuras(){const h=leHeros();if(!h||!AURAS[h.id])return;const A=AURAS[h.id],suit=outil==='ordre'&&unite===h&&fantome,x=suit?fantome.x:h.x,y=suit?fantome.y:h.y,montre=suit||choisie===h||pointRoue||outil&&DEFENSES[outil]&&!DEFENSES[outil].trait||leconA==='heros1'||leconA==='heros2',R=HEROS[h.id].r,feu=hero.actif>T&&h.id==='capitaine';
  if(montre){const X=PX(x,y),Y=PY(x,y),n=g.createRadialGradient(X,Y,R*.2,X,Y,R);n.addColorStop(0,'rgba(255,250,225,.16)');n.addColorStop(.7,'rgba(255,246,205,.24)');n.addColorStop(1,'rgba('+A[2]+',.5)');g.fillStyle=n;g.beginPath();g.arc(X,Y,R,0,7);g.fill();g.lineWidth=4;g.strokeStyle='#2a140888';g.stroke();g.lineWidth=2;g.strokeStyle=A[1];g.stroke()}
  g.globalAlpha=.82+.14*Math.sin(T*2.2);
  for(const d of defs){if(d===h||!enVue(d.x,d.y,40)||!(feu&&!DEFENSES[d.id].trait||aideDe(d,x,y)))continue;const r=DEFENSES[d.id].ecart+6,c=haloAura(h.id,r);if(tq)g.drawImage(c,PX(d.x,d.y)-c.width/2|0,PY(d.x,d.y)+3-c.height*.36|0,c.width,c.height*.72|0);else g.drawImage(c,PX(d.x,d.y)-c.width/2|0,PY(d.x,d.y)-c.height/2|0);if(feu)flammes(d,r)}
  if(feu)flammes(h,15);g.globalAlpha=1}
// Cri de guerre : l'aura des animés, de grandes langues de feu derrière chaque unité pendant tout le pouvoir
function flammes(d,R){const X=PX(d.x,d.y),Y=PY(d.x,d.y),n=T*9|0;for(let i=0;i<13;i++){const u=(i/12)*2-1,b=Math.sqrt(1-u*u),x=X+u*R|0,H=(12+b*R*.95+bruitI(i*7+n*13)*11)|0,bas=Y+b*R*.35|0;for(const[c,k,w]of[['#7a1c14',1.08,7],['#ff6a20',1,5],['#ffc83c',.78,3],['#fffbd8',.5,1]]){const q=H*k|0;g.fillStyle=c;g.fillRect(x-(w>>1),bas-q,w,q);if(w>1)g.fillRect(x-(w>>2),bas-q-3,Math.max(1,w>>1),3)}}}
// Le héros : un cercle d'or à ses pieds pour le retrouver d'un coup d'œil
function dessinerHeros(d,fantome){if(!fantome&&herosSaut(d))return;const c=DEFENSES[d.id],X=PX(d.x,d.y),Y=PY(d.x,d.y),t=depuis(d.tire),va=d.va||d.m,a=va?d.cap:d.cible?d.a:regard(d.cap??-PI/2,d.k);
  g.fillStyle='rgba(20,14,6,.4)';cercle(X,Y+1,12,30,2);g.fillStyle='#ffd979';cercle(X,Y,12,30,2);
  let n=c.sprite+'_marche',k=dE(a)*4;if(va)k=dE(d.cap)*4+(Math.floor(d.p)&3);else if(d.cible||t<1){n=c.sprite+'_tir';k=dE(d.a)*2+(t<.14?1:0)}
  spr(n,k,d.x,d.y);if(tq&&cadeaux.bonnet&&!fantome&&D[n]){const[u,v]=teteDe(n,k),r=va?dE(d.cap):n.endsWith('_tir')?dE(d.a):dE(a);spr('bonnet',bonnetDe(r,(T*3|0)&(va?1:0)),d.x+.4,d.y,u,v)}
  if(d.id==='tireuse'&&n.endsWith('_tir')&&!fantome)flammeH(n,k,2,d.x,d.y,t)}
// Coup de tonnerre : un anneau qui s'ouvre d'un trait, et des étoiles qui tournent au-dessus des étourdis
function dessinerOnde(){const d=leHeros(),t=d&&d.id==='capitaine'?depuis(d.onde):9,D=d&&AURAS[d.id]?.9:.45;if(t<D){const r=(D>.5?460:onde(hero.niv))*Math.sqrt(t/D),X=PX(d.x,d.y),Y=PY(d.x,d.y);g.globalAlpha=1-t/D;g.lineWidth=5;g.strokeStyle='#140a18';g.beginPath();g.arc(X,Y,r,0,7);g.stroke();g.lineWidth=3;g.strokeStyle=(AURAS[d.id]||['','#ffe9a0'])[1];g.stroke();g.globalAlpha=1}
  for(const e of ennemis)if(e.sonne>0&&!e.mort&&enVue(e.x,e.y,20))for(let i=0;i<3;i++){const a=T*4+i*2.1,X=PX(e.x,e.y)+Math.cos(a)*7|0,Y=PY(e.x,e.y)-(tq?hauteurDe(e.t)+2:11+(ENNEMIS[e.t].r||0)*.4)+Math.sin(a)*2.5|0;g.fillStyle='#140a18';g.fillRect(X-1,Y-1,4,4);g.fillStyle='#ffe05a';g.fillRect(X,Y,2,2)}}
// Rassemblement : deux petits chevrons d'or au-dessus de chaque pièce, immobiles, le temps du pouvoir
// Un niveau gagné : une colonne d'or, un anneau au sol, des étincelles qui montent. Le mot « Niveau 3 ! » est du DOM (suivreNiveau)
function dessinerMontee(){const d=leHeros(),t=d?T-hero.monte:9;if(!(t>=0&&t<2))return;const X=PX(d.x,d.y),Y=PY(d.x,d.y)+3,k=t<.25?t/.25:1-Math.max(0,t-1.1)/.9;g.save();g.globalCompositeOperation='lighter';for(const[w,a]of[[17,.1],[11,.14],[5,.18]]){g.globalAlpha=a*k;g.fillStyle='#ffc040';g.fillRect(Math.round(X-w*k),Y-74,Math.round(w*2*k),76)}g.restore();
  for(const q of[t,t-.22]){if(q<0||q>.8)continue;const r=8+q*62;g.globalAlpha=1-q/.8;for(const[l,c]of[[4,'#140a18'],[2,'#ffd979']]){g.lineWidth=l;g.strokeStyle=c;g.beginPath();g.ellipse(X,Y,r,r*.42,0,0,7);g.stroke()}}
  for(let i=0;i<18;i++){const q=(t*.9+brF(i*3))%1,x=X+(brF(i*7)-.5)*34,y=Y-q*70,s=brF(i)>.6?2:1;g.globalAlpha=k*(1-q);g.fillStyle=i%3?'#ffd95c':'#ffffff';g.fillRect(Math.round(x)-s,Math.round(y),s*2+1,1);g.fillRect(Math.round(x),Math.round(y)-s,1,s*2+1)}g.globalAlpha=1;etiquettes(d)}
function dessinerElan(){if(!hero||hero.actif<=T)return;g.fillStyle='#ffd979';for(const d of defs)if(!DEFENSES[d.id].trait&&enVue(d.x,d.y,20)){const X=PX(d.x,d.y),Y=PY(d.x,d.y)-24;for(const j of[0,4])for(let i=0;i<4;i++){g.fillRect(X-i-1,Y+j+i,2,2);g.fillRect(X+i,Y+j+i,2,2)}}}
function dessinerVehicule(d,fantome){
  const c=fantome?-PI/2:d.cap,t=depuis(d.tire),k=Math.floor(d.p||0)&1,tr=d.m&&d.id==='schneider'&&(T*12&1)?1:0;
  const nv=d.niv?rangN(d):'';if(d.id==='auto'){nv?spr('m_auto'+nv,dS(c),d.x,d.y,0,d.m&&k?1:0):spr('m_auto',dS(c)*2+k,d.x,d.y);const r=t<.06?-1:0,[a,b]=coin(c,-3,0),[p,q]=coin(d.a,r,0);spr('m_tourelle'+nv,dS(fantome?c:d.a),d.x+a+p,d.y+b+q);if(!fantome)for(const m of TUBES['m_tourelle'+nv])jet3(d.x+a,d.y+b,d.a,m,.4,t*2.6)}
  else{const r=t<.35?-3*(1-t/.35):0,[a,b]=coin(c,r,0);spr(nv?'m_char'+nv:!fantome&&d.pv<st(d).pv*2/3?'m_char_x':'m_char',dS(c)*2+k,d.x+a,d.y+b,0,tr);if(!fantome)for(const m of TUBES['m_char'+nv])jet3(d.x+a,d.y+b,d.a,m,GROS[nv]||1,t)}
  if(!fantome&&d.m&&(T*7+d.k|0)%5===0){const[a,b]=coin(c,d.id==='auto'?-17:-20,2);spr('impact',(T*9|0)%3,d.x+a,d.y+b)}
  if(!fantome&&d.pv<st(d).pv*.35){const[a,b]=coin(c,-6,0);spr('vapeur',(T*3|0)%4,d.x+a,d.y+b,0,-6)}}
function sapeurs(d){                              // deux hommes vont réparer ce qui est abîmé, et rentrent
  const r=porteeDe(d);let l=defs.filter(q=>q!==d&&q.pv<st(q).pv-.5&&dst(q,d)<r).sort((a,b)=>a.pv/st(a).pv-b.pv/st(b).pv);
  for(let i=0;i<2;i++){const c=l[i]||l[0],b=c?{x:c.x+(i?13:-13),y:c.y+8}:{x:d.x+(i?16:-15),y:d.y+(i?9:-7)},p=allerA(d.k*8+i,b.x,b.y,30);
    if(p.m)spr(poilu('marche'),dE(p.a)*4+(Math.floor(p.p)&3),p.x,p.y);else if(c||(Math.floor(T/3+i*1.5+d.k)%3===0))spr(poilu('pelle'),dE(c?Math.atan2(c.y-p.y,c.x-p.x):i?0:PI)*3+[0,1,2,1][(T*5+i*2|0)&3],p.x,p.y);else auRepos(p.x,p.y,regard(-PI/2,i+d.k),i+d.k)}}
function chantier(d,t,D){                         // deux hommes creusent pendant que la position sort de terre
  for(let i=0;i<2;i++)spr(poilu('pelle'),dE(i?PI:0)*3+[0,1,2,1][(T*9+i*2|0)&3],d.x+(i?15:-15),d.y+(i?3:-3));
  for(let i=0;i<3;i++){const k=(t*2.3+i/3)%1;spr('impact',k*3|0,d.x+Math.cos(i*2.1+d.k)*(6+k*9),d.y+Math.sin(i*2.1+d.k)*(6+k*9),0,-4*k)}}
// Les caisses bonus : elles tombent, rebondissent, brillent, puis clignotent avant de disparaître. Prises, elles rendent des pièces ou un cœur.
function dessinerColis(){for(const c of colis){if(!enVue(c.x,c.y,30))continue;const X=PX(c.x,c.y),Y=PY(c.x,c.y);if(c.pris){const k=(T-c.pris)/1.1;dessus.push(()=>{g.globalAlpha=clamp((1-k)*2.4,0,1);if(c.c)coeurB(g,X,Y-14-k*22,1.4);else for(let i=0;i<5;i++)pieceB(g,X+(i-2)*k*15,Y-10-Math.sin(k*2.6+i*.3)*24);g.globalAlpha=1;if(!c.c){g.font='700 13px "Barlow Condensed",sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#140a18';g.strokeText('+'+c.v,X,Y-26-k*12);g.fillStyle='#ffe28a';g.fillText('+'+c.v,X,Y-26-k*12)}});continue}
    const h=c.t<.9?Math.abs(Math.cos(c.t*5.2))*22*(1-c.t/.9):0,r=COLIS.duree-c.t;if(r<4&&(T*(r<2?8:5)&1))continue;const p=(T*.9+c.x*.1)%1;g.globalAlpha=.5*(1-p);g.strokeStyle='#ffe28a';g.lineWidth=2;g.beginPath();g.ellipse(X,Y+3,8+p*12,(8+p*12)*.6,0,0,7);g.stroke();g.globalAlpha=1;spr(tq?'colis':'caisse',c.c?1:0,c.x,c.y,0,-h)}}
// Qui n'a pas de fusil (demande de Jérôme) : 1, les artilleurs, dans leur uniforme ; 2, les servants d'une pièce et les sapeurs
const ARMES_={canon:1,crapouillot:1,mitrailleuse:2,projecteur:2,sapeurs:2};
function dessinerDef(d,fantome){qui_(d.k*.377%1,ARMES_[d.id]);dessinerDef_(d,fantome);qui_(null)}
function dessinerDef_(d,fantome){
  const c=DEFENSES[d.id];
  if(d.id==='fougasse'){spr('a_mine',0,d.x,d.y);if(!fantome&&depuis(d.ne)<.8)chantier(d,depuis(d.ne),.8);return}
  if(c.mobile){c.heros?dessinerHeros(d,fantome):d.id==='robot'?dessinerRobot(d,fantome):d.id==='section'?dessinerSection(d,fantome):dessinerVehicule(d,fantome)}
  else{
    const t=fantome?99:depuis(d.tire),ne=fantome?99:depuis(d.ne),neuf=ne<1.05,vise=!fantome&&!!d.cible,a=fantome?d.a:vise||t<1.5?d.a:regard(d.a,d.k);
    if(d.id==='sapeurs'){spr('cagna'+rangN(d),!fantome&&d.pv<st(d).pv*.4?1:0,d.x,d.y);if(!fantome&&!neuf)sapeurs(d)}
    if(c.camp&&d.id!=='tirailleurs'&&!d.niv){if(neuf)g.globalAlpha=Math.min(1,.25+ne);spr('a_poste',Math.min(2,d.niv),d.x,d.y);g.globalAlpha=1}
    if(neuf&&d.id!=='sapeurs'){chantier(d,ne,1.05);if(c.arme&&ne>.6)spr(armeDe(d,c),dS(d.a),d.x,d.y)}
    else if(d.id==='tirailleurs')servirTirailleurs(d,vise,fantome);
    else if(d.id==='mitrailleuse')servirMitrailleuse(d,c,a,t,vise,fantome);
    else if(d.id==='crapouillot')servirCrapouillot(d,c,a,t,vise,fantome);
    else if(d.id==='canon')servirCanon(d,c,a,t,vise,fantome);
    else if(d.id==='projecteur')servirProjecteur(d,c,a,vise,fantome);
    if(0){const[X,Y]=coin(d.a,-12,9);spr('p_grenade',0,d.x+X,d.y+Y)}
    if(!fantome&&depuis(d.trav)<1)chantier(d,depuis(d.trav),1)}
  if(fantome)return;tq?dessus.push(()=>etiquettes(d)):etiquettes(d)}
// Le canon de 75 et ses deux servants (demande de Jérôme : on doit voir l'obus entrer dans le canon). k va de 0, le coup part, à 1, prêt à tirer.
// Le tireur ouvre la culasse, la douille fumante saute ; le pourvoyeur prend un obus au râtelier, le porte, l'enfonce ; la culasse claque, le tireur lève le bras.
const rangN=d=>d.niv<2?(d.niv||0)+1:(d.niv>2?4:3)+(d.spe===1?'b':'a'),SILH={canon:1,mitrailleuse:1,crapouillot:1,projecteur:1},armeDe=(d,c)=>SILH[d.id]?'a_'+d.id+rangN(d):c.arme;
// La gueule de chaque pièce : distance, hauteur, taille du feu
const GUEULE={a_canon1:[17,10,1],a_canon2:[25,11,2],a_canon3a:[35,13,2],a_canon3b:[15,17,2.4],a_canon4a:[47,20,3],a_canon4b:[20,24,3],a_mitrailleuse1:[16,9,.3],a_mitrailleuse2:[24,11,.5],a_mitrailleuse3a:[28,13,.7],a_mitrailleuse3b:[22,13,1],a_mitrailleuse4a:[33,17,1.2],a_mitrailleuse4b:[29,16,1.5],a_crapouillot1:[4,14,0],a_crapouillot2:[5,20,.5],a_crapouillot3a:[5,23,1.4],a_crapouillot3b:[5,22,.5],a_crapouillot4a:[7,34,2.6],a_crapouillot4b:[4,30,1.4]};
function feuGueule(d,arme,t,haut){if(!tq||t>=.3)return;const[l,h,n]=GUEULE[arme];if(!haut)return jet3(d.x,d.y,d.a,[l-(d.id==='canon'?5*(1-t/.45):0),0,h],n,t);const[p,q]=bout3(d.a,l,0,h);jet(PX(d.x,d.y)+p,PY(d.x,d.y)+q,0,-1,n,t,PY(d.x,d.y)+4)}
// Le bout de chaque canon des engins, relevé dans debout_engins.py et debout_niveaux.py : [avant, côté, hauteur]
const TUBES={m_tourelle:[[17,0,17]],m_tourelle2:[[19,0,18]],m_tourelle3a:[[22,-5,17],[22,5,17]],m_tourelle3b:[[19,0,21]],m_tourelle4a:[[28,-6,19],[28,6,19],[28,-6,25],[28,6,25]],m_tourelle4b:[[26,0,25]],
  m_char:[[25,9,11]],m_char2:[[31,3,12]],m_char3a:[[27,0,27]],m_char3b:[[30,0,19]],m_char4a:[[34,0,38]],m_char4b:[[28,-4,29],[28,4,29]]},GROS={'3a':2.2,'3b':1.2,'4a':3.2,'4b':1.5};
// Les engins ennemis : canon d'étrave de l'A7V, canons de flanc des géants (celui du côté de la cible), bras du Colosse
function feuEngin(e,t){if(t>=.3)return;const b=Math.atan2(e.but.y-e.y,e.but.x-e.x),k=ecartA(b,e.a),s=k<0?-1:1;
  if(e.t==='char')jet3(e.x,e.y,e.a,[33,0,12],1,t);else if(e.t==='beute')jet3(e.x,e.y,e.a,[27,20*s,11],1.4,t);else if(e.t==='kwagen')jet3(e.x,e.y,e.a,Math.abs(k)<.4?[62,0,21]:[34,28*s,16],1.8,t);
  else if(e.t==='colosse'){const r=dS(e.a),f=r>2&&r<6,o=r>10&&r<14,c=f||o?0:r>5&&r<11?-1:1;jet(PX(e.x,e.y)+(c?78*c:43),PY(e.x,e.y)+(c?-42:-23),c,c?0:f?1:-1,2.6,t,PY(e.x,e.y)+(o?-2:4))}}
// Les tirailleurs : trois hommes, et un abri qui grandit. Au niveau 4, un guetteur dans sa tour ou un fortin d'acier.
function servirTirailleurs(d,vise,fantome){const n=d.niv||0,b=n>1&&d.spe===1,k=rangN(d),haut=n>1&&!b?(n>2?40:19):0,A=i=>vise?d.a:regard(d.a,i+d.k),t=i=>fantome||!d.tirs?99:depuis(d.tirs[i]);spr('t_guet'+k,0,d.x,d.y);
  const arme=(n_,x,y,h)=>spr(n_,dS(d.a),x+.8,y,0,-h);
  if(n>2&&b){for(const i of[0,1,2]){const[x,y]=coin(d.a+(i-1)*.55,15,0);arme('a_fm',d.x+x*.8,d.y+y,5);if(!fantome)jet3(d.x+x*.8,d.y+y,d.a,[16,0,7],.3,t(i)*2.6,5)}spr(poilu('tir'),dE(A(0))*3+(vise?poseTir(t(0)):0),d.x+1,d.y,0,-20)}
  else for(const[i,x,y]of[[0,0,-3],[1,-7,3],[2,7,3]]){if(i===0&&haut){spr(poilu('tir'),dE(A(0))*3+(vise?poseTir(t(0)):0),d.x+1,d.y,0,-haut);arme('a_long',d.x+1,d.y,haut);if(!fantome)jet3(d.x+1,d.y,d.a,[21,0,8],.4,t(0)*2.6,haut);continue}
    fantome?spr(poilu('marche'),dE(d.a)*4,d.x+x,d.y+y):soldat(d.x+x,d.y+y,A(i),t(i),vise);if(b&&i){const[u,v]=coin(d.a,8,2);arme('a_fm',d.x+x+u,d.y+y+v,0)}}
  spr('t_guet_d'+k,0,d.x,d.y)}
function servirCanon(d,c,a,t,vise,fantome){
  const q=st(d).cad,k=fantome?1:clamp(1-d.cd/q,0,1),sert=!fantome&&(vise||t<q)&&k<1,r=t<.45?-5*(1-t/.45):0,l=(u,v,w)=>u+(v-u)*lisse_(w),ph=(u,v)=>clamp((k-u)/(v-u),0,1),P=(av,co)=>{const[x,y]=coin(d.a,av,co);return[d.x+x,d.y+y]};
  const[rx,ry]=P(-21,-15);spr(tq?'p_obus':'caisse',0,rx,ry);
  const[tx,ty]=P(-11,12);if(!vise&&t>=q&&!fantome)auRepos(tx,ty,a,d.k);else if(sert&&(k<.16||k>.72&&k<.82))spr(poilu('charge'),dE(d.a-PI/2)*3+(tq?1:0),tx,ty);else if(sert&&k>.86)spr(poilu('lance'),dE(d.a)*2,tx,ty);else spr(poilu('marche'),dE(a)*4,tx,ty);
  // le pourvoyeur : au râtelier, puis derrière la culasse
  let av=-24,co=-4,dir=d.a,pose='marche',im=0,obus=0;const pas=(T*9|0)&3;
  if(sert){if(k<.2){const m=ph(.04,.2);av=l(-24,-23,m);co=l(-4,-9,m);dir=d.a-PI/2;im=pas}
    else if(k<.32){av=-23;co=-9;dir=d.a-PI/2;pose='charge';im=0;obus=k>.27?1:0}
    else if(k<.52){const m=ph(.32,.52);av=l(-23,-25,m);co=l(-9,0,m);dir=d.a+(m<.7?PI/2:0);pose='charge';im=1;obus=1}
    else if(k<.7){const m=ph(.56,.66);av=l(-25,-22,m);co=0;pose='charge';im=m>.35?2:1;obus=k<.67?2:0}
    else{const m=ph(.7,.85);av=l(-22,-24,m);co=l(0,-4,m);im=m<1?pas:0}}
  const[ux,uy]=P(av,co);if(!fantome&&!vise&&t>=q)auRepos(ux,uy,a,d.k+.37);else spr(poilu(pose),dE(dir)*(pose==='charge'?3:4)+im,ux,uy);
  // l'obus : dans les bras, puis il glisse dans l'axe du tube jusqu'à disparaître
  if(tq&&obus){const m=ph(.56,.66),[ox,oy]=obus===2?P(l(av+7,-8,m),0):P(av+Math.cos(dir-d.a)*6,co+Math.sin(dir-d.a)*6),n=dS(obus===2?d.a:dir);spr('t_obus',n,ox,oy+.6,0,obus===2?-9:-8)}
  const[ox,oy]=P(r*(1+d.niv*.3),0),arme=armeDe(d,c);spr(arme,dS(d.a),ox,oy);if(d.niv>1){const[x,y]=P(-30,-13);spr(tq?'p_obus':'caisse',0,x,y)}
  if(!fantome&&t<.95&&t>.2){const m=(t-.2)/.75,[x,y]=P(-14-m*10,3+m*7);if(tq)dessus.push(()=>{const X=PX(x,y),Y=PY(x,y)-9*(1-m)-Math.sin(m*3.1)*13;g.fillStyle='#140a18';g.fillRect(X-3|0,Y-2|0,7,4);g.fillStyle=(m*6|0)&1?'#f0c040':'#ffe890';g.fillRect(X-2|0,Y-1|0,5,2)})}
  if(!fantome&&k>.7&&k<.76&&sert&&tq){const[x,y]=P(-12,0);dessus.push(()=>{g.fillStyle='#fff6c4';const X=PX(x,y)|0,Y=PY(x,y)-9|0;g.fillRect(X-3,Y,7,1);g.fillRect(X,Y-3,1,7)})}
  if(!fantome)feuGueule(d,arme,t)}
const lisse_=x=>x*x*(3-2*x);
// La mitrailleuse : le tireur à genoux, les deux mains aux poignées, tremble avec la pièce ; le chargeur guide la bande, et en met une neuve pendant la pause.
function servirMitrailleuse(d,c,a,t,vise,fantome){
  const s=st(d),rafale=t<.2,P=(av,co)=>{const[x,y]=coin(d.a,av,co);return[d.x+x,d.y+y]},tr=t<.07?1:0,gros=d.niv>2?5:d.niv>1?2:0,[gx,gy]=P(-10-tr-gros,3+gros),[lx,ly]=P(-2-gros,-11-gros),[bx,by]=P(6,-14-gros);
  spr(tq?'p_bande':'caisse',0,bx,by);
  if(fantome||vise||t<s.pause)spr(poilu('sert'),dE(d.a)*4+(rafale?(T*16|0)&1:0),gx,gy);else auRepos(gx,gy,a,d.k);
  // pendant la pause : il puise, tend la bande, la glisse, puis lève le bras
  const k=t/s.pause,neuve=!rafale&&vise&&k<1,puise=neuve&&k<.38,tend=neuve&&k>=.38&&k<.62;
  if(fantome||vise||t<s.pause)spr(poilu('sert'),dE(puise?d.a:d.a+PI/2)*4+(puise?2:neuve&&k>.82?3:rafale?(T*9|0)&1:0),lx,ly);else auRepos(lx,ly,a,d.k+.41);
  const[ox,oy]=P(-1.5*tr,0);spr(armeDe(d,c),dS(d.a),ox,oy);
  if(tq&&!fantome&&(vise||t<s.pause)&&!puise){const A=[PX(bx,by),PY(bx,by)-9],B=[PX(ox,oy),PY(ox,oy)-7],m=tend?(k-.38)/.24:1;dessus.push(()=>{for(let i=0;i<=8*m;i++){const u=i/8,X=A[0]+(B[0]-A[0])*u,Y=A[1]+(B[1]-A[1])*u+Math.sin(u*PI)*4+(rafale?Math.sin(T*50+i*2):0)*.8;g.fillStyle='#140a18';g.fillRect(X-1|0,Y-1|0,3,4);g.fillStyle=i&1?'#f0c040':'#fff0b0';g.fillRect(X|0,Y|0,1,2)}})}
  if(tq&&!fantome&&t<.5)dessus.push(()=>{for(let i=0;i<4;i++){const m=(t*2.2+i*.24)%1,[x,y]=P(-3-m*3,4+m*11),X=PX(x,y)|0,Y=PY(x,y)-8-Math.sin(m*PI)*9+m*8|0;if(t+i*.1>.5)continue;g.fillStyle='#140a18';g.fillRect(X-1,Y-1,4,3);g.fillStyle='#ffd860';g.fillRect(X,Y,2,1)}});
  if(!fantome)feuGueule(d,armeDe(d,c),t*2.6)}
// Le crapouillot : il prend une bombe au tas, la porte, la lève au-dessus du tube, la lâche dedans, puis s'accroupit et se bouche les oreilles.
function servirCrapouillot(d,c,a,t,vise,fantome){
  const q=st(d).cad,k=fantome?1:clamp(1-d.cd/q,0,1),sert=!fantome&&(vise||t<q)&&k<1,ph=(u,v)=>clamp((k-u)/(v-u),0,1),P=(av,co)=>{const[x,y]=coin(d.a,av,co);return[d.x+x,d.y+y]},l=(u,v,w)=>u+(v-u)*lisse_(w),[px,py]=P(-15-(d.niv||0)*2,-11-(d.niv||0)*2),pas=(T*9|0)&3;
  spr(tq?'p_bombe':'caisse',0,px,py);spr(armeDe(d,c),dS(d.a),d.x,d.y,0,t<.2?1.5:0);
  let av=-11,co=5,n='marche',i=dE(d.a)*4,porte=0;
  if(sert){if(k<.14){n='rampe';co=9}
    else if(k<.3){const m=ph(.14,.3);av=l(-11,-19,m);co=l(9,-3,m);i=dE(d.a-PI/2)*4+pas}
    else if(k<.42){av=-19;co=-3;n='charge';i=dE(d.a-PI/2)*3;porte=k>.37?1:0}
    else if(k<.6){const m=ph(.42,.6);av=l(-19,-11,m);co=l(-3,2,m);n='charge';i=dE(d.a+PI/5)*3+1;porte=1}
    else if(k<.8){av=-11;co=2;n='leve';i=dE(d.a);porte=k<.7?2:3}
    else{const m=ph(.8,.88);av=-11;co=l(2,9,m);if(m<1)i=dE(d.a+PI/2)*4+pas;else{n='rampe';i=dE(d.a)*4}}
    if(n==='rampe')i=dE(d.a)*4}
  const[x,y]=P(av,co);if(!fantome&&!vise&&t>=q)auRepos(x,y,a,d.k);else spr(poilu(n),i,x,y);
  if(tq&&porte){const m=porte===3?ph(.7,.8):0,[u,v]=porte===1?P(av+5,co):P(l(av+4,3,porte===2?ph(.6,.7):1),l(co,0,porte===2?ph(.6,.7):1));if(m<.75)spr('t_bombe',porte===1?dS(d.a+PI/5):4,u,v+.6,0,porte===1?-8:-20+m*12)}
  if(!fantome)feuGueule(d,armeDe(d,c),t*.7,1)}
// Le projecteur : l'un oriente la lampe, l'autre tourne la manivelle du groupe
function servirProjecteur(d,c,a,vise,fantome){
  const P=(av,co)=>{const[x,y]=coin(d.a,av,co);return[d.x+x,d.y+y]},[px,py]=P(-9,-12),[x,y]=P(-11,4),[u,v]=P(-18,-7);if(tq)spr('p_groupe',0,px,py);spr(armeDe(d,c),dS(d.a),d.x,d.y);
  if(fantome||vise)spr(poilu('charge'),dE(d.a)*3+1,x,y);else auRepos(x,y,a,d.k);if(tq&&!fantome)vise||nuit()>.4?spr(poilu('charge'),dE(d.a-PI/4)*3+[0,1,2,1][(T*6|0)&3],u,v):auRepos(u,v,a,d.k+.4)}
// La flèche d'amélioration, les niveaux, la jauge
function etiquettes(d){const c=DEFENSES[d.id],X=PX(d.x,d.y),Y=PY(d.x,d.y);
  if(etat==='jeu'&&!c.trait&&d!==choisie){const q=suite(d);if(q&&argent>=q){const y=Y+14-(Math.sin(T*4+d.k)>0?1:0);for(const[e,k]of[[1,'#0c0a09'],[0,'#8fe07a']]){g.fillStyle=k;for(let i=0;i<4+e;i++)g.fillRect(X+15-i-e,y+i-e*2,1+i*2+e*2,1+e);g.fillRect(X+14-e,y+4-e,3+e*2,3+e*2)}}}
for(let i=0;i<d.niv;i++){g.fillStyle='#0c0a09';g.fillRect(X-5+i*6,Y+17,5,5);g.fillStyle='#ffd979';g.fillRect(X-4+i*6,Y+18,3,3)}
  if(c.heros){jauge(X,Y-31,d.pv/st(d).pv,22);barre_(X,Y-28,partXp(),22,'#fff0a0','#ffc02c','#4a3410')}else if(d.pv<st(d).pv-.5)jauge(X,Y-(tq?27:20),d.pv/st(d).pv,18);if(d.gaz>0)bulles_(X+8,Y-18,d.k*.37%1)}
// champ de tir : les cases vraiment vues depuis ce point, murs, bosses et bois compris
let champK='',champL=[];
function champDeTir(id,x,y,niv,spe){const k=[id,x|0,y|0,niv,spe,fluxSale].join();if(k===champK)return champL;champK=k;champL=[];const c=DEFENSES[id],r=relever(statsDef(id,niv,spe).r,x,y),z=zDe(id,x,y);
  for(let j=Math.max(0,y-r)&~7;j<Math.min(HT,y+r);j+=8)for(let i=Math.max(0,x-r)&~7;i<Math.min(W,x+r);i+=8){const q=Math.hypot(i+4-x,j+4-y);if(q<r&&q>(c.min||0)&&(c.courbe||c.repare||vue(x,y,z,i+4,j+4,hAt(i+4,j+4)+1.5)))champL.push(i,j)}return champL}
// Ce qu'une position voit : un voile clair à bords doux, sans points ni trame
const voileC=document.createElement('canvas'),voileG=voileC.getContext('2d');let voileK='';
function dessinerPortee(id,x,y,niv,ok,spe=-1){
  const c=DEFENSES[id];if(!c.r)return;const l=champDeTir(id,x,y,niv,spe),r=relever(statsDef(id,niv,spe).r,x,y),X=PX(x,y),Y=PY(x,y);
  if(l.length){let a=1e9,b=1e9,A=0,B=0;for(let i=0;i<l.length;i+=2){a=Math.min(a,l[i]);A=Math.max(A,l[i]);b=Math.min(b,l[i+1]);B=Math.max(B,l[i+1])}
    const w=(B-b)/8+3,h=(A-a)/8+3,k=champK+ok;if(voileK!==k){voileK=k;voileC.width=w;voileC.height=h;voileG.fillStyle=ok?'#cfe4ff':'#ff8a6a';for(let i=0;i<l.length;i+=2)voileG.fillRect((B-l[i+1])/8+1,(l[i]-a)/8+1,1,1)}
    g.globalAlpha=ok?.17:.2;g.imageSmoothingEnabled=true;g.drawImage(voileC,HT-B-8-cam.x-8,a-cam.y-8,w*8,h*8);g.imageSmoothingEnabled=false}
  g.globalAlpha=.45;g.fillStyle=ok?'#cfe4ff':'#ff8a6a';cercle(X,Y,r,Math.max(24,r*.5|0),1);if(c.min)cercle(X,Y,c.min,20,1);g.globalAlpha=1}
let routes=[],routesK='';
const graine0_=()=>plan?.ph;                      // deux batailles de suite ne partagent pas leurs flèches
function dessinerRoutes(){                       // par où passeront les assauts : tous pendant la préparation, puis seulement le prochain, juste avant qu'il parte
  const a=assaut(),bientot=phase==='vague'&&departs[a]!==undefined&&departs[a]-tVague<ALERTE+.1;if(phase!=='prep'&&!bientot)return;
  const k=[mission.id,graine0_(),vague,phase,a,defs.length,ponts.filter(p=>p.vif).length,fluxSale].join();
  if(k!==routesK&&!fluxSale){routesK=k;const vus=new Set(),mis=[],brut=[],plusieurs=prochaine.some(q=>q.s);routes=[];
    for(const q of prochaine){const s=q.s||0;if(bientot&&s!==a)continue;const l=ENNEMIS[q.t].lourd?1:0,b=[voies?entreeDe(q):q.x*9|0,q.c||0,l,s].join();if(vus.has(b))continue;vus.add(b);for(const t of voies&&ponts.every(p=>p.vif)?routesDe(q).map(auMilieu):trajetsDe(q))brut.push([l,t,s])}
    brut.sort((a,b)=>a[2]-b[2]);
    for(const[l,t,s]of brut){const p=jalons(t,20);p.forEach(([x,y,an],n)=>{if(mis.some(q=>q.l===l&&Math.hypot(q.x-x,q.y-y)<16))return;const o={x,y,a:an,l,n,s:-1};if(plusieurs&&n%9===3&&!mis.some(q=>q.s>=0&&Math.hypot(q.x-x,q.y-y)<(q.s===s?80:17)))o.s=s;mis.push(o)})}
    routes=mis}
  // des flèches peintes sur la route : elles ne bougent pas, sinon on dirait des balles. Une lueur les parcourt dans le sens de la marche.
  for(const q of routes){const X=PX(q.x,q.y),Y=PY(q.x,q.y);if(X<-9||X>vw+9||Y<-9||Y>vh+9)continue;if(q.s>=0){pastille(X,Y,q.s+1);continue}const v=((q.n-T*5)%14+14)%14;fleche(X,Y,q.a,q.l,v<1.6?2:v<3?1:0)}}
// Le tracé exact d'une route, de l'entrée du champ jusqu'au but : le champ de distances, lui, avance par cases de huit pixels et dessinait à côté du milieu
const auMilieu=r=>{const o=departVoie(r),l=voies.routes[r],t=[];let dedans=false;for(let i=0;i<l.length;i+=2){if(!dedans&&Math.hypot(l[i]-o.x,l[i+1]-o.y)<12)dedans=true;if(!dedans)continue;t.push(l[i],l[i+1]);if(i+2<l.length){const n=Math.hypot(l[i+2]-l[i],l[i+3]-l[i+1])/8|0;for(let k=1;k<n;k++)t.push(l[i]+(l[i+2]-l[i])*k/n,l[i+1]+(l[i+3]-l[i+1])*k/n)}if(arrive(l[i],l[i+1],10))break}return t};
// Un trajet adouci, puis un jalon tous les « pas » pixels, avec la direction à l'écran
function jalons(t,pas){const p=[],m=t.length/2;for(let i=0;i<m;i++){let x=0,y=0,n=0;for(let k=-3;k<=3;k++)if(i+k>=0&&i+k<m){x+=t[(i+k)*2];y+=t[(i+k)*2+1];n++}p.push([x/n,y/n])}
  const r=[];let reste=pas/2;for(let i=0;i<m-1;i++){const[a,b]=p[i],[c,d]=p[i+1],l=Math.hypot(c-a,d-b);while(reste<=l&&l){const e=reste/l,u=p[Math.max(0,i-1)],v=p[Math.min(m-1,i+2)];r.push([a+(c-a)*e,b+(d-b)*e,Math.atan2(v[0]-u[0],u[1]-v[1])]);reste+=pas}reste-=l}return r}
// Une flèche pleine, au pixel : cernée d'encre, claire en haut, sombre en bas. Trente-deux directions, dessinées une fois.
const FLECHES={},TEINTES_F=[[['#8f1a1e','#d92f27','#ff6b4a'],['#b32a22','#f0523a','#ff9a70'],['#d9482e','#ff8a5c','#ffd9b0']],[['#a8641a','#eab040','#ffe08a'],['#c07c24','#f7c75c','#ffeeb0'],['#d99a3a','#ffe08a','#fff8dc']]];
function fleche(X,Y,a,l,v){const n=Math.round(a/(Math.PI/16))&31,k=n+'.'+l+'.'+v;let c=FLECHES[k];if(!c){c=FLECHES[k]=document.createElement('canvas');c.width=c.height=19;const q=c.getContext('2d'),A=n*Math.PI/16,ca=Math.cos(A),sa=Math.sin(A),[bas,mil,haut]=TEINTES_F[l][v];
    const dans=(x,y)=>{const u=x*ca+y*sa,w=Math.abs(y*ca-x*sa),d=u+w*.8;return w<=5.4&&d<=5.2&&d>=.4&&u>=-4.6};
    for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){let t='';if(dans(x,y))t=!dans(x,y-1)?haut:!dans(x,y+1)?bas:mil;else if(dans(x-1,y)||dans(x+1,y)||dans(x,y-1)||dans(x,y+1)||dans(x,y-2))t='#1a0d0a';if(t){q.fillStyle=t;q.fillRect(x+9,y+9,1,1)}}}
  g.drawImage(c,Math.round(X)-9,Math.round(Y)-9)}
// Le numéro d'un assaut, en gros pixels
const CHIFFRES={1:'010110010010111',2:'111001111100111',3:'111001111001111'};
function pastille(X,Y,n){g.fillStyle='#1a0d0a';for(let y=-10;y<=10;y++){const w=Math.sqrt(110-y*y)|0;g.fillRect(X-w,Y+y,w*2+1,1)}g.fillStyle='#e8392c';for(let y=-9;y<=9;y++){const w=Math.sqrt(86-y*y)|0;g.fillRect(X-w,Y+y,w*2+1,1)}g.fillStyle='#fbf4e2';[...CHIFFRES[n]].forEach((c,i)=>{if(c==='1')g.fillRect(X-3+i%3*2,Y-5+(i/3|0)*2,2,2)})}
// Le terrain se prolonge en miroir au-delà de ses bords : jamais de vide à l'écran, à aucun zoom
const BORD=150;
function dessinerSol(){
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const x=(i<0?-HT:i*HT)-cam.x,y=(j<0?-W:j*W)-cam.y;if(x>vw||y>vh||x+HT<0||y+W<0)continue;
    if(!i&&!j){g.drawImage(sol,x,y);continue}g.setTransform(i?-1:1,0,0,j?-1:1,i?x+HT:x,j?y+W:y);g.drawImage(sol,0,0);g.setTransform(1,0,0,1,0,0)}}
function assombrir(){                            // hors du champ de bataille, la lumière baisse doucement
  for(const s of[0,1]){const y=(s?X1:X0)-cam.y;if(s?y>vh:y<0)continue;const q=g.createLinearGradient(0,y-(s?0:36),0,y+(s?36:0));q.addColorStop(s?0:1,'rgba(12,10,9,0)');q.addColorStop(s?1:0,'rgba(12,10,9,.42)');g.fillStyle=q;s?g.fillRect(0,y,vw,vh-y):g.fillRect(0,0,vw,y)}}
function voisins(q,f){                           // les copies d'un objet proche du bord
  const x=q.x<BORD?-q.x:q.x>W-BORD?2*W-q.x:null,y=q.y<BORD?-q.y:q.y>HT-BORD?2*HT-q.y:null;if(x!==null&&enVue(x,q.y,40))f(x,q.y);if(y!==null&&enVue(q.x,y,40))f(q.x,y);if(x!==null&&y!==null&&enVue(x,y,40))f(x,y)}
let figurants=[];                                // ennemis montrés par le tuto avant la bataille : du dessin, pas des assaillants
// Les emplacements : la terre tassée est peinte dans le terrain (poserVoies), on n'ajoute ici que des sacs de sable (outils/debout_sacs.py), cinq tas différents.
// Demande de Jérôme : intégrés au sol, rien qui ressemble à un bouton. Un trait doré n'apparaît que lorsqu'on tient une défense, ou pendant la leçon.
// La croix des places libres, couleur de terre (Jérôme a refusé le jaune vif de la 0.27.0, trop voyant). Les mêmes coups de bêche que dans le sol, mais dessinés par-dessus : ni les obus ni la brique ne les effacent.
const croixT=new Map();
function croixTerre(p){const cle=mission.id+(p.x|0)+','+(p.y|0);let c=croixT.get(cle);if(c)return c;const L=21,n=L*2+1,b=coupsDeBeche(p.x*.7+p.y),P=(X,Y)=>b(Y-L,L-X),R=RAMP[TERRE];c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),d=new Uint32Array(im.data.buffer);
  for(let Y=0;Y<n;Y++)for(let X=0;X<n;X++){const v=P(X,Y);if(v<0)d[Y*n+X]=R[P(X,Y-1)>=0||v<-.62?0:1];else if(v>0)d[Y*n+X]=R[5];else if(P(X,Y-1)<0)d[Y*n+X]=R[5]}
  x.putImageData(im,0,0);if(croixT.size>90)croixT.clear();croixT.set(cle,c);return c}
// Le sol calme (0.31.0, demande de Jérôme : on ne voyait pas assez les unités) : autour d'une place, une terre lisse, sans trou ni caillou, qui se défait au bord. Dessinée par-dessus le terrain, donc les obus ne la salissent pas.
const calmes=new Map();
function solCalme(p){const cle=mission.id+(p.x|0)+','+(p.y|0);let c=calmes.get(cle);if(c)return c;const w=78,h=64,R=RAMP[TERRE],s=p.x*.7+p.y;c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=new Uint32Array(im.data.buffer);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=Math.atan2(j-h/2,i-w/2),l=Math.hypot((i-w/2)/(w/2),(j-h/2)/(h/2))*(1+Math.sin(a*3+s)*.05+Math.sin(a*5+s*2)*.04),q=Math.sin(i*12.9898+j*78.233+s)*43758.5453,b=q-Math.floor(q);if(l>.98||l>.74&&b<(l-.74)/.24)continue;d[j*w+i]=R[b>.985?4:l>.62&&b>.5||l>.8?2:3]}
  x.putImageData(im,0,0);if(calmes.size>90)calmes.clear();calmes.set(cle,c);return c}
function dessinerPlaces(){if(!aPlaces())return;for(const p of voies.places)if(enVue(p.x,p.y,40))g.drawImage(solCalme(p),PX(p.x,p.y)-39,PY(p.x,p.y)-30);
  const pose=outil&&DEFENSES[outil]&&surPlace(outil)||leconA==='ronds';voies.places.forEach((p,i)=>{if(!enVue(p.x,p.y,30)||placePrise(p))return;const X=PX(p.x,p.y),Y=PY(p.x,p.y);g.drawImage(croixTerre(p),X-21,Y-21);
  spr('sacs_place',p.g==='creux'?2:[0,1,3,4][(p.x*7+p.y*3|0)&3],p.x,p.y,i%2?19:-19,-10);
  if(pose||pointRoue&&pointRoue.x===p.x&&pointRoue.y===p.y){g.fillStyle='#ffd979';for(let a=0;a<44;a++)if(a%4<2){const q=a*PI/22;g.fillRect(Math.round(X+Math.cos(q)*22)-1,Math.round(Y+Math.sin(q)*19)-1,2,2)}}})}
// Une défense perdue (0.36.1, demande de Jérôme : savoir où la reconstruire). Elle tremble, éclate en planches et en sacs, un cercle rouge s'ouvre ; puis une bulle avec son image flotte au-dessus de sa place, jusqu'à ce qu'on y rebâtisse. Une unité mobile n'a pas de place : sa bulle s'efface en six secondes. Un fantôme transparent a été essayé : il ne se voyait pas.
const eclatee=new WeakSet(),RESTE_P=6;
function dessinerPertes(){pertes=pertes.filter(p=>DEFENSES[p.id].mobile||!aPlaces()?T-p.t<RESTE_P:!placePrise(p));for(const p of pertes){const t=T-p.t;if(!enVue(p.x,p.y,50))continue;const X=PX(p.x,p.y),Y=PY(p.x,p.y);
    if(!eclatee.has(p)){eclatee.add(p);if(t<.4)for(let i=0;i<14;i++)volt_.push({x:X+cam.x+(alea2()-.5)*22,y:p.x+(alea2()-.5)*10,z:4+alea2()*12,vx:(alea2()-.5)*150,vz:55+alea2()*80,t:0,l:1.5+alea2()*alea2()*6,r:alea2()*6,f:alea2()*6|0,w:(alea2()-.5)*16,m:['bois','craie','bois','sol'][i&3]})}
    if(t<.9){const k=t/.9,R=8+k*30;g.globalAlpha=1-k;for(const[c,e]of[['#22121a',3],['#ff5a3c',2]]){g.fillStyle=c;for(let a=0;a<72;a++){const q=a*PI/36;g.fillRect(Math.round(X+Math.cos(q)*R)-(e>>1),Math.round(Y+Math.sin(q)*R*.82)-(e>>1),e,e)}}g.globalAlpha=1}
    if(t<.35){dessinerDef({id:p.id,niv:0,x:p.x,y:p.y-Math.round(Math.sin(t*70)*2),a:p.a,k:p.k,rec:0,pv:1},1);continue}
    if(!DEFENSES[p.id].mobile&&aPlaces()){g.fillStyle='#ff5a3c';g.globalAlpha=.65+.35*Math.sin(T*3.4);for(let a=0;a<44;a++)if(a%4<2){const q=a*PI/22;g.fillRect(Math.round(X+Math.cos(q)*23)-1,Math.round(Y+Math.sin(q)*20)-1,3,3)}g.globalAlpha=1}}}
// La bulle : au-dessus de la place si on la voit (dessous tout en haut de l'écran, à cause des compteurs), sinon au bord de l'écran, du bon côté, pendant cinq secondes
const bulles_p={};
function bullesPertes(){for(const p of pertes){const t=T-p.t-.35,X=PX(p.x,p.y),Y=PY(p.x,p.y),vue=X>0&&X<vw&&Y>0&&Y<vh,fin=!vue?5:DEFENSES[p.id].mobile||!aPlaces()?RESTE_P-.35:1e9;if(t<0||t>fin)continue;
    const x=vue?X|0:clamp(X,24,vw-24)|0,bas=vue&&Y<82,y=vue?Y+(bas?36:-34)+Math.round(Math.sin(T*3.4)*2)|0:clamp(Y,82,vh-24)|0,n=Math.min(1,t*5,(fin-t)*3),R=Math.max(1,15*n+(t<.35?Math.sin(t*9)*3:0))|0,a=vue?(bas?-PI/2:PI/2):Math.atan2(Y-y,X-x),ca=Math.cos(a),sa=Math.sin(a);
    const c=bulles_p[p.id]||(bulles_p[p.id]=dessinDef(p.id));for(const[e,k]of[[3,'#22121a'],[1,'#ff5a3c']]){g.fillStyle=k;disque_(x,y,R+e);for(let i=0;i<8;i++){const l=8-i+(e>1?3:0);g.fillRect(Math.round(x+ca*(R+i)-l/2),Math.round(y+sa*(R+i)-l/2),l,l)}}g.fillStyle='#f3e6c8';disque_(x,y,R-1);
    if(n>=1&&c.width){const k=28/c.width;g.drawImage(c,x-14,y-14,28,Math.round(c.height*k))}}}
const disque_=(x,y,r)=>{for(let j=-r;j<=r;j++){const l=Math.sqrt(r*r-j*j)|0;g.fillRect(x-l,y+j,l*2+1,1)}};
/* ---------- la salve de la tireuse ---------- */
// Le sol s'assombrit, les hommes restent en pleine lumière ; un viseur tombe sur chaque cible, puis une balle d'or part vers chacune
let voileS=0;
function voileOr(){if(voileS<=0)return;g.fillStyle='rgba(22,8,40,'+(voileS*.7).toFixed(3)+')';g.fillRect(0,0,vw,vh)}
function dessinerVisee(){const s=hero&&hero.salve,d=s&&leHeros();if(!d)return;const P=HEROS.tireuse.pouvoir,fois=new Map();
  for(let i=0;i<s.n;i++){const e=s.l[i];if(!e)continue;const m=fois.get(e)||0;fois.set(e,m+1);if(i<s.i||e.mort)continue;const t=s.t-P.visee*(.3+i/s.n*.55);if(t<0)continue;
    const q=clamp(t/.09,0,1),c=ENNEMIS[e.t],r=Math.round((c.lourd||c.geant?17:11)+m*5+(1-q)*(1-q)*34),X=PX(e.x,e.y),Y=PY(e.x,e.y)-Math.round(Math.min(40,hauteurDe(e.t))*.45),prochain=i===s.i&&s.t>P.visee*.9;
    g.globalAlpha=q;for(const[c_,l]of[['#140a18',4],[prochain?'#ffe28a':'#ff4a38',2]]){g.fillStyle=c_;const o=l>>1,n=r*5;for(let a=0;a<n;a++){const w=a/n*6.283+t*2.2;if((a*8/n%2)>1.45)continue;g.fillRect(Math.round(X+Math.cos(w)*r)-o,Math.round(Y+Math.sin(w)*r)-o,l,l)}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=X+a*(r-1),y=Y+b*(r-1),z=6;g.fillRect(Math.min(x,x+a*z)-(a?0:o),Math.min(y,y+b*z)-(b?0:o),a?z:l,b?z:l)}}g.globalAlpha=1}}
/* ---------- la scène ---------- */
let tGoutte=0;
function rendre(dt){
  const sx=sec&&secousse?Math.round((alea2()-.5)*2*secousse):0,sy=sec&&secousse?Math.round((alea2()-.5)*2*secousse):0,gc={x:cam.x,y:cam.y};cam.x=Math.round(cam.x)+sx;cam.y=Math.round(cam.y)+sy;
  dtR=pause?0:Math.min(.05,dt)*allure();if(!pause)voileS=clamp(voileS+(hero&&hero.salve||mecheVive()||soinVif()||sautVif()?dt*5:-dt*2.6),0,1);repeindre(90);dessinerSol();
  tq=deboutPour();budgetA=pause?30:9;vivre(dtR);if(tq){teinter();pileD=[];dessus=[];traces();dessinerBetes();dessinerMeche();dessinerSoin();dessinerSaut()}fumees_(tq?dtR:0);
  for(const d of decor){if(tq&&evc&&d.n==='tourelle'&&evc.n==='tourelle'&&d.x===evc.x&&d.y===evc.y)continue;if(tq&&fortD()?.haut&&(d.n==='tourelle'||d.n==='drapeau')&&Math.abs(d.x-FX)<4&&Math.abs(d.y-FY)<14)continue;if(enVue(d.x,d.y,40))spr(d.n,d.anime?T*6|0:d.i,d.x,d.y);if(!d.anime)voisins(d,(x,y)=>spr(d.n,d.i,x,y))}
  for(const[i,q]of figurants.entries())if(enVue(q.x,q.y)){spr('ombre',0,q.x,q.y,2,3);spr('de_marche',dE(regard(PI/2,i))*4,q.x,q.y)}
  for(const m of morts)if(m.n==='rire')dessinerRire(m);else if(enVue(m.x,m.y,14)&&!(m.ap>T&&m.ap<T+1))spr(m.n,m.i,m.x,m.y);
  if(etat==='jeu'&&!pause)dessinerRoutes();
  coupe=5;if(mission.type!=='fort')for(let i=0;i<13;i++){const q=i%3===1,k=(T*.11+i*.37)%1,x=32+i*58+(q?(k<.5?k:1-k)*60-15:0);if(enVue(x,yTr(x))){qui_(i*.2371%1);q?spr(poilu('marche'),dE(k<.5?0:PI)*4+((T*5|0)&3),x,yTr(x)-3):auRepos(x,yTr(x)-3,regard(-PI/2,i),i);qui_(null)}}coupe=0;
  if(fr().trace==='dunes')ecume();
  ombres();
  dessinerPonts();
  for(const c of camions)if(enVue(c.x,c.y)){spr('camion',dE(c.a),c.x,c.y);jauge(PX(c.x,c.y),PY(c.x,c.y)-19,c.pv/CAMION.pv,18)}
  gueules_=[];if(tq){solEv();dessinerFort()}dessinerPlaces();dessinerPertes();dessinerFours();dessinerAuras();for(const d of defs)if(enVue(d.x,d.y)){const n=pileD?pileD.length:0;dessinerDef(d);if(pileD&&!DEFENSES[d.id].trait)for(let i=n;i<pileD.length;i++)if(!pileD[i][12])pileD[i][10]=d}
  for(const v of ennemis)if(enVue(v.x,v.y,80)){const q=T-v.ne,k=q>=0&&q<2.4?(1-q/2.4)*64:0,e=k&&v.y<120?Object.create(v,{y:{value:v.y-k}}):v,c=ENNEMIS[e.t],i=dE(e.a);qui_(v.k*31.7%1);if(!c.r)spr('ombre',0,e.x,e.y,2,3);
    if(e.c>0&&!(e.tenu>0)&&COUCHE[e.t])spr(COUCHE[e.t]+'_rampe',i*4+(e.k*4|0),e.x,e.y);else if(c.lourd){const ph=phaseDe(e),br=c.geant&&ph>0,ab=ph&&(F[c.sprite+'_'+ph]?'_'+ph:F[c.sprite+'_x']?'_x':'')||'';spr(c.sprite+ab,e.t==='colosse'?dS(e.a):dS(e.a)*2+(Math.floor(e.p)&1),e.x,e.y,0,c.geant&&!e.stop&&(T*10&1)?1:0);if(e.t==='colosse')spr('e_colosse_t',dS(e.vise??e.a),e.x,e.y);if(c.geant)for(let q=0;q<(br?3:1);q++){const[a,b]=coin(e.a,-c.r*1.1,(q-1)*9);spr(br?'fumee':'vapeur',(T*3+q|0)%4,e.x+a,e.y+b,0,-((T*14+q*7)%16))}}else{
      const t=depuis(e.tire),tenu=e.tenu>0&&!c.r,k=tenu?(T*3+e.k*9)%1:0,[a,b]=tenu?coin(e.a,k<.3?3:0,0):[0,0];   // au contact, il se fend
      const debout_=e.t==='fantassin'&&(tenu||t<.45),tireur=debout_?['de_tir',i*3+(t<.12?1:0),3]:[c.sprite,i*4+(e.stop?(c.r?(T*6|0)&1:0):Math.floor(e.p)&3),4];
      if(c.grenade&&t<.55)spr('e_grenadier_lance',i,e.x,e.y);else if(debout_)spr(tireur[0],tireur[1],e.x+a,e.y+b);
      else if(e.t==='cavalier'){const o=(e.k*97|0)%3;e.tenu>0||e.stop&&t<.7?spr('e_cavalier_cabre',o*32+i*4+((T*7+e.k*4|0)&3),e.x,e.y):e.stop?spr('e_cavalier_arret',o*32+i*4+((T*3+e.k*4|0)&3),e.x,e.y):spr('e_cavalier',o*64+i*8+(Math.floor(e.p*2)&7),e.x,e.y)}   // la robe vient de e.k
      else spr(tireur[0],tireur[1],e.x+a,e.y+b);
      if(c.tir&&!tenu&&e.but)flammeH(tireur[0],tireur[1],tireur[2],e.x+a,e.y+b,t)}
    if(c.canon&&e.but)feuEngin(e,depuis(e.tire))}
  qui_(null);if(charge)dessinerCharge();if(entres.length)dessinerEntres();dessinerColis();
  for(const t of arbres)voisins(t,(x,y)=>tq?arbreDebout(t,x,y):spr(t.brule?'arbre_brule':fr().arbre,t.v,x,y));
  for(const t of arbres)if(enVue(t.x,t.y,tq?84:40)){const pres=!tq&&fr().epais&&(defs.some(d=>Math.abs(d.x-t.x)<26&&Math.abs(d.y-t.y)<26)||ennemis.some(e=>Math.abs(e.x-t.x)<18&&Math.abs(e.y-t.y)<18));if(pres)g.globalAlpha=.5;tq?arbreDebout(t):spr(t.brule?'arbre_brule':fr().arbre,t.v,t.x,t.y);g.globalAlpha=1}if(tq){dessinerAbattus();pousserEnAvance()}
  if(tq&&fr().manche)dessinerManche();if(tq){deboutEv();incendies();souffles();poserDebout();frontEv()}
  tGoutte-=dt;if(tGoutte<0&&pluieF>.3&&!pause){tGoutte=.03;const x=cam.y+alea2()*vh,y=HT-cam.x-alea2()*vw;if(inb(x,y))fx.push(eauAt(x,y)>.05?{n:'goutte',x,y,t:0,v:8,k:3}:{n:'impact',x,y,t:2,v:14,k:3})}
  for(const f of fx)if(f.n!=='explosion'&&!(tq&&f.n==='feu')&&enVue(f.x,f.y))spr(f.n,(f.i||0)+(f.t|0),f.x,f.y);
  if(!tq)for(const f of fumees)if(f.t>=0&&enVue(f.x,f.y))spr(f.n,Math.min(3,f.t/f.d*4|0),f.x,f.y);
  eclairer();assombrir();
  if(!tq)for(const z of gazs)if(enVue(z.x,z.y))spr('gaz',(T*2+z.f|0)%4,z.x,z.y);g.globalAlpha=1;
  if(fr().manche&&etat==='jeu')dessinerVent();
  if(!tq)for(const t of arbres)if(t.feu&&enVue(t.x,t.y))for(let i=0;i<4;i++)spr('feu',(T*9+i*2|0)%6,t.x,t.y,Math.cos(i*1.9+t.x)*i*4,Math.sin(i*1.9+t.x)*i*4-3);
  if(!tq)for(const f of feux)if(enVue(f.x,f.y))spr('feu',(T*9+f.s|0)%6,f.x,f.y,0,-3);
  lueurs();if(tq)nuitEv();for(const f of fx)if(f.n==='explosion'&&f.t>=0&&enVue(f.x,f.y)){if(tq){mission.neige?pouf(PX(f.x,f.y),PY(f.x,f.y),f.R||12,f.t/8,f.x|0):f.t<2.8&&dessinerExplosion(g,f.R||12,PX(f.x,f.y),PY(f.x,f.y),f.t/8,f.x|0,1);continue}spr(f.n,f.t|0,f.x,f.y);gerbe(f)}
  if(tq)peindreFumees();dessinerElan();dessinerOnde();if(hero)dessinerMontee();if(!tq)for(const r of rideaux)if(enVue(r.x,r.y,90)){const k=Math.min(1,r.t,(r.d-r.t)*2+.2),n=nuage(214,218,222);for(let i=0;i<8;i++){const a=i*.785+T*.05,l=i%2?.55:.25,q=r.r*(.8+.1*(i%3)),X=PX(r.x+Math.cos(a)*r.r*l,r.y+Math.sin(a)*r.r*l),Y=PY(r.x+Math.cos(a)*r.r*l,r.y+Math.sin(a)*r.r*l);g.globalAlpha=.55*k;g.drawImage(n,X-q|0,Y-q|0,q*2|0,q*2|0)}g.globalAlpha=1}
  for(const e of ennemis){const X=PX(e.x,e.y),Y=PY(e.x,e.y),c=ENNEMIS[e.t],h=tq?hauteurDe(e.t):c.geant?c.r+6:c.r?16:9;if(X<-20||X>vw+20)continue;
    if(e.pv<e.max)jauge(X,Y-h-2,e.pv/e.max,c.geant?Math.round(c.r*1.6):c.lourd?26:10);else if(obscur>.4&&!(e.vu>0)){g.fillStyle='#0c0a09';g.fillRect(X-2,Y-h-1,4,4);g.fillStyle='#ff7a45';g.fillRect(X-1,Y-h,2,2)}if(e.endormi>0)bulles_(X,Y-h-2,e.k);if(e.ouvre>0&&!e.vide)barre_(X,Y-h-7,e.ouvre,20,'#f2ffa0','#b2c242','#2c340c');if(e.elan){g.fillStyle='#ffd979';g.fillRect(X-1,Y+(tq?7:h-2),3,1)}}
  dessinerVisee();if(tq)traits_();
  for(const o of obus){const k=1-o.t/o.d;if(tq){munition(o,k);if(o.o)continue}if(o.o){const x=o.o.x+(o.x-o.o.x)*k,y=o.o.y+(o.y-o.o.y)*k,X=PX(x,y),Y=PY(x,y)-(o.o.droit?0:Math.sin(k*PI)*34)|0;g.fillStyle='#0c0a09';g.fillRect(X-2,Y-2,4,4);g.fillStyle=o.ami?'#ffd979':'#ff7a45';g.fillRect(X-1,Y-1,2,2);continue}
    if(k<0||!enVue(o.x,o.y,60))continue;const R=o.R*1.15|0,X=PX(o.x,o.y),Y=PY(o.x,o.y);g.fillStyle=o.ami?'#a5d0ff':'#ff5a3c';for(let y=-R;y<=R;y+=2)for(let x=-R+((y>>1)&1)*2;x<=R;x+=4)if(x*x+y*y<=R*R)g.fillRect(X+x,Y+y,1,1);cercle(X,Y,R*(1+(1-k)*1.4),26,2)}
  if(!tq)for(const b of balles){g.fillStyle=b.e?'#ff9a6a':'#ffd979';const e_=tq?6:0,x0=PX(b.x0,b.y0),y0=PY(b.x0,b.y0)-e_,x1=PX(b.x,b.y),y1=PY(b.x,b.y)-e_,n=Math.max(4,Math.hypot(x1-x0,y1-y0)/(b.or?3:9)|0),o=alea2();if(b.or)g.fillStyle=`rgba(255,240,190,${Math.min(1,b.t*3).toFixed(2)})`;for(let i=0;i<n;i++){const k=(i+o)/n;g.fillRect(Math.round(x0+(x1-x0)*k),Math.round(y0+(y1-y0)*k),2,1)}}
  if(allie){g.globalAlpha=.3;spr('ombre',0,allie.x,allie.y,26,34);g.globalAlpha=1;spr('avion_fr',0,allie.x,allie.y)}
  if(bombier){g.globalAlpha=.3;spr('ombre',0,bombier.x,bombier.y,26,34);g.globalAlpha=1;spr('avion',bombier.vx>0?2:6,bombier.x,bombier.y)}
  dessinerOutil();
  g.fillStyle=nuit()>.4?'rgba(150,172,180,.42)':'rgba(214,226,230,.42)';const np=Math.min(pluie.length,160*Math.max(pluieF,fr().averse||0)|0),ve=fr().averse?1:pluieF>1.3?.45:.22;for(let i=0;i<np;i++){const p=pluie[i];p.y+=p.v*dt;p.x-=p.v*ve*dt;if(p.y>vh||p.x<-4){p.y=-8;p.x=alea2()*vw*1.3}g.fillRect(p.x|0,p.y|0,1,4);g.fillRect((p.x|0)-1,(p.y|0)+4,1,3)}
  const A=fr();if(craie>.03){g.fillStyle=(A.sombre?'rgba(74,40,34,':'rgba(255,244,234,')+(craie*.55).toFixed(2)+')';g.fillRect(0,0,vw,vh)}
  if(A.doux&&brume>.02){const[r,v,b]=A.brumeC;g.fillStyle=`rgba(${r},${v},${b},${(brume*.3).toFixed(3)})`;g.fillRect(0,0,vw,vh);for(let i=0;i<9;i++){const x=((i*173+T*(5+i%3*2))%(W+260))-130,y=120+(i*271)%720+Math.sin(T*.12+i)*30,X=PX(x,y),Y=PY(x,y),R=70+i%4*22;if(X<-R*2||X>vw+R*2||Y<-R*2||Y>vh+R*2)continue;g.globalAlpha=brume*.34;g.drawImage(nuage(r,v,b),X-R*1.5|0,Y-R*1.5|0,R*3,R*3);g.globalAlpha=1}}
  if(A.voile){g.globalCompositeOperation='multiply';g.globalAlpha=A.voile[1];g.fillStyle=A.voile[0];g.fillRect(0,0,vw,vh);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  if(A.pollen){g.fillStyle='rgba(255,250,210,.55)';for(let i=0;i<34;i++){const x=((i*97+T*7+Math.sin(T*.5+i)*14)%(vw+20))-10,y=(i*61+Math.cos(T*.4+i*1.7)*16)%vh;g.fillRect(x-cam.x*.3%1|0,y|0,1,1)}}
  if(A.phares)for(const c of camions)if(enVue(c.x,c.y,130)){const X=PX(c.x,c.y),Y=PY(c.x,c.y),q=c.s>0?1:-1;for(const[l,k,a]of[[120,.42,.10],[84,.36,.12],[46,.3,.16]]){g.fillStyle='rgba(255,226,150,'+a+')';g.beginPath();g.moveTo(X,Y+q*12);g.lineTo(X-l*k,Y+q*(12+l));g.lineTo(X+l*k,Y+q*(12+l));g.fill()}}
  if(A.braises){for(let i=0;i<70;i++){const p=neiges[i];p.y-=p.v*.8*dt;p.x+=(Math.sin(T*2+i)*14+10)*dt;if(p.y<0){p.y=vh;p.x=alea2()*vw}if(p.x>vw)p.x=0;g.fillStyle=(T*3+i|0)%5?'#ff7a22':'#ffd36a';g.fillRect(p.x%vw|0,p.y%vh|0,i%5?1:2,i%5?1:2)}}
  if(A.vent&&!A.averse&&brume>.05){g.fillStyle='rgba(255,240,205,.5)';const n=110*Math.min(1,brume*8)|0;for(let i=0;i<n;i++){const p=pluie[i];p.x-=p.v*.9*dt;p.y+=Math.sin(T*2+i)*10*dt;if(p.x<-12){p.x=vw+8;p.y=alea2()*vh}g.fillRect(p.x%(vw+12)|0,((p.y%vh)+vh)%vh|0,6+i%5,1)}}
  if(A.lucioles)for(let i=0;i<26;i++){const x=(i*137.5+Math.sin(T*.3+i)*26)%W,y=150+(i*211)%620+Math.cos(T*.24+i*2)*22,k=Math.sin(T*1.7+i*2.3);if(k<.1||!enVue(x,y,4))continue;const X=PX(x,y),Y=PY(x,y);g.fillStyle='rgba(214,255,150,.25)';g.fillRect(X-2,Y-2,5,5);g.fillStyle=k>.6?'#f4ffc0':'#b9e070';g.fillRect(X-(k>.8?1:0),Y,k>.8?2:1,k>.8?2:1)}
  if(flocons>.05){g.fillStyle='#eef1f0';for(let i=0;i<neiges.length*flocons;i++){const p=neiges[i];p.y+=p.v*dt;p.x+=Math.sin(T*1.3+i)*9*dt-5*dt;if(p.y>vh)p.y=-2;if(p.x<0)p.x=vw;if(p.x>vw)p.x=0;g.fillRect(p.x|0,p.y|0,i%4?1:2,i%4?1:2)}}
  bordsRouges(dt);bulleEv();bullesPertes();cam.x=gc.x;cam.y=gc.y}
let gr2=1;const alea2=()=>(gr2=(gr2*16807)%2147483647)/2147483647;   // hasard du dessin, sans toucher à la graine du jeu
function fanion(d){const X=PX(d.ox,d.oy),Y=PY(d.ox,d.oy),x=PX(d.x,d.y),y=PY(d.x,d.y),l=Math.hypot(X-x,Y-y);g.fillStyle='#ffd979';for(let i=(T*14%9)+14;i<l-8;i+=9)g.fillRect(x+(X-x)*i/l|0,y+(Y-y)*i/l|0,3,2);spr('i_ordre',0,d.ox,d.oy,4,-8)}
function dessinerOutil(){
  const ap=!outil&&roue&&roue.sel>=0?roue.l[roue.sel]:null;   // survol d'un disque : on montre d'avance ce qu'il ferait
  if(ap&&ap.id&&pointRoue){const f=pointRoue,ok=!ap.non||ap.non===true,m=DEFENSES[ap.id].mobile;if(m){g.globalAlpha=.45;g.fillStyle='#cfe4ff';cercle(PX(f.x,f.y),PY(f.x,f.y),relever(statsDef(ap.id,MODS.niv[ap.id]||0).r,f.x,f.y),60,1);g.globalAlpha=1}else dessinerPortee(ap.id,f.x,f.y,MODS.niv[ap.id]||0,ok);g.globalAlpha=ok?.95:.5;dessinerDef({id:ap.id,niv:MODS.niv[ap.id]||0,x:f.x,y:f.y,a:-PI/2,rec:0},1);g.globalAlpha=1}
  for(const d of defs)if(d.va&&(d===choisie||outil==='ordre'&&d===unite))fanion(d);
  if(outil==='ordre'){const f=fantome;if(!f||!unite)return;const X=PX(f.x,f.y),Y=PY(f.x,f.y);if(!f.non&&!AURAS[unite.id])cercle(X,Y,relever(st(unite).r,f.x,f.y),36,2);g.globalAlpha=f.non?.5:.9;dessinerDef({...unite,x:f.x,y:f.y,a:-PI/2,va:0,m:0},1);g.globalAlpha=1;cadre4(X,Y,DEFENSES[unite.id].ecart+5,f.non?'#ff5a3c':'#ffd979',6);return}
  if(outil){const f=fantome;if(!f)return;const X=PX(f.x,f.y),Y=PY(f.x,f.y);
    if(outil==='artillerie'){g.fillStyle='#a5d0ff';cercle(X,Y,zone?BONUS[zone].p.zone:ARTILLERIE.rayon,40,2,T);cadre4(X,Y,9,'#a5d0ff',5);return}
    const ok=!f.non;dessinerPortee(outil,f.x,f.y,0,ok);g.globalAlpha=ok?.95:.5;dessinerDef({id:outil,niv:0,x:f.x,y:f.y,a:orientDe(f.x,f.y),rec:0},1);g.globalAlpha=1;cadre4(X,Y,Math.max(10,DEFENSES[outil].ecart+2),ok?'#a5d0ff':'#ff5a3c',6)}
  else if(choisie){if(AURAS[choisie.id]);else if(DEFENSES[choisie.id].mobile){g.globalAlpha=.45;g.fillStyle='#cfe4ff';cercle(PX(choisie.x,choisie.y),PY(choisie.x,choisie.y),porteeDe(choisie),60,1);g.globalAlpha=1}else dessinerPortee(choisie.id,choisie.x,choisie.y,ap&&ap.niv||choisie.niv,true,ap&&ap.niv?ap.spe:choisie.spe);cadre4(PX(choisie.x,choisie.y),PY(choisie.x,choisie.y),DEFENSES[choisie.id].ecart+4,'#ffd979',6)}
  if(mode==='manette'&&etat==='jeu'&&!pause&&!outil&&!pointRoue&&!choisie){const X=PX(curseur.x,curseur.y),Y=PY(curseur.x,curseur.y);g.fillStyle='#0c0a09';g.fillRect(X-8,Y-1,17,3);g.fillRect(X-1,Y-8,3,17);g.fillStyle='#ffd979';g.fillRect(X-7,Y,15,1);g.fillRect(X,Y-7,1,15)}}
// Une nappe de brume, dessinée une fois par couleur puis recopiée : un dégradé par image coûtait trop cher
const nuages={};
function nuage(r,v,b){const k=r+','+v+','+b;if(nuages[k])return nuages[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),d=x.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,`rgba(${k},1)`);d.addColorStop(1,`rgba(${k},0)`);x.fillStyle=d;x.fillRect(0,0,64,64);return nuages[k]=c}
// L'écume va et vient sur la plage, derrière la tranchée
function ecume(){for(let r=0;r<3;r++){const k=(T*.13+r/3)%1;g.fillStyle='rgba(248,255,250,'+(.75*Math.sin(k*PI)).toFixed(2)+')';for(let x=Math.max(0,cam.y|0)&~1;x<Math.min(W,cam.y+vh);x+=2){const y=YF+58+Math.sin(x/38+(plan.ph||0))*7+Math.sin(x/13)*2+40-k*28+Math.sin(x/9+r*2+T)*1.6,X=HT-1-y-cam.x|0;if(X>-4&&X<vw&&Math.sin(x*.7+r*5)>-.75)g.fillRect(X,x-cam.y|0,r===1?1:2,2)}
  for(let X=0;X<vw;X+=2){const y=HT-1-(X+cam.x),x=rive(y)-34+k*26+Math.sin(y/9+r*2+T)*1.6,Y=x-cam.y|0;if(y<YF-70&&y>0&&Y>-4&&Y<vh&&Math.sin(y*.7+r*5)>-.75)g.fillRect(X,Y,2,r===1?1:2)}}}
// petite vue d'un front pour l'écran de choix
const solsDe=(f,m)=>{const a=AMBIANCES[m]||{};return[0,1].map(i=>(a.sols&&a.sols[i]||ATLAS.fronts[f][i]).map(hex))};
function vignette(c,id,m){
  const w=c.width,h=c.height,x=c.getContext('2d'),im=x.createImageData(w,h),d=new Uint32Array(im.data.buffer),A=AMBIANCES[m]||{},f={...FRONTS[id],...A},p=solsDe(id,m),R=p[0],eaux=(A.eau6||ATLAS.eau).map(hex),pt=Object.keys(A.petits||{}).slice(0,2);if(A.sols){f.froid=0;f.vignette=[f.arbre,f.arbre,pt[0],Object.keys(f.lourds||{})[0]||f.arbre,f.arbre,pt[1]||pt[0],pt[0]]}
  let s=id.length*97+id.charCodeAt(0)+(m?m.charCodeAt(1)*31+m.length*7:0);const al=()=>(s=(s*16807)%2147483647)/2147483647,tr=Array.from({length:id==='ardennes'?2:id==='verdun'?26:id==='ypres'?7:11},()=>[al()*w,al()*h,4+al()*8]);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=Math.sin(i*.21+s%7)*Math.cos(j*.27)+Math.sin(i*.07+j*.11);let v=3.6+n*.5+B4[(j&3)*4+(i&3)]*1.2,e=0;for(const[a,b,q]of tr){const l=Math.hypot(i-a,j-b)/q;if(l<1){v+=((i-a)+(j-b))/q*1.6-1;if(l<.6&&(/canal|oise|bourbier|caillebotis/.test(m)||!m&&(id==='passchendaele'||id==='ypres')))e=1}else if(l<1.3)v+=.9}d[j*w+i]=e?eaux[clamp(Math.floor(v),0,5)]:(f.froid?R:n>f.herbe*1.6?p[1]:p[0])[clamp(Math.floor(v+(f.froid?1.4:0)),0,6)]}
  x.putImageData(im,0,0);x.imageSmoothingEnabled=false;const spr_=(n,i,X,Y)=>{const q=F[n][i%F[n].length];x.drawImage(img,q[0],q[1],q[2],q[3],X-q[2]/2|0,Y-q[3]/2|0,q[2],q[3])};
  f.vignette.forEach((n,i)=>{const X=46+(i*(w-46)/6+al()*10)|0,Y=h*(.2+al()*.6)|0;if(n==='mur'){x.fillStyle='#4d4641';x.fillRect(X-4,Y-14,30,30);x.fillStyle='#a59a8d';x.fillRect(X-4,Y-14,30,3);x.fillRect(X-4,Y-14,3,30);x.fillStyle='#302925';x.fillRect(X-1,Y-11,25,27);return}spr_(n,i,X,Y)});
  spr_('a_poste',1,26,h/2);spr_('a_mitrailleuse',0,26,h/2);for(const[a,b]of[[.62,.3],[.76,.62],[.88,.4]])spr_('de_marche',16+(a*10&3),a*w,b*h);
  if(A.voile){x.globalCompositeOperation='multiply';x.globalAlpha=A.voile[1];x.fillStyle=A.voile[0];x.fillRect(0,0,w,h);x.globalAlpha=1;x.globalCompositeOperation='source-over'}}

/* ---------- la carte de campagne ---------- */
