'use strict';
// Règles pures : aucun état, aucun hasard, aucun écran. Testées par test/regles.test.mjs.
const statsDef=(id,niv)=>{const d=DEFENSES[id],n=NIVEAUX[niv];return{r:Math.round((d.r||0)*n.r),deg:(d.deg||0)*n.deg,pv:Math.round((d.pv||1)*n.pv),repare:(d.repare||0)*n.deg}};
const prixNiveau=(id,niv)=>niv+1<NIVEAUX.length&&!DEFENSES[id].trait?Math.round(DEFENSES[id].prix*NIVEAUX[niv+1].prix/5)*5:0;
const investi=(id,niv)=>{let s=DEFENSES[id].prix;for(let i=0;i<niv;i++)s+=prixNiveau(id,i);return s};
const valeurReprise=(id,niv,etat)=>Math.floor(investi(id,niv)*REPRISE*(.4+.6*etat));
const degatsRecus=(deg,armure)=>Math.max(deg*.25,deg-(armure||0));
const solde=n=>30+n*6;                                // versé quand une vague est repoussée
const avance=reste=>Math.max(0,Math.floor(reste));    // prime pour une vague lancée en avance
const etoiles=m=>m<=0?0:m>=MORAL*.85?3:m>=MORAL*.45?2:1;
const visibiliteDe=(nuit,brume,flocons)=>Math.max(0,Math.min(1,nuit*.85+brume*.6+flocons*.2));   // 0 : on voit tout, 1 : on ne voit rien
const porteeVue=(r,obs,eclaire)=>eclaire?r:r*(1-.45*obs);
