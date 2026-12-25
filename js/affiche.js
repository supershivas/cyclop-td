'use strict';
// Peint une affiche (data/affiches.js) en gros pixels : hauteur fixe de 130, la largeur suit l'écran. Une seule fois par écran, donc rien ne scintille.
const HA=130;
// Silhouettes : une lettre par pixel, # plein, o ouverture claire
const PANTIN={
 assaut:['...............#','....###........#','...#####......#.','..#######.....#.','..#######....#..','...####.....##..','...####....##...','....##....###...','..######.###....','.###########....','##########......','######.##.......','##.#######......','##.####.........','...#####........','...######.......','...######.......','..###.###.......','..##...###......','.###....##......','.##.....###.....','###......##.....','##.......###....'],
 assaut2:['..............#.','....###.......#.','...#####.....#..','..#######....#..','..#######...##..','...####....##...','...####...##....','....##..###.....','..#########.....','.########.......','###.#####.......','##..####........','....#####.......','....#####.......','...######.......','...#######......','...###.###......','....##..##......','....###..#......','.....##..##.....','.....##...#.....','....###...##....'],
 soldat:['..#.....#','.###...#.','.###..#..','..#..#...','.#####...','#####....','##.##....','.####....','.####....','.#.##....','##..#....','#...##...'],
 soldat2:['..#....#.','.###..#..','.###..#..','..#..#...','.#####...','######...','#.##.....','.###.....','.###.....','..###....','..#.#....','.##.##...'],
 cavalier:['........#.......#','.......###.....#.','.......###....#..','........#....#...','..##...####.#....','.####..#####.....','######.###.#.....','##.##########....','#...##########...','....##########...','....###########..','....##......###..','....##.......##..','...##.........##.','...#...........#.','..##..........##.'],
 camion:['....###############','....###############','.#################.','######.###########.','######.############','###################','###################','.####.....#####....','.####.....#####....','..##.......###.....'],
 char:['...........####...........','.......############.......','.....################.....','....###o########o####.....','..######################..','.########################.','###########oo#############','###########oo#############','##########################','.########################.','.########################.','..#.##.##.##.##.##.##.##..']
};
function toile(w){                               // une petite image en couleurs pleines, avec de quoi tracer sans lissage
  const d=new Uint32Array(w*HA),pt=(x,y,c)=>{x|=0;y|=0;if(x>=0&&x<w&&y>=0&&y<HA)d[y*w+x]=c};
  const rect=(x,y,l,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<l;i++)pt(x+i,y+j,c)};
  const ligne=(x0,y0,x1,y1,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)pt(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),c)};
  const disque=(x,y,r,c)=>{for(let j=-r|0;j<=r;j++){const l=Math.sqrt(Math.max(0,r*r-j*j))|0;rect(x-l,y+j,l*2+1,1,c)}};
  const poly=(p,c)=>{let a=1e9,b=-1e9;for(const q of p){a=Math.min(a,q[1]);b=Math.max(b,q[1])}for(let y=Math.ceil(a);y<=b;y++){const xs=[];for(let i=0;i<p.length;i++){const[A,B]=p[i],[C,D]=p[(i+1)%p.length];if(B<=y&&D>y||D<=y&&B>y)xs.push(A+(y-B)/(D-B)*(C-A))}xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2)rect(Math.round(xs[i]),y,Math.round(xs[i+1])-Math.round(xs[i])+1,1,c)}};
  return{w,d,pt,rect,ligne,disque,poly}}
const hexA=(a,b,k)=>{const f=i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0');return'#'+f(1)+f(3)+f(5)};
// qui : portraits au premier plan ; issue : 'gagne' (le drapeau tient, plus un ennemi) ou 'perdu' (tout s'assombrit, personne dans la tranchée)
function affiche(c,id,w,{qui=[],issue='',centre=.73}={}){
  const A=AFFICHES[id]||AFFICHES.titre,t=toile(w),{d,pt,rect,ligne,disque,poly}=t,perdu=issue==='perdu',col=k=>hex(perdu?hexA(k,'#1a1018',.3):k);let s=id.length*331+id.charCodeAt(0)*17+7;const al=()=>(s=s*16807%2147483647)/2147483647,al2=(a,b)=>a+(b-a)*al()|0;
  const C=A.ciel.map(col),n=C.length-1,B=(x,y)=>B4[(y&3)*4+(x&3)],cx=w*centre|0,L=col(A.lum),N=col(A.nu),K=col(A.pres);
  const auCiel=(x,y)=>{const q=Math.min(n-.001,y/96*n),i=q|0;return C[(q-i)>B(x,y)+.5?i+1:i]};for(let y=0;y<HA;y++)for(let x=0;x<w;x++)d[y*w+x]=auCiel(x,y);
  if(A.etoiles)for(let i=0;i<w/3;i++){const x=al2(0,w),y=al2(0,66);pt(x,y,al()<.25?hex('#ffffff'):C[n])}
  if(A.astre){const[x,y,r,k]=A.astre,X=w*(A.barre?centre:x)|0,q=col(k);for(let j=-r-9;j<=r+9;j++)for(let i=-r-9;i<=r+9;i++){const l=Math.hypot(i,j);if(l>r&&l<r+9&&(1-(l-r)/9)*.7>B(X+i,y+j)+.55)pt(X+i,y+j,q)}disque(X,y,r,q);if(A.etoiles){disque(X-8,y-6,4,C[n]);disque(X+7,y+5,6,C[n]);disque(X+3,y-12,2,C[n])}if(A.barre)for(const[j,h]of[[9,1],[15,2],[21,3]])rect(X-r-3,y+j,r*2+7,h,C[n-1])}
  if(A.cumulus)for(let i=0;i<5;i++){const x=al2(0,w),y=al2(26,58),h=al2(12,22);for(let k=-3;k<=3;k++){const r=h*(1-Math.abs(k)*.22)|0;if(r>2){disque(x+k*h*.6,y+2,r*.7|0,C[4])}}for(let k=-3;k<=3;k++){const r=h*(1-Math.abs(k)*.22)|0;if(r>2)disque(x+k*h*.6-1,y-1,r*.62|0,hex('#ffffff'))}for(let j=5;j<h;j++)for(let q=-h*3;q<h*3;q++)pt(x+q,y+j,auCiel(x+q,y+j))}
  else if(!A.etoiles)for(let i=0;i<10;i++){const x=al2(-20,w),y=al2(6,58),l=al2(18,58),q=C[Math.max(0,(y/96*n|0)-(i&1?0:1)+(i&1))];for(let k=0;k<3;k++)rect(x+k*4,y-k,l-k*9,1,q)}
  if(A.eclair){let x=cx+16,y=0;const e=hex('#f4f8ff');while(y<84){const X=x+al2(-9,8),Y=y+al2(6,12);ligne(x,y,X,Y,e);ligne(x+1,y,X+1,Y,e);if(al()<.35)ligne(X,Y,X+al2(-18,18),Y+al2(8,16),C[n]);x=X;y=Y}}
  /* ---- l'horizon, du plus loin au plus proche ---- */
  const crete=(y,a,f)=>x=>y+Math.round(a*Math.sin(x/19+f)+a*.5*Math.sin(x/7+f*2));
  for(const[m,y,k,p]of A.plans){const q=col(k),f=al()*6,sol=(g)=>{for(let x=0;x<w;x++)rect(x,g(x),1,HA,q)};
    if(m==='monts')sol(crete(y,p,f));
    if(m==='dunes'){sol(x=>y+Math.round(p*Math.sin(x/27+f)));const v=col(A.lum);for(let x=0;x<w;x++){const Y=y+Math.round(p*Math.sin(x/27+f));if(Math.cos(x/27+f)<0)pt(x,Y,v)}}
    if(m==='pics'){let x=-10;while(x<w+20){const l=al2(18,38),h=al2(p*.55,p);poly([[x-l,HA],[x-l,y+4],[x,y-h],[x+l,y+4],[x+l,HA]],q);const v=hex(hexA(k,'#ffffff',.7));for(let j=0;j<h*.42;j++){const r=j*l/(h+4);rect(x-r|0,y-h+j|0,r*1.15+(j%3?0:-2)|0,1,v)}x+=l*.95|0}}
    if(m==='sapins'){sol(crete(y+3,2,f));for(let x=-6;x<w+6;x+=al2(3,p*.7)){const h=al2(p,p*2.1),Y=y+4;for(let j=0;j<h;j++){const r=(j%5)*.55+j*.2;rect(x-r|0,Y-h+j,r*2+1|0,1,q)}}}
    if(m==='ronds'){for(let x=-4;x<w+4;x+=al2(5,p)){const r=al2(4,8);disque(x,y-r+al2(0,3),r,q);rect(x,y-r,1,r+6,q)}sol(crete(y+3,1.5,f))}
    if(m==='peupliers'){sol(crete(y+2,1.5,f));for(let x=al2(0,p);x<w;x+=al2(p*.35,p)){const h=al2(20,34);for(let j=0;j<h;j++){const r=Math.sin(Math.min(1,(j+2)/h)*2.7)*3.4;rect(x-r|0,y+3-h+j,r*2+1|0,1,q)}}}
    if(m==='saules'){sol(crete(y+2,1,f));for(let x=al2(0,p);x<w;x+=al2(p*.4,p*1.3)){const r=al2(6,10);disque(x,y-r-3,r,q);rect(x-1,y-r,2,r+4,q);for(let i=-r;i<=r;i+=2)rect(x+i,y-r-3,1,al2(3,r+4),q)}}
    if(m==='morts'){const g=crete(y,3,f);if(!A.plans.some(o=>o[0]==='monts'))sol(g);for(let x=al2(2,p);x<w;x+=al2(p*.6,p*1.4)){if(A.ennemi==='colosse'&&Math.abs(x-cx)<44)continue;const h=al2(12,27),Y=y+5;ligne(x,Y,x+1,Y-h,q);ligne(x+1,Y,x+1,Y-h*.6,q);ligne(x,Y-h*.62,x+5,Y-h*.95,q);ligne(x,Y-h*.42,x-5,Y-h*.72,q);ligne(x+3,Y-h*.8,x+3,Y-h,q)}}
    if(m==='ville'){let x=-6;sol(()=>y+4);while(x<w){const l=al2(10,24),h=al2(9,26)*(p===1?1.15:.8)|0,toit=al()<.4;rect(x,y-h,l,h+6,q);if(toit)poly([[x,y-h],[x+l/2,y-h-l*.6],[x+l,y-h]],q);else for(let i=0;i<l;i+=2)rect(x+i,y-h-al2(0,7),2,8,q);const F=auCiel(x,y-6);for(let j=y-h+4;j<y-4;j+=7)for(let i=x+3;i<x+l-4;i+=6)if(al()<.65)rect(i,j,2,4,F);x+=l+al2(0,6)}if(p===1){const X=cx-22;rect(X,y-46,13,50,q);poly([[X-1,y-46],[X+6,y-62],[X+13,y-46]],q);rect(X+4,y-40,4,7,auCiel(X,y-38));rect(X+13,y-24,26,28,q);for(let i=0;i<26;i+=3)rect(X+13+i,y-24-al2(0,6),3,6,q)}}
    if(m==='eau'){const r=col(p),g=col(A.lum);for(let Y=y;Y<HA;Y++)for(let x=0;x<w;x++)d[Y*w+x]=(Y-y)/26>B(x,Y)+.5?r:q;for(let i=0;i<w*.5;i++){const Y=y+al2(1,24),x=al2(0,w);rect(x,Y,al2(3,10),1,al()<.35?g:r)}if(A.astre){const X=w*A.astre[0]|0;for(let Y=y+1;Y<y+22;Y+=2)rect(X-al2(3,10),Y,al2(8,20),1,col(A.astre[3]))}}
    if(m==='pont'){const x0=cx-52,l=112;rect(x0,y-7,l,4,q);for(let i=0;i<4;i++){const X=x0+4+i*28;rect(X,y-4,5,14,q);if(i<3)for(let j=0;j<23;j++){const h=Math.round(5-Math.sqrt(Math.max(0,1-((j-11)/11.5)**2))*5);rect(X+5+j,y-4,1,h+1,q)}}for(let i=0;i<l;i+=5)rect(x0+i,y-10,1,3,q);rect(x0,y-10,l,1,q)}
    if(m==='fort'||m==='fortin'){const g=m==='fort'?1:.72,X=cx-50*g|0;poly([[X-26*g,y+6],[X,y-15*g],[X+100*g,y-15*g],[X+128*g,y+6]],q);rect(X+18*g,y-22*g,26*g,8*g,q);disque(X+72*g|0,y-14*g|0,11*g|0,q);rect(X+48*g,y-19*g|0,22*g,2,q);ligne(X,y-15*g,X+100*g,y-15*g,L);for(let i=0;i<5;i++)rect(X+14*g+i*17*g|0,y-9*g|0,6*g,2,K);rect(X+30*g|0,y-40*g|0,1,20*g,q)}
    if(m==='obus')for(let i=0;i<5;i++){const x=al2(w*.3,w),h=al2(18,36);for(let j=0;j<h;j++){const r=2+Math.sin(j/h*2.6)*h*.24;for(let u=-r|0;u<=r;u++)if(al()<.9)pt(x+u,y+2-j,al()<.12?C[4]:q)}}
    if(m==='feu'){const v=[col('#7a1c08'),col('#d2481a'),q,col('#ffeaa0')];for(let x=0;x<w;x++){const h=22+Math.sin(x/9+f)*9+Math.sin(x/3.3)*6+al()*7;for(let j=0;j<h;j++){const k=j/h;pt(x,y+4-j,v[k>.78?0:k>.5?1:k>.2?2:3])}}}
    if(m==='pavots')for(let i=0;i<w*2.2;i++){const Y=y+al2(0,30);rect(al2(0,w),Y,Y>y+12?2:1,1,q)}}
  /* ---- l'ennemi, ou ce qu'il en reste ---- */
  const base=99,poser=(nom,x,y,c1=N,c2=L)=>{const p=PANTIN[nom];p.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.'){const X=x-(p[0].length>>1)+i,Y=y-p.length+1+j;pt(X,Y,r[i]==='o'?hex('#ffd76a'):c1);if(r[i]==='#'&&(!j||(p[j-1][i]||'.')==='.')&&i<r.length*.62&&j<(/^(sol|ass)/.test(nom)?4:/^cam/.test(nom)?3:6))pt(X,Y,c2)}})};
  const solE=!A.plans.some(p=>['eau','pavots'].includes(p[0]));if(solE)for(let x=0;x<w;x++)rect(x,base+Math.round(Math.sin(x/23)*1.4),1,HA,perdu?N:hex(hexA(A.plans.at(-1)[2],A.nu,.12)));
  if(issue==='gagne'){for(let i=0;i<7;i++){const x=w*(.34+i*.1)+al2(-8,8)|0;if(i%3===1){poly([[x-9,base+1],[x-7,base-6],[x+1,base-9],[x+9,base-3],[x+11,base+1]],N);ligne(x+2,base-8,x+13,base-13,N)}else{ligne(x,base+1,x+1,base-8,N);ligne(x-3,base-6,x+4,base-6,N)}for(let j=0;j<16;j++)if(al()<.5)pt(x+j*.4+al2(-2,3),base-9-j,N)}}
  else{const E=A.ennemi;if(E==='colosse')colosse(cx);
    if(E==='char'){poser('char',cx+4,base+1);poser('char',cx+50,base-3);poser('char',cx-44,base-4)}
    if(E==='camions')for(let i=0;i<4;i++)poser('camion',cx-46+i*32,base-1+(i&1));
    if(E==='cavaliers')for(let i=0;i<5;i++)poser('cavalier',cx-48+i*27+al2(-4,4),base-1+al2(-2,3));
    if(E==='phares'){const j=hex('#ffe9a8');for(let i=0;i<4;i++){const x=cx-58+i*38;for(let u=0;u<34;u++)for(let v=-u*.3|0;v<=u*.3;v++)if((1-u/34)*.75>B(x-u,base-4+v)+.5)pt(x-12-u,base-4+v,j);poser('camion',x,base,N,hex('#6a7690'));rect(x-10,base-5,2,2,hex('#ffffff'))}}
    for(let i=0,m=perdu?A.troupe*1.5:A.troupe;i<m;i++){const x=w*(.4+.6*(i+.5)/m)+al2(-4,4)|0;poser(i%2?'soldat':'soldat2',x,base+al2(1,6)+(perdu?6:0),hex(hexA(A.nu,A.blanc?'#0c1220':A.pres,.55)))}
    if(A.troupe)for(let i=0;i<4;i++)poser(i%2?'assaut2':'assaut',w*(.5+i*.145)+al2(-5,5)|0,113+al2(-2,3),hex(A.blanc?'#141f33':hexA(A.pres,'#000000',.25)),L)}
  function colosse(X){const b=100;poly([[X-46,b],[X-50,74],[X-41,58],[X-27,56],[X-25,b]],N);poly([[X+46,b],[X+50,74],[X+41,58],[X+27,56],[X+25,b]],N);poly([[X-30,b],[X-32,60],[X-22,46],[X+22,46],[X+32,60],[X+30,b]],N);rect(X-15,32,31,16,N);rect(X-8,26,16,8,N);ligne(X+10,33,X+10,14,N);rect(X-19,37,5,5,N);rect(X+15,37,5,5,N);
    for(const[a,b_,c_,e]of[[-49,74,-41,58],[-41,58,-29,56],[-31,59,-22,46],[-22,46,-16,46],[-15,46,-15,32],[-15,32,-9,32],[-8,31,-8,26],[-8,26,7,26]])ligne(X+a,b_,X+c_,e,L);
    for(let y=62;y<98;y+=5){ligne(X-47,y,X-29,y,K);ligne(X+29,y,X+47,y,K)}for(let y=52;y<98;y+=7)for(const q of[-23,23])pt(X+q,y,L);disque(X,70,9,K);disque(X,70,5,hex('#0b0a10'));for(let k=-7;k<-1;k++)pt(X+k,62+(k&1),L);const o=hex(perdu?'#ff7a45':'#ffd76a');rect(X-20,54,5,3,o);rect(X+16,54,5,3,o);rect(X-12,38,5,2,o);rect(X+8,38,5,2,o);
    for(const q of[-36,36])for(let j=0;j<22;j++){const r=1+j*.28;for(let u=-r|0;u<=r;u++)if(al()<.75-j*.02)pt(X+q+u+j*.5,54-j,j%5===4?C[1]:N)}}
  if(perdu)for(let i=0;i<4;i++){const x=w*(.45+i*.15)|0;for(let j=0;j<40;j++){const r=2+j*.2;for(let u=-r|0;u<=r;u++)if(al()<.6-j*.01)pt(x+u+j*.4,base-4-j,N)}}
  /* ---- nous : les fils, les sacs, ce qui pousse ---- */
  const F=A.blanc?hex(perdu?'#1c2432':'#1c2a40'):K;for(let x=-6;x<w;x+=26){const y=108;ligne(x,y+8,x+9,y-6,F);ligne(x+9,y+8,x,y-6,F);if(!perdu||x%52){ligne(x+4,y-3,x+30,y-1,F);ligne(x+4,y+3,x+30,y+1,F)}for(let q=8;q<28;q+=6){pt(x+q,y-4,F);pt(x+q,y+4,F)}}
  const sac=A.blanc?hex('#2a3850'):K,ar=hex(hexA(A.blanc?'#2a3850':A.pres,A.nu,.5));for(let j=0;j<2;j++)for(let x=-15+j*8;x<w;x+=15){const y=117+j*7;rect(x+1,y,13,1,j?ar:L);rect(x,y+1,15,6,sac);if(j){pt(x+3,y+3,ar);pt(x+4,y+3,ar)}else if(A.blanc)rect(x+1,y,13,3,hex(perdu?'#8a93a6':'#ffffff'))}
  const pl=A.devant;if(pl)for(let i=0;i<w*(pl==='pavot'?.32:.24);i++){const x=al2(0,w),h=al2(5,pl==='roseau'?22:13),v=hex(pl==='epi'?'#8a4a18':pl==='oyat'?'#a8884a':pl==='roseau'?A.nu:pl==='pavot'?'#2f5a1e':'#1f4a2a'),y=HA-1;ligne(x,y,x+al2(-3,4),y-h-3,v);if(pl==='pavot'){rect(x-1,y-h-5,4,3,hex('#d83a28'));pt(x,y-h-4,hex('#6a1410'));pt(x-1,y-h-6,hex('#ff7a5a'))}if(pl==='epi')rect(x,y-h-7,2,6,hex('#f3c04e'));if(pl==='roseau')rect(x,y-h-6,2,5,hex('#6a4a38'))}
  if(issue==='gagne'){const X=w*.5|0;rect(X,8,2,114,hex('#4a2e1a'));rect(X,8,1,114,hex('#8a5a32'));for(let i=0;i<30;i++){const y=9+Math.round(Math.sin(i/5)*2);rect(X+2+i,y,1,18,hex(i<10?'#2f55a8':i<20?'#fbf4e2':'#c22e20'));if(Math.cos(i/5)<-.4)for(let j=0;j<18;j+=2)pt(X+2+i,y+j+(i&1),hex(i<10?'#1f3c7c':i<20?'#d8ccb0':'#8e2018'))}}
  /* ---- l'air ---- */
  const a=A.air,nb=w*({neige:.75,pluie:.8,braises:.28,gaz:0,feuilles:.2,vent:.3}[a]||0)*(issue==='gagne'&&a==='pluie'?0:1);for(let i=0;i<nb;i++){const x=al2(0,w),y=al2(0,HA-14);if(a==='neige')rect(x,y,al()<.3?2:1,al()<.3?2:1,hex('#ffffff'));if(a==='pluie')ligne(x,y,x-2,y+6,C[n]);if(a==='braises')pt(x,y*.8+22,hex(al()<.5?'#ffd76a':'#ff8a3a'));if(a==='feuilles')rect(x,y,2,1,hex(al()<.5?'#e8702a':'#a83a18'));if(a==='vent')rect(x,y*.45+66,al2(5,16),1,col('#f4dfae'))}
  if(a==='gaz')for(let y=74;y<116;y++)for(let x=0;x<w;x++){const v=.52-Math.abs(y-98)/40+Math.sin(x/17+y/9)*.22+Math.sin(x/6)*.06;if(v>B(x,y)+.55)pt(x,y,col('#c8d24a'))}
  c.width=w;c.height=HA;const x=c.getContext('2d'),im=x.createImageData(w,HA);new Uint32Array(im.data.buffer).set(d);x.putImageData(im,0,0);
  qui.forEach((p,i)=>{const f=F_(p);x.drawImage(img,f[0],f[1],f[2],f[3],(qui.length>1?12+i*44:16),HA-f[3]+(i?2:0),f[2],f[3])})}
const F_=p=>F['p_'+p][0];
