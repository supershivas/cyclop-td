'use strict';
// Construit un champ de bataille : relief (fondation), puis arbres, murs, décors (garnir).
let front='ardennes',plan={},haut=60;            // haut : limite nord du terrain disputé
let arbres=[],decor=[],ponts=[],mission=missionLibre('ardennes');
// Zones réservées par la mission : ni arbre, ni épave, ni ruine
// La distance à la route s'arrête à DV : une marge plus grande réservait tout le terrain, et la forêt en feu n'avait plus un arbre
const reserve=(x,y,q)=>voies&&(surRoute(x,y)<Math.min(DV-1,LARGE+4+q)||voies.places.some(p=>Math.hypot(p.x-x,p.y-y)<22+q))||(mission.type==='fort'?Math.abs(x-FX)<FL+14+q&&Math.abs(y-FY)<FH+14+q:mission.type==='convoi'?Math.abs(y-routeC(x))<12+q:mission.type==='ponts'?plan.ponts.some(p=>Math.abs(p-x)<20+q&&Math.abs(y-plan.eau(x))<60):false);
let frK='',frV=null;
const fr=()=>{const k=front+'|'+mission.id;if(k!==frK){frK=k;frV={...FRONTS[front],...(AMBIANCES[mission.id]||{})}}return frV},yTr=x=>YF+(Math.floor((x+56)/56)%2?14:0);
const pris=a=>a[alea()*a.length|0];
const meler=(a,b,k)=>{const c=n=>Math.round((a>>>n&255)*(1-k)+(b>>>n&255)*k);return(255<<24|c(16)<<16|c(8)<<8|c(0))|0};
// La terre des emplacements : elle doit trancher sur le sol de chaque mission, sans avoir l'air d'un bouton
const TERRES={foncee:['#170c07','#23140c','#321e13','#432a1b','#573926','#6d4b34','#866246'],brune:['#2c170c','#412513','#58351b','#714725','#8b5b31','#a57242','#c08d58'],claire:['#4a3420','#66492d','#83603c','#a07a4f','#ba9566','#d0b083','#e4cba4'],nuit:['#2b1e18','#3f2d22','#563f2f','#6e523d','#876850','#a08066','#b99a80']};
function palette(id){front=id;const f=ATLAS.fronts[id],q=fr();ATLAS.matieres.forEach((m,i)=>{const r=m[1].map(hex);RAMP[i]=q.teinte?r.map(c=>meler(c,hex(q.teinte[0]),q.teinte[1])):r});RAMP[BOUE]=f[0].map(hex);RAMP[HERBE]=f[1].map(hex);for(const i in q.sols||{})RAMP[i]=q.sols[i].map(hex);RAMP[TERRE]=TERRES[q.terre||'brune'].map(hex);(q.eau6||ATLAS.eau).forEach((c,i)=>EAU[i]=hex(c))}
const plaque=(x,y,w,h,z,mat)=>{for(let j=y|0;j<y+h;j++)for(let i=x|0;i<x+w;i++)if(inb(i,j)){H[j*W+i]=z+N[j*W+i]*.06;M[j*W+i]=mat}};
const bloc=(x,y,rx,ry,h)=>{for(let j=y-ry|0;j<=y+ry;j++)for(let i=x-rx|0;i<=x+rx;i++)if(inb(i,j)&&((i-x)/rx)**2+((j-y)/ry)**2<=1){H[j*W+i]=h;M[j*W+i]=PIERRE}};
// Une maison ne se bâtit pas sur la route : on trace les routes avant le village
function encombre(x,y,w,h){if(!voies&&VOIES[mission.id])preparerVoies();if(!voies||voies.sol==='rue')return false;for(let j=-4;j<=h+4;j+=4)for(let i=-4;i<=w+4;i+=4)if(surRoute(x+i,y+j)<LARGE+8||voies.places.some(p=>Math.hypot(p.x-x-i,p.y-y-j)<26))return true;return false}
function butte(x,y,rx,ry,h){for(let j=y-ry|0;j<=y+ry;j++)for(let i=x-rx|0;i<=x+rx;i++)if(inb(i,j)){const q=((i-x)/rx)**2+((j-y)/ry)**2;if(q<1)H[j*W+i]+=h*(1-q)*(1-q)*(1+N[j*W+i]*.3)}}
function maison(x,y,w,h,ruine=.6){if(encombre(x,y,w,h))return;const t=[[w/2+rnd(-6,6),h,9],[rnd(8,w-8),0,9]];for(let i=0;i<4;i++)if(rnd()<ruine){const c=alea()*4|0;t.push(c<2?[rnd(w),c?h:0,rnd(7,15)]:[c===2?0:w,rnd(h),rnd(7,14)])}mur(x|0,y|0,w|0,h|0,t);plan.murs.push([x,y,w,h])}
function route(px,demi,h,mat){if(VOIES[mission.id])return;for(let y=haut;y<BAS+4;y++){const c=px(y);for(let x=c-demi-3|0;x<=c+demi+3;x++){if(!inb(x,y))continue;const d=Math.abs(x-c),k=y*W+x;if(d<demi){H[k]=h+N[k]*.1;M[k]=mat(d,k)}else H[k]=Math.min(H[k],-.18)}}}
function riviere(yc,demi,prof,quai){for(let x=0;x<W;x++){const c=yc(x);for(let y=c-demi-6|0;y<c+demi+6;y++){if(!inb(x,y))continue;const d=Math.abs(y-c),k=y*W+x;
  if(d<demi){H[k]=-prof+(d/demi)**2*(quai?.1:.4);M[k]=BOUE}else if(quai&&d<demi+4){H[k]=.3;M[k]=PIERRE}else H[k]=quai?H[k]:Math.max(H[k]*.3,-1)+(d-demi)/6*.8-.55}}}
const remplir=(yc,demi,niv)=>{for(let x=0;x<W;x+=2)for(let y=yc(x)-demi|0;y<yc(x)+demi;y+=2){const c=cAt(x,y);if(ch[c]<niv-.05)wat[c]=niv-ch[c]}};
const champ=(x0,x1,y0,y1,a,amp)=>{for(let y=y0|0;y<y1;y++)for(let x=x0|0;x<x1;x++){if(!inb(x,y))continue;const k=y*W+x,s=Math.sin((x*Math.cos(a)+y*Math.sin(a))*.62);H[k]=N[k]*.14+s*amp;M[k]=s>.15?HERBE:BOUE}};
// Un vrai champ : un labour à sillons droits dans la terre, un talus d'herbe autour, et ce qui y pousse (garnir). Ni arbre ni meule dedans.
// En 0.23.0, une trame verte et brune en biais, avec des arbres au milieu : Jérôme y voyait une zone interdite.
function culture(x0,y0,l,h,g){plan.champs.push({x:x0,y:y0,l,h,g});for(let y=y0-7;y<y0+h+7;y++)for(let x=x0-7;x<x0+l+7;x++){if(!inb(x,y))continue;const k=y*W+x,e=Math.min(x-x0,x0+l-x,y-y0,y0+h-y)+N[k]*4;if(e<-5)continue;
  if(e<3){M[k]=HERBE;H[k]+=.22*(1-Math.abs(e+1)/5)}else{M[k]=BOUE;H[k]=H[k]*.35+((x-x0)%8<4?.1:-.06)+N[k]*.05}}}
const FOURS_X=[OX+68,OX+208,OX+348];               // les trois fourneaux de l'usine
const LG=W/416;                                   // combien de fois le terrain est plus large que le champ de bataille
function trous(n,y0,y1,g=.22,rmax=18){for(let i=0;i<n*LG;i++){const R=rnd()<g?rnd(12,rmax):rnd(5,11);cratere(rnd(W),rnd(y0,y1),R,.42+R*.045)}}

// Ce que la mission ajoute au front
function ouvrages(id){const P=plan;ponts=[];
  if(mission.type==='ponts'){                    // une rivière large et profonde, trois ponts
    if(!P.demi)P.eau=x=>500+Math.sin(x/64+P.ph)*18;P.demi=23;P.ponts=id==='ypres'?[OX+74,OX+208,OX+342]:[OX+66+rnd(-12,12),OX+208+rnd(-20,20),OX+350+rnd(-12,12)];if(VOIES[mission.id]){if(!voies)preparerVoies();P.ponts=voies.passages}riviere(P.eau,23,1.7,id==='ypres');
    for(const x of P.ponts){const y=P.eau(x),d=36;for(let j=-d-14;j<=d+14;j++)for(let i=-12;i<12;i++){const k=(y+j|0)*W+(x+i|0);H[k]=Math.abs(j)<d?.36:Math.max(H[k],.2);M[k]=id==='ypres'?PIERRE:BOIS}ponts.push({x,y,demi:d,vif:1})}}
  if(mission.type==='convoi')for(let x=0;x<W;x++){const c=routeC(x);for(let y=c-14|0;y<c+14;y++){const d=Math.abs(y-c),k=y*W+x;if(d<9){H[k]=.12+N[k]*.05;M[k]=id==='passchendaele'||id==='dunes'?BOIS:d>7||N[k]>.1?GRAVATS:BOUE}else H[k]=H[k]*.4-.1}}
  if(mission.type==='fort')for(let y=FY-FH-22;y<FY+FH+22;y++)for(let x=FX-FL-22;x<FX+FL+22;x++){const dx=Math.abs(x-FX),dy=Math.abs(y-FY),k=y*W+x,e=Math.max(dx-FL,dy-FH),porte=dx<13||dy<13;
    if(e<-9){H[k]=.95+N[k]*.05;M[k]=GRAVATS}else if(e<0){if(porte){H[k]=.85;M[k]=GRAVATS}else{H[k]=1.9+N[k]*.1;M[k]=PIERRE}}else if(porte&&e<20){H[k]=.85-e*.04;M[k]=GRAVATS}else if(e<11&&!porte){H[k]=-.7+e*.03;M[k]=BOUE}}
}
// La route et ses ronds, posés sur le terrain fini : la terre s'aplanit, rien n'encombre le passage
// Les routes, puis les emplacements : la rivière et la route des camions changent avec la graine, chaque emplacement glisse donc jusqu'à la place libre la plus proche
function preparerVoies(){voies=tracerVoies(mission.id,plan);mesurerVoies();if(!voies)return;const P=plan,mis=[],bon=(x,y)=>x>=X0+(mission.type==='fort'?52:22)&&x<=X1-(mission.type==='fort'?52:22)&&y>=196&&y<=YF-34&&surRoute(x,y)>=27&&Math.abs(y-P.eau(x))>P.demi+27&&!(mission.type==='convoi'&&Math.abs(y-routeC(x))<34)&&!(mission.type==='fort'&&Math.abs(x-FX)<FL+30&&Math.abs(y-FY)<FH+30)&&!mis.some(p=>Math.hypot(p.x-x,p.y-y)<52);
  for(const p of voies.places){let b=null;for(let r=0;r<=64&&!b;r+=4)for(let a=0;a<(r?16:1);a++){const x=Math.round(p.x+Math.cos(a*.3927)*r),y=Math.round(p.y+Math.sin(a*.3927)*r);if(bon(x,y)){b={x,y,g:p.g};break}}if(b)mis.push(b)}
  voies.places=mis}
function poserVoies(){const P=plan;if(!voies)preparerVoies();if(!voies)return;P.route=()=>-999;const rue=voies.sol==='rue';if(!rue){P.planches=null;P.ponts=voies.passages}const v=voies,pave=front==='ypres',col=new Float32Array(W*HT);
  const fort_=(x,y)=>mission.type==='fort'&&Math.abs(x-FX)<FL+20&&Math.abs(y-FY)<FH+20,pont_=(x,y)=>ponts.some(p=>Math.abs(p.x-x)<14&&Math.abs(p.y-y)<p.demi+14),haut_=(x,y)=>{let s=0,n=0;for(let j=-16;j<=16;j+=8)for(let i=-16;i<=16;i+=8)if(inb(x+i|0,y+j|0)){s+=H[(y+j|0)*W+(x+i|0)];n++}return n?s/n:0};
  col.fill(-9);if(!rue)for(const l of[...v.routes,...v.liens]){const p=pointsDe(l),z=p.map(([x,y])=>clamp(haut_(x,y),.12,.9)),m=z.map((_,i)=>{let s=0,n=0;for(let k=-5;k<=5;k++)if(z[i+k]!==undefined){s+=z[i+k];n++}return s/n});
    p.forEach(([x,y],i)=>{const C=col,w=W,h=HT,z=m[i];for(let j=-20;j<=20;j++)for(let k=-20;k<=20;k++){const a=x+k|0,b=y+j|0;if(a>=0&&b>=0&&a<w&&b<h&&k*k+j*j<400&&C[b*w+a]<-8)C[b*w+a]=z}})}
  const D=dV;for(let y=0,k=-1;y<HT&&!rue;y++)for(let x=0;x<W;x++){k++;if(D[k]>20)continue;const d=D[k]+N[k]*2.4;if(d>16||fort_(x,y)||pont_(x,y)||col[k]<-8)continue;const z=col[k];if(d<LARGE){const e=D[k]+N[k]*.8,orn=e>3.6&&e<6.6;   // un lit continu, deux ornières nettes, un filet d'herbe au milieu, un bord qui prend la lumière
      const pre=M[k]===HERBE&&e<1.9&&N[k]>.02;H[k]=z+N[k]*.04+(orn?-.1:0)+(d>LARGE-2?.09:0);M[k]=v.sol==='planches'?BOIS:pre?HERBE:orn&&v.sol!=='neige'?BOUE:GRAVATS}else H[k]=H[k]+(z-H[k])*(16-d)/4}
  if(!rue&&mission.type!=='ponts'&&P.demi)for(const x of v.passages){const y=P.eau(x),d=P.demi+15;for(let j=-d;j<=d;j++)for(let i=-12;i<12;i++){const k=(y+j|0)*W+(x+i|0);H[k]=.34;M[k]=BOIS}}   // une passerelle, là où la route passe l'eau et nulle part ailleurs
  // Les emplacements : une terre piétinée qui se défait dans le sol par plaques et par miettes, et une croix ouverte à la bêche.
  // Demandes de Jérôme : aucun bord net, on doit croire à un vrai travail à la pelle. La butte se voit à son relief, le creux à son ombre.
  for(const p of v.places){const z=rue?.2:clamp(haut_(p.x,p.y),.12,.9),h=p.g==='butte'?z+1:p.g==='creux'?z-.42:z-.1,R=p.g==='butte'?36:32,a0=p.x*.7+p.y,al=(i,j)=>{const q=Math.sin(i*12.9898+j*78.233+a0)*43758.5453;return q-Math.floor(q)},beche=coupsDeBeche(a0);
    for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const x=p.x+i|0,y=p.y+j|0;if(!inb(x,y)||surRoute(x,y)<LARGE+1)continue;const k=y*W+x,a=Math.atan2(j,i),l=Math.hypot(i,j)*(1+Math.sin(a*2+a0)*.1+Math.sin(a*3+a0*2)*.09+Math.sin(a*7+a0*3)*.05)+N[k]*9;if(l>R)continue;
      const t=l<13?1:Math.max(0,(R-l)/(R-13)),u=t*t*(3-2*t),g=al(x>>1,y>>1)*.62+al(x,y)*.38;H[k]+=(h-H[k])*u+(l<17?N[k]*.12+(al(x>>1,y>>1)-.5)*.07:0);   // de petites mottes, jamais un aplat
      if(u>.2+g*.75)M[k]=TERRE;else if(M[k]!==PIERRE&&u>.02+g*.62)M[k]=BOUE;
      const b=beche(i,j);if(b<0){H[k]+=b;M[k]=TERRE}else if(b>0&&l<24){H[k]+=b;M[k]=TERRE}}}}
// La croix : deux tranchées de quelques coups de bêche. Chacun a sa largeur et sa profondeur, et la terre retournée fait des mottes d'un seul côté.
function coupsDeBeche(s){const al=n=>{const q=Math.sin(n*127.1+s*3.7)*43758.5453;return q-Math.floor(q)},l=[],mottes=[];
  for(const d of[0,1]){const a=(d?-1:1)*PI/4+(al(d+1)-.5)*.3,c=Math.cos(a),n=Math.sin(a);for(let k=-3;k<=3;k++){const e=al(k+d*9+20),t=k*3.7+(e-.5)*.8,o=(al(k+d*9+40)-.5)*1.1;l.push({x:c*t-n*o,y:n*t+c*o,c,n,w:2+e*.8,p:.62+al(k+d*9+60)*.25});if(al(k+d*9+80)>.3){const q=(d?-1:1)*(4.3+e*1.3);mottes.push([c*t-n*q,n*t+c*q,1+al(k+d*9+99)*.9])}}}
  return(i,j)=>{let b=0;for(const q of l){const u=(i-q.x)*q.c+(j-q.y)*q.n,v=-(i-q.x)*q.n+(j-q.y)*q.c;if(Math.abs(u)<2.1&&Math.abs(v)<q.w)b=Math.min(b,-q.p*(1-.45*(u+2)/4))}if(b)return b;for(const[x,y,r]of mottes){const e=Math.hypot(i-x,j-y);if(e<r)b=Math.max(b,.34*(1-e/r*.6))}return b}}
function fondation(id){voies=null;trous_=[];troue.fill(0);
  palette(id);const f=fr();if(f.trace)id=f.trace;bruit();nappe=f.eau[0];nappeMax=f.eau[1];wat.fill(0);mud.fill(f.glu>.4?.6:.15);vu.fill(-9);peur.fill(0);
  const ph=rnd(6),P=plan={trace:id,ph,route:()=>-999,eau:()=>-999,demi:0,murs:[],ponts:[],champs:[]};if(mission.type==='ponts')P.eau=x=>500+Math.sin(x/64+ph)*18;   // connue avant les maisons, pour y tracer les routes
  const sinue=y=>W/2+Math.sin(y/130+ph)*92+Math.sin(y/47)*10;
  for(let k=0;k<W*HT;k++){H[k]=N[k]*f.relief;M[k]=N[(k+W*37+91)%(W*HT)]>f.herbe?HERBE:BOUE}
  const gravier=(d,k)=>N[k]>.12||d>7?GRAVATS:BOUE;
  if(id==='ardennes'){
    butte(OX+rnd(80,150),640,80,62,1.15);butte(OX+rnd(270,340),330,86,66,1.1);butte(70,420,80,60,1);butte(W-70,600,80,60,1);
    P.route=sinue;for(const c of[[OX-42,626,88,116,'ble'],[OX+286,672,84,112,'gerbes'],[OX+384,232,80,96,'ble']])culture(...c);route(sinue,8,.05,(d,k)=>N[k]>.1?BOUE:GRAVATS);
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
  const fondu=y=>clamp((BAS-y)/60,0,1);        // le relief s'éteint avant la tranchée, sinon une couture se voit
  const mare=(x,y,rx,ry,p,mat=BOUE)=>{for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){const q=(i/rx)**2+(j/ry)**2+N[clamp(y+j|0,0,HT-1)*W+clamp(x+i|0,0,W-1)]*.35;if(q<1&&inb(x+i,y+j)){const k=(y+j|0)*W+(x+i|0);H[k]=Math.min(H[k],-p*(1-q)-.12);M[k]=mat}}};
  const digue=(fx,dem,h,vert)=>{for(let t=0;t<(vert?BAS:W);t++){const c=fx(t);for(let d=-dem-8;d<=dem+8;d++){const x=vert?c+d|0:t,y=vert?t:c+d|0;if(!inb(x,y))continue;const k=y*W+x,a=Math.abs(d),z=a<dem?h:h*(1-(a-dem)/8);if(z>H[k]){H[k]=z+N[k]*.05;M[k]=a<3?GRAVATS:HERBE}}}};
  if(id==='moisson'){                            // des parcelles de blé debout ou coupé, séparées par des haies et des chemins
    P.route=sinue;const PX_=88,PY_=74;for(let y=haut;y<HT;y++)for(let x=0;x<W;x++){const u=(x+Math.sin(y/90)*14)/PX_,v=(y+Math.sin(x/110)*10)/PY_,i=u|0,j=v|0,b=Math.min(u-i,v-j),k=y*W+x,g=(i*7+j*11+(ph*3|0))%5;if(b<.05){H[k]=N[k]*.1+.12;M[k]=VOIES[mission.id]?HERBE:GRAVATS;continue}
      const r=Math.sin((g%2?x:y)*.9);if(g<3){H[k]=N[k]*.12+.34+r*.1;M[k]=HERBE}else{H[k]=N[k]*.12+r*.1;M[k]=BOUE}}
    route(sinue,7,.05,(d,k)=>N[k]>.1?GRAVATS:BOUE);butte(OX+110,680,90,60,1);butte(OX+330,310,90,60,1);{const v=VOIES[mission.id],a=rnd(270,300),b=rnd(40,70);maison(OX+(v?354:a),v?704:650,54,38,.1);maison(OX+(v?-20:b),220,50,36,.1)}maison(36,680,54,40,.1);maison(W-96,260,54,40,.1);trous(4,haut+40,BAS-30,.1);
  }
  if(id==='col'){                                // un défilé : deux versants de roche, un fond de vallée enneigé
    for(let y=haut;y<BAS;y++)for(let x=0;x<W;x++){const k=y*W+x,m=W/2+Math.sin(y/95+ph)*60,d=Math.abs(x-m),e=clamp((d-105)/80,0,1);H[k]+=(e*e*2.2+Math.sin(d/9+N[k]*5)*e*.24)*fondu(y)}
    for(let i=0;i<34*LG;i++){const x=rnd(8,W-8),y=rnd(120,BAS-50),d=Math.abs(x-(W/2+Math.sin(y/95+ph)*60));if(d<96||reserve(x,y,20))continue;for(let q=0;q<4;q++)bloc(x+rnd(-14,14),y+rnd(-9,9),rnd(5,13),rnd(4,9),hAt(x,y)+rnd(.5,1.1))}
    trous(18,haut+20,BAS-20,.1);mare(W/2+Math.sin(300/95+ph)*60,300,46,24,1);
  }
  if(id==='inondee'){                            // des digues au-dessus de l'eau : on se bat le long d'elles
    P.lac=[haut+30,BAS-34,-.14];for(let k=0;k<W*HT;k++)H[k]-=.16;
    digue(y=>OX+56+Math.sin(y/70+ph)*16,8,.75,1);digue(y=>OX+206+Math.sin(y/84+ph+2)*18,9,.8,1);digue(y=>OX+356+Math.sin(y/66+ph+4)*16,8,.75,1);digue(y=>-10+Math.sin(y/60)*10+70,8,.7,1);digue(y=>W-66+Math.sin(y/60)*10,8,.7,1);
    digue(x=>240+Math.sin(x/70+ph)*10,8,.7);digue(x=>390+Math.sin(x/90+ph)*9,7,.7);digue(x=>640+Math.sin(x/80+ph)*10,9,.8);digue(x=>BAS-24,14,.7);trous(22,haut+10,BAS-40,.2);
    plan.murs=[];maison(OX+rnd(96,130),300,50,36,.4);maison(OX+rnd(270,290),690,52,38,.4);maison(60,560,50,38,.4);maison(W-120,330,50,38,.4);
  }
  if(id==='cretes'){                             // des croupes boisées qui se suivent, la route sur la plus haute
    for(let y=haut;y<BAS;y++)for(let x=0;x<W;x++){const k=y*W+x,s=Math.sin((y+Math.sin(x/70+ph)*24)/46);H[k]+=(s*.62+N[k]*.1)*fondu(y);if(s+N[(k+W*61+33)%(W*HT)]*1.1<-.8)M[k]=BOUE}
    P.route=y=>W/2+Math.sin(y/90+ph)*96;route(P.route,6,.1,(d,k)=>N[k]>.15?GRAVATS:BOUE);trous(24,haut+10,BAS-20,.15);
    for(let i=0;i<7*LG;i++){const x=rnd(16,W-16),y=rnd(130,BAS-60);if(Math.abs(x-P.route(y))<26||reserve(x,y,24))continue;for(let q=0;q<3;q++)bloc(x+rnd(-12,12),y+rnd(-7,7),rnd(4,9),rnd(3,7),rnd(1.1,1.7))}
  }
  if(id==='beton'){                              // une dalle éventrée, des casemates, des trous partout
    P.route=y=>W/2+Math.sin(y/110+ph)*50;route(P.route,9,.1,()=>GRAVATS);trous(130,haut+10,BAS-8,.34,24);
    for(const[x,y,w,h]of[[OX+20,300,70,40],[OX+320,290,76,42],[OX+14,700,70,36],[OX+334,690,66,40],[30,470,60,40],[W-100,460,66,40],[OX+170,230,70,30]]){if(reserve(x+w/2,y+h/2,30))continue;plaque(x-6,y-6,w+12,h+12,.12,GRAVATS);maison(x,y,w,h,.5)}
    for(let k=0;k<W*HT;k++)if(M[k]===BOUE&&N[(k+W*53+19)%(W*HT)]>.24)M[k]=GRAVATS;
  }
  if(id==='voie'){                               // des prés plats, un village détruit de part et d'autre de la route
    P.route=sinue;route(sinue,6,.05,()=>GRAVATS);butte(OX+100,300,90,60,1.1);butte(OX+320,420,90,60,1.1);butte(60,340,80,60,1);butte(W-70,360,80,60,1);
    for(let i=0;i<9;i++){const x=20+i*76+rnd(-6,6);maison(x,routeC(x+24)+(i%2?34:-74),rnd(38,54),rnd(30,40),.7)}trous(60,haut+10,BAS-20,.2);
  }
  if(id==='pavots'){                             // de grandes vagues d'herbe et de craie, presque rien pour se cacher
    for(let y=haut;y<BAS;y++)for(let x=0;x<W;x++){const k=y*W+x;H[k]+=Math.sin(y/62+Math.sin(x/88+ph)*1.4)*.5*fondu(y)}
    P.route=sinue;route(sinue,8,.1,(d,k)=>N[k]>-.1?BOUE:GRAVATS);trous(38,haut+10,BAS-20,.2);{const x=rnd(X0+110,X1-110);cratere(x,300,46,1);cratere(x,300,46,.8);P.mine=[x,300]}
    for(let i=0;i<3;i++)maison(OX+30+i*140+rnd(-10,10),440+rnd(-20,20),rnd(36,50),rnd(28,40),.8);
  }
  if(id==='etangs'){                             // des étangs en chapelet, des langues de terre entre eux
    P.route=y=>W/2+Math.sin(y/100+ph)*40;for(const[x,y,rx,ry]of[[OX+80,250,62,34],[OX+320,220,70,32],[OX+200,360,54,30],[OX+380,390,50,34],[OX+30,400,46,30],[OX+90,650,60,34],[OX+320,670,66,34],[OX+210,750,60,24],[50,300,70,50],[W-60,320,70,50],[50,640,70,50],[W-60,660,70,50]])mare(x+rnd(-12,12),y+rnd(-10,10),rx,ry,1.5);
    P.lac=[haut+30,BAS-30,-.42];trous(16,haut+10,BAS-20,.1);
  }
  if(id==='bourbier'){                           // plus un brin d'herbe : des entonnoirs qui se touchent
    trous(250,haut+10,BAS-10,.42,26);P.planches=[0,2].map(i=>y=>OX+66+i*142+Math.sin(y/84+ph+i*2)*34+Math.sin(y/29+i)*7);
    for(let i=0;i<16*LG;i++){const x=rnd(30,W-50),y=rnd(140,BAS-60);tronc(x,y,rnd(6),rnd(26,44),3,BRULE)}
  }
  if(id==='craie'){                              // des tranchées blanches en étoile autour du fort, des croupes de craie
    for(const[x,y]of[[OX+70,240],[OX+350,250],[OX+60,730],[OX+350,740],[50,470],[W-50,480]])butte(x,y,96,70,1.4);
    trous(90,haut+10,BAS-10,.3,22);tranchee(250,11,58,false);tranchee(420,11,58,false);tranchee(700,11,58,false);P.route=y=>W/2+Math.sin(y/90+ph)*60;route(P.route,6,.1,()=>GRAVATS);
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
  if(id==='noel'){                               // un pré enneigé, un hameau aux toits blancs, un étang gelé
    for(let y=haut;y<BAS;y++)for(let x=0;x<W;x++)H[y*W+x]+=Math.sin(y/66+Math.sin(x/80+ph)*1.2)*.26*fondu(y);
    P.route=y=>W/2+Math.sin(y/110+ph)*64;route(P.route,8,.04,(d,k)=>N[k]>.1?GRAVATS:BOUE);
    for(const[x,y]of[[OX+34,480],[OX+330,540],[OX+60,250],[OX+318,230],[50,540],[W-100,560]])maison(x,y,48,36,0);
    mare(OX+90,390,60,30,.5);mare(W-70,250,60,34,.5);trous(10,haut+30,BAS-30,.05);butte(OX+110,700,80,54,.9);butte(OX+310,690,80,54,.9)}
  if(id==='usine'){                              // un sol de plaques d'acier, trois tapis roulants, des coulées de métal en fusion
    P.route=()=>-999;for(let y=0;y<HT;y++)for(let x=0;x<W;x++){const k=y*W+x,a=x%26,b=y%26,joint=a<1||b<1,q=((x/26|0)*7+(y/26|0)*13)%5;H[k]=joint?-.05:N[k]*.03+.04;M[k]=joint?BOUE:q===0?HERBE:PIERRE}
    for(const f of FOURS_X)for(let y=100;y<330;y++)for(let i=-11;i<=11;i++){const k=y*W+(f+i|0),e=Math.abs(i);H[k]=e>9?.3:.16+((y%9)<2?.08:0);M[k]=e>9?PIERRE:BOIS}
    for(const c0 of[OX+138,OX+278,30,W-30])for(let y=120;y<(c0>X0&&c0<X1?600:BAS-20);y++){const c=c0+Math.sin(y/60+c0)*6,q=c0>X0&&c0<X1?8:20,pont=((y+c0*.7|0)%118)<26;for(let i=-q-4;i<=q+4;i++){const x=c+i|0;if(!inb(x,y))continue;const k=y*W+x,e=Math.abs(i);if(pont){H[k]=.2;M[k]=e%5===0||(y%6)<1?PIERRE:GRAVATS}else if(e<q){H[k]=-.75;M[k]=BOUE}else{H[k]=.42;M[k]=PIERRE}}}P.lac=[haut,BAS-20,-.3];
    for(const[x,y]of[[OX+24,560],[OX+392,560],[OX+208,600]])plaque(x-20,y-9,40,18,1.5,PIERRE)}
  ouvrages(id);poserVoies();
  const pf=f.pf||-1.05,par=f.pf?.75:.5;tranchee(YF,14,56,!f.uni14,pf,par);tranchee(24,10,56,!f.uni14,pf,par);
  if(id==='dunes')for(let y=0;y<YF;y++){const c=rive(y);for(let x=0;x<c+22;x++){const k=y*W+x,d=c-x;if(d<0)H[k]*=-d/22;else H[k]=-Math.min(1.75,d*.045);M[k]=BOUE}}
  if(id==='dunes')for(let x=0;x<W;x++){const c=YF+58+Math.sin(x/38+ph)*7+Math.sin(x/13)*2;for(let y=c-8|0;y<HT;y++){const k=y*W+x,d=y-c;H[k]=d<0?H[k]*(-d/8):-Math.min(1.75,d*.055);M[k]=BOUE}}
  if(P.planches)for(const p of P.planches)for(let y=52;y<BAS+16;y++){if(Math.sin(y*.031+p(0))>.95)continue;const c=p(y);for(let x=c-6|0;x<=c+6;x++){const k=y*W+x;if(inb(x,y)){H[k]=Math.max(H[k],.16);M[k]=BOIS}}}
  if(!voies&&P.demi&&!P.ponts.length&&mission.type!=='ponts')for(const x of id==='passchendaele'||id==='lune'?[-10,150,300,440].slice(id==='lune'?0:4).map(x=>x):[-65,70,205,345,480].map(x=>x+OX)){const y=P.eau(x);for(let q=-5;q<=5;q+=2.5)tronc(x+q*2,y+21,-PI2+rnd(-.05,.05),42,2.6,ECORCE);P.ponts.push(x)}
  for(let i=0;i<(id==='ypres'?2:id==='dunes'||id==='usine'?0:id==='noel'?2:6)*LG;i++){const x=rnd(30,W-50),y=rnd(160,BAS-60);if(!reserve(x,y,30)&&!P.champs.some(c=>x>c.x-30&&x<c.x+c.l+30&&y>c.y-30&&y<c.y+c.h+30))tronc(x,y,rnd(6),34,3,rnd()<.35?BRULE:ECORCE)}
  moyennes(0,0,W-1,HT-1);for(let c=0;c<CW*CHh;c++)if(ch[c]<nappe+.08)wat[c]=nappe+.08-ch[c];
  if(P.lac)for(let y=P.lac[0];y<P.lac[1];y+=2)for(let x=0;x<W;x+=2){const c=cAt(x,y);if(ch[c]<P.lac[2])wat[c]=P.lac[2]-ch[c]}
  if(P.demi)remplir(P.eau,P.demi,id==='ypres'?-.5:id==='passchendaele'?-.45:-.72);
  for(let i=0;i<8;i++)eauTick();sales.clear();
}
const LOURD={char:[14,20,1.7],canon:[9,9,1.2],charrette:[11,8,1.1],puits:[8,8,1],meule:[9,9,1.3],rocher:[10,8,1.6],barque:[9,20,1.1],moyette:[8,8,1.2],bloc_beton:[12,10,1.6]};
const duree=(x,y,q)=>{for(let a=0;a<6.2;a+=.785)if(mAt(x+Math.cos(a)*q,y+Math.sin(a)*q)===PIERRE&&hAt(x+Math.cos(a)*q,y+Math.sin(a)*q)>.8)return true;return false};
// Rien ne traîne dans un fort, ni foyer juste devant : sa fumée monterait devant les murs (0.47.1). Après le tirage, pour ne rien changer au hasard
function degagerFort(){if(mission.type==='fort')decor=decor.filter(d=>{const x=d.x-FX,y=Math.abs(d.y-FY);return d.n==='tourelle'||d.n==='drapeau'||!(d.n==='feu'?x>-85&&x<165&&y<84:Math.abs(x)<84&&y<80)})}
function garnir(){
  const f=fr(),P=plan;arbres=[];decor=[];
  const pose=(n,x,y,i=0)=>{const d={n,x,y,i};decor.push(d);return d};
  const auChamp=(x,y,q)=>(P.champs||[]).some(c=>x>c.x-q&&x<c.x+c.l+q&&y>c.y-q&&y<c.y+c.h+q);
  const libre=(x,y,q)=>!reserve(x,y,q)&&!auChamp(x,y,q)&&Math.abs(y-P.eau(x))>q+20&&Math.abs(x-P.route(y))>q+12&&!duree(x,y,q)&&!(P.planches||[]).some(p=>Math.abs(p(y)-x)<q+10)&&!decor.some(d=>Math.abs(d.x-x)<q+8&&Math.abs(d.y-y)<q+8);
  const place=q=>{for(let k=0;k<40;k++){const x=rnd(20,W-20),y=rnd(130,BAS-40);if(libre(x,y,q))return[x,y]}return null};
  for(const n in f.lourds)for(let i=0;i<Math.round(f.lourds[n]*LG);i++){const[rx,ry,h]=LOURD[n],q=place(rx+5);if(!q)continue;pose(n,q[0],q[1],alea()*3|0).lourd=1;bloc(q[0],q[1],rx,ry,h);touche(q[0]-rx,q[1]-ry,q[0]+rx,q[1]+ry)}
  if(front==='ypres'&&!f.trace&&mission.type!=='convoi')for(const x of[-20,140,276,430].map(x=>x+OX)){pose('peniche',x,520).lourd=1;bloc(x,520,32,9,.9)}
  if(front==='verdun'&&f.trace!=='voie')for(const x of[90,330].map(x=>x+OX).map(x=>[0,-20,20,-40,40,-60,60].map(d=>x+d).find(x=>!voies||surRoute(x,120)>LARGE+20)??x)){pose('tourelle',x,120).lourd=1;bloc(x,120,17,17,1.6)}
  const cache=(x,y)=>voies&&voies.places.some(p=>Math.abs(p.y-y)<40&&x-p.x>-24&&x-p.x<84);   // un arbre pousse vers le haut de l'écran : planté dessous, il cacherait l'emplacement
  const planter=(x,y)=>{if(!reserve(x,y,8)&&!cache(x,y)&&!auChamp(x,y,12)&&hAt(x,y)>-.45&&mAt(x,y)!==PIERRE&&mAt(x,y)!==BOIS&&Math.abs(x-P.route(y))>18&&Math.abs(y-P.eau(x))>20&&!duree(x,y,6)&&!P.murs.some(m=>x>m[0]-8&&y>m[1]-8&&x<m[0]+m[2]+8&&y<m[1]+m[3]+8)&&!arbres.some(t=>Math.abs(t.x-x)<17&&Math.abs(t.y-y)<17))arbres.push({x,y,v:alea()*4|0,feu:0,brule:0})};
  const bois=(x,y,r,n)=>{for(let i=0;i<n;i++){const a=rnd(6.3),d=Math.sqrt(rnd())*r;planter(clamp(x+Math.cos(a)*d,10,W-10),clamp(y+Math.sin(a)*d,100,BAS-26))}};
  if(f.bois||f.semis){for(const b of f.bois||[])bois(...b);for(let i=0;i<(f.semis||0)*LG;i++)planter(rnd(12,W-12),rnd(130,BAS-50));if(P.trace==='voie')for(let x=8;x<W;x+=31)for(const c of[-23,23])if(rnd()<.85&&hAt(x,routeC(x)+c)<1&&!P.murs.some(m=>x>m[0]-8&&routeC(x)+c>m[1]-8&&x<m[0]+m[2]+8&&routeC(x)+c<m[1]+m[3]+8))arbres.push({x,y:routeC(x)+c,v:alea()*4|0,feu:0,brule:0});if(P.trace==='voie')for(let i=0;i<26;i++){const x=i%3?(i%2?rnd(8,X0-20):rnd(X1+20,W-8)):rnd(X0,X1),y=i%3?rnd(80,HT-20):rnd(70,118);pose('feu',x,y,i%6).foyer=1}}
  else if(front==='ardennes'){bois(OX+90,360,86,34);bois(OX+330,460,80,26);bois(OX+210,240,70,22);bois(OX+90,560,56,12);bois(OX+330,610,56,12);bois(50,300,80,28);bois(60,640,70,20);bois(W-50,380,86,30);bois(W-60,640,70,20)}
  else if(P.trace==='lune'){for(let i=0;i<150;i++){const a=rnd(6.283),d=rnd(96,190);planter(clamp(FX+Math.cos(a)*d*1.25,10,W-10),clamp(FY+Math.sin(a)*d*1.1,110,BAS-26))}bois(50,260,80,30);bois(W-50,300,80,30);bois(60,700,70,24);bois(W-60,680,70,24);bois(W/2,190,90,18)}
  else if(P.trace==='brasier'){for(let i=0;i<230;i++)planter(rnd(10,W-10),rnd(110,BAS-26));arbres=arbres.filter(t=>!reserve(t.x,t.y,26));incendie(13);for(let i=0;i<34;i++){const x=i%2?rnd(8,X0-6):rnd(X1+6,W-8);pose('feu',x,rnd(100,HT-20),i%6).foyer=1}}
  else if(P.trace==='dunes'){for(let i=0;i<18;i++)planter(i%3?(i%2?rnd(10,X0):rnd(X1,W-10)):rnd(X0+10,X1-10),rnd(140,BAS-50))}
  else if(front==='vosges'){bois(OX+80,420,76,24);bois(OX+330,390,70,22);bois(OX+210,590,60,14);bois(OX+210,190,80,18);bois(50,300,80,24);bois(60,640,70,20);bois(W-50,560,86,26);bois(W-60,240,70,18)}
  else for(let i=0;i<(front==='ypres'?7:15)*LG;i++)planter(rnd(12,W-12),rnd(130,BAS-50));
  for(const n in f.petits)for(let i=0;i<f.petits[n]*LG;i++){const x=rnd(8,W-8),y=rnd(70,HT-30);if(reserve(x,y,0)||voies&&voies.places.some(p=>Math.hypot(p.x-x,p.y-y)<42)||auChamp(x,y,0)||mAt(x,y)===PIERRE&&hAt(x,y)>.8||(n==='nenuphar'?eauAt(x,y)<.1:eauAt(x,y)>(n==='roseau'?.3:.05))||y>YF-12&&y<YF+26)continue;if(/coquelicot|touffe|epi|pavot|bleuet/.test(n)&&mAt(x,y)!==HERBE)continue;if(n==='roseau'&&![[14,0],[-14,0],[0,14],[0,-14]].some(([a,b])=>eauAt(x+a,y+b)>.1))continue;pose(n,x,y,alea()*8|0)}
  // Les cultures, en rangs : le blé debout, ou des gerbes sur le chaume
  for(const c of P.champs||[])for(let x=c.x+6,r=0;x<c.x+c.l-3;x+=c.g==='ble'?8:28,r++)for(let y=c.y+7+(r%2)*(c.g==='ble'?3:14);y<c.y+c.h-5;y+=c.g==='ble'?7:29){if(reserve(x,y,0)||duree(x,y,3))continue;const g=c.g==='ble'?'epi':'moyette';pose(g,x+rnd(-1,1),y+rnd(-1,1),alea()*8|0)}
  if(!f.uni14&&!mission.usine)for(let i=0;i<12*LG;i++){const x=rnd(20,W-20),y=rnd(120,BAS-60);if(!duree(x,y,2))pose(i%2?'casque':'fusil',x,y,alea()*2|0)}
  if(!f.uni14)for(let i=0;i<W/56;i++)pose('sacs',28+i*56,yTr(28+i*56)-14,i%3);else for(const i of[3,5,7,9])pose('sacs',28+i*56,yTr(28+i*56)-14,i%3);
  for(let i=0;i<7;i++)pose('caisse',36+i*105,yTr(36+i*105)+17,i%4);if(P.trace==='dunes'){for(const[x,y,i]of[[90,YF+50,0],[OX+90,YF+52,1],[OX+330,YF+50,0],[W-80,YF+54,1],[OX+30,HT-34,1],[OX+240,HT-26,0]])pose('barque',x,y,i)}else{for(const[x,i]of[[80,1],[214,0],[474,1],[620,2],[372,2]])pose('tente',x,HT-(i===2?74:38),i);pose('tonneau',W/2-10,HT-30);pose('tonneau',560,HT-34)}{const f=mission.type==='fort';if(f)pose('tourelle',FX,FY).anime=0;pose('drapeau',f?FX-2:W/2,f?FY-12:YF+34).anime=1;if(f)decor.find(d=>d.n==='tourelle'&&d.x===FX).fixe=1}
  heure=f.heure;meteo=f.meteos[0];tMeteo=rnd(50,70);neige=f.froid?.85:0;gel=neige>.42;const m=METEOS[meteo];pluieF=m.p||0;brume=m.b||0;flocons=m.f||0;feuillage();
}
// Le rivage de Nieuport : la mer ferme le côté du champ, puis passe derrière la tranchée
const rive=y=>{const t=clamp((YF-60-y)/130,0,1);return t*t*(3-2*t)*(X0+50)+(Math.sin(y/44+(plan.ph||0))*9+Math.sin(y/15)*2)*t-(1-t)*30};
// Le feu prend à n arbres du champ de bataille, plutôt du côté de l'ennemi
function incendie(n){const l=arbres.filter(t=>!t.feu&&!t.brule&&t.x>X0&&t.x<X1&&t.y<620);for(let i=0;i<n&&l.length;i++)l.splice(alea()*l.length|0,1)[0].feu=rnd(16,26)}
function feuillage(){feuil.fill(0);if(!fr().epais)return;const r=/feuillu|ete|roux/.test(fr().arbre)?14:10;for(const t of arbres)if(!t.brule)for(let y=-r;y<=r;y+=4)for(let x=-r;x<=r;x+=4)if(x*x+y*y<r*r&&inb(t.x+x,t.y+y))feuil[cAt(t.x+x,t.y+y)]=1}
