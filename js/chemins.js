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
function chemins(){fluxSale=false;couts();etendre(coutP,fluxP);etendre(coutC,fluxC);for(const d of defs)if(d.va)d.vieux=1}
// Prochain point à viser depuis (x,y) ; la foule écarte les suivants
function suivant(x,y,flux,serre){let k=gAt(x,y),b=k;
  for(let pas=0;pas<2;pas++){const cx=k%GW,cy=k/GW|0;let q=1e9;b=k;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=cx+i,c=cy+j;if(a<0||c<0||a>=GW||c>=GH||!i&&!j)continue;const m=c*GW+a,v=flux[m]+(i&&j?.41:0)+(serre?foule[m]*.7:0);if(v<q){q=v;b=m}}k=b}
  return b}
function trajet(x,y,flux){const l=[];for(let i=0;i<260&&!arrive(x,y,6);i++){const k=suivant(x,y,flux,0);x=(k%GW)*8+4;y=(k/GW|0)*8+4;l.push(x,y)}return l}
