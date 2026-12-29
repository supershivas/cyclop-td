'use strict';
// Chaque homme est quelqu'un. Demande de Jérôme : comme pour les arbres, deux soldats ne se ressemblent plus.
// L'image de l'atlas sert de patron ; on la recompose au pixel d'après l'identité de l'homme : taille, carrure, teint, cheveux, moustache ou barbe, drap plus ou moins passé, boue, couverture, et parfois une écharpe, une pipe, des lunettes ou un pansement.
// Dessin seul : la simulation n'en sait rien. qui_(k) annonce l'homme qu'on va dessiner ; sans identité, on garde le patron.
const HOMMES=/^(f14|f15|fr|de|d16)_(marche|tir|lance|pelle|charge|sert|leve|rampe|fume|mange|salue|joie|hale|chute|mort)$/;
let quiK=null,quiN=0,quiA=0;const qui_=(k,artilleur=0)=>{quiK=k;quiN=0;quiA=+artilleur};
// Les artilleurs (demande de Jérôme) : drap plus sombre, képi bleu nuit à bandeau rouge, bande rouge au pantalon, pas de sac au dos mais une musette. En bleu horizon, le col est écarlate.
const ARTI={'#c83a2c':'#2c3c6c','#8e2224':'#1c2648','#e8664a':'#4c62a0','#1e2c50':'#c83a2c','#3a5a94':'#2e4478','#263c6a':'#1e2e56','#5f84bc':'#4a6aa4','#7a98c0':'#66809e','#56749c':'#48607e','#a8c4e4':'#8ea8c4','#a8c0dc':'#8ea8c4','#6a88b0':'#5a7698','#a4bcd8':'#90a8c2','#48648a':'#3e5674','#8a6038':'#b8a880','#5a3a24':'#887a58','#a87848':'#d8ccaa'};let artiC=null;
const TEINTS=[['#ecb48a','#b87a58'],['#f4c8a4','#c88a68'],['#dc9c74','#a46848'],['#e8a888','#b46a58'],['#8a5638','#5e3622'],['#b87a50','#84502e']];   // l'armée d'Afrique est là elle aussi
const CHEVEUX=['#5e3a22','#2e2220','#8a5a2c','#b8843c','#a04a24','#8e8a88'],COUVERTURES=[['#c8b48c','#8e7a58'],['#a04a3c','#6e2e28'],['#8a96a4','#5a6674'],['#7a8a5a','#525e3a'],['#d8ccb0','#a09478']],ECHARPES=['#c83a2c','#e8dcc0','#5a7ab0','#c89a3c'];
const INDIV=240,identites={};
function identite(n){return identites[n]||(identites[n]=(()=>{const al=hasardDe((n*.61803+.137)%1),p=l=>l[al()*l.length|0],fr_=n>=INDIV,r=al();   // les numéros du haut sont français
  return{taille:r<.24?-1:r<.72?0:1,large:al()<.2?1:0,teint:TEINTS[al()<.16&&fr_?4+(al()*2|0):al()*4|0],poil:p(CHEVEUX),visage:fr_?p(['moustache','moustache','barbe','barbe','fine','ras']):p(['ras','ras','moustache','fine','barbe']),drap:al()*.36-.2,boue:al(),couv:p(COUVERTURES),sac:al(),plus:al()<.4?p(fr_?['echarpe','pipe','pipe','lunettes','pansement','musette']:['echarpe','lunettes','pansement','pipe']):'',echarpe:p(ECHARPES)}})())}
// Une feuille commune où chaque image recomposée prend une case ; la plus ancienne cède la place
const CL=48,CH_=42,pageH=document.createElement('canvas');pageH.width=CL*42;pageH.height=CH_*36;const pageG=pageH.getContext('2d'),atelierH=document.createElement('canvas');atelierH.width=CL;atelierH.height=CH_;const atelierG=atelierH.getContext('2d',{willReadFrequently:true});
const casesH=new Map(),occupe=[];let caseH=0;
const c_=c=>coul(c),C_S=c_('#ecb48a'),C_P=c_('#b87a58'),C_M=c_('#5e3a22'),C_D=c_('#4a2e20'),C_E=c_('#22141c'),C_K=c_('#2a2028'),C_N=c_('#22121a'),COUV_=[c_('#c8b48c'),c_('#8e7a58')],
 DRAPS=new Set(['#7a98c0','#56749c','#a8c4e4','#a8c0dc','#2c3c6c','#1c2648','#2e4478','#1e2e56','#4a6aa4','#66809e','#48607e','#8ea8c4','#3a5a94','#263c6a','#5f84bc','#93a07c','#66754e','#b8c4a0','#7a96c4','#5a76a4','#a4bce0','#c83a2c','#8e2224'].map(c_)),CUIRS=new Set(['#8a6038','#5a3a24','#a87848'].map(c_));
function imageHomme(n,i,id,arti=0){const cle=id+n+i+(arti||''),deja=casesH.get(cle);if(deja)return deja;const f=D[arti&&n.endsWith('_marche')?n.replace('marche','canon'):n][i],I=identite(id),pose=n.slice(n.indexOf('_')+1);if(f[2]>CL-4||f[3]>CH_-3)return null;
  atelierG.clearRect(0,0,CL,CH_);atelierG.drawImage(imgD,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);const s=new Uint32Array(atelierG.getImageData(0,0,CL,CH_).data.buffer),w=f[2],h=f[3],at=(x,y)=>x<0||y<0||x>=w||y>=h?0:s[y*CL+x];
  const debout_=!/rampe|chute|mort/.test(pose),o=new Uint32Array(CL*CH_);let dy=0,dx=0;
  // la tête : la première rangée qui montre trois pixels de peau, ou la nuque
  let yt=-1,dos=false;for(let y=0;y<h&&yt<0;y++){let p=0,q=0;for(let x=0;x<w;x++){const c=at(x,y);if(c===C_S||c===C_P)p++;if(c===C_D)q++}if(q>=4){dos=true;yt=y}else if(p>=3)yt=y}
  const mil=()=>{let a=99,b=-1;for(let x=0;x<w;x++){const c=at(x,yt+1);if(c===C_S||c===C_P||c===C_M){if(x<a)a=x;if(x>b)b=x}}return[a,b]},ventre=/^d.*rampe/.test(n),[fa,fb]=(debout_||ventre)&&yt>=0?mil():[0,0];
  const pli=debout_&&yt>=0?Math.min(h-5,yt+8):-1,T_=pli<0?0:I.taille,G_=pli<0||pose==='tir'||pose==='pelle'?0:I.large,pivot=Math.round((fa+fb)/2);   // un grand a une rangée de plus sous la ceinture, un petit une de moins ; un costaud une colonne de plus au tronc
  const src=(x,y)=>{let Y=y;if(T_>0&&y>pli)Y=y-1;else if(T_<0&&y>=pli)Y=y+1;let X=x-1;if(G_){if(Y>yt+2&&X<pivot)X=x;else X=x-1}else X=x-1;return[X,Y]};
  const H2=h+T_,teinte=new Map([[C_S,c_(I.teint[0])],[C_P,c_(I.teint[1])],[C_M,I.visage==='ras'?c_(I.teint[0]):c_(I.poil)],[C_D,melerC(c_(I.poil),C_E,.3)],[COUV_[0],c_(I.couv[0])],[COUV_[1],c_(I.couv[1])]]);
  const Yv=y=>T_>0&&y>pli?y+1:T_<0&&y>pli?y-1:y,Xv=x=>x+1;                 // du patron à l'image finale
  for(let y=0;y<H2;y++)for(let x=0;x<w+2;x++){const[X,Y]=src(x,y);let c=at(X,Y);if(!c)continue;if(arti===1){artiC=artiC||new Map(Object.entries(ARTI).map(([a,b])=>[c_(a),c_(b)]));if(!(CUIRS.has(c)&&Y<=yt+2))c=artiC.get(c)||c;if(debout_&&Y>=h-4&&Y<h-1&&c!==C_N&&c!==C_E&&c!==C_K&&at(X+1,Y)===C_N&&X>pivot)c=c_('#c83a2c')}if(teinte.has(c))c=teinte.get(c);else if(DRAPS.has(c)){c=melerC(c,I.drap>0?0xffc8d8e0:0xff2a1a18,Math.abs(I.drap));if(debout_&&I.boue>.5&&y>=H2-5&&(x*7+y*5)%3!==0)c=melerC(c,0xff30507a,.55)}else if(CUIRS.has(c)&&I.sac>.6)c=melerC(c,I.sac>.8?0xff50605a:0xff182430,.45);o[y*CL+x]=c}
  if((debout_||ventre)&&yt>=0&&!dos&&fb>fa){   // à plat ventre, l'ennemi garde son visage
   const P=(x,y,c)=>{const X=Xv(x),Y=Yv(y);if(X>=0&&Y>=0&&X<CL&&Y<CH_&&o[Y*CL+X])o[Y*CL+X]=c_(c)},poil=I.poil,av=at(fb,yt+1)===C_P?-1:at(fa,yt+1)===C_P?1:0;   // av : de quel côté il regarde ; la joue de derrière est dans l'ombre
    const l=fb-fa+1,m0=av>0?fa+2:av<0?fa:fa+1,m1=av>0?fb:av<0?fb-2:fb-1;for(let x=fa;x<=fb;x++){const c=at(x,yt+2);if(I.visage==='barbe'&&(c===C_M||c===C_S||c===C_P))P(x,yt+2,poil);if(I.visage==='fine'&&c===C_M)P(x,yt+2,I.teint[0])}
    if(I.visage==='barbe'){P(av>0?fa:fb,yt+1,poil);if(!av)P(fa,yt+1,poil);for(let x=m0;x<=m1;x++)if(l>4)P(x,yt+3,melerHex(poil,'#22141c',.25))}else if(I.visage==='moustache')for(let x=m0+(av>0?1:0);x<=m1-(av<0?1:0);x++)P(x,yt+2,poil);else if(I.visage==='fine')for(let x=m0+1;x<m1;x++)P(x,yt+1,poil);
    if(I.plus==='lunettes'){for(let x=fa;x<=fb;x++)if(at(x,yt)===C_E)P(x,yt,'#dfe8f4')}
    else if(I.plus==='pansement')for(let x=fa;x<=fb;x++){if(at(x,yt)!==C_E)P(x,yt,x===fa+1?'#c8483c':'#f4efe2')}
    else if(I.plus==='pipe'&&pose==='marche'){const s_=av||1,x=s_>0?fb+1:fa-1,p=(X,Y,c)=>{const q=Yv(Y)*CL+Xv(X);if(Xv(X)>=0&&Xv(X)<CL)o[q]=c_(c)};p(x,yt+1,'#5a3218');p(x+s_,yt+1,'#7a4424');p(x+s_,yt,'#ff8a3a')}}
  if(I.plus==='echarpe'&&debout_&&yt>=0)for(let x=fa;x<=fb;x++){const Y=Yv(yt+3),k=Y*CL+Xv(x);if(o[k]&&I.visage!=='barbe')o[k]=c_(I.echarpe)}
  const n_=caseH;caseH=(caseH+1)%(42*36);if(occupe[n_])casesH.delete(occupe[n_]);occupe[n_]=cle;const X=n_%42*CL,Y=(n_/42|0)*CH_;pageG.putImageData(new ImageData(new Uint8ClampedArray(o.buffer),CL,CH_),X,Y);
  const q=[X,Y,w+2,H2,f[4]+1,f[5]+T_];casesH.set(cle,q);return q}
const melerHex=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
// L'image à dessiner pour l'homme annoncé, ou rien
function lHomme(n,i){if(quiK===null||!HOMMES.test(n))return null;const k=((quiK+quiN++*.618034)%1+1)%1;return imageHomme(n,i,(n[0]==='f'?INDIV:0)+(k*INDIV|0),n[0]==='f'||quiA===2?quiA:0)}
