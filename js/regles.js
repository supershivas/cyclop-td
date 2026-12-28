'use strict';
// Règles pures : aucun hasard, aucun écran. Seule entrée partagée : MODS, les effets des compétences choisies pour la mission.
function modsDe(liste){                               // additionne les effets des compétences apprises
  const m={deg:{},r:{},cad:{},niv:{},pv:1,cloue:1,moral:0,attente:1,obus:0,perce:0,contre:1,argent:0,nuit:0,reprise:0,solde:1,ameli:1};
  for(const id of liste)for(const[k,v]of Object.entries(COMPETENCES[id]?COMPETENCES[id].mod:{}))if(typeof v==='object')for(const q in v)m[k][q]=(m[k][q]||(k==='niv'?0:1))*(k==='niv'?0:v[q])+(k==='niv'?v[q]:0);else m[k]=v;
  return m}
let MODS=modsDe([]);
const compsDe=l=>(l||[]).map(k=>({fils:'nuit',masques:'volonte'})[k]||k);   // 0.35.0 : « Fil épais » est devenu « Équipe de nuit », et en 0.36.0 « Masques à gaz », « Tir à volonté » : les étoiles dépensées restent
const speDe=(id,niv,spe)=>niv>1&&SPECIALITES[id]&&SPECIALITES[id][spe]||{};
const RIEN4={};
const statsDef=(id,niv,spe=-1)=>{const d=DEFENSES[id],n=NIVEAUX[niv],q=speDe(id,niv,spe);return{r:Math.round((d.r||0)*n.r*(MODS.r[id]||1)*(q.r||1)),deg:(d.deg||0)*n.deg*(MODS.deg[id]||1)*(q.deg||1)*(d.heros?forceHeros(hero?.niv||1):1),pv:Math.round((d.pv||1)*n.pv*MODS.pv*(q.pv||1)*(d.heros?forceHeros(hero?.niv||1):1)),v:(d.v||0)*(q.v||1)*(niv>0&&NIVEAU2[id]?.v||1),pied:q.pied||d.pied||0,n4:niv>2&&NIVEAU4[id]?NIVEAU4[id][Math.max(0,spe)]:RIEN4,appris:niv>0&&!!NIVEAU2[id],rafale:(d.rafale||0)+(niv>0&&d.rafale&&NIVEAU2[id]?.rafale||0),tour:(d.tour||0)*(niv>0&&NIVEAU2[id]?.tour||1),gren:q.gren||0,melee:q.melee||1,repare:(d.repare||0)*n.deg*(q.repare||1),cad:(d.cad||0)*(MODS.cad[id]||1)*(q.cad||1),pause:(d.pause||0)*(MODS.cad[id]||1)*(q.cad||1),R:(d.R||0)*(q.R||1),cloue:(d.cloue||0)*(id==='mitrailleuse'?MODS.cloue:1)*(q.cloue||1),perce:id==='canon'&&(MODS.perce||q.perce)?1:0,marque:q.marque||0,large:(.24+niv*.08)*(q.large||1)}};
const prixBrut=(id,niv)=>niv+1<NIVEAUX.length&&!DEFENSES[id].trait?Math.round(DEFENSES[id].prix*NIVEAUX[niv+1].prix/5)*5:0;
const prixNiveau=(id,niv)=>Math.round(prixBrut(id,niv)*MODS.ameli/5)*5;
const investi=(id,niv,base=0)=>{let s=DEFENSES[id].prix;for(let i=base;i<niv;i++)s+=prixNiveau(id,i);return s};
const valeurReprise=(id,niv,etat,base=0)=>Math.floor(investi(id,niv,base)*(MODS.reprise||REPRISE)*(.4+.6*etat));
// Les hommes s'endurcissent au fil des vagues, sans rapporter plus : sinon l'avance du joueur se creuse toute seule
const pvEnnemi=(t,rang)=>ENNEMIS[t].pv*(1+ENDURCI*Math.max(0,rang-1));
// Hommes encore debout dans une section, d'après sa solidité
const debouts=(pv,max,n=4)=>Math.max(1,Math.min(n,Math.ceil(pv/max*n-1e-6)));
// L'obus du canon (0.39.0, demande de Jérôme) : fait pour le blindé et l'arme lourde, il éparpille à peine les soldats
const contre=(e,pied)=>{const c=ENNEMIS[e.t];return c.armure||c.lourd?BLINDE:c.arme?1:pied};
const degatsRecus=(deg,armure)=>Math.max(deg*.25,deg-(armure||0));
const solde=n=>Math.round((30+n*6)*MODS.solde);       // versé quand une vague est repoussée
const avance=reste=>Math.max(0,Math.floor(reste));    // prime pour une vague lancée en avance
const etoiles=(m,max=MORAL)=>m<=0?0:m>=max*.85?3:m>=max*.45?2:1;
const visibiliteDe=(nuit,brume,flocons)=>Math.max(0,Math.min(1,nuit*.85+brume*.6+flocons*.2));   // 0 : on voit tout, 1 : on ne voit rien
const porteeVue=(r,obs,eclaire)=>eclaire?r:r*(1-.45*obs);
// Déblocages : g missions gagnées, f vagues repoussées dans la mission en cours
const debloque=(id,g,f=0)=>{const d=DEBLOCAGES.find(q=>q.id===id);return !d||g>d.m||g===d.m&&f>=(d.v?d.v-1:0)};
const gagneesDe=res=>Object.keys(MISSIONS).filter(m=>res[m]&&res[m].e).length;
// Campagne : etoilesGagnees = {mission: {e, v}}, comps = compétences apprises
const totalEtoiles=res=>Object.keys(MISSIONS).reduce((a,m)=>a+(res[m]&&res[m].e||0),0);
const depensees=comps=>comps.reduce((a,c)=>a+(COMPETENCES[c]?COMPETENCES[c].prix:0),0);
// Un seul chemin (demande de Jérôme) : seules s'ouvrent les suites de la mission gagnée la plus avancée. Gagner d'un côté ferme donc l'autre pour de bon ; perdre ne ferme rien. Ce qui est gagné se rejoue toujours.
const etapeDe=(()=>{let e=null;return m=>{if(!e){e={};let l=[PREMIERE],n=0;while(l.length&&n<30){for(const q of l)e[q]=n;l=[...new Set(l.flatMap(q=>MISSIONS[q].suites))];n++}}return e[m]??-1}})();
const ouverte=(m,res,l)=>{if(MISSIONS[m]?.secret)return secreteOuverte(m,res,l);if(m===PREMIERE||res[m]&&res[m].e)return true;const g=Object.keys(MISSIONS).filter(p=>res[p]&&res[p].e),n=Math.max(-1,...g.map(etapeDe));return g.some(p=>etapeDe(p)===n&&MISSIONS[p].suites.includes(m))};
const autreChemin=(m,res)=>!(res[m]&&res[m].e)&&!MISSIONS[m].secret&&Object.keys(MISSIONS).some(p=>p!==m&&!(res[p]&&res[p].e)&&ouverte(p,res));   // y a-t-il un choix à faire ici ?
function refusComp(id,comps,res){const c=COMPETENCES[id];if(comps.includes(id))return 'Déjà apprise.';if(c.apres&&!c.apres.some(a=>comps.includes(a)))return 'Apprends d’abord '+c.apres.map(a=>COMPETENCES[a].nom).join(' ou ')+'.';const l=totalEtoiles(res)-depensees(comps);return l<c.prix?(c.prix-l>1?'Il manque '+(c.prix-l)+' étoiles.':'Il manque une étoile.'):''}
// Rendre une compétence n'est possible que si rien n'en dépend
const rendable=(id,comps)=>{if(!comps.includes(id))return false;const r=comps.filter(c=>c!==id);return r.every(c=>!COMPETENCES[c].apres||COMPETENCES[c].apres.some(a=>r.includes(a)))};

// Bonus : b = {id: niveau}. Un choix est dû par mission gagnée ; le tirage se déduit de la campagne, donc recharger la page ne le change pas.
const niveauxBonus=b=>Object.values(b).reduce((a,n)=>a+n,0);
const bonusDus=(res,b)=>Math.max(0,Math.min(gagneesDe(res),Object.keys(BONUS).length*3)-niveauxBonus(b));
// Les cartes pouvoir se collectionnent, une seule part en mission (demande de Jérôme, 0.29.0) : celle qu'on choisit au départ, sinon celle d'avant.
const pouvoirsDe=b=>Object.keys(b).filter(k=>BONUS[k]?.p&&b[k]>0);
const carteDe=(b,c)=>{const l=pouvoirsDe(b);return l.includes(c)?c:l[0]||''};
const bonusPour=(b,c)=>Object.fromEntries(Object.entries(b).filter(([k])=>!BONUS[k]?.p||k===carteDe(b,c)));
function offreBonus(b,g){                             // trois bonus différents ; dès qu'on en a un, l'un des trois permet de le monter
  const n=niveauxBonus(b);let s=(g^(n+1)*2654435761)>>>0;const al=()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const nbP=Object.keys(b).filter(k=>BONUS[k]?.p).length,l=Object.keys(BONUS).filter(k=>(b[k]||0)<3&&n+1>=(BONUS[k].m||0)),tire=q=>q.splice(al()*q.length|0,1)[0],o=[],connus=l.filter(k=>b[k]);
  if(connus.length)o.push(tire(connus));const neufs=l.filter(k=>BONUS[k].p&&!b[k]);if(!nbP&&neufs.length)o.push(tire(neufs));   // tant qu'il n'a aucune carte pouvoir, on lui en propose une
  const reste=l.filter(k=>!o.includes(k));while(o.length<3&&reste.length)o.push(tire(reste));
  for(let i=o.length-1;i>0;i--){const j=al()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}return o}

// Après une vague qui a coûté du moral, l'arrière envoie du matériel : sans cela, une ligne enfoncée ne s'en remettait jamais.
const renfort=perdu=>Math.min(150,Math.max(0,perdu)*15);
