'use strict';
// L'interface : doigts, souris, clavier, manette, menus, sauvegarde. Rien ici ne change les règles.
let pause=false,vitesse=1,mode=TACTILE?'tactile':'clavier',outil=null,fantome=null,choisie=null,pontChoisi=null,curseur={x:W/2,y:640},vus={},campagne={etoiles:{},comps:[]};
const CLE='cyclop-td:prefs',horl=()=>performance.now();
const local=(dx,dy)=>debout_?[dy,-dx]:[dx,dy];
const versMonde=(cx,cy)=>{const[sx,sy]=debout_?[cy,innerWidth-cx]:[cx,cy];return{x:sy/ech+cam.y,y:HT-1-(sx/ech+cam.x)}};
const texte=(id,t)=>{const e=$(id);if(e.textContent!==t)e.textContent=t};
function icone(n,k=1,i=0){const f=F[n][i],c=document.createElement('canvas');c.className='ic';c.width=f[2];c.height=f[3];c.style.width=f[2]*k+'px';c.getContext('2d').drawImage(img,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);return c}
function dessinDef(id,niv=0){                    // portrait d'une défense, composé comme sur le terrain
  const c=document.createElement('canvas');c.className='ic';c.width=c.height=46;const x=c.getContext('2d'),p=(n,i,X,Y)=>{const f=F[n][i%F[n].length];x.drawImage(img,f[0],f[1],f[2],f[3],23+X-f[2]/2|0,23+Y-f[3]/2|0,f[2],f[3])},d=DEFENSES[id];
  if(d.icone){if(id==='barbeles'){p('barbele',0,-9,0);p('barbele',1,4,-2)}else p('a_mine',0,0,0);return c}
  if(id==='sapeurs')p('cagna',0,0,0);if(d.camp)p('a_poste',niv,0,0);if(id==='tirailleurs')for(const[X,Y]of[[3,0],[-4,-7],[-4,7]])p('fr_marche',0,X,Y);if(d.arme)p(d.arme,0,0,0);return c}
// Un bouton de jeu répond au lever du doigt : après un glissement, le navigateur avale le premier « click »
let tAppui=-1e9;                                 // commun à tous : le clic fantôme retombe parfois sur le bouton qui vient d'apparaître
function appui(b,f){let d=null;b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')d=e.pointerId});b.addEventListener('pointercancel',()=>d=null);
  b.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'||d!==e.pointerId)return;d=null;const q=document.elementFromPoint(e.clientX,e.clientY);if(q&&b.contains(q)){tAppui=horl();f()}});b.addEventListener('click',()=>{if(horl()-tAppui>600)f()});return b}
/* ---------- messages ---------- */
let tA=0,tB=0;
ui.dire=(t,cle)=>{if(cle){if(vus[cle])return;vus[cle]=1}const a=$('astuce');a.textContent=t;a.classList.add('vu');clearTimeout(tA);tA=setTimeout(()=>a.classList.remove('vu'),3600)};
ui.bandeau=(t,p)=>{texte('evtT',t);texte('evtP',p||'');$('evt').classList.add('vu');clearTimeout(tB);tB=setTimeout(()=>$('evt').classList.remove('vu'),3400)};
ui.passe=()=>{ui.dire('Un homme est passé. Moral : '+moral+'.');$('moral').classList.add('choc');setTimeout(()=>$('moral').classList.remove('choc'),500);if(navigator.vibrate)try{navigator.vibrate(40)}catch(e){}};
/* ---------- barre du bas ---------- */
function cartes(){const l=$('cartes');l.replaceChildren(...fr().dispo.map((id,i)=>{const b=document.createElement('button');b.className='carte';b.dataset.id=id;b.setAttribute('aria-label',DEFENSES[id].nom+', '+DEFENSES[id].prix+' de matériel');b.title=DEFENSES[id].nom;const p=document.createElement('span');p.textContent=DEFENSES[id].prix;b.append(dessinDef(id),p);return appui(b,()=>prendre(id))}))}
let majNec=true;ui.maj=()=>{majNec=true};
function bouton(t,f,cl='sec',non){const b=document.createElement('button');b.className=cl;b.textContent=t;if(non)b.classList.add('non');return appui(b,f)}
function panneau(){
  const p=$('panneau'),n=!!(outil||choisie||pontChoisi);$('cartes').hidden=n;p.hidden=!n;if(!n)return;
  if(outil==='artillerie'){p.replaceChildren(icone('i_barrage',1.6),mot('Tir d’artillerie',mode==='tactile'?'Touche la zone à pilonner.':'Vise la zone à pilonner.'),bouton('Annuler',lacher),...(mode==='tactile'?[bouton('Feu',valider,'gros')]:[]));return}
  if(outil){const d=DEFENSES[outil],non=fantome&&fantome.non;p.replaceChildren(dessinDef(outil),mot(d.nom,non||d.txt,non),bouton(d.trait?'Terminer':'Annuler',lacher),...(d.trait||mode!=='tactile'?[]:[bouton('Poser '+d.prix,valider,'gros',non)]));return}
  if(pontChoisi){const c=PONT.prix*MODS.pont,non=refusPont(pontChoisi);p.replaceChildren(icone('i_pont',1.6),mot('Pont',non||'Le faire sauter oblige les vagues à passer ailleurs.',non),fermer(),bouton(c?'Faire sauter '+c:'Faire sauter',()=>{if(dit(minerPont(pontChoisi)))lacher()},'gros',non));return}
  const d=choisie,t=DEFENSES[d.id].trait,q=prixNiveau(d.id,d.niv),s=st(d),sp=speDe(d.id,d.niv,d.spe),der=d.niv===1&&q;
  p.replaceChildren(dessinDef(d.id,d.niv),mot(der?'Niveau 2':sp.nom?DEFENSES[d.id].nom+', '+sp.nom.toLowerCase():DEFENSES[d.id].nom+(t?'':' '+(d.niv+1)),der?'Spécialité ?':q?NIVEAUX[d.niv+1].plus+'.':sp.txt?sp.txt[0].toUpperCase()+sp.txt.slice(1)+'.':'Solidité '+Math.ceil(d.pv)+' sur '+s.pv+'.'),fermer(),
    bouton('Démonter +'+valeurReprise(d.id,d.niv,d.pv/s.pv,d.base||0),()=>{demonter(d);lacher()}),
    ...(der?SPECIALITES[d.id].map((o,k)=>{const b=bouton('',()=>monter(d,k),'gros spe',argent<q),n=document.createElement('b'),e=document.createElement('span');n.textContent=o.nom+' '+q;e.textContent=o.txt;b.append(n,e);b.setAttribute('aria-label',o.nom+' : '+o.txt+', '+q+' de matériel');return b}):q?[bouton('Améliorer '+q,()=>monter(d,0),'gros',argent<q)]:[]))}
const fermer=()=>{const b=bouton('×',lacher,'sec croix');b.setAttribute('aria-label','Fermer');return b};
function monter(d,k){if(!d||!defs.includes(d))return;dit(ameliorer(d,k));vus.monter=1;panneau()}
function mot(t,p,al){const d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span');d.className='mot';b.textContent=t;s.textContent=p;if(al)s.className='alerte';d.append(b,s);return d}
const dit=r=>{if(r){ui.dire(r);S.vide()}return !r};
let dernierPan='';
function hud(){
  if(etat!=='jeu'&&etat!=='fini')return;texte('argent',''+argent);texte('moral',''+moral);texte('vag',vague?'Vague '+vague+' sur '+mission.vagues:'Préparation');texte('ciel',(heure|0)+' h, '+METEOS[meteo].l);
  const prep=phase==='prep';$('vague').classList.toggle('pret',prep);texte('vagueT',prep?(compte>0?'Lancer '+Math.ceil(compte):'Lancer'):ennemis.length+file.length+' en vue');
  $('barrage').classList.toggle('non',tirsPrets>0);texte('barrageT',tirsPrets>0?Math.ceil(tirsPrets)+' s':'Prêt');texte('vit','x'+vitesse);
  if(!majNec)return;majNec=false;for(const b of $('cartes').children)b.classList.toggle('non',argent<DEFENSES[b.dataset.id].prix);
  if(choisie&&!defs.includes(choisie))choisie=null;if(phase==='vague'&&!vus.monter&&defs.some(d=>{const q=prixNiveau(d.id,d.niv);return q&&argent>=q}))ui.dire('Flèche verte : touche la défense pour l’améliorer, même en pleine bataille.','fleche');
  const pr=$('annonce');pr.hidden=!prep;if(prep){const n={};for(const q of prochaine)n[q.t]=(n[q.t]||0)+q.n;pr.replaceChildren(...Object.entries(n).map(([t,k])=>{const e=document.createElement('span'),b=document.createElement('b');b.textContent=k;e.title=ENNEMIS[t].nom;e.append(b,icone(ENNEMIS[t].sprite,ENNEMIS[t].lourd?.6:ENNEMIS[t].r?.9:1.3,ENNEMIS[t].lourd?8:16));return e}));pr.prepend('Arrivent :')}
  panneau()}
/* ---------- outils ---------- */
function prendre(id){if(etat!=='jeu'||pause)return;S.init();choisie=null;pontChoisi=null;if(outil===id)return lacher();if(id!=='artillerie'&&argent<DEFENSES[id].prix){dit('Il manque '+(DEFENSES[id].prix-argent)+' de matériel.');return}
  if(id==='artillerie'&&tirsPrets>0){dit('L’artillerie recharge : '+Math.ceil(tirsPrets)+' s.');return}
  outil=id;fantome=null;if(mode==='manette')viserFantome(curseur.x,curseur.y);else if(mode==='tactile'&&id!=='artillerie'&&!DEFENSES[id].trait){const p=libreVers(id);viserFantome(p.x,p.y)}
  if(id!=='artillerie')ui.dire(DEFENSES[id].trait?'Glisse sur le terrain pour en poser plusieurs.':mode==='tactile'?'Fais glisser la défense. Les points bleus montrent ce qu’elle voit.':'Les points bleus montrent ce qu’elle voit.','pose'+(DEFENSES[id].trait||0));panneau()}
function libreVers(id){const cx=cam.y+(vh+(HAUTBAR-BASBAR)/ech)/2,cy=HT-1-cam.x-vw*.45;for(let r=0;r<130;r+=12)for(let a=0;a<6.2;a+=.7){const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(!refus(id,x,y))return{x,y}}return{x:cx,y:cy}}
function viserFantome(x,y){x=clamp(x,2,W-2);y=clamp(y,40,HT-4);const non=outil==='artillerie'?'':refus(outil,x,y),av=fantome&&fantome.non;fantome={x,y,non};if(non!==av)panneau()}
function lacher(){outil=null;fantome=null;choisie=null;pontChoisi=null;panneau()}
function valider(){if(!outil||!fantome)return;if(outil==='artillerie'){if(dit(artillerie(fantome.x,fantome.y)))lacher();return}
  const id=outil,r=poser(id,fantome.x,fantome.y);if(!dit(r))return;if(DEFENSES[id].trait){if(argent<DEFENSES[id].prix)lacher();else viserFantome(fantome.x,fantome.y);return}lacher();if(vague===0&&defs.length>1)ui.dire('Quand tu es prêt, lance la vague.','lancer')}
function semer(a,b){const n=Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)/4|0);for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!refus(outil,x,y))poser(outil,x,y)}viserFantome(b.x,b.y)}
function toucherTerrain(p){let m=null,q=22;for(const d of defs){const l=Math.hypot(d.x-p.x,d.y-p.y);if(l<q){q=l;m=d}}choisie=m&&m!==choisie?m:null;const pt=!m&&ponts.find(o=>o.vif&&Math.abs(o.x-p.x)<17&&Math.abs(o.y-p.y)<o.demi+4);pontChoisi=pt&&pt!==pontChoisi?pt:null;panneau()}
function vagueSuivante(){if(etat!=='jeu'||pause)return;S.init();if(phase!=='prep')return dit('La vague n’est pas finie.');lancerVague()}
const changerVitesse=()=>{vitesse=vitesse===1?2:vitesse===2?3:1;majNec=true};
/* ---------- doigts et souris sur le terrain ---------- */
const pts=new Map();let geste=null;
cv.addEventListener('pointerdown',e=>{S.init();if(e.pointerType==='touch')changerMode('tactile');else changerMode('clavier');if(etat!=='jeu'||pause)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=versMonde(e.clientX,e.clientY);
  if(pts.size===2){const[a,b]=[...pts.values()];geste={t:'pince',d:Math.hypot(a.x-b.x,a.y-b.y)};return}
  if(e.button===2){lacher();geste=null;return}
  geste={t:'tape',x:e.clientX,y:e.clientY,bouge:0};
  if(outil&&outil!=='artillerie'&&DEFENSES[outil].trait){geste.t='trait';geste.p=p;if(!refus(outil,p.x,p.y))poser(outil,p.x,p.y);viserFantome(p.x,p.y)}
  else if(outil&&e.pointerType==='touch'){const f=fantome,s=f&&Math.hypot(f.x-p.x,f.y-p.y)<30;geste.t='porte';geste.ox=s?f.x-p.x:0;geste.oy=s?f.y-p.y:0;if(!s)viserFantome(p.x-(debout_?0:0),p.y)}});
cv.addEventListener('pointermove',e=>{const q=pts.get(e.pointerId);if(!q){if(e.pointerType==='mouse'&&outil&&etat==='jeu'&&!pause){const p=versMonde(e.clientX,e.clientY);viserFantome(p.x,p.y)}return}
  const[dx,dy]=local(e.clientX-q.x,e.clientY-q.y);q.x=e.clientX;q.y=e.clientY;if(!geste)return;
  if(geste.t==='pince'&&pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);cam.x-=dx/ech/2;cam.y-=dy/ech/2;borner();if(d>geste.d*1.28){zoomer(1);geste.d=d}else if(d<geste.d/1.28){zoomer(-1);geste.d=d}return}
  const p=versMonde(e.clientX,e.clientY);
  if(geste.t==='trait'){semer(geste.p,p);geste.p=p;return}if(geste.t==='porte'){viserFantome(p.x+geste.ox,p.y+geste.oy);return}
  geste.bouge+=Math.hypot(dx,dy);if(geste.bouge>9){geste.t='glisse'}if(geste.t==='glisse'||geste.bouge>9){cam.x-=dx/ech;cam.y-=dy/ech;borner()}});
for(const v of['pointerup','pointercancel'])cv.addEventListener(v,e=>{if(!pts.delete(e.pointerId))return;const q=geste;if(pts.size){geste=null;return}geste=null;if(!q||v!=='pointerup'||etat!=='jeu'||pause)return;
  if(q.t==='tape'){const p=versMonde(e.clientX,e.clientY);if(outil){viserFantome(p.x,p.y);valider()}else toucherTerrain(p)}});
cv.addEventListener('wheel',e=>{e.preventDefault();if(etat==='jeu'){const p=versMonde(e.clientX,e.clientY);zoomer(e.deltaY<0?1:-1);const q=versMonde(e.clientX,e.clientY);cam.y+=p.x-q.x;cam.x-=p.y-q.y;borner()}},{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- clavier ---------- */
const K={};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;K[e.code]=1;if(e.repeat)return;S.init();if(e.code==='KeyF'){pleinEcran();return}if(e.code==='Escape'){if(outil||choisie)lacher();else basculerPause();return}
  if(etat!=='jeu'||pause)return;if(/^(Arrow|Space)/.test(e.code)){e.preventDefault()}
  if(/^(Digit|Numpad)[1-9]$/.test(e.code)){changerMode('clavier');const id=fr().dispo[+e.code.slice(-1)-1];if(id)prendre(id)}
  else if(e.code==='Space')vagueSuivante();else if(e.code==='KeyE'&&choisie)monter(choisie,0);else if(e.code==='KeyR'&&choisie)monter(choisie,1);else if(e.code==='KeyE'&&pontChoisi){if(dit(minerPont(pontChoisi)))lacher()}else if(e.code==='KeyX'&&choisie){demonter(choisie);lacher()}else if(e.code==='KeyB')prendre('artillerie');else if(e.code==='KeyV')changerVitesse();else if(e.code==='KeyP')basculerPause();else if(e.code==='Equal'||e.code==='NumpadAdd')zoomer(1);else if(e.code==='Minus'||e.code==='NumpadSubtract')zoomer(-1)});
addEventListener('keyup',e=>{K[e.code]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0;pts.clear();geste=null});
/* ---------- manette (Backbone, Xbox, DualSense) ---------- */
let pad=null,avantB=[],navT=0,padErreur='';
function changerMode(m){if(mode===m)return;mode=m;scene.dataset.mode=m;if(m==='manette'){viserMenu();if(etat==='jeu'){curseur={x:cam.y+vh/2,y:HT-1-cam.x-vw/2};ui.dire('L1 et R1 : choisir une défense. A : poser. Y : lancer la vague. Croix bas : artillerie.','pad')}}panneau()}
const lirePad=()=>{try{const l=navigator.getGamepads?[...navigator.getGamepads()].filter(p=>p&&p.connected&&p.axes.length>=2):[];return l.find(p=>p.buttons.some(b=>b.pressed))||l[0]||null}catch(e){padErreur='bloquee';return null}};
const nomPad=p=>/backbone/i.test(p.id)?'Backbone':(p.id.split('(')[0].trim()||'manette').slice(0,24);
const etatManette=()=>pad?'Manette branchée : '+nomPad(pad)+'.':!navigator.getGamepads||padErreur?'Manette : cette application la bloque. Ouvre le jeu dans Safari.':'Manette : aucune détectée. Branche-la, puis appuie sur un bouton.';
function manette(dt){
  const p=lirePad();if(!p){if(pad){pad=null;avantB=[];if(mode==='manette')changerMode(TACTILE?'tactile':'clavier');if(etat==='jeu'&&!pause)reglages()}return}
  pad=p;const ax=i=>p.axes[i]||0,B=p.buttons.map(b=>!!(b&&(b.pressed||b.value>.35))),vient=i=>B[i]&&!avantB[i],actif=B.some(Boolean)||[0,1,2,3].some(i=>Math.abs(ax(i))>.35);
  if(actif&&mode!=='manette'){S.init();changerMode('manette')}if(mode!=='manette'){avantB=B;return}
  if(vient(9)||vient(8)){basculerPause();avantB=B;return}
  const menu=document.querySelector('.ecran.vu');
  if(menu){const x=(B[15]?1:0)-(B[14]?1:0)||(Math.abs(ax(0))>.55?Math.sign(ax(0)):0),y=(B[13]?1:0)-(B[12]?1:0)||(Math.abs(ax(1))>.55?Math.sign(ax(1)):0);if(!x&&!y)navT=0;else if(horl()>navT){navT=horl()+(navT?170:330);naviguer(x,y)}
    if(vient(0)){S.init();const f=document.activeElement;if(f&&menu.contains(f))f.click();else viserMenu()}if(vient(1)){if(menu.id==='regl')fermerReglages();else if(menu.id==='carte')titre();else if(menu.id==='arbre')ecranCarte();else if(menu.id==='aide')$('aideF').click();else if(menu.id==='conf')$('confN').click()}avantB=B;return}
  if(etat==='jeu'&&!pause){
    const sx=ax(0),sy=ax(1),l=Math.hypot(sx,sy);if(l>.18){const v=(l-.18)/.82*(B[10]?420:230)*dt;curseur.y=clamp(curseur.y-sx/l*v,40,HT-6);curseur.x=clamp(curseur.x+sy/l*v,4,W-4)}
    const rx=ax(2),ry=ax(3);if(Math.hypot(rx,ry)>.2){cam.x+=rx*330*dt;cam.y+=ry*330*dt;borner();curseur.x=clamp(curseur.x,cam.y+HAUTBAR/ech+8,cam.y+vh-BASBAR/ech-8);curseur.y=clamp(curseur.y,HT-cam.x-vw+16,HT-cam.x-16)}
    else{const X=HT-1-curseur.y-cam.x,Y=curseur.x-cam.y,m=vw*.2;cam.x+=(X<m?X-m:X>vw-m?X-vw+m:0)*Math.min(1,dt*6);const h0=HAUTBAR/ech+24,h1=vh-BASBAR/ech-24;cam.y+=(Y<h0?Y-h0:Y>h1?Y-h1:0)*Math.min(1,dt*6);borner()}
    if(outil&&(l>.18||!fantome))viserFantome(curseur.x,curseur.y);
    if(vient(4)||vient(5)){const l=fr().dispo,i=l.indexOf(outil),s=vient(5)?1:-1;for(let k=1;k<=l.length;k++){const n=l[((i<0?(s>0?-1:0):i)+s*k+l.length*4)%l.length];if(argent>=DEFENSES[n].prix){prendre(n);break}}if(!outil)dit('Pas assez de matériel.')}
    if(vient(0)){if(outil)valider();else toucherTerrain(curseur)}else if(B[0]&&outil&&DEFENSES[outil]&&DEFENSES[outil].trait&&!refus(outil,curseur.x,curseur.y))poser(outil,curseur.x,curseur.y);
    if(vient(1))lacher();if(vient(2)&&choisie)monter(choisie,0);if(vient(15)&&choisie)monter(choisie,1);if(vient(2)&&pontChoisi&&dit(minerPont(pontChoisi)))lacher();if(vient(3))vagueSuivante();if(vient(13))prendre('artillerie');if(vient(12))changerVitesse();if(vient(14)&&choisie){demonter(choisie);lacher()}if(vient(7))zoomer(1);if(vient(6))zoomer(-1)}
  avantB=B}
const boutonsMenu=()=>{const m=document.querySelector('.ecran.vu');return m?[...m.querySelectorAll('button,input,summary')].filter(b=>!b.hidden&&b.offsetParent!==null):[]};
function viserMenu(){if(mode!=='manette')return;const l=boutonsMenu();if(l.length&&!l.includes(document.activeElement))(l.find(b=>b.matches('.noeud.sel,.comp.sel'))||l.find(b=>b.matches('.gros'))||l[0]).focus({preventScroll:true})}
function naviguer(dx,dy){const l=boutonsMenu(),c=document.activeElement;if(!l.includes(c))return viserMenu();if(c.type==='range'&&dx){c.value=+c.value+dx*10;c.dispatchEvent(new Event('input'));return}
  const m=e=>{const r=e.getBoundingClientRect();return local(r.left+r.width/2,r.top+r.height/2)},[cx,cy]=m(c);let best=null,q=1e9;for(const e of l){if(e===c)continue;const[x,y]=m(e),a=(x-cx)*dx+(y-cy)*dy,o=Math.abs((x-cx)*dy)+Math.abs((y-cy)*dx);if(a<6)continue;const s=a+o*2.2;if(s<q){q=s;best=e}}if(best){best.focus();best.scrollIntoView({block:'nearest'})}}
/* ---------- écrans ---------- */
const montrer=id=>{for(const e of document.querySelectorAll('.ecran'))e.classList.toggle('vu',e.id===id);scene.classList.toggle('encours',!id);if(id)setTimeout(viserMenu,30)};
let enCours=false,avant='',missionSel=PREMIERE,compSel='tireurs';
const commencee=()=>enCours||Object.keys(campagne.etoiles).length>0||campagne.comps.length>0;
function titre(){etat=etat==='jeu'?'jeu':'titre';pause=true;$('continuer').hidden=!commencee();$('nouvelle').className=commencee()?'sec':'gros';montrer('titre')}
function demander(t,oui,f,retour){$('confT').textContent=t;$('confO').textContent=oui;$('confO').onclick=f;$('confN').onclick=retour;montrer('conf')}
/* --- la carte --- */
const elem=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const rangee=e=>{const d=elem('span','etoiles');for(let i=0;i<3;i++)d.append(icone(i<e?'i_etoile':'i_etoile0',.75));return d};
function ecranCarte(){
  pause=true;const res=campagne.etoiles,l=$('noeuds');dessinerCarte($('fondcarte'),res);
  if(!ouverte(missionSel,res))missionSel=PREMIERE;
  l.replaceChildren(...Object.entries(MISSIONS).map(([id,m])=>{const b=elem('button','noeud'),o=ouverte(id,res);b.dataset.id=id;b.style.left=m.x*100+'%';b.style.top=m.y*100+'%';b.classList.toggle('ferme',!o);b.classList.toggle('encours_',enCours&&mission.id===id);b.setAttribute('aria-label',m.nom+', '+TYPES[m.type].nom+(o?'':', fermée'));b.append(icone(TYPES[m.type].ic,1.25));if(o)b.append(rangee(res[id]&&res[id].e||0));b.onclick=()=>{if(mode==='manette'&&missionSel===id)partir();else choisirMission(id)};b.onfocus=()=>{if(mode==='manette')choisirMission(id)};return b}));
  choisirMission(missionSel);const t=totalEtoiles(res),r=t-depensees(campagne.comps);texte('nbE',t+' sur '+Object.keys(MISSIONS).length*3);$('versArbre').textContent=r>0?'Compétences, '+r+' à placer':'Compétences';$('versArbre').className=r>0?'gros':'sec';montrer('carte')}
function choisirMission(id){missionSel=id;const m=MISSIONS[id],o=ouverte(id,campagne.etoiles),ec=enCours&&mission.id===id;for(const b of $('noeuds').children)b.classList.toggle('sel',b.dataset.id===id);
  texte('cNom',m.nom);texte('cType',TYPES[m.type].nom+', '+FRONTS[m.front].nom+', '+m.date.toLowerCase()+', '+m.vagues+' vagues');texte('cTxt',o?m.txt+' '+TYPES[m.type].but:'Termine une mission reliée à celle-ci pour l’ouvrir.');vignette($('cVue'),m.front);const b=$('partir');b.textContent=ec?'Reprendre':'Partir';b.classList.toggle('non',!o)}
function partir(){S.init();const id=missionSel;if(!ouverte(id,campagne.etoiles))return S.vide();if(enCours&&mission.id===id)return entrer();if(enCours)return demander('La bataille « '+mission.nom+' » est en cours. L’abandonner ?','Abandonner et partir',()=>commencer(id),ecranCarte);commencer(id)}
/* --- les compétences --- */
function ecranArbre(){const l=$('arbres');if(!l.childElementCount)l.replaceChildren(...Object.entries(ARBRES).map(([a,n])=>{const d=elem('div','tronc'),v=document.createElementNS('http://www.w3.org/2000/svg','svg'),z=elem('div','branches');v.setAttribute('viewBox','0 0 100 100');v.setAttribute('preserveAspectRatio','none');
      z.append(v);for(const[id,c]of Object.entries(COMPETENCES)){if(c.arbre!==a)continue;for(const p of c.apres||[]){const q=COMPETENCES[p],t=document.createElementNS('http://www.w3.org/2000/svg','path');t.setAttribute('d',`M${25+q.c*50} ${12.5+q.l*25}L${25+c.c*50} ${12.5+c.l*25}`);t.dataset.de=p;v.append(t)}
        const b=elem('button','comp');b.dataset.id=id;b.style.left=25+c.c*50+'%';b.style.top=12.5+c.l*25+'%';const f=F[c.ic][0],k=Math.min(1,22/Math.max(f[2],f[3]));b.append(icone(c.ic,k,c.i||0),elem('span','',c.nom));b.onclick=()=>{if(mode==='manette'&&compSel===id)apprendre();else choisirComp(id)};b.onfocus=()=>{if(mode==='manette')choisirComp(id)};z.append(b)}
      d.append(elem('h3','',n),z);return d}));choisirComp(compSel);montrer('arbre')}
function choisirComp(id){compSel=id;const c=COMPETENCES[id],k=campagne.comps,res=campagne.etoiles,reste=totalEtoiles(res)-depensees(k),a=k.includes(id),non=a?(rendable(id,k)?'':'Une autre compétence en dépend.'):refusComp(id,k,res);
  texte('aReste',reste+(reste>1?' étoiles à placer':' étoile à placer'));$('aRaz').hidden=!k.length;texte('aNom',c.nom);texte('aTxt',c.txt);texte('aNon',a?(non||'Apprise.'):non);const b=$('aOk');b.textContent=a?'Rendre '+c.prix:'Apprendre, '+c.prix+(c.prix>1?' étoiles':' étoile');b.className=(a?'sec':'gros')+(non?' non':'');
  for(const b of document.querySelectorAll('.comp')){const i=b.dataset.id;b.classList.toggle('sel',i===id);b.classList.toggle('acquise',k.includes(i));b.classList.toggle('fermee',!k.includes(i)&&!!refusComp(i,k,res))}for(const t of document.querySelectorAll('.branches path'))t.classList.toggle('vif',k.includes(t.dataset.de))}
function apprendre(){S.init();const id=compSel,k=campagne.comps;if(k.includes(id)){if(!rendable(id,k))return S.vide();campagne.comps=k.filter(c=>c!==id)}else{if(refusComp(id,k,campagne.etoiles))return S.vide();k.push(id);S.prend()}pref();choisirComp(id)}
$('aOk').onclick=apprendre;$('aRaz').onclick=()=>{campagne.comps=[];S.pelle();pref();choisirComp(compSel)};$('partir').onclick=partir;$('versArbre').onclick=()=>{S.init();ecranArbre()};$('retCarte').onclick=ecranCarte;$('retTitre').onclick=titre;
function commencer(id){S.init();montrer('');$('attente').classList.add('vu');scene.classList.remove('encours');setTimeout(()=>{nouvellePartie(id,undefined,campagne.comps);missionSel=id;peindre(0,0,W,HT);entrer();centrer(W/2,mission.type==='fort'?560:mission.type==='convoi'?610:mission.type==='ponts'?620:650);ui.bandeau(mission.nom,TYPES[mission.type].but);ui.dire('Choisis une défense en bas, puis place-la sur le terrain.','debut');ui.sauver()},40)}
function entrer(){$('attente').classList.remove('vu');enCours=true;pause=false;outil=null;fantome=null;choisie=null;pontChoisi=null;champK='';routesK='';dernier=0;cartes();majNec=true;montrer('');panneau()}
ui.fin=ok=>{enCours=false;oublier();const id=mission.id,e=ok?etoiles(moral,moralMax):0,o=campagne.etoiles[id]||{},plus=MISSIONS[id]?Math.max(0,e-(o.e||0)):0,av=Object.keys(MISSIONS).filter(m=>ouverte(m,campagne.etoiles));if(MISSIONS[id])campagne.etoiles[id]={e:Math.max(o.e||0,e),v:Math.max(o.v||0,vague)};pref();lacher();
  const neuves=Object.keys(MISSIONS).filter(m=>ouverte(m,campagne.etoiles)&&!av.includes(m));if(ok&&neuves.length)missionSel=neuves[0];
  $('fetoiles').replaceChildren(...(ok?[0,1,2].map(i=>icone(i<e?'i_etoile':'i_etoile0',2)):[]));texte('fnom',ok?(id==='crete'?'La guerre s’arrête ici':mission.nom+' : tenu'):'La ligne est rompue');
  texte('ftxt',ok?(plus?(plus>1?plus+' étoiles à placer dans les compétences. ':'Une étoile à placer dans les compétences. '):'')+(neuves.length?(neuves.length>1?'Nouvelles missions : ':'Nouvelle mission : ')+neuves.map(m=>MISSIONS[m].nom).join(', ')+'.':''):'Tombée à la vague '+vague+' sur '+mission.vagues+'. '+({fort:'Garde des défenses de chaque côté du fort.',ponts:'Fais sauter un pont pour réunir les vagues au même endroit.',convoi:'Place tes défenses entre la route et l’ennemi.'}[mission.type]||'Place tes mitrailleuses là où passent les traits rouges.'));
  $('fdl').replaceChildren(...[['Moral restant',moral+' sur '+moralMax],['Assaillants arrêtés',stats.tues],['Passés',stats.passes],...(mission.type==='convoi'?[['Camions passés',stats.camions||0]]:[]),['Positions perdues',stats.perdues]].flatMap(([a,b])=>[elem('dt','',a),elem('dd','',b)]));$('autre').className=ok?'gros':'sec';$('encore').className=ok?'sec':'gros';setTimeout(()=>montrer('fin'),1100)};
function reglages(){if($('regl').classList.contains('vu'))return;avant=document.querySelector('.ecran.vu')?.id||'';pause=true;texte('rman',etatManette());$('rtitre').textContent=avant?'Réglages':'Pause';$('rquit').hidden=!!avant;texte('rbut',avant?'':mission.nom+'. '+(TYPES[mission.type]||{}).but);$('volE').value=volumes.effets*100;$('volA').value=volumes.ambiance*100;texte('rsec','Secousses : '+(sec?'oui':'non'));montrer('regl')}
function fermerReglages(){pause=!!avant;dernier=0;montrer(avant)}
const basculerPause=()=>{if($('aide').classList.contains('vu'))montrer(avantAide);else if($('regl').classList.contains('vu'))fermerReglages();else if(etat==='jeu'&&!document.querySelector('.ecran.vu'))reglages()};
$('gear').onclick=$('gear2').onclick=()=>{S.init();reglages()};$('rfer').onclick=fermerReglages;$('rquit').onclick=()=>{avant='';ecranCarte()};
$('rsec').onclick=()=>{sec=!sec;texte('rsec','Secousses : '+(sec?'oui':'non'));pref()};for(const[i,k]of[['volE','effets'],['volA','ambiance']])$(i).addEventListener('input',e=>{S.init();volumes[k]=e.target.value/100;S.vol();if(k==='effets')S.prend();pref()});
$('continuer').onclick=()=>{S.init();if(enCours&&etat==='jeu')entrer();else ecranCarte()};const effacer=()=>{campagne={etoiles:{},comps:[]};enCours=false;etat='titre';missionSel=PREMIERE;oublier();pref();ecranCarte()};$('nouvelle').onclick=()=>{S.init();if(commencee())demander('La campagne et ses étoiles seront effacées. Recommencer ?','Tout recommencer',effacer,titre);else ecranCarte()};$('encore').onclick=()=>commencer(mission.id);$('autre').onclick=ecranCarte;
appui($('vague'),vagueSuivante);appui($('barrage'),()=>prendre('artillerie'));appui($('vit'),changerVitesse);
/* ---------- plein écran ---------- */
// Safari sur iPhone le refuse aux pages (vérifié le 2026-12-23) : là, on explique l'installation sur l'écran d'accueil
const racine=document.documentElement,entrerPlein=racine.requestFullscreen||racine.webkitRequestFullscreen,sortirPlein=document.exitFullscreen||document.webkitExitFullscreen,enPlein=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const installe=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches&&!enPlein(),pleinPermis=()=>!!entrerPlein&&(document.fullscreenEnabled||document.webkitFullscreenEnabled);
let avantAide='';
function aidePlein(){const i=/iPhone|iPod/.test(navigator.userAgent);avantAide=document.querySelector('.ecran.vu')?.id||'';if(!avantAide)return ui.dire('Ouvre les réglages pour le plein écran.');texte('aideT',i?'Safari ne l’accorde pas aux jeux web sur iPhone. Installé sur l’écran d’accueil, le jeu prend tout l’écran.':'Ce navigateur le refuse ici. Ouvre le jeu directement, à l’adresse supershivas.github.io/cyclop-td.');$('aideL').hidden=$('aideP').hidden=!i;montrer('aide')}
async function pleinEcran(){S.init();if(enPlein()){try{await sortirPlein.call(document)}catch(e){}return}if(!pleinPermis())return aidePlein();
  try{await entrerPlein.call(racine,{navigationUI:'hide'});if(TACTILE)try{await screen.orientation.lock('landscape')}catch(e){}}catch(e){aidePlein()}}
function majPlein(){$('plein').hidden=$('rplein').hidden=installe();texte('rplein',enPlein()?'Quitter le plein écran':'Plein écran');$('plein').setAttribute('aria-label',enPlein()?'Quitter le plein écran':'Plein écran');tailler()}
for(const v of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(v,majPlein);
$('plein').onclick=$('rplein').onclick=pleinEcran;$('aideF').onclick=()=>montrer(avantAide);
/* ---------- sauvegarde ---------- */
// 0.1.x gardait un record par front : ses étoiles passent à la mission « tranchée » de ce front
function migrer(p){if(p.campagne)return{etoiles:p.campagne.etoiles||{},comps:(p.campagne.comps||[]).filter(c=>COMPETENCES[c])};const e={};for(const f in p.records||{}){const m=Object.keys(MISSIONS).find(m=>MISSIONS[m].front===f&&MISSIONS[m].type==='ligne');if(m&&p.records[f].e)e[m]={e:p.records[f].e,v:MISSIONS[m].vagues}}return{etoiles:e,comps:[]}}
const pref=()=>{try{localStorage.setItem(CLE,JSON.stringify({v:2,volumes,sec,campagne,vus}))}catch(e){}};
try{const p=JSON.parse(localStorage.getItem(CLE));if(p){Object.assign(volumes,p.volumes);sec=p.sec;campagne=migrer(p);vus=p.vus||{}}}catch(e){}
const base=()=>new Promise((ok,ko)=>{const r=indexedDB.open('cyclop-td',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function ranger(p){try{const b=await base();await new Promise(ok=>{const t=b.transaction('s','readwrite');p?t.objectStore('s').put(p,'partie'):t.objectStore('s').delete('partie');t.oncomplete=ok;t.onerror=ok})}catch(e){}}
async function lirePartie(){try{const b=await base();return await new Promise(ok=>{const r=b.transaction('s').objectStore('s').get('partie');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})}catch(e){return null}}
ui.sauver=()=>{pref();if(etat==='jeu'&&phase==='prep')ranger(etatPartie())};const oublier=()=>ranger(null);
const TAB={H:[Int16Array,1000],N:[Int16Array,1000],wat:[Int16Array,1000],mud:[Int16Array,1000],M:[Uint8Array,1]};
const b64=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},de64=(s,T_)=>new T_(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
$('exp').onclick=async()=>{const p=await lirePartie();if(p)for(const k in TAB)p[k]=b64(TAB[k][0].from(p[k],v=>Math.round(v*TAB[k][1])));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({jeu:'cyclop-td',v:2,campagne,partie:p||null})],{type:'application/json'}));a.download='cyclop-td.json';a.click();texte('rmsg','Sauvegarde exportée.')};
$('imp').onclick=()=>$('fic').click();$('fic').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(d.jeu!=='cyclop-td')throw 0;campagne=migrer(d);const p=d.partie;if(p){for(const k in TAB)p[k]=Float32Array.from(de64(p[k],TAB[k][0]),v=>v/TAB[k][1]);if(!restaurer(p))throw 0;peindre(0,0,W,HT);enCours=true;await ranger(etatPartie())}pref();texte('rmsg','Sauvegarde importée.');avant='titre'}catch(_){texte('rmsg','Ce fichier n’est pas une sauvegarde de ce jeu.')}e.target.value=''};
document.addEventListener('visibilitychange',()=>{S.vol();if(document.hidden&&etat==='jeu'&&!pause){ui.sauver();reglages()}});
/* ---------- boucle : pas fixe, dessin libre ---------- */
let dernier=0,reste=0;const PAS=1/60;
function avancer(dt){manette(dt);
  if(!pause&&etat==='jeu'&&mode==='clavier'){const x=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),y=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0);if(x||y){cam.x+=x*360*dt;cam.y+=y*360*dt;borner()}}
  if((etat==='jeu'||etat==='fini')&&!pause){reste=Math.min(reste+dt*vitesse,.2);while(reste>=PAS){reste-=PAS;tick(PAS)}}else if(etat==='titre')T+=dt;
  if(H)rendre(dt);hud()}
function cadre(t){if(window.TEST){setTimeout(()=>requestAnimationFrame(cadre),200);return}const dt=dernier?Math.min(.05,(t-dernier)/1000):.016;dernier=t;avancer(dt);requestAnimationFrame(cadre)}
img.onload=async()=>{
  $('barrage').prepend(icone('i_barrage',1.4));$('vague').prepend(icone('i_vague',1.4));$('gear').append(icone('i_reglages',1.2));$('plein').append(icone('i_plein',1.4));majPlein();$('gear2').append(icone('i_reglages',1.4));$('icE').append(icone('i_etoile',1));$('icA').append(icone('caisse',1.3));$('icM').append(icone('i_vie',1));
  scene.dataset.mode=mode;tailler();const p=await lirePartie();let ok=false;try{ok=p&&restaurer(p)}catch(e){}
  if(!ok){nouvellePartie('somme',1914);etat='titre'}else enCours=true;if(enCours&&MISSIONS[mission.id])missionSel=mission.id;else missionSel=Object.keys(MISSIONS).filter(m=>ouverte(m,campagne.etoiles)&&!campagne.etoiles[m]?.e)[0]||PREMIERE;peindre(0,0,W,HT);centrer(W/2,560);pause=true;titre();$('chargement').classList.remove('vu');window.pret=1;requestAnimationFrame(cadre)};
if(new URLSearchParams(location.search).get('debug'))window.__jeu={etat:()=>({etat,phase,vague,argent,moral,ennemis:ennemis.length,defs:defs.length}),poser,lancerVague,tick,donner:n=>{argent+=n;majNec=true}};
img.src=ATLAS.img;
