'use strict';
// La simulation : vagues, défenses, obus, feu, météo. Pas fixe, sans écran : test/ et l'équilibrage la font tourner dans Node.
const PI=Math.PI,NORD=172;                       // NORD : on ne construit pas plus près de la ligne adverse
let T=0,etat='titre',argent=0,moral=0,vague=0,phase='prep',compte=-1,file=[],prochaine=[],tVague=0,evVague=null,tirsPrets=0;
let ennemis=[],defs=[],obus=[],feux=[],fumees=[],fx=[],balles=[],eclairs=[],gazs=[],bombier=null,barrage=0,morts=[],secousse=0,stats={tues:0,passes:0,perdues:0};
let heure=7,meteo='accalmie',tMeteo=0,pluieF=0,brume=0,flocons=0,eclairT=9,flash=0,neigeVue=-1,obscur=0,idDef=1,tFlux=0,camions=[],fileC=[],moralMax=MORAL,comps=[],pontsMine=[],gagnees=99;
const METEOS={pluie:{l:'pluie',p:1},orage:{l:'orage',p:1.7},brouillard:{l:'brouillard',b:1},neige:{l:'neige',f:1},accalmie:{l:'ciel couvert'}};
// Ce que l'interface écoute (remplacé par interface.js ; muet dans les tests)
const ui={dire(){},bandeau(){},maj(){},fin(){},sauver(){},neuf(){}};
const dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),dir8=a=>((Math.round(a/(PI/4))%8)+8)%8;
const nuit=()=>clamp((Math.cos((heure-1)/24*2*PI)+.3)/.95,0,1);
const st=d=>statsDef(d.id,d.niv,d.spe);
const rang=n=>n+mission.depart;                  // place de la vague dans la courbe de difficulté
function composerVague(n){const l=composer({...fr(),dur:fr().dur*mission.k},rang(n),alea);if(mission.type==='fort')for(const g of l)g.c=g.t==='char'||n<2?0:pris(n<4?[0,0,1+n%2]:[0,0,1,2]);return l}
// Point de départ d'un groupe : le nord, ou un flanc pour les forts
const depart=(g,d=0)=>g.c?{x:g.c===1?8:W-8,y:clamp(400+g.x*300+d,380,720)}:{x:clamp(16+g.x*(W-32)+d,8,W-8),y:40};

// L'arsenal ouvert à cet instant. 99 victoires : tout (essais, tests, parties d'avant la 0.5)
const faites=()=>phase==='prep'?vague:vague-1,acces=id=>debloque(id,gagnees,faites()),arsenal=()=>Object.keys(DEFENSES).filter(acces);
const suite=d=>prixNiveau(d.id,d.niv)&&acces('niveau'+(d.niv+2))?prixNiveau(d.id,d.niv):0;   // prix du niveau suivant, 0 s'il n'y en a pas
function nouvellePartie(id,g,apprises=[],victoires=99){
  gagnees=victoires;  mission={...(MISSIONS[id]||missionLibre(id)),id};id=mission.front;comps=apprises.slice();MODS=modsDe(comps);camions=[];fileC=[];pontsMine=[];
  graine=(g===undefined?Date.now():g)>>>0;palette(id);T=0;ennemis=[];defs=[];obus=[];feux=[];fumees=[];fx=[];balles=[];eclairs=[];gazs=[];bombier=null;barrage=0;morts=[];file=[];stats={tues:0,passes:0,perdues:0};idDef=1;secousse=0;flash=0;tEau=tFeu=tLum=tFlux=quart=0;eclairT=9;officiers=[];foule.fill(0);evVague=null;tVague=0;
  fondation(id);garnir();sales.clear();neigeVue=neige;moyennes(0,0,W-1,HT-1);argent=mission.argent+MODS.argent;moralMax=MORAL+MODS.moral;moral=moralMax;vague=0;phase='prep';compte=-1;tirsPrets=0;prochaine=composerVague(1);chemins();etat='jeu';
}
/* ---------- construire ---------- */
function refus(id,x,y){                          // '' si on peut poser, sinon la raison, dite à voix haute
  const p=DEFENSES[id].prix;return argent<p?'Il manque '+(p-argent)+' de matériel.':refusLieu(id,x,y)}
function refusLieu(id,x,y){
  const d=DEFENSES[id];if(!acces(id))return 'Cette défense arrive plus tard.';
  if(x<9||x>W-9||y>HT-14)return 'Hors du champ de bataille.';if(y<NORD)return 'Trop près de la ligne ennemie.';
  if(y>YF-10&&y<YF+26)return 'La tranchée doit rester libre.';
  if(mission.type==='fort'){if(Math.hypot(x-FX,y-FY)<24)return 'Laisse la place au drapeau.';if(x<46||x>W-46)return 'Trop près du bord, l’ennemi arrive par là.'}
  if(mission.type==='convoi'&&Math.abs(y-routeC(x))<(d.trait?10:17))return 'La route doit rester libre.';
  if(ponts.some(p=>p.vif&&Math.abs(p.x-x)<(d.trait?0:20)&&Math.abs(p.y-y)<p.demi))return 'Le pont doit rester libre.';
  if(!d.trait&&eauAt(x,y)>.25)return 'Le sol est noyé ici.';if(d.trait&&eauAt(x,y)>.7)return 'L’eau est trop profonde.';
  if(mAt(x,y)===PIERRE&&hAt(x,y)>.8)return 'Un mur occupe la place.';
  if(!d.trait&&decor.some(q=>q.lourd&&Math.hypot(q.x-x,q.y-y)<20))return 'Un obstacle occupe la place.';
  if(id==='barbeles'){if(fils.some(f=>Math.hypot(f.x-x,f.y-y)<7))return 'Il y a déjà des barbelés.';if(defs.some(q=>Math.hypot(q.x-x,q.y-y)<11))return 'Trop près d’une défense.';return ''}
  if(defs.some(q=>Math.hypot(q.x-x,q.y-y)<(d.ecart+DEFENSES[q.id].ecart)*.82))return 'Trop près d’une autre défense.';
  if(!d.trait&&ennemis.some(e=>Math.hypot(e.x-x,e.y-y)<22))return 'L’ennemi est dessus.';
  return ''}
function poser(id,x,y){
  const r=refus(id,x,y);if(r)return r;const d=DEFENSES[id];argent-=d.prix;fluxSale=true;
  if(id==='barbeles'){fils.push({x,y,v:alea()*4|0,pv:1});S.coupe();ui.maj();return ''}
  if(!d.trait){for(const t of[...arbres])if(Math.hypot(t.x-x,t.y-y)<13){arbres.splice(arbres.indexOf(t),1);decor.unshift({n:'souche',x:t.x,y:t.y,i:0})}
    feuillage();decor=decor.filter(q=>q.lourd||Math.hypot(q.x-x,q.y-y)>16);fils=fils.filter(f=>Math.hypot(f.x-x,f.y-y)>10);
    let h=0,n=0;for(let j=-6;j<=6;j+=3)for(let i=-6;i<=6;i+=3){h+=hAt(x+i,y+j);n++}h/=n;const q=id==='sapeurs'?13:10;for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(inb(x+i|0,y+j|0)&&i*i+j*j<q*q){const k=(y+j|0)*W+(x+i|0);H[k]=h+N[k]*.06;M[k]=id==='sapeurs'?BOIS:BOUE}
    touche(x-q,y-q,x+q,y+q)}
  const o={k:idDef++,id,x,y,niv:MODS.niv[id]||0,base:MODS.niv[id]||0,spe:-1,a:-PI/2,cd:.4,tc:0,gaz:0,pv:0,mal:0,rec:0,cible:null};o.pv=st(o).pv;defs.push(o);S.pelle();ui.maj();return ''}
function ameliorer(d,spe=0){const p=suite(d);if(!p)return prixNiveau(d.id,d.niv)?'Ce niveau arrive plus tard.':'Déjà au plus haut niveau.';if(argent<p)return 'Il manque '+(p-argent)+' de matériel.';const k=d.pv/st(d).pv;argent-=p;d.niv++;if(d.niv>1)d.spe=spe;d.pv=st(d).pv*Math.max(k,.6);S.prend();ui.maj();return ''}
function demonter(d){argent+=valeurReprise(d.id,d.niv,d.pv/st(d).pv,d.base||0);defs.splice(defs.indexOf(d),1);fluxSale=true;S.pelle();ui.maj()}
const zDe=(id,x,y)=>hAt(x,y)+DEFENSES[id].z;
const relever=(r,x,y)=>r*(1+clamp(hAt(x,y),-.6,1.6)*.12);   // une hauteur porte plus loin
const porteeDe=d=>relever(st(d).r,d.x,d.y);
/* ---------- vagues ---------- */
function lancerVague(){
  if(etat!=='jeu'||phase!=='prep')return false;if(compte>0&&vague>0){const p=avance(compte);if(p){argent+=p;ui.dire('Vague lancée en avance : +'+p+'.')}}
  vague++;phase='vague';compte=-1;tVague=0;file=[];const f=fr();
  for(const g of prochaine)for(let i=0;i<g.n;i++)file.push({t:g.t,c:g.c||0,...depart(g,rnd(-16,16)-(i%3-1)*6),d:g.d+i*.42+rnd(.3)});
  if(mission.type==='convoi')for(let i=0,s=vague%2;i<nbCamions(vague);i++)fileC.push({s,d:7+i*5});
  file.sort((a,b)=>b.d-a.d);const e=f.ev.find(e=>e[0]===rang(vague));evVague=e?{n:e[1],t:rnd(6,9)}:null;S.sifflet();ui.maj();return true}
function naitre(q){const c=ENNEMIS[q.t];ennemis.push({t:q.t,x:q.x,y:q.c?q.y:rnd(14,34),a:q.c===1?0:q.c===2?PI:PI/2,p:rnd(4),pv:pvEnnemi(q.t,rang(vague)),max:pvEnnemi(q.t,rang(vague)),c:0,k:rnd(),cd:rnd(1,2),nf:rnd(.12),vu:0,f:null})}
function finVague(){
  phase='prep';const s=solde(rang(vague));argent+=s;peur.forEach((v,i)=>peur[i]=v*.5);
  if(vague>=mission.vagues){etat='fini';ui.fin(true);return}
  prochaine=composerVague(vague+1);compte=26;ui.bandeau('Vague '+vague+' repoussée','+'+s+' de matériel. Les hommes réparent.');fluxSale=true;const n=DEBLOCAGES.filter(d=>d.m===gagnees&&d.v===vague+1);if(n.length)ui.neuf(n);ui.sauver();ui.maj()}
/* ---------- ponts et camions ---------- */
function refusPont(p){if(!p.vif)return 'Ce pont est déjà tombé.';if(p.mine)return 'La charge est déjà posée.';if(ponts.filter(q=>q.vif&&!q.mine).length<2)return 'Garde au moins un pont pour la contre-offensive.';const c=PONT.prix*MODS.pont;return argent<c?'Il manque '+(c-argent)+' de matériel.':''}
function minerPont(p){const r=refusPont(p);if(r)return r;argent-=PONT.prix*MODS.pont;p.mine=1.4;S.pelle();ui.maj();return ''}
function sauterPont(p){p.vif=0;p.mine=0;const d=p.demi-8;for(const j of[-d*.7,0,d*.7])boum(p.x,p.y+j,13,80,true);for(let j=-d;j<=d;j++)for(let i=-14;i<14;i++){const x=p.x+i|0,y=p.y+j|0;if(inb(x,y)){const k=y*W+x;H[k]=Math.min(H[k],-1.55+N[k]*.2);M[k]=BOUE;const c=cAt(x,y);if(!gel)wat[c]=Math.max(wat[c],1)}}touche(p.x-16,p.y-d-2,p.x+16,p.y+d+2);for(let i=0;i<5;i++)decor.push({n:'debris',x:p.x+rnd(-22,22),y:p.y+rnd(-1,1)*(p.demi+6),i:alea()*8|0});ui.bandeau('Pont détruit','Les vagues cherchent un autre passage.')}
function camionTick(c,dt){c.mal-=dt;c.x+=c.s*CAMION.v*dt*(hAt(c.x,routeC(c.x))<-.3?.5:1);c.y=routeC(c.x);c.a=Math.atan2(routeC(c.x+c.s*4)-c.y,c.s*4);if(c.s>0?c.x>W+18:c.x<-18){c.fini=1;argent+=CAMION.prime;stats.camions=(stats.camions||0)+1;S.prend();ui.dire('Camion passé : +'+CAMION.prime+'.');ui.maj()}}
function perdreMoral(n){moral=Math.max(0,moral-n);S.alerte();ui.maj();if(moral<=0&&etat==='jeu'){etat='fini';ui.fin(false)}}
/* ---------- explosions ---------- */
function boum(x,y,R,deg,ami,perce){                    // ami : un tir français épargne les Français
  const mouille=eauAt(x,y)>.12;cratere(x,y,R,.3+R*.04);if(mouille)fx.push({n:'gerbe',x,y,t:0,v:10,k:5});
  fx.push({n:'explosion',x,y,t:mouille?1.5:R<10?1:0,v:14,k:8});eclairs.push({x,y,r:R*7,t:.3});for(let i=0;i<3;i++)fumees.push({n:'fumee',x:x+rnd(-R,R),y:y+rnd(-R,R),t:-i*.12,d:rnd(2,4)});
  for(const f of fils){const q=Math.hypot(f.x-x,f.y-y);if(q<R*1.1)f.pv-=ami?.34:1}fils=fils.filter(f=>f.pv>0);
  decor=decor.filter(d=>{const q=Math.hypot(d.x-x,d.y-y);if(d.anime||d.fixe)return true;if(d.lourd){if(q<R*.8){cratere(d.x,d.y,9,.4);return false}return true}return q>R*.8});
  for(const t of[...arbres]){const q=Math.hypot(t.x-x,t.y-y);if(q<R*.8)tomber(t,Math.atan2(t.y-y,t.x-x));else if(q<R+12&&!t.feu&&!t.brule){if(rnd()<.4&&pluieF<.5)t.feu=rnd(9,17);else if(rnd()<.4)tomber(t,Math.atan2(t.y-y,t.x-x))}}
  for(const e of ennemis){const q=Math.hypot(e.x-x,e.y-y)-(ENNEMIS[e.t].r||3);if(q<R*1.6){const abri=e.c>0&&hAt(e.x,e.y)<-.4?.55:1;toucher(e,deg*(q<R*.5?1:1-(q-R*.5)/(R*1.1)*.75)*abri*(ami?1:.6),perce);if(!ENNEMIS[e.t].lourd&&rnd()<.6)e.c=Math.max(e.c,rnd(.5,1.5))}}
  if(!ami)for(const d of defs){const q=Math.hypot(d.x-x,d.y-y);if(q<R*1.7)blesserDef(d,deg*(1-q/(R*2.2)))}
  if(!ami)for(const c of camions){const q=Math.hypot(c.x-x,c.y-y);if(q<R*1.7)blesserDef(c,deg*(1-q/(R*2.2)))}
  secousse=Math.max(secousse,clamp(R*.25-1,0,5));S.boum(R,x,y)}
function tomber(t,a){arbres.splice(arbres.indexOf(t),1);const L=rnd(28,36);tronc(t.x,t.y,a,L,3,t.feu||t.brule?BRULE:ECORCE);decor.unshift({n:'souche',x:t.x,y:t.y,i:alea()*2|0});if(t.feu)for(let i=0;i<2;i++)feux.push({x:t.x+Math.cos(a)*L*(.3+i*.4),y:t.y+Math.sin(a)*L*(.3+i*.4),t:rnd(6,14),s:rnd(6)});feuillage()}
function toucher(e,deg,perce){if(e.mort)return;const c=ENNEMIS[e.t];if(e.marque>0)deg*=1.25;e.pv-=perce&&c.armure?deg*1.4:degatsRecus(deg,c.armure);e.mal=.12;if(e.pv<=0){e.mort=1;argent+=c.prime;stats.tues++;const g=gAt(e.x,e.y);peur[g]=Math.min(8,peur[g]+.8);if(c.lourd){fx.push({n:'explosion',x:e.x,y:e.y,t:0,v:10,k:8});const m={n:'char',x:e.x,y:e.y,i:0,lourd:1};decor.push(m);bloc(e.x,e.y,14,18,1.5);touche(e.x-16,e.y-20,e.x+16,e.y+20);ui.bandeau('Char détruit','Son épave fait un mur.')}else{morts.push({n:e.t==='cavalier'?'cheval':'de_mort',x:e.x,y:e.y,i:e.t==='cavalier'?0:alea()*8|0});if(morts.length>200)morts.splice(0,40)}ui.maj()}}
function blesserDef(d,deg){if(d.pv<=0)return;d.pv-=deg;d.mal=.15;if(d.camion){if(d.pv<=0){d.fini=1;fx.push({n:'explosion',x:d.x,y:d.y,t:0,v:11,k:8});feux.push({x:d.x,y:d.y,t:8,s:1});ui.bandeau('Camion perdu','Trois points de moral en moins.');perdreMoral(CAMION.moral)}return}if(d.pv<=0){defs.splice(defs.indexOf(d),1);stats.perdues++;fluxSale=true;for(let i=0;i<5;i++)fumees.push({n:'vapeur',x:d.x+rnd(-8,8),y:d.y+rnd(-8,8),t:0,d:rnd(3,6)});for(let i=0;i<3;i++)decor.push({n:'debris',x:d.x+rnd(-9,9),y:d.y+rnd(-9,9),i:alea()*8|0});if(!DEFENSES[d.id].trait)ui.bandeau(DEFENSES[d.id].nom+' : position perdue','');ui.maj()}}
function tirer(x,y,R,deg,ami,vol=1.5,o,perce=0){obus.push({x,y,R,deg,ami,perce,t:vol,d:vol,o});if(!ami||vol>1)S.siffle(x,y)}
/* ---------- défenses ---------- */
function defenseTick(d,dt){
  const c=DEFENSES[d.id],s=st(d);d.mal-=dt;d.rec=Math.max(0,d.rec-dt*5);d.gaz=Math.max(0,d.gaz-dt);
  if(phase==='prep'&&d.pv<s.pv)d.pv=Math.min(s.pv,d.pv+s.pv*dt*.05);
  if(c.repare){d.tc-=dt;if(d.tc<0){d.tc=.5;for(const q of defs)if(q!==d&&dst(q,d)<s.r){const m=st(q).pv;if(q.pv<m)q.pv=Math.min(m,q.pv+s.repare*.5)}for(const f of fils)if(f.pv<1&&dst(f,d)<s.r)f.pv=Math.min(1,f.pv+.06*(1+d.niv))}return}
  if(d.id==='fougasse'){for(const e of ennemis)if(Math.hypot(e.x-d.x,e.y-d.y)<(ENNEMIS[e.t].r||3)+5){defs.splice(defs.indexOf(d),1);boum(d.x,d.y,c.R,s.deg,true);fluxSale=true;return}return}
  d.cd-=dt;d.tc-=dt;
  if(d.tc<0||d.cible&&d.cible.mort){d.tc=.22;d.cible=viser(d,s)}
  const e=d.cible;if(!e){return}
  const but=Math.atan2(e.y-d.y,e.x-d.x);let da=Math.atan2(Math.sin(but-d.a),Math.cos(but-d.a));d.a+=clamp(da,-dt*7,dt*7);
  if(c.lampe||d.cd>0||Math.abs(da)>.35)return;
  d.cd=s.cad*(d.gaz>0&&d.niv<1&&!MODS.masque?2.6:1)*rnd(.9,1.1);d.rec=1;
  if(c.courbe){const v=1.25,k=e.c>0||e.stop?0:v*.8*ENNEMIS[e.t].v*.7,tx=e.x+Math.cos(e.a)*k+rnd(-6,6),ty=e.y+Math.sin(e.a)*k+rnd(-6,6);tirer(tx,ty,s.R,s.deg,true,v,{x:d.x,y:d.y});S.fusee(d.x,d.y);return}
  if(c.R){const v=.1+dst(d,e)/900;tirer(e.x+Math.cos(e.a)*3+rnd(-3,3),e.y+Math.sin(e.a)*3+rnd(-3,3),s.R,s.deg,true,v,{x:d.x,y:d.y,droit:1},s.perce);eclairs.push({x:d.x+Math.cos(d.a)*18,y:d.y+Math.sin(d.a)*18,r:40,t:.12});S.canon(d.x,d.y);return}
  const p=e.c>0?.42:.86,ok=rnd()<p,x=e.x+(ok?0:rnd(-9,9)),y=e.y+(ok?0:rnd(-9,9)),i=d.id==='tirailleurs'?(d.homme=((d.homme||0)+1)%3):0;
  balles.push({x0:d.x+(i?(i===1?-7:7):0),y0:d.y-3,x,y,t:.07});if(ok)toucher(e,s.deg);else fx.push({n:'impact',x,y,t:0,v:12,k:3});
  if(c.cloue)for(const q of ennemis)if(!q.elan&&!ENNEMIS[q.t].armure&&q.c<=0&&Math.abs(q.x-x)<16&&Math.abs(q.y-y)<16&&rnd()<s.cloue)q.c=rnd(.5,1.3);
  c.cloue?S.balle(d.x,d.y):S.fusil(d.x,d.y)}
function viser(d,s){                             // le plus avancé qu'on voit vraiment
  const c=DEFENSES[d.id],r=relever(s.r,d.x,d.y),z=zDe(d.id,d.x,d.y);let l=[];
  for(const e of ennemis){if(e.mort)continue;const q=dst(e,d);if(q<(c.min||0)||q>(c.lampe?r:porteeVue(r,obscur,e.vu>0||q<60)))continue;let v=fluxP[gAt(e.x,e.y)]+q*.05;if(c.R&&!c.courbe&&ENNEMIS[e.t].armure)v-=60;if(e===d.cible)v-=3;if(c.lampe&&e.vu>0)v+=25;l.push([v,e])}
  l.sort((a,b)=>a[0]-b[0]);for(let i=0;i<l.length&&i<9;i++){const e=l[i][1];if(c.courbe||vue(d.x,d.y,z,e.x,e.y,hAt(e.x,e.y)+(ENNEMIS[e.t].r?2:e.c>0?.45:1.5)))return e}return null}
/* ---------- assaillants ---------- */
function ennemiTick(e,dt){
  const c=ENNEMIS[e.t],g=gAt(e.x,e.y);e.mal-=dt;e.vu-=dt;e.elan=0;
  e.marque=(e.marque||0)-dt;if(arrive(e.x,e.y)){e.mort=1;stats.passes++;ui.passe(e);perdreMoral(c.moral||1);return}
  if(!c.lourd)for(const o of officiers)if(o!==e&&!o.mort&&Math.hypot(o.x-e.x,o.y-e.y)<ENNEMIS.officier.elan){e.elan=1;break}
  e.cd-=dt;e.stop=0;
  // il s'en prend aux défenses à portée
  const pt=c.tir||c.grenade||c.feu||c.canon||14;e.ct=(e.ct||0)-dt;if(e.ct<0){e.ct=.4;e.but=null;let q=pt;for(const d of camions.length?[...camions,...defs]:defs){if(d.id==='fougasse')continue;const l=dst(d,e);if(l<q&&(c.grenade||l<16||vue(e.x,e.y,hAt(e.x,e.y)+(c.r?2.2:1.5),d.x,d.y,hAt(d.x,d.y)+1.3))){q=l;e.but=d}}}
  if(e.but&&e.but.pv>0&&e.y>70){const d=e.but,l=dst(d,e);if(c.arret)e.stop=1;
    if(e.cd<0){if(c.canon){e.cd=3.6;tirer(d.x+rnd(-5,5),d.y+rnd(-5,5),9,26,false,.35,{x:e.x,y:e.y,droit:1});S.canon(e.x,e.y)}
      else if(c.grenade){e.cd=3.4;tirer(d.x+rnd(-7,7),d.y+rnd(-7,7),7,15,false,.9,{x:e.x,y:e.y})}
      else if(c.feu){e.cd=.12;blesserDef(d,2.3);const k=rnd();feuFx(e.x+(d.x-e.x)*k,e.y+(d.y-e.y)*k)}
      else if(c.tir){e.cd=c.arret?.3:1.3;balles.push({x0:e.x,y0:e.y,x:d.x+rnd(-5,5),y:d.y+rnd(-5,5),t:.07,e:1});blesserDef(d,c.deg);if(c.arret)S.balle(e.x,e.y)}
      else if(l<15){e.cd=.6;blesserDef(d,c.r?6:3)}}}
  if(e.c>0){e.c-=dt*(e.elan?3:1);return}if(e.stop)return;
  const flux=c.lourd?fluxC:fluxP,k=suivant(e.x,e.y,flux,!c.lourd),tx=(k%GW)*8+4+(e.k-.5)*6,ty=(k/GW|0)*8+4,but=Math.atan2(ty-e.y,tx-e.x),da=Math.atan2(Math.sin(but-e.a),Math.cos(but-e.a));e.a+=clamp(da,-dt*(c.lourd?1.1:6),dt*(c.lourd?1.1:6));
  const h=hAt(e.x,e.y),m=hAt(e.x+Math.cos(e.a)*4,e.y+Math.sin(e.a)*4)-h,eau=eauAt(e.x,e.y),sol_=mAt(e.x,e.y);let v=c.v*(.9+e.k*.2)*(e.elan?1.22:1);
  if(c.lourd)v*=eau>.5?.4:1;else v*=1/(1+Math.max(0,m)*(sol_===PIERRE?2.4:1))*(sol_===BOIS?1.06:1-fr().glu*mud[cAt(e.x,e.y)])*(eau>.6?.42:eau>.15?.7:1);
  if((e.nf-=dt)<0){e.nf=.13;e.f=null;for(const f of fils)if(Math.abs(f.x-e.x)<(c.r||0)+7&&Math.abs(f.y-e.y)<(c.r||0)+6){e.f=f;break}}
  if(e.f){if(c.lourd)e.f.pv=0;else{v*=c.r?.1:.17;e.f.pv-=dt*(c.coupe||1)/7*MODS.fil}if(e.f.pv<=0){fils=fils.filter(f=>f.pv>0);e.f=null;fluxSale=true}}
  if(Math.abs(da)>1.2&&c.lourd)v*=.3;
  e.x=clamp(e.x+Math.cos(e.a)*v*dt,5,W-5);e.y+=Math.sin(e.a)*v*dt;e.p+=dt*v/(c.r?7:4.6);
  if(c.lourd)for(const t of[...arbres])if(dst(t,e)<14)tomber(t,e.a);
  if(!c.r&&rnd()<dt*.03&&(hAt(e.x,e.y)<-.4))e.c=rnd(.4,1.2)}
let officiers=[];const feuFx=(x,y)=>{fx.push({n:'feu',x,y,t:rnd(3),v:14,k:6});eclairs.push({x,y,r:26,t:.15})};
/* ---------- événements ---------- */
const EVS={
  barrage(){barrage=9*MODS.contre;ui.bandeau('Tir de barrage','L’artillerie ennemie cherche tes positions.')},
  gaz(){for(let i=0;i<30;i++)gazs.push({x:rnd(W),y:rnd(330,460),vy:rnd(13,20),t:rnd(24,34),f:rnd(4)});ui.bandeau('Gaz !','Les défenses sans masque tirent au ralenti. Le niveau 2 protège.')},
  avion(){const y=defs.length?pris(defs).y:rnd(400,700),g=rnd()<.5;bombier={x:g?-50:W+50,y,vx:g?105:-105,vy:rnd(-6,6),b:.4};S.avion();ui.bandeau('Avion !','Il bombarde une ligne entière.')}};
/* ---------- artillerie du joueur ---------- */
function artillerie(x,y){if(!acces('artillerie'))return 'L’artillerie arrive plus tard.';if(tirsPrets>0)return 'L’artillerie recharge : '+Math.ceil(tirsPrets)+' s.';tirsPrets=ARTILLERIE.attente*MODS.attente;for(let i=0;i<ARTILLERIE.obus+MODS.obus;i++){const a=rnd(6.3),d=Math.sqrt(rnd())*ARTILLERIE.rayon;tirer(clamp(x+Math.cos(a)*d,4,W-4),clamp(y+Math.sin(a)*d,40,YF-20),ARTILLERIE.R,ARTILLERIE.deg,true,1.3+i*.22)}ui.maj();return ''}
/* ---------- un pas ---------- */
let tEau=0,tFeu=0,tLum=0;
function tick(dt){
  T+=dt;tEau+=dt;if(tEau>.0625){tEau=0;eauTick()}
  heure=(heure+dt/24)%24;tMeteo-=dt;if(tMeteo<0){const l=fr().meteos.filter(k=>k!==meteo);if(l.length)meteo=pris(l);tMeteo=rnd(45,75)}
  const m=METEOS[meteo],pas=dt*.25,vers=(a,b)=>a+clamp(b-a,-pas,pas);pluieF=vers(pluieF,m.p||0);brume=vers(brume,m.b||0);flocons=vers(flocons,m.f||0);S.pluie(pluieF);
  neige=clamp(neige+(fr().froid&&flocons<.5?0:1)*dt*(flocons>.5?.03:pluieF>.5?-.03:-.004),0,.9);const g=neige>.42;if(Math.abs(neige-neigeVue)>.09||g!==gel){neigeVue=neige;gel=g;salir(0,0,W-1,HT-1)}
  flash=Math.max(0,flash-dt*2.2);if(meteo==='orage'){eclairT-=dt;if(eclairT<0){eclairT=rnd(6,13);flash=1;S.tonnerre()}}
  obscur=visibiliteDe(nuit(),brume,flocons);tirsPrets=Math.max(0,tirsPrets-dt);
  if(etat==='jeu'){
    if(phase==='prep'){for(const p of ponts)if(p.mine>0&&(p.mine-=dt)<=0)sauterPont(p);if(compte>0){compte-=dt;if(compte<=0){compte=0;lancerVague()}}}
    else{tVague+=dt;while(file.length&&file[file.length-1].d<=tVague)naitre(file.pop());if(evVague&&(evVague.t-=dt)<0){EVS[evVague.n]();evVague=null}while(fileC.length&&fileC[0].d<=tVague){const c=fileC.shift(),s=c.s?1:-1,x=s>0?-14:W+14;camions.push({camion:1,x,y:routeC(x),s,a:0,pv:CAMION.pv,mal:0})}for(const c of camions)camionTick(c,dt);camions=camions.filter(c=>!c.fini);for(const p of ponts)if(p.mine>0&&(p.mine-=dt)<=0)sauterPont(p);
    if(etat==='jeu'&&!file.length&&!fileC.length&&!camions.length&&!ennemis.length&&!obus.some(o=>!o.ami))finVague()}}
  tFlux-=dt;if(fluxSale&&tFlux<0){tFlux=.5;chemins()}
  // qui est éclairé ?
  tLum-=dt;if(tLum<0){tLum=.25;officiers=ennemis.filter(e=>e.t==='officier');foule.fill(0);for(const e of ennemis){const k=gAt(e.x,e.y);if(foule[k]<9)foule[k]++;
    if(obscur>.12){for(const f of eclairs)if(Math.hypot(f.x-e.x,f.y-e.y)<f.r)e.vu=.8;for(const t of arbres)if(t.feu&&dst(t,e)<56)e.vu=.4;for(const d of defs)if(d.id==='projecteur'&&d.cible){const s=porteeDe(d),l=dst(d,e),a=Math.atan2(e.y-d.y,e.x-d.x);if(l<s&&Math.abs(Math.atan2(Math.sin(a-d.a),Math.cos(a-d.a)))<st(d).large&&vue(d.x,d.y,zDe(d.id,d.x,d.y),e.x,e.y,hAt(e.x,e.y)+1.6)){e.vu=.5;if(st(d).marque)e.marque=.5}}}}}
  for(const d of[...defs])if(d.pv>0)defenseTick(d,dt);
  for(const e of[...ennemis]){if(!e.mort)ennemiTick(e,dt);if(etat!=='jeu'&&etat!=='fini')break}ennemis=ennemis.filter(e=>!e.mort);
  for(const o of obus){o.t-=dt;if(o.t<=0){o.fini=1;boum(o.x,o.y,o.R,o.deg,o.ami,o.perce)}}obus=obus.filter(o=>!o.fini);
  if(barrage>0){barrage-=dt;if(rnd()<dt*1.5){const d=defs.length&&rnd()<.75?pris(defs):{x:rnd(W),y:rnd(400,YF-40)};tirer(clamp(d.x+rnd(-34,34),4,W-4),clamp(d.y+rnd(-34,34),120,YF-22),rnd(9,14),22,false)}}
  if(bombier){const b=bombier;b.x+=b.vx*dt;b.y+=b.vy*dt;b.b-=dt;if(b.b<0&&b.x>0&&b.x<W){b.b=.5;tirer(b.x,clamp(b.y+rnd(-10,10),120,YF-20),rnd(9,12),24,false,.9)}if(b.x<-70||b.x>W+70)bombier=null}
  for(const z of gazs){z.t-=dt;const creux=hAt(z.x,z.y)<-.4;z.y+=z.vy*dt*(creux?.3:1);z.x+=Math.sin(T+z.f*3)*4*dt;for(const d of defs)if(Math.abs(d.x-z.x)<16&&Math.abs(d.y-z.y)<16)d.gaz=1.5}gazs=gazs.filter(z=>z.t>0&&z.y<HT);
  for(const e of eclairs)e.t-=dt;eclairs=eclairs.filter(e=>e.t>0);for(const f of fx)f.t+=dt*f.v;fx=fx.filter(f=>f.t<f.k);
  for(const f of fumees){f.t+=dt;f.x+=dt*4;f.y-=dt*2.5}fumees=fumees.filter(f=>f.t<f.d);if(fumees.length>120)fumees.splice(0,fumees.length-120);for(const b of balles)b.t-=dt;balles=balles.filter(b=>b.t>0);
  tFeu-=dt;const prop=tFeu<0;if(prop)tFeu=.45;
  for(const t of[...arbres])if(t.feu){t.feu-=dt;t.brule=1;if(prop){fumees.push({n:'vapeur',x:t.x+rnd(-7,7),y:t.y-4,t:0,d:rnd(3,5)});for(const u of arbres)if(!u.feu&&!u.brule&&pluieF<.5&&dst(t,u)<30&&rnd()<.045)u.feu=rnd(9,16);for(const e of ennemis)if(dst(e,t)<11)toucher(e,2)}if(t.feu<=0)tomber(Object.assign(t,{feu:.01}),rnd(2*PI))}
  for(const f of feux){f.t-=dt;if(prop)for(const e of ennemis)if(dst(e,f)<9)toucher(e,2)}feux=feux.filter(f=>f.t>0);
  for(let i=0;i<peur.length;i+=1)if(peur[i]>0)peur[i]=Math.max(0,peur[i]-dt*.02);
  secousse=Math.max(0,secousse-dt*14)}
ui.passe=()=>{};
/* ---------- sauvegarde (au repos seulement : entre deux vagues) ---------- */
const etatPartie=()=>({v:2,gagnees,mission:mission.id,comps,ponts,ph:plan.ph,moralMax,front,graine,argent,moral,vague,compte,prochaine,tirsPrets,heure,meteo,neige,nappe,pluieF,brume,flocons,arbres,fils,decor,defs:defs.map(({cible,...d})=>d),morts,stats,idDef,H,M,N,wat,mud});
function restaurer(p){
  if(!p||!FRONTS[p.front]||!p.H||p.H.length!==H.length||p.v>2)return false;
  if(p.v===1)p={...p,mission:p.front,comps:[],ponts:[],ph:0,moralMax:MORAL};   // 0.1.x : une bataille libre, qu'on peut finir
  mission={...(MISSIONS[p.mission]||missionLibre(p.front)),id:p.mission};comps=p.comps;gagnees=p.gagnees??99;MODS=modsDe(comps);ponts=p.ponts;plan={ph:p.ph,murs:[],ponts:[]};moralMax=p.moralMax;camions=[];fileC=[];palette(p.front);({graine,argent,moral,vague,compte,prochaine,tirsPrets,heure,meteo,neige,nappe,pluieF,brume,flocons,arbres,fils,decor,morts,stats,idDef}=p);
  nappeMax=fr().eau[1];H.set(p.H);M.set(p.M);N.set(p.N);wat.set(p.wat);mud.set(p.mud);defs=p.defs.map(d=>({...d,cible:null}));ennemis=[];obus=[];feux=[];fumees=[];fx=[];balles=[];eclairs=[];gazs=[];bombier=null;barrage=0;file=[];evVague=null;phase='prep';if(vague>0&&!(compte>4))compte=26;gel=neige>.42;neigeVue=neige;tMeteo=50;vu.fill(-9);peur.fill(0);moyennes(0,0,W-1,HT-1);sales.clear();feuillage();chemins();etat='jeu';return true}
