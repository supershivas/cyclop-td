// Mesure l'équilibrage : deux robots jouent chaque front. node outils/equilibre.mjs [parties] [front]
//   soigneux : place là où l'on voit les chemins, varie, améliore ; hasard : pose n'importe quoi n'importe où.
// Cible : le soigneux gagne environ 8 fois sur 10, le hasard rarement.
import { creerMonde } from './monde-node.mjs';
const n = +(process.argv[2] || 6), seul = process.argv[3];
const m = creerMonde();
m.faire(`
function robot(front_,g,soin){
  nouvellePartie(front_,g);let s=g*7919+13;const al=()=>(s=(s*16807)%2147483647)/2147483647;const f=fr();
  const quoi=()=>{const c=id=>defs.filter(d=>d.id===id).length,ok=id=>f.dispo.includes(id);
    if(!soin)return pris2(f.dispo.filter(i=>i!=='projecteur'&&i!=='sapeurs'));
    if(c('tirailleurs')<2)return'tirailleurs';if(c('mitrailleuse')<1)return'mitrailleuse';if(ok('projecteur')&&c('projecteur')<1&&vague>=2)return'projecteur';if(ok('crapouillot')&&c('crapouillot')<1)return'crapouillot';if(c('canon')<1)return'canon';if(c('mitrailleuse')<3)return'mitrailleuse';if(c('sapeurs')<1&&vague>4)return'sapeurs';if(c('canon')<3)return'canon';if(ok('crapouillot')&&c('crapouillot')<3)return'crapouillot';return al()<.5?'mitrailleuse':'canon'};
  const pris2=a=>a[al()*a.length|0];
  const depenser=()=>{let garde=30;while(garde--){
      if(soin&&vague>2&&defs.length>5&&al()<.55){const l=defs.filter(d=>prixNiveau(d.id,d.niv)&&prixNiveau(d.id,d.niv)<=argent&&d.id!=='projecteur');if(l.length){ameliorer(pris2(l));continue}}
      const id=quoi();if(argent<DEFENSES[id].prix)break;
      let best=null,q=-1;const pts=[];for(let x=20;x<W;x+=44)pts.push(...trajet(x,40,fluxP));
      for(let k=0;k<(soin?26:1);k++){const x=12+al()*(W-24),y=soin?560+al()*250:190+al()*640;if(refus(id,x,y))continue;let v=0;if(soin){const r=relever(statsDef(id,0).r,x,y),z=zDe(id,x,y);for(let i=0;i<pts.length;i+=6){const d=Math.hypot(pts[i]-x,pts[i+1]-y);if(d<r&&d>(DEFENSES[id].min||0)&&(DEFENSES[id].courbe||id==='sapeurs'||vue(x,y,z,pts[i],pts[i+1],hAt(pts[i],pts[i+1])+1.5)))v++}for(const d of defs)if(Math.hypot(d.x-x,d.y-y)<34)v*=.8}if(v>q){q=v;best=[x,y]}}
      if(best)poser(id,...best)}};
  let t=0;while(etat==='jeu'&&t<60*2400){if(phase==='prep'){depenser();lancerVague()}tick(1/60);t++;if(soin&&t%60===0&&tirsPrets<=0&&ennemis.length>6){let b=null,q=0;for(const e of ennemis){if(e.y<200)continue;const v=ennemis.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<46).length;if(v>q){q=v;b=e}}if(q>4)artillerie(b.x,b.y+30)}if(!soin&&t%600===0)depenser();if(t%600===0&&soin&&phase==='vague')depenser()}
  return{vague,moral,tues:stats.tues,perdues:stats.perdues,argent,min:t/3600,defs:defs.length}}
`);
for (const f of ['ardennes', 'ypres', 'vosges', 'somme', 'verdun', 'passchendaele']) {
  if (seul && seul !== f) continue;
  for (const soin of [1, 0]) {
    const r = []; for (let i = 1; i <= n; i++) r.push(m.faire(`robot('${f}',${i * 101},${soin})`));
    const g = r.filter(x => x.moral > 0).length, moy = k => (r.reduce((a, x) => a + x[k], 0) / n).toFixed(1);
    console.log(f.padEnd(14), soin ? 'soigneux' : 'hasard  ', `gagne ${g}/${n}`, 'vagues', r.map(x => x.vague + (x.moral ? '(' + x.moral + ')' : '')).join(' '), '| perdues', moy('perdues'), 'argent', moy('argent'), 'min', moy('min'));
  }
}
