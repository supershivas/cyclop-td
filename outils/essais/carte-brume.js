'use strict';
// Essai filmé (demande de Jérôme) : la brume des fusées, celle des ponts de la Somme, à la place de la mer de fumée sur la carte du monde. Rien n'est servi au joueur : filmer-carte.cjs injecte ce fichier.
// Un seul champ de densité, calculé à demi-résolution : le bruit qui défile, plus le terrain fermé. La lisière se déchire donc avec la brume au lieu de suivre une frontière.
const BRUME_C=['#5f7882','#7f99a2','#9db3b7','#bfcfcd','#dfe8e0'].map(c=>{const v=parseInt(c.slice(1),16);return(v&255)<<16|v&0xff00|v>>16});
// moyenne glissante, deux passes : le bord du pochoir devient une pente
const flouC=(a,w,h,r)=>{const b=new Float32Array(w*h),n=2*r+1;for(let k=0;k<2;k++){for(let y=0;y<h;y++){let s=0;for(let i=-r;i<=r;i++)s+=a[y*w+clamp(i,0,w-1)];for(let x=0;x<w;x++){b[y*w+x]=s/n;s+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=b[clamp(i,0,h-1)*w+x];for(let y=0;y<h;y++){a[y*w+x]=s/n;s+=b[Math.min(h-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x]}}}return a};
merCarte=function(x,w,h,cache,neuve){const p=document.createElement('canvas');p.width=w;p.height=h;const y=p.getContext('2d'),im=y.createImageData(w,h),d=new Uint32Array(im.data.buffer),W2=(w>>1)+1,H2=(h>>1)+1,K=new Float32Array(W2*H2),V=new Float32Array(W2*H2);let reste=0,a=1e9;
    for(let j=0;j<H2;j++)for(let i=0;i<W2;i++){const u=Math.min(w-1,i*2),v=Math.min(h-1,j*2);if(cache(u,v))K[j*W2+i]=1;else if(neuve(u,v)){V[j*W2+i]=1;reste=1;a=Math.min(a,u)}}
  flouC(K,W2,H2,11);flouC(V,W2,H2,11);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(K[(j>>1)*W2+(i>>1)]*1.5-.28+(liA(bruitA(16),i,j)-.5)*.8>B4[(j&3)*4+(i&3)]*.3+.2)d[j*w+i]=0xff443826;y.putImageData(im,0,0);x.drawImage(p,0,0);      // sous la brume, le terrain fermé n'est qu'une ombre, à la lisière mangée
  return{K,V,w:W2,h:H2,a,bord:[],part:reste?[1]:[],t:toileA(W2,H2),z:new Float32Array(W2*H2)}};
peindreMer=function(g,m,T){const M=m.mer,{K,V,w,h,z}=M,o=M.t.o,A=bruitA(32),B=bruitA(16),C=bruitA(8);o.fill(0);z.fill(0);let reste=0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=j*w+i,u=i*2,k=j*2;let c=K[p],s=0;
    if(M.part.length&&V[p]>.01){const f=1-douxA(0,2.8,m.leve-.4-(u-M.a)/m.w*2.4);if(f>0){reste=1;c=Math.max(c,Math.min(1,c+V[p])*f);s=(1-f)*46*douxA(0,1,V[p])}}   // le vent : la brume file vers la droite en s'effilochant
    if(c<.02)continue;const q=u-s;
    const n=liA(A,q*.36-T*8+512|0,k*1.05+liA(B,q*.3+T*4|0,k*.8|0)*34|0)*.6+liA(B,q*.5-T*14+512|0,k*1.3+liA(A,q*.4|0,k|0)*20|0)*.28+liA(C,q*.7-T*19+512|0,k*1.2|0)*.12;
    z[p]=(n-.5)*2.5+c*1.5-.68}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=j*w+i,d=z[p]+B4[(j&3)*4+(i&3)]*.05;if(d<.3)continue;const a=d<.4?80:d<.52?136:d<.66?190:d<.8?228:248,s=(z[p]-(z[p-w-1]??z[p]))*6,c=clamp(Math.floor(1.15+s+(z[p]-.62)*2.7+B4[(j&3)*4+(i&3)]*.6),0,4);o[p]=(a<<24|BRUME_C[c])>>>0}
  M.t.x.putImageData(M.t.im,0,0);g.drawImage(M.t.c,0,0,w*2,h*2);if(!reste)M.part=[]};
// plus de nuées rondes sur les missions à venir
{const F=fumerCarte;fumerCarte=dt=>{const f=carteM.f,e=f.emettre;f.emettre=function(n,...a){if(n!=='nuit')return e.call(this,n,...a)};F(dt);f.emettre=e}}
