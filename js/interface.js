'use strict';
// L'interface : doigts, souris, clavier, manette, menus, sauvegarde. Rien ici ne change les règles.
let pause=false,vitesse=1,mode=TACTILE?'tactile':'clavier',outil=null,fantome=null,choisie=null,pontChoisi=null,unite=null,curseur={x:W/2,y:640},vus={},campagne={etoiles:{},comps:[]};
const CLE='cyclop-td:prefs',horl=()=>performance.now();
const local=(dx,dy)=>debout_?[dy,-dx]:[dx,dy];
const versMonde=(cx,cy)=>{const[sx,sy]=debout_?[cy,innerWidth-cx]:[cx,cy];return{x:sy/ech+cam.y,y:HT-1-(sx/ech+cam.x)}};
const texte=(id,t)=>{const e=$(id);if(e.textContent!==t)e.textContent=t};
function icone(n,k=1,i=0){const f=F[n][i],c=document.createElement('canvas');c.className='ic';c.width=f[2];c.height=f[3];c.style.width=f[2]*k+'px';c.getContext('2d').drawImage(img,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);return c}
function dessinDef(id,niv=0){                    // portrait d'une défense, composé comme sur le terrain
  const c=document.createElement('canvas');c.className='ic';c.width=c.height=46;const x=c.getContext('2d'),p=(n,i,X,Y)=>{const f=F[n][i%F[n].length];x.drawImage(img,f[0],f[1],f[2],f[3],23+X-f[2]/2|0,23+Y-f[3]/2|0,f[2],f[3])},d=DEFENSES[id];
  if(d.icone){if(id==='barbeles'){p('barbele',0,-9,0);p('barbele',1,4,-2)}else p('a_mine',0,0,0);return c}
  if(id==='sapeurs')p('cagna',0,0,0);if(d.camp)p('a_poste',niv,0,0);if(id==='section')for(const[X,Y]of[[6,-6],[6,6],[-6,-10],[-6,10]])p('fr_tir',0,X,Y);if(id==='auto'){p('m_auto',0,0,0);p('m_tourelle',0,-3,0)}if(id==='schneider')p('m_char',0,0,0);if(id==='tirailleurs')for(const[X,Y]of[[3,0],[-4,-7],[-4,7]])p('fr_marche',0,X,Y);if(d.arme)p(d.arme,0,0,0);return c}
// Un bouton de jeu répond au lever du doigt : après un glissement, le navigateur avale le premier « click »
let tAppui=-1e9;                                 // commun à tous : le clic fantôme retombe parfois sur le bouton qui vient d'apparaître
function appui(b,f){let d=null;b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')d=e.pointerId});b.addEventListener('pointercancel',()=>d=null);
  b.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'||d!==e.pointerId)return;d=null;const q=document.elementFromPoint(e.clientX,e.clientY);if(q&&b.contains(q)){tAppui=horl();f()}});b.addEventListener('click',()=>{if(horl()-tAppui>600)f()});return b}
/* ---------- messages ---------- */
let tA=0,tB=0;
ui.dire=(t,cle)=>{if(cle){if(vus[cle])return;vus[cle]=1}const a=$('astuce');a.textContent=t;a.classList.add('vu');clearTimeout(tA);tA=setTimeout(()=>a.classList.remove('vu'),3600)};
ui.bandeau=(t,p)=>{texte('evtT',t);texte('evtP',p||'');$('evt').classList.add('vu');clearTimeout(tB);tB=setTimeout(()=>$('evt').classList.remove('vu'),3400)};
ui.passe=()=>{ui.dire('Un homme est passé. Moral : '+moral+'.');$('moral').classList.add('choc');setTimeout(()=>$('moral').classList.remove('choc'),500);if(navigator.vibrate)try{navigator.vibrate(40)}catch(e){}};
/* ---------- la roue ---------- */
// Tout ce qui se construit ou s'améliore s'ouvre en cercle autour du point touché.
let majNec=true,pointRoue=null,fixe=false,roue=null;   // pointRoue : lieu à construire ; fixe : la défense reste où on l'a posée du doigt ; roue : ce qui est affiché
ui.maj=()=>{majNec=true};
const elem=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
function bouton(t,f,cl='sec',non){const b=elem('button',cl,t);if(non)b.classList.add('non');return appui(b,f)}
const dit=r=>{if(r){ui.dire(r);S.vide()}return !r};
const COCHE='<svg viewBox="0 0 34 30" width="34" aria-hidden="true"><path d="M4 16l9 9L30 5" fill="none" stroke="currentColor" stroke-width="6"/></svg>',CROIX='<svg viewBox="0 0 30 30" width="24" aria-hidden="true"><path d="M5 5l20 20M25 5L5 25" fill="none" stroke="currentColor" stroke-width="5"/></svg>';
const signe=h=>{const s=elem('span');s.innerHTML=h;return s};
const portrait=(id,niv)=>{const c=dessinDef(id,niv);if(id==='fougasse'||id==='projecteur')c.classList.add('petit');return c};
// Chaque élément : {ic, prix, nom, txt, non, f, rouge}
function choix(){
  if(outil){if(!fixe||!fantome||DEFENSES[outil]?.trait||outil==='artillerie'||outil==='ordre')return null;
    return{lieu:fantome,l:[{ic:signe(COCHE),prix:DEFENSES[outil].prix,nom:'Poser',non:fantome.non||argent<DEFENSES[outil].prix,f:valider,rouge:1},{ic:signe(CROIX),nom:'Annuler',f:lacher}]}}
  if(choisie){const d=choisie,q=suite(d),s=st(d),l=[],mob=DEFENSES[d.id].mobile;if(mob)l.push({ic:icone('i_ordre',1.5),nom:'Envoyer',f:()=>commander(d)});
    if(q&&d.niv===1)SPECIALITES[d.id].forEach((o,k)=>l.push({ic:portrait(d.id,2),prix:q,nom:o.nom,txt:o.txt[0].toUpperCase()+o.txt.slice(1),non:argent<q,f:()=>monter(d,k)}));
    else if(q)l.push({ic:icone('i_niveau',1.6),prix:q,nom:'Niveau '+(d.niv+2),txt:NIVEAUX[d.niv+1].plus,non:argent<q,f:()=>monter(d,0)});
    l.push({ic:icone('i_pelle',1.4),prix:'+'+valeurReprise(d.id,d.niv,d.pv/s.pv,d.base||0),nom:mob?'Renvoyer':'Démonter',f:()=>{demonter(d);lacher()}});return{lieu:d,l}}
  if(pontChoisi){const c=PONT.prix*MODS.pont,non=refusPont(pontChoisi);return{lieu:pontChoisi,l:[{ic:portrait('fougasse'),prix:c||'0',nom:'Faire sauter',txt:non||'Les vagues passeront ailleurs',non,f:()=>{if(dit(minerPont(pontChoisi)))lacher()},rouge:0}]}}
  if(pointRoue)return{lieu:pointRoue,l:arsenal().map(id=>({ic:portrait(id,0),id,prix:DEFENSES[id].prix,nom:DEFENSES[id].nom,mob:DEFENSES[id].mobile,non:refus(id,pointRoue.x,pointRoue.y),f:()=>choisirDef(id)}))};
  return null}
function panneau(){                              // (re)dessine la roue et la plaque d'après l'état
  const z=$('roue'),c=choix();roue=c;z.hidden=!c;
  if(c){$('evt').classList.remove('vu');const n=c.l.length,deux=!!choisie&&!DEFENSES[choisie.id].mobile&&n===3,mob=!!choisie&&DEFENSES[choisie.id].mobile,etiq=c.l.some(i=>i.txt);c.R=n>9?Math.min(124,tailleScene()[1]/2-46):n>6?98:n>2||deux?84:74;c.marge=etiq?196:0;
    z.replaceChildren($('anneau'),$('roueNom'),...c.l.map((it,i)=>{const a=deux?[-2.5,-.64,PI/2][i]:mob&&n===4?[-PI/2,2.75,.39,PI/2][i]:mob&&n===3?[-PI/2,.39,PI/2][i]:-PI/2+i*2*PI/n,b=bouton('',()=>{if(it.non&&it.non!==true)dit(it.non);else if(it.non)dit('Il manque '+(it.prix-argent)+' de matériel.');else it.f()},'pose'+(it.rouge?' rouge':''),it.non);
      b.style.left=Math.cos(a)*c.R+'px';b.style.top=Math.sin(a)*c.R+'px';b.setAttribute('aria-label',it.nom+(it.prix!==undefined?', '+it.prix+' de matériel':''));if(it.id)b.dataset.id=it.id;b.append(it.ic);if(it.prix!==undefined)b.append(elem('span','prix',''+it.prix));
      if(it.txt){const e=elem('span','etiq'+(Math.cos(a)<-.1?' gauche':''));e.append(elem('b','',it.nom),elem('i','',it.txt));b.append(e)}
      it.a=a;it.b=b;b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')nommer(i)});b.addEventListener('pointerleave',()=>nommer(-1));return b}));
    $('anneau').style.width=$('anneau').style.height=c.R*2+'px';c.sel=-1;nommer(mode==='manette'&&!outil?0:-1)}
  const p=$('plaque');let t='',x='',al='',bt=null;
  if(outil==='artillerie'){t='Tir d’artillerie';x=mode==='tactile'?'Touche la zone à pilonner.':'Vise la zone à pilonner.';bt=bouton('Annuler',lacher)}
  else if(outil==='ordre'){t=DEFENSES[unite.id].nom;al=fantome&&fantome.non;x=al||(mode==='manette'?'A pour l’envoyer ici.':mode==='tactile'?'Touche l’endroit où l’envoyer.':'Clique l’endroit où l’envoyer.');bt=bouton('Annuler',lacher)}
  else if(outil){const d=DEFENSES[outil];t=d.nom;al=fantome&&fantome.non;x=al||(d.trait?(mode==='tactile'?'Glisse le doigt pour en poser plusieurs.':'Glisse pour en poser plusieurs.'):d.txt);if(d.trait)bt=bouton('Terminer',lacher)}
  else if(choisie){const d=choisie,s=speDe(d.id,d.niv,d.spe);t=DEFENSES[d.id].nom+(DEFENSES[d.id].trait?'':', '+(s.nom?s.nom.toLowerCase():'niveau '+(d.niv+1)));x='Solidité '+Math.ceil(d.pv)+' sur '+st(d).pv+'.'+(DEFENSES[d.id].mobile?(mode==='manette'?'':mode==='tactile'?' Touche le sol pour l’envoyer.':' Clique le sol pour l’envoyer.'):'')}
  p.hidden=!t||tuto()>0;p.classList.toggle('bas',!c||!!(choisie&&DEFENSES[choisie.id].mobile));if(t){const s=elem('span',al?'alerte':'',x);p.replaceChildren(elem('b','',t),s,...(bt?[bt]:[]))}
  placer()}
function nommer(i){if(!roue)return;roue.sel=i;roue.l.forEach((it,k)=>it.b.classList.toggle('sel',k===i));texte('roueNom',i>=0&&!roue.l[i].txt?roue.l[i].nom:'')}
const tailleScene=()=>debout_?[innerHeight,innerWidth]:[innerWidth,innerHeight],ecranDe=p=>[(HT-1-p.y-cam.x)*ech,(p.x-cam.y)*ech];
function placer(){                               // suit la caméra, et garde la roue entière à l'écran
  if(!roue)return;const[w,h]=tailleScene(),[X,Y]=ecranDe(roue.lieu),z=$('roue'),m=roue.R+36,mx=Math.max(m,roue.marge),x=clamp(X,mx,Math.max(mx,w-mx)),y=clamp(Y,m,Math.max(m,h-m-8));z.style.left=x+'px';z.style.top=y+'px';
  const p=$('plaque');if(p.classList.contains('bas')){p.style.left=p.style.top=''}else if(!p.hidden){const l=p.offsetWidth,droite=x+m+l+14<w-8?x+m+(choisie?-14:14):x-m-l+(choisie?14:-14);p.style.left=clamp(droite,8,w-l-8)+'px';p.style.top=clamp(choisie?y+30:y-p.offsetHeight/2,60,h-p.offsetHeight-8)+'px'}}
function monter(d,k){if(!d||!defs.includes(d))return;if(dit(ameliorer(d,k)))vus.monter=1;panneau()}
/* ---------- affichage ---------- */
const nomVague=()=>phase==='prep'?(compte>0?'Vague '+(vague+1)+' dans '+Math.ceil(compte)+' s':'Vague '+(vague+1)+' sur '+mission.vagues):'Vague '+vague+' sur '+mission.vagues;
function hud(){
  if(etat!=='jeu'&&etat!=='fini')return;texte('argent',''+argent);texte('moral',''+moral);texte('vag',nomVague());
  const prep=phase==='prep';$('vague').hidden=!prep;const b=$('barrage'),k=tirsPrets/(ARTILLERIE.attente*MODS.attente);b.classList.toggle('non',tirsPrets>0);b.classList.toggle('actif',outil==='artillerie');b.style.setProperty('--reste',Math.round(k*100)+'%');texte('barrageT',tirsPrets>0?''+Math.ceil(tirsPrets):'');texte('vit','x'+vitesse);
  placer();guider();if(!majNec)return;majNec=false;if(unite&&!defs.includes(unite))lacher();
  b.hidden=!acces('artillerie');if(choisie&&!defs.includes(choisie))choisie=null;
  const pr=$('annonce');pr.hidden=!prep;if(prep){const n={};for(const q of prochaine)n[q.t]=(n[q.t]||0)+q.n;pr.replaceChildren(...Object.entries(n).map(([t,k])=>{const e=elem('span'),c=icone(ENNEMIS[t].sprite,ENNEMIS[t].lourd?.6:ENNEMIS[t].r?.9:1.3,ENNEMIS[t].lourd?8:16);e.title=ENNEMIS[t].nom;c.setAttribute('role','img');c.setAttribute('aria-label',ENNEMIS[t].nom);e.append(elem('b','',''+k),c);return e}))}
  panneau()}
/* ---------- outils ---------- */
/* un ordre : l'unité choisie suit le doigt, la souris ou le curseur, et part au toucher */
function commander(d){lacher();unite=d;outil='ordre';if(mode==='manette')viserFantome(curseur.x,curseur.y);S.pelle();panneau()}
function lacher(){outil=null;unite=null;fantome=null;fixe=false;choisie=null;pontChoisi=null;pointRoue=null;panneau()}
function prendre(id){                            // par une touche, une gâchette ou le bouton d'artillerie : la défense suit le pointeur
  if(etat!=='jeu'||pause)return;S.init();if(outil===id)return lacher();if(!acces(id))return;if(id!=='artillerie'&&argent<DEFENSES[id].prix)return void dit('Il manque '+(DEFENSES[id].prix-argent)+' de matériel.');
  if(id==='artillerie'&&tirsPrets>0)return void dit('L’artillerie recharge : '+Math.ceil(tirsPrets)+' s.');
  lacher();outil=id;if(mode==='manette')viserFantome(curseur.x,curseur.y);panneau()}
function choisirDef(id){                         // depuis la roue
  const p=pointRoue;lacher();outil=id;if(DEFENSES[id].trait){poser(id,p.x,p.y);if(argent<DEFENSES[id].prix)return lacher();viserFantome(p.x,p.y)}else{fixe=mode!=='manette';viserFantome(p.x,p.y)}if(mode==='manette')curseur={...p};S.pelle();panneau()}
function viserFantome(x,y){x=clamp(x,2,W-2);y=clamp(y,40,HT-4);const non=outil==='artillerie'?'':outil==='ordre'?refusOrdre(unite.id,x,y,unite):refus(outil,x,y),av=fantome&&fantome.non,neuf=!fantome;fantome={x,y,non};if(roue)roue.lieu=fantome;if(neuf||non!==av)panneau()}
function valider(){if(!outil||!fantome)return;if(outil==='ordre'){if(dit(ordonner(unite,fantome.x,fantome.y)))lacher();return}if(outil==='artillerie'){if(dit(artillerie(fantome.x,fantome.y)))lacher();return}
  const id=outil,r=poser(id,fantome.x,fantome.y);if(!dit(r))return;if(DEFENSES[id].trait){if(argent<DEFENSES[id].prix)lacher();else viserFantome(fantome.x,fantome.y);return}lacher()}
function semer(a,b){const n=Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)/4|0);for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!refus(outil,x,y))poser(outil,x,y)}viserFantome(b.x,b.y)}
function toucherTerrain(p){let m=null,q=22;for(const d of defs){const l=Math.hypot(d.x-p.x,d.y-p.y);if(l<q&&!DEFENSES[d.id].trait){q=l;m=d}}if(!m&&choisie&&DEFENSES[choisie.id].mobile&&mode!=='manette'){if(dit(ordonner(choisie,p.x,p.y)))lacher();return}const pt=!m&&ponts.find(o=>o.vif&&Math.abs(o.x-p.x)<17&&Math.abs(o.y-p.y)<o.demi+4),ouverte_=!!roue,av=choisie;lacher();
  if(m){if(m!==av){choisie=m;panneau()}return}if(ouverte_)return;if(pt){pontChoisi=pt;return panneau()}
  const r=arsenal().map(id=>refusLieu(id,p.x,p.y));if(r.every(Boolean))return void dit(r[0]);pointRoue={x:p.x,y:p.y};panneau()}
function vagueSuivante(){if(etat!=='jeu'||pause||phase!=='prep')return;S.init();lacher();lancerVague()}
const changerVitesse=()=>{vitesse=vitesse===1?2:vitesse===2?3:1;majNec=true};
/* ---------- le tuto : trois gestes, à la première mission seulement ---------- */
// L'étape se déduit de la partie : fermer la roue ramène d'elle-même au geste d'avant.
let cible=null;
const enTuto=()=>!vus.tuto&&enCours&&mission.id===PREMIERE&&gagnees===0&&etat==='jeu'&&vague===0;
const tuto=()=>!enTuto()||pause?0:defs.length?3:outil?22:pointRoue?2:1;
const VERBE={tactile:['Touche','Touche encore pour les poser.','lance la vague'],clavier:['Clique','Clique encore pour les poser.','lance la vague'],manette:['Vise puis appuie sur A','A pour les poser.','appuie sur Y']};
function viserTuto(){const t=trajet(W/2,40,fluxP);cible=null;for(let i=0;i<t.length&&!cible;i+=2)if(t[i+1]>690)for(let r=0;r<60&&!cible;r+=8)for(let a=0;a<6.2;a+=.8){const x=t[i]+Math.cos(a)*r,y=t[i+1]+Math.sin(a)*r;if(!refusLieu('tirailleurs',x,y)){cible={x,y};break}}if(cible)centrer(cible.x+10,cible.y-90)}
function guider(){
  const e=tuto(),z=$('tuto');if(vague>0&&!vus.tuto&&mission.id===PREMIERE){vus.tuto=1;pref()}
  z.hidden=!e;scene.classList.toggle('apprend',e>0);scene.classList.toggle('apprend1',e>0&&e!==3);if(!e)return;const v=VERBE[mode],[w,h]=tailleScene();
  let X=w/2,Y=h/2,R=0,t='';
  if(e===1){[X,Y]=ecranDe(cible||{x:W/2,y:700});R=70;t='L’ennemi passera par ici. '+(mode==='manette'?v[0]+' pour lui barrer la route.':v[0]+(mode==='clavier'?' sur le sol':' le sol')+' pour lui barrer la route.')}
  else if(e===2||e===22){const it=roue&&roue.l[0];if(it){const r=it.b.getBoundingClientRect(),c=debout_?[r.top+r.height/2,innerWidth-r.left-r.width/2]:[r.left+r.width/2,r.top+r.height/2];[X,Y]=c}else if(fantome)[X,Y]=ecranDe(fantome);t=e===2?'Tirailleurs : trois hommes, un tir précis. Choisis-les.':(fantome&&fantome.non&&fantome.non!==''?fantome.non+' Déplace-les un peu.':'Les points bleus montrent ce qu’ils voient. '+v[1])}
  else{const b=$('vague');X=w-(b.offsetWidth/2+16);Y=h-(b.offsetHeight/2+16);R=54;t='Ils arrivent par la droite. Quand tu es prêt, '+v[2]+'.'}
  const s=$('tRond');s.hidden=!R;s.style.left=X+'px';s.style.top=Y+'px';s.style.width=s.style.height=R*2+'px';const m=e===2||e===22?[24,14]:[0,0];$('tMain').style.left=X+m[0]+'px';$('tMain').style.top=Y+m[1]+'px';$('tMain').toggleAttribute('hidden',mode==='manette');
  texte('tDit',t);const d=$('tDit'),l=d.offsetWidth,a=d.offsetHeight,cote=e===3?w*.42-l/2:X+l+130<w?X+110:X-110-l;d.style.left=clamp(cote,12,w-l-12)+'px';d.style.top=clamp(e===3?66:Y-a/2,64,h-a-12)+'px'}
appui($('tPasser'),()=>{vus.tuto=1;pref();lacher()});
/* ---------- nouvelles défenses ---------- */
function carteNeuf(l){                           // une carte pour un ou deux déblocages
  const z=elem('div','neuf'+(l.length>1?' deux':''));z.append(elem('div','surtitre',l.length>1?'Nouveautés':DEFENSES[l[0].id]?(DEFENSES[l[0].id].mobile?'Nouvelle unité mobile':'Nouvelle défense'):'Nouveauté'));
  for(const d of l){const f=DEFENSES[d.id],r=elem('div','ligne'),v=elem('div','vitrine');v.append(f?portrait(d.id,0):icone(d.ic,2));const m=elem('div','mot');m.append(elem('b','',d.nom||f.nom),elem('span','',d.txt||f.txt));r.append(v,m);z.append(r)}return z}
ui.neuf=l=>{lacher();pause=true;$('neufC').replaceChildren(carteNeuf(l));montrer('neuf');S.prend()};
$('neufF').onclick=()=>{pause=false;dernier=0;majNec=true;montrer('')};
/* ---------- doigts et souris sur le terrain ---------- */
const pts=new Map();let geste=null;
cv.addEventListener('pointerdown',e=>{S.init();if(e.pointerType==='touch')changerMode('tactile');else changerMode('clavier');if(etat!=='jeu'||pause)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=versMonde(e.clientX,e.clientY);
  if(pts.size===2){const[a,b]=[...pts.values()];geste={t:'pince',d:Math.hypot(a.x-b.x,a.y-b.y)};return}
  if(e.button===2){lacher();geste=null;return}
  geste={t:'tape',x:e.clientX,y:e.clientY,bouge:0};
  if(outil&&outil!=='artillerie'&&DEFENSES[outil]?.trait){geste.t='trait';geste.p=p;if(!refus(outil,p.x,p.y))poser(outil,p.x,p.y);viserFantome(p.x,p.y)}
  else if(outil&&(e.pointerType==='touch'||fixe)){const f=fantome,s=f&&outil!=='artillerie'&&Math.hypot(f.x-p.x,f.y-p.y)<30;geste.t='porte';geste.sur=s;geste.ox=s?f.x-p.x:0;geste.oy=s?f.y-p.y:0;if(!s)viserFantome(p.x,p.y)}});
cv.addEventListener('pointermove',e=>{const q=pts.get(e.pointerId);if(!q){if(e.pointerType==='mouse'&&outil&&!fixe&&etat==='jeu'&&!pause){const p=versMonde(e.clientX,e.clientY);viserFantome(p.x,p.y)}return}
  const[dx,dy]=local(e.clientX-q.x,e.clientY-q.y);q.x=e.clientX;q.y=e.clientY;if(!geste)return;
  if(geste.t==='pince'&&pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);cam.x-=dx/ech/2;cam.y-=dy/ech/2;borner();if(d>geste.d*1.28){zoomer(1);geste.d=d}else if(d<geste.d/1.28){zoomer(-1);geste.d=d}return}
  const p=versMonde(e.clientX,e.clientY);
  if(geste.t==='trait'){semer(geste.p,p);geste.p=p;return}if(geste.t==='porte'){geste.bouge+=Math.hypot(dx,dy);if(!geste.sur||geste.bouge>7)viserFantome(p.x+geste.ox,p.y+geste.oy);return}
  geste.bouge+=Math.hypot(dx,dy);if(geste.bouge>9){geste.t='glisse'}if(geste.t==='glisse'||geste.bouge>9){cam.x-=dx/ech;cam.y-=dy/ech;borner()}});
for(const v of['pointerup','pointercancel'])cv.addEventListener(v,e=>{if(!pts.delete(e.pointerId))return;const q=geste;if(pts.size){geste=null;return}geste=null;if(!q||v!=='pointerup'||etat!=='jeu'||pause)return;
  if(e.pointerType==='touch')tAppui=horl();if(q.t==='porte'){if(outil==='artillerie'||outil==='ordre'||q.sur&&q.bouge<8)valider();return}if(q.t==='tape'){const p=versMonde(e.clientX,e.clientY);if(outil){viserFantome(p.x,p.y);valider()}else toucherTerrain(p)}});
cv.addEventListener('wheel',e=>{e.preventDefault();if(etat==='jeu'){const p=versMonde(e.clientX,e.clientY);zoomer(e.deltaY<0?1:-1);const q=versMonde(e.clientX,e.clientY);cam.y+=p.x-q.x;cam.x-=p.y-q.y;borner()}},{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- clavier ---------- */
const K={};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;K[e.code]=1;if(e.repeat)return;S.init();if(e.code==='KeyF'){pleinEcran();return}if(e.code==='Escape'){if(outil||roue)lacher();else basculerPause();return}
  if(etat!=='jeu'||pause)return;if(/^(Arrow|Space)/.test(e.code)){e.preventDefault()}
  if(/^(Digit|Numpad)[0-9]$/.test(e.code)){changerMode('clavier');const id=arsenal()[(+e.code.slice(-1)+9)%10];if(id)prendre(id)}
  else if(e.code==='Space')vagueSuivante();else if(e.code==='KeyE'&&choisie)monter(choisie,0);else if(e.code==='KeyR'&&choisie)monter(choisie,1);else if(e.code==='KeyE'&&pontChoisi){if(dit(minerPont(pontChoisi)))lacher()}else if(e.code==='KeyG'&&choisie&&DEFENSES[choisie.id].mobile)commander(choisie);else if(e.code==='KeyX'&&choisie){demonter(choisie);lacher()}else if(e.code==='KeyB')prendre('artillerie');else if(e.code==='KeyV')changerVitesse();else if(e.code==='KeyP')basculerPause();else if(e.code==='Equal'||e.code==='NumpadAdd')zoomer(1);else if(e.code==='Minus'||e.code==='NumpadSubtract')zoomer(-1)});
addEventListener('keyup',e=>{K[e.code]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0;pts.clear();geste=null});
/* ---------- manette (Backbone, Xbox, DualSense) ---------- */
let pad=null,avantB=[],navT=0,padErreur='';
function changerMode(m){if(mode===m)return;mode=m;scene.dataset.mode=m;if(m==='manette'){viserMenu();if(etat==='jeu'){curseur={x:cam.y+vh/2,y:HT-1-cam.x-vw/2};ui.dire('A : construire ou améliorer. Y : lancer la vague. Croix bas : artillerie.','pad')}}panneau()}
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
    if(vient(0)){S.init();const f=document.activeElement;if(f&&menu.contains(f))f.click();else viserMenu()}if(vient(1)){if(menu.id==='regl')fermerReglages();else if(menu.id==='carte')titre();else if(menu.id==='arbre')ecranCarte();else if(menu.id==='aide')$('aideF').click();else if(menu.id==='neuf')$('neufF').click();else if(menu.id==='conf')$('confN').click()}avantB=B;return}
  if(etat==='jeu'&&!pause){
    const sx=ax(0),sy=ax(1),l=Math.hypot(sx,sy),R=roue&&!outil;if(R){if(l>.5){const a=Math.atan2(sy,sx);let b=0,q=-2;roue.l.forEach((it,i)=>{const c=Math.cos(it.a-a);if(c>q){q=c;b=i}});if(b!==roue.sel)nommer(b)}const s=(vient(15)||vient(5)?1:0)-(vient(14)||vient(4)?1:0);if(s)nommer((roue.sel+s+roue.l.length)%roue.l.length)}else if(l>.18){const v=(l-.18)/.82*(B[10]?420:230)*dt;curseur.y=clamp(curseur.y-sx/l*v,40,HT-6);curseur.x=clamp(curseur.x+sy/l*v,4,W-4)}
    const rx=ax(2),ry=ax(3);if(Math.hypot(rx,ry)>.2){cam.x+=rx*330*dt;cam.y+=ry*330*dt;borner();curseur.x=clamp(curseur.x,cam.y+HAUTBAR/ech+8,cam.y+vh-BASBAR/ech-8);curseur.y=clamp(curseur.y,HT-cam.x-vw+16,HT-cam.x-16)}
    else{const X=HT-1-curseur.y-cam.x,Y=curseur.x-cam.y,m=vw*.2;cam.x+=(X<m?X-m:X>vw-m?X-vw+m:0)*Math.min(1,dt*6);const h0=HAUTBAR/ech+24,h1=vh-BASBAR/ech-24;cam.y+=(Y<h0?Y-h0:Y>h1?Y-h1:0)*Math.min(1,dt*6);borner()}
    if(outil&&!R&&(l>.18||!fantome))viserFantome(curseur.x,curseur.y);
    if(!R&&(vient(4)||vient(5))){const l=arsenal(),i=l.indexOf(outil),s=vient(5)?1:-1;for(let k=1;k<=l.length;k++){const n=l[((i<0?(s>0?-1:0):i)+s*k+l.length*4)%l.length];if(argent>=DEFENSES[n].prix){prendre(n);break}}if(!outil)dit('Pas assez de matériel.')}
    if(vient(0)){if(R){const b=roue.l[Math.max(0,roue.sel)].b;tAppui=-1e9;b.click()}else if(outil)valider();else toucherTerrain(curseur)}else if(B[0]&&outil&&DEFENSES[outil]&&DEFENSES[outil].trait&&!refus(outil,curseur.x,curseur.y))poser(outil,curseur.x,curseur.y);
    if(vient(1))lacher();if(vient(2)&&choisie)monter(choisie,0);if(vient(2)&&pontChoisi&&dit(minerPont(pontChoisi)))lacher();if(vient(3))vagueSuivante();if(vient(13))prendre('artillerie');if(vient(12))changerVitesse();if(vient(7))zoomer(1);if(vient(6))zoomer(-1)}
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
const rangee=e=>{const d=elem('span','etoiles');for(let i=0;i<3;i++)d.append(icone(i<e?'i_etoile':'i_etoile0',.75));return d};
function ecranCarte(){
  pause=true;const res=campagne.etoiles,l=$('noeuds');dessinerCarte($('fondcarte'),res);
  if(!ouverte(missionSel,res))missionSel=PREMIERE;
  l.replaceChildren(...Object.entries(MISSIONS).map(([id,m])=>{const b=elem('button','noeud'),o=ouverte(id,res);b.dataset.id=id;b.style.left=m.x*100+'%';b.style.top=m.y*100+'%';b.classList.toggle('ferme',!o);b.classList.toggle('encours_',enCours&&mission.id===id);b.setAttribute('aria-label',m.nom+', '+TYPES[m.type].nom+(o?'':', fermée'));b.append(icone(TYPES[m.type].ic,1.25));if(o)b.append(rangee(res[id]&&res[id].e||0));b.onclick=()=>{if(mode==='manette'&&missionSel===id)partir();else choisirMission(id)};b.onfocus=()=>{if(mode==='manette')choisirMission(id)};return b}));
  choisirMission(missionSel);const t=totalEtoiles(res),r=t-depensees(campagne.comps);texte('nbE',t+' sur '+Object.keys(MISSIONS).length*3);$('versArbre').textContent=r>0?'Compétences, '+r+' à placer':'Compétences';$('versArbre').className=r>0?'gros':'sec';$('versArbre').hidden=!debloque('competences',gagneesDe(res));montrer('carte')}
function choisirMission(id){missionSel=id;const m=MISSIONS[id],o=ouverte(id,campagne.etoiles),ec=enCours&&mission.id===id;for(const b of $('noeuds').children)b.classList.toggle('sel',b.dataset.id===id);
  texte('cNom',m.nom);texte('cType',TYPES[m.type].nom+', '+FRONTS[m.front].nom+', '+m.date.toLowerCase()+', '+m.vagues+' vagues');texte('cTxt',o?m.txt+' '+TYPES[m.type].but:'Termine une mission reliée à celle-ci pour l’ouvrir.');vignette($('cVue'),m.front);const b=$('partir');b.textContent=ec?'Reprendre':'Partir';b.classList.toggle('non',!o)}
function partir(){S.init();const id=missionSel;if(!ouverte(id,campagne.etoiles))return S.vide();if(enCours&&mission.id===id)return entrer();if(enCours)return demander('La bataille « '+mission.nom+' » est en cours. L’abandonner ?','Abandonner et partir',()=>commencer(id),ecranCarte);commencer(id)}
/* --- les compétences --- */
function ecranArbre(){const l=$('arbres');if(!l.childElementCount)l.replaceChildren(...Object.entries(ARBRES).map(([a,n])=>{const d=elem('div','tronc'),v=document.createElementNS('http://www.w3.org/2000/svg','svg'),z=elem('div','branches');v.setAttribute('viewBox','0 0 100 100');v.setAttribute('preserveAspectRatio','none');
      z.append(v);for(const[id,c]of Object.entries(COMPETENCES)){if(c.arbre!==a)continue;for(const p of c.apres||[]){const q=COMPETENCES[p],t=document.createElementNS('http://www.w3.org/2000/svg','path');t.setAttribute('d',`M${25+q.c*50} ${12.5+q.l*25}L${25+c.c*50} ${12.5+c.l*25}`);t.dataset.de=p;v.append(t)}
        const b=elem('button','comp');b.dataset.id=id;b.style.left=25+c.c*50+'%';b.style.top=12.5+c.l*25+'%';const f=F[c.ic][0],k=Math.min(1,20/Math.max(f[2],f[3]));b.append(icone(c.ic,k,c.i||0),elem('span','',c.nom));b.onclick=()=>{if(mode==='manette'&&compSel===id)apprendre();else choisirComp(id)};b.onfocus=()=>{if(mode==='manette')choisirComp(id)};z.append(b)}
      d.append(elem('h3','',n),z);return d}));choisirComp(compSel);montrer('arbre')}
function choisirComp(id){compSel=id;const c=COMPETENCES[id],k=campagne.comps,res=campagne.etoiles,reste=totalEtoiles(res)-depensees(k),a=k.includes(id),non=a?(rendable(id,k)?'':'Une autre compétence en dépend.'):refusComp(id,k,res);
  texte('aReste',reste+(reste>1?' étoiles à placer':' étoile à placer'));$('aRaz').hidden=!k.length;texte('aNom',c.nom);texte('aTxt',c.txt);texte('aNon',a?(non||'Apprise.'):non);const b=$('aOk');b.textContent=a?'Rendre '+c.prix:'Apprendre, '+c.prix+(c.prix>1?' étoiles':' étoile');b.className=(a?'sec':'gros')+(non?' non':'');
  for(const b of document.querySelectorAll('.comp')){const i=b.dataset.id;b.classList.toggle('sel',i===id);b.classList.toggle('acquise',k.includes(i));b.classList.toggle('fermee',!k.includes(i)&&!!refusComp(i,k,res))}for(const t of document.querySelectorAll('.branches path'))t.classList.toggle('vif',k.includes(t.dataset.de))}
function apprendre(){S.init();const id=compSel,k=campagne.comps;if(k.includes(id)){if(!rendable(id,k))return S.vide();campagne.comps=k.filter(c=>c!==id)}else{if(refusComp(id,k,campagne.etoiles))return S.vide();k.push(id);S.prend()}pref();choisirComp(id)}
$('aOk').onclick=apprendre;$('aRaz').onclick=()=>{campagne.comps=[];S.pelle();pref();choisirComp(compSel)};$('partir').onclick=partir;$('versArbre').onclick=()=>{S.init();ecranArbre()};$('retCarte').onclick=ecranCarte;$('retTitre').onclick=titre;
function commencer(id){S.init();montrer('');$('attente').classList.add('vu');scene.classList.remove('encours');setTimeout(()=>{nouvellePartie(id,undefined,campagne.comps,gagneesDe(campagne.etoiles));missionSel=id;peindre(0,0,W,HT);entrer();centrer(W/2,mission.type==='fort'?560:mission.type==='convoi'?610:mission.type==='ponts'?620:650);if(enTuto())viserTuto();else ui.bandeau(mission.nom,TYPES[mission.type].but);ui.sauver()},40)}
function entrer(){$('attente').classList.remove('vu');enCours=true;pause=false;champK='';routesK='';dernier=0;majNec=true;montrer('');lacher();if(enTuto())viserTuto()}
ui.fin=ok=>{enCours=false;oublier();const id=mission.id,e=ok?etoiles(moral,moralMax):0,o=campagne.etoiles[id]||{},plus=MISSIONS[id]?Math.max(0,e-(o.e||0)):0,av=Object.keys(MISSIONS).filter(m=>ouverte(m,campagne.etoiles));if(MISSIONS[id])campagne.etoiles[id]={e:Math.max(o.e||0,e),v:Math.max(o.v||0,vague)};pref();lacher();
  const neuves=Object.keys(MISSIONS).filter(m=>ouverte(m,campagne.etoiles)&&!av.includes(m));if(ok&&neuves.length)missionSel=neuves[0];
  const n=gagneesDe(campagne.etoiles),neuf=ok&&!o.e?DEBLOCAGES.filter(d=>d.m===n&&!d.v):[];
  $('fetoiles').replaceChildren(...(ok?[0,1,2].map(i=>icone(i<e?'i_etoile':'i_etoile0',2)):[]));texte('fnom',ok?(id==='crete'?'La guerre s’arrête ici':mission.nom+' : tenu'):'La ligne est rompue');
  texte('ftxt',ok?[plus?(plus>1?plus+' étoiles':'Une étoile')+' à placer dans les compétences.':'',neuves.length?(neuves.length>1?'Nouvelles missions : ':'Nouvelle mission : ')+neuves.map(m=>MISSIONS[m].nom).join(', ')+'.':''].join(' ').trim():'Tombée à la vague '+vague+' sur '+mission.vagues+'. '+({fort:'Garde des défenses de chaque côté du fort.',ponts:'Fais sauter un pont pour réunir les vagues au même endroit.',convoi:'Place tes défenses entre la route et l’ennemi.'}[mission.type]||'Place tes défenses là où passent les traits rouges.'));
  const dl=elem('dl');dl.append(...[['Moral restant',moral+' sur '+moralMax],['Assaillants arrêtés',stats.tues],['Passés',stats.passes],...(mission.type==='convoi'?[['Camions passés',stats.camions||0]]:[]),['Positions perdues',stats.perdues]].flatMap(([a,b])=>[elem('dt','',a),elem('dd','',b)]));
  $('fcarte').replaceChildren(neuf.length?carteNeuf(neuf):dl);$('autre').textContent=ok?'Continuer':'Campagne';$('encore').textContent=ok?'Rejouer':'Recommencer';$('autre').className=ok?'gros':'sec';$('encore').className=ok?'sec':'gros';$('fbout').replaceChildren(...(ok?[$('autre'),$('encore')]:[$('encore'),$('autre')]));setTimeout(()=>montrer('fin'),1100)};
function reglages(){if($('regl').classList.contains('vu'))return;avant=document.querySelector('.ecran.vu')?.id||'';pause=true;texte('rman',etatManette());$('rtitre').textContent=avant?'Réglages':'Pause';$('rquit').hidden=!!avant;texte('rbut',avant?'':mission.nom+'. '+(TYPES[mission.type]||{}).but+' Il est '+(heure|0)+' h, '+METEOS[meteo].l+'.');$('volE').value=volumes.effets*100;$('volA').value=volumes.ambiance*100;texte('rsec','Secousses : '+(sec?'oui':'non'));montrer('regl')}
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
  $('barrage').prepend(icone('i_barrage',1.8));$('vague').prepend(icone('i_vague',1.7));$('gear').append(icone('i_reglages',1.2));$('plein').append(icone('i_plein',1.4));majPlein();$('gear2').append(icone('i_reglages',1.4));$('icE').append(icone('i_etoile',1));$('icA').prepend(icone('caisse',1.3));$('icM').prepend(icone('i_vie',1));
  scene.dataset.mode=mode;tailler();const p=await lirePartie();let ok=false;try{ok=p&&restaurer(p)}catch(e){}
  if(!ok){nouvellePartie('somme',1914);etat='titre'}else enCours=true;if(enCours&&MISSIONS[mission.id])missionSel=mission.id;else missionSel=Object.keys(MISSIONS).filter(m=>ouverte(m,campagne.etoiles)&&!campagne.etoiles[m]?.e)[0]||PREMIERE;peindre(0,0,W,HT);centrer(W/2,560);pause=true;titre();$('chargement').classList.remove('vu');window.pret=1;requestAnimationFrame(cadre)};
if(new URLSearchParams(location.search).get('debug'))window.__jeu={etat:()=>({etat,phase,vague,argent,moral,ennemis:ennemis.length,defs:defs.length}),poser,lancerVague,tick,donner:n=>{argent+=n;majNec=true}};
img.src=ATLAS.img;
