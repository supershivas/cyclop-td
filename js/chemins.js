'use strict';
// Les chemins : un champ de distances jusqu'à la tranchée, calculé sur le relief réel par cases de 8 px.
// Rien n'est infranchissable, tout a un prix : les vagues contournent, puis finissent par passer.
const GW=W>>3,GH=HT>>3;
const coutP=new Float32Array(GW*GH),coutC=new Float32Array(GW*GH),fluxP=new Float32Array(GW*GH),fluxC=new Float32Array(GW*GH),peur=new Float32Array(GW*GH),foule=new Uint8Array(GW*GH);
const gAt=(x,y)=>clamp(y>>3,0,GH-1)*GW+clamp(x>>3,0,GW-1);
function couts(){
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=i*8+4,y=j*8+4,c=cAt(x,y),h=(ch[c]+ch[cAt(x-4,y)]+ch[cAt(x,y-4)]+ch[cAt(x-4,y-4)])/4;
    const p=Math.max(Math.abs(hAt(x,y+7)-h),Math.abs(hAt(x+7,y)-h),Math.abs(hAt(x-7,y)-h)),e=eauAt(x,y),m=mAt(x,y),mur_=m===PIERRE&&h>.8||h>1.5;
    const boue_=m===BOIS?0:mud[c]*fr().glu*3.2;
    coutP[j*GW+i]=1+p*1.3+(h>.6?h*.8:0)+(e>.6?7:e>.15?2:0)+boue_+(mur_?22:0)+Math.min(6,peur[j*GW+i]);
    coutC[j*GW+i]=1+p*.5+(e>.6?16:e>.15?1:0)+(mur_?3:0)}
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)if(i*8+4<X0||i*8+4>X1){coutP[j*GW+i]+=9;coutC[j*GW+i]+=9}   // hors du champ de bataille : on n'y fait que passer
  for(const f of fils){const k=gAt(f.x,f.y);coutP[k]+=6}
  for(const t of arbres){const k=gAt(t.x,t.y);coutP[k]+=.8;coutC[k]+=2}
  for(const p of ponts)if(p.vif)for(let j=-p.demi;j<=p.demi;j+=6)for(let i=-8;i<=8;i+=8){const k=gAt(p.x+i,p.y+j);coutP[k]=Math.min(coutP[k],1.1);coutC[k]=Math.min(coutC[k],1.1)}
  for(const d of defs){if(DEFENSES[d.id].mobile)continue;const q=DEFENSES[d.id].ecart>16?1:0;for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const k=gAt(d.x+i*8,d.y+j*8);coutP[k]+=14;coutC[k]+=6}}
}
// Où va l'ennemi : la tranchée, la route du convoi, ou le drapeau du fort
const routeC=x=>712+Math.sin(x/70+(plan.ph||0))*13;
const FX=W/2,FY=580,FL=66,FH=62;                 // le fort : centre, demi-largeur (x), demi-longueur (y)
function arrive(x,y,m=0){return mission.type==='fort'?Math.hypot(x-FX,y-FY)<15+m:mission.type==='convoi'?y>=routeC(x)-5-m:y>=YF-4-m}
function buts(){const l=[];if(mission.type==='fort')l.push(gAt(FX,FY));else for(let i=X0>>3;i<X1>>3;i++)l.push((Math.floor(mission.type==='convoi'?routeC(i*8+4):YF)>>3)*GW+i);return l}
const tasK=new Int32Array(GW*GH*8),tasV=new Float32Array(GW*GH*8);
function etendre(cout,flux,vers=buts()){  // Dijkstra depuis la tranchée française, ou depuis le point d'un ordre
  let n=0;const met=(k,v)=>{let i=n++;while(i){const p=i-1>>1;if(tasV[p]<=v)break;tasV[i]=tasV[p];tasK[i]=tasK[p];i=p}tasV[i]=v;tasK[i]=k};
  flux.fill(1e9);for(const k of vers){flux[k]=0;met(k,0)}
  while(n){const k=tasK[0],v=tasV[0];n--;if(n){const q=tasV[n],qk=tasK[n];let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&tasV[c+1]<tasV[c])c++;if(tasV[c]>=q)break;tasV[i]=tasV[c];tasK[i]=tasK[c];i=c}tasV[i]=q;tasK[i]=qk}
    if(v>flux[k])continue;const x=k%GW,y=k/GW|0;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const a=x+i,b=y+j;if(a<0||b<0||a>=GW||b>=GH)continue;const q=b*GW+a,w=v+(i&&j?1.414:1)*(cout[k]+cout[q])/2;if(w<flux[q]){flux[q]=w;met(q,w)}}}
}
/* ---------- routes tracées d'avance (data/voies.js) ---------- */
let voies=null;                                  // {routes, liens, places} en pixels du monde, sauvé avec la bataille ; null : l'ennemi cherche son chemin
const dV=new Float32Array(W*HT),DV=40,LARGE=12,fluxR=[],coutR=new Float32Array(GW*GH);let fluxRK='';   // dV : distance à la route la plus proche, plafonnée à DV
const surRoute=(x,y)=>dV[clamp(y|0,0,HT-1)*W+clamp(x|0,0,W-1)];
const pointsDe=l=>{const r=[];for(let i=0;i<l.length;i+=2)r.push([l[i],l[i+1]]);return r};
// Déplie les points d'une mission : ponts et rives d'après la rivière de cette graine, puis une courbe douce qui passe par chaque point
function tracerVoies(id,P){const f=VOIES[id];if(!f)return null;const v=f(P),passages=[];
  const deplier=l=>{const q=[];for(const p of l){if(p[0]==='pont'){const x=OX+Math.round(p[1]),y=P.eau(x);if(!passages.includes(x))passages.push(x);q.push([x,y-46,1],[x,y+46,1])}else if(p[0]==='convoi')q.push([OX+p[1],routeC(OX+p[1])]);else if(p[0]==='rive'){const x=OX+Math.round(p[1]);q.push([x,P.eau(x)-49])}else q.push([OX+p[0],p[1]])}
    const r=[];for(let i=0;i<q.length-1;i++){const a=q[i-1]||q[i],b=q[i],c=q[i+1],d=q[i+2]||c;if(b[2]&&c[2]&&b[0]===c[0]){r.push(b[0],b[1]);continue}const n=Math.max(2,Math.hypot(c[0]-b[0],c[1]-b[1])/8|0),t=(u,v,w)=>v[2]?0:(w[0]-u[0])/2,s=(u,v,w)=>v[2]?70:(w[1]-u[1])/2;   // un pont s'aborde tout droit
      for(let k=0;k<n;k++){const e=k/n;if(v.droit){r.push(b[0]+(c[0]-b[0])*e,b[1]+(c[1]-b[1])*e);continue}const e2=e*e,e3=e2*e,h1=2*e3-3*e2+1,h2=e3-2*e2+e,h3=-2*e3+3*e2,h4=e3-e2;r.push(h1*b[0]+h2*t(a,b,c)+h3*c[0]+h4*t(b,c,d),h1*b[1]+h2*s(a,b,c)+h3*c[1]+h4*s(b,c,d))}}
    const z=q[q.length-1];r.push(z[0],z[1]);return r.map(n=>Math.round(n*10)/10)};
  const debuts=[],entrees=[];v.routes.forEach((l,i)=>{const k=l[0].join();let j=debuts.indexOf(k);if(j<0){j=debuts.length;debuts.push(k);entrees.push([])}entrees[j].push(i)});   // même départ : une seule arrivée
  return{sol:v.sol||'',entrees,routes:v.routes.map(deplier),liens:(v.liens||[]).map(deplier),places:(v.places||[]).map(([u,y,g])=>({x:OX+u,y,g})),passages}}
function mesurerVoies(){const D=dV,w=W,h=HT,m=DV;D.fill(m*m);fluxRK='';if(voies)for(const l0 of[...voies.routes,...voies.liens]){const l=[];for(let i=0;i<l0.length-2;i+=4)l.push(l0[i],l0[i+1]);l.push(l0[l0.length-2],l0[l0.length-1]);   // un point sur deux suffit ; variables locales : trois fois plus rapide
  for(let i=0;i<l.length-2;i+=2){const ax=l[i],ay=l[i+1],ux=l[i+2]-ax,uy=l[i+3]-ay,q=ux*ux+uy*uy||1,x0=Math.max(0,Math.min(ax,ax+ux)-m|0),x1=Math.min(w,Math.max(ax,ax+ux)+m),y1=Math.min(h,Math.max(ay,ay+uy)+m);
    for(let y=Math.max(0,Math.min(ay,ay+uy)-m|0);y<y1;y++)for(let x=x0,k=y*w+x0;x<x1;x++,k++){let t=((x-ax)*ux+(y-ay)*uy)/q;t=t<0?0:t>1?1:t;const a=ax+ux*t-x,b=ay+uy*t-y,d=a*a+b*b;if(d<D[k])D[k]=d}}}
  for(let k=0;k<D.length;k++)D[k]=D[k]===m*m?m:Math.sqrt(D[k])}
// Un champ par route. Ni les cratères ni les défenses ne le changent : seul un pont tombé envoie la route par le chemin de rive.
function champsVoies(){const k=ponts.map(p=>p.vif?1:0).join('')+'.';if(k===fluxRK)return;fluxRK=k;
  voies.routes.forEach((l,r)=>{const D=dV,C=coutR,w=W,n_=GW,m_=GH,r_=LARGE;for(let j=0;j<m_;j++)for(let i=0;i<n_;i++){const d=D[(j*8+4)*w+i*8+4];C[j*n_+i]=d<r_?8:40+d}
    for(const[x,y]of pointsDe(l))for(const[a,b]of[[0,0],[-7,0],[7,0],[0,-5],[0,5]])coutR[gAt(x+a,y+b)]=1;
    for(const p of ponts)for(let y=-p.demi;y<=p.demi;y+=4)for(let x=-20;x<=20;x+=4)coutR[gAt(p.x+x,p.y+y)]=p.vif&&Math.abs(x)<12?1:200;
    etendre(coutR,fluxR[r]=fluxR[r]||new Float32Array(GW*GH),mission.type==='fort'?undefined:voies.routes.flatMap(l=>[-8,0,8].map(d=>gAt(l[l.length-2]+d,YF))))})}
// Par où entre un groupe, et quelles routes il prend ensuite : ses hommes se partagent entre elles
const entreeDe=g=>{const n=voies.entrees.length;return Math.min(n-1,g.e??(mission.type==='fort'?g.c||0:Math.max(0,g.x*n|0)))};
const routesDe=g=>voies.entrees[entreeDe(g)];
const departVoie=(r,d=0)=>{const l=voies.routes[r];let i=0;while(i<l.length-4&&(l[i]<X0-62||l[i]>X1+62||l[i+1]<38))i+=2;const a=Math.atan2(l[i+3]-l[i+1],l[i+2]-l[i]);return{x:l[i]-Math.sin(a)*d*.6,y:l[i+1]+Math.cos(a)*d*.6,a}};
const champDe=(g,lourd)=>voies?fluxR[g.r??routesDe(g)[0]]:lourd?fluxC:fluxP;            // le champ que suit un groupe
const champE=e=>{if(!voies)return ENNEMIS[e.t].lourd?fluxC:fluxP;if(e.r===undefined){let q=1e9;const k=gAt(e.x,e.y);voies.routes.forEach((_,i)=>{if(fluxR[i][k]<q){q=fluxR[i][k];e.r=i}})}return fluxR[e.r]};   // ou un ennemi
const trajetDe=g=>{const o=depart(g);return trajet(o.x,o.y,champDe(g,g.t&&ENNEMIS[g.t].lourd))};
const trajetsDe=g=>voies?routesDe(g).map(r=>trajetDe({...g,r})):[trajetDe(g)];            // toutes les branches d'un groupe
const placeA=(x,y,q=30)=>{let b=null;for(const p of voies?voies.places:[]){const l=Math.hypot(p.x-x,p.y-y);if(l<q){q=l;b=p}}return b};
const placePrise=p=>defs.some(d=>!DEFENSES[d.id].mobile&&d.id!=='fougasse'&&Math.hypot(d.x-p.x,d.y-p.y)<12);
const aPlaces=()=>!!voies&&voies.places.length>0,surPlace=id=>aPlaces()&&!DEFENSES[id].mobile&&!DEFENSES[id].trait;
function chemins(){fluxSale=false;couts();etendre(coutP,fluxP);etendre(coutC,fluxC);if(voies)champsVoies();for(const d of defs)if(d.va)d.vieux=1}
// Prochain point à viser depuis (x,y) ; la foule écarte les suivants
function suivant(x,y,flux,serre){let k=gAt(x,y),b=k;
  for(let pas=0;pas<2;pas++){const cx=k%GW,cy=k/GW|0;let q=1e9;b=k;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=cx+i,c=cy+j;if(a<0||c<0||a>=GW||c>=GH||!i&&!j)continue;const m=c*GW+a,v=flux[m]+(i&&j?.41:0)+(serre?foule[m]*.7:0);if(v<q){q=v;b=m}}k=b}
  return b}
function trajet(x,y,flux){const l=[];for(let i=0;i<260&&!arrive(x,y,6);i++){const k=suivant(x,y,flux,0);x=(k%GW)*8+4;y=(k/GW|0)*8+4;l.push(x,y)}return l}
