'use strict';
// ESSAIS, hors du jeu, troisième série : le camion de munitions (Verdun), la mine géante (coquelicots), le vent sur le feu (casemates). Se charge après prochains.js, dont il reprend les outils.
EV_CARTE.voie={n:'camion',attente:16,pts:[[388,545],[362,520],[366,480],[392,440],[401,415],[388,372],[362,334],[326,292],[306,262],[318,228],[352,204]]};
EV_CARTE.coquelicots={n:'mine',attente:16,x0:426,y0:206,mx:478,my:124,R:92};
EV_CARTE.casemates={n:'vent',attente:16,souffle:1,vite:58,fin:2.5,src:[392,432]};
/* ---------- le camion de munitions ---------- */
NEUFS.camion={
 pose(v){[v.x,v.y]=v.pts[0];v.u=0;v.va=0;v.cap=0;v.fus=[];vide(v.x,v.y,36)},
 tick(v,dt){const L=v.pts,n=L.length-1;
  if(v.boum){const a=T-v.boum;for(const f of v.fus)if(!f.mort&&a>f.d+f.vol){f.mort=1;boum(f.x,f.y,11,38,false)}if(v.t>=0){v.t+=dt;if(v.t>9){v.t=-1;v.passe=1}}return}
  if(v.t<0)return;v.t+=dt;if(v.t<.55)return;v.va=Math.min(118,v.va+dt*105);v.u+=v.va*dt/(n*36);const p=surP(L,v.u),q=surP(L,Math.min(1,v.u+.03));if(v.u<.97){const a=Math.atan2(q[0]-p[0],-(q[1]-p[1]));v.cap=a}[v.x,v.y]=p;
  let gros=0;for(const e of[...ennemis])if(!e.mort){const r=Math.hypot(e.x-v.x,e.y-v.y);if(r<17&&!v.vus.has(e)&&!ENNEMIS[e.t].lourd)jeter(e,v.x,v.y+14,60);if(r<44)gros++}
  if(v.u>=1||v.u>.35&&(gros>=6||ennemis.some(e=>ENNEMIS[e.t].lourd&&!e.mort&&Math.hypot(e.x-v.x,e.y-v.y)<30))){v.boum=T;v.epave=(Math.round(v.cap/(PI/8))+32)%16;
   for(let i=0;i<4;i++)boum(v.x+(alea()-.5)*34,v.y+(alea()-.5)*44,i?17:30,i?90:260,true,1);for(const e of[...ennemis])if(!e.mort&&Math.hypot(e.x-v.x,e.y-v.y)<62)jeter(e,v.x,v.y,120);secousse=9;S.boum(18,v.x,v.y);
   for(let i=0;i<13;i++){const a=i*2.4+alea()*.6,r=60+alea()*85;v.fus.push({x:v.x+Math.cos(a)*r*.9,y:v.y+Math.sin(a)*r*1.25,d:.25+i*.2+alea()*.15,vol:.75+alea()*.4,h:60+alea()*70})}
   feux.push({x:v.x,y:v.y-8,t:22,s:1},{x:v.x+4,y:v.y+10,t:18,s:4})}},
 debout(v){if(v.boum){posN('epave',v.epave,v.x,v.y,0,0);const X=PX(v.x,v.y),Y=PY(v.x,v.y),a=T-v.boum;if(a<8)empiler(Y+1,()=>{dessinerFeu(g,a<4?4:a<6?3:2,X-6,Y-8,T,2);dessinerFeu(g,a<5?3:2,X+11,Y-3,T+.2,5)});return}
  const f=(Math.round(v.cap/(PI/8))+32)%16,tr=v.t>=0&&(T*20&1)?-1:0;posN('camion',f,v.x,v.y,v.charge>=1||v.t>=0?tr:0,2);
  if(v.t>=0&&v.t<1.5){const u=v.t/1.5,X=PX(v.x,v.y)*0+PX(v.pts[0][0],v.pts[0][1])-14-u*46,Y=PY(v.pts[0][0],0)+16+u*8;empiler(Y,()=>{const s=T*12&1,h=u<.22?Math.sin(u/.22*PI)*14:0;g.fillStyle='#22141a';g.fillRect(X-4|0,Y-17-h|0,9,15);g.fillStyle='#5f84bc';g.fillRect(X-3|0,Y-11-h|0,7,6);g.fillStyle='#f0c090';g.fillRect(X-2|0,Y-14-h|0,5,3);g.fillStyle='#7a90b0';g.fillRect(X-3|0,Y-16-h|0,7,2);g.fillStyle='#3a5a94';g.fillRect(X-3+s*2|0,Y-5-h|0,2,4);g.fillRect(X+2-s*2|0,Y-5-h|0,2,4)})}},
 front(v){if(!v.boum)return;const a=T-v.boum;if(a<.12){g.fillStyle='rgba(255,246,210,.75)';disque_(PX(v.x,v.y)|0,PY(v.x,v.y)-12|0,70)}
  for(const f of v.fus){const u=(a-f.d)/f.vol;if(u<0||u>1)continue;const pt=u=>[PX(v.x,v.y)+(PX(f.x,f.y)-PX(v.x,v.y))*u,PY(v.x,v.y)-14+(PY(f.x,f.y)-PY(v.x,v.y)+14)*u-Math.sin(u*PI)*f.h];for(let i=9;i>0;i--){const w=u-i*.022;if(w<0)continue;const[x,y]=pt(w);g.fillStyle=i<3?'#fff2b8':i<6?'#ffb040':'#c84a20';const r=i<3?4:i<6?3:2;g.fillRect(x-r/2|0,y-r/2|0,r,r)}const[x,y]=pt(u),[x2,y2]=pt(u+.02);g.save();g.translate(x|0,y|0);g.rotate(Math.round(Math.atan2(y2-y,x2-x)*4)/4);g.fillStyle='#22141a';g.fillRect(-6,-3,13,6);g.fillStyle='#e8b040';g.fillRect(-5,-2,7,4);g.fillStyle='#e8402c';g.fillRect(2,-2,4,4);g.restore()}},
 fumee(v,em){if(v.boum){const a=T-v.boum;if(!v.fb){v.fb=1;fuG.souffle(FXx(v.x,v.y),v.x,260,110);for(let q=0;q<4;q++)fumer('noire',v.x,v.y,{n:8,r:13-q*1.6,vy:-34-q*42,chaud:1.3,vie:1.2,etal:20},-6-q*14)}if(a<8)em('k',a<4?9:4,()=>fumer('noire',v.x,v.y+(alea2()-.5)*18,{r:6.5,vy:-44,chaud:.5,vie:1.1,etal:5},-16));for(const f of v.fus){const u=(a-f.d)/f.vol;if(u>0&&u<1)em('q'+f.d,14,()=>fumer('grise',v.x+(f.x-v.x)*u,v.y+(f.y-v.y)*u,{r:2.6,vie:.5},-14*(1-u)-Math.sin(u*PI)*f.h))}}
  else if(v.charge>=1||v.t>=0)em('e',v.t>=.5?16:4,()=>fumer(v.t>=.5?'terre':'echap',v.x-Math.sin(v.cap)*26,v.y+Math.cos(v.cap)*26,{r:3.6,vie:.6,vy:-8},-3))}};
/* ---------- la mine géante ---------- */
function cuvette(cx,cy,R){for(let y=cy-R-8|0;y<cy+R+8;y++)for(let x=cx-R-8|0;x<cx+R+8;x++){if(!inb(x,y))continue;const k=y*W+x,a=Math.atan2(y-cy,x-cx),q=Math.hypot(x-cx,y-cy)/(R*contour(a,1.3))+N[k]*.05;if(q>=1)continue;const m=(a,b)=>{const u=clamp((q-a)/(b-a),0,1);return u*u*(3-2*u)},ra=Math.sin(a*13+q*4)*.12*m(.3,.6)*(1-m(.8,1));H[k]=-2+1.15*m(.2,.5)+2.6*m(.55,.86)-1.3*m(.86,1)+ra+N[k]*.12;M[k]=q<.3+N[k]*.06?BRULE:BOUE}touche(cx-R-9|0,cy-R-9|0,cx+R+9|0,cy+R+9|0)}
NEUFS.mine={
 pose(v){v.x=v.x0;v.y=v.y0;vide(v.x,v.y,24);vide(v.mx,v.my,44);v.fil=[[v.x0,v.y0]];for(let i=1;i<13;i++){const u=i/12;v.fil.push([v.x0+(v.mx-v.x0)*u+Math.sin(u*9)*7*Math.sin(u*PI),v.y0+(v.my-v.y0)*u+Math.cos(u*7)*5*Math.sin(u*PI)])}},
 tick(v,dt){if(v.boum)for(let j=(v.my-90)>>2;j<=(v.my+90)>>2;j++)for(let i=(v.mx-90)>>2;i<=(v.mx+90)>>2;i++)if(j>=0)wat[j*CW+i]=0;   // un trou de craie, sec
  if(v.t<0)return;v.t+=dt;if(v.t>.95&&v.t<1.75)secousse=Math.max(secousse,1+(v.t-.95)*5);
  if(v.t>1.75&&!v.boum){v.boum=T;for(const q of defs)if(Math.hypot(q.x-v.mx,q.y-v.my)<v.R+95){q.trempe=4;q.poud=T}bombarder(v.mx,v.my,32);decor=decor.filter(d=>Math.hypot(d.x-v.mx,d.y-v.my)>66);cuvette(v.mx,v.my,62);
   for(const e of[...ennemis])if(!e.mort){const r=Math.hypot(e.x-v.mx,e.y-v.my);if(r<v.R){if(ENNEMIS[e.t].lourd&&!ENNEMIS[e.t].geant)toucher(e,1e5);else jeter(e,v.mx,v.my,130)}else if(r<v.R+70)e.sonne=Math.max(e.sonne||0,2)}secousse=12;S.boum(20,v.mx,v.my);eclairs.push({x:v.mx,y:v.my,r:260,t:.35});
   for(const t of arbres)if(!t.tombe&&Math.hypot(t.x-v.mx,t.y-v.my)<v.R+20)tomber(t,PI/3)}
  if(v.t>7){v.t=-1;v.passe=1}},
 sol(v){const u=v.t<0?-1:v.t/.95;for(let i=0;i<v.fil.length-1;i++){const[a,b]=v.fil[i],[c,d]=v.fil[i+1];if(v.boum&&i>6)break;for(let q=0;q<1;q+=.09){g.fillStyle=u>(i+q)/12?'#4a4038':'#22141a';g.fillRect(PX(0,b+(d-b)*q)|0,PY(a+(c-a)*q,0)|0,2,2)}}
  if(u>=0&&u<1){const[x,y]=surP(v.fil,u),X=PX(x,y),Y=PY(x,y);for(let i=0;i<11;i++){const a=hs(i,T*30|0)*6.28,r=hs(i+9,T*30|0)*11;g.fillStyle=['#fffbe0','#ffd860','#ff8a2a'][i%3];g.fillRect(X+Math.cos(a)*r|0,Y+Math.sin(a)*r*.8|0,i<4?4:2,i<4?4:2)}}},
 debout(v){const b=v.t>=0||v.passe;posN('detonateur',b?1:0,v.x0,v.y0,!b&&v.charge>=1&&Math.sin(T*5)>.4?-1:0,2);if(!v.boum){const g_=v.t>1.05?1:0;posN('terrier',g_,v.mx,v.my,g_?-Math.max(0,v.t-1.05)*10:0,g_?18:-6,1,g_&&(T*30&1)?1:0)}
  if(!v.boum)return;const a=T-v.boum;if(a>3.2)return;const X=PX(v.mx,v.my),Y=PY(v.mx,v.my);
  empiler(Y+10,()=>{const u=a/2.3;if(u<1)for(let i=0;i<26;i++){const s=i/25*2-1,H=(.72+hs(i,1)*.4)*(1-Math.abs(s)**1.5*.66)*215*Math.sin(Math.min(1,u*1.05+.1)*PI);if(H<5)continue;for(let q=H*.12;q<H;q+=3){const k=q/H,w=(1-k)*6*(1-u*.6)+1.5,x=X+s*(26+k*k*78+u*18)+hs(q|0,i)*2.4,c=hs(q|0,i+40)*5|0;if(hs(i,q|0)<k*.5)continue;g.fillStyle='#22141a';g.fillRect(x-w/2-1|0,Y-q-5|0,w+2|0,5);g.fillStyle=k<.28&&u<.35?['#fff2b8','#ffb83c','#f0662a'][c%3]:c<2?'#f0e4c4':c<3?'#c8b48c':c<4?'#7e6250':'#55402f';g.fillRect(x-w/2|0,Y-q-4|0,w|0,4)}}
   for(let i=0;i<46;i++){const s=hs(i,3)*2-1,vz=150+hs(i,5)*230,d=hs(i,8)*.25,q=a-d;if(q<0)continue;const z=vz*q-150*q*q;if(z<0)continue;const r=3+hs(i,4)*7|0,x=X+s*q*(60+hs(i,6)*70),y=Y+(hs(i,7)-.4)*50*q-z;g.fillStyle='#22141a';g.fillRect(x-1|0,y-1|0,r+2,r+1);g.fillStyle=i%3?'#7e6250':'#f0e4c4';g.fillRect(x|0,y|0,r,r-1);g.fillStyle=i%3?'#a08068':'#fffbe8';g.fillRect(x|0,y|0,r-1,1);if(i%4===0){g.fillStyle='#62963a';g.fillRect(x|0,y-1|0,r,2)}}})},
 front(v){if(v.boum&&T-v.boum<.1){g.fillStyle='rgba(255,250,226,.8)';disque_(PX(v.mx,v.my)|0,PY(v.mx,v.my)-10|0,90)}
  for(const d of defs)if(d.poud&&T-d.poud<4)for(let i=0;i<4;i++){const k=(T*.8+i/4)%1;g.fillStyle='#8a7858';g.fillRect(PX(d.x,d.y)-12+i*8|0,PY(d.x,d.y)-30+k*22|0,3,3);g.fillStyle='#f0e4c4';g.fillRect(PX(d.x,d.y)-12+i*8|0,PY(d.x,d.y)-30+k*22|0,2,2)}},
 fumee(v,em){if(v.boum&&!v.fb){v.fb=1;const X=FXx(v.mx,v.my);fuG.souffle(X,v.mx,340,150);for(let q=0;q<7;q++)fumer(q%2?'blanche':'terre',v.mx,v.my,{n:9,r:15-q*1.2,vy:-30-q*44,vie:1.5,etal:28-q*2},-6-q*16);fumer('noire',v.mx,v.my,{n:9,r:12,vy:-110,chaud:1.3,vie:.8,etal:22},-14);for(let i=0;i<30;i++){const s=i/29*2-1;fuG.emettre('terre',X+s*50,v.mx+8,{r:8,vx:s*130,vy:-6,vie:1,etal:8})}}
  if(v.boum&&T-v.boum<4)em('z',10,()=>fumer(alea2()<.5?'terre':'grise',v.mx,v.my+(alea2()-.5)*90,{r:7,vy:-14,vie:1.1,etal:14},-4));if(v.t>1&&!v.boum)em('y',30,()=>fumer('terre',v.mx,v.my+(alea2()-.5)*80,{r:4,vy:-26,vie:.5},-10))}};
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
