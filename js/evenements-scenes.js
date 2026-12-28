'use strict';
// Les six événements de la 0.41.0, à l'écran. Pour chacun : sol (à même le terrain), debout (rangé avec les hommes), front (par-dessus), fumee. Ne modifie jamais la partie ; les images viennent d'outils/debout_evenements2.py.
const posN=(n,i,x,y,dy=0,sol=0,a=1,dx=0)=>{const l=D['v_'+n],f=l[((i|0)%l.length+l.length)%l.length],X=PX(x,y)+dx,Y=PY(x,y);const q=[Y+sol,f,Math.round(X-f[4]),Math.round(Y-f[5]+dy),a,f[3],0,X,Y,imgD];q[13]=1;pileD.push(q)};
/* ---------- le sol qui se soulève ---------- */
// Demande de Jérôme : ni mottes posées, ni bosse peinte. On prend le vrai sol de la mission, herbe et fleurs comprises, et on le pousse vers le haut au pixel ; la terre apparaît là où il se déchire.
class Soulevement{
  constructor(x0,x1,y0,y1){this.X=Math.max(0,HT-1-y1|0);this.Y=Math.max(0,x0|0);this.w=y1-y0|0;this.h=x1-x0|0;this.m=44;this.src=new Uint32Array(sol.getContext('2d').getImageData(this.X,this.Y,this.w,this.h).data.buffer);this.c=document.createElement('canvas');this.c.width=this.w;this.c.height=this.h+this.m;this.g=this.c.getContext('2d');this.im=this.g.createImageData(this.w,this.h+this.m);this.o=new Uint32Array(this.im.data.buffer);this.z=new Float32Array(this.w*this.h);this.terre=new Float32Array(this.w*this.h);this.n=new Float32Array(this.w*this.h);
    for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const X=x+this.X,Y=y+this.Y;this.n[y*this.w+x]=ondeM(X,Y,5)*.6+ondeM(X+40,Y+9,2.3)*.4}}
  // z : hauteur en pixels ; terre : 0 le sol intact, 1 la terre nue, plus de 2 une fente
  peindre(){const{w,h,m,z,terre,o,src,n}=this,R=RAMP[TERRE];o.fill(0);const nuit=fr().clair&&fr().clair<.7;for(let x=0;x<w;x++){let bas=1e9;for(let y=h-1;y>=0;y--){const k=y*w+x,e=z[k],t=terre[k];if(e<.35&&t<.3)continue;
      const l=x?z[k-1]:e,r=x<w-1?z[k+1]:e,u=y?z[k-w]:e,d=y<h-1?z[k+w]:e,L=(r-l)*.42+(d-u)*.34;let c;
      if(t>=2)c=R[0];else if(t>.5+(n[k]-.5)*.9){let i=3.1+L*1.7+(n[k]-.5)*3.4+((x+y)&1?.25:-.25);c=R[Math.max(0,Math.min(6,Math.round(i)))]}else{const q=Math.max(.42,Math.min(1.5,1+Math.round(L*3.2+((x+y)&1?.24:-.24))*.13)),s=src[k];c=0xff000000|Math.min(255,(s>>16&255)*q)<<16|Math.min(255,(s>>8&255)*q)<<8|Math.min(255,(s&255)*q)}
      const Y=y+m-Math.round(e),fin=Math.min(bas,Y+Math.max(1,Math.ceil(d<e?e-d+1:1)));if(Y<bas){for(let j=Math.max(0,Y);j<fin&&j<h+m;j++)o[j*w+x]=j-Y>1?R[(n[k]*7+j*1.7|0)%3===0?1:2]:c;bas=Y}}}
    this.g.putImageData(this.im,0,0)}
  poser(dx=0){g.drawImage(this.c,Math.round(this.X-cam.x)+dx,Math.round(this.Y-cam.y)-this.m)}
  haut(X,Y){const x=X+cam.x-this.X|0,y=Y+cam.y-this.Y|0;return x<0||y<0||x>=this.w||y>=this.h?0:this.z[y*this.w+x]}}
// Ceux qui marchent dessus montent avec lui
function monterSol(){const b=evc&&evc.sols_;if(b&&pileD)for(const s of b)for(const q of pileD)if(q[1]&&!q[13]){const h=s.haut(q[7],q[8]);if(h>1)q[3]-=Math.round(h)}}
const eauA=(x,y)=>wat[Math.min(CHh-1,y/(HT/CHh)|0)*CW+Math.min(CW-1,x/(W/CW)|0)]>.05;
function sillon(v){       // le tunnel : un seul bourrelet, qui avance avec la tête
  if(!v.sil){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,y]of v.pts){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}const s=v.sil=new Soulevement(a-26,b+26,c-26,d+26);s.u=new Float32Array(s.w*s.h).fill(-1);s.d=new Float32Array(s.w*s.h);const N=90,P=[];for(let i=0;i<=N;i++){const[x,y]=surP(v.pts,i/N);P.push([HT-1-y-s.X,x-s.Y])}
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){let q=1e9,m=0;for(let i=0;i<=N;i++){const e=(P[i][0]-x)**2+((P[i][1]-y)*1.25)**2;if(e<q){q=e;m=i}}const k=y*s.w+x;s.u[k]=m/N;s.d[k]=Math.sqrt(q)}for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){let e=0;for(let a=0;a<8;a++)e+=eauA(s.Y+y+Math.sin(a*.785)*6,HT-1-s.X-x-Math.cos(a*.785)*6);s.d[y*s.w+x]+=e*(2+s.n[y*s.w+x]*3)}v.silT=-9}
  const s=v.sil;if(T-v.silT>.07){v.silT=T;const t=v.tete_,ur=v.charge>=1;for(let k=0;k<s.z.length;k++){const u=s.u[k],n=s.n[k],d=s.d[k];s.z[k]=0;s.terre[k]=0;if(d>24||u>t+.09)continue;const larg=(9.5+3.2*Math.sin(u*43)+2.6*Math.sin(u*97+1))*(.6+n*.85),tt=Math.exp(-(((u-t)/.045)**2)),lim=u>t?1-(u-t)/.09:1,L=larg*(1+tt*.45)*Math.sqrt(Math.max(0,lim));if(d>L){if(d<L+5&&n>.74&&u<t)s.terre[k]=1;continue}
      // des mottes serrées les unes contre les autres : deux tailles de bosses, et quelques fentes courtes entre elles
      const X=k%s.w+s.X,Y=(k/s.w|0)+s.Y;
      const q=d/L,b=1-q*q,vie=tt*(1+.35*Math.sin(T*(ur?23:13)+n*7)),m1=ondeM(X+7,Y*1.3,6.5),m2=ondeM(X,Y*1.3+31,3.2),bo=m1*.65+m2*.35;s.z[k]=b*(2+Math.max(0,bo-.22)*15)+b*vie*6;s.terre[k]=Math.min(1.4,(1.25-q*.85)*(.2+n*.6+m2*.65)+tt*.35);if(q<.6&&Math.abs(m1-.5)<.045&&m2>.35&&u<t-.01)s.terre[k]=2.2}
    s.peindre()}
  v.sols_=[s];s.poser()}
/* ---------- le feu qui court ---------- */
const FEU_=[[255,246,190],[255,196,64],[250,120,34],[196,58,24],[104,32,24]];
// Le brûlis au pixel : un bord qui ondule, jamais un carré, et la route épargnée
function toileFeu(v){const{x0,y1,w,h,t}=v.plan;const c=document.createElement('canvas');c.width=w*4;c.height=h*4;v.toile=c;const rt=(X,Y)=>X>=0&&Y>=0&&X<W&&Y<HT&&dV[(Y|0)*W+(X|0)]<LARGE+1+N[(Y|0)*W+(X|0)]*2;v.im=c.getContext('2d').createImageData(w*4,h*4);
  // au pixel : un bord qui ondule, jamais un carré
  const p=v.px=new Float32Array(w*h*16);for(let y=0;y<h*4;y++)for(let x=0;x<w*4;x++){const u=clamp((x-1.5)/4,0,w-1.01),s=clamp((y-1.5)/4,0,h-1.01),i=u|0,j=s|0,a=u-i,b=s-j,g=(i,j)=>Math.min(v.fin+3,t[j*w+i]);p[y*w*4+x]=(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b+(alea2()-.5)*.22;if(rt(x0+y,y1-x))p[y*w*4+x]=1e9}
  v.brins=[];for(let j=0;j<h;j+=2)for(let i=(j>>1)%2;i<w;i+=3){const z=t[j*w+i];if(z<v.fin&&!rt(x0+j*4+2,y1-i*4-2))v.brins.push({x:x0+j*4+alea2()*7,y:y1-i*4-alea2()*10,t:z,s:alea2()*99|0,d:.8+alea2()*1.1,g:alea2()})}}
function brulis(v){if(v.vieux)g.drawImage(v.vieux,PX(0,v.plan.y1)|0,PY(v.plan.x0,0)|0);if(!v.toile)toileFeu(v);
  {const p=v.plan,d=v.im.data,q=v.t>=0?v.t-.5:99,w=p.w*4,n=w*p.h*4,o=T*9|0;for(let k=0;k<n;k++){const a=q-v.px[k],j=k*4;if(a<0||v.px[k]>v.fin){d[j+3]=0;continue}const r=(k*7919%101)/101;let c;if(a<.1)c=FEU_[0];else if(a<.28)c=FEU_[1];else if(a<.55)c=FEU_[2];else if(a<.95+r*.4)c=FEU_[3];else if(a<1.7+r*.8)c=FEU_[4];else c=r<.018&&(k+o)%5<3&&q<30?FEU_[2]:r<.3?[58,42,36]:r<.62?[43,31,29]:r<.93?[34,25,25]:[84,72,64];d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=a>1.7&&r>.86&&(k*31%7)<2?0:255}
    v.toile.getContext('2d').putImageData(v.im,0,0);g.drawImage(v.toile,PX(0,p.y1)|0,PY(p.x0,0)|0)}
}
/* ---------- les scènes ---------- */
const casquesEv=v=>{
  // les casques et les hommes projetés : une cabriole, jamais un corps
  for(const r of v.restes)if(r.h&&r.t<1.5){const u=r.t/1.1,X=PX(r.x+r.vx*r.t,r.y+r.vy*r.t),Y=PY(r.x+r.vx*r.t,0),z=Math.max(0,Math.sin(Math.min(1,u)*PI)*r.h*.62);dessus.push(()=>{const t=u<1?r.t*11+r.k*6:r.k*6;if(r.k<.4){const f=D.casque[4];g.save();g.translate(X|0,Y-z-6|0);g.imageSmoothingEnabled=false;g.rotate(Math.round(t*2)/2);g.drawImage(imgD,f[0],f[1],f[2],f[3],-f[4],-f[5]+2,f[2],f[3]);g.restore()}else if(r.k<.68){eclat(g,'bois',r.k*50,7,t,X,Y-z-6);eclat(g,'fer',r.k*70,3,t,X+Math.cos(t)*7,Y-z-6+Math.sin(t)*7)}else eclat(g,r.k<.85?'feldgrau':'bois',r.k*90,3+r.k*3,t,X,Y-z-6)})}};
// Le chauffeur : un vrai soldat du jeu (js/hommes.js). Il saute, court, plonge à plat ventre quand ça saute, puis fait la fête
function chauffeur(v){if(v.t<.12&&!v.boum||v.boum&&T-v.boum>7)return;const[x0,y0]=v.pts[0],t=v.boum?(v.sauve||(v.sauve=v.t)):v.t,q=T-(v.boum||T),c=clamp((t-.45)/2.6,0,1),x=x0+17+c*19,y=y0+4+c*44,saut=t<.45?Math.sin((t-.12)/.33*PI)*15:0,cap=dE(Math.atan2(44,19));qui_(.37,1);
  if(!v.boum&&c<1||t<.45)spr('fr_marche',cap*4+(saut?1:(T*11|0)&3),x-(t<.45?(1-(t-.12)/.33)*13:0),y,0,-Math.round(saut));else if(!v.boum||q<2.6)spr('fr_rampe',cap*4,x,y);else spr('fr_joie',(T*4|0)&1,x,y);qui_(null);
  if(!v.boum&&t>.5&&c<1&&(T*9|0)&1)fumer('terre',x+4,y-6,{r:2.2,vie:.35,vy:-4},0)}
// Le poseur (demande de Jérôme : une guérite, et quelqu'un qui vient doucement poser la mine). Tout se déduit de la charge : il sort, porte le tonneau en déroulant le fil, creuse, enterre, revient à son exploseur. À partir de la vague 4.
const MINEUR=[.05,.43,.66,.97];
function mineur(v){const c=v.t>=0||v.passe?1:v.charge,[a,b,d,e]=MINEUR,gx=v.x0+4,gy=v.y0-15;let u=0,geste='marche',va=0;
  if(c>a&&c<b){u=(c-a)/(b-a);va=1}else if(c>=b&&c<d){u=1;geste='pelle'}else if(c>=d&&c<e){u=1-(c-d)/(e-d);va=-1}
  const p=surP(v.fil,Math.min(.9,u*.9)),q=surP(v.fil,Math.min(1,u*.9+.03));let x=p[0],y=p[1],r=va?dE(Math.atan2((q[1]-p[1])*va,(q[0]-p[0])*va)):0;if(u<=0){x=gx;y=gy}
  qui_(.61,2);if(geste==='pelle')spr('fr_pelle',12+[0,1,2,1][(T*4|0)&3],x,y);else if(v.t>=0&&v.t<1)spr('fr_pelle',v.t<.14?0:v.t<.7?2:1,gx,gy);else if(v.boum&&T-v.boum>2.4&&T-v.boum<8)spr('fr_joie',(T*4|0)&1,gx,gy);else spr('fr_marche',(u>0?r:dE(-PI/2))*4+(va?(T*5|0)&3:0),x,y);qui_(null);
  if(va>0||c<=a)posN('tonneau',0,x,y,va&&(T*5|0)&1?-5:-4,dE(0)===r||r===6?-1:1,1,va?Math.round(Math.cos((r-2)/8*6.283)*0):3);return u}
// La terre fraîche sur la charge, puis le champ entier qui gonfle : le vrai sol, ses fleurs et la route se soulèvent et se déchirent (Soulevement, prochains.js)
function bombement(v,k){const s=v.gonf||(v.gonf=new Soulevement(v.mx-66,v.mx+58,v.my-92,v.my+92));if(!v.gonfT||T-v.gonfT>.045||T<v.gonfT){v.gonfT=T;const cx=HT-1-v.my-s.X,cy=v.mx-s.Y,p=v.t>.95?clamp((v.t-.95)/.8,0,1):0,e=p*p*(3-2*p),RX=26+e*56,RY=17+e*34;
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const i=y*s.w+x,dx=x-cx,dy=y-cy,n=s.n[i],a=Math.atan2(dy*1.5,dx),l=Math.hypot(dx,dy*1.35);let z=0,t=0;const q0=l/(13*(.8+n*.5));if(q0<1){z=(1-q0*q0)*5.5*k;t=(1.4-q0)*k}else if(q0<1.6&&n>.72)t=k;
      if(p>0){const q=Math.hypot(dx/RX,dy/RY)*(1+.13*Math.sin(a*3+1)+.08*Math.sin(a*7));if(q<1){const b=(1-q*q);z+=b*b*30*e+b*e*(n-.5)*7*(1+Math.sin(T*50+n*20)*.5);
        const w=a/6.283*9+Math.sin(l*.13)*.35+(n-.5)*.7,f=Math.abs(w-Math.round(w))*6.283/9*l,g_=e*(3.4*(1-q))*(.4+hs(Math.round(w)+20,3)*.9);if(l>5&&f<g_)t=2.5;else if(f<g_+2.4*e||l<9*e)t=Math.max(t,1.1);const an=Math.abs(q-.55-.06*Math.sin(a*5))*RX;if(an<1.5*e&&Math.sin(a*4+2)>.1)t=2.5}}
      s.z[i]=z;s.terre[i]=t}
    s.peindre()}
  v.sols_=[s];s.poser(v.t>1.1&&(T*30&1)?1:0)}
const SCENES_EV={
 meules:{sol(v){if(v.plan)brulis(v)},
 debout(v){const q=v.t>=0?v.t-.5:v.passe?99:-1;for(const m of v.tas){const a=v.plan&&m.feu<v.fin?q-m.feu:-1,i=a<.5?v.passe&&v.t<0?3:0:a<3.4?1:a<6.5?2:3,tr=v.t>=0&&v.t<.5&&!m.i||a>=0&&a<.5;posN('meule',i,m.x,m.y,0,0,1,tr?(T*24&1):0);if(a>0&&a<8){const k=a<3.6?4:a<5.6?3:a<7?2:1,Y=PY(m.x,m.y),X=PX(m.x,m.y);empiler(Y+1,()=>{const h=[0,8,14,22,34][k];if(a>.25&&k>2){dessinerFeu(g,k,X-9,Y-h*.55,T,m.i*3+1);dessinerFeu(g,k,X+9,Y-h*.45,T+.2,m.i*3+2)}dessinerFeu(g,Math.min(4,1+a*5|0,k),X,Y-h*.8,T,m.i+3);dessinerFeu(g,Math.max(1,k-1),X-15,Y,T,m.i+7);dessinerFeu(g,Math.max(1,k-1),X+14,Y+1,T+.3,m.i+4)})}}
    if(v.plan&&q<30)for(const b of v.brins){const a=q-b.t;if(a<0||a>b.d)continue;const X=PX(b.x,b.y),Y=PY(b.x,b.y);if(X<-20||X>vw+20||Y<-20||Y>vh+30)continue;const u=a/b.d,k=u<.15?0:u<.7?(b.g<.16?2:1):0;empiler(Y,()=>dessinerFeu(g,k,X,Y,T,b.s))}
    if(v.t>=0&&v.t<.5){const u=v.t/.5,X=PX(v.x,v.y),Y=PY(v.x,v.y);dessus.push(()=>dessinerFeu(g,0,X-70*(1-u),Y-26-Math.sin(u*PI)*46,T*2,1))}},
 fumee(v,em){if(v.t<.5||!v.toile)return;const q=v.t-.5;for(const m of v.tas){const a=q-m.feu;if(a>.3&&a<9)em('m'+m.i,a<5?9:4,()=>fumer('noire',m.x,m.y+(alea2()-.5)*20,{r:a<5?8:6,vy:-46,chaud:a<4?.6:.2,vie:1.2,etal:6},-34))}
    const l=v.brins.filter(b=>q-b.t>.2&&q-b.t<2.4);if(l.length)em('b',Math.min(26,l.length*.35),()=>{const b=l[alea2()*l.length|0];fumer(alea2()<.5?'noire':'grise',b.x,b.y,{r:4.5+alea2()*3,vy:-24,chaud:.25,vie:.85,etal:5},-9)})}},
 tunnel:{sol(v){if(v.t<0&&v.tete_>0&&!v.trou)sillon(v);else v.sols_=null},
 debout(v){if(v.vieux)posN('trappe',1,v.vieux.x,v.vieux.y,0,-6);if(v.t>=0)return;const X=PX(v.x,v.y),Y=PY(v.x,v.y),ur=v.charge>=1;if(v.trou)return posN('trappe',T-v.trou<.9?0:1,v.x,v.y,T-v.trou<.9?(T*24&1):0,-6);
  if(v.tete_>.02&&phase==='vague')dessus.push(()=>{for(let i=0;i<(ur?9:5);i++){const k=(T*(1.7+i%3*.3)+i*.23)%1,a=i*2.4;eclat(g,i%4===3?'pierre':'sol',i,1.3+hs(i,3)*2.4,k*7+i,X+Math.cos(a)*(4+k*15),Y-9-Math.sin(k*PI)*(12+i%4*5))}})},
 front(v){
  if(v.jets)for(const j of v.jets){const a=T-j.t;if(a<0||a>1.15)continue;const u=a/1.15,X=PX(j.x,j.y),Y=PY(j.x,j.y);for(let i=0;i<30;i++){const s=hs(i,j.s+3)*2-1,q=hs(i,j.s+9),z=Math.sin(Math.min(1,u*(1+.1*q))*PI)*(26+hs(i,2)*84)*(1-Math.abs(s)*.35)*j.g,a=u*(5+q*9)*(i%2?1:-1)+i;eclat(g,i%6===5?'pierre':i%4?'sol':'herbe',i,1.2+q*q*q*7*j.g,a,X+s*(10+u*48)*j.g,Y-z-3)}}
 },
 fumee(v,em){if(v.t<0&&!v.trou&&phase==='vague')em('t',v.charge>=1?7:3,()=>fumer('terre',v.x,v.y+(alea2()-.5)*18,{r:3.4,vie:.5,vy:-12},-2));for(const j of v.jets||[])if(!j.f){j.f=1;fuG.souffle(FXx(j.x,j.y),j.x,120,50);for(let q=0;q<4;q++)fumer('terre',j.x,j.y,{n:4,r:(7-q)*j.g,vy:-30-q*38*j.g,vie:.9,etal:11},-4-q*9*j.g);fumer('noire',j.x,j.y,{n:3,r:6*j.g,vy:-60,chaud:1.1,vie:.6,etal:6},-8)}if(v.trou&&v.tf!==v.trou&&T-v.trou>.85){v.tf=v.trou;fumer('terre',v.x,v.y,{n:16,r:7,vy:-26,vie:.9,etal:20},-4)}}},
 rochers:{sol(v){
  if(v.n==='rochers'&&v.t>.7||v.n==='rochers'&&v.passe){g.fillStyle='rgba(74,44,28,.55)';for(const r of v.rocs){const m=Math.min(r.u,1);for(let u=.1;u<m;u+=.0045){const b=Math.sin(u*31+r.i*2);if(b<-.1)continue;const[x,y]=surP(v.pas,u/(1.02-.05*(r.i%3)-(r.i===4?.12:0))),k=1-Math.min(1,u*3);g.fillRect(PX(0,y-r.dy*k-r.ec*(1-k))-r.R*.45+hs(u*900,r.i)*3|0,PY(x+(r.i%2?6:-6)*(1-k),0)|0,r.R*.9|0,2)}}}
 },
 debout(v){const e=v.t>=0?(v.t<.7?1:2):v.passe?2:v.charge>=1?1:0;posN('eperon',0,v.x0,v.y0,0,-30);
    for(const r of v.rocs){if(!r.etat){const X=PX(v.x0,v.y0)+r.dy,tr=e===1&&(T*22+r.i|0)&1;posN('roc'+r.g,r.rot,v.x0,v.y0,-46+(r.g===2?2:0)+(r.i>3?-9:0),-19+(r.i>3?-.5:0),1,r.dy+(tr?1:0));continue}
      const a=r.etat>1?1:1;posN('roc'+r.g,r.rot,r.x,r.y,-r.z,r.etat>1?0:2,a);const X=PX(r.x,r.y),Y=PY(r.x,r.y),s=1-Math.min(.6,r.z/110);empiler(Y-8,()=>{g.fillStyle='rgba(36,18,26,.42)';g.beginPath();g.ellipse(X+3,Y,r.R*1.15*s,r.R*.45*s,0,0,7);g.fill()})}
    posN('etais',e,v.x0,v.y0,-24,-18,1,e===1&&v.t>=0?(T*26&1):0);
    if(v.t>.7&&v.t<1.9)for(let i=0;i<9;i++){const u=v.t-.7,a=i*1.9,X=PX(v.x0,v.y0)-54+i*13+Math.cos(a)*u*46,Y=PY(v.x0,v.y0)-46-(60+i%4*22)*u+190*u*u;dessus.push(()=>eclat(g,'bois',i,4+i%4*2.4,a+u*9,X,Y))}},
 front(v){
  if(v.chocs)for(const c of v.chocs){const a=(T-c.t)/.45;if(a<0||a>1)continue;const X=PX(c.x,c.y),Y=PY(c.x,c.y);for(let i=0;i<12;i++){const s=i/11*2-1;eclat(g,i%3?'terre':'pierre',i+c.g,1.2+hs(i,c.g+5)**2*3,a*8+i,X+s*(10+a*26+c.g*4),Y-Math.sin(a*PI)*(8+hs(i,c.g)*20))}}
 },
 fumee(v,em){for(const c of v.chocs||[])if(!c.f){c.f=1;fumer('terre',c.x,c.y,{n:3+c.g*2,r:4.5+c.g,vie:.7,etal:10,vy:-8},0)}for(const r of v.rocs)if(r.etat===1&&r.z<4)em('r'+r.i,12,()=>fumer('terre',r.x-8,r.y+(alea2()-.5)*r.R,{r:3.5+r.g,vie:.6,vy:-6},0));if(v.t>.7&&v.t<1.3)em('e',50,()=>fumer('terre',v.x0+6,v.y0+(alea2()-.5)*110,{r:5,vie:.7,vy:-6},-20))}},
 camion:{
 debout(v){for(const e of v.epaves)posN('epave',e.f,e.x,e.y);if(v.boum){posN('epave',v.epave,v.x,v.y,0,0);const X=PX(v.x,v.y),Y=PY(v.x,v.y),a=T-v.boum;if(a<8)empiler(Y+1,()=>{dessinerFeu(g,a<4?4:a<6?3:2,X-6,Y-8,T,2);dessinerFeu(g,a<5?3:2,X+11,Y-3,T+.2,5)});return chauffeur(v)}
  const f=(Math.round(v.cap/(PI/8))+32)%16,tr=v.t>=0&&(T*20&1)?-1:0;posN('camion',f,v.x,v.y,v.charge>=1||v.t>=0||v.roule?tr:0,2);
  chauffeur(v)},
 front(v){if(!v.boum)return;const a=T-v.boum;if(a<.12){g.fillStyle='rgba(255,246,210,.75)';disque_(PX(v.x,v.y)|0,PY(v.x,v.y)-12|0,70)}
  for(const f of v.fus){const u=(a-f.d)/f.vol;if(u<0||u>1)continue;const pt=u=>[PX(v.x,v.y)+(PX(f.x,f.y)-PX(v.x,v.y))*u,PY(v.x,v.y)-14+(PY(f.x,f.y)-PY(v.x,v.y)+14)*u-Math.sin(u*PI)*f.h];for(let i=9;i>0;i--){const w=u-i*.022;if(w<0)continue;const[x,y]=pt(w);g.fillStyle=i<3?'#fff2b8':i<6?'#ffb040':'#c84a20';const r=i<3?4:i<6?3:2;g.fillRect(x-r/2|0,y-r/2|0,r,r)}const[x,y]=pt(u),[x2,y2]=pt(u+.02);imgF(g,'t_obus',Math.round(Math.atan2(y2-y,x2-x)/(PI/8)),x,y)}},
 fumee(v,em){if(v.boum){const a=T-v.boum;if(!v.fb){v.fb=1;semerEclats(v.x,v.y,30,'fer',14,1.2);semerEclats(v.x,v.y,30,'bois',14,1.25);semerEclats(v.x,v.y,26,'feldgrau',5);fuG.souffle(FXx(v.x,v.y),v.x,260,110);for(let q=0;q<4;q++)fumer('noire',v.x,v.y,{n:8,r:13-q*1.6,vy:-34-q*42,chaud:1.3,vie:1.2,etal:20},-6-q*14)}if(a<8)em('k',a<4?9:4,()=>fumer('noire',v.x,v.y+(alea2()-.5)*18,{r:6.5,vy:-44,chaud:.5,vie:1.1,etal:5},-16));for(const f of v.fus){const u=(a-f.d)/f.vol;if(u>0&&u<1)em('q'+f.d,14,()=>fumer('grise',v.x+(f.x-v.x)*u,v.y+(f.y-v.y)*u,{r:2.6,vie:.5},-14*(1-u)-Math.sin(u*PI)*f.h))}}
  else if(v.charge>=1||v.t>=0||v.roule)em('e',v.t>=.5?16:v.roule?9:4,()=>fumer(v.t>=.5||v.roule?'terre':'echap',v.x-Math.sin(v.cap)*26,v.y+Math.cos(v.cap)*26,{r:3.6,vie:.6,vy:-8},-3))}},
 mine:{
 sol(v){const u=v.t<0?-1:v.t/.95,c=v.t>=0||v.passe?1:v.charge,vu=clamp((c-MINEUR[0])/(MINEUR[1]-MINEUR[0]),0,1)*12;for(let i=0;i<v.fil.length-1;i++){const[a,b]=v.fil[i],[c,d]=v.fil[i+1];if(v.boum&&i>6)break;for(let q=0;q<1;q+=.09){if(i+q>vu)break;const X=PX(0,b+(d-b)*q)|0,Y=PY(a+(c-a)*q,0)|0;g.fillStyle='rgba(20,30,14,.4)';g.fillRect(X,Y+1,1,1);g.fillStyle=u>(i+q)/12?'#6a5a4c':'#22141a';g.fillRect(X,Y,1,1)}}
  if(!v.boum&&c>MINEUR[1])bombement(v,clamp((c-MINEUR[1])/(MINEUR[2]-MINEUR[1]),0,1));else v.sols_=null;
  if(u>=0&&u<1){const[x,y]=surP(v.fil,u),X=PX(x,y),Y=PY(x,y);for(let i=0;i<11;i++){const a=hs(i,T*30|0)*6.28,r=hs(i+9,T*30|0)*(i<3?2:11);eclat(g,'braise',i,i<3?3:1+i%2,a,X+Math.cos(a)*r,Y+Math.sin(a)*r*.8)}}},
 debout(v){const b=v.t>=.12||v.passe;posN('guerite',0,v.x0,v.y0,0,0);if(v.charge>=MINEUR[3]||v.t>=0||v.passe)posN('detonateur',b?1:0,v.x0+5,v.y0-27,!b&&Math.sin(T*5)>.4?-1:0,2);const u=mineur(v);
  if(!v.boum&&(v.t>=0||v.charge>MINEUR[2]))empiler(PY(v.mx,v.my)-2,()=>imgF(g,'fanion',(T*5|0)&3,PX(v.mx,v.my)+1,PY(v.mx,v.my)-(v.t>1?Math.round((v.t-1)**2*46):5)));
  if(!v.boum&&v.charge>MINEUR[1]&&v.charge<MINEUR[2]&&v.t<0){const X=PX(v.mx,v.my)-6,Y=PY(v.mx,v.my);dessus.push(()=>{for(let i=0;i<5;i++){const k=(T*1.3+i/5)%1;eclat(g,i%2?'terre':'herbe',i,1.3+i%3,k*6+i,X+8+k*(10+i*4),Y-6-Math.sin(k*PI)*(9+i*3))}})}
  if(!v.boum)return;const a=T-v.boum;if(a>3.2)return;const X=PX(v.mx,v.my),Y=PY(v.mx,v.my);
  // des mottes d'herbe, de la craie, de la terre et des poutres, de toutes les tailles : beaucoup de miettes, quelques blocs énormes
  empiler(Y+10,()=>{for(let i=0;i<150;i++){const s=hs(i,3)*2-1,gr=hs(i,4),vz=(120+hs(i,5)*270)*(1-Math.abs(s)*.3),q=a-hs(i,8)*.3;if(q<0)continue;let z=vz*q-150*q*q;if(z<0)continue;const l=1.2+gr**5*15,x=X+s*(16+q*(70+hs(i,6)*90)),y=Y+(hs(i,7)-.4)*46*q-z,m=i%9===0?'bois':['terre','craie','sol','herbe','craie','pierre'][i%6];eclat(g,m,i,m==='bois'?3+gr*8:l,i+q*(3+hs(i,9)*9)*(i%2?1:-1),x,y)}
   if(a<.7)for(let i=0;i<26;i++){const s=hs(i,13)*2-1,x=X+s*(20+a*120),y=Y-10-(1-Math.abs(s)*.5)*a*(160+hs(i,14)*120);eclat(g,'braise',i,1+hs(i,15)*4*(1-a),i,x,y)}})},
 front(v){if(v.boum&&T-v.boum<.1){g.fillStyle='rgba(255,250,226,.8)';disque_(PX(v.mx,v.my)|0,PY(v.mx,v.my)-10|0,90)}
  for(const d of defs)if(d.poud&&T-d.poud<4)for(let i=0;i<4;i++){const k=(T*.8+i/4)%1;eclat(g,i%2?'craie':'sol',i,1.4+i%3*.7,k*6+i,PX(d.x,d.y)-12+i*8,PY(d.x,d.y)-30+k*22)}},
 fumee(v,em){if(v.boum>0&&!v.fb){v.fb=1;const X=FXx(v.mx,v.my);fuG.souffle(X,v.mx,340,150);for(let q=0;q<7;q++)fumer(q%2?'blanche':'terre',v.mx,v.my,{n:9,r:15-q*1.2,vy:-30-q*44,vie:1.5,etal:28-q*2},-6-q*16);fumer('noire',v.mx,v.my,{n:9,r:12,vy:-110,chaud:1.3,vie:.8,etal:22},-14);for(let i=0;i<30;i++){const s=i/29*2-1;fuG.emettre('terre',X+s*50,v.mx+8,{r:8,vx:s*130,vy:-6,vie:1,etal:8})}}
  if(v.boum&&T-v.boum<4)em('z',10,()=>fumer(alea2()<.5?'terre':'grise',v.mx,v.my+(alea2()-.5)*90,{r:7,vy:-14,vie:1.1,etal:14},-4));if(v.t>1&&!v.boum)em('y',30,()=>fumer('terre',v.mx,v.my+(alea2()-.5)*80,{r:3,vy:-20,vie:.4},-10-(v.t-1)*14))}},
 rafales:{sol(v){if(v.plan)brulis(v)},
 debout(v){if(!v.plan)return;const q=v.t>=0?v.t-.5:99;if(q>20)return;for(const b of v.brins){const a=q-b.t;if(a<0||a>b.d*1.3)continue;const X=PX(b.x,b.y),Y=PY(b.x,b.y);if(X<-20||X>vw+20||Y<-20||Y>vh+30)continue;const u=a/b.d/1.3,k=u<.12?1:u<.5?(b.g<.34?3:2):u<.8?1:0;empiler(Y,()=>{g.save();g.translate(X|0,Y|0);g.transform(1,0,-.95*v.raf,1,0,0);dessinerFeu(g,k,0,0,T*1.3,b.s);g.restore()})}},
 front(v){if(v.raf<.05)return;const cx=PX(v.x,v.y),cy=PY(v.x,v.y);
  for(let i=0;i<17;i++){const p=(T*(.75+hs(i,1)*.5)+hs(i,2))%1,x=cx-190+p*620,y=cy+(hs(i,3)-.5)*230+Math.sin(p*5+i)*9,l=(70+hs(i,4)*80)*Math.min(1,Math.min(p,1-p)*5)*v.raf;if(l<8)continue;const boucle=i%3===0;for(let s=0;s<l;s+=2){const k=s/l,w=k>.25&&k<.85?2:1,Y=y+Math.sin((x+s)*.03+i)*5;g.fillStyle='rgba(34,20,26,.45)';g.fillRect(x+s|0,Y+w|0,2,1);g.fillStyle=k<.2?'#c8b0a4':'#fff4e4';g.fillRect(x+s|0,Y|0,2,w)}if(boucle)for(let a=0;a<4.6;a+=.17){const r=9*(1-a*.13),X=x+l+Math.sin(a)*r,Y=y+Math.sin((x+l)*.03+i)*5-9+Math.cos(a)*r;g.fillStyle='#fff4e4';g.fillRect(X|0,Y|0,2,2)}}
  for(let i=0;i<44;i++){const p=(T*(.9+hs(i,1)*.7)+hs(i,2))%1,x=cx+p*(260+hs(i,4)*170),y=cy-10+(hs(i,3)-.5)*(60+p*210)-Math.sin(p*PI)*30;g.fillStyle=i%3?(p<.5?'#ffd060':'#ff7a22'):'#c8401c';const l=(3+hs(i,5)*6)*v.raf|0;g.fillRect(x|0,y|0,l,i%4?1:2)}},
 fumee(v,em){if(v.raf>.05)fuG.vent=[7+v.raf*150,0];if(v.t<.5||!v.brins)return;const q=v.t-.5,l=v.brins.filter(b=>q-b.t>.15&&q-b.t<1.5);if(l.length)em('b',Math.min(24,l.length*.4),()=>{const b=l[alea2()*l.length|0];fumer(alea2()<.6?'noire':'grise',b.x,b.y,{r:4.5+alea2()*3,vx:60,vy:-20,chaud:.4,vie:.8,etal:5},-14)})}}
};
