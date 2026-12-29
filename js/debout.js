'use strict';
// La vue de trois quarts : le terrain reste vu de dessus, tout ce qui a une hauteur se tient debout.
// Les images portent les mêmes noms et les mêmes rangées que l'atlas : spr() est détourné vers debout(), le reste du dessin ne change pas.
// Pendant la scène, les images attendent dans pileD, puis sont posées de l'arrière vers l'avant ; dessus : jauges et flèches, par-dessus tout.
const D=DEBOUT.frames,imgD=new Image();imgD.src=DEBOUT.img;
for(const n in D)if(!F[n]){F[n]=D[n];D[n].neuf=1}                       // les images qui n'existent que debout
const deboutPour=()=>imgD.complete&&imgD.naturalWidth>0;
// Les essences de chaque mission, avec leur part ; l'âge se tire de la place de l'arbre, donc jamais deux fois le même bois.
const AGES_={vert:[['jeune',2],['adulte',5],['vieux',2],['mort',.4]],vieux:[['adulte',3],['vieux',3],['mort',2]],blesse:[['adulte',1],['vieux',1],['mort',5],['brule',2]],mort:[['mort',5],['brule',2]],brule:[['brule',4],['mort',1]]};
const BOIS_DE={
 lisiere:[[['chene',5],['hetre',4],['bouleau',3]],'vert'],
 meuse:[[['peuplier',5],['pommier',3],['saule',1]],'vert'],
 col:[[['sapin_neige',1]],'vert'],
 saillant:[[['platane',2],['peuplier',1]],'blesse'],
 redoute:[[['sapin',4],['pin',1]],'vert'],
 canal:[[['saule',4],['peuplier',2]],'vieux'],
 cretes:[[['hetre_automne',4],['chene_automne',3],['bouleau_automne',3],['sapin',2]],'vert'],
 fort:[[['chene',2],['hetre',2],['bouleau',1]],'mort'],
 voie:[[['platane',4],['peuplier',1]],'vieux'],
 coquelicots:[[['chene',2],['peuplier',2],['pommier',3]],'vert'],
 casemates:[[['chene_automne',2],['hetre_automne',2],['sapin',2]],'mort'],
 oise:[[['saule',4],['peuplier',1],['bouleau',1]],'blesse'],
 bourbier:[[['chene',2],['hetre',2],['peuplier',1],['saule',1]],'brule'],
 caillebotis:[[['pin',1]],'vieux'],
 treve:[[['sapin_neige',1]],'vert'],usine:[[['pin',1]],'brule'],
 crete:[[['pin',2],['chene',1]],'brule']};
const parPart=(l,k)=>{let s=0;for(const q of l)s+=q[1];k*=s;for(const q of l)if((k-=q[1])<0)return q[0];return l[0][0]};
const hasard=(x,y,n)=>{const v=Math.sin(x*12.9898+y*78.233+n*37.7)*43758.5453;return v-Math.floor(v)};
const nu_=e=>e.replace(/_(automne|neige)$/,'');           // mort ou brûlé, un arbre n'a plus de feuillage
function nomArbre(t,x=t.x,y=t.y){const[E,a]=BOIS_DE[mission.id]||BOIS_DE.lisiere;let e=parPart(E,hasard(x,y,1)),q=t.feu?'mort':t.brule?'brule':parPart(AGES_[a],hasard(x,y,2));if(q==='mort'||q==='brule')e=nu_(e);return'ar_'+e+'_'+q}
// Le décor sombre : une copie de l'atlas teintée pour la mission. Les hommes gardent leurs couleurs, donc on les voit.
let imgS=null,sombreK='';
function teinter(){const s=fr().sombre;if(!s){sombreK='';imgS=null;return}const k=s.join();if(k===sombreK)return;sombreK=k;imgS=document.createElement('canvas');imgS.width=imgD.width;imgS.height=imgD.height;const c=imgS.getContext('2d');c.drawImage(imgD,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=s[1];c.fillStyle=s[0];c.fillRect(0,0,imgS.width,imgS.height)}
// Le décor respire : quatre images par variante, chacun à son rythme
const LENT={meule:.8,rocher:.8,souche:.8,croix:2.4,fanion:5,feu:8,flaque:2.6,cendre:3,casque:.7,fusil:.7,caisse:.5,colis:4,tonneau:.5,douilles:.6,craie:.6,coquillage:.6,bloc_beton:.6,barque:1.2,peniche:1,nenuphar:1.2,tourelle:.7,drapeau:6,canon:.9,char:2};
const PLATS=new Set(DEBOUT.plat),VIF=/^(feu|colis|cendre|drapeau|reverbere|ar_.*_brule)$/;
const hauteurDe=t=>({cavalier:34,char:26,beute:34,kwagen:46,colosse:98,bonhomme:94,robot:36,bobine:22,fourneau:104}[t]||19);
const BIAIS={t_fond:-15,t_devant:15,...Object.fromEntries(['1','2','3a','3b','4a','4b'].flatMap(k=>[['t_guet'+k,-12],['t_guet_d'+k,15]])),bouche:4,t_rail:-3,t_rail_bas:3,caisse:-4};
// demi-largeur de l'ombre au sol, par famille
const OMBRES=[[/^(f14|f15|fr|de|d16)_(marche|tir|lance|pelle)|^e_(sap|gre|off|fla|mit)/,6],[/^e_cuirasse/,7],[/^h_/,8],[/^e_cavalier/,15],[/^e_char/,24],[/^e_beute/,31],[/^e_kwagen/,46],[/^e_colosse/,40],[/^ep_colosse/,46],[/^ep_beute/,31],[/^ep_kwagen/,46],[/^m_char/,21],[/^m_auto/,16],[/^camion/,18],[/^a_canon/,16],[/^a_(mit|cra|pro)/,9],[/^cagna/,24],[/^ar_.*_jeune/,8],[/^ar_(sapin|bouleau|peuplier).*(adulte|vieux)/,12],[/^ar_.*(adulte|vieux)/,18],[/^ar_/,7],[/^moyette/,8],[/^meule/,15],[/^(rocher|bloc_beton|buisson)/,11],[/^char$/,22],[/^canon$/,14],[/^puits/,12],[/^tourelle/,28],[/^(reverbere|croix|souche|fanion|fusil)/,4],[/^(tente)/,20],[/^(corbeau|mouette|pigeon|rat|lapin)$/,2.4],[/^(chien|chien_assis)$/,4.4],[/^(e|m)_(robot|bobine)$/,8],[/^e_bonhomme/,28],[/^bonhomme/,9],[/^(cadeau|lanterne)/,6],[/^sapin_fete/,18],[/^fourneau/,28],[/^(engrenage|caisson|bras|tuyau)/,12],[/^charrette/,16],[/^(caisse|tonneau)/,7]],ombreDe={};
const rayonO=n=>ombreDe[n]??(ombreDe[n]=(OMBRES.find(([r])=>r.test(n))||[0,0])[1]);
function debout(n,i,x,y,ox,oy){
  if(n==='ombre'||n==='e_colosse_t')return true;
  if(n==='a_poste'){debout('t_fond',i,x,y,0,0);debout('t_devant',i,x,y,0,0);return true}
  if(n==='feu'){if(!pileD)return false;foyerDebout(x,y)}
  if(n.startsWith('de_')&&(fr().tenue||'fr')==='fr')n='d16'+n.slice(2);     // casque d'acier à partir de 1916
  const q=D[n];if(!q)return false;const va=DEBOUT.var[n],deco=va||n==='drapeau';
  if(va)i=((i|0)%va)*4+((T*(LENT[n]||1.7)+x*.37+y*.61|0)&3);
  if(n==='ep_colosse'){const d=decor.find(d=>d.n===n&&d.x===x&&d.y===y),t=d&&d.ne?T-d.ne:9;i=t>=0&&t<1.2?4+(t/.4|0):(T*3|0)&3}   // il tombe à genoux, puis en avant ; ensuite son épave rougeoie
  if(/^e_colosse(_\d)?$/.test(n)){const e=ennemis.find(e=>e.t==='colosse');i=i*4+(e&&!e.stop&&!pause?(T*2.4|0)&3:0)}
  const no=((i|0)%q.length+q.length)%q.length,moi=lHomme(n,no),f=moi||q[no],X=Math.round(HT-1-y-cam.x+ox),sol=Math.round(x-cam.y),Y=sol+Math.round(oy)+(n.startsWith('t_rail')?0:4),h=f[3]-(coupe&&!DECOR_.test(n)?Math.max(0,coupe-(f[3]-f[5])):0);
  const src=moi?pageH:imgS&&deco&&!VIF.test(n)?imgS:imgD;if(!pileD||PLATS.has(n)){g.drawImage(src,f[0],f[1],f[2],h,X-f[4],Y-f[5],f[2],h);return true}
  // un arbre qui cache quelqu'un devient transparent
  const hq=f[5]-2,cache=(o,m)=>Math.abs(PX(o.x,o.y)-X)<f[2]/2+m&&sol-PY(o.x,o.y)>-2&&sol-PY(o.x,o.y)<hq,a=/^(ar_|sapin_fete)/.test(n)&&!/(mort|brule)$/.test(n)&&(ennemis.some(e=>!e.mort&&cache(e,-3))||defs.some(d=>cache(d,2)))?.4:g.globalAlpha;
  pileD.push([sol+(BIAIS[n]||0),f,X-f[4],Y-f[5],a,h,coupe?0:rayonO(n),X,Y,src]);return true}
const DECOR_=/^(caisse|t_)/;
// Les murs montent jusqu'à seize pixels (0.28.0) : le dessus glisse vers le haut, la face du bas apparaît. Rangés par bandes de quatre lignes pour passer devant ou derrière les hommes.
// Une ruine a sa crête cassée, sa brique, ses restes d'enduit et ses fenêtres vides ; un fort est droit, en béton, avec des créneaux de tir. Un mur reste bas devant un emplacement : il ne doit pas le cacher.
const HM=16,mursC=document.createElement('canvas'),murT=new Uint8Array(64*64);mursC.width=HT;mursC.height=W/4*(HM+4);const mursG=mursC.getContext('2d');
const estMur=(x,y)=>{if(x<0||y<0||x>=W||y>=HT)return false;const k=y*W+x;return M[k]===PIERRE&&H[k]>1.15&&H[k]<2.6};
const teint=(c,k)=>(255<<24)|(Math.min(255,((c>>16)&255)*k)<<16)|(Math.min(255,((c>>8)&255)*k)<<8)|Math.min(255,(c&255)*k);
const ondeM=(x,y,n)=>{const a=Math.floor(x/n),b=Math.floor(y/n),u=x/n-a,v=y/n-b,m=(p,q,t)=>p+(q-p)*t*t*(3-2*t);return m(m(grainM(a,b),grainM(a+1,b),u),m(grainM(a,b+1),grainM(a+1,b+1),u),v)};
const auFort=(x,y)=>mission.type==='fort'&&Math.abs(x-FX)<FL+4&&Math.abs(y-FY)<FH+4;
// Les forts (0.47.0, demande de Jérôme : chacun le sien, le dernier épique) : bâtis d'avance par outils/debout_forts.py, posés en six pièces (le sol, quatre angles, le cœur) pour que les hommes passent devant et derrière
// haut : où flotte le drapeau, au-dessus du centre ; feux : les brasiers des tours [droite, bas, hauteur], à l'écran
const FORTS_D={redoute:{haut:68},fort:{},casemates:{haut:40},crete:{haut:84,feux:[[-62,-60,47],[62,-60,47],[-62,60,47],[62,60,47]]}},fortD=()=>mission.type==='fort'&&FORTS_D[mission.id];
function dessinerFort(){const o=fortD();if(!o||!pileD||!enVue(FX,FY,190))return;const X=PX(FX,FY),Y=PY(FX,FY),im=fr().sombre&&imgS||imgD,p=(k,s)=>{const f=D['f_'+mission.id+'_'+k][0];if(f[2]<3)return;const q=[s,f,X-f[4],Y-f[5],1,f[3],0,X,Y,im];q[13]=1;pileD.push(q);if(im!==imgD){const r=q.slice();r[0]+=.01;r[4]=.5;r[9]=imgD;r[13]=1;pileD.push(r)}};   // la nuit les teinte à moitié seulement : on doit reconnaître son fort
  p('sol',-1.1e5);p('hg',Y-22);p('hd',Y-22);if(o.haut)p('c',Y+17);p('bg',Y+63);p('bd',Y+63);
  if(o.haut){const f=D.drapeau[(T*6|0)&3];const q=[Y+17.5,f,X-f[4],Y-o.haut-f[5],1,f[3],0,X,Y,imgD];q[13]=1;pileD.push(q)}
  for(const[i,[a,b,h]]of(o.feux||[]).entries())empiler(Y+(b<0?-21:64),()=>dessinerFeu(g,3,X+a,Y+b-h+3,T,i))}
function hautMur(x,y){if(auFort(x,y))return fortD()?0:10;const bas=voies&&voies.places.some(p=>x>p.x-6&&x-p.x<44&&Math.abs(y-p.y)<34);const h=4+ondeM(x+7,y+3,11)*15+grainM(x>>1,y>>1)*2.4;return Math.round(Math.min(bas?6:HM,h))}
const BRIQUE_=['#54261d','#7e3a2a','#a04e38','#bd6c4e'].map(hex),ENDUIT_=['#7d6c58','#a8926f','#cbb48c','#e4d2ac'].map(hex);
const mele=(a,b,k)=>{let r=255<<24;for(const s of[0,8,16])r|=Math.round(((a>>s)&255)*(1-k)+((b>>s)&255)*k)<<s;return r};
function faceMur(x,y,z,z0){const X=HT-1-y,sol=z0-z,p=RAMP[PIERRE];   // sol : la hauteur au-dessus du sol
  if(auFort(x,y)){const u=((X%26)+26)%26;if(sol>3&&sol<7&&u>7&&u<17)return p[sol===6?1:0];return p[z===1?5:sol===0?0:u===0?1:sol<3?2:3]}
  const c=Math.floor(X/19),u=X-c*19;if(z0>9&&grainM(c,3)>.35&&u>6&&u<13&&sol>2&&sol<9)return sol===3?ENDUIT_[1]:hex('#171019');   // une fenêtre vide et son appui
  const joint=sol%3===0||(X+((sol/3|0)&1)*3)%6===0,ton=(joint?1:2)+(z===1?1:0)-(sol===0?1:0),enduit=ondeM(X+40,sol*1.6,7)>.55;return mele((enduit?ENDUIT_[clamp(z===1?3:sol<2?1:2,0,3)]:BRIQUE_[clamp(ton,0,3)]),p[clamp(ton+1,0,6)],(p[4]&255)+((p[4]>>8)&255)+((p[4]>>16)&255)<330?.74:.42)}
function monterMurs(x0,y0,w,h,d){if(w>16||h>16){for(let i=0;i<w;i+=16)for(let j=0;j<h;j+=16){const l=Math.min(16,w-i),m=Math.min(16,h-j),q=new Uint32Array(l*m);for(let a=0;a<l;a++)for(let b=0;b<m;b++)q[a*m+m-1-b]=d[(i+a)*h+h-1-j-b];monterMurs(x0+i,y0+j,l,m,q)}return}
  const lourds=decor.filter(q=>q.lourd||q.n==='tourelle').filter(q=>q.x>x0-34&&q.x<x0+w+34&&q.y>y0-34&&q.y<y0+h+34),mur=(x,y)=>estMur(x,y)&&!lourds.some(q=>{const[a,b]=LOURD[q.n]||(q.n==='peniche'?[33,11]:[19,19]);return Math.abs(q.x-x)<=a+1&&Math.abs(q.y-y)<=b+1});
  const h_=(x,y)=>mur(x,y)?hautMur(x,y):0;let o=null,im=null;const L=HM+4,pose=(X,Y,c)=>{o[Y*h+X]=c};
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){const x=x0+i,y=y0+j,z0=h_(x,y);if(!z0)continue;if(!o){im=mursG.createImageData(h,w/4*L);o=new Uint32Array(im.data.buffer)}
    const Y=(i>>2)*L+(i&3)+HM-z0,X=h-1-j,vis=z0-h_(x+1,y);pose(X,Y,teint(d[i*h+X],h_(x,y+1)<z0-1?1.25:h_(x-1,y)<z0-1?1.14:1));   // la lumière vient du haut à gauche
    for(let z=1;z<=vis;z++)pose(X,Y+z,faceMur(x,y,z,z0))}
  const t=(y0>>4)*64+(x0>>4);murT[t]=o?1:0;if(o)mursG.putImageData(im,HT-y0-h,(x0>>2)*L)}
function poserMurs(){const L=HM+4;for(let bx=Math.max(0,cam.y>>4);bx<=(cam.y+vh+HM)>>4&&bx<W>>4;bx++)for(let by=0;by<HT>>4;by++)if(murT[by*64+bx]){const sx=HT-(by<<4)-16,X=sx-cam.x|0;if(X>vw||X<-16)continue;for(let b=0;b<4;b++){const x=bx*16+b*4,Y=x-cam.y-HM|0;pileD.push([x-cam.y+3,[sx,(bx*4+b)*L,16,L],X,Y,1,L,0,X,Y,mursC])}}}
// Le liseré : la silhouette de toute l'unité, claire, décalée d'un pixel tout autour. Nos unités seules l'ont, donc on les distingue de l'ennemi et du décor.
const cLis=document.createElement('canvas'),gLis=cLis.getContext('2d');cLis.width=cLis.height=112;
function lisere(l,d){const X0_=PX(d.x,d.y)-56|0,Y0_=PY(d.x,d.y)-76|0;gLis.globalCompositeOperation='source-over';gLis.clearRect(0,0,112,112);for(const[,f,X,Y,,h,,,,src,q]of l)if(q===d)gLis.drawImage(src,f[0],f[1],f[2],h,X-X0_,Y-Y0_,f[2],h);gLis.globalCompositeOperation='source-in';gLis.fillStyle='#fff1c4';gLis.fillRect(0,0,112,112);g.globalAlpha=.92;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])g.drawImage(cLis,X0_+a,Y0_+b);g.globalAlpha=1}
// Un dessin libre (flamme, incendie) rangé avec les autres à sa profondeur : ce qui est devant le cache, il cache ce qui est derrière (0.40.1, demande de Jérôme)
function empiler(sol,f){pileD?pileD.push([sol,null,0,0,1,0,0,0,0,null,undefined,undefined,f]):f()}
function poserDebout(){monterSol();monterSaut();poserMurs();const l=pileD;pileD=null;l.sort((a,b)=>a[0]-b[0]);
  g.fillStyle='rgba(44,20,46,.34)';g.beginPath();for(const q of l){const r=q[6];if(!r)continue;const X=q[7]+r*.45,Y=q[8]+1;g.moveTo(X+r,Y);g.ellipse(X,Y,r,Math.max(2.4,r*.34),0,0,7)}g.fill();
  voileOr();const vus_=new Set();for(const q of l){if(q[12]){g.globalAlpha=1;q[12]();continue}const[,f,X,Y,a,h,,,,src,d,mat]=q;if(d&&!vus_.has(d)){vus_.add(d);lisere(l,d)}g.globalAlpha=a;if(mat){g.save();g.transform(...mat);g.drawImage(src,f[0],f[1],f[2],h,X,Y,f[2],h);g.restore()}else g.drawImage(src,f[0],f[1],f[2],h,X,Y,f[2],h)}g.globalAlpha=1;for(const f of dessus)f();dessus=[]}
// Les portraits de la roue, debout eux aussi
function portraitDebout(c,n,i,X,Y){const q=D[n==='a_poste'?'t_fond':n];if(!q)return false;const f=q[i%q.length];c.drawImage(imgD,f[0],f[1],f[2],f[3],X-f[4]|0,Y+7-f[5]|0,f[2],f[3]);return true}
function iconeDebout(n,i,px){const f=D[n][i],k=Math.min(3.4,px/Math.max(f[2],f[3])),c=document.createElement('canvas');c.className='ic';c.width=f[2];c.height=f[3];c.style.width=f[2]*k+'px';c.style.height=f[3]*k+'px';c.getContext('2d').drawImage(imgD,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);return c}
