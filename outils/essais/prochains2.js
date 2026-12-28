'use strict';
// ESSAIS, hors du jeu, troisième série : le camion de munitions (Verdun), la mine géante (coquelicots), le vent sur le feu (casemates). Se charge après prochains.js, dont il reprend les outils.
EV_CARTE.voie={n:'camion',attente:16,pts:[[388,545],[362,520],[366,480],[392,440],[401,415],[388,372],[362,334],[326,292],[306,262],[318,228],[352,204]]};
EV_CARTE.coquelicots={n:'mine',attente:17,vague:4,x0:404,y0:214,mx:478,my:124,R:92};
EV_CARTE.casemates={n:'vent',attente:16,souffle:1,vite:58,fin:2.5,src:[392,432]};
/* ---------- le camion de munitions ---------- */
// Le chauffeur : un vrai soldat du jeu (js/hommes.js). Il saute, court, plonge à plat ventre quand ça saute, puis fait la fête
function chauffeur(v){if(v.t<.12&&!v.boum||v.boum&&T-v.boum>7)return;const[x0,y0]=v.pts[0],t=v.boum?(v.sauve||(v.sauve=v.t)):v.t,q=T-(v.boum||T),c=clamp((t-.45)/2.6,0,1),x=x0+17+c*19,y=y0+4+c*44,saut=t<.45?Math.sin((t-.12)/.33*PI)*15:0,cap=dE(Math.atan2(44,19));qui_(.37,1);
  if(!v.boum&&c<1||t<.45)spr('fr_marche',cap*4+(saut?1:(T*11|0)&3),x-(t<.45?(1-(t-.12)/.33)*13:0),y,0,-Math.round(saut));else if(!v.boum||q<2.6)spr('fr_rampe',cap*4,x,y);else spr('fr_joie',(T*4|0)&1,x,y);qui_(null);
  if(!v.boum&&t>.5&&c<1&&(T*9|0)&1)fumer('terre',x+4,y-6,{r:2.2,vie:.35,vy:-4},0)}
NEUFS.camion={
 pose(v){[v.x,v.y]=v.pts[0];v.u=0;v.va=0;v.cap=0;v.fus=[];vide(v.x,v.y,36)},
 tick(v,dt){const L=v.pts,n=L.length-1;
  if(v.boum){const a=T-v.boum;for(const f of v.fus)if(!f.mort&&a>f.d+f.vol){f.mort=1;boum(f.x,f.y,11,38,false)}if(v.t>=0){v.t+=dt;if(v.t>9){v.t=-1;v.passe=1}}return}
  if(v.t<0)return;v.t+=dt;if(v.t<.55)return;v.va=Math.min(118,v.va+dt*105);v.u+=v.va*dt/(n*36);const p=surP(L,v.u),q=surP(L,Math.min(1,v.u+.03));if(v.u<.97){const a=Math.atan2(q[0]-p[0],-(q[1]-p[1]));v.cap=a}[v.x,v.y]=p;
  let gros=0;for(const e of[...ennemis])if(!e.mort){const r=Math.hypot(e.x-v.x,e.y-v.y);if(r<17&&!v.vus.has(e)&&!ENNEMIS[e.t].lourd)jeter(e,v.x,v.y+14,60);if(r<44)gros++}
  if(v.u>=1||v.u>.35&&(gros>=6||ennemis.some(e=>ENNEMIS[e.t].lourd&&!e.mort&&Math.hypot(e.x-v.x,e.y-v.y)<30))){v.boum=T;v.epave=(Math.round(v.cap/(PI/8))+32)%16;
   for(let i=0;i<4;i++)boum(v.x+(alea()-.5)*34,v.y+(alea()-.5)*44,i?17:30,i?90:260,true,1);for(const e of[...ennemis])if(!e.mort&&Math.hypot(e.x-v.x,e.y-v.y)<62)jeter(e,v.x,v.y,120);secousse=9;S.boum(18,v.x,v.y);
   for(let i=0;i<13;i++){const a=i*2.4+alea()*.6,r=60+alea()*85;v.fus.push({x:v.x+Math.cos(a)*r*.9,y:v.y+Math.sin(a)*r*1.25,d:.25+i*.2+alea()*.15,vol:.75+alea()*.4,h:60+alea()*70})}
   semerEclats(v.x,v.y,30,'fer',14,1.2);semerEclats(v.x,v.y,30,'bois',14,1.25);semerEclats(v.x,v.y,26,'feldgrau',5);feux.push({x:v.x,y:v.y-8,t:22,s:1},{x:v.x+4,y:v.y+10,t:18,s:4})}},
 debout(v){if(v.boum){posN('epave',v.epave,v.x,v.y,0,0);const X=PX(v.x,v.y),Y=PY(v.x,v.y),a=T-v.boum;if(a<8)empiler(Y+1,()=>{dessinerFeu(g,a<4?4:a<6?3:2,X-6,Y-8,T,2);dessinerFeu(g,a<5?3:2,X+11,Y-3,T+.2,5)});return chauffeur(v)}
  const f=(Math.round(v.cap/(PI/8))+32)%16,tr=v.t>=0&&(T*20&1)?-1:0;posN('camion',f,v.x,v.y,v.charge>=1||v.t>=0?tr:0,2);
  chauffeur(v)},
 front(v){if(!v.boum)return;const a=T-v.boum;if(a<.12){g.fillStyle='rgba(255,246,210,.75)';disque_(PX(v.x,v.y)|0,PY(v.x,v.y)-12|0,70)}
  for(const f of v.fus){const u=(a-f.d)/f.vol;if(u<0||u>1)continue;const pt=u=>[PX(v.x,v.y)+(PX(f.x,f.y)-PX(v.x,v.y))*u,PY(v.x,v.y)-14+(PY(f.x,f.y)-PY(v.x,v.y)+14)*u-Math.sin(u*PI)*f.h];for(let i=9;i>0;i--){const w=u-i*.022;if(w<0)continue;const[x,y]=pt(w);g.fillStyle=i<3?'#fff2b8':i<6?'#ffb040':'#c84a20';const r=i<3?4:i<6?3:2;g.fillRect(x-r/2|0,y-r/2|0,r,r)}const[x,y]=pt(u),[x2,y2]=pt(u+.02);imgF(g,'t_obus',Math.round(Math.atan2(y2-y,x2-x)/(PI/8)),x,y)}},
 fumee(v,em){if(v.boum){const a=T-v.boum;if(!v.fb){v.fb=1;fuG.souffle(FXx(v.x,v.y),v.x,260,110);for(let q=0;q<4;q++)fumer('noire',v.x,v.y,{n:8,r:13-q*1.6,vy:-34-q*42,chaud:1.3,vie:1.2,etal:20},-6-q*14)}if(a<8)em('k',a<4?9:4,()=>fumer('noire',v.x,v.y+(alea2()-.5)*18,{r:6.5,vy:-44,chaud:.5,vie:1.1,etal:5},-16));for(const f of v.fus){const u=(a-f.d)/f.vol;if(u>0&&u<1)em('q'+f.d,14,()=>fumer('grise',v.x+(f.x-v.x)*u,v.y+(f.y-v.y)*u,{r:2.6,vie:.5},-14*(1-u)-Math.sin(u*PI)*f.h))}}
  else if(v.charge>=1||v.t>=0)em('e',v.t>=.5?16:4,()=>fumer(v.t>=.5?'terre':'echap',v.x-Math.sin(v.cap)*26,v.y+Math.cos(v.cap)*26,{r:3.6,vie:.6,vy:-8},-3))}};
/* ---------- la mine géante ---------- */
function cuvette(cx,cy,R){for(let y=cy-R-8|0;y<cy+R+8;y++)for(let x=cx-R-8|0;x<cx+R+8;x++){if(!inb(x,y))continue;const k=y*W+x,a=Math.atan2(y-cy,x-cx),q=Math.hypot(x-cx,y-cy)/(R*contour(a,1.3))+N[k]*.05;if(q>=1)continue;const m=(a,b)=>{const u=clamp((q-a)/(b-a),0,1);return u*u*(3-2*u)},ra=Math.sin(a*13+q*4)*.12*m(.3,.6)*(1-m(.8,1));H[k]=-2+1.15*m(.2,.5)+2.6*m(.55,.86)-1.3*m(.86,1)+ra+N[k]*.12;M[k]=q<.3+N[k]*.06?BRULE:BOUE}touche(cx-R-9|0,cy-R-9|0,cx+R+9|0,cy+R+9|0)}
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
NEUFS.mine={
 pose(v){v.x=v.x0;v.y=v.y0;vide(v.x,v.y,34);for(let i=1;i<8;i++)vide(v.x0+(v.mx-v.x0)*i/8,v.y0+(v.my-v.y0)*i/8,12);vide(v.mx,v.my,44);v.fil=[[v.x0+5,v.y0-27]];for(let i=1;i<13;i++){const u=i/12;v.fil.push([v.x0+5+(v.mx-v.x0-5)*u+Math.sin(u*9)*7*Math.sin(u*PI),v.y0-27+(v.my-v.y0+27)*u+Math.cos(u*7)*5*Math.sin(u*PI)])}},
 tick(v,dt){if(v.boum)for(let j=(v.my-90)>>2;j<=(v.my+90)>>2;j++)for(let i=(v.mx-90)>>2;i<=(v.mx+90)>>2;i++)if(j>=0)wat[j*CW+i]=0;   // un trou de craie, sec
  if(v.t<0)return;v.t+=dt;if(v.t>.95&&v.t<1.75)secousse=Math.max(secousse,1+(v.t-.95)*5);
  if(v.t>1.75&&!v.boum){v.boum=T;for(const q of defs)if(Math.hypot(q.x-v.mx,q.y-v.my)<v.R+95){q.trempe=4;q.poud=T}bombarder(v.mx,v.my,32);decor=decor.filter(d=>Math.hypot(d.x-v.mx,d.y-v.my)>66);cuvette(v.mx,v.my,62);
   for(const e of[...ennemis])if(!e.mort){const r=Math.hypot(e.x-v.mx,e.y-v.my);if(r<v.R){if(ENNEMIS[e.t].lourd&&!ENNEMIS[e.t].geant)toucher(e,1e5);else jeter(e,v.mx,v.my,130)}else if(r<v.R+70)e.sonne=Math.max(e.sonne||0,2)}secousse=12;S.boum(20,v.mx,v.my);eclairs.push({x:v.mx,y:v.my,r:260,t:.35});
   for(const t of arbres)if(!t.tombe&&Math.hypot(t.x-v.mx,t.y-v.my)<v.R+20)tomber(t,PI/3)}
  if(v.t>7){v.t=-1;v.passe=1}},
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
 fumee(v,em){if(v.boum&&!v.fb){v.fb=1;const X=FXx(v.mx,v.my);fuG.souffle(X,v.mx,340,150);for(let q=0;q<7;q++)fumer(q%2?'blanche':'terre',v.mx,v.my,{n:9,r:15-q*1.2,vy:-30-q*44,vie:1.5,etal:28-q*2},-6-q*16);fumer('noire',v.mx,v.my,{n:9,r:12,vy:-110,chaud:1.3,vie:.8,etal:22},-14);for(let i=0;i<30;i++){const s=i/29*2-1;fuG.emettre('terre',X+s*50,v.mx+8,{r:8,vx:s*130,vy:-6,vie:1,etal:8})}}
  if(v.boum&&T-v.boum<4)em('z',10,()=>fumer(alea2()<.5?'terre':'grise',v.mx,v.my+(alea2()-.5)*90,{r:7,vy:-14,vie:1.1,etal:14},-4));if(v.t>1&&!v.boum)em('y',30,()=>fumer('terre',v.mx,v.my+(alea2()-.5)*80,{r:3,vy:-20,vie:.4},-10-(v.t-1)*14))}};
/* ---------- le vent sur le feu ---------- */
NEUFS.vent={
 pose(v){const[x,y]=v.src;v.tas=[{x,y,i:0}];v.x=x;v.y=y;v.raf=0;v.bois=[[0,0],[-20,8],[17,11],[-9,-19],[10,-15],[-34,-6]].map(([a,b],i)=>({x:x+a,y:y+b,v:i%4,feu:30,brule:0}));vide(x,y,42);arbres.push(...v.bois);feuillage()},
 tick(v,dt){if(!v.passe)for(const t of v.bois)t.feu=30;v.raf+=((v.t>=0&&v.t<4.6?1:0)-v.raf)*Math.min(1,dt*3);if(v.t<0)return;if(!v.t||!v.plan)semer(v);v.t+=dt;
  for(const e of[...ennemis])if(!e.mort){const q=allume(e.x,e.y),c=ENNEMIS[e.t];if(q>=0&&q<1.7&&!c.geant){toucher(e,e.max*(c.lourd?.12:.6)*dt,1);e.ebloui=Math.max(e.ebloui||0,.4)}}
  for(const t of arbres)if(!t.feu&&!t.tombe){const q=allume(t.x,t.y);if(q>0&&q<.3)t.feu=6+alea()*5}
  for(const d of defs){let n=0;for(let a=0;a<8;a++){const q=allume(d.x+Math.cos(a*.785)*44,d.y+Math.sin(a*.785)*44);if(q>=0&&q<1.6)n++}if(n){d.trempe=.25;d.tousse=T;blesserDef(d,n*dt*1.2)}}
  if(v.t>9){v.t=-1;v.passe=1}},
 debout(v){if(!v.plan)return;const q=v.t>=0?v.t-.5:99;if(q>20)return;for(const b of v.brins){const a=q-b.t;if(a<0||a>b.d*1.3)continue;const X=PX(b.x,b.y),Y=PY(b.x,b.y);if(X<-20||X>vw+20||Y<-20||Y>vh+30)continue;const u=a/b.d/1.3,k=u<.12?1:u<.5?(b.g<.34?3:2):u<.8?1:0;empiler(Y,()=>{g.save();g.translate(X|0,Y|0);g.transform(1,0,-.95*v.raf,1,0,0);dessinerFeu(g,k,0,0,T*1.3,b.s);g.restore()})}},
 front(v){if(v.raf<.05)return;const cx=PX(v.x,v.y),cy=PY(v.x,v.y);
  for(let i=0;i<17;i++){const p=(T*(.75+hs(i,1)*.5)+hs(i,2))%1,x=cx-190+p*620,y=cy+(hs(i,3)-.5)*230+Math.sin(p*5+i)*9,l=(70+hs(i,4)*80)*Math.min(1,Math.min(p,1-p)*5)*v.raf;if(l<8)continue;const boucle=i%3===0;for(let s=0;s<l;s+=2){const k=s/l,w=k>.25&&k<.85?2:1,Y=y+Math.sin((x+s)*.03+i)*5;g.fillStyle='rgba(34,20,26,.45)';g.fillRect(x+s|0,Y+w|0,2,1);g.fillStyle=k<.2?'#c8b0a4':'#fff4e4';g.fillRect(x+s|0,Y|0,2,w)}if(boucle)for(let a=0;a<4.6;a+=.17){const r=9*(1-a*.13),X=x+l+Math.sin(a)*r,Y=y+Math.sin((x+l)*.03+i)*5-9+Math.cos(a)*r;g.fillStyle='#fff4e4';g.fillRect(X|0,Y|0,2,2)}}
  for(let i=0;i<44;i++){const p=(T*(.9+hs(i,1)*.7)+hs(i,2))%1,x=cx+p*(260+hs(i,4)*170),y=cy-10+(hs(i,3)-.5)*(60+p*210)-Math.sin(p*PI)*30;g.fillStyle=i%3?(p<.5?'#ffd060':'#ff7a22'):'#c8401c';const l=(3+hs(i,5)*6)*v.raf|0;g.fillRect(x|0,y|0,l,i%4?1:2)}},
 fumee(v,em){if(v.raf>.05)fuG.vent=[7+v.raf*150,0];if(v.t<.5||!v.brins)return;const q=v.t-.5,l=v.brins.filter(b=>q-b.t>.15&&q-b.t<1.5);if(l.length)em('b',Math.min(24,l.length*.4),()=>{const b=l[alea2()*l.length|0];fumer(alea2()<.6?'noire':'grise',b.x,b.y,{r:4.5+alea2()*3,vx:60,vy:-20,chaud:.4,vie:.8,etal:5},-14)})}};
