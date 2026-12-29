'use strict';
// L'interface : doigts, souris, clavier, manette, menus, sauvegarde. Rien ici ne change les règles.
let pause=false,vitesse=1,mode=TACTILE?'tactile':'clavier',outil=null,fantome=null,choisie=null,unite=null,zone=null,curseur={x:W/2,y:640},vus={},campagne={etoiles:{},comps:[],bonus:{},graine:Date.now()>>>0};
const CLE='cyclop-td:prefs',horl=()=>performance.now();
const local=(dx,dy)=>debout_?[dy,-dx]:[dx,dy];
const versMonde=(cx,cy)=>{const[sx,sy]=debout_?[cy,fenetre()[0]-cx]:[cx,cy];return{x:sy/ech+cam.y,y:HT-1-(sx/ech+cam.x)}};
const texte=(id,t)=>{const e=$(id);if(e.textContent!==t)e.textContent=t};
// Les portraits viennent des grands dessins de l'intro, cadrés sur le visage
// Les icônes des améliorations vivent dans l'image de l'intro (outils/intro_icones.py)
for(const n in INTRO.p)if(n.startsWith('k_')){F[n]=[[0,0,48,48]];F[n].intro=INTRO.p[n]}
// Le cadre de chaque tête : tout le contour y tient (visière, capuche, mèches, casque), seul le bas s'arrête au col. Avant la 0.45.0, ils tranchaient dans le dessin (vu par Jérôme). La largeur affichée suit celle du cadre, donc les têtes gardent la même taille
const CADRES={p_capitaine:['capitaine',44,1,150,150],p_tireuse:['tireuse',1,2,180,176],p_dynamiteur:['dynamiteur',5,2,176,168],p_infirmiere:['infirmiere',18,3,182,172],p_costaud:['costaud',1,30,186,164]};
// L'étoile : dix facettes, un trait d'encre, et le même vide de chaque côté
function etoilePx(pleine,k){const c=document.createElement('canvas'),N=23;c.className='ic etoile_';c.width=c.height=N;c.style.width=c.style.height=21*k+'px';const x=c.getContext('2d'),im=x.createImageData(N,N),d=new Uint32Array(im.data.buffer),C=(pleine?['#ffe98a','#ffc83c','#f09a1e']:['#5a6274','#4a5164','#3c4254']).map(hex),dans=(X,Y,R)=>{const a=(Math.atan2(X,-Y)/.62832+10)%2,b=Math.min(a,2-a),r=Math.hypot(X,Y),p=R*.46,t=b*.62832;return r*Math.cos(t)+r*Math.sin(t)*((R-p*Math.cos(.62832))/(p*Math.sin(.62832)))<=R};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=i-11,Y=j-12;if(dans(X,Y,9.6)){const a=(Math.atan2(X,-Y)/.62832+10)%2;d[j*N+i]=C[a<1?2:Y<1?0:1]}else if([[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].some(([u,v])=>dans(X+u,Y+v,9.6)))d[j*N+i]=hex('#140a18')}x.putImageData(im,0,0);return c}
function icone(n,k=1,i=0){if(n==='i_barrage')n='v_ic_barrage';if(n==='i_etoile'||n==='i_etoile0')return etoilePx(n==='i_etoile',k);if(CADRES[n]&&intro.img){const[s,X,Y,w,h]=CADRES[n],p=INTRO.p[s],c=document.createElement('canvas');c.className='ic manga_';c.width=w;c.height=h;c.style.width=Math.round(46*k*w/156)+'px';c.getContext('2d').drawImage(intro.img,p[0],p[1],p[2],p[3],p[4]-X,p[5]-Y,p[2],p[3]);return c}const f=F[n][i],c=document.createElement('canvas');if(F[n].intro){const p=F[n].intro;c.className='ic emb_';c.width=c.height=48;c.style.width=48*k+'px';if(intro.img)c.getContext('2d').drawImage(intro.img,p[0],p[1],p[2],p[3],p[4],p[5],p[2],p[3]);return c}if(F[n].neuf){const q=iconeDebout(n,i,99);q.style.width=f[2]*k+'px';q.style.height='auto';return q}c.className='ic';c.width=f[2];c.height=f[3];c.style.width=f[2]*k+'px';c.getContext('2d').drawImage(img,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);return c}
// Les servants sur les fiches : geste, image, place
const SERVANTS={canon:[['charge',2,-15,1],['charge',1,-10,10]],mitrailleuse:[['sert',4*2,-1,-6],['sert',0,-11,4]],crapouillot:[['leve',0,-10,2]],projecteur:[['charge',1,-10,5]]};
// Les unités qui changent d'aspect à chaque niveau : dessinées en grand, puis cadrées au plus juste
function dessinNiv(id,niv,spe){const k=rangN({niv,spe}),c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),p=(n,i,X=0,Y=0)=>portraitDebout(x,n,i,64+X,84+Y),h=(n,i,X,Y)=>{const q=imageHomme('fr_'+n,i,INDIV+(X*31+Y*17+90)%INDIV,0);x.drawImage(pageH,q[0],q[1],q[2],q[3],64+X-q[4],91+Y-q[5],q[2],q[3])};
  if(id==='sapeurs')p('cagna'+k,0);else if(id==='auto'){p('m_auto'+k,1);p('m_tourelle'+k,1,-3)}else if(id==='schneider')p('m_char'+k,2);else if(id==='robot')p('m_robot'+k,8);
  else if(id==='section'){[[6,-6],[6,6],[-6,-10],[-6,10]].forEach(([X,Y],i)=>{h('tir',0,X,Y);if(niv===1||niv>1&&spe!==1)p('p_baio',0,X,Y);if(niv>1)p((spe===1?'p_ecu':'p_besace')+(niv>2?1:0),0,X,Y);if(niv>2&&i===1)p('p_drap',0,X-4,Y)})}
  else if(id==='tirailleurs'){p('t_guet'+k,0,0,-5);const haut=niv>1&&spe!==1?niv>2?40:19:0;if(niv>2&&spe===1);else h('tir',0,0,-haut);h('marche',0,-7,4);p('t_guet_d'+k,0,0,5)}
  else p('a_'+id+k,1);
  const d=x.getImageData(0,0,128,128).data;let a=128,b=128,e=0,f=0;for(let j=0;j<128;j++)for(let i=0;i<128;i++)if(d[(j*128+i)*4+3]){a=Math.min(a,i);b=Math.min(b,j);e=Math.max(e,i+1);f=Math.max(f,j+1)}
  const w=e-a,H=f-b,r=document.createElement('canvas'),m=Math.min(2,50/Math.max(w,H));r.className='ic';r.width=w;r.height=H;r.style.width=w*m+'px';r.style.height=H*m+'px';r.getContext('2d').drawImage(c,a,b,w,H,0,0,w,H);return r}
function dessinDef(id,niv=0,spe=0){if(niv>0&&NIVEAU4[id]&&deboutPour())return dessinNiv(id,niv,spe);                    // portrait d'une défense, composé comme sur le terrain
  const debout=deboutPour(),c=document.createElement('canvas');c.className='ic';c.width=c.height=46;const x=c.getContext('2d'),p=(n,i,X,Y)=>{if(debout&&HOMMES.test(n)){const k=imageHomme(n,i,INDIV+(X*31+Y*17+90)%INDIV,0);x.drawImage(pageH,k[0],k[1],k[2],k[3],23+X-k[4],30+Y-k[5],k[2],k[3]);return}if(debout&&portraitDebout(x,n,i,23+X,23+Y))return;const f=F[n][i%F[n].length];x.drawImage(img,f[0],f[1],f[2],f[3],23+X-f[2]/2|0,23+Y-f[3]/2|0,f[2],f[3])},d=DEFENSES[id];
  if(d.heros){p(d.sprite+'_tir',0,0,0);return c}
  if(d.icone){p('a_mine',0,0,0);return c}
  if(id==='sapeurs')p('cagna1',0,0,0);if(d.camp)p('a_poste',niv,0,0);if(id==='section')for(const[X,Y]of[[6,-6],[6,6],[-6,-10],[-6,10]])p('fr_tir',0,X,Y);if(id==='auto'){p('m_auto',0,0,0);p('m_tourelle',0,-3,0)}if(id==='schneider')p('m_char',0,0,0);if(id==='robot')p('m_robot',8,0,0);if(id==='tirailleurs')for(const[X,Y]of[[3,0],[-4,-7],[-4,7]])p('fr_marche',0,X,Y);if(debout&&SERVANTS[id])for(const[n,r,X,Y]of SERVANTS[id])if(HOMMES.test('fr_'+n)){const k=imageHomme('fr_'+n,r,INDIV+40+X+Y,ARMES_[id]);x.drawImage(pageH,k[0],k[1],k[2],k[3],23+X-k[4],27+Y-k[5],k[2],k[3])}if(d.arme)p(debout&&SILH[id]?'a_'+id+'1':d.arme,0,0,0);if(debout&&d.camp)p('t_devant',niv,0,0);return c}
// Un bouton de jeu répond au lever du doigt : après un glissement, le navigateur avale le premier « click »
let tAppui=-1e9;                                 // commun à tous : le clic fantôme retombe parfois sur le bouton qui vient d'apparaître
// Un petit coup de bois à chaque bouton (0.44.1, demande de Jérôme), sauf si le geste a déjà fait entendre son propre son. Un seul endroit pour tous : souris, doigt et manette
let tDoigt=-1e9;
const sonner=()=>{S.init();const n=S.faits();setTimeout(()=>{if(S.faits()===n)S.touche()},0)};
document.addEventListener('click',e=>{const b=e.target.closest?.('button,[role=button]');if(b&&!b.disabled&&performance.now()-tDoigt>500)sonner()},true);
function appui(b,f){let d=null;b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')d=e.pointerId});b.addEventListener('pointercancel',()=>d=null);
  b.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'||d!==e.pointerId)return;d=null;const q=document.elementFromPoint(e.clientX,e.clientY);if(q&&b.contains(q)){tAppui=horl();tDoigt=performance.now();sonner();f()}});b.addEventListener('click',()=>{if(horl()-tAppui>600)f()});return b}
/* ---------- messages ---------- */
let tA=0,tB=0;
// Un message reste le temps qu'un enfant de sept ans le lise : une demi-seconde par mot
const dureeLue=t=>clamp(1400+t.split(/\s+/).length*520,3400,7500);
ui.dire=(t,cle)=>{if(enTuto())return;if(cle){if(vus[cle])return;vus[cle]=1}const a=$('astuce');a.textContent=t;a.classList.add('vu');clearTimeout(tA);tA=setTimeout(()=>a.classList.remove('vu'),dureeLue(t))};
ui.bandeau=(t,p)=>{if(enTuto()&&phase==='vague')return;texte('evtT',t);texte('evtP',p||'');$('evt').classList.add('vu');clearTimeout(tB);lire(t+'. '+(p||''));tB=setTimeout(()=>$('evt').classList.remove('vu'),dureeLue(t+' '+(p||'')))};
ui.passe=()=>{$('moral').classList.add('choc');setTimeout(()=>$('moral').classList.remove('choc'),500);if(navigator.vibrate)try{navigator.vibrate(40)}catch(e){}};
/* ---------- la roue ---------- */
// Tout ce qui se construit ou s'améliore s'ouvre en cercle autour du point touché.
let majNec=true,pointRoue=null,fixe=false,roue=null;   // pointRoue : lieu à construire ; fixe : la défense reste où on l'a posée du doigt ; roue : ce qui est affiché
ui.maj=()=>{majNec=true};
const elem=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
function bouton(t,f,cl='sec',non){const b=elem('button',cl,t);if(non)b.classList.add('non');return appui(b,f)}
const dit=r=>{if(r){ui.dire(r);S.vide()}return !r};
const COCHE='<svg viewBox="0 0 34 30" width="34" aria-hidden="true"><path d="M4 16l9 9L30 5" fill="none" stroke="currentColor" stroke-width="6"/></svg>',CROIX='<svg viewBox="0 0 30 30" width="24" aria-hidden="true"><path d="M5 5l20 20M25 5L5 25" fill="none" stroke="currentColor" stroke-width="5"/></svg>';
const signe=h=>{const s=elem('span');s.innerHTML=h;return s};
const portrait=(id,niv,spe)=>{if(HEROS[id])return icone('p_'+id,1);const c=dessinDef(id,niv,spe);if(id==='fougasse'||id==='projecteur'&&!niv)c.classList.add('petit');return c};
// Chaque élément : {ic, prix, nom, txt, non, f, rouge}
// Enlever une unité demande deux gestes : la croix rouge, puis la confirmation (demande de Jérôme : trop d'erreurs)
let aOter=null;function oter(d){if(aOter===d){aOter=null;demonter(d);lacher()}else{aOter=d;majNec=true;panneau()}}
function choix(){
  if(outil){if(!fixe||!fantome||DEFENSES[outil]?.trait||outil==='artillerie'||outil==='ordre')return null;
    return{lieu:fantome,l:[{ic:signe(COCHE),prix:DEFENSES[outil].prix,nom:'Poser',non:fantome.non||argent<DEFENSES[outil].prix,f:valider,rouge:1},{ic:signe(CROIX),nom:'Annuler',f:lacher}]}}
  if(choisie&&DEFENSES[choisie.id].heros)return{lieu:choisie,l:[{ic:icone('i_ordre',1.5),nom:'Envoyer',f:()=>commander(choisie)},{ic:icone(DEFENSES[choisie.id].pouvoir.ic,1.4),nom:DEFENSES[choisie.id].pouvoir.nom,f:lancerPouvoir}]};
  if(choisie&&aOter===choisie){const d=choisie,v=valeurReprise(d.id,d.niv,d.pv/st(d).pv,d.base||0);return{lieu:d,l:[{ic:portrait(d.id,d.niv,d.spe),nom:'Garder',txt:'Elle reste là.',f:()=>{aOter=null;majNec=true;panneau()}},{ic:signe(CROIX),rouge:1,prix:'+'+v,nom:'Enlever ?',txt:'Tu récupères '+v+' caisses.',f:()=>oter(d)}]}}
  if(choisie){const d=choisie,q=suite(d),s=st(d),l=[],mob=DEFENSES[d.id].mobile;if(mob)l.push({ic:icone('i_ordre',1.5),nom:'Envoyer',f:()=>commander(d)});
    if(q&&d.niv===1)SPECIALITES[d.id].forEach((o,k)=>l.push({ic:portrait(d.id,2,k),prix:q,nom:o.nom,niv:2,spe:k,txt:o.txt[0].toUpperCase()+o.txt.slice(1),non:argent<q,f:()=>monter(d,k)}));
    else if(q&&d.niv===2){const o=NIVEAU4[d.id][Math.max(0,d.spe)];l.push({ic:portrait(d.id,3,d.spe),prix:q,nom:o.nom,niv:3,spe:d.spe,txt:o.txt[0].toUpperCase()+o.txt.slice(1),non:argent<q,f:()=>monter(d,d.spe)})}
    else if(q)l.push({ic:icone('k_n_'+d.id,.72),prix:q,nom:NIVEAU2[d.id].nom,niv:d.niv+1,spe:d.spe,txt:NIVEAU2[d.id].txt[0].toUpperCase()+NIVEAU2[d.id].txt.slice(1),non:argent<q,f:()=>monter(d,0)});
    l.push({ic:signe(CROIX),oter:1,prix:'+'+valeurReprise(d.id,d.niv,d.pv/s.pv,d.base||0),nom:mob?'Renvoyer':'Démonter',f:()=>oter(d)});return{lieu:d,l}}
  if(pointRoue)return{lieu:pointRoue,l:arsenal().filter(id=>!aPlaces()||surPlace(id)===!!placeA(pointRoue.x,pointRoue.y,2)).map(id=>({ic:portrait(id,0),id,prix:DEFENSES[id].prix,nom:DEFENSES[id].nom,mob:DEFENSES[id].mobile,non:refus(id,pointRoue.x,pointRoue.y),f:()=>choisirDef(id)}))};
  return null}
let roueCle='',plaqueCle='';
function panneau(){                              // (re)dessine la roue et la plaque d'après l'état
  if(aOter!==choisie)aOter=null;
  const z=$('roue'),c=choix(),cle=c?c.l.map(i=>i.nom+(i.txt||'')+(i.rouge||'')).join('|')+(outil&&ancre?ancre.a:'')+(choisie?choisie.k+','+choisie.niv:''):'';
  if(c&&roue&&cle===roueCle){                    // même roue : on met à jour les prix sur place. La reconstruire à chaque ennemi abattu la faisait clignoter.
    c.l.forEach((it,i)=>{const o=roue.l[i];o.non=it.non;o.prix=it.prix;o.f=it.f;o.b.classList.toggle('non',!!it.non);const p=o.b.querySelector('.prix');if(p&&p.textContent!==''+it.prix)p.textContent=it.prix});roue.lieu=c.lieu}
  else{roue=c;roueCle=cle;z.hidden=!c;
  if(c){$('evt').classList.remove('vu');const n=c.l.length,deux=!!choisie&&!DEFENSES[choisie.id].mobile&&c.l.filter(i=>i.spe>=0&&i.niv===2).length===2,mob=!!choisie&&DEFENSES[choisie.id].mobile,etiq=c.l.some(i=>i.txt);c.R=n>9?Math.min(124,tailleScene()[1]/2-46):n>6?98:n>2||deux?84:74;if(outil&&ancre)c.R=ancre.R;c.marge=etiq?196:0;
    z.replaceChildren($('anneau'),...c.l.map((it,i)=>{const a=outil&&ancre?ancre.a+i*PI:deux?(n>3?[-2.5,-.64,2.2,.94]:[-2.5,-.64,PI/2])[i]:mob&&n===4?[-PI/2,2.75,.39,PI/2][i]:mob&&n===3?[-PI/2,.39,PI/2][i]:-PI/2+i*2*PI/n,b=bouton('',()=>{if(it.non&&it.non!==true)dit(it.non);else if(it.non)dit('Il manque '+(it.prix-argent)+' caisses.');else it.f()},'pose'+(it.rouge?' rouge':'')+(it.oter?' oter':''),it.non);
      b.style.left=Math.cos(a)*c.R+'px';b.style.top=Math.sin(a)*c.R+'px';b.setAttribute('aria-label',it.nom+(it.prix!==undefined?', '+it.prix+' caisses':''));if(it.id)b.dataset.id=it.id;b.append(it.ic);if(it.prix!==undefined)b.append(elem('span','prix',''+it.prix));
      if(it.txt){const e=elem('span','etiq'+(Math.cos(a)<-.1?' gauche':''));e.append(elem('b','',it.nom),elem('i','',it.txt));b.append(e)}
      it.a=a;it.b=b;b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')nommer(i)});b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')nommer(-1)});return b}));
    $('anneau').style.width=$('anneau').style.height=c.R*2+'px';c.sel=-1;nommer(mode==='manette'&&!outil?0:-1)}}
  plaquer()}
function plaquer(){                              // la plaque : ce qu'on survole, ce qu'on pose, ce qu'on a choisi
  const p=$('plaque'),c=roue,sv=c&&pointRoue&&!outil&&c.sel>=0?c.l[c.sel]:null;let t='',x='',al='',bt=null;
  if(sv){const d=DEFENSES[sv.id],s=statsDef(sv.id,MODS.niv[sv.id]||0);t=d.nom+', '+d.prix;al=typeof sv.non==='string'&&sv.non;x=al||d.txt+(d.r?' Portée '+s.r+'.':'')}
  else if(pointRoue&&!outil&&!choisie&&aPlaces()&&placeA(pointRoue.x,pointRoue.y,2)?.g){const h=placeA(pointRoue.x,pointRoue.y,2).g==='butte';t=h?'Une butte':'Un creux';x=h?'D’ici, on tire plus loin.':'Ici, on est à l’abri.'}
  else if(outil==='artillerie'&&zone){t=BONUS[zone].nom;x=mode==='tactile'?'Touche l’endroit.':'Vise l’endroit.';bt=['Annuler',lacher]}
  else if(outil==='artillerie'){t='Tir d’artillerie';x=mode==='tactile'?'Touche la zone à pilonner.':'Vise la zone à pilonner.';bt=['Annuler',lacher]}
  else if(outil==='ordre'){t=DEFENSES[unite.id].nom;al=fantome&&fantome.non;x=al||(mode==='manette'?'A pour l’envoyer ici.':mode==='tactile'?'Touche l’endroit où l’envoyer.':'Clique l’endroit où l’envoyer.');bt=['Annuler',lacher]}
  else if(outil){const d=DEFENSES[outil];t=d.nom;al=fantome&&fantome.non;x=al||(d.trait?(mode==='tactile'?'Glisse le doigt pour en poser plusieurs.':'Glisse pour en poser plusieurs.'):d.txt);if(d.trait)bt=['Terminer',lacher]}
  else if(choisie&&DEFENSES[choisie.id].heros){const d=choisie,h=DEFENSES[d.id];t=h.nom+', niveau '+hero.niv;x=h.txt+(mode==='manette'?'':mode==='tactile'?' Touche le sol pour l’envoyer.':' Clique le sol pour l’envoyer.')}
  else if(choisie){const d=choisie,s=speDe(d.id,d.niv,d.spe);t=DEFENSES[d.id].nom+(DEFENSES[d.id].trait?'':', '+(d.niv>2?NIVEAU4[d.id][Math.max(0,d.spe)].nom.toLowerCase():s.nom?s.nom.toLowerCase():'niveau '+(d.niv+1)));x='Solidité '+Math.ceil(d.pv)+' sur '+st(d).pv+'.'+(DEFENSES[d.id].mobile?(mode==='manette'?'':mode==='tactile'?' Touche le sol pour l’envoyer.':' Clique le sol pour l’envoyer.'):'')}
  p.hidden=!t||GESTES.includes(tuto())||/^heros|^carte|^monter/.test(leconA);p.classList.toggle('bas',!c||!!(choisie&&DEFENSES[choisie.id].mobile));
  const k=t+'|'+x+'|'+(bt?bt[0]:'')+!!al;if(t&&k!==plaqueCle){plaqueCle=k;p.replaceChildren(elem('b','',t),elem('span',al?'alerte':'',x),...(bt?[bouton(...bt)]:[]))}
  placer()}
function nommer(i){if(!roue)return;roue.sel=i;roue.l.forEach((it,k)=>it.b.classList.toggle('sel',k===i));plaquer()}
const tailleScene=()=>{const[w,h]=fenetre();return debout_?[h,w]:[w,h]},ecranDe=p=>[(HT-1-p.y-cam.x)*ech,(p.x-cam.y)*ech];
function placer(){                               // suit la caméra, et garde la roue entière à l'écran
  if(!roue)return;const[w,h]=tailleScene(),[X,Y]=ecranDe(roue.lieu),z=$('roue'),m=roue.R+36,mx=Math.max(m,roue.marge),x=clamp(X,mx,Math.max(mx,w-mx)),y=clamp(Y,m,Math.max(m,h-m-8));z.style.left=x+'px';z.style.top=y+'px';
  const p=$('plaque');if(p.classList.contains('bas')){p.style.left=p.style.top=''}else if(!p.hidden){const l=p.offsetWidth,droite=x+m+l+14<w-8?x+m+(choisie?-14:14):x-m-l+(choisie?14:-14);p.style.left=clamp(droite,8,w-l-8)+'px';p.style.top=clamp(choisie?y+30:y-p.offsetHeight/2,60,h-p.offsetHeight-8)+'px'}}
function monter(d,k){if(!d||!defs.includes(d))return;if(dit(ameliorer(d,k))){vus.monter=1;if(!suite(d))return lacher()}panneau()}   // plus rien à améliorer : le menu se ferme (demande de Jérôme). On retouche l'unité pour l'enlever
/* ---------- affichage ---------- */
const nomVague=()=>etat==='fini'?'Vague '+vague+' sur '+mission.vagues:phase==='prep'?(enTuto()?'Vague '+(vague+1)+' sur '+mission.vagues:vague===0?'Prends ton temps':compte>0?'Vague '+(vague+1)+' dans '+Math.ceil(compte)+' s':'Vague '+(vague+1)+' sur '+mission.vagues):'Vague '+vague+' sur '+mission.vagues;
let geantVu=false;
function hud(){
  const gg=etat==='jeu'&&ennemis.some(e=>ENNEMIS[e.t].geant&&!e.mort);if(gg&&!geantVu&&!pause){geantVu=true;bandeau_('colosse')}else if(!gg)geantVu=false;
  if(etat!=='jeu'&&etat!=='fini'){guider();return}texte('argent',''+argent);texte('moral',''+moral);texte('vag',nomVague());
  const prep=phase==='prep'&&etat==='jeu';$('vague').hidden=!prep;const b=$('barrage'),k=tirsPrets/(ARTILLERIE.attente*MODS.attente);b.classList.toggle('non',tirsPrets>0);b.classList.toggle('actif',outil==='artillerie'&&!zone);majCartesP();b.style.setProperty('--reste',Math.round(k*100)+'%');texte('barrageT',tirsPrets>0?''+Math.ceil(tirsPrets):'');texte('vit','x'+vitesse);
  {const h=$('heros');h.hidden=!hero;if(hero){if(h.dataset.id!==hero.id){h.dataset.id=hero.id;h.querySelector('.ic')?.remove();h.prepend(portrait(hero.id));h.setAttribute('aria-label',HEROS[hero.id].nom+' : '+HEROS[hero.id].pouvoir.nom)}const k=hero.t/(HEROS[hero.id].pouvoir.attente*(1-.06*(hero.niv-1)));h.classList.toggle('blesse',!!hero.blesse);h.classList.toggle('pret',phase==='vague'&&hero.t<=0&&!hero.blesse);h.style.setProperty('--reste',Math.round(k*100)+'%');texte('herosT',hero.blesse?'+':hero.t>0?''+Math.ceil(hero.t):'')}}
  placer();suivreNiveau();guider();rencontres();barreGeant();if(!majNec)return;majNec=false;if(unite&&!defs.includes(unite))lacher();
  b.hidden=!acces('artillerie');if(choisie&&!defs.includes(choisie))choisie=null;
  const pr=$('annonce'),cl=prep?JSON.stringify(prochaine)+dif+vague:'';pr.hidden=!prep;if(!prep)$('detail').hidden=true;if(prep&&cl!==annonceCle){annonceCle=cl;const n=compter(prochaine),ev=PREVUS[evenement(vague+1)];
    pr.replaceChildren(...(ev?[(()=>{const e=elem('span','danger');e.append(icone(ev.ic,ev.k,ev.i||0));e.setAttribute('role','img');e.setAttribute('aria-label',ev.nom);return e})()]:[]),...Object.entries(n).map(([t,k])=>{const e=elem('span');e.append(elem('b','',''+k),vignetteEnnemi(t,tailleScene()[0]<720?26:32));return e}));
    const k=[...new Set(prochaine.map(g=>g.s||0))],rang_=([t,q])=>{const c=ENNEMIS[t],l=elem('div','rang'),m=elem('div','mot');m.append(elem('b','',q+' '+c.nom.toLowerCase()+(q>1&&!/[sx]$/.test(c.nom)?'s':'')),elem('span','',c.txt));l.append(vignetteEnnemi(t,52),m);return l};
    $('detail').classList.toggle('bas_',tailleScene()[1]<600);
    $('detail').replaceChildren(elem('b','surtitre','Vague '+(vague+1)+(vague+1===mission.vagues?', la dernière':'')+(k.length>1?' : '+k.length+' assauts':'')),...(ev?[(()=>{const l=elem('div','rang'),m=elem('div','mot'),v=elem('span','tete_');v.style.width=v.style.height='52px';v.style.setProperty('--t','#c6cf3f');v.append(icone(ev.ic,ev.k*1.5,ev.i||0));m.append(elem('b','',ev.nom),elem('span','vu_',ev.txt));l.className='rang large';l.append(v,m);return l})()]:[]),...Object.entries(n).map(rang_),
      ...(k.length>1?k.map(q=>{const l=deLAssaut(q),p=elem('p','ordre'),r=k.length===3?q:q?2:0;p.append(elem('b','num',''+(q+1)),elem('span','',secteur(l)[0].toUpperCase()+secteur(l).slice(1)+', '+ASSAUTS[r].nom+' : '+Object.entries(compter(l)).map(([t,c])=>c+' '+ENNEMIS[t].nom.toLowerCase()+(c>1&&!/[sx]$/.test(ENNEMIS[t].nom)?'s':'')).join(', ')+'.'));return p}):[]))}
  if(aCadrer)bienCadrer();panneau()}
/* ---------- les ennemis : prévision, fiche de première rencontre, barre du géant ---------- */
let annonceCle='';
const PREVUS={gaz:{nom:'Gaz',ic:'o_masque',k:1.3,txt:'Ils apportent des bouteilles. Casse-les de loin !'},barrage:{nom:'Tir de barrage',ic:'i_barrage',k:1.2,txt:'Des obus arrivent. Écarte tes défenses.'},avion:{nom:'Avion',ic:'avion',k:.62,i:4,txt:'Il va lâcher des bombes. Écarte tes défenses.'}};
const compter=l=>{const n={};for(const q of l)n[q.t]=(n[q.t]||0)+q.n;return n};
function vignetteEnnemi(t,px){const c=ENNEMIS[t],f=F[c.sprite][0],e=elem('span','tete_'),i=F[c.sprite].length>8?(F[c.sprite].length>16?16:8):4;e.style.width=e.style.height=px+'px';e.style.setProperty('--t',c.teinte);e.append(tq&&D[c.sprite]?iconeDebout(c.sprite,D[c.sprite].length>=64?32:D[c.sprite].length>16?16:0,px*.86):icone(c.sprite,px*.84/Math.max(f[2],f[3])*(c.r?1:1.15),i));e.setAttribute('role','img');e.setAttribute('aria-label',c.nom);return e}
// La carte s'ouvre là où les boutons et le bord cachent le moins d'emplacements libres
let aCadrer=0;
// Une étiquette posée sur un emplacement libre devient transparente et laisse passer le doigt : elle ne cache jamais une place
let voileT=0;
function voiler(dt){if((voileT-=dt)>0)return;voileT=.2;if(!aPlaces()||etat!=='jeu')return;const L=[$('annonce'),$('vag')].filter(e=>e.offsetWidth),R=L.map(e=>{let x=e.offsetLeft,y=e.offsetTop,p=e.offsetParent;while(p&&p!==scene){x+=p.offsetLeft;y+=p.offsetTop;p=p.offsetParent}return[x-10,y-10,x+e.offsetWidth+10,y+e.offsetHeight+10]}),S_=L.map(()=>false);
  for(const P of voies.places){const[X,Y]=ecranDe(P);R.forEach((u,i)=>{if(X>u[0]&&X<u[2]&&Y>u[1]&&Y<u[3])S_[i]=true})}L.forEach((e,i)=>e.classList.toggle('leger',S_[i]))}
function bienCadrer(){if(!aPlaces()||!$('compte').offsetWidth)return;aCadrer=0;const[w,h]=tailleScene(),U=[...document.querySelectorAll('#haut .email,#barrage,#cartesP button,#heros,#suite>*')].filter(e=>e.offsetWidth).map(e=>{let x=e.offsetLeft,y=e.offsetTop,p=e.offsetParent;while(p&&p!==scene){x+=p.offsetLeft;y+=p.offsetTop;p=p.offsetParent}return[x-13,y-13,x+e.offsetWidth+13,y+e.offsetHeight+13]}),x0=cam.x,y0=cam.y;let b=null,q=1e9;
  for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){cam.x=x0+i*8;cam.y=y0+j*8;borner();let n=(Math.abs(cam.x-x0)+Math.abs(cam.y-y0))/900;for(const P of voies.places){const[X,Y]=ecranDe(P);if(X<16||Y<16||X>w-16||Y>h-16)n+=.8;else if(U.some(u=>X>u[0]&&X<u[2]&&Y>u[1]&&Y<u[3]))n+=1}if(n<q){q=n;b=[cam.x,cam.y]}}
  cam.x=b[0];cam.y=b[1]}
$('annonce').addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')$('detail').hidden=false});$('annonce').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')$('detail').hidden=true});
appui($('annonce'),()=>{if(mode!=='clavier')$('detail').hidden=!$('detail').hidden});
function rencontres(){                           // un type jamais vu entre en scène : pause, et on le présente
  if(phase!=='vague'||pause||arret||outil||etat!=='jeu')return;
  for(const e of ennemis){const c=ENNEMIS[e.t],k='e_'+e.t;if(vus[k]||T-e.ne<(c.geant?.6:1.6))continue;if(e.t==='fantassin'&&lecon()){vus[k]=1;continue}
    vus[k]=1;pref();lacher();pause=true;const z=elem('div','neuf ennemi'),m=elem('div','mot'),v=elem('div','vitrine');z.style.setProperty('--t',c.teinte);v.append(fondCarte(170,60,CIELS.pouvoir),vignetteEnnemi(e.t,c.geant?150:112));m.append(elem('b','',c.nom),elem('span','',c.txt),elem('i','',c.conseil));z.append(elem('div','surtitre',c.geant?'Un géant approche':'Nouvel ennemi'),v,m,hautParleur(()=>c.nom+'. '+c.txt+' '+c.conseil));$('neufC').replaceChildren(z);montrer('neuf');lire(c.nom+'. '+c.txt+' '+c.conseil);S.alerte();return}}
function barreGeant(){const e=ennemis.find(e=>ENNEMIS[e.t].geant&&!e.mort),b=$('geant');b.hidden=!e;if(e){texte('geantN',ENNEMIS[e.t].nom);b.style.setProperty('--pv',Math.max(0,e.pv/e.max*100)+'%')}}
/* ---------- outils ---------- */
/* un ordre : l'unité choisie suit le doigt, la souris ou le curseur, et part au toucher */
function commander(d){lacher();unite=d;outil='ordre';if(mode==='manette')viserFantome(curseur.x,curseur.y);S.pelle();panneau()}
let ancre=null;                                  // où l'on a touché l'unité dans la roue : la coche se met là, un second toucher au même endroit la pose (0.36.3, demande de Jérôme)
function lacher(){ancre=null;zone=null;outil=null;unite=null;fantome=null;fixe=false;choisie=null;pointRoue=null;panneau()}
function prendre(id){                            // par une touche, une gâchette ou le bouton d'artillerie : la défense suit le pointeur
  if(etat!=='jeu'||pause)return;S.init();if(outil===id&&!zone)return lacher();zone=null;if(!acces(id))return;if(id!=='artillerie'&&argent<DEFENSES[id].prix)return void dit('Il manque '+(DEFENSES[id].prix-argent)+' caisses.');
  if(id==='artillerie'&&tirsPrets>0)return void dit('L’artillerie recharge : '+Math.ceil(tirsPrets)+' s.');
  lacher();outil=id;if(mode==='manette')viserFantome(curseur.x,curseur.y);panneau()}
function choisirDef(id){                         // depuis la roue
  const p=pointRoue,o=roue&&roue.l.find(i=>i.id===id),q=o&&{a:o.a,R:roue.R};lacher();ancre=q;outil=id;if(DEFENSES[id].trait){poser(id,p.x,p.y);if(argent<DEFENSES[id].prix)return lacher();viserFantome(p.x,p.y)}else{fixe=mode!=='manette';viserFantome(p.x,p.y)}if(mode==='manette')curseur={...p};S.pelle();panneau()}
function viserFantome(x,y){x=clamp(x,X0+2,X1-2);y=clamp(y,40,HT-4);if(outil&&DEFENSES[outil]&&surPlace(outil)){const p=placeA(x,y,70);if(p){x=p.x;y=p.y}}const non=outil==='artillerie'?'':outil==='ordre'?refusOrdre(unite.id,x,y,unite):refus(outil,x,y),av=fantome&&fantome.non,neuf=!fantome;fantome={x,y,non};if(roue)roue.lieu=fantome;if(neuf||non!==av)panneau()}
function valider(){if(!outil||!fantome)return;if(outil==='ordre'){if(dit(ordonner(unite,fantome.x,fantome.y)))lacher();return}if(outil==='artillerie'&&zone){if(dit(jouerCarte(zone,fantome.x,fantome.y)))lacher();return}if(outil==='artillerie'){if(enTuto()&&!vus.obus){const q=groupe();if(q)fantome={...q,non:''};vus.obus=1;pref()}if(dit(artillerie(fantome.x,fantome.y)))lacher();return}
  const id=outil,r=poser(id,fantome.x,fantome.y);if(!dit(r))return;if(DEFENSES[id].trait){if(argent<DEFENSES[id].prix)lacher();else viserFantome(fantome.x,fantome.y);return}lacher()}
function semer(a,b){const n=Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)/4|0);for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!refus(outil,x,y))poser(outil,x,y)}viserFantome(b.x,b.y)}
const prendreColis=p=>{const c=colisSous(p.x,p.y,Math.max(COLIS.rayon,30/ech));if(!c)return false;ramasser(c);appris('colis');return true};
const declencher=()=>{if(etat!=='jeu'||pause||!evc)return;S.init();if(dit(lancerEv())){if(evc.n!=='boue'||evc.coups>=TRACTIONS)appris(evc.n);lacher()}};   // l'événement de la carte : la bulle rouge, T ou la croix droite
function toucherTerrain(p){if(toucheBulle(p))return declencher();if(prendreColis(p)||toucherLanterne(p))return;const eT=tuto();if(eT==='ici'&&cible){lacher();pointRoue={x:cible.x,y:cible.y};S.pelle();return panneau()}if(eT==='choisir'||eT==='valider'&&fixe||eT==='obus1')return;
  let m=null,q=22;for(const d of defs){const l=Math.hypot(d.x-p.x,d.y-p.y);if(l<q&&!DEFENSES[d.id].trait){q=l;m=d}}if(!m&&choisie&&DEFENSES[choisie.id].mobile&&mode!=='manette'){if(dit(ordonner(choisie,p.x,p.y)))lacher();return}const ouverte_=!!roue,av=choisie;lacher();
  if(m){if(m!==av){choisie=m;panneau()}return}if(ouverte_)return;
  if(aPlaces()){const q=placeA(p.x,p.y,34);if(q){if(!placePrise(q)){pointRoue={x:q.x,y:q.y};appris('ronds');S.pelle();return panneau()}}else if(!arsenal().some(id=>!surPlace(id)&&!refusLieu(id,p.x,p.y)))return void dit('Bâtis sur la terre tassée.')}
  const r=arsenal().map(id=>refusLieu(id,p.x,p.y));if(r.every(Boolean))return void dit(r[0]);pointRoue={x:p.x,y:p.y};panneau()}
// Les cartes pouvoir : un rond par carte, au-dessus de l'artillerie. On ne les reconstruit que si la liste change.
let cartesCle='';
function majCartesP(){const l=cartesP(),z=$('cartesP'),k=l.join();if(k!==cartesCle){cartesCle=k;z.replaceChildren(...l.map(id=>{const b=elem('button','rond carteP');b.dataset.id=id;b.setAttribute('aria-label',BONUS[id].nom);const c=icone(BONUS[id].ic,1,BONUS[id].i||0);c.style.transform='scale('+Math.min(1.5,38/Math.max(c.width,c.height)).toFixed(2)+')';b.append(c,elem('span','reste_'));return appui(b,()=>activer(id))}))}
  for(const b of z.children){const id=b.dataset.id,t=attentes[id]||0,x=t>0?''+Math.ceil(t):'',e=b.lastChild;if(e.textContent!==x)e.textContent=x;b.style.setProperty('--reste',Math.round(t/BONUS[id].p.attente*100)+'%');b.classList.toggle('pret',phase==='vague'&&t<=0);b.classList.toggle('actif',zone===id)}}
function activer(id){if(etat!=='jeu'||pause||!id)return;S.init();if(zone===id)return lacher();if(!dit(refusCarte(id)))return;if(!BONUS[id].p.zone){dit(jouerCarte(id));return}lacher();outil='artillerie';zone=id;if(mode==='manette')viserFantome(curseur.x,curseur.y);panneau();majNec=true}
function lancerPouvoir(){if(etat!=='jeu'||pause||!hero)return;S.init();if(dit(pouvoir())){lacher();bandeau_(hero.id)}}
function vagueSuivante(){if(etat!=='jeu'||pause||phase!=='prep'||GESTES.includes(tuto()))return;S.init();lacher();vuA.libre=0;lancerVague()}
const changerVitesse=()=>{vitesse=vitesse===1?2:vitesse===2?3:1;majNec=true};
/* ---------- le tuto : la première mission entière, pensée pour un enfant de six ans ---------- */
// Une idée à la fois : on montre l'ennemi et la tranchée, puis une main guide chaque geste. L'étape se déduit de la partie, jamais d'un compteur.
let cible=null,film=null,camBut=null,arret=false,vuA={},lu='';
const enTuto=()=>!vus.tuto&&enCours&&lecon()&&etat==='jeu';
const GESTES=['film','ici','choisir','valider','obus1','obus2'];   // ceux qui attendent un geste précis
const groupe=()=>{const l=ennemis.filter(e=>!e.mort&&e.y>330);if(l.length<5)return null;let v=[];for(const a of l){const w=l.filter(e=>Math.hypot(e.x-a.x,e.y-a.y)<48);if(w.length>v.length)v=w}return v.length>2?{x:v.reduce((a,e)=>a+e.x,0)/v.length,y:v.reduce((a,e)=>a+e.y,0)/v.length+8}:null};   // là où ils sont le plus serrés
const brefs=(k,d)=>{if(vus[k])return false;if(vuA[k]===undefined||vuA[k]>T)vuA[k]=T;if(T-vuA[k]>d){vus[k]=1;pref();return false}return true};   // un message qui passe une seule fois
function tuto(){
  if(!enTuto()||pause)return '';if(film)return 'film';
  if(phase==='prep'){
    if((vague===0&&defs.length<2||vague===1&&defs.length<3||vague===2&&defs.length<4)&&(argent>=DEFENSES.tirailleurs.prix||outil))return outil?'valider':pointRoue?'choisir':'ici';
    return roue||outil?'':'pret'}
  if((charge||vuA.l_charge)&&brefs('l_charge',8))return 'charge';
  if(acces('artillerie')&&!vus.obus){if(outil==='artillerie')return 'obus2';if(tirsPrets<=0&&groupe())return 'obus1'}
  if(vague===1&&!vuA.libre&&!stats.tues&&(tVague<4||ennemis[0]&&defs[0]&&ennemis[0].y<defs[0].y-210))return 'voila';if(moral<moralMax&&brefs('coeur',7))return 'coeur';if(vague===1&&stats.tues>1&&brefs('sous',7))return 'sous';return vague===1&&stats.tues<2?'regarde':''}
// [image, phrase au doigt, à la souris, à la manette] : une phrase courte, un seul verbe d'action
const DITS={
 eux:['de_marche','Eux, ils attaquent !'],
 route:['i_vague','Ils suivent les flèches rouges.'],
 chez:['drapeau','Ta tranchée est ici. Personne ne doit y entrer !'],
 ici0:['fr_marche','Pose des soldats. Touche ici.','Pose des soldats. Clique ici.','Pose des soldats. Appuie sur A.'],
 ici1:['fr_marche','Bravo ! Encore des soldats, ici.'],
 ici2:['fr_marche','Ils reviennent, plus nombreux. Ajoute des soldats ici.'],
 choisir:['fr_marche','Choisis les soldats.'],
 valider:['fr_marche','Touche le bouton rouge.','Clique le bouton rouge.','Appuie sur A.'],
 pret:['i_vague','C’est prêt ! Appuie sur le bouton rouge.','C’est prêt ! Clique le bouton rouge.','C’est prêt ! Appuie sur Y.'],
 plus:['caisse','Tu as des caisses. Pose encore des soldats, puis appuie sur Prêt !','Tu as des caisses. Pose encore des soldats, puis clique Prêt !','Tu as des caisses. Pose encore des soldats, puis appuie sur Y.'],
 voila:['de_marche','Les voilà !'],
 regarde:['fr_tir','Tes soldats tirent tout seuls. Regarde !'],
 sous:['caisse','Un ennemi arrêté te donne des caisses. Elles servent à construire.'],
 coeur:['i_vie','Aïe, un ennemi est entré. Quand tu n’as plus de cœur, c’est perdu.'],
 tourelle:['tourelle_','La tourelle du fort est prête, une seule fois. Touche la bulle rouge !','La tourelle du fort est prête, une seule fois. Clique la bulle rouge !','La tourelle du fort est prête, une seule fois. Croix droite !'],
 avalanche:['ic_flocon','La neige peut tomber une seule fois. Attends qu’ils passent dessous. Touche la bulle rouge.','La neige peut tomber une seule fois. Attends qu’ils passent dessous. Clique la bulle rouge.','La neige peut tomber une seule fois. Attends qu’ils passent dessous. Croix droite.'],
 ecluse:['ic_vague','Ouvre l’écluse, une seule fois. L’eau les emporte ! Touche la bulle rouge.','Ouvre l’écluse, une seule fois. L’eau les emporte ! Clique la bulle rouge.','Ouvre l’écluse, une seule fois. L’eau les emporte ! Croix droite.'],
 meules:['v_ic_meules','Mets le feu aux meules de foin, une seule fois. Touche la bulle rouge !','Mets le feu aux meules de foin, une seule fois. Clique la bulle rouge !','Mets le feu aux meules de foin, une seule fois. Croix droite !'],
 tunnel:['v_ic_tunnel','Ils creusent sous la terre ! Fais sauter leur tunnel. Touche la bulle rouge !','Ils creusent sous la terre ! Fais sauter leur tunnel. Clique la bulle rouge !','Ils creusent sous la terre ! Fais sauter leur tunnel. Croix droite !'],
 rochers:['v_ic_rochers','Fais tomber les rochers sur eux, une seule fois. Touche la bulle rouge !','Fais tomber les rochers sur eux, une seule fois. Clique la bulle rouge !','Fais tomber les rochers sur eux, une seule fois. Croix droite !'],
 camion:['v_ic_camion','Un camion plein de dynamite ! Lance-le sur eux, une seule fois. Touche la bulle rouge !','Un camion plein de dynamite ! Lance-le sur eux, une seule fois. Clique la bulle rouge !','Un camion plein de dynamite ! Lance-le sur eux, une seule fois. Croix droite !'],
 mine:['v_ic_mine','La grosse mine est prête. Attends qu’ils marchent dessus. Touche la bulle rouge !','La grosse mine est prête. Attends qu’ils marchent dessus. Clique la bulle rouge !','La grosse mine est prête. Attends qu’ils marchent dessus. Croix droite !'],
 rafales:['v_ic_rafales','Le vent peut pousser le feu sur eux, une seule fois. Touche la bulle rouge !','Le vent peut pousser le feu sur eux, une seule fois. Clique la bulle rouge !','Le vent peut pousser le feu sur eux, une seule fois. Croix droite !'],
 fusees:['v_ic_fusees','On ne voit rien ! Lance les fusées, une seule fois. Touche la bulle rouge !','On ne voit rien ! Lance les fusées, une seule fois. Clique la bulle rouge !','On ne voit rien ! Lance les fusées, une seule fois. Croix droite !'],
 boue:['v_ic_boue','Le canon s’enfonce ! Touche la bulle rouge, encore et encore !','Le canon s’enfonce ! Clique la bulle rouge, encore et encore !','Le canon s’enfonce ! Croix droite, encore et encore !'],
 maree:['ic_vague','La mer monte ! Elle emporte les soldats, une seule fois. Touche la bulle rouge !','La mer monte ! Elle emporte les soldats, une seule fois. Clique la bulle rouge !','La mer monte ! Elle emporte les soldats, une seule fois. Croix droite !'],
 foudre:['v_ic_foudre','L’orage gronde ! La foudre tombe sur eux, une seule fois. Touche la bulle rouge !','L’orage gronde ! La foudre tombe sur eux, une seule fois. Clique la bulle rouge !','L’orage gronde ! La foudre tombe sur eux, une seule fois. Croix droite !'],
 traineau:['v_ic_traineau','Le Père Noël arrive ! Il passe une seule fois. Touche la bulle rouge !','Le Père Noël arrive ! Il passe une seule fois. Clique la bulle rouge !','Le Père Noël arrive ! Il passe une seule fois. Croix droite !'],
 coulee:['v_ic_coulee','Verse le métal brûlant sur les robots, une seule fois. Touche la bulle rouge !','Verse le métal brûlant sur les robots, une seule fois. Clique la bulle rouge !','Verse le métal brûlant sur les robots, une seule fois. Croix droite !'],
 pont:['i_pont','Le pont est cassé ! Attention, l’ennemi va le reconstruire.'],
 charge:['i_vie','Plus que 8 cœurs ! Tes hommes chargent et repoussent l’ennemi. Une seule fois par mission.'],
 obus1:['i_barrage','Ils sont trop nombreux ! Touche les obus.','Ils sont trop nombreux ! Clique les obus.','Ils sont trop nombreux ! Appuie sur la croix, en bas.'],
 comps0:['i_etoile','Tu as gagné des étoiles ! Touche ici.','Tu as gagné des étoiles ! Clique ici.','Tu as gagné des étoiles ! Va sur Compétences.'],
 comps1:['i_etoile','Choisis ce que tes hommes vont apprendre.'],
 comps2:['i_etoile','Touche Apprendre !','Clique Apprendre !','Appuie sur A !'],
 heros1:['Voici ton héros. Touche-le.','Voici ton héros. Clique-le.','Voici ton héros. Vise-le et appuie sur A.'],
 heros2:['i_ordre','Touche §','Clique §','Choisis Envoyer, puis vise §'],
 pouvoir:['Son pouvoir est prêt. Touche son portrait !','Son pouvoir est prêt. Clique son portrait !','Son pouvoir est prêt. Appuie sur le stick droit !'],
 gaz:['e_gazier','Casse la bouteille avant qu’il l’ouvre !'],
 vent:['manche_air','La manche rouge montre où part le gaz.'],
 monter1:['k_niveau','Une flèche verte ? Touche cette défense.','Une flèche verte ? Clique cette défense.','Une flèche verte ? Vise cette défense et appuie sur A.'],
 monter2:['k_niveau','Touche la flèche : elle apprend quelque chose de nouveau.','Clique la flèche : elle apprend quelque chose de nouveau.','Choisis la flèche : elle apprend quelque chose de nouveau.'],
 carte1:['Tu as un pouvoir : §. Touche-le !','Tu as un pouvoir : §. Clique-le !','Tu as un pouvoir : §. Croix gauche ou droite !'],
 colis:['colis','Une caisse bonus ! Touche‑la avant qu’elle disparaisse.','Une caisse bonus ! Clique‑la avant qu’elle disparaisse.','Une caisse bonus ! Vise‑la et appuie sur A.'],
 carte2:['Touche les ennemis.','Clique les ennemis.','Vise les ennemis et appuie sur A.'],
 ronds:['i_pelle','Touche la terre pour bâtir.','Clique la terre pour bâtir.','Vise la terre et appuie sur A.'],
 neige:['bonhomme','Ici, on se bat à coups de boules de neige !'],
 fours:['fourneau','Les fourneaux fabriquent les robots. Fais-les sauter !'],
 obus2:['i_barrage','Touche les ennemis.','Clique les ennemis.','Appuie sur A.']
};
const chemin=()=>{const q=prochaine[0]||{x:.5},o=depart(q);return trajet(o.x,o.y,champDe(q))};
function chercher(id,X,Y,d){for(let r=d;r<130;r+=6)for(let a=0;a<6.2;a+=.5){const x=X+Math.cos(a)*r,y=Y+Math.sin(a)*r;if(x>X0+50&&x<X1-50&&y<YF-50&&!refusLieu(id,x,y))return{x,y}}return null}
function viserTuto(e){                           // le prochain endroit à toucher : près du chemin, là où l'on voit
  const t=chemin(),y0=[700,700,650,610][defs.length]||650;let k=0;for(let i=1;i<t.length;i+=2)if(Math.abs(t[i]-y0)<Math.abs(t[k+1]-y0))k=i-1;const X=t[k],Y=t[k+1];
  cible=chercher('tirailleurs',X+(defs.length%2?-34:34),Y,0);if(!cible)cible=chercher('tirailleurs',W/2,700,0)||{x:W/2,y:700};if(aPlaces()){const p=placeA(cible.x,cible.y,40);if(p)cible={x:p.x,y:p.y}}cible.e=e+defs.length;camBut={x:cible.x,y:cible.y-60};if(mode==='manette')curseur={x:cible.x,y:cible.y}}
function lancerFilm(){const t=chemin();film={t:T,p:t};figurants=[[-16,54],[0,66],[15,52],[6,84],[-9,88]].map(([a,b])=>({x:clamp(t[0]+a,X0+20,X1-20),y:b}));centrer(t[0],70)}
function filmer(){                               // trois plans : l'ennemi, sa route, la tranchée. Toucher l'écran passe au suivant.
  const s=T-film.t,p=film.p;if(s>11){film=null;figurants=[];return 'chez'}
  if(s<3.4){camBut={x:p[0],y:80};return 'eux'}if(s<7){const i=Math.min(p.length-2,((s-3.4)/3.4*p.length/2|0)*2);camBut={x:p[i],y:p[i+1]};return 'route'}camBut={x:W/2,y:YF-70};return 'chez'}
const planSuivant=()=>{const s=T-film.t;film.t=T-(s<3.4?3.4:s<7?7:12)};
const lire=t=>{if(vus.voix)parler(t)};
// Le haut-parleur : un toucher allume la lecture et lit ce qui est affiché, un autre l'éteint. Absent si le téléphone n'a pas de voix française
function hautParleur(f){if(!voixFr())return '';const b=document.createElement('button');b.className='tVoix'+(vus.voix?'':' non');b.setAttribute('aria-label','Lire à voix haute');b.innerHTML='<svg viewBox="0 0 30 26" width="30" aria-hidden="true"><path d="M3 9h6l7-6v20l-7-6H3z" fill="currentColor"/><path d="M20 8q4 5 0 10M24 4q7 9 0 18" fill="none" stroke="currentColor" stroke-width="3"/></svg>';b.onclick=e=>{e.stopPropagation();vus.voix=vus.voix?0:1;pref();vus.voix?parler(f()):speechSynthesis.cancel();for(const q of document.querySelectorAll('.tVoix'))q.classList.toggle('non',!vus.voix)};return b}
// Lire à voix haute, pour qui ne sait pas encore lire : la voix française du téléphone, seulement si on la demande
const voixFr=()=>{try{return speechSynthesis.getVoices().find(v=>/^fr/i.test(v.lang))}catch(e){return null}};
function parler(t){try{const v=voixFr();speechSynthesis.cancel();if(!v||!son)return;const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=.95;u.volume=volumes.effets;speechSynthesis.speak(u)}catch(e){}}
let messageTuto='',leconA='';
// Après la première mission, chaque nouveauté a sa leçon, une seule fois, le jour où elle sert vraiment. Rend [étape, clé].
const appris=k=>{if(!vus['l_'+k]){vus['l_'+k]=1;pref()}};
function nouvelleLecon(){
  if(!vus.l_comps&&document.querySelector('#carte.vu,#arbre.vu')){const e=document.querySelector('.ecran.vu')?.id;if((e==='carte'&&!$('versArbre').hidden||e==='arbre')&&prenable())return e==='carte'?'comps0':vuA.comp&&!refusComp(compSel,campagne.comps,campagne.etoiles)?'comps2':'comps1'}
  if(etat!=='jeu'||pause||enTuto()||!enCours||document.querySelector('.ecran.vu')||!gagneesDe(campagne.etoiles))return '';const prep=phase==='prep',h=leHeros(),v=k=>!vus['l_'+k];
  if(mission.neige&&brefs('l_neige',9))return 'neige';if(mission.usine&&brefs('l_fours',10))return 'fours';
  if(prep){
    if(aPlaces()&&v('ronds')&&!outil&&!roue)return 'ronds';if(aPlaces()&&v('ronds'))return '';
    if(h&&v('heros')){if(vuA.hx===undefined){vuA.hx=h.ox;vuA.hy=h.oy}if(h.ox!==vuA.hx||h.oy!==vuA.hy)appris('heros');else return choisie===h||outil==='ordre'?'heros2':'heros1'}
    if(v('niveau2')&&vague>0){const d=choisie&&suite(choisie)&&choisie.niv===0?choisie:defs.find(d=>d.niv===0&&suite(d)&&suite(d)<=argent);if(vus.monter)appris('niveau2');else if(d&&!(roue&&!choisie))return choisie===d?'monter2':'monter1'}
    return ''}
  if((charge||vuA.l_charge)&&brefs('l_charge',8))return 'charge';if((ponts.some(p=>!p.vif)||vuA.l_pont)&&brefs('l_pont',8))return 'pont';
  if(colis.length&&v('colis')&&colis[0].t>.7&&!colis[0].pris)return 'colis';
  if(ennemis.some(e=>e.ouvre>0&&!e.vide)&&brefs('l_gaz',8))return 'gaz';if(gazs.length&&brefs('l_vent',8))return 'vent';
  if(ennemis.length<4&&!zone)return '';
  if(evc&&v(evc.n)&&(!refusEv()||evc.n==='boue'&&evc.t>=0&&evc.coups<TRACTIONS))return evc.n;
  if(hero&&v('pouvoir')){if(hero.t>0)appris('pouvoir');else if(!refusPouvoir()&&(hero.id!=='capitaine'||ennemis.some(e=>e.y>420)))return 'pouvoir'}
  for(const id of cartesP())if(v(id)){if(attentes[id]>0)appris(id);else if(zone===id)return groupe()?'carte2':'';else if(!refusCarte(id)&&groupe()&&(id!=='genie'||defs.some(d=>d.pv<st(d).pv*.7)))return 'carte1'}
  return ''}
const cleLecon=e=>e.startsWith('comps')?'comps':e.startsWith('heros')?'heros':e.startsWith('monter')?'niveau2':e.startsWith('carte')?zone||cartesP().find(k=>!vus['l_'+k]):e;
function guider(){
  const z=$('tuto'),nl=nouvelleLecon();if(!enTuto()&&!nl){leconA='';if(!z.hidden){z.hidden=true;scene.classList.remove('apprend','apprend1');arret=false;figurants=[];film=null;camBut=null}return}
  let e=nl||tuto();leconA=nl;z.classList.toggle('menus',e.startsWith('comps'));arret=['obus1','obus2','pouvoir','colis','carte1','carte2'].includes(e);z.hidden=!e;scene.classList.toggle('apprend',GESTES.includes(e));scene.classList.toggle('apprend1',GESTES.includes(e)&&!e.startsWith('obus'));
  if(camBut&&!pause){const x=HT-1-camBut.y-vw/2-cam.x,y=camBut.x-vh/2-cam.y;cam.x+=x*.09;cam.y+=y*.09;borner();if(Math.abs(x)+Math.abs(y)<3)camBut=null}
  if(!e){messageTuto='';return}
  if(e==='valider'&&outil!=='tirailleurs'){lacher();return}
  if(e==='ici'){if(!cible||cible.e!==e+defs.length)viserTuto(e)}
  let m=e==='film'?filmer():e;if(e==='ici')m='ici'+Math.min(2,defs.length);if(e==='pret'&&vague>2&&argent>=90)m='plus';if(e==='voila'){const q=ennemis[0];if(q)camBut={x:q.x,y:Math.min(q.y+70,defs[0]?defs[0].y-80:600)}}
  if(e==='obus1'&&(vuA.o===undefined||vuA.o!==vague)){vuA.o=vague;const q=groupe();if(q)camBut=q}
  const[w,h]=tailleScene(),centre=b=>{const r=b.getBoundingClientRect();return debout_?[r.top+r.height/2,innerWidth-r.left-r.width/2]:[r.left+r.width/2,r.top+r.height/2]};
  if(e==='carte2'&&vuA.cz!==zone){vuA.cz=zone;const q=groupe();if(q){camBut=q;if(mode==='manette')viserFantome(q.x,q.y)}}
  let X=0,Y=0,R=0,RY=0,main=mode!=='manette';const bout=id=>roue&&roue.l.find(i=>i.id===id);
  if(e==='ici'){[X,Y]=ecranDe(cible);R=62}
  else if(e==='choisir'){const b=bout('tirailleurs');if(!b){lacher();return}[X,Y]=centre(b.b);R=42}
  else if(e==='valider'){const b=roue&&roue.l[0];if(b){[X,Y]=centre(b.b);R=42}else{[X,Y]=ecranDe(fantome||cible);R=60}}
  else if(e==='pret'){[X,Y]=centre($('vague'));R=vague===0?52:0}
  else if(e==='obus1'){[X,Y]=centre($('barrage'));R=52}
  else if(e==='obus2'){const q=groupe()||{x:W/2,y:600};[X,Y]=ecranDe(q);R=ARTILLERIE.rayon*ech+8}
  else if(e==='heros1'){[X,Y]=ecranDe(leHeros());R=46;if(vuA.cam!==1){vuA.cam=1;camBut={x:leHeros().ox,y:leHeros().oy-60}}}
  else if(e==='heros2'){const d=leHeros();if(!vuA.but)vuA.but=(()=>{const l=135/ech;for(let k=0;k<40;k++){const a=(k%2?1:-1)*(k>>1)*.13,x=d.ox+Math.sin(a)*l,y=d.oy-Math.cos(a)*l;if(x>X0+20&&x<X1-20&&!defs.some(q=>q!==d&&dst(q,{x,y})<34)&&!refusOrdre(d.id,x,y,d))return{x,y}}return{x:d.ox,y:d.oy-l}})();[X,Y]=ecranDe(vuA.but);R=40}
  else if(e.startsWith('comps')){const b=e==='comps0'?$('versArbre'):e==='comps2'?$('aOk'):document.querySelector('.comp[data-id="'+prenable()+'"]');if(b){[X,Y]=centre(b);const r=b.getBoundingClientRect(),[l,h_]=debout_?[r.height,r.width]:[r.width,r.height];R=l*(e==='comps1'?.66:.6);RY=e==='comps1'?R:h_*.92}}
  else if(e==='ronds'){if(!vuA.rond){const t=trajetDe(prochaine[0]||{x:.5});let b=null,q=1e9;for(const p of voies.places)for(let i=0;i<t.length;i+=4){const l=Math.hypot(t[i]-p.x,t[i+1]-p.y)+Math.abs(p.y-640)*.2;if(l<q&&!placePrise(p)){q=l;b=p}}vuA.rond=b;camBut={x:b.x,y:b.y-60};if(mode==='manette')curseur={x:b.x,y:b.y}}[X,Y]=ecranDe(vuA.rond);R=44}
  else if(e==='fours'){const f=fours[1];[X,Y]=ecranDe(f);Y-=30;R=70;main=false;if(vuA.cf!==1){vuA.cf=1;camBut={x:f.x,y:f.y+90}}}
  else if(e==='monter1'){const d=defs.find(d=>d.niv===0&&suite(d)&&suite(d)<=argent);if(vuA.mt!==d){vuA.mt=d;camBut={x:d.x,y:d.y-40}}[X,Y]=ecranDe(d);R=46}
  else if(e==='monter2'){const b=roue&&roue.l.find(i=>i.niv===1);if(b){[X,Y]=centre(b.b);R=42}else main=false}
  else if(e==='pouvoir'){[X,Y]=centre($('heros'));R=52}
  else if(e==='colis'){const c=colis[0];if(vuA.cc!==c){vuA.cc=c;camBut={x:c.x,y:c.y};if(mode==='manette')curseur={x:c.x,y:c.y}}[X,Y]=ecranDe(c);R=44}
  else if(e==='carte1'){const b=[...$('cartesP').children].find(b=>b.dataset.id===cleLecon(e));if(b){[X,Y]=centre(b);R=44}}
  else if(e==='carte2'){const q=groupe()||{x:W/2,y:600};[X,Y]=ecranDe(q);R=BONUS[zone].p.zone*ech*.7}
  else if(e==='sous'||e==='coeur'||e==='charge'){[X,Y]=centre($(e==='sous'?'icA':'icM'));main=false}
  else main=false;
  const r=$('tRond');r.hidden=!R;{const z=$('tuto');z.classList.toggle('voile',!!R);z.style.setProperty('--tx',X+'px');z.style.setProperty('--ty',Y+'px');z.style.setProperty('--tr',R+'px');z.style.setProperty('--try',(RY||R)+'px')}r.style.left=X+'px';r.style.top=Y+'px';r.style.width=R*2+'px';r.style.height=(RY||R)*2+'px';
  const t=$('tMain');t.toggleAttribute('hidden',!main);const bas=Y+80>h;t.classList.toggle('dessus',bas);t.style.left=X+(bas?-22:14)+'px';t.style.top=Y+(bas?-100:10)+'px';
  const cp=e.startsWith('carte')?BONUS[cleLecon(e)]:null,d=$('tDit'),l=e==='pouvoir'||e==='heros1'?['p_'+hero.id,...DITS[m]]:cp?[cp.ic,...DITS[m].map(t=>t.replace('§',cp.nom.toLowerCase()))]:m==='heros2'?DITS[m].map(t=>t.replace('§',HEROS[hero.id].place)):DITS[m],phrase=l[mode==='tactile'?1:mode==='clavier'?2:3]||l[1];
  if(messageTuto!==m+mode+phrase){messageTuto=m+mode+phrase;const f=F[l[0]][0],k=Math.min(3,58/Math.max(f[2],f[3])),ic=elem('span','tIm');ic.append(icone(l[0],k,l[0]==='de_marche'?16:cp&&cp.i||0));const b=[ic,elem('span','',phrase)];if(voixFr()){const v=bouton('',()=>{vus.voix=vus.voix?0:1;pref();vus.voix?parler(phrase):speechSynthesis.cancel();v.classList.toggle('non',!vus.voix)},'tVoix',!vus.voix);v.setAttribute('aria-label','Lire à voix haute');v.innerHTML='<svg viewBox="0 0 30 26" width="30" aria-hidden="true"><path d="M3 9h6l7-6v20l-7-6H3z" fill="currentColor"/><path d="M20 8q4 5 0 10M24 4q7 9 0 18" fill="none" stroke="currentColor" stroke-width="3"/></svg>';b.push(v)}d.replaceChildren(...b);if(vus.voix)parler(phrase)}
  // la bulle se tient loin du doigt : en haut, ou en bas quand le geste est en haut
  const a=d.offsetHeight,haut=e==='film'?h-a-26:e==='sous'||e==='coeur'||e==='charge'?74:Y&&Y-(RY||R)-a-20<62&&Y<h*.62?Math.min(h-a-14,Y+Math.max(RY||R,60)+(e==='valider'||e==='choisir'?52:26)):68,L=d.offsetWidth,cote=e==='film'||!X?w/2-L/2:e==='sous'||e==='coeur'||e==='charge'?24:X-L/2;
  d.style.left=clamp(cote,14,w-L-14)+'px';d.style.top=clamp(haut,62,h-a-12)+'px'}
// Quitter tout le tuto demande un appui long : un enfant qui touche partout le coupait sans le vouloir. Une leçon isolée se passe d'un toucher
let tenuP=0;{const b=$('tPasser'),fin=()=>{if(tenuP){b.textContent='Reste appuyé';setTimeout(()=>b.textContent='Passer',1800)}clearTimeout(tenuP);tenuP=0;b.classList.remove('tenu')};b.addEventListener('pointerdown',()=>{if(leconA)return;fin();b.classList.add('tenu');tenuP=setTimeout(()=>{tenuP=0;fin();passerTuto()},900)});for(const t of['pointerup','pointerleave','pointercancel'])b.addEventListener(t,fin);b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if(e.key==='Enter'&&!leconA)passerTuto()})}
function passerTuto(){vus.tuto=vus.passe=1;try{speechSynthesis.cancel()}catch(e){}pref();lacher();arret=false}
appui($('tPasser'),()=>{if(leconA){appris(cleLecon(leconA));leconA='';lacher();arret=false;majNec=true;return}if(mode==='manette')passerTuto()});
/* ---------- nouvelles défenses ---------- */
function carteNeuf(l){                           // une carte pour un ou deux déblocages
  const z=elem('div','neuf'+(l.length>1?' deux':''));z.append(elem('div','surtitre',l.length>1?'Nouveautés':DEFENSES[l[0].id]?(DEFENSES[l[0].id].mobile?'Nouvelle unité mobile':'Nouvelle défense'):'Nouveauté'));
  for(const d of l){const f=DEFENSES[d.id],r=elem('div','ligne'),v=elem('div','vitrine');v.append(fondCarte(l.length>1?44:150,l.length>1?44:50,CIELS.bonus),f?portrait(d.id,0):icone(d.ic,2,d.i||0));const m=elem('div','mot');m.append(elem('b','',d.nom||f.nom),elem('span','',d.txt||f.txt));r.append(v,m);z.append(r)}return z}
// Les grandes cartes : une nouveauté à la fois, presque tout l'écran, avec sa scène (js/demos.js). apres : où l'on va ensuite
let decouvL=[],decouvF=null;
const ficheNeuf=d=>{const f=DEFENSES[d.id],h=HEROS[d.id];return{cle:d.demo||d.id,qui:h?'Nouveau héros':f?(f.mobile?'Nouvelle unité mobile':f.trait?'Nouveau piège':'Nouvelle défense'):'Nouveauté',nom:d.nom||f.nom,txt:d.txt||f.txt,geste:h?h.phrase:d.geste||''}};
function decouvrir(l,apres){decouvL=l.map(ficheNeuf).filter(d=>DEMOS[d.cle]);decouvF=apres;if(!decouvL.length)return apres();decouvL.n=0;montrer('decouv');carteDecouv()}
function carteDecouv(){const l=decouvL,d=l[l.n],z=document.querySelector('.dcadre'),dits=d.nom+'. '+d.txt+' '+d.geste;texte('dQ',d.qui);texte('dN',d.nom);texte('dT',d.txt);texte('dG',d.geste);$('dP').replaceChildren(...(l.length>1?l.map((_,i)=>elem('i',i===l.n?'ici':'')):[]));$('dP').setAttribute('aria-label',(l.n+1)+' sur '+l.length);texte('dS',l.n<l.length-1?'Suivant':'C’est parti');$('dS').disabled=false;z.querySelector('.tVoix')?.remove();const v=hautParleur(()=>dits);if(v)z.append(v);
  $('dD').setAttribute('aria-label',d.nom+' en action');monterDemo($('dD'),d.cle);z.classList.remove('entre');void z.offsetWidth;z.classList.add('entre');S.elan();lire(dits);setTimeout(viserMenu,30)}
$('dS').onclick=()=>{S.init();if(decouvL.n<decouvL.length-1){decouvL.n++;carteDecouv()}else{const f=decouvF;decouvF=null;if(f)f()}};
ui.neuf=l=>{if(enTuto())return;if(l.every(d=>DEMOS[d.demo||d.id])){lacher();pause=true;return decouvrir(l,()=>$('neufF').onclick())}lacher();pause=true;const z=carteNeuf(l),dits=l.map(d=>(d.nom||DEFENSES[d.id].nom)+'. '+(d.txt||DEFENSES[d.id].txt)).join(' ');z.append(hautParleur(()=>dits));$('neufC').replaceChildren(z);montrer('neuf');lire(dits);S.prend()};
$('neufF').onclick=()=>{pause=false;dernier=0;majNec=true;montrer('')};
/* ---------- doigts et souris sur le terrain ---------- */
const pts=new Map();let geste=null;
cv.addEventListener('pointerdown',e=>{S.init();if(e.pointerType==='touch')changerMode('tactile');else changerMode('clavier');if(etat!=='jeu'||pause)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(!$('detail').hidden){$('detail').hidden=true;if(e.pointerType==='touch')return}
  if(film){planSuivant();return}if(tuto()==='valider'&&fixe)return;camBut=null;vuA.libre=1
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
  if(geste.t==='trait'){if(!outil){geste=null;return}semer(geste.p,p);geste.p=p;return}if(geste.t==='porte'){geste.bouge+=Math.hypot(dx,dy);if(!geste.sur||geste.bouge>7)viserFantome(p.x+geste.ox,p.y+geste.oy);return}
  geste.bouge+=Math.hypot(dx,dy);if(geste.bouge>9){geste.t='glisse'}if(geste.t==='glisse'||geste.bouge>9){cam.x-=dx/ech;cam.y-=dy/ech;borner()}});
for(const v of['pointerup','pointercancel'])cv.addEventListener(v,e=>{if(!pts.delete(e.pointerId))return;const q=geste;if(pts.size){geste=null;return}geste=null;if(!q||v!=='pointerup'||etat!=='jeu'||pause)return;
  if(e.pointerType==='touch')tAppui=horl();if(q.t!=='glisse'&&q.bouge<9&&prendreColis(versMonde(e.clientX,e.clientY)))return;if(q.t==='porte'){if(outil==='artillerie'||outil==='ordre'||q.sur&&q.bouge<8)valider();return}if(q.t==='tape'){const p=versMonde(e.clientX,e.clientY);if(outil){viserFantome(p.x,p.y);valider()}else toucherTerrain(p)}});
cv.addEventListener('wheel',e=>{e.preventDefault();if(etat==='jeu'){const p=versMonde(e.clientX,e.clientY);zoomer(e.deltaY<0?1:-1);const q=versMonde(e.clientX,e.clientY);cam.y+=p.x-q.x;cam.x-=p.y-q.y;borner()}},{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- clavier ---------- */
const K={};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;K[e.code]=1;if(e.repeat)return;S.init();if($('titre').classList.contains('vu')&&!/^(Tab|Escape|KeyF)$/.test(e.code)&&(lancerIntro()||passerIntro())){e.preventDefault();return}if($('attente').classList.contains('vu')){if(suiteAttente)suiteAttente();return}if(e.code==='KeyF'){pleinEcran();return}if(e.code==='Escape'){if(outil||roue)lacher();else basculerPause();return}
  if(etat!=='jeu'||pause)return;if(/^(Arrow|Space)/.test(e.code)){e.preventDefault()}
  if(/^(Digit|Numpad)[0-9]$/.test(e.code)){changerMode('clavier');const id=arsenal()[(+e.code.slice(-1)+9)%10];if(id)prendre(id)}
  else if(e.code==='Space')vagueSuivante();else if(e.code==='KeyE'&&choisie)monter(choisie,0);else if(e.code==='KeyR'&&choisie)monter(choisie,1);else if(e.code==='KeyG'&&choisie&&DEFENSES[choisie.id].mobile)commander(choisie);else if(e.code==='KeyX'&&choisie){if(!DEFENSES[choisie.id].heros)oter(choisie)}else if(e.code==='KeyB')prendre('artillerie');else if(e.code==='KeyJ')activer(cartesP()[0]);else if(e.code==='KeyK')activer(cartesP()[1]);else if(e.code==='KeyH')lancerPouvoir();else if(e.code==='KeyT')declencher();else if(e.code==='KeyV')changerVitesse();else if(e.code==='KeyP')basculerPause();else if(e.code==='Equal'||e.code==='NumpadAdd')zoomer(1);else if(e.code==='Minus'||e.code==='NumpadSubtract')zoomer(-1)});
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
  if($('attente').classList.contains('vu')){if(suiteAttente&&(vient(0)||vient(9)))suiteAttente();avantB=B;return}
  if(vient(9)||vient(8)){basculerPause();avantB=B;return}
  const menu=document.querySelector('.ecran.vu');
  if(menu){const x=(B[15]?1:0)-(B[14]?1:0)||(Math.abs(ax(0))>.55?Math.sign(ax(0)):0),y=(B[13]?1:0)-(B[12]?1:0)||(Math.abs(ax(1))>.55?Math.sign(ax(1)):0);if(!x&&!y)navT=0;else if(horl()>navT){navT=horl()+(navT?170:330);naviguer(x,y)}
    if(vient(0)){S.init();if(menu.id==='titre'&&(lancerIntro()||passerIntro())){avantB=B;return}const f=document.activeElement;if(f&&menu.contains(f))f.click();else viserMenu()}if(vient(1)){if(menu.id==='regl')retourReglages();else if(menu.id==='carte')titre();else if(menu.id==='arbre')ecranCarte();else if(menu.id==='aide')$('aideF').click();else if(menu.id==='neuf')$('neufF').click();else if(menu.id==='decouv')$('dS').click();else if(menu.id==='conf')$('confN').click();else if(menu.id==='diff')$('retDif').click();else if(menu.id==='places')titre()}avantB=B;return}
  if(etat==='jeu'&&!pause){
    const sx=ax(0),sy=ax(1),l=Math.hypot(sx,sy),R=roue&&!outil;if(R){if(l>.5){const a=Math.atan2(sy,sx);let b=0,q=-2;roue.l.forEach((it,i)=>{const c=Math.cos(it.a-a);if(c>q){q=c;b=i}});if(b!==roue.sel)nommer(b)}const s=(vient(15)||vient(5)?1:0)-(vient(14)||vient(4)?1:0);if(s)nommer((roue.sel+s+roue.l.length)%roue.l.length)}else if(l>.18){const v=(l-.18)/.82*(B[10]?420:230)*dt;curseur.y=clamp(curseur.y-sx/l*v,40,HT-6);curseur.x=clamp(curseur.x+sy/l*v,X0+4,X1-4)}
    const rx=ax(2),ry=ax(3);if(Math.hypot(rx,ry)>.2){cam.x+=rx*330*dt;cam.y+=ry*330*dt;borner();curseur.x=clamp(curseur.x,cam.y+HAUTBAR/ech+8,cam.y+vh-BASBAR/ech-8);curseur.y=clamp(curseur.y,HT-cam.x-vw+16,HT-cam.x-16)}
    else{const X=HT-1-curseur.y-cam.x,Y=curseur.x-cam.y,m=vw*.2;cam.x+=(X<m?X-m:X>vw-m?X-vw+m:0)*Math.min(1,dt*6);const h0=HAUTBAR/ech+24,h1=vh-BASBAR/ech-24;cam.y+=(Y<h0?Y-h0:Y>h1?Y-h1:0)*Math.min(1,dt*6);borner()}
    if(outil&&!R&&(l>.18||!fantome))viserFantome(curseur.x,curseur.y);
    if(!R&&(vient(4)||vient(5))){const l=arsenal(),i=l.indexOf(outil),s=vient(5)?1:-1;for(let k=1;k<=l.length;k++){const n=l[((i<0?(s>0?-1:0):i)+s*k+l.length*4)%l.length];if(argent>=DEFENSES[n].prix){prendre(n);break}}if(!outil)dit('Pas assez de caisses.')}
    if(film){if(vient(0)||vient(1))planSuivant();avantB=B;return}if(vient(0)){if(R){const b=roue.l[Math.max(0,roue.sel)].b;tAppui=-1e9;b.click()}else if(outil)valider();else toucherTerrain(curseur)}else if(B[0]&&outil&&DEFENSES[outil]&&DEFENSES[outil].trait&&!refus(outil,curseur.x,curseur.y))poser(outil,curseur.x,curseur.y);
    if(vient(1))lacher();if(vient(2)&&choisie&&!outil)monter(choisie,0);if(vient(3))vagueSuivante();if(vient(13))prendre('artillerie');if(vient(12))changerVitesse();if(vient(11))lancerPouvoir();if(phase==='vague'&&!R){if(vient(14))activer(cartesP()[0]);if(vient(15))evc?declencher():activer(cartesP()[1])}if(vient(14)&&!R&&phase==='prep')$('detail').hidden=!$('detail').hidden;if(vient(7))zoomer(1);if(vient(6))zoomer(-1)}
  avantB=B}
const boutonsMenu=()=>{const m=document.querySelector('.ecran.vu');return m?[...m.querySelectorAll('button,input,summary')].filter(b=>!b.hidden&&b.offsetParent!==null):[]};
function viserMenu(){if(mode!=='manette')return;const l=boutonsMenu();if(l.length&&!l.includes(document.activeElement))(l.find(b=>b.matches('.noeud.sel,.comp.sel'))||l.find(b=>b.matches('.gros'))||l[0]).focus({preventScroll:true})}
function naviguer(dx,dy){const l=boutonsMenu(),c=document.activeElement;if(!l.includes(c))return viserMenu();if(c.type==='range'&&dx){c.value=+c.value+dx*10;c.dispatchEvent(new Event('input'));return}
  const m=e=>{const r=e.getBoundingClientRect();return local(r.left+r.width/2,r.top+r.height/2)},[cx,cy]=m(c);let best=null,q=1e9;for(const e of l){if(e===c)continue;const[x,y]=m(e),a=(x-cx)*dx+(y-cy)*dy,o=Math.abs((x-cx)*dy)+Math.abs((y-cy)*dx);if(a<6)continue;const s=a+o*2.2;if(s<q){q=s;best=e}}if(best){best.focus();best.scrollIntoView({block:'nearest'})}}
/* ---------- écrans ---------- */
// L'affiche derrière les menus : on ne la repeint que si la scène ou la taille de l'écran change
let toileCle='',issueFin='';
function decorer(id){const sc=id==='titre'?'titre':id==='attente'?'mission':id==='fin'?issueFin:'';$('intro').hidden=!sc;if(sc==='titre')ouvrirIntro();else if(sc)ouvrirScene(sc,sc==='mission'?missionSel:mission.id,sc==='mission'?(campagne.hero&&HEROS[campagne.hero]?campagne.hero:''):hero?.id||'');else{intro.actif=false;S.taireG()}const c=$('toile'),m=id==='neuf'&&etat==='fini'?mission.id:/^(herosE|bonus|arbre)$/.test(id)?missionSel:'';c.hidden=!m;if(!m)return;
  const[w,h]=tailleScene(),l=clamp(Math.round(HA*w/h),150,340),qui=[],o={qui,issue:'',centre:.73},k=[m,l,qui,o.issue].join();if(k===toileCle)return;toileCle=k;affiche(c,m,l,o)}
const montrer=id=>{decorer(id);for(const e of document.querySelectorAll('.ecran'))e.classList.toggle('vu',e.id===id);scene.classList.toggle('encours',!id);if(id)setTimeout(viserMenu,30);if(id==='bonus'||id==='herosE')calibrer();if(id==='carte')fixerFiche()};
let enCours=false,avant='',missionSel=PREMIERE,compSel='tireurs';
const commencee=()=>enCours||Object.keys(campagne.etoiles).length>0||campagne.comps.length>0;
// L'essai : les quinze missions ouvertes, rien n'est enregistré, et la vraie campagne revient quand on repasse par le titre
let essai_=0;$('essai').hidden=location.hash!=='#toutes';   // bouton de travail : absent pour les joueurs, visible avec #toutes au bout de l'adresse
$('essai').onclick=()=>{S.init();essai_=1;enCours=false;vus={...vus,tuto:1,passe:1,obus:1,sous:1,coeur:1,monter:1};for(const h in HEROS)vus['h_'+h]=1;for(const k of['colis','heros','niveau2','pouvoir','comps','fumee','appui','ravitaille','genie'])vus['l_'+k]=1;campagne={etoiles:Object.fromEntries(Object.keys(MISSIONS).map(k=>[k,{e:2,v:6}])),comps:['tireurs'],bonus:{fumee:1,appui:1,seul:2,mines:2,colis:2,primes:2,soin:2,pivot:2,carre:1},graine:42,hero:'capitaine',heros:{capitaine:190},dif:'normal',lanternes:Object.fromEntries(Object.keys(LANTERNES).map(k=>[k,1]))};missionSel=PREMIERE;ecranCarte()};
function titre(){if(essai_){location.reload();return}etat=etat==='jeu'?'jeu':'titre';pause=true;const l=commencee(),autres_=l||[1,2,3].some(n=>n!==place&&entamee(lirePlace(n)));$('continuer').hidden=!l;$('nouvelle').className=l?'sec':'gros';texte('nouvelle',autres_?'Parties':'Nouvelle campagne');$('nouvelle').onclick=()=>{S.init();if(autres_)voirPlaces();else{placeVisee=place;choisirDif()}};montrer('titre')}
/* ---------- les trois parties ---------- */
const entamee=p=>!!p&&(Object.keys(p.campagne.etoiles).length>0||p.campagne.comps.length>0);
// Une carte par partie : le portrait du héros choisi, les étoiles, la difficulté. Pas de nom à taper : un enfant de six ans reconnaît son numéro et son héros.
async function voirPlaces(){const L=[];for(let n=1;n<=PLACES;n++){const ici=n===place,p=ici?{campagne}:lirePlace(n),b=ici?enCours:!!await lirePartie(n),q=entamee(p)||b,c=elem('div','place_'),B=elem('button',q?'email carteP_':'email carteP_ vide_');B.dataset.place=n;c.append(B);B.append(elem('b','num_',n));
    if(q){const k=p.campagne,m=Object.values(k.etoiles).filter(e=>e.e).length,e=elem('span','etoiles_');e.append(elem('b','',totalEtoiles(k.etoiles)),icone('i_etoile',.9));B.append(icone('p_'+(k.hero&&CADRES['p_'+k.hero]?k.hero:'capitaine'),1.9),e,elem('span','',m>1?m+' missions gagnées':m?'Une mission gagnée':'Première bataille'),elem('span','dif_',DIFFICULTES[k.dif||'normal'].nom));
      B.setAttribute('aria-label','Partie '+n);const x=elem('button','discret','Effacer');x.onclick=()=>demander('La partie '+n+' et ses étoiles seront effacées. Effacer ?','Effacer la partie '+n,()=>viderPlace(n),voirPlaces,'La garder');c.append(x)}
    else B.append(elem('i','plus_','+'),elem('span','','Nouvelle partie'));
    if(ici&&q)c.classList.add('ici_');B.onclick=()=>{S.init();S.prend();if(q)ouvrirPlace(n);else{placeVisee=n;choisirDif()}};L.push(c)}
  $('plL').replaceChildren(...L);montrer('places')}
const campagneNeuve=k=>({etoiles:{},comps:[],bonus:{},graine:Date.now()>>>0,dif:k});
function quitterPlace(){enCours=false;etat='titre';missionSel=PREMIERE;lacher();aVoir=[]}
async function viderPlace(n){await ranger(null,n);if(n===place){quitterPlace();campagne=campagneNeuve('normal');vus=vus.voix?{voix:1}:{};nouvellePartie('somme',1914);etat='titre';peindre(0,0,W,HT);pref()}else if(n===1){const u=relire(CLE)||{};try{localStorage.setItem(CLE,JSON.stringify({...u,campagne:undefined,vus:undefined,records:undefined}))}catch(e){}}else try{localStorage.removeItem(cleP(n))}catch(e){}voirPlaces()}
async function ouvrirPlace(n){if(n!==place){pref();quitterPlace();place=n;const p=lirePlace(n);campagne=p?p.campagne:campagneNeuve('normal');vus=p?p.vus:{};pref();await reprendre()}if(enCours&&etat==='jeu')entrer();else ecranCarte()}
$('plR').onclick=()=>titre();
function demander(t,oui,f,retour,garde){$('confO').className=garde?'sec':'gros';$('confN').className=garde?'gros':'sec';$('confN').textContent=garde||'Annuler';$('confT').textContent=t;$('confO').textContent=oui;$('confO').onclick=f;$('confN').onclick=retour;montrer('conf')}
/* --- les missions secrètes : ce qu'on voit d'elles sur la carte --- */
const ouv=id=>ouverte(id,campagne.etoiles,campagne.lanternes)||enCours&&mission.id===id;   // une bataille commencée se finit toujours
const missionsVues=()=>[...Object.entries(MISSIONS),...Object.keys(SECRETES).filter(k=>decouverte(k,campagne.etoiles,campagne.lanternes)).map(k=>[k,MISSIONS[k]])];
const compteSecret=id=>{const e=elem('span','etoiles compte_');if(id==='treve')for(let i=0;i<5;i++)e.append(elem('i',i<nbLanternes(campagne.lanternes)?'allumee_':''));else e.append(elem('b','',totalEtoiles(campagne.etoiles)+'/'+ETOILES_USINE),icone('i_etoile',.75));return e};
const indiceLanterne=id=>nbLanternes(campagne.lanternes)%5&&LANTERNES[id]&&!campagne.lanternes[id]?' Une lanterne s’y cache.':'';
function indiceSecret(id){if(id==='usine'){const n=ETOILES_USINE-totalEtoiles(campagne.etoiles);return n>1?'Il te manque '+n+' étoiles pour l’ouvrir.':'Il te manque une étoile pour l’ouvrir.'}const l=Object.keys(LANTERNES).filter(k=>!campagne.lanternes?.[k]&&ouv(k));if(!l.length)return'Une autre lanterne t’attend plus loin.';return'Cherche une lanterne dans '+l.slice(0,2).map(k=>'« '+MISSIONS[k].nom+' »').join(' et ')+(l.length>2?'…':'.')}
/* --- la carte --- */
const rangee=e=>{const d=elem('span','etoiles');for(let i=0;i<3;i++)d.append(icone(i<e?'i_etoile':'i_etoile0',.75));return d};
// --- les bonus : une image, un nom, une phrase, trois crans
const pastilles=(n,neuf)=>{const d=elem('span','crans');for(let i=0;i<3;i++)d.append(elem('i',i<n?(neuf&&i===n-1?'neuf_':'plein_'):''));return d};
// Une carte à jouer : illustration tramée, nom, crans, une phrase. L'enveloppe ne bouge pas, c'est le corps qui s'incline : le doigt ne perd jamais la carte.
const CIELS={pouvoir:['#7a1c2e','#b8322c','#e06a34','#f8b25a','#ffe2a0'],infanterie:['#1d3f7a','#2f64a4','#5c97c4','#a6cfd8','#f0ecd0'],artillerie:['#7a1c2e','#b8322c','#e06a34','#f8b25a','#ffe2a0'],genie:['#143a3c','#23685a','#5a9c70','#b0cc88','#f4f0c0'],bonus:['#1d3f7a','#2f64a4','#5c97c4','#a6cfd8','#f0ecd0'],capitaine:['#3a1a3e','#8a2a3a','#d2502c','#f29a44','#ffdc90'],tireuse:['#143a3c','#23685a','#5a9c70','#b0cc88','#f4f0c0'],dynamiteur:['#4a1430','#a02438','#e0562a','#f8a83a','#ffe89a'],infirmiere:['#4a1a4a','#8a3468','#d06a80','#f4a898','#ffe6d0'],costaud:['#141e4a','#1f3f86','#3f78b8','#8fc0d8','#f0f4e0']};
// Fond de carte façon manga : aplats, lignes de vitesse et éclat d'impact crème cerné d'encre, pour que l'objet se lise
function fondCarte(l,h,ciel){const c=document.createElement('canvas');l*=2;h*=2;c.width=l;c.height=h;c.className='fondC';const x=c.getContext('2d'),im=x.createImageData(l,h),d=new Uint32Array(im.data.buffer),C=ciel.map(hex),cx=l/2,cy=h*.53,R=h*.4,encre=hex('#140a18'),creme=hex('#fbf4e2');
  for(let j=0;j<h;j++)for(let i=0;i<l;i++){const dx=i+.5-cx,dy=j+.5-cy,r=Math.hypot(dx,dy),a=(Math.atan2(dy,dx)/6.2832+1)%1,p=a*22,k=p|0,q=Math.abs(p-k-.5)*2,bord=R*(1.02+(1-q)*(.16+bruitI(k+3)*.34)),e=a*96,n=e|0,v=bruitI(n*3+1),f=Math.abs(e-n-.5)*2,loin=(r-R)/(Math.hypot(cx,cy)-R);
    d[j*l+i]=r<bord-2.4?creme:r<bord?encre:v>.55&&f<loin*1.5?C[v>.88?4:3]:v<.22&&f<loin*1.3?encre:C[loin>.62?0:loin>.3?1:2]}
  x.putImageData(im,0,0);return c}
function carteJeu(classe,ciel,ic,k,balise='button'){const e=elem(balise,'tirage '+classe),b=elem('span','corps'),v=elem('span','vitrine'),m=elem('span','mot');if(k){ic.style.width='calc(var(--u)*'+(k*ic.width/Math.max(ic.width,ic.height)).toFixed(1)+')';ic.style.height='auto';v.append(fondCarte(72,/heros/.test(classe)?38:50,ciel),ic)}else v.append(ic);b.append(v,m,elem('span','reflet'));e.append(b);
  const pose=(x,y)=>{e.style.setProperty('--x',x.toFixed(3));e.style.setProperty('--y',y.toFixed(3))},suit=a=>{const r=e.getBoundingClientRect(),[dx,dy]=local(a.clientX-r.left-r.width/2,a.clientY-r.top-r.height/2),[l,h]=debout_?[r.height,r.width]:[r.width,r.height];pose(clamp(dx/l*2,-1,1),clamp(dy/h*2,-1,1));e.classList.add('vif')},rend=()=>{pose(0,0);e.classList.remove('vif')};
  e.addEventListener('pointermove',suit);e.addEventListener('pointerdown',suit);for(const t of['pointerleave','pointerup','pointercancel'])e.addEventListener(t,a=>{if(t!=='pointerup'||a.pointerType==='touch')rend()});return[e,v,m]}
// La carte prend la plus grande taille qui tient en hauteur et en largeur ; tout ce qu'elle contient se mesure en centièmes de sa hauteur (--u)
// Un texte trop long pour sa carte rapetisse, lui seul, jusqu'à tenir avec une marge. offsetTop ignore l'inclinaison et l'animation de distribution
function ajuster(){for(const m of document.querySelectorAll('.tirage .mot')){const f=m.lastElementChild,b=m.querySelector('b'),e=m.closest('.tirage');if(!m.clientHeight||!f)continue;const trop=()=>{const d=[...m.children].filter(c=>c.offsetHeight).pop();return d&&d.offsetTop+d.offsetHeight-m.offsetTop*(d.offsetParent!==m)>m.clientHeight-m.clientWidth*.03||b.scrollWidth>m.clientWidth};let k=1;e.style.setProperty('--f',1);while(k>.62&&trop())e.style.setProperty('--f',(k-=.04).toFixed(2))}}
document.fonts?.ready.then(ajuster);
function calibrer(){for(const[id,r]of[['bL',5/7],['hL',4/5]]){const z=$(id);if(!z.clientHeight||!z.children.length)continue;const n=z.children.length,g=parseFloat(getComputedStyle(z).columnGap)||20,tous=z.classList.contains('tous'),rang=z.classList.contains('rang'),h=tous?clamp(z.clientHeight*.86,250,340):Math.min((z.clientHeight-24)/(rang?.66:1),(z.clientWidth-24-(n-1)*g)/n/r,620);z.style.setProperty('--u',(h/100).toFixed(3)+'px')}ajuster()}
function carteBonus(id,n,b){const f=BONUS[id],[e,v,m]=carteJeu('niv'+n+(n>2?' or':''),CIELS.bonus,vitrineBonus(id,n),0,b?'button':'div');v.append(elem('b','niv_',n>2?'Niveau 3, max':'Niveau '+n));if(f.p)v.append(elem('b','neuf_h','Pouvoir'));m.append(elem('b','',f.nom),pastilles(n,!!b),elem('span','dit_',f.dit(f.n[n-1])));if(b){e.dataset.id=id;e.setAttribute('aria-label',f.nom+', niveau '+n+'. '+f.dit(f.n[n-1]))}return e}
function ecranBonus(voir){                      // voir : seulement consulter ceux qu'on a
  pause=true;const b=campagne.bonus,dus=bonusDus(campagne.etoiles,b),l=voir?Object.keys(b):offreBonus(b,campagne.graine);texte('bT',voir?'Tes bonus':'Choisis un bonus');texte('bN',!voir&&dus>1?'Encore '+dus+' à choisir':'');
  $('bL').classList.toggle('tous',!!voir);$('bL').replaceChildren(...l.map((id,i)=>{const e=carteBonus(id,(b[id]||0)+(voir?0:1),!voir);e.style.setProperty('--i',i);if(!voir)e.onclick=()=>{if($('bL').dataset.pris)return;$('bL').dataset.pris=1;b[id]=(b[id]||0)+1;pref();S.prend();e.classList.add('pris');setTimeout(()=>{delete $('bL').dataset.pris;ecranCarte()},650)};return e}));
  $('bR').hidden=!voir;$('bonus').querySelector('.tVoix')?.remove();const dits=(voir?'':'Choisis un bonus. ')+l.map(id=>BONUS[id].nom+'. '+BONUS[id].dit(BONUS[id].n[(b[id]||0)+(voir?-1:0)])).join(' ');$('bN').after(hautParleur(()=>dits));if(!voir)lire(dits);montrer('bonus')}
// La fiche garde la hauteur du plus long des quinze textes : la carte ne bouge plus quand on change de mission
function fixerFiche(){const f=$('fiche'),t=$('cTxt'),d=t.textContent;f.style.height='';let h=0;for(const m of Object.values(MISSIONS)){t.textContent=m.txt+CHOIX;h=Math.max(h,f.offsetHeight)}t.textContent=d;f.style.height=h+'px'}
function ecranCarte(){
  if(bonusDus(campagne.etoiles,campagne.bonus)>0)return ecranBonus();$('versBonus').hidden=!niveauxBonus(campagne.bonus);
  pause=true;const res=campagne.etoiles,l=$('noeuds');
  if(!ouv(missionSel)||res[missionSel]?.e&&!enCours&&!$('carte').classList.contains('vu'))missionSel=Object.keys(MISSIONS).find(k=>ouv(k)&&!res[k]?.e)||PREMIERE;
  l.replaceChildren(...missionsVues().filter(([id,m])=>m.secret||ouv(id)).map(([id,m])=>{const b=elem('button','noeud'+(m.secret?' secret_ s_'+id:'')),o=ouv(id);b.dataset.id=id;b.style.left=m.x*100+'%';b.style.top=m.y*100+'%';b.classList.toggle('ferme',!o);b.classList.toggle('gagne_',!!(res[id]&&res[id].e));b.classList.toggle('encours_',enCours&&mission.id===id);b.setAttribute('aria-label',m.nom+', '+TYPES[m.type].nom+(o?'':', fermée'));b.append(m.secret?iconeDebout(id==='treve'?'sapin_fete':'e_colosse',id==='treve'?0:16,42):icone(TYPES[m.type].ic,1.25));if(m.secret&&!o)b.append(compteSecret(id));if(o)b.append(rangee(res[id]&&res[id].e||0));b.onclick=()=>{if(mode==='manette'&&missionSel===id)partir();else choisirMission(id)};b.onfocus=()=>{if(mode==='manette')choisirMission(id)};return b}));
  choisirMission(missionSel);const t=totalEtoiles(res),r=t-depensees(campagne.comps);texte('nbE',t+' sur '+(t>27?45:27));$('versArbre').replaceChildren(...(r>0?etoileEt('Compétences','*',''+r):['Compétences']));$('versArbre').className=r>0?'gros':'sec';$('versArbre').hidden=!debloque('competences',gagneesDe(res));montrer('carte');preparerCarte()}
const CHOIX=' Gagne ici, et l’autre chemin se ferme.';
function choisirMission(id){missionSel=id;const m=MISSIONS[id],o=ouv(id),duo=o&&autreChemin(id,campagne.etoiles)?CHOIX:'',ec=enCours&&mission.id===id;for(const b of $('noeuds').children)b.classList.toggle('sel',b.dataset.id===id);
  texte('cNom',m.secret&&!o?(id==='treve'?'Un sapin éteint':'Une trappe sous le Colosse'):m.nom);texte('cType',TYPES[m.type].nom+', '+(AMBIANCES[id]?AMBIANCES[id].lieu:FRONTS[m.front].nom)+', '+m.date.toLowerCase()+', '+m.vagues+' vagues');texte('cTxt',o?m.txt+(duo||indiceLanterne(id)):m.secret?indiceSecret(id):'Termine une mission reliée à celle-ci pour l’ouvrir.');affiche($('cVue'),id,222,{});decorer('carte');const dits=m.nom+'. '+(o?m.txt+duo:m.secret?indiceSecret(id):'Fermée.')+' '+TYPES[m.type].but;$('fiche').querySelector('.tVoix')?.remove();$('partir').before(hautParleur(()=>dits));if(vus.voix&&$('carte').classList.contains('vu'))parler(dits);const b=$('partir');b.textContent=ec?'Reprendre':'Partir';b.classList.toggle('non',!o)}
function partir(){S.init();const id=missionSel;if(!ouv(id))return S.vide();if(enCours&&mission.id===id)return entrer();if(enCours)return demander('La bataille « '+mission.nom+' » est en cours. L’abandonner ?','Abandonner et partir',()=>embarquer(id),ecranCarte);embarquer(id)}
/* --- les héros : qui vient avec toi ? --- */
const herosOuverts=()=>Object.keys(HEROS).filter(k=>gagneesDe(campagne.etoiles)>=HEROS[k].m);
const avecHeros=()=>campagne.hero&&HEROS[campagne.hero]?{id:campagne.hero,niv:niveauHeros(campagne.heros?.[campagne.hero]||0),xp:campagne.heros?.[campagne.hero]||0}:null;
function jaugeXp(xp,avant){const n=niveauHeros(xp),a=XP_HEROS[n-1],b=XP_HEROS[n],j=elem('span','xp_'),t=x=>b?clamp((x-a)/(b-a),0,1)*100:100,q=elem('i');j.append(q,elem('em','',b?xp+' / '+b:'max'));q.style.width=t(avant===undefined?xp:avant)+'%';if(avant!==undefined)setTimeout(()=>q.style.width=t(xp)+'%',500);return j}
function carteHeros(id,neuf){const h=HEROS[id],xp=campagne.heros?.[id]||0,n=niveauHeros(xp),[e,v,m]=carteJeu('heros_',CIELS[id],icone('p_'+id,1),37),r=elem('span','crans'),p=elem('span','dit_');if(neuf)v.append(elem('b','neuf_h','Nouveau'));for(let i=0;i<5;i++)r.append(elem('i',i<n?'plein_':''));p.append(elem('b','',h.pouvoir.nom+' : '),h.pouvoir.txt);m.append(elem('b','',h.nom),r,jaugeXp(xp),elem('span','dit_',h.txt),p);e.dataset.id=id;return e}
function ecranHeros(id){const l=herosOuverts(),neufs=l.filter(k=>!vus['h_'+k]);campagne.heros=campagne.heros||{};for(const k of neufs)campagne.heros[k]=Math.max(campagne.heros[k]||0,xpRecrue(campagne.heros));pause=true;texte('hT',neufs.length===1&&l.length===1?HEROS[l[0]].nom+' te rejoint':'Qui vient avec toi ?');$('hL').dataset.n=l.length;
  // Au-delà de trois, des portraits en rang et la fiche de celui qu'on regarde en grand dessous : cinq cartes entières seraient illisibles au téléphone
  const rang=l.length>3,partirAvec=k=>{if($('hL').dataset.pris)return;$('hL').dataset.pris=1;for(const q of l)vus['h_'+q]=1;campagne.hero=k;pref();S.elan();$('hL').querySelector('[data-h='+k+']').classList.add('pris');setTimeout(()=>{delete $('hL').dataset.pris;commencer(id)},550)};$('hL').classList.toggle('rang',rang);$('hD').hidden=!rang;
  $('hL').replaceChildren(...l.map((k,i)=>{const e=carteHeros(k,neufs.includes(k));e.style.setProperty('--i',i);e.classList.toggle('sel',k===campagne.hero&&l.length>1);e.dataset.h=k;e.onclick=()=>rang?viserHeros(k):partirAvec(k);return e}));viserHeros=k=>{const h=HEROS[k],[i_,a,b]=$('hD').querySelectorAll('i,p');for(const e of $('hL').children)e.classList.toggle('sel',e.dataset.h===k);const dits=h.nom+'. '+h.txt+' '+h.pouvoir.nom+'. '+h.pouvoir.txt;$('hD').querySelector('.tVoix')?.remove();$('hO').before(hautParleur(()=>dits));if(vus.voix)parler(dits);i_.textContent=h.phrase;a.textContent=h.txt;b.replaceChildren(icone(h.pouvoir.ic,1.3),elem('b','',h.pouvoir.nom+' : '),h.pouvoir.txt);$('hO').textContent=h.f?'Partir avec elle':'Partir avec lui';$('hO').onclick=()=>partirAvec(k)};$('herosE').querySelector('.tete .tVoix')?.remove();if(!rang){const dits=l.map(k=>HEROS[k].nom+'. '+HEROS[k].txt+' '+HEROS[k].pouvoir.nom+'. '+HEROS[k].pouvoir.txt).join(' ');$('hR').before(hautParleur(()=>dits));lire(dits)}if(rang)viserHeros(neufs[0]||(l.includes(campagne.hero)?campagne.hero:l[0]));choixPouvoir();montrer('herosE')}
let viserHeros=()=>{};
// Un seul héros déjà rencontré : pas de question. Rejouer garde le même.
// Le pouvoir qu'on emmène : une rangée de ronds en haut de l'écran de départ, dès qu'on en a deux. Celui de la dernière fois est déjà choisi.
function choixPouvoir(){$('herosE').querySelector('#choixP')?.remove();const l=pouvoirsDe(campagne.bonus);if(l.length<2)return;const c=carteDe(campagne.bonus,campagne.carteP),z=elem('span',vus.l_choixP?'':'neuf_'),n=elem('b','',vus.l_choixP?BONUS[c].nom:'Choisis ton pouvoir');z.id='choixP';z.append(n);
  for(const k of l){const b=elem('button','rond'+(k===c?' sel':'')),i=icone(BONUS[k].ic,1,BONUS[k].i||0);i.style.transform='scale('+Math.min(1.3,32/Math.max(i.width,i.height)).toFixed(2)+')';b.append(i);b.dataset.p=k;b.setAttribute('aria-label',BONUS[k].nom);b.setAttribute('aria-pressed',k===c);b.onclick=()=>{campagne.carteP=k;vus.l_choixP=1;pref();S.elan();if(vus.voix)parler(BONUS[k].nom+'. '+BONUS[k].dit(BONUS[k].n[campagne.bonus[k]-1]));choixPouvoir();$('herosE').querySelector('[data-p='+k+']').focus()};z.append(b)}$('hT').after(z)}
function embarquer(id){const l=herosOuverts();if(!l.length)return commencer(id);if(l.length===1&&vus['h_'+l[0]]&&pouvoirsDe(campagne.bonus).length<2){campagne.hero=l[0];return commencer(id)}ecranHeros(id)}
/* --- les compétences --- */
// Dix-huit médaillons en trois branches, et la compétence choisie en grande carte. Trois états : dorée (apprise), claire avec son prix (à prendre), grise (fermée).
const etoileEt=(...m)=>m.map(x=>x==='*'?icone('i_etoile',1.15):x);
const ouverteC=(id,k)=>!COMPETENCES[id].apres||COMPETENCES[id].apres.some(a=>k.includes(a)),prenable=()=>Object.keys(COMPETENCES).find(id=>!refusComp(id,campagne.comps,campagne.etoiles));
function ecranArbre(){const l=$('arbres');if(!l.childElementCount)l.replaceChildren(...Object.entries(ARBRES).map(([a,n])=>{const d=elem('div','tronc'),v=document.createElementNS('http://www.w3.org/2000/svg','svg'),z=elem('div','branches');v.setAttribute('viewBox','0 0 100 100');v.setAttribute('preserveAspectRatio','none');
      z.append(v);for(const[id,c]of Object.entries(COMPETENCES)){if(c.arbre!==a)continue;for(const p of c.apres||[]){const q=COMPETENCES[p],t=document.createElementNS('http://www.w3.org/2000/svg','path');t.setAttribute('d',`M${25+q.c*50} ${12.5+q.l*25}L${25+c.c*50} ${12.5+c.l*25}`);t.dataset.de=p;t.dataset.a=id;v.append(t)}
        const b=elem('button','comp');b.dataset.id=id;b.style.left=25+c.c*50+'%';b.style.top=12.5+c.l*25+'%';const f=F[c.ic][c.i||0],ic=icone(c.ic,1,c.i||0);ic.style.width='calc(var(--m)*'+(Math.min(.66,.034*Math.max(f[2],f[3]))*f[2]/Math.max(f[2],f[3])).toFixed(3)+')';ic.style.height='auto';b.append(ic,elem('span','prix_',''+c.prix));b.onclick=()=>{vuA.comp=1;if(mode==='manette'&&compSel===id)apprendre();else choisirComp(id)};b.onfocus=()=>{if(mode==='manette')choisirComp(id)};z.append(b)}
      d.append(elem('h3','',n),z);return d}));vuA.comp=0;const p=prenable();choisirComp(p&&refusComp(compSel,campagne.comps,campagne.etoiles)?p:compSel);montrer('arbre');mesurerArbre()}
function mesurerArbre(){const z=document.querySelector('.branches'),f=$('aFiche');if(!z||!z.clientHeight)return;$('arbres').style.setProperty('--m',Math.min(z.clientHeight/4*.8,z.clientWidth/2*.76,104).toFixed(1)+'px');$('aCarte').style.setProperty('--u',(Math.min(f.clientHeight-$('aActes').offsetHeight-22,(f.clientWidth-8)*1.4,560)/100).toFixed(3)+'px');ajuster()}
function choisirComp(id){const change=compSel!==id||!$('aCarte').firstChild;compSel=id;const c=COMPETENCES[id],k=campagne.comps,res=campagne.etoiles,reste=totalEtoiles(res)-depensees(k),a=k.includes(id),non=a?(rendable(id,k)?'':'Une autre s’appuie dessus.'):!ouverteC(id,k)?'D’abord : '+COMPETENCES[c.apres[0]].nom:refusComp(id,k,res).replace(/\.$/,'');
  $('aReste').replaceChildren(icone('i_etoile',2.6),elem('b','',''),elem('span','',''));compteurE(reste);$('aRaz').hidden=!a||k.length<2;
  if(change){const f=F[c.ic][c.i||0],[e,,m]=carteJeu('',CIELS[c.arbre],icone(c.ic,1,c.i||0),Math.max(f[2],f[3])<20?28:36,'div');m.append(elem('b','',c.nom),elem('span','dit_',c.txt));$('aCarte').replaceChildren(e);ajuster()}$('aCarte').firstChild.classList.toggle('or',a);
  const b=$('aOk');b.className=a?'discret'+(non?' non':''):non?'sec non':'gros';b.replaceChildren(...(non?[non]:a?etoileEt('Récupérer\u00a0'+c.prix+'\u00a0','*'):etoileEt('Apprendre\u00a0',c.prix+'\u00a0','*')));$('aCarte').querySelector('.appris_')?.remove();if(a)$('aCarte').querySelector('.vitrine').append(elem('b','appris_','Appris !'));
  for(const b of document.querySelectorAll('.comp')){const i=b.dataset.id,su=k.includes(i),ou=ouverteC(i,k),r=refusComp(i,k,res);b.classList.toggle('sel',i===id);b.classList.toggle('acquise',su);b.classList.toggle('fermee',!su&&!ou);b.classList.toggle('chere',!su&&ou&&!!r);const p=b.querySelector('.prix_');p.textContent=su?'✓':''+COMPETENCES[i].prix;b.setAttribute('aria-label',COMPETENCES[i].nom+(su?', apprise':', '+COMPETENCES[i].prix+(COMPETENCES[i].prix>1?' étoiles':' étoile')+(ou?'':', fermée')))}
  for(const t of document.querySelectorAll('.branches path'))t.classList.toggle('vif',k.includes(t.dataset.de)&&k.includes(t.dataset.a))}
// Le compteur d'étoiles : ce qu'on voit d'abord (0.34.0, demande de Jérôme). Récupérer ses étoiles reste discret, et seulement sous une compétence apprise.
function compteurE(n){const z=$('aReste'),b=z.children[1];b.textContent=n;b.dataset.n=n;z.children[2].textContent=n>1?'étoiles à dépenser':n?'étoile à dépenser':'plus d’étoile';z.classList.toggle('vide_',!n);z.setAttribute('aria-label',n+' '+z.children[2].textContent)}
const resteE=()=>+$('aReste').children[1].dataset.n;
// Les étoiles volent du compteur vers le médaillon qu'on apprend, et reviennent quand on l'oublie
function volEtoiles(de,vers,n,fin){const z=$('arbre'),[a,b]=placeDans(de,z),[X,Y]=placeDans(vers,z),x0=a+(vers===$('aReste')?de.offsetWidth/2:16),y0=b+de.offsetHeight/2,x1=X+(vers===$('aReste')?16:vers.offsetWidth/2),y1=Y+vers.offsetHeight/2;if(!sec||!z.animate)return fin();
  for(let i=0;i<n;i++){const e=icone('i_etoile',1.7);e.classList.add('vole_');e.style.left=x0+'px';e.style.top=y0+'px';z.append(e);const mx=(x0+x1)/2-(y1-y0)*.18+(i-(n-1)/2)*34,my=(y0+y1)/2-46-i*12;const an=e.animate([{transform:'translate(-50%,-50%) scale(.6)'},{transform:`translate(calc(-50% + ${mx-x0}px),calc(-50% + ${my-y0}px)) scale(1.9) rotate(180deg)`,offset:.5},{transform:`translate(calc(-50% + ${x1-x0}px),calc(-50% + ${y1-y0}px)) scale(.7) rotate(360deg)`}],{duration:560,delay:i*110,easing:'cubic-bezier(.4,.1,.5,1)',fill:'both'});an.onfinish=()=>{e.remove();S.clic?.();if(i===n-1)fin()}}}
function eclatEtoiles(b){const z=$('arbre'),[a,c]=placeDans(b,z),x=a+b.offsetWidth/2,y=c+b.offsetHeight/2;if(!sec||!z.animate)return;for(let i=0;i<14;i++){const e=elem('i','eclat_'),t=i*.4488,r=52+brF(i)*44;e.style.left=x+'px';e.style.top=y+'px';e.style.background=['#fff6c4','#ffc83c','#ff8a2a'][i%3];z.append(e);e.animate([{transform:`translate(-50%,-50%) rotate(${t}rad) translateX(20px) scale(1.3)`,opacity:1},{transform:`translate(-50%,-50%) rotate(${t}rad) translateX(${r}px) scale(.3)`,opacity:0}],{duration:520,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove()}}
let volComp=0;
function apprendre(){S.init();if(volComp)return;const id=compSel,k=campagne.comps,b=document.querySelector('.comp[data-id="'+id+'"]'),n=COMPETENCES[id].prix,joue=c=>{b.classList.remove('gagne','perdu_');void b.offsetWidth;b.classList.add(c)};
  if(k.includes(id)){if(!rendable(id,k)){joue('refus_');return S.vide()}campagne.comps=k.filter(c=>c!==id);pref();S.pelle();joue('perdu_');choisirComp(id);compteurE(resteE()-n);volComp=1;volEtoiles(b,$('aReste'),n,()=>{volComp=0;choisirComp(compSel);pulse($('aReste'))});return}
  if(refusComp(id,k,campagne.etoiles)){joue('refus_');return S.vide()}
  volComp=1;S.prend();compteurE(resteE()-n);pulse($('aReste'));volEtoiles($('aReste'),b,n,()=>{volComp=0;k.push(id);appris('comps');pref();choisirComp(compSel);joue('gagne');eclatEtoiles(b);S.sifflet?.();const v=$('aCarte').firstChild;if(compSel===id){v.classList.remove('pris');void v.offsetWidth;v.classList.add('pris');setTimeout(()=>v.classList.remove('pris'),700)}})}
const pulse=e=>{e.classList.remove('pulse_');void e.offsetWidth;e.classList.add('pulse_')};
$('aOk').onclick=apprendre;$('aRaz').onclick=()=>{if(volComp)return;const k=campagne.comps;let n=k.length;volComp=1;S.pelle();for(const id of k){const b=document.querySelector('.comp[data-id="'+id+'"]');b.classList.add('perdu_');volEtoiles(b,$('aReste'),1,()=>{if(--n)return;volComp=0;campagne.comps=[];pref();choisirComp(compSel);pulse($('aReste'))})}};$('partir').onclick=partir;$('versArbre').onclick=()=>{S.init();ecranArbre()};$('retCarte').onclick=ecranCarte;$('bR').onclick=ecranCarte;$('hR').onclick=ecranCarte;$('versBonus').onclick=()=>{S.init();ecranBonus(1)};$('retTitre').onclick=titre;
function commencer(id,revoir){S.init();if(revoir||id===PREMIERE&&!gagneesDe(campagne.etoiles)&&!vus.passe)for(const k of['tuto','passe','obus','sous','coeur'])delete vus[k];if(revoir)for(const k in vus)if(k.startsWith('l_')||k==='monter')delete vus[k];vuA={};cible=film=camBut=null;arret=false;montrer('');missionSel=id;annoncer(id);const debut=performance.now();setTimeout(()=>{nouvellePartie(id,revoir?7:undefined,revoir?[]:campagne.comps,revoir?0:gagneesDe(campagne.etoiles),campagne.dif||'normal',revoir?{}:bonusPour(campagne.bonus,campagne.carteP),revoir?null:avecHeros(),revoir?{}:cadeauxDe(campagne.etoiles));if(campagne.sansBonnet)cadeaux.bonnet=0;missionSel=id;pause=true;peindre(0,0,W,HT);patienter(debut,()=>{passer('canon');entrer();centrer(W/2,mission.type==='fort'?560:mission.type==='convoi'?610:mission.type==='ponts'?620:650);if(enTuto())lancerFilm();else aCadrer=majNec=true,ui.bandeau(mission.nom,TYPES[mission.type].but);ui.sauver()})},60)}
// L'affiche de la mission reste le temps de la lire ; toucher l'écran passe tout de suite
function annoncer(id){const m=MISSIONS[id];texte('atLieu',m?(AMBIANCES[id]?.lieu||'')+', '+m.date.toLowerCase():'');texte('atNom',m?m.nom:'');texte('atBut',m?TYPES[m.type].but:'');texte('atPret','On prépare le terrain');$('attente').classList.remove('la');$('atBas').classList.toggle('seul',!campagne.hero);$('attente').classList.add('vu');scene.classList.remove('encours');decorer('attente');S.affiche(m?.neige?.5:1)}
let suiteAttente=null;
addEventListener('resize',()=>{const e=$('attente').classList.contains('vu')?'attente':document.querySelector('.ecran.vu')?.id;if(e)decorer(e);calibrer();if(e==='carte')fixerFiche();if(e==='arbre')mesurerArbre()});
function patienter(debut,f){let fait=0;suiteAttente=()=>{if(fait++)return;suiteAttente=null;f()};texte('atPret',mode==='manette'?'Appuie sur A':mode==='tactile'?'Touche pour commencer':'Clique pour commencer');$('attente').classList.add('la');const s=suiteAttente;setTimeout(s,Math.max(900,4200-(performance.now()-debut)))}
$('attente').onclick=()=>suiteAttente&&suiteAttente();
function entrer(){Musique.morceau();$('attente').classList.remove('vu');enCours=true;pause=false;champK='';routesK='';dernier=0;majNec=true;montrer('');lacher()}
// L'expérience d'une vague repoussée est gardée tout de suite : abandonner la bataille n'enlève pas un niveau déjà fêté
function verserXp(){if(!hero||!MISSIONS[mission.id])return;const c=campagne.heros=campagne.heros||{},g=Math.floor(hero.gain+1e-6);c[hero.id]=(c[hero.id]||0)+g-hero.verse;hero.verse=g;pref()}
// « Niveau 3 ! » au-dessus du héros, deux secondes
function suivreNiveau(){const z=$('niveau_'),d=hero&&leHeros(),t=d?T-hero.monte:9,vu=etat==='jeu'&&t>=0&&t<2.2&&scene.classList.contains('encours');if(z.hidden===!vu){if(!vu)return}else z.hidden=!vu;if(!vu)return;texte('niveauN','Niveau '+hero.niv+' !');const[X,Y]=ecranDe(d),[w,h]=tailleScene(),l=z.offsetWidth/2;z.style.left=clamp(X,l+8,w-l-8)+'px';z.style.top=clamp(Y-46*ech,z.offsetHeight+58,h-10)+'px'}
ui.fin=ok=>{issueFin=ok?'gagne':'perdu';if(ok&&lecon()){vus.tuto=1}arret=false;enCours=false;oublier();const id=mission.id,e=ok?(mission.usine?clamp(Math.min(fours.filter(f=>f.mort).length,etoiles(moral,moralMax)+1),1,3):etoiles(moral,moralMax)):0,o=campagne.etoiles[id]||{},plus=MISSIONS[id]&&!MISSIONS[id].secret?Math.max(0,e-(o.e||0)):0,av=Object.keys(MISSIONS).filter(m=>ouverte(m,campagne.etoiles));if(MISSIONS[id])campagne.etoiles[id]={e:Math.max(o.e||0,e),v:Math.max(o.v||0,vague)};const rates=campagne.echecs=campagne.echecs||{};rates[id]=ok?0:(rates[id]||0)+1;let gainH='',xpA=0;if(hero&&MISSIONS[id]){const c=campagne.heros=campagne.heros||{},deja=c[hero.id]||0,g=Math.round(hero.gain)+e*XP_ETOILE,a=deja-hero.verse,n0=niveauHeros(a),n1=niveauHeros(a+g);c[hero.id]=a+g;hero.verse=g;xpA=a;gainH=HEROS[hero.id].nom+(n1>n0?' passe au niveau '+n1+' !':n1<5?' gagne '+g+' d’expérience.':' est au niveau maximum.')}pref();lacher();
  const trappe=ok&&id==='crete'&&!o.e,don=ok&&!o.e&&mission.secret&&mission.don;const neuves=Object.keys(MISSIONS).filter(m=>ouverte(m,campagne.etoiles)&&!av.includes(m));if(ok&&neuves.length)missionSel=neuves[0];
  const n=gagneesDe(campagne.etoiles),neuf=ok&&!o.e?DEBLOCAGES.filter(d=>d.m===n&&!d.v):[];
  $('fetoiles').replaceChildren(...(ok?[0,1,2].map(i=>icone(i<e?'i_etoile':'i_etoile0',2)):[]));texte('fnom',ok?(lecon()?'Bravo, c’est gagné !':id==='crete'?'La guerre s’arrête ici':id==='treve'?'Joyeux Noël !':id==='usine'?'L’usine est morte':'Victoire !'):'La ligne est rompue');
  texte('ftxt',ok?[mission.nom+'.',plus?(plus>1?plus+' étoiles':'Une étoile')+' à placer dans les compétences.':'',neuves.length?(neuves.length>1?'Nouvelles missions : ':'Nouvelle mission : ')+neuves.map(m=>MISSIONS[m].nom).join(', ')+'.':'',trappe?'Sur la carte, les yeux du Colosse s’éteignent…':''].join(' ').trim():'Tombée à la vague '+vague+' sur '+mission.vagues+'. '+({fort:'Garde des défenses de chaque côté du fort.',ponts:'Garde des défenses près de chaque pont.',convoi:'Place tes défenses entre la route et l’ennemi.'}[mission.type]||'Place tes défenses là où passent les flèches rouges.'));
  const dl=elem('dl','email');dl.append(...[['Cœurs',moral+' sur '+moralMax],['Ennemis arrêtés',stats.tues],['Ennemis passés',stats.passes],...(mission.type==='convoi'?[['Camions passés',stats.camions||0]]:[]),['Défenses perdues',stats.perdues]].flatMap(([a,b])=>[elem('dt','',a),elem('dd','',b)]));$('fhero').replaceChildren();if(gainH){const z=elem('p','gainH'),m=elem('span','mot');m.append(elem('b','',gainH),jaugeXp(campagne.heros[hero.id],xpA));z.append(icone('p_'+hero.id,1),m);$('fhero').append(z)}
  $('fcarte').replaceChildren(dl);aVoir=ok&&!o.e?[...(don?[{...don,id:don.demo}]:[]),...neuf,...(MISSIONS[id]&&!MISSIONS[id].secret?Object.keys(HEROS).filter(h=>HEROS[h].m===n).map(h=>({id:h})):[])]:[];$('autre').textContent=aVoir.length?(aVoir.length>1?aVoir.length+' nouveautés !':'Une nouveauté !'):ok?(bonusDus(campagne.etoiles,campagne.bonus)?'Choisir un bonus':'Continuer'):'Campagne';$('encore').textContent=ok?'Rejouer':'Recommencer';$('autre').className=ok?'gros':'sec';const aide_=!ok&&MISSIONS[id]&&dif!=='facile'&&campagne.echecs[id]>1;$('encore').className=ok?'sec':'gros';$('fbout').replaceChildren($('aider'),...(ok?[$('autre'),$('encore')]:[$('encore'),$('autre')]));$('aider').hidden=!aide_;if(aide_){$('encore').className='sec';texte('ftxt','C’est dur ? Essaie plus facile : tu gardes tout.')}setTimeout(()=>montrer('fin'),1100)};
// Ce que la victoire vient de donner : quel que soit le bouton touché, on le voit une fois avant de partir
let aVoir=[];const voirNeuf=f=>()=>{const l=aVoir;aVoir=[];l.length?(S.init(),decouvrir(l,f)):f()};
function reglages(){if($('regl').classList.contains('vu'))return;finirPassage();avant=document.querySelector('.ecran.vu')?.id||'';pause=true;texte('rman',etatManette());pageReglages('Pause');$('rquit').hidden=!!avant;$('rtuto').hidden=$('rdif').hidden=!avant;texte('rdif','Difficulté : '+(DIFFICULTES[campagne.dif]||DIFFICULTES.normal).nom.toLowerCase());texte('rbut',avant?'':mission.nom+'. '+(TYPES[mission.type]||{}).but+' Il est '+(heure|0)+' h, '+METEOS[meteo].l+'.');$('volE').value=volumes.effets*100;$('volA').value=volumes.ambiance*100;$('volM').value=volumes.musique*100;texte('rsec','Secousses : '+(sec?'oui':'non'));const v=$('rvoix');v.hidden=!voixFr();texte('rvoix','Lire à voix haute : '+(vus.voix?'oui':'non'));montrer('regl')}
$('rvoix').onclick=()=>{vus.voix=vus.voix?0:1;pref();texte('rvoix','Lire à voix haute : '+(vus.voix?'oui':'non'));lire('Je lis les textes à voix haute.')};
// La pause tient sur un écran, sans défiler ; le reste est rangé dans des pages, et Retour remonte d'un cran
let pageR='Pause';const TITRES_R={Options:'Options',Commandes:'Commandes',Nouveautes:'Nouveautés'};
function pageReglages(n){pageR=n;for(const k of['Pause','Options','Commandes','Nouveautes'])$('pg'+k).hidden=k!==n;$('rret').hidden=n==='Pause';texte('rtitre',TITRES_R[n]||(avant?'Réglages':'Pause'));texte('rmsg','');if(n==='Commandes')montrerCom(mode);viserMenu()}
function montrerCom(k){for(const e of document.querySelectorAll('[data-coms]'))e.hidden=e.dataset.coms!==k;for(const b of document.querySelectorAll('[data-com]')){b.classList.toggle('choisi_',b.dataset.com===k);b.setAttribute('aria-pressed',b.dataset.com===k)}}
const retourReglages=()=>pageR==='Pause'?fermerReglages():pageReglages(pageR==='Options'?'Pause':'Options');
$('ropt').onclick=()=>pageReglages('Options');$('rcom').onclick=()=>pageReglages('Commandes');$('histo').onclick=()=>pageReglages('Nouveautes');$('rret').onclick=retourReglages;for(const b of document.querySelectorAll('[data-com]'))b.onclick=()=>montrerCom(b.dataset.com);
function fermerReglages(){pause=!!avant;dernier=0;montrer(avant)}
const basculerPause=()=>{if($('aide').classList.contains('vu'))montrer(avantAide);else if($('regl').classList.contains('vu'))retourReglages();else if(etat==='jeu'&&!document.querySelector('.ecran.vu'))reglages()};
$('gear').onclick=$('gear2').onclick=()=>{S.init();reglages()};$('rfer').onclick=fermerReglages;$('rquit').onclick=()=>{avant='';ecranCarte()};
$('rtuto').onclick=()=>{avant='';enCours?demander('La bataille en cours sera perdue. Lancer le tuto ?','Lancer le tuto',()=>commencer(PREMIERE,1),titre):commencer(PREMIERE,1)};
$('rdif').onclick=()=>{const l=Object.keys(DIFFICULTES);campagne.dif=l[(l.indexOf(campagne.dif||'normal')+1)%l.length];pref();texte('rdif','Difficulté : '+DIFFICULTES[campagne.dif].nom.toLowerCase());texte('rmsg','Compte à partir de la prochaine mission.')};$('retDif').onclick=()=>{placeVisee=0;titre()};
$('rsec').onclick=()=>{sec=!sec;texte('rsec','Secousses : '+(sec?'oui':'non'));pref()};for(const[i,k]of[['volE','effets'],['volA','ambiance'],['volM','musique']])$(i).addEventListener('input',e=>{S.init();volumes[k]=e.target.value/100;S.vol();if(k==='effets')S.prend();pref()});
$('continuer').onclick=()=>{S.init();if(enCours&&etat==='jeu')entrer();else ecranCarte()};const effacer=k=>{if(placeVisee&&placeVisee!==place)pref();place=placeVisee||place;placeVisee=0;quitterPlace();campagne=campagneNeuve(k);vus=vus.voix?{voix:1}:{};oublier();pref();commencer(PREMIERE)};
function choisirDif(){$('difs').replaceChildren(...Object.entries(DIFFICULTES).map(([k,d])=>{const b=elem('button',k==='normal'?'gros':'sec');b.append(elem('b','',d.nom),elem('span','',d.txt));b.dataset.dif=k;b.onclick=()=>{S.init();effacer(k)};return b}));montrer('diff')}$('aider').onclick=()=>{const l=Object.keys(DIFFICULTES);campagne.dif=l[Math.max(0,l.indexOf(dif)-1)];campagne.echecs[mission.id]=0;pref();commencer(mission.id)};$('encore').onclick=voirNeuf(()=>commencer(mission.id));$('autre').onclick=voirNeuf(ecranCarte);
appui($('vague'),vagueSuivante);appui($('barrage'),()=>prendre('artillerie'));appui($('vit'),changerVitesse);appui($('heros'),lancerPouvoir);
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
function migrer(p){if(p.campagne)return{vuC:Array.isArray(p.campagne.vuC)?p.campagne.vuC.filter(k=>MISSIONS[k]):undefined,lanternes:Object.fromEntries(Object.keys(LANTERNES).filter(k=>p.campagne.lanternes?.[k]).map(k=>[k,1])),sansBonnet:p.campagne.sansBonnet?1:0,echecs:p.campagne.echecs||{},dif:p.campagne.dif||'normal',etoiles:p.campagne.etoiles||{},comps:compsDe(p.campagne.comps).filter(c=>COMPETENCES[c]),bonus:Object.fromEntries(Object.entries(p.campagne.bonus||{}).filter(([k,n])=>BONUS[k]&&n>0).map(([k,n])=>[k,Math.min(3,n|0)])),carteP:BONUS[p.campagne.carteP]?.p?p.campagne.carteP:undefined,graine:p.campagne.graine||Date.now()>>>0,hero:HEROS[p.campagne.hero]?p.campagne.hero:undefined,heros:Object.fromEntries(Object.entries(p.campagne.heros||{}).filter(([k,x])=>HEROS[k]&&x>0))};const e={};for(const f in p.records||{}){const m=Object.keys(MISSIONS).find(m=>MISSIONS[m].front===f&&MISSIONS[m].type==='ligne');if(m&&p.records[f].e)e[m]={e:p.records[f].e,v:MISSIONS[m].vagues}}return{etoiles:e,comps:[],bonus:{},graine:Date.now()>>>0}}
// Trois parties (0.44.0, demande de Jérôme). La première garde les clés d'avant, donc rien ne se perd ; les réglages et la place en cours restent communs, dans la première clé.
const PLACES=3,cleP=n=>n>1?CLE.replace('prefs','place'+n):CLE,relire=k=>{try{return JSON.parse(localStorage.getItem(k))||null}catch(e){return null}};let place=1,placeVisee=0;
const pref=()=>{if(essai_)return;try{const p={v:2,campagne,vus};if(place>1)localStorage.setItem(cleP(place),JSON.stringify(p));const u=place>1?relire(CLE)||{}:p;localStorage.setItem(CLE,JSON.stringify({v:2,volumes,sec,place,campagne:u.campagne,vus:u.vus}))}catch(e){}};
const lirePlace=n=>{const p=relire(cleP(n));return p&&(p.campagne||p.records)?{campagne:migrer(p),vus:p.vus||{}}:null};
{const p=relire(CLE);if(p){Object.assign(volumes,p.volumes);sec=p.sec;place=clamp(p.place|0,1,PLACES);const q=lirePlace(place);if(q)({campagne,vus}=q);else if(place>1&&lirePlace(1)){place=1;({campagne,vus}=lirePlace(1))}}}
const base=()=>new Promise((ok,ko)=>{const r=indexedDB.open('cyclop-td',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const cleB=n=>n>1?'partie'+n:'partie';
async function ranger(p,n=place){try{const b=await base();await new Promise(ok=>{const t=b.transaction('s','readwrite');p?t.objectStore('s').put(p,cleB(n)):t.objectStore('s').delete(cleB(n));t.oncomplete=ok;t.onerror=ok})}catch(e){}}
async function lirePartie(n=place){try{const b=await base();return await new Promise(ok=>{const r=b.transaction('s').objectStore('s').get(cleB(n));r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})}catch(e){return null}}
ui.sauver=()=>{if(essai_)return;if(phase==='prep')verserXp();pref();if(etat==='jeu'&&phase==='prep')ranger(etatPartie())};const oublier=()=>{if(!essai_)ranger(null)};
const TAB={H:[Int16Array,1000],N:[Int16Array,1000],wat:[Int16Array,1000],mud:[Int16Array,1000],M:[Uint8Array,1]};
const b64=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},de64=(s,T_)=>new T_(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
$('exp').onclick=async()=>{const p=await lirePartie();if(p)for(const k in TAB)p[k]=b64(TAB[k][0].from(p[k],v=>Math.round(v*TAB[k][1])));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({jeu:'cyclop-td',v:2,campagne,partie:p||null})],{type:'application/json'}));a.download='cyclop-td.json';a.click();texte('rmsg','Partie exportée.')};
$('imp').onclick=()=>$('fic').click();$('fic').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(d.jeu!=='cyclop-td')throw 0;campagne=migrer(d);const p=d.partie;if(p){for(const k in TAB)p[k]=Float32Array.from(de64(p[k],TAB[k][0]),v=>v/TAB[k][1]);if(!restaurer(p))throw 0;peindre(0,0,W,HT);enCours=true;await ranger(etatPartie())}pref();texte('rmsg','Partie importée.');avant='titre'}catch(_){texte('rmsg','Ce fichier n’est pas une sauvegarde de ce jeu.')}e.target.value=''};
document.addEventListener('visibilitychange',()=>{S.vol();if(document.hidden&&etat==='jeu'&&!pause){ui.sauver();reglages()}});
/* ---------- boucle : pas fixe, dessin libre ---------- */
let dernier=0,reste=0;const PAS=1/60;
// Pendant la salve de la tireuse, le monde ralentit et la vue glisse vers ce qu'elle vise
const allure=()=>hero&&hero.salve?HEROS.tireuse.pouvoir.lent:vitesse||1;
function suivreSalve(dt){const s=hero&&hero.salve,d=s&&leHeros();if(!d||!s.n)return;let x=d.x,y=d.y;for(const e of s.l)if(e){x+=e.x/s.n;y+=e.y/s.n}const k=Math.min(1,dt*5);cam.x+=(HT-1-y/2-vw/2-cam.x)*k;cam.y+=(x/2-vh/2-cam.y)*k;borner()}
function avancer(dt){manette(dt);
  if(!pause&&etat==='jeu'&&mode==='clavier'){const x=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),y=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0);if(x||y){cam.x+=x*360*dt;cam.y+=y*360*dt;borner()}}
  if((etat==='jeu'||etat==='fini')&&!pause&&!arret){suivreSalve(dt);reste=Math.min(reste+dt*(phase==='prep'?1:allure()),.2);while(reste>=PAS){reste-=PAS;tick(PAS)}}else if(etat==='titre')T+=dt;   // la pause entre deux vagues dure 35 vraies secondes, même en x2 ou x3
  if(intro.actif){animerIntro(dt);return}if(H)rendre(dt);hud();voiler(dt);if(!pause)animerRegard(dt)}
// L'humeur de la musique se lit dans l'état du jeu
const humeurDe=()=>etat!=='jeu'||document.querySelector('.ecran.vu:not(#regl)')?'calme':mission.neige?'neige':phase==='prep'?'attente':vague>=(mission.vagues||99)||moral<=moralMax*.3?'alerte':'vague';
function cadre(t){if(window.TEST){setTimeout(()=>requestAnimationFrame(cadre),200);return}const dt=dernier?Math.min(.05,(t-dernier)/1000):.016;dernier=t;avancer(dt);if($('carte').classList.contains('vu'))animerCarte(dt);animerCartes(dt);animerDemos(dt);animerPassage(dt);Musique.humeur(humeurDe());requestAnimationFrame(cadre)}
// La bataille de la partie en cours, ou un décor pour le titre
async function reprendre(){const p=await lirePartie();let ok=false;try{ok=p&&restaurer(p)}catch(e){}
  if(!ok){nouvellePartie('somme',1914);etat='titre'}else enCours=true;if(enCours&&MISSIONS[mission.id])missionSel=mission.id;else missionSel=Object.keys(MISSIONS).filter(m=>ouverte(m,campagne.etoiles)&&!campagne.etoiles[m]?.e)[0]||PREMIERE;peindre(0,0,W,HT);centrer(W/2,560)}
img.onload=async()=>{
  $('barrage').prepend(icone('i_barrage',1.8));$('gear').append(icone('i_reglages',1.2));$('plein').append(icone('i_plein',1.4));majPlein();$('gear2').append(icone('i_reglages',1.4));$('icE').append(icone('i_etoile',1));$('icA').prepend(icone('caisse',1.3));$('icM').prepend(icone('i_vie',1));
  scene.dataset.mode=mode;tailler();await reprendre();pause=true;titre();$('chargement').classList.remove('vu');window.pret=1;requestAnimationFrame(cadre)};
if(new URLSearchParams(location.search).get('debug'))window.__jeu={etat:()=>({etat,phase,vague,argent,moral,ennemis:ennemis.length,defs:defs.length}),poser,lancerVague,tick,donner:n=>{argent+=n;majNec=true}};
img.src=ATLAS.img;
// un clic et non un appui : sur iPhone, seul le doigt qui se lève ouvre le son
$('titre').addEventListener('pointerdown',()=>passerIntro());$('titre').addEventListener('click',()=>lancerIntro());
