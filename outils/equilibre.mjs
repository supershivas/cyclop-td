// Mesure l'équilibrage : deux robots jouent chaque mission. node outils/equilibre.mjs [parties] [mission,mission… ou tout] [facile|normal|dur] [soin|borne] [héros imposé]
//   borne : aussi soigneux, mais concentre tout au centre pendant toute la partie. Il doit perdre nettement plus souvent, sinon les assauts ne demandent aucune stratégie.
//   La suite de nombres : les cœurs restants à chaque préparation. Une bonne courbe descend jusqu'au bout, pas seulement au début.
//   Les compétences supposées : deux étoiles par mission déjà franchie sur le chemin le plus court.
//   soigneux : place là où l'on voit les chemins, varie, améliore ; hasard : pose n'importe quoi n'importe où.
// Cible : le soigneux gagne environ 8 fois sur 10, le hasard rarement.
import { creerMonde } from './monde-node.mjs';
const n = +(process.argv[2] || 6), seul = process.argv[3] === 'tout' ? '' : process.argv[3], dif = process.argv[4] || 'normal', borne = process.argv[5] === 'borne', soins = process.argv[5] ? [1] : [1, 0];
const heros_ = process.argv[6] || '';
const m = creerMonde();
m.faire(`
const ORDRE=['tireurs','depot','bandes','reglage','beton','explosifs','volonte','croises','observateurs','perforants','veterans','tenir'];
  function profondeur(id){if(MISSIONS[id].secret)return id==='treve'?6:10;let n=0,l=[PREMIERE];while(!l.includes(id)&&n<20){l=l.flatMap(m=>MISSIONS[m].suites);n++}return n}
  function acquises(id){let e=profondeur(id)*2;const c=[];for(const k of ORDRE){if(COMPETENCES[k].prix>e)break;e-=COMPETENCES[k].prix;c.push(k)}return c}
  function robot(front_,g,soin){
  const b_={};for(let i=0;i<profondeur(front_);i++){const o=offreBonus(b_,g*31);const k=o[(g+i)%o.length];b_[k]=(b_[k]||0)+1}nouvellePartie(front_,g,acquises(front_),profondeur(front_),'${dif}',bonusPour(b_,pouvoirsDe(b_).sort((x,y)=>b_[y]-b_[x])[0]),(()=>{const n=profondeur(front_);return n<1?null:{id:HEROS['${heros_}']?'${heros_}':(l=>l[g%l.length])(Object.keys(HEROS).filter(k=>HEROS[k].m<=n)),niv:Math.min(5,1+Math.floor(n/2))}})());const coeurs=[];let s=g*7919+13;const al=()=>(s=(s*16807)%2147483647)/2147483647;const f=fr();
  const gros=!!(f.chars||mission.boss||f.troupe.some(t=>t[0]==='cuirasse'));const quoi=()=>{const c=id=>defs.filter(d=>d.id===id).length,ok=acces;
    if(!soin)return pris2(arsenal().filter(i=>i!=='projecteur'&&i!=='sapeurs'));
    if(c('tirailleurs')<2)return'tirailleurs';if(!ok('mitrailleuse'))return'tirailleurs';if(c('mitrailleuse')<1)return'mitrailleuse';if(ok('projecteur')&&c('projecteur')<1&&vague>=2)return'projecteur';if(ok('crapouillot')&&c('crapouillot')<1)return'crapouillot';if(ok('canon')&&c('canon')<1)return'canon';if(ok('section')&&c('section')<1+(vague>5))return'section';if(ok('auto')&&c('auto')<1&&vague>3)return'auto';if(ok('schneider')&&c('schneider')<1&&vague>5)return'schneider';if(c('mitrailleuse')<3)return'mitrailleuse';if(ok('sapeurs')&&c('sapeurs')<1&&vague>4)return'sapeurs';if(ok('canon')&&c('canon')<(gros?3:1))return'canon';if(ok('crapouillot')&&c('crapouillot')<3)return'crapouillot';return al()<.5||!ok('canon')||!gros?'mitrailleuse':'canon'};
  const pris2=a=>a[al()*a.length|0];
  const depenser=()=>{let garde=30;while(garde--){
      if(soin&&vague>2&&defs.length>5&&al()<.55){const l=defs.filter(d=>suite(d)&&suite(d)<=argent&&d.id!=='projecteur');if(l.length){{const d=pris2(l);ameliorer(d,al()*2|0)};continue}}
      const id=quoi();if(argent<DEFENSES[id].prix)break;
      let best=null,q=-1;const pts=[];for(const q of prochaine.length?(${borne}?[{x:.5,c:0}]:prochaine):[{x:.5}]){for(const l of trajetsDe(q))pts.push(...l)}if(!${borne}&&soin&&mission.type==='fort'&&vague<3)for(const c of[1,2])for(const x of[.3,.7]){for(const l of trajetsDe({c,x}))pts.push(...l)}
      const couv=[];if(soin)for(let i=0;i<pts.length;i+=6){let c=0;for(const d of defs)if(Math.hypot(pts[i]-d.x,pts[i+1]-d.y)<porteeDe(d))c+=DEFENSES[d.id].prix/80;couv.push(1/(1+c))}   // il comble d'abord les chemins mal couverts
      for(let k=0;k<(soin?34:1);k++){let x=X0+12+al()*392,y=190+al()*640;if(!soin&&surPlace(id)){const p=pris2(voies.places);x=p.x;y=p.y}if(soin){const l=pts.length/2,q=(al()*l|0)*2,but=mission.type==='fort'?FY:mission.type==='convoi'?700:YF;x=clamp(pts[q]+(al()-.5)*90,X0+12,X1-12);y=clamp(pts[q+1]+(al()-.5)*90,NORD,YF-14);if(surPlace(id)){const p=pris2(voies.places);x=p.x;y=p.y}else if(aPlaces()&&DEFENSES[id].trait){x=pts[q];y=pts[q+1]}if(!surPlace(id)&&(mission.type==='fort'?Math.hypot(x-FX,y-FY)>130:y<but-300||y>but))continue}if(refus(id,x,y))continue;let v=0;if(soin){const r=relever(statsDef(id,0).r,x,y),z=zDe(id,x,y);for(let i=0;i<pts.length;i+=6){const d=Math.hypot(pts[i]-x,pts[i+1]-y);if(d<r&&d>(DEFENSES[id].min||0)&&(DEFENSES[id].courbe||id==='sapeurs'||vue(x,y,z,pts[i],pts[i+1],hAt(pts[i],pts[i+1])+1.5)))v+=couv[i/6]}for(const d of defs)if(Math.hypot(d.x-x,d.y-y)<34)v*=.8}if(v>q){q=v;best=[x,y]}}
      if(best)poser(id,...best)}};
  let t=0;while(etat==='jeu'&&t<60*2400){if(phase==='prep'){coeurs.push(moral);depenser();{const h=leHeros(),l=defs.filter(d=>!DEFENSES[d.id].mobile&&!DEFENSES[d.id].trait);if(soin&&h&&l.length>1){const x=l.reduce((a,d)=>a+d.x,0)/l.length,y=l.reduce((a,d)=>a+d.y,0)/l.length;for(let k=0;k<30;k++)if(!ordonner(h,x+(al()-.5)*(30+k*4),y+20+(al()-.5)*(30+k*4)))break}}lancerVague()}tick(1/60);t++;if(soin&&t%60===0&&tirsPrets<=0&&ennemis.length>6){let b=null,q=0;for(const e of ennemis){if(e.y<200)continue;const v=ennemis.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<46).length;if(v>q){q=v;b=e}}if(q>4)artillerie(b.x,b.y+30)}if(soin&&t%60===15&&evc&&!refusEv()&&(evc.tire||ennemis.length>9))lancerEv();if(soin&&t%60===30&&ennemis.length>6){if(hero&&hero.t<=0)pouvoir();for(const k of cartesP())if(!(attentes[k]>0)&&(k!=='genie'||defs.some(d=>d.pv<st(d).pv*.5))){const l=ennemis.filter(e=>e.y>330);if(BONUS[k].p.zone&&l.length<5)continue;const e=l[l.length>>1];jouerCarte(k,e?e.x:W/2,e?e.y+15:600)}}if(!soin&&t%600===0)depenser();if(t%600===0&&soin&&phase==='vague')depenser()}
  coeurs.push(moral);return{coeurs,vague,moral,tues:stats.tues,perdues:stats.perdues,argent,min:t/3600,fours:stats.fours||0,defs:defs.length}}
`);
const ids = seul ? seul.split(',') : JSON.parse(m.faire('JSON.stringify(Object.keys(MISSIONS))'));
for (const f of ids) for (const soin of soins) {
  const r = []; for (let i = 1; i <= n; i++) r.push(m.faire(`robot('${f}',${i * 101},${soin})`));
  const g = r.filter(x => x.moral > 0).length, moy = k => (r.reduce((a, x) => a + x[k], 0) / n).toFixed(1);
  if (soin) console.log(r.map(x => '    ' + x.coeurs.join(' ')).join('\n'));
  console.log(f.padEnd(12), soin ? 'soigneux' : 'hasard  ', `gagne ${g}/${n}`, 'vagues', r.map(x => x.vague + (x.moral ? '(' + x.moral + ')' : '')).join(' '), '| perdues', moy('perdues'), 'fourneaux', moy('fours'), 'min', moy('min'));
}
