'use strict';
// L'avalanche du col, à l'écran (refaite en 0.42.0, demandes de Jérôme : organique, et la réserve de neige doit être la même neige que le reste, avec juste un endroit qui menace de craquer).
// Rien n'est une image : une carte de hauteurs, éclairée d'en haut à gauche et peinte au pixel avec les teintes exactes du sol. Avant, des boules rondes d'un blanc bleu descendaient un couloir aux bords parallèles.
const NEIGE_A=['#3f4a5c','#5b6672','#7d8994','#a0abb3','#bfc8cc','#d9dfe0','#eef1f0','#ffffff'].map(c=>{const v=parseInt(c.slice(1),16);return(0xff000000|(v&255)<<16|v&0xff00|v>>16)>>>0});
const ROC_A=['#1f1f26','#353640','#4d4e58','#6a6a70'].map(c=>{const v=parseInt(c.slice(1),16);return(0xff000000|(v&255)<<16|v&0xff00|v>>16)>>>0});
// Un bruit qui se répète tous les 256 pixels, calculé une fois : le lire coûte presque rien
const bruitA=(()=>{const c={};return n=>{if(c[n])return c[n];const t=new Float32Array(65536),q=256/n;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const a=x/n|0,b=y/n|0,u=x/n-a,v=y/n-b,G=(i,j)=>grainM((i%q)+n*7,(j%q)+n*3),l=(p,r,k)=>p+(r-p)*k*k*(3-2*k);t[y<<8|x]=l(l(G(a,b),G(a+1,b),u),l(G(a,b+1),G(a+1,b+1),u),v)}return c[n]=t}})();
const liA=(t,x,y)=>t[(y&255)<<8|x&255],douxA=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
const toileA=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);return{c,x,im,o:new Uint32Array(im.data.buffer),w,h}};
// Peint les rangées a à b d'une carte de hauteurs z (largeur w) dans une toile qui a m pixels de marge en haut. teinte(k,lumière,x,y) rend 0 là où l'on voit le sol ; mur(k,j,haut) peint la face d'une cassure.
function peindreA(q,z,w,h,a,b,m,teinte,mur){const o=q.o;o.fill(0);for(let x=0;x<w;x++){let bas=1e9;for(let y=b-1;y>=a;y--){const k=y*w+x,e=z[k];if(e<=0)continue;const l=x?z[k-1]:e,r=x<w-1?z[k+1]:e,u=y?z[k-w]:e,d=y<h-1?z[k+w]:e,c=teinte(k,(r-l)*.5+(d-u)*.4,x,y);if(!c)continue;
    const Y=y-a+m-Math.round(e),n=Math.max(1,Math.round(e)-Math.round(Math.max(0,d))+1);for(let j=Math.max(0,Y);j<Math.min(bas,Y+n)&&j<q.h;j++)o[j*w+x]=j===Y||n<5?c:mur?mur(k,j-Y,n,x,y,c):c;if(Y<bas)bas=Y}}
  q.x.putImageData(q.im,0,0)}
const tonA=(i,x,y)=>NEIGE_A[clamp(Math.floor(i+B4[(y&3)*4+(x&3)]*.8+.5),0,7)];
/* ---------- la congère qui surplombe : le vrai sol, soulevé ---------- */
const CON={w:176,h:104,m:34,lev:54};   // lev : la rangée du rebord
function congere(v){let c=v.con;if(!c){const X=Math.round(HT-1-v.cy-CON.w/2),Y=Math.round(v.x0-CON.lev);c=v.con={X,Y,q:toileA(CON.w,CON.h+CON.m),z:new Float32Array(CON.w*CON.h),etat:-1,src:new Uint32Array(CON.w*CON.h)};
    const s=new Uint32Array(sol.getContext('2d').getImageData(X,Math.max(0,Y),CON.w,CON.h).data.buffer);c.src.set(s)}
  const parti=v.t>=0?v.t:v.passe?99:-1,etat=parti>=0?(parti<1.5?100+Math.floor(parti*16):200):Math.round(v.charge*24);if(etat===c.etat)return c;c.etat=etat;
  const{w,h,m,lev}=CON,A=bruitA(32),B=bruitA(8),D=bruitA(16),z=c.z,ouv=parti>=0?1:v.charge,fente=[];
  for(let x=0;x<w;x++)fente[x]=lev-17-(1-((x-w/2)/(w/2))**2)*7+(liA(B,x,40)-.5)*13+(liA(A,x,9)-.5)*8;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=(x-w/2)/(w/2)+(liA(A,x,y+90)-.5)*.16,bord=lev+(liA(D,x,5)-.5)*13+(liA(B,x,77)-.5)*4-Math.abs(s)**2*12,cote=1-douxA(.45,.98,Math.abs(s));
    const monte=douxA(-6,lev-10,y+(liA(A,x,y)-.5)*16);let e=cote*(monte*19+(liA(D,x,y)-.5)*3.4*monte);
    if(y>bord)e=0;else if(y>bord-5)e*=.8+.2*(bord-y)/5;                   // le rebord, arrondi par le vent
    if(y>fente[x]&&y<=bord&&Math.abs(s)<.8){const n=liA(D,x,y+130);if(parti<0)e-=Math.max(0,ouv-.55)*3.4*(1-Math.abs(s));else{const k=douxA(0,.42,parti-.42-n*.55-Math.abs(s)*.25);e=e*(1-k)+(cote*(3.2+liA(B,x,y)*3.4))*k}}
    z[y*w+x]=e<.5?0:e}
  // la fissure court du milieu vers les bords, puis s'élargit
  const long=douxA(.3,.95,ouv)*.74,lar=ouv<.6?.8:ouv<1?1.3:2.1;
  peindreA(c.q,z,w,h,0,h,m,(k,L,x,y)=>{const s=Math.abs(x-w/2)/(w/2),f=y-fente[x];if(parti<.95&&s<long&&f>-lar&&f<=lar*.4)return NEIGE_A[f>0?1:0];if(parti<.95&&s<long&&f>0&&f<lar*.4+1.6)return NEIGE_A[6];
      if(parti<.95&&ouv>.7&&s<long*.8&&f>0&&f<13&&Math.abs((x+(liA(B,x,y)-.5)*9)%37-f*.4-9)<.6)return NEIGE_A[2];    // des fentes plus courtes vers le vide
      const p=c.src[k],q=1+Math.round((L*.9+((x+y)&1?.2:-.2)))*.09,t=clamp(q,.72,1.13);if(parti>=.95&&f>0&&s<.84)return tonA(4.6+L*1.1+(liA(B,x*2,y*2)-.5)*2,x,y);
      return(0xff000000|Math.min(255,(p>>16&255)*t)<<16|Math.min(255,(p>>8&255)*t)<<8|Math.min(255,(p&255)*t))>>>0},
    (k,j,n,x,y)=>{if(y<fente[x]+3)return NEIGE_A[j<2?6:j<n*.6?4:3];            // la tranche nette de la cassure
      const g=j+(liA(B,x,j)-.5)*3;if(g<n*.42)return NEIGE_A[j<2?6:g<n*.22?5:4];if(g<n*.55)return NEIGE_A[2];const r=liA(B,x*2+j,j*2+x);return r>.72?NEIGE_A[4]:ROC_A[clamp((r*4.4+(x%9<2?-1:0)-(j>n-3?1:0))|0,0,3)]});
  return c}
/* ---------- la coulée ---------- */
const COU={w:200,m:62,band:12};
function coulee(v){let c=v.cou;if(c)return c;const h=v.x1-v.x0+60|0;return v.cou=c={X:Math.round(HT-1-v.cy-COU.w/2),Y:Math.round(v.x0+6),h,z:new Float32Array(COU.w*h),bandes:[],n:0,pas:-1,trace:toileA(COU.w,h),jusque:0,
  haut(X,Y){const x=X+cam.x-this.X|0,y=Y+cam.y-this.Y|0;return x<0||y<0||x>=COU.w||y>=h?0:this.z[y*COU.w+x]*.8}}}
const axeA=y=>Math.sin(y/53+1)*7+Math.sin(y/21)*3,largA=(v,y)=>largeurEv(clamp(y/(v.x1-v.x0),0,1))*(.84+.3*liA(bruitA(32),17,y));
// Le front avance en langues : chaque colonne a son avance ou son retard, et les bords traînent
const frontA=(v,s,f,t)=>{const r=Math.abs(s)/60;return f-r*r*38+(liA(bruitA(32),s+300,11)-.5)*46+(liA(bruitA(8),s+300,t*9|0)-.5)*9};
// La trace qu'elle laisse : de la neige raclée, des sillons qui suivent la pente, deux bourrelets ; la route se devine dessous
function tracer(v,c,jus){const w=COU.w,G=bruitA(32),P=bruitA(8),M=bruitA(16),o=c.trace.o,hs_=(x,y)=>{const s=x-w/2-axeA(y),r=Math.abs(s)/largA(v,y);return r>1.12?0:2.6*Math.exp(-(((r-.88)/.1)**2))+(liA(P,s*2+liA(G,x,y)*26,y*.22|0)-.5)*3.2+(liA(M,x,y)-.5)*2};
  for(let y=c.jusque;y<Math.min(jus,c.h);y++)for(let x=0;x<w;x++){const s=x-w/2-axeA(y),r=Math.abs(s)/largA(v,y)+(liA(P,x,y)-.5)*.17+(liA(M,x+31,y)-.5)*.3,fin=frontA(v,s,v.x1-v.x0,0)-y;if(r>1||fin<0)continue;const L=(hs_(x+1,y)-hs_(x-1,y))*.62+(hs_(x,y+1)-hs_(x,y-1))*.4,n=liA(M,x+50,y*.5|0),d=douxA(1,.8,r)*douxA(0,10,fin)*douxA(0,14,y)*(.62+.5*n+(r>.74?.3:0)-(1-n)*douxA(.6,1,r)*.5);if(d<.5+B4[(y&3)*4+(x&3)]*.9)continue;o[y*w+x]=tonA(4.9+L*1.25+(n-.5)*1.4,x,y)}
  if(jus>c.jusque){c.jusque=Math.min(jus,c.h);c.trace.x.putImageData(c.trace.im,0,0)}}
function masseA(v,c){const w=COU.w,h=c.h,z=c.z,q=v.t>=0?v.t-1.1:99,F=v.x1-v.x0,f=v.t>=0?Math.min(F,v.f-v.x0):F,fin=v.tas?T-v.tas:-1,G=bruitA(32),M=bruitA(16),P=bruitA(8);
  const vie=fin<0?1:1-douxA(0,1,fin),tas=fin<0?0:douxA(0,.9,fin)*(1-.72*douxA(14,20,fin)),t=T*1,roule=f*.72;z.fill(0);if(q<0)return;
  const y0=Math.max(0,f-(fin<0?130:140)|0),y1=Math.min(h,f+30|0);c.y0=y0;c.y1=y1;
  for(let y=y0;y<y1;y++){const A=axeA(y),lg=largA(v,y);for(let x=0;x<w;x++){const s=x-w/2-A,r=Math.abs(s)/lg+(liA(M,x+31,y-f*.5|0)-.5)*.3+(liA(P,x,y-f*.8|0)-.5)*.12;if(r>=1.05)continue;const d=frontA(v,s,f,vie>0?t:0)-y;if(d<=0)continue;
    const lat=Math.max(0,1-(r/1.05)**3)**.6,av=1-Math.exp(-d/4);let e=0;
    if(vie>0){const a=liA(G,x+t*14|0,(y-roule)|0),b=1-Math.abs(2*liA(M,x-t*20|0,(y-roule*.9+t*26)|0)-1),g=1-Math.abs(2*liA(P,x+t*11|0,(y-roule*1.1+t*34)|0)-1);e=vie*40*av*Math.exp(-Math.max(0,d-20)/36)*lat*(.2+.62*b*b+.26*g*(.4+a)+.3*a)*Math.min(1,.35+f/90)}
    if(tas>0){const a=liA(G,x+70,y),b=liA(P,x,y+33),g=liA(M,x+9,y+60),k=Math.exp(-Math.max(0,d-16)/26);e=Math.max(e,tas*24*av*k*lat*(.25+.55*a+.75*Math.max(0,g-.32)+(b>.58?.24:0)+(b-.5)*.24))}
    const qu=48+liA(G,x+140,40)*52+(liA(M,x,(y-f*.5)|0)-.5)*34;e*=1-douxA(qu-34,qu,d);   // la queue s'amincit en langues : coupée net par la fenêtre de calcul, elle finissait toute droite (vu par Jérôme)
    z[y*w+x]=e<.4?0:e}}}
function bandesA(v,c){const{w,m,band}=COU,z=c.z;let n=0;for(let a=c.y0;a<c.y1;a+=band){const b=Math.min(c.y1,a+band),q=c.bandes[n]||(c.bandes[n]=toileA(w,band+m));q.a=a;n++;
    peindreA(q,z,w,c.h,a,b,m,(k,L,x,y)=>z[k]<3.4&&z[k]/3.4<.55+B4[(y&3)*4+(x&3)]*.95?0:tonA(3.9+L*.72+Math.min(1.9,z[k]*.075),x,y),(k,j,l,x,y)=>{const d=y+j-l<0?0:y+l<c.h?z[Math.min(c.h-1,y+1)*w+x]:0;return j===l-1&&l>4&&d<1?NEIGE_A[0]:tonA(4.7-(j/l)**1.6*2.2+(liA(bruitA(8),x*2,y+j*2)-.5)*1.2,x,y+j)})}
  c.n=n}
// Un bonnet de neige sur une position ensevelie
const bonnetsA=new Map();
function bonnetA(k,g_){const cle=k+'.'+g_;let q=bonnetsA.get(cle);if(q)return q;const w=54,h=30,z=new Float32Array(w*h),P=bruitA(8),M=bruitA(16);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(x-w/2)/(w/2),b=(y-h/2)/(h/2),r=Math.hypot(a,b)+(liA(M,x+g_*37,y)-.5)*.5+(liA(P,x,y+g_*11)-.5)*.3;if(r<1){const e=k/6*(1+24*(1-r)**.8)*(.45+1.1*liA(P,x+g_*19,y));z[y*w+x]=e<1?0:e}}
  q=toileA(w,h+26);peindreA(q,z,w,h,0,h,26,(i,L,x,y)=>tonA(4.6+L*.7,x,y),(i,j,n,x,y)=>j===n-1&&n>2?NEIGE_A[2]:tonA(4.4-j/n*1.8,x,y+j));bonnetsA.set(cle,q);return q}
SCENES_EV.avalanche={
 sol(v){const n=v.t>1.1?v.f:v.passe||v.tas?v.x1:0;if(!n)return;const c=coulee(v);tracer(v,c,n>=v.x1?c.h:n-v.x0-18|0);g.drawImage(c.trace.c,c.X-cam.x|0,c.Y-cam.y|0)},
 debout(v){const c=congere(v);empiler(c.Y+CON.lev-6-cam.y,()=>g.drawImage(c.q.c,(c.X-cam.x|0)+(v.t>=0&&v.t<.9?(T*30&1):0),(c.Y-cam.y|0)-CON.m));
  if(v.t>1.1||v.tas){const k=coulee(v),fin=v.tas?T-v.tas:-1,p=fin>21?1e6:fin>1.1&&fin<14?1e5:Math.floor(T*18);if(p!==k.pas){k.pas=p;masseA(v,k);bandesA(v,k)}v.sols_=[k];for(let i=0;i<k.n;i++){const q=k.bandes[i];empiler(k.Y+q.a+COU.band-cam.y,()=>g.drawImage(q.c,k.X-cam.x|0,(k.Y+q.a-cam.y|0)-COU.m))}}
  for(const d of defs)if(d.neige>0){const q=bonnetA(Math.max(1,Math.ceil(Math.min(1,d.neige/3)*6)),d.k*7|0),X=PX(d.x,d.y)-27|0,Y=PY(d.x,d.y)-36|0;empiler(PY(d.x,d.y)+4,()=>g.drawImage(q.c,X,Y))}
  let n=0;for(const r of v.restes)if(r.t>1.6&&r.t<9&&r.k<.62&&n++<6)tete({t:r.t,k:r.k,x:r.x-8-r.k*62,y:r.y+(r.k*7%1-.5)*22})},
 front(v){for(const d of defs)if(d.neige>0)jauge(PX(d.x,d.y),PY(d.x,d.y)-27,1-d.neige/v.enfoui,22);
  // la poudrerie : une brume trouée, au pixel, qui court devant et traîne derrière
  if(v.t>1.1&&!v.fini||v.tas&&T-v.tas<1.6){const k=v.fini?1-(T-v.tas)/1.6:Math.min(1,(v.t-1.1)*2.5),f=v.f-v.x0,P=bruitA(16),M=bruitA(8),q=v.brume||(v.brume=toileA(200,190)),o=q.o,p=Math.floor(T*18);if(q.p!==p){q.p=p;o.fill(0);for(let y=0;y<190;y++)for(let x=0;x<200;x++){const Y=y-150,s=x-100-axeA(f+Y),r=Math.abs(s)/78;if(r>=1)continue;const a=Y<-45?(1+Y/150)*1.35:Math.max(0,1-(Y+45)/38)*.95,n=liA(P,x+T*17|0,y-T*50|0)*.62+liA(M,x-T*30|0,y-T*74|0)*.38,d=k*(1-r*r)*a*1.2*(n*2-.62);if(d>.5+B4[(y&3)*4+(x&3)])o[y*200+x]=NEIGE_A[n>.62?7:n>.5?6:5]}q.x.putImageData(q.im,0,0)}
    g.drawImage(q.c,HT-1-v.cy-100-cam.x|0,(v.x0+f-150-14-cam.y|0));
    if(!v.fini)for(let i=0;i<30;i++){const u=(T*(1.3+hs(i,2)*.9)+hs(i,1))%1,s=(hs(i,3)*2-1)*(1-u*.2)*56,y=frontA(v,s,f,T)+4+u*22;eclat(g,'neige',i,1+hs(i,5)**3*5,u*9+i,HT-1-v.cy+s+axeA(f)-cam.x,v.x0+6+y-cam.y-Math.sin(u*PI)*(12+hs(i,4)*24))}}
  // elle menace : des filets de neige tombent du rebord
  if(v.t<0&&!v.passe&&v.charge>.6||v.t>=0&&v.t<1.2){const n=v.t>=0?40:v.charge>=1?14:5;for(let i=0;i<n;i++){const u=(T*(.7+hs(i,1)*.6)+hs(i,2))%1,s=(hs(i,3+(T*.5|0)%4)*2-1)*52;g.fillStyle=i%3?'#eef1f0':'#bfc8cc';g.fillRect(HT-1-v.cy+s-cam.x+Math.sin(u*7+i)*2|0,v.x0-13-cam.y+u*u*24|0,i%4?1:2,i%4?1:2)}}}
};
