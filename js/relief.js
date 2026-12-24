'use strict';
// Construit un champ de bataille : relief (fondation), puis arbres, murs, décors (garnir).
let front='ardennes',plan={},haut=60;            // haut : limite nord du terrain disputé
let arbres=[],fils=[],decor=[],ponts=[],mission=missionLibre('ardennes');
// Zones réservées par la mission : ni arbre, ni épave, ni ruine
const reserve=(x,y,q)=>mission.type==='fort'?Math.abs(x-FX)<FL+14+q&&Math.abs(y-FY)<FH+14+q:mission.type==='convoi'?Math.abs(y-routeC(x))<12+q:mission.type==='ponts'?plan.ponts.some(p=>Math.abs(p-x)<20+q&&Math.abs(y-plan.eau(x))<60):false;
let frK='',frV=null;
const fr=()=>{const k=front+'|'+mission.id;if(k!==frK){frK=k;frV={...FRONTS[front],...(AMBIANCES[mission.id]||{})}}return frV},yTr=x=>YF+(Math.floor((x+56)/56)%2?14:0);
const pris=a=>a[alea()*a.length|0];
const meler=(a,b,k)=>{const c=n=>Math.round((a>>>n&255)*(1-k)+(b>>>n&255)*k);return(255<<24|c(16)<<16|c(8)<<8|c(0))|0};
function palette(id){front=id;const f=ATLAS.fronts[id],q=fr();ATLAS.matieres.forEach((m,i)=>{const r=m[1].map(hex);RAMP[i]=q.teinte?r.map(c=>meler(c,hex(q.teinte[0]),q.teinte[1])):r});RAMP[BOUE]=f[0].map(hex);RAMP[HERBE]=f[1].map(hex);for(const i in q.sols||{})RAMP[i]=q.sols[i].map(hex);(q.eau6||ATLAS.eau).forEach((c,i)=>EAU[i]=hex(c))}
const plaque=(x,y,w,h,z,mat)=>{for(let j=y|0;j<y+h;j++)for(let i=x|0;i<x+w;i++)if(inb(i,j)){H[j*W+i]=z+N[j*W+i]*.06;M[j*W+i]=mat}};
const bloc=(x,y,rx,ry,h)=>{for(let j=y-ry|0;j<=y+ry;j++)for(let i=x-rx|0;i<=x+rx;i++)if(inb(i,j)&&((i-x)/rx)**2+((j-y)/ry)**2<=1){H[j*W+i]=h;M[j*W+i]=PIERRE}};
function butte(x,y,rx,ry,h){for(let j=y-ry|0;j<=y+ry;j++)for(let i=x-rx|0;i<=x+rx;i++)if(inb(i,j)){const q=((i-x)/rx)**2+((j-y)/ry)**2;if(q<1)H[j*W+i]+=h*(1-q)*(1-q)*(1+N[j*W+i]*.3)}}
function maison(x,y,w,h,ruine=.6){const t=[[w/2+rnd(-6,6),h,9],[rnd(8,w-8),0,9]];for(let i=0;i<4;i++)if(rnd()<ruine){const c=alea()*4|0;t.push(c<2?[rnd(w),c?h:0,rnd(7,15)]:[c===2?0:w,rnd(h),rnd(7,14)])}mur(x|0,y|0,w|0,h|0,t);plan.murs.push([x,y,w,h])}
function route(px,demi,h,mat){for(let y=haut;y<BAS+4;y++){const c=px(y);for(let x=c-demi-3|0;x<=c+demi+3;x++){if(!inb(x,y))continue;const d=Math.abs(x-c),k=y*W+x;if(d<demi){H[k]=h+N[k]*.1;M[k]=mat(d,k)}else H[k]=Math.min(H[k],-.18)}}}
function riviere(yc,demi,prof,quai){for(let x=0;x<W;x++){const c=yc(x);for(let y=c-demi-6|0;y<c+demi+6;y++){if(!inb(x,y))continue;const d=Math.abs(y-c),k=y*W+x;
  if(d<demi){H[k]=-prof+(d/demi)**2*(quai?.1:.4);M[k]=BOUE}else if(quai&&d<demi+4){H[k]=.3;M[k]=PIERRE}else H[k]=quai?H[k]:Math.max(H[k]*.3,-1)+(d-demi)/6*.8-.55}}}
const remplir=(yc,demi,niv)=>{for(let x=0;x<W;x+=2)for(let y=yc(x)-demi|0;y<yc(x)+demi;y+=2){const c=cAt(x,y);if(ch[c]<niv-.05)wat[c]=niv-ch[c]}};
const champ=(x0,x1,y0,y1,a,amp)=>{for(let y=y0|0;y<y1;y++)for(let x=x0|0;x<x1;x++){if(!inb(x,y))continue;const k=y*W+x,s=Math.sin((x*Math.cos(a)+y*Math.sin(a))*.62);H[k]=N[k]*.14+s*amp;M[k]=s>.15?HERBE:BOUE}};
const LG=W/416;                                   // combien de fois le terrain est plus large que le champ de bataille
function trous(n,y0,y1,g=.22,rmax=18){for(let i=0;i<n*LG;i++){const R=rnd()<g?rnd(12,rmax):rnd(5,11);cratere(rnd(W),rnd(y0,y1),R,.42+R*.045)}}

// Ce que la mission ajoute au front
function ouvrages(id){const P=plan;ponts=[];
  if(mission.type==='ponts'){                    // une rivière large et profonde, trois ponts
    if(!P.demi)P.eau=x=>500+Math.sin(x/64+P.ph)*18;P.demi=23;P.ponts=id==='ypres'?[OX+74,OX+208,OX+342]:[OX+66+rnd(-12,12),OX+208+rnd(-20,20),OX+350+rnd(-12,12)];riviere(P.eau,23,1.7,id==='ypres');
    for(const x of P.ponts){const y=P.eau(x),d=36;for(let j=-d-14;j<=d+14;j++)for(let i=-12;i<12;i++){const k=(y+j|0)*W+(x+i|0);H[k]=Math.abs(j)<d?.36:Math.max(H[k],.2);M[k]=id==='ypres'?PIERRE:BOIS}ponts.push({x,y,demi:d,vif:1})}}
  if(mission.type==='convoi')for(let x=0;x<W;x++){const c=routeC(x);for(let y=c-14|0;y<c+14;y++){const d=Math.abs(y-c),k=y*W+x;if(d<9){H[k]=.12+N[k]*.05;M[k]=id==='passchendaele'||id==='dunes'?BOIS:d>7||N[k]>.1?GRAVATS:BOUE}else H[k]=H[k]*.4-.1}}
  if(mission.type==='fort')for(let y=FY-FH-22;y<FY+FH+22;y++)for(let x=FX-FL-22;x<FX+FL+22;x++){const dx=Math.abs(x-FX),dy=Math.abs(y-FY),k=y*W+x,e=Math.max(dx-FL,dy-FH),porte=dx<13||dy<13;
    if(e<-9){H[k]=.95+N[k]*.05;M[k]=GRAVATS}else if(e<0){if(porte){H[k]=.85;M[k]=GRAVATS}else{H[k]=1.9+N[k]*.1;M[k]=PIERRE}}else if(porte&&e<20){H[k]=.85-e*.04;M[k]=GRAVATS}else if(e<11&&!porte){H[k]=-.7+e*.03;M[k]=BOUE}}
}
function fondation(id){
  palette(id);const f=fr();if(f.trace)id=f.trace;bruit();nappe=f.eau[0];nappeMax=f.eau[1];wat.fill(0);mud.fill(f.glu>.4?.6:.15);vu.fill(-9);peur.fill(0);
  const ph=rnd(6),P=plan={trace:id,ph,route:()=>-999,eau:()=>-999,demi:0,murs:[],ponts:[]};
  const sinue=y=>W/2+Math.sin(y/130+ph)*92+Math.sin(y/47)*10;
  for(let k=0;k<W*HT;k++){H[k]=N[k]*f.relief;M[k]=N[(k+W*37+91)%(W*HT)]>f.herbe?HERBE:BOUE}
  const gravier=(d,k)=>N[k]>.12||d>7?GRAVATS:BOUE;
  if(id==='ardennes'){
    butte(OX+rnd(80,150),640,80,62,1.15);butte(OX+rnd(270,340),330,86,66,1.1);butte(70,420,80,60,1);butte(W-70,600,80,60,1);
    P.route=sinue;champ(-9,OX+150,570,660,.9,.16);champ(OX+270,W+9,690,770,.2,.16);route(sinue,8,.05,(d,k)=>N[k]>.1?BOUE:GRAVATS);
    P.eau=x=>498+Math.sin(x/58+ph)*22;P.demi=10;riviere(P.eau,10,1.3);
    maison(OX+rnd(250,300),590,56,38,.15);maison(OX+rnd(40,80),250,50,36,.15);maison(40,700,54,40,.15);maison(W-90,240,54,40,.15);trous(5,haut+40,BAS-30,.1);
  }
  if(id==='ypres'){
    P.eau=()=>520;P.demi=17;const rues=[-60,74,208,342,476].map(x=>x+OX);for(const x of rues){for(let y=haut+30;y<BAS;y++)for(let i=-14;i<14;i++){const k=y*W+x+i;H[k]=.08;M[k]=Math.abs(i)>11?PIERRE:N[k]>.2?GRAVATS:PIERRE}}
    for(const y of[250,390,680])plaque(0,y,W,22,.08,PIERRE);
    for(const y0 of[150,280,420,572,712])for(const[a,b]of[[-30,64],[104,200],[238,334],[370,466],[506,600],[640,W+30]]){const h=y0===420?70:y0===712?84:98;if(rnd()<.76)maison(a+rnd(0,4),y0+rnd(0,8),b-a-rnd(2,10),Math.min(h-14,rnd(44,86)),.9);else plaque(a+4,y0+3,b-a-8,h-14,.2,GRAVATS)}
    trous(56,haut+10,500,.25);trous(12,560,BAS-10,.2);riviere(P.eau,17,1.4,true);
    for(const x of rues){plaque(x-13,494,26,52,.32,PIERRE);P.ponts.push(x)}
  }
  if(id==='vosges'){
    for(let k=0;k<W*HT;k++){const y=k/W|0,s=Math.sin(y/58+N[k]*1.5+ph);H[k]+=s*.4+(s>.93?.35:0)}
    for(const[x,y]of[[90,650],[320,560],[190,380],[90,240],[340,230],[-60,560],[480,420],[-70,330],[490,680]])butte(OX+x+rnd(-20,20),y+rnd(-20,20),72,56,1.35);
    P.route=y=>W/2+Math.sin(y/74+ph)*118;route(P.route,7,0,(d,k)=>N[k]>0?GRAVATS:BOUE);trous(36,haut+10,BAS-10,.2);
    for(let i=0;i<13*LG;i++){const x=rnd(16,W-16),y=rnd(130,BAS-60);if(Math.abs(x-P.route(y))<26)continue;for(let q=0;q<4;q++)bloc(x+rnd(-14,14),y+rnd(-8,8),rnd(5,11),rnd(4,8),rnd(1.1,1.8))}
  }
  if(id==='somme'){
    P.route=sinue;champ(-9,OX+140,600,740,.3,.2);champ(OX+280,W+9,560,690,-.5,.2);champ(OX+20,OX+200,220,330,1.2,.18);champ(OX+300,W-40,180,280,.7,.18);route(sinue,9,.12,gravier);
    butte(OX+rnd(110,300),690,84,52,.95);for(let i=-2;i<7;i++)maison(OX+16+i*80+rnd(-8,8),440+rnd(-26,26),rnd(36,58),rnd(30,44),.8);
    trous(86,haut+10,BAS-10);{const x=rnd(X0+110,X1-110);cratere(x,325,50,1);cratere(x,325,50,.8);P.mine=[x,325]}
  }
  if(id==='verdun'){
    P.route=sinue;route(sinue,7,.05,()=>GRAVATS);butte(OX+rnd(90,320),660,96,64,1.2);trous(190,haut+10,BAS-8,.3);tranchee(560,12,64,false);tranchee(300,12,64,false);trous(40,280,600,.4);
    for(let i=0;i<7;i++)plaque(rnd(20,W-70),rnd(410,470),rnd(24,50),rnd(18,32),.15,GRAVATS);
  }
  if(id==='passchendaele'){
    trous(150,haut+10,BAS-10,.3);P.eau=x=>470+Math.sin(x/52+ph)*24;P.demi=13;butte(OX+rnd(80,140),660,64,48,.9);butte(OX+rnd(280,340),640,60,46,.9);riviere(P.eau,13,1.2);
    P.planches=[-1,0,1,2,3].map(i=>y=>OX+66+i*142+Math.sin(y/84+ph+i*2)*34+Math.sin(y/29+i)*7);
  }
  if(id==='lune'){                               // un plateau de landes, un ruisseau, des sapins en couronne autour du fortin
    for(let k=0;k<W*HT;k++){const y=k/W|0,s=Math.sin(y/70+N[k]*1.2+ph);H[k]+=s*.24}
    for(const[x,y]of[[90,700],[330,690],[60,330],[350,300],[-60,500],[480,560]])butte(OX+x+rnd(-20,20),y+rnd(-20,20),76,60,1.3);
    P.route=y=>W/2+Math.sin(y/96+ph)*70;route(P.route,6,0,(d,k)=>N[k]>.1?GRAVATS:BOUE);
    P.eau=x=>330+Math.sin(x/62+ph)*34;P.demi=12;riviere(P.eau,12,1.3);trous(14,haut+20,BAS-20,.15);
    for(const[x,y,r]of[[70,560,30],[W-80,420,34],[OX+350,760,24]])for(let j=-r;j<=r;j++)for(let i=-r-14;i<=r+14;i++){const q=(i/(r+14))**2+(j/r)**2;if(q<1&&inb(x+i,y+j))H[(y+j)*W+x+i]=-1.5*(1-q*q)-.2}
    for(let i=0;i<7*LG;i++){const x=rnd(16,W-16),y=rnd(130,BAS-60);if(Math.abs(x-P.route(y))<26||reserve(x,y,20))continue;for(let q=0;q<3;q++)bloc(x+rnd(-10,10),y+rnd(-7,7),rnd(4,8),rnd(3,6),rnd(1,1.6))}
  }
  if(id==='brasier'){
    P.route=sinue;route(sinue,8,.05,(d,k)=>N[k]>.05?BRULE:GRAVATS);butte(OX+rnd(90,320),700,96,60,1.1);butte(60,300,80,70,1);butte(W-70,520,80,70,1);trous(70,haut+10,BAS-10,.3);
    for(let k=0;k<W*HT;k++)if(M[k]===BOUE&&N[(k+W*91+37)%(W*HT)]>.16)M[k]=BRULE;
    for(let i=0;i<16*LG;i++){const x=rnd(30,W-50),y=rnd(140,BAS-60);if(!reserve(x,y,34))tronc(x,y,rnd(6),rnd(28,46),3,BRULE)}
  }
  if(id==='dunes'){                              // trois cordons de dunes percés de passes, des lagunes, la mer dans le dos
    for(let k=0;k<W*HT;k++){const y=k/W|0,x=k%W;H[k]+=Math.sin((y+x*.25+N[k]*16)*.42)*.07;M[k]=N[(k+W*37+91)%(W*HT)]>f.herbe?HERBE:BOUE}
    for(const[y0,h,q]of[[235,3,0],[395,3.2,2.1],[560,2.8,4.2],[715,1.7,1]])for(let x=0;x<W;x++){const c=y0+Math.sin(x/54+ph+q)*26,v=clamp(.62+Math.sin(x/37+q*2+ph)*.8,0,1)*h;for(let y=c-15|0;y<c+60;y++){const d=y-c,t=d<0?1+d/15:1-d/60;if(t>0){const k=y*W+x;H[k]+=v*(d<0?t:t*t*(3-2*t));if(t>.3&&v>1.1&&N[k]>.12)M[k]=HERBE}}}
    for(const[x,y,r]of[[OX+rnd(60,130),335,22],[OX+rnd(260,350),500,24],[40,500,30],[W-50,340,30]])for(let j=-r;j<=r;j++)for(let i=-r-20;i<=r+20;i++){const q=(i/(r+20))**2+(j/r)**2;if(q<1&&inb(x+i,y+j)){const k=(y+j|0)*W+(x+i|0);H[k]=Math.min(H[k],-1.35*(1-q*q)-.1);M[k]=BOUE}}
    trous(26,haut+20,BAS-20,.2);
  }
  ouvrages(id);
  const pf=f.pf||-1.05,par=f.pf?.75:.5;tranchee(YF,14,56,!f.uni14,pf,par);tranchee(24,10,56,!f.uni14,pf,par);
  if(id==='dunes')for(let y=0;y<YF;y++){const c=rive(y);for(let x=0;x<c+22;x++){const k=y*W+x,d=c-x;if(d<0)H[k]*=-d/22;else H[k]=-Math.min(1.75,d*.045);M[k]=BOUE}}
  if(id==='dunes')for(let x=0;x<W;x++){const c=YF+58+Math.sin(x/38+ph)*7+Math.sin(x/13)*2;for(let y=c-8|0;y<HT;y++){const k=y*W+x,d=y-c;H[k]=d<0?H[k]*(-d/8):-Math.min(1.75,d*.055);M[k]=BOUE}}
  if(P.planches)for(const p of P.planches)for(let y=52;y<BAS+16;y++){if(Math.sin(y*.031+p(0))>.95)continue;const c=p(y);for(let x=c-6|0;x<=c+6;x++){const k=y*W+x;if(inb(x,y)){H[k]=Math.max(H[k],.16);M[k]=BOIS}}}
  if(P.demi&&!P.ponts.length&&mission.type!=='ponts')for(const x of id==='passchendaele'||id==='lune'?[-10,150,300,440].slice(id==='lune'?0:4).map(x=>x):[-65,70,205,345,480].map(x=>x+OX)){const y=P.eau(x);for(let q=-5;q<=5;q+=2.5)tronc(x+q*2,y+21,-PI2+rnd(-.05,.05),42,2.6,ECORCE);P.ponts.push(x)}
  for(let i=0;i<(id==='ypres'?2:id==='dunes'?0:6)*LG;i++){const x=rnd(30,W-50),y=rnd(160,BAS-60);if(!reserve(x,y,30))tronc(x,y,rnd(6),34,3,rnd()<.35?BRULE:ECORCE)}
  moyennes(0,0,W-1,HT-1);for(let c=0;c<CW*CHh;c++)if(ch[c]<nappe+.08)wat[c]=nappe+.08-ch[c];
  if(P.demi)remplir(P.eau,P.demi,id==='ypres'?-.5:id==='passchendaele'?-.45:-.72);
  for(let i=0;i<8;i++)eauTick();sales.clear();
}
const LOURD={char:[14,20,1.7],canon:[9,9,1.2],charrette:[11,8,1.1],puits:[8,8,1],meule:[9,9,1.3],rocher:[10,8,1.6],barque:[9,20,1.1]};
const duree=(x,y,q)=>{for(let a=0;a<6.2;a+=.785)if(mAt(x+Math.cos(a)*q,y+Math.sin(a)*q)===PIERRE&&hAt(x+Math.cos(a)*q,y+Math.sin(a)*q)>.8)return true;return false};
function garnir(){
  const f=fr(),P=plan;arbres=[];decor=[];fils=[];
  const pose=(n,x,y,i=0)=>{const d={n,x,y,i};decor.push(d);return d};
  const libre=(x,y,q)=>!reserve(x,y,q)&&Math.abs(y-P.eau(x))>q+20&&Math.abs(x-P.route(y))>q+12&&!duree(x,y,q)&&!(P.planches||[]).some(p=>Math.abs(p(y)-x)<q+10)&&!decor.some(d=>Math.abs(d.x-x)<q+8&&Math.abs(d.y-y)<q+8);
  const place=q=>{for(let k=0;k<40;k++){const x=rnd(20,W-20),y=rnd(130,BAS-40);if(libre(x,y,q))return[x,y]}return null};
  for(const n in f.lourds)for(let i=0;i<Math.round(f.lourds[n]*LG);i++){const[rx,ry,h]=LOURD[n],q=place(rx+5);if(!q)continue;pose(n,q[0],q[1],alea()*3|0).lourd=1;bloc(q[0],q[1],rx,ry,h);touche(q[0]-rx,q[1]-ry,q[0]+rx,q[1]+ry)}
  if(front==='ypres'&&mission.type!=='convoi')for(const x of[-20,140,276,430].map(x=>x+OX)){pose('peniche',x,520).lourd=1;bloc(x,520,32,9,.9)}
  if(front==='verdun')for(const x of[90,330].map(x=>x+OX)){pose('tourelle',x,120).lourd=1;bloc(x,120,17,17,1.6)}
  const planter=(x,y)=>{if(!reserve(x,y,8)&&hAt(x,y)>-.45&&mAt(x,y)!==PIERRE&&mAt(x,y)!==BOIS&&Math.abs(x-P.route(y))>18&&Math.abs(y-P.eau(x))>20&&!duree(x,y,6)&&!P.murs.some(m=>x>m[0]-8&&y>m[1]-8&&x<m[0]+m[2]+8&&y<m[1]+m[3]+8)&&!arbres.some(t=>Math.abs(t.x-x)<17&&Math.abs(t.y-y)<17))arbres.push({x,y,v:alea()*4|0,feu:0,brule:0})};
  const bois=(x,y,r,n)=>{for(let i=0;i<n;i++){const a=rnd(6.3),d=Math.sqrt(rnd())*r;planter(clamp(x+Math.cos(a)*d,10,W-10),clamp(y+Math.sin(a)*d,100,BAS-26))}};
  if(front==='ardennes'){bois(OX+90,360,86,34);bois(OX+330,460,80,26);bois(OX+210,240,70,22);bois(OX+90,560,56,12);bois(OX+330,610,56,12);bois(50,300,80,28);bois(60,640,70,20);bois(W-50,380,86,30);bois(W-60,640,70,20)}
  else if(P.trace==='lune'){for(let i=0;i<150;i++){const a=rnd(6.283),d=rnd(96,190);planter(clamp(FX+Math.cos(a)*d*1.25,10,W-10),clamp(FY+Math.sin(a)*d*1.1,110,BAS-26))}bois(50,260,80,30);bois(W-50,300,80,30);bois(60,700,70,24);bois(W-60,680,70,24);bois(W/2,190,90,18)}
  else if(P.trace==='brasier'){for(let i=0;i<230;i++)planter(rnd(10,W-10),rnd(110,BAS-26));arbres=arbres.filter(t=>!reserve(t.x,t.y,26));incendie(13);for(let i=0;i<34;i++){const x=i%2?rnd(8,X0-6):rnd(X1+6,W-8);pose('feu',x,rnd(100,HT-20),i%6).foyer=1}}
  else if(P.trace==='dunes'){for(let i=0;i<18;i++)planter(i%3?(i%2?rnd(10,X0):rnd(X1,W-10)):rnd(X0+10,X1-10),rnd(140,BAS-50))}
  else if(front==='vosges'){bois(OX+80,420,76,24);bois(OX+330,390,70,22);bois(OX+210,590,60,14);bois(OX+210,190,80,18);bois(50,300,80,24);bois(60,640,70,20);bois(W-50,560,86,26);bois(W-60,240,70,18)}
  else for(let i=0;i<(front==='ypres'?7:15)*LG;i++)planter(rnd(12,W-12),rnd(130,BAS-50));
  for(const n in f.petits)for(let i=0;i<f.petits[n]*LG;i++){const x=rnd(8,W-8),y=rnd(70,HT-30);if(reserve(x,y,0)||mAt(x,y)===PIERRE&&hAt(x,y)>.8||eauAt(x,y)>.05||y>YF-12&&y<YF+26)continue;if(/coquelicot|touffe/.test(n)&&mAt(x,y)!==HERBE)continue;pose(n,x,y,alea()*8|0)}
  if(!f.uni14)for(let i=0;i<12*LG;i++){const x=rnd(20,W-20),y=rnd(120,BAS-60);if(!duree(x,y,2))pose(i%2?'casque':'fusil',x,y,alea()*2|0)}
  if(!f.uni14)for(let i=0;i<W/56;i++)pose('sacs',28+i*56,YF-13,i%2);
  for(let i=0;i<7;i++)pose('caisse',36+i*105,yTr(36+i*105)+4);if(P.trace==='dunes'){for(const[x,y,i]of[[90,YF+50,0],[OX+90,YF+52,1],[OX+330,YF+50,0],[W-80,YF+54,1],[OX+30,HT-34,1],[OX+240,HT-26,0]])pose('barque',x,y,i)}else{for(const x of[80,214,474,620])pose('tente',x,HT-34);pose('tonneau',W/2-10,HT-30);pose('tonneau',560,HT-34)}{const f=mission.type==='fort';if(f)pose('tourelle',FX,FY).anime=0;pose('drapeau',f?FX-2:W/2,f?FY-12:YF+34).anime=1;if(f)decor.find(d=>d.n==='tourelle'&&d.x===FX).fixe=1}
  heure=f.heure;meteo=f.meteos[0];tMeteo=rnd(50,70);neige=f.froid?.85:0;gel=neige>.42;const m=METEOS[meteo];pluieF=m.p||0;brume=m.b||0;flocons=m.f||0;feuillage();
}
// Le rivage de Nieuport : la mer ferme le côté du champ, puis passe derrière la tranchée
const rive=y=>{const t=clamp((YF-60-y)/130,0,1);return t*t*(3-2*t)*(X0+50)+(Math.sin(y/44+(plan.ph||0))*9+Math.sin(y/15)*2)*t-(1-t)*30};
// Le feu prend à n arbres du champ de bataille, plutôt du côté de l'ennemi
function incendie(n){const l=arbres.filter(t=>!t.feu&&!t.brule&&t.x>X0&&t.x<X1&&t.y<620);for(let i=0;i<n&&l.length;i++)l.splice(alea()*l.length|0,1)[0].feu=rnd(16,26)}
function feuillage(){feuil.fill(0);if(!fr().epais)return;const r=fr().arbre==='feuillu'?14:10;for(const t of arbres)if(!t.brule)for(let y=-r;y<=r;y+=4)for(let x=-r;x<=r;x+=4)if(x*x+y*y<r*r&&inb(t.x+x,t.y+y))feuil[cAt(t.x+x,t.y+y)]=1}
