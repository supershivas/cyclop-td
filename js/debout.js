'use strict';
// La vue de trois quarts : le terrain reste vu de dessus, tout ce qui a une hauteur se tient debout.
// Les images portent les mêmes noms et les mêmes rangées que l'atlas : spr() est détourné vers debout(), le reste du dessin ne change pas.
// Pendant la scène, les images attendent dans pileD, puis sont posées de l'arrière vers l'avant ; dessus : jauges et flèches, par-dessus tout.
const D=DEBOUT.frames,imgD=new Image();imgD.src=DEBOUT.img;
const TROIS_QUARTS=['meuse'];                    // les missions déjà redessinées
const deboutPour=id=>TROIS_QUARTS.includes(id)&&imgD.complete;
const hauteurDe=t=>({cavalier:34,char:26,beute:34,kwagen:46,colosse:98}[t]||19);
const BIAIS={t_fond:-15,t_devant:15,bouche:4,t_rail:-3,t_rail_bas:3,caisse:-4};
// demi-largeur de l'ombre au sol, par famille
const OMBRES=[[/^(f14|f15|fr|de)_(marche|tir|lance|pelle)|^e_(sap|gre|off|fla|mit)/,6],[/^e_cuirasse/,7],[/^h_/,8],[/^e_cavalier/,15],[/^e_char/,24],[/^e_beute/,31],[/^e_kwagen/,46],[/^e_colosse$/,40],[/^m_char/,21],[/^m_auto/,16],[/^camion/,18],[/^a_canon/,16],[/^a_(mit|cra|pro)/,9],[/^cagna/,24],[/^(peuplier|arbre)/,15],[/^moyette/,8],[/^(tente)/,20],[/^charrette/,16],[/^(caisse|tonneau)/,7]],ombreDe={};
const rayonO=n=>ombreDe[n]??(ombreDe[n]=(OMBRES.find(([r])=>r.test(n))||[0,0])[1]);
function debout(n,i,x,y,ox,oy){
  if(n==='ombre'||n==='e_colosse_t')return true;
  if(n==='a_poste'){debout('t_fond',i,x,y,0,0);debout('t_devant',i,x,y,0,0);return true}
  const q=D[n];if(!q)return false;
  if(n==='e_colosse'){const e=ennemis.find(e=>e.t==='colosse');i=i*4+(e&&!e.stop&&!pause?(T*2.4|0)&3:0)}
  const f=q[((i|0)%q.length+q.length)%q.length],X=Math.round(HT-1-y-cam.x+ox),sol=Math.round(x-cam.y),Y=sol+Math.round(oy)+(n.startsWith('t_rail')?0:4),h=f[3]-(coupe&&!DECOR_.test(n)?Math.max(0,coupe-(f[3]-f[5])):0);
  if(!pileD){g.drawImage(imgD,f[0],f[1],f[2],h,X-f[4],Y-f[5],f[2],h);return true}
  // un arbre qui cache quelqu'un devient transparent
  const a=/^(peuplier|arbre)/.test(n)&&(ennemis.some(e=>!e.mort&&Math.abs(PX(e.x,e.y)-X)<15&&sol-PY(e.x,e.y)>-2&&sol-PY(e.x,e.y)<36)||defs.some(d=>Math.abs(PX(d.x,d.y)-X)<18&&sol-PY(d.x,d.y)>-2&&sol-PY(d.x,d.y)<36))?.45:g.globalAlpha;
  pileD.push([sol+(BIAIS[n]||0),f,X-f[4],Y-f[5],a,h,coupe?0:rayonO(n),X,Y]);return true}
const DECOR_=/^(caisse|t_)/;
function poserDebout(){const l=pileD;pileD=null;l.sort((a,b)=>a[0]-b[0]);
  g.fillStyle='rgba(44,20,46,.34)';g.beginPath();for(const q of l){const r=q[6];if(!r)continue;const X=q[7]+r*.45,Y=q[8]+1;g.moveTo(X+r,Y);g.ellipse(X,Y,r,Math.max(2.4,r*.34),0,0,7)}g.fill();
  for(const[,f,X,Y,a,h]of l){g.globalAlpha=a;g.drawImage(imgD,f[0],f[1],f[2],h,X,Y,f[2],h)}g.globalAlpha=1;for(const f of dessus)f();dessus=[]}
// Les portraits de la roue, debout eux aussi
function portraitDebout(c,n,i,X,Y){const q=D[n==='a_poste'?'t_fond':n];if(!q)return false;const f=q[i%q.length];c.drawImage(imgD,f[0],f[1],f[2],f[3],X-f[4]|0,Y+7-f[5]|0,f[2],f[3]);return true}
function iconeDebout(n,i,px){const f=D[n][i],k=Math.min(3.4,px/Math.max(f[2],f[3])),c=document.createElement('canvas');c.className='ic';c.width=f[2];c.height=f[3];c.style.width=f[2]*k+'px';c.style.height=f[3]*k+'px';c.getContext('2d').drawImage(imgD,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);return c}
