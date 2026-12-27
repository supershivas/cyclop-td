'use strict';
// La carte de campagne : un vrai paysage en pixel art, peint une fois, puis animé (arbres, feux, drapeaux, camion, héros qui marche).
// Chaque mission possède un morceau de terrain aux couleurs de son ambiance. Tant qu'elle n'est pas découverte, une mer de fumée qui défile le cache : ni bouton, ni route, ni décor (demande de Jérôme).
const FLORE={lisiere:[34,'ar_chene_jeune','ar_hetre_jeune','ar_bouleau_jeune','ar_chene_jeune','buisson'],meuse:[20,'moyette','moyette','epi','epi','ar_pommier_jeune','pavot'],col:[22,'ar_sapin_neige_jeune','ar_sapin_neige_jeune','rocher'],saillant:[16,'brique','debris','ar_platane_mort','brique','caisse'],redoute:[20,'ar_sapin_jeune','ar_sapin_jeune','rocher','buisson'],canal:[18,'ar_saule_jeune','ar_peuplier_jeune','roseau','roseau','nenuphar'],cretes:[26,'ar_hetre_automne_jeune','ar_chene_automne_jeune','ar_bouleau_automne_jeune','ar_sapin_jeune'],fort:[16,'ar_chene_mort','rocher','debris','croix','givre','givre'],voie:[14,'ar_platane_mort','caisse','souche','tonneau'],coquelicots:[34,'pavot','pavot','pavot','bleuet','ar_pommier_jeune','touffe'],casemates:[20,'ar_chene_brule','ar_hetre_mort','ar_sapin_brule','feu','cendre'],oise:[16,'ar_saule_mort','roseau','roseau','ar_bouleau_mort'],bourbier:[16,'souche','croix','flaque','ar_chene_brule','debris','char'],caillebotis:[16,'oyat','oyat','ar_pin_jeune','bois_flotte','coquillage'],treve:[13,'sapin_fete','ar_sapin_neige_jeune','ar_sapin_neige_jeune','bonhomme','cadeau'],usine:[14,'tuyau','engrenage','caisson','piece','piece','feu'],crete:[16,'feu','ar_pin_brule','croix','cendre','debris','feu']};
let carteM=null,carteH={x:0,y:0,a:0,v:0},carteT=0;
// un bruit doux, le même à chaque ouverture
const brL=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(m,n)=>brF(m*57.1+n*131.7+3);return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b};
const placeDans=(e,z)=>{let x=0,y=0;while(e&&e!==z){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return[x,y]};
function preparerCarte(){
  const c=$('fondcarte'),z=$('carte'),cw=z.clientWidth,ch=z.clientHeight;if(!cw||!ch||!imgD.complete)return setTimeout(()=>{if(z.classList.contains('vu'))preparerCarte()},120);
  const k=clamp(cw/620,1.15,3),RN=27/k+3,w=Math.round(cw/k),h=Math.round(ch/k),res=campagne.etoiles,cle=[w,h,JSON.stringify(res),JSON.stringify(campagne.lanternes||0)].join();if(carteM&&carteM.cle===cle){carteT=1;return animerCarte(0)}c.width=w;c.height=h;
  const N=missionsVues().map(([id,m])=>{const[a,b]=placeDans($('noeuds'),z);return{id,m,x:(a+$('noeuds').clientWidth*m.x)/k,y:(b+$('noeuds').clientHeight*m.y)/k,o:ouv(id),k:!m.secret&&!ouv(id),e:res[id]?.e||0,s:solsDe(m.front,id),eau:(AMBIANCES[id]?.eau6||['#12303a','#1a414e','#245664','#326d7c','#5a98a4','#c4e4e4']).map(q=>hex(q))}});
  const R=[];for(const n of N)for(const s of n.m.suites){const q=N.find(e=>e.id===s);if(n.k||q.k)continue;const dx=q.x-n.x,dy=q.y-n.y,b=(n.y+q.y>h?-1:1)*Math.min(12,Math.abs(dx)*.13),P=[];for(let i=0;i<=40;i++){const t=i/40,o=Math.sin(t*PI)*b+Math.sin(t*PI*3+n.x)*2.4,l=Math.hypot(dx,dy);P.push([n.x+dx*t-dy/l*o,n.y+dy*t+dx/l*o])}R.push({de:n.id,a:s,P,ok:n.e>0})}
  const sol=document.createElement('canvas');sol.width=w;sol.height=h;const x=sol.getContext('2d'),im=x.createImageData(w,h),d=new Uint32Array(im.data.buffer),Z=new Uint8Array(w*h),relief=new Float32Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)relief[j*w+i]=brL(i/34,j/34)*1.2+brL(i/13+9,j/13)*.55+brL(i/5,j/5+4)*.16;
  const noir=(q,f)=>(255<<24)|(((q>>16&255)*f+40*(1-f))<<16)|(((q>>8&255)*f+22*(1-f))<<8)|((q&255)*f+16*(1-f));
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const wx=i+(brL(i/26+40,j/26)-.5)*46,wy=j+(brL(i/26,j/26+70)-.5)*46;let a=1e9,b=1e9,q=0;for(let z=0;z<N.length;z++){const e=(wx-N[z].x)**2+(wy-N[z].y)**2;if(e<a){b=a;a=e;q=z}else if(e<b)b=e}
    const n=N[q],id=n.id,p=j*w+i,H=relief[p],X=i-n.x,Y=j-n.y;Z[p]=q;let v=3.1+((relief[p-w-1]??H)-H)*(id==='col'||id==='treve'?26:id==='cretes'||id==='redoute'?20:13)+(brF(i*3.1+j*17.7)-.5)*.9,t=brL(i/9+q*7,j/9)>.62?0:1,c;
    if(id==='meuse'){const u=wx*.8+wy*.35,g_=(Math.floor(wx/27)+Math.floor(wy/21))&1;t=0;v+=((g_?u:wy)|0)%3===0?-.9:.35;if((((wx%27)+27)%27)<1.4||(((wy%21)+21)%21)<1.3)v=1.2}
    else if(id==='voie')t=0;else if(id==='caillebotis')t=0;else if(id==='coquelicots'||id==='lisiere')t=1;
    let eau=0;if(id==='canal'||id==='oise'){const e=brL(i/12+q,j/9);if(e>.64)eau=1+Math.min(3,(e-.64)*22);if(e>.61&&e<=.64)v-=1}
    if(id==='caillebotis'){const e=-Y-34+Math.sin(i*.09)*4+(brL(i/8,2)-.5)*7;if(e>0)eau=e<2?6:e<5?4:3-Math.min(2.6,e/16)+((i+j*3+(brL(i/7,j/3)*9|0))%19<4?1:0)}
    if(Math.sqrt(b)-Math.sqrt(a)<1.5)v-=1.5;
    c=eau?n.eau[clamp(Math.floor(eau-.01),0,5)]:n.s[t][clamp(Math.floor(v),0,6)];
    if((id==='casemates'||id==='crete')&&!eau&&brL(i/6,j/6+30)>.73&&brF(i*7+j*3)>.55)c=hex(brF(i+j)>.5?'#c8481c':'#ff8a2a');
    d[p]=n.o?c:noir(c,.42)}
  x.putImageData(im,0,0);
  const zone=(X,Y)=>X<0||Y<0||X>=w||Y>=h?null:N[Z[(Y|0)*w+(X|0)]];
  // cratères, ruines, forts : de petits dessins au pixel
  const trou=(X,Y,r,o)=>{const e=o?1:.5;x.globalAlpha=e;x.fillStyle='rgba(255,236,200,.28)';x.beginPath();x.ellipse(X,Y,r+1.4,(r+1.4)*.66,0,0,7);x.fill();x.fillStyle='#120c0c';x.beginPath();x.ellipse(X+.5,Y+.5,r,r*.62,0,0,7);x.fill();x.fillStyle='rgba(90,66,48,.55)';x.beginPath();x.ellipse(X+1,Y+1.4,r*.66,r*.36,0,0,7);x.fill();x.globalAlpha=1};
  const boiteC=(X,Y,l,p,H,[A,B,C],toit)=>{x.fillStyle='#1a0f14';x.fillRect(X-1,Y-H-1,l+2,p+H+2);x.fillStyle=A;x.fillRect(X,Y-H,l,p);x.fillStyle=toit;x.fillRect(X+2,Y-H+2,l-4,p-4);x.fillStyle=C;x.fillRect(X,Y-H+p,l,H);x.fillStyle=B;for(let i=2;i<l;i+=5)x.fillRect(X+i,Y-H+p+1,1,H-1)};
  let gr=77;const al=()=>(gr=gr*16807%2147483647)/2147483647,loin=(X,Y,r)=>N.every(n=>Math.hypot(n.x-X,(n.y-Y)*1.1)>r)&&R.every(q=>q.P.every(p=>Math.hypot(p[0]-X,p[1]-Y)>r*.38)),S=[];
  for(const n of N){if(n.k)continue;const C={fort:9,bourbier:20,crete:12,casemates:8,voie:6,saillant:6}[n.id]||0;for(let i=0,e=0;i<C&&e<300;e++){const X=n.x+(al()-.5)*130,Y=n.y+(al()-.5)*150;if(zone(X,Y)!==n||!loin(X,Y,RN))continue;trou(X|0,Y|0,2+al()*4,n.o);i++}
    if(n.id==='saillant'||n.id==='voie')for(let i=0,e=0;i<9&&e<400;e++){const X=n.x+(al()-.5)*130|0,Y=n.y+(al()-.5)*150|0;if(zone(X,Y)!==n||!loin(X,Y,RN+7)||S.some(s=>s.m&&Math.hypot(s.x-X,s.y-Y)<21))continue;S.push({m:1,x:X,y:Y,z:n,l:14+al()*8|0,q:al()});i++}}
  // les routes : un remblai, deux ornières ; sombre tant qu'on ne peut pas y passer
  for(const[l,c0,c1]of[[8,'#1c1210','#0c0c14'],[6,'#a8814e','#343443'],[4,'#d8b476','#45475a']])for(const r of R){x.strokeStyle=r.ok?c0:c1;if(l===4&&!r.ok)continue;x.strokeStyle=l===8?c0:x.strokeStyle;x.lineWidth=l;x.lineCap='round';x.setLineDash(!r.ok&&l===6?[5,7]:[]);x.beginPath();r.P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()}x.setLineDash([]);
  for(const r of R)if(r.ok)for(let i=1;i<r.P.length;i++)for(const s of[-1,1]){const[a,b]=r.P[i-1],[X,Y]=r.P[i],l=Math.hypot(X-a,Y-b)||1;for(let j=0;j<l;j++)if((i*7+j|0)%5)pointF(x,'#8a6638',a+(X-a)*j/l-(Y-b)/l*s*1.4,b+(Y-b)*j/l+(X-a)/l*s*1.4)}
  for(const n of N){if(n.k)continue;const[nb,...l]=FLORE[n.id];for(let i=0,e=0;i<nb*(w*h/145000)&&e<900;e++){const X=al()*w,Y=al()*h*1.04,zn=zone(X,Math.min(h-1,Y));if(zn!==n)continue;const m=l[al()*l.length|0],gros=/^ar_|char|reverbere/.test(m);if(!loin(X,Y-(gros?9:0),gros?RN+4:RN)||S.some(s=>Math.hypot(s.x-X,(s.y-Y)*1.5)<(gros&&/^ar_/.test(s.n||'')?13:8)))continue;S.push({n:m,x:X|0,y:Y|0,z:n,v:al()*4|0});i++}}
  const der=N.find(n=>n.id==='crete');if(!der.k)S.push({n:'e_colosse',f:16,x:Math.min(w-46,der.x-8),y:der.y-26,z:der,boss:1});const ft=N.find(n=>n.id==='fort');if(!ft.k&&loin(ft.x,ft.y-44,RN))S.push({n:'tourelle',x:ft.x-4,y:ft.y-44,z:ft,v:0});
  S.sort((a,b)=>a.y-b.y);
  const pose=(g,s,T)=>{if(s.m){const o=s.z.id==='voie';boiteC(s.x-s.l/2|0,s.y,s.l,9,7,o?['#8a8890','#5c5a64','#74727c']:['#d0745a','#7a3426','#a84a34'],s.q<.5?'#2a1c1a':o?'#3c3a44':'#6a2c20');return}
    if(s.n==='feu'){dessinerFeu(g,1+(s.v&1),s.x,s.y,T,s.x);return}const q=DEBOUT.var[s.n];imgF(g,s.n,q?s.v%q*4+((T*(LENT[s.n]||1.7)+s.x*.37|0)&3):s.f||0,s.x,s.y)};
  // ce qui est fermé se peint dans l'ombre, une fois pour toutes
  const o=document.createElement('canvas');o.width=w;o.height=h;const y=o.getContext('2d');for(const s of S)if(!s.z.o)pose(y,s,0);y.globalCompositeOperation='source-atop';y.fillStyle='rgba(16,20,38,.72)';y.fillRect(0,0,w,h);x.drawImage(o,0,0);const neufs=campagne.vuC?N.filter(n=>n.o&&!n.m.secret&&!campagne.vuC.includes(n.id)).map(n=>n.id):[];campagne.vuC=N.filter(n=>n.o).map(n=>n.id);pref();
  const ici=(X,Y)=>zone(clamp(X,0,w-1),clamp(Y,0,h-1)),mer=merCarte(x,w,h,(X,Y)=>ici(X,Y).k,(X,Y)=>sec&&neufs.includes(ici(X,Y).id));for(const b of $('noeuds').children)b.classList.toggle('neuf_n',mer.part.length>0&&neufs.includes(b.dataset.id));if(mer.part.length)coupDeVent();
  const n=N.find(e=>e.id===missionSel);if(!carteM||carteM.w!==w){carteH.x=n.x-RN-12;carteH.y=n.y+14}
  carteM={cle,w,h,RN,mer,neufs:mer.part.length?neufs:[],leve:0,bord:mer.bord,N,R,S:S.filter(s=>s.z.o),sol,pose,boss:der.k||res.crete?.e?null:[Math.min(w-46,der.x-8),der.y-26]};carteM.f=new Fumee(w,h,{cell:9,max:260,vent:[8,0]});for(let i=0;i<80;i++)fumerCarte(1/20);carteT=1;animerCarte(0)}
// Fumées des incendies, vapeur des usines, et nuées sombres sur ce qui reste à ouvrir
function fumerCarte(dt){const m=carteM,f=m.f,fois=(k,par)=>{const v=(m['q'+k]||0)+par*dt,n=v|0;m['q'+k]=v-n;return n};let i=0;for(const s of m.S){i++;if(s.n==='feu')for(let n=fois(i,2.2);n>0;n--)f.emettre('noire',s.x,s.y-9,{r:3.2+(s.v&1),vy:-16,chaud:.3,vie:.62});else if(s.n==='tuyau')for(let n=fois(i,1.2);n>0;n--)f.emettre('blanche',s.x-4,s.y-26,{r:2.6,vy:-10,vie:.7});else if(s.boss)for(let n=fois(i,2);n>0;n--)f.emettre('noire',s.x+(n&1?-14:14),s.y-86,{r:4,vy:-14,vie:.6})}
  if(m.bord.length)for(let n=fois(0,4);n>0;n--){const q=m.bord[f.al()*m.bord.length|0];f.emettre('nuit',q[0],q[1],{r:5,vx:9,vie:.8})}
  for(const q of m.N)if(!q.o&&!q.k){i++;for(let n=fois(i,1.5);n>0;n--){const a=f.al()*6.28;f.emettre('nuit',q.x+Math.cos(a)*30-8,q.y+Math.sin(a)*24,{r:7.5,vx:3,vie:1.05})}}f.pas(dt)}
// La mer de fumée (demande de Jérôme : un flux continu qui cache ce qui n'est pas découvert, et que le vent pousse quand une mission s'ouvre).
// Trois bancs de volutes sans raccord défilent l'un sur l'autre, plus vite devant ; un pochoir les garde au-dessus des terres fermées, et des volutes en route cassent sa lisière.
const MER=['#0d1226','#1d2544','#303c60','#4c5b84','#7485ac','#a9b7d4'],TM=[320,192];let bancs=null,volutesM=null;
// Une volute : un cœur et sept bourgeons, un seul contour autour de la grappe, étirée dans le sens du vent. Des boules cernées une à une faisaient un tas de galets.
function volute(d,l,h,u,v,r,ton,boucle,g_=0){const B=[[0,0,.62]];for(let i=0;i<7;i++){const a=i*.9+brF(i+g_*7)*.8,q=.5+brF(i*3+g_)*.22;B.push([Math.cos(a)*q*1.25,Math.sin(a)*q*.72,.3+brF(i*5+g_*3)*.2])}
  const L=Math.ceil(r*1.75),K=Math.ceil(r*1.2);for(let b=-K;b<=K;b++)for(let a=-L;a<=L;a++){let m=9,q=0,X=u+a|0,Y=v+b|0;for(const c of B){const x=a/r-c[0],y=b/r-c[1],e=Math.hypot(x,y)/c[2];if(e<m)m=e;if(e<1){const n=(-x*.4-y*.92)/c[2]*(1-c[2]*.3);if(!q||n>q)q=n||.001}}
    if(m>1)continue;if(boucle){X=(X+l*2)%l;Y=(Y+h*2)%h}else if(X<0||Y<0||X>=l||Y>=h)continue;const t=q*.42-b/r*.55-a/r*.12+ton;d[Y*l+X]=hex(MER[m>1-1.6/r&&b>r*.15&&t<.2?1:t>.72?5:t>.4?4:t>.08?3:t>-.28?2:1])}}
function preparerMer(){if(bancs)return;const[l,h]=TM;bancs=[[13,1,0,13,-.42],[24,.66,3,17,-.2],[38,.44,7,21,.02]].map(([pas,part,g_,R,ton])=>{const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d'),im=x.createImageData(l,h),d=new Uint32Array(im.data.buffer);
    for(let j=0;j<h;j+=pas*.8)for(let i=0;i<l;i+=pas){const u=i+(brF(i*3.7+j*9.1+g_)-.5)*pas,v=j+(brF(i*5.3+j*2.9+g_)-.5)*pas,b=.5+.25*Math.sin(u/l*4*PI+g_+Math.sin(v/h*2*PI)*1.4)+.25*Math.sin(v/h*4*PI+g_*2+Math.sin(u/l*2*PI)*1.7);if(b>part)continue;volute(d,l,h,u,v,R*(.72+brF(i+j*4.7+g_)*.6)*(part<1?1.15-b*.5:1),ton+.24*Math.sin(u/l*2*PI+v/h*2*PI+g_),1,brF(i*.3+j*1.7)*90)}
    x.putImageData(im,0,0);return c});
  volutesM=[3,5,7,9,11,13,15,17].map(r=>{const n=r*4,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n);volute(new Uint32Array(im.data.buffer),n,n,r*2,r*2,r,-.3,0,r);x.putImageData(im,0,0);return c})}
const coupDeVent=()=>S.siffle();
const poserVolute=(g,x,y,r)=>{if(r<2)return;const c=volutesM[clamp(Math.round((r-3)/2),0,7)];g.drawImage(c,x-c.width/2|0,y-c.height/2|0)};
// le pochoir, sa lisière, et les volutes que le vent va chasser des terres neuves
function merCarte(x,w,h,cache,neuve){preparerMer();const p=document.createElement('canvas');p.width=w;p.height=h;const y=p.getContext('2d'),im=y.createImageData(w,h),d=new Uint32Array(im.data.buffer),bord=[],part=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(cache(i,j))d[j*w+i]=0xff441f1b;y.putImageData(im,0,0);x.drawImage(p,0,0);
  for(let j=0;j<=h+8;j+=6)for(let i=0;i<=w+8;i+=7){const u=i+(brF(i*3.7+j*9.1)-.5)*6,v=j+(brF(i*5.3+j*2.9)-.5)*6;if(cache(u,v)&&[[9,0],[-9,0],[0,8],[0,-8]].some(([a,b])=>!cache(u+a,v+b)))bord.push([u,v,brF(i*1.7+j*6.1),7+brF(i*2.3+j)*5])
    if(neuve(u,v)&&brF(i*2.9+j*7.7)<.62)part.push([u,v,11+brF(i+j*3.3)*6,brF(i*4.1+j*1.3),brF(i*.7+j*8.9)])}
  if(part.length){const a=Math.min(...part.map(q=>q[0]));for(const q of part)q.push(.45+(q[0]-a)/w*1.5+q[3]*.4)}
  const c=document.createElement('canvas');c.width=w;c.height=h;return{pochoir:p,bord,part,c,g:c.getContext('2d')}}
function peindreMer(g,m,T){const M=m.mer,q=M.g,[l,h]=TM;if(M.bord.length){q.globalCompositeOperation='source-over';bancs.forEach((b,n)=>{const X=T*[6,11,18][n]%l,Y=((Math.sin(T*.11+n)*7+n*61)%h+h)%h;for(let y=Y-h;y<m.h;y+=h)for(let x=X-l;x<m.w;x+=l)q.drawImage(b,x|0,y|0)});q.globalCompositeOperation='destination-in';q.drawImage(M.pochoir,0,0);g.drawImage(M.c,0,0);
    for(const[u,v,k,r]of M.bord){const p=(T*.13+k)%1;poserVolute(g,u+(p-.45)*30,v+Math.sin(p*5+k*9)*3,r*Math.sin(p*PI)**.6)}}
  if(M.part.length){let reste=0;for(const[u,v,r,a,b,d]of M.part){const t=Math.max(0,m.leve-d);if(t>1.5)continue;reste=1;poserVolute(g,u+t*t*150+t*30*a+Math.sin(T*2+a*6)*1.5,v-t*t*26*(b-.2)+Math.sin(t*5+b*6)*t*12,r*(1-t*.55))}if(!reste)M.part=[]}}
// un petit drapeau planté sur chaque victoire
function pavois(g,x,y,T){pointF(g,'#140a18',x-1,y-17,3,18);pointF(g,'#d8b078',x,y-16,1,16);for(let i=0;i<12;i++){const o=Math.round(Math.sin(i*.7-T*6)*1*(i/12));pointF(g,'#140a18',x+1+i,y-17+o,1,9);pointF(g,['#3a5ab0','#f6f0e0','#d0402e'][i/4|0],x+1+i,y-16+o,1,7)}pointF(g,'#140a18',x+13,y-16+Math.round(Math.sin(12*.7-T*6)),1,7)}
function animerCarte(dt){
  const m=carteM;if(!m)return;carteT+=dt;if(carteT<.075&&dt)return;const pas=Math.min(.2,carteT);carteT=0;carteH.v+=pas;const T=sec?carteH.v:0;if(sec&&dt)fumerCarte(pas);const g=$('fondcarte').getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(m.sol,0,0);m.leve+=pas;
  const n=m.N.find(e=>e.id===missionSel),e_=m.RN*1.16+9,L=[...m.S];
  // le héros marche jusqu'à la mission choisie
  const but=[n.x<e_+12?n.x+e_:n.x-e_,n.y+14],dx=but[0]-carteH.x,dy=but[1]-carteH.y,l=Math.hypot(dx,dy),va=l>2;if(va&&sec){const v=Math.min(l,pas*Math.max(120,l*2.4));carteH.x+=dx/l*v;carteH.y+=dy/l*v;carteH.a=(Math.round(Math.atan2(dy,dx)/(PI/4))+8)%8}else if(va){carteH.x=but[0];carteH.y=but[1]}
  const h=campagne.hero&&HEROS[campagne.hero]?HEROS[campagne.hero].sprite||'h_'+campagne.hero:'f14';L.push({h:1,y:1e6});
  for(const r of m.R)if(r.ok&&(r.de==='voie'||r.de==='col')){const k=(T*.05+(r.de==='col'?.5:0))%1,i=Math.min(39,k*40|0),[a,b]=r.P[i],[X,Y]=r.P[i+1];if(k>.16&&k<.84)L.push({c:1,x:a,y:b,f:(Math.round(Math.atan2(Y-b,X-a)/(PI/4))+8)%8})}
  for(const q of m.N)if(q.e)L.push({d:1,x:q.x+m.RN*.62,y:q.y-m.RN*.62});
  L.sort((a,b)=>a.y-b.y);
  for(const s of L){if(s.h){g.fillStyle='rgba(16,8,16,.42)';g.beginPath();g.ellipse(carteH.x,carteH.y,8,3.4,0,0,7);g.fill();imgF(g,h+'_marche',carteH.a*4+(va&&sec?(T*9|0)&3:0),carteH.x,carteH.y+2)}
    else if(s.c)imgF(g,'camion',s.f,s.x,s.y+4);else if(s.d)pavois(g,s.x,s.y,T);else m.pose(g,s,T)}
  // les fumées, les nuées sur ce qui reste à ouvrir, et deux yeux dans le noir
  peindreMer(g,m,T);m.f.peindre(g,0,0,m.w,m.h,.8);
  if(m.boss){const[X,Y]=m.boss,e=Math.sin(T*1.3)>-.82;if(e)for(const d of[-6,3]){pointF(g,'#ff7a2a',X+d,Y-92,4,2);pointF(g,'#ffe08a',X+d+1,Y-92,2,1)}}
  for(const q of m.N)if(q.o&&!q.e&&q.id!==missionSel&&(!m.neufs.includes(q.id)||m.leve>2.2)){const k=(T*.8)%1;g.globalAlpha=1-k;g.lineWidth=2;g.strokeStyle='#ffd979';g.beginPath();g.ellipse(q.x,q.y+2,m.RN+k*13,m.RN+k*11,0,0,7);g.stroke();g.globalAlpha=1}}
addEventListener('resize',()=>setTimeout(()=>{if($('carte').classList.contains('vu'))preparerCarte()},180));
