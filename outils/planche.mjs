// La planche des illustrations : cartes bonus (deux instants), nouveautés (cinq instants), affiches, et chaque tireur du jeu dans les huit directions.
//   node outils/planche.mjs [dossier]      → cartes.png, nouveautes.png, affiches.png, tireurs.png (captures/ par défaut)
// À regarder après toute nouvelle scène : chacun va-t-il là où il regarde, la flamme sort-elle du canon ?
import { writeFileSync, mkdirSync } from 'node:fs';
import { servir, lancerChromium } from './navigateur.mjs';
const dossier = process.argv[2] || 'captures'; mkdirSync(dossier, { recursive: true });
const site = await servir(), nav = await lancerChromium(), p = await nav.newPage();
p.on('pageerror', e => { console.error('ERREUR', e.message); process.exitCode = 1; });
await p.goto(site.base + 'index.html'); await p.waitForFunction('window.pret===1&&intro.img'); await p.waitForTimeout(500);
const ecrire = (n, u) => { writeFileSync(`${dossier}/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log(`${dossier}/${n}.png`); };
const planche = (n, f) => p.evaluate(`(()=>{const T=(l,h)=>{const c=document.createElement('canvas');c.width=l;c.height=h;c.getContext('2d').imageSmoothingEnabled=false;return c};return (${f})(T).toDataURL()})()`).then(u => ecrire(n, u));
await planche('cartes', `T=>{const ids=Object.keys(SCENES_B),H=200,o=T(1740,ids.length*H),g=o.getContext('2d');ids.forEach((id,r)=>{for(let n=1;n<4;n++){const fu=new Fumee(LB,HB,{cell:8,max:110,vent:[5,0]});for(let i=0;i<60;i++){const t=9.6+i/12;fuB=fu;VOLUTES_B[id]?.(n,t,1/12,fu);fu.pas(1/12);if(i===50||i===54){const v=T(largB(id,n),Math.round(largB(id,n)*HB/LB));sceneBonus(v.getContext('2d'),id,n,t);g.drawImage(v,((n-1)*2+(i>50))*290,r*H,288,H-2)}fuB=null}}});return o}`);
await planche('nouveautes', `T=>{const ids=Object.keys(DEMOS),H=146,o=T(1600,ids.length*H),g=o.getContext('2d');ids.forEach((k,r)=>{const v=T(248,110);v.cle=k;v.fu=new Fumee(248,110,{cell:8,max:120,vent:[5,0]});for(let i=0,n=0;n<5;i++){peindreDemo(v,1+i/12,1/12);if(i%8===7)g.drawImage(v,n++*320,r*H,318,H-3)}});return o}`);
await planche('affiches', `T=>{const ids=Object.keys(AFFICHES),o=T(1500,Math.ceil(ids.length/3)*240),g=o.getContext('2d');ids.forEach((id,i)=>{const v=T(1,1);affiche(v,id,270);g.drawImage(v,i%3*500,(i/3|0)*240,498,498*v.height/v.width)});return o}`);
// Chaque tireur du jeu, dans les huit directions, à l'instant du coup
await p.setViewportSize({ width: 844, height: 390 });
await planche('tireurs', `T_=>{window.TEST=1;window.requestAnimationFrame=()=>0;intro.actif=false;rencontres=()=>{};ui.sauver=()=>{};ui.fin=()=>{};vus.tuto=vus.passe=1;nouvellePartie('lisiere',7,[],99);peindre(0,0,W,HT);etat='jeu';enCours=true;pause=false;montrer('');tailler();arbres=[];decor=[];fumees_=()=>{};
const M=['tireuse','tirailleurs0','tirailleurs2','tirailleurs3','section0','mitrailleuse0','mitrailleuse2','mitrailleuse3','canon0','canon2','canon3','crapouillot0','auto0','auto2','auto3','schneider0','schneider2','schneider3','+fantassin','+mitrailleur','+char','+beute','+kwagen','+colosse'],Q=100,o=T_(1600,M.length*200),x=o.getContext('2d'),X=OX+200,Y=380,cv=[...document.querySelectorAll('canvas')].find(c=>c.offsetWidth>300);
M.forEach((n,r)=>{for(let k=0;k<8;k++){const a=k*PI/4,mal=n[0]==='+',id=n.replace(/[+0-9]/g,''),but={x:X+Math.cos(a)*90,y:Y+Math.sin(a)*90,t:'fantassin',pv:9,max:9,k:.4,p:0,a:0,v0:1,cd:9},t=T-.02;ennemis=[];defs=[];hero=null;
if(mal)ennemis=[{t:id,x:X,y:Y,a,p:0,pv:99999,max:99999,c:0,k:.4,cd:9,nf:9,vu:0,f:null,but,stop:1,tire:t,vise:a}];else{defs=[{id,x:X,y:Y,a,cap:a,pv:999,niv:+(n.match(/[0-9]$/)||[0])[0],spe:0,k:.4,cd:1,cible:but,tire:t,tirs:[t,t,t,t],p:0}];if(HEROS[id])hero={id,niv:1,t:0,actif:0,monte:-99,xp:0}}
places.clear();centrer(X,Y);for(let z=0;z<2;z++)rendre(0);const s=cv.width/vw;x.drawImage(cv,(PX(X,Y)-Q/2)*s,(PY(X,Y)-Q*.62)*s,Q*s,Q*s,k*200,r*200,198,198)}});return o}`);
await nav.close(); await site.close();
