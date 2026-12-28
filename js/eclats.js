'use strict';
// Les débris (0.41.0, demande de Jérôme : ni carrés ni rectangles). Chaque éclat est un polygone cassé au hasard, éclairé d'en haut à gauche et cerné d'encre s'il est assez gros.
// Une matière dit ses couleurs et sa façon de casser ; six formes par matière, douze angles, peints une fois puis gardés. Ne connaît que l'écran, sauf matiereA et semerEclats.
const ENCRE_E='#22121a',MATIERES={bois:['#4a2c1a','#7e5430','#a87848','#d8b07a'],fer:['#2c3440','#566474','#8c9aa4','#d0dade'],rouille:['#3c2018','#7a4428','#a8683a','#d49a5c'],pierre:['#46424a','#74706e','#a09a92','#d8d2c4'],brique:['#54241c','#8e3e2c','#b85a40','#e09070'],craie:['#8a7c60','#c0ae8a','#e6d8b4','#fffaea'],braise:['#a82c14','#f0662a','#ffb83c','#fff2b8'],neige:['#7c90bc','#b4c4e0','#e4ecf6','#ffffff'],feldgrau:['#343c30','#4c5844','#6d7a55','#9aa878']};
const eclatsC=new Map();
const teinteE=v=>'#'+[v&255,v>>8&255,v>>16&255].map(q=>q.toString(16).padStart(2,'0')).join('');
// La terre et l'herbe prennent les couleurs du sol de la mission
function couleursE(m){if(m==='terre')return[0,2,3,5].map(i=>teinteE(RAMP[BOUE][i]));if(m==='sol')return[1,3,4,6].map(i=>teinteE(RAMP[TERRE][i]));if(m==='herbe')return[1,3,4,5].map(i=>teinteE(RAMP[HERBE][i]));return MATIERES[m]}
function formeE(m,f){const r=i=>brF(f*17+i*3.7+m.length),P=[];
  if(m==='bois'){const w=.16+r(1)*.14;return[[-1,-w*.3],[-.72,-w],[.5+r(2)*.3,-w*(.7+r(3)*.4)],[.78,-w*.1],[1,-w*(r(4)-.2)],[.7,w*.5],[.86,w],[-.5-r(5)*.3,w],[-.82,w*.35]]}   // une écharde, fendue au bout
  const n=m==='fer'||m==='rouille'?3+(f%3):5+(f%4),al=m==='fer'||m==='rouille'?.35+r(9)*.4:.62+r(9)*.38;for(let i=0;i<n;i++){const a=(i+(r(i+10)-.5)*.75)/n*6.283,q=.62+r(i+20)*.38;P.push([Math.cos(a)*q,Math.sin(a)*q*al])}return P}
function eclatIm(m,f,l,o){const cle=(m==='terre'||m==='sol'||m==='herbe'?mission.id:'')+m+f+'.'+l+'.'+o;let c=eclatsC.get(cle);if(c)return c;if(eclatsC.size>2600)eclatsC.clear();
  const a=o/12*6.283,ca=Math.cos(a),sa=Math.sin(a),P=formeE(m,f).map(([x,y])=>[(x*ca-y*sa)*l,(x*sa+y*ca)*l]),n=Math.ceil(l)+2,t=n*2+1,C=couleursE(m),dans=(x,y)=>{let d=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[A,B]=P[i],[U,V]=P[j];if((B>y)!==(V>y)&&x<(U-A)*(y-B)/(V-B)+A)d=!d}return d};
  c=document.createElement('canvas');c.width=c.height=t;const g_=c.getContext('2d'),pl=[],ar=brF(f*5+1)*3.14+a,nx=Math.cos(ar),ny=Math.sin(ar);for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++)if(dans(x+.01,y+.01)||!x&&!y)pl.push([x,y]);
  if(l>=3&&m!=='braise'){g_.fillStyle=ENCRE_E;for(const[x,y]of pl){g_.fillRect(x+n-1,y+n,3,1);g_.fillRect(x+n,y+n-1,1,3)}}
  for(const[x,y]of pl){const face=x*nx+y*ny>l*.12?1:0,k=m==='braise'?3-Math.hypot(x,y)/l*2.6:1.55-(x*.55+y*.95)/l*1.15+(face?(ny<0||nx<0?.55:-.55):0);let i=Math.max(0,Math.min(3,Math.round(k)));if(m==='herbe'&&(x*nx+y*ny)<0)i=-1;g_.fillStyle=i<0?couleursE('terre')[Math.max(1,Math.min(3,Math.round(k)))]:C[i];g_.fillRect(x+n,y+n,1,1)}
  eclatsC.set(cle,c);return c}
// l : demi-longueur en pixels ; tour : un angle en radians
function eclat(g,m,f,l,tour,X,Y){const o=((Math.round(tour/6.283*12)%12)+12)%12,c=eclatIm(m,(f|0)%6,Math.max(1,Math.round(l)),o);g.drawImage(c,Math.round(X)-(c.width>>1),Math.round(Y)-(c.height>>1))}
// Ce qu'une explosion arrache, d'après le sol touché
function matiereA(x,y){const m=mAt(x|0,y|0);if(blanche())return'neige';return m===PIERRE?'pierre':m===GRAVATS?'brique':m===BOIS||m===ECORCE?'bois':m===TERRE?'sol':m===HERBE?'herbe':'terre'}
// Des gerbes d'éclats de tailles très inégales : beaucoup de miettes, quelques gros morceaux. Ils rejoignent volt_ (js/volutes.js), qui les fait voler, rebondir et s'arrêter
function semerEclats(x,y,R,m,n=4+R*.55|0,F=1){if(volt_.length>300)return;for(let i=0;i<n;i++){const q=alea2(),s=alea2()*2-1;volt_.push({x:FXx(x,y)+s*R*.35,y:x+(alea2()-.4)*R*.6,z:2+alea2()*4,vx:s*(46+R*4.6)*(.4+alea2()*.8)*F,vz:(48+R*5.2)*(.45+alea2()*.75)*F,t:0,l:1.2+q*q*q*(2.4+R*.26),r:alea2()*6,f:alea2()*6|0,w:(alea2()-.5)*15,m:m==='craie'&&i%3===0?'terre':(m==='terre'||m==='sol')&&i%5===4?'pierre':m})}}
