// Trois façons d'enfant de jouer, simulées : node outils/enfants.mjs [parties] [missions] [6|8|10] [facile|normal]
//   Ce sont des hypothèses, pas des enfants : elles disent si le jeu pardonne, pas s'il plaît.
//   6 ans : pose peu et presque au hasard, garde ses caisses, n'améliore pas, oublie l'artillerie une fois sur deux, ne bouge jamais son héros.
//   8 ans : pose près du chemin, améliore parfois, réagit en retard. 10 ans : compare quelques endroits, améliore, utilise tout.
import { creerMonde } from './monde-node.mjs';
const n = +(process.argv[2] || 6), ids = (process.argv[3] || 'lisiere,meuse,col,saillant,redoute,canal,fort').split(','), age = process.argv[4] || '6', dif = process.argv[5] || 'facile';
const P = { 6: { essais: 1, large: 150, poses: 2, ameli: 0, art: .35, groupe: 9, retard: 5, masques: .3, heros: 0, pouv: .3 }, 8: { essais: 4, large: 110, poses: 4, ameli: .25, art: .65, groupe: 7, retard: 3, masques: .7, heros: .3, pouv: .7 }, 10: { essais: 12, large: 90, poses: 9, ameli: .45, art: .9, groupe: 5, retard: 1, masques: 1, heros: 1, pouv: 1 } }[age];
const m = creerMonde();
m.faire(`
const P=${JSON.stringify(P)};
function rang_(id){let n=0,l=[PREMIERE];while(!l.includes(id)&&n<20){l=l.flatMap(m=>MISSIONS[m].suites);n++}return n}
function enfant(id,g){
  let s=g*7919+13;const al=()=>(s=(s*16807)%2147483647)/2147483647,pris=a=>a[al()*a.length|0],r=rang_(id),b={},comps=[];
  for(let i=0;i<r;i++){const o=offreBonus(b,g*31),k=pris(o);b[k]=(b[k]||0)+1}
  let e=r*2;for(let i=0;i<40;i++){const k=pris(Object.keys(COMPETENCES)),c=COMPETENCES[k];if(comps.includes(k)||c.prix>e||c.apres&&!c.apres.some(a=>comps.includes(a)))continue;e-=c.prix;comps.push(k)}
  const hs=Object.keys(HEROS).filter(k=>HEROS[k].m<=r);nouvellePartie(id,g,comps,r,'${dif}',bonusPour(b,pris(pouvoirsDe(b).concat(''))),r?{id:pris(hs),niv:Math.min(5,1+(r>>1))}:null);
  const coeurs=[],construire=max=>{for(let k=0;k<max;k++){
    if(al()<P.ameli){const l=defs.filter(d=>suite(d)&&suite(d)<=argent);if(l.length){ameliorer(pris(l),al()*2|0);continue}}
    const id=pris(arsenal().filter(i=>DEFENSES[i].prix<=argent&&(DEFENSES[i].prix>20||al()<.4)));if(!id)return;
    const pts=[];for(const q of prochaine.length?prochaine:[{x:.5}]){for(const l of trajetsDe(q))pts.push(...l)}
    let best=null,q=-1;for(let i=0,ok=0;i<200&&ok<P.essais;i++){const j=(al()*pts.length/2|0)*2;let x=clamp(pts[j]+(al()-.5)*P.large*2,X0+12,X1-12),y=clamp(pts[j+1]+(al()-.5)*P.large,NORD,YF-14);if(surPlace(id)){const p=pris(voies.places);x=p.x;y=p.y}else if(aPlaces()&&DEFENSES[id].trait){x=pts[j];y=pts[j+1]}if(refus(id,x,y))continue;ok++;const R=statsDef(id,0).r;let v=0;for(let i=0;i<pts.length;i+=8)if(Math.hypot(pts[i]-x,pts[i+1]-y)<R)v++;if(v>q){q=v;best=[x,y]}}if(best)poser(id,...best)}};
  let t=0,vu=0;while(etat==='jeu'&&t<60*2400){
    if(phase==='prep'){coeurs.push(moral);if(gazPrevu()&&al()<P.masques)mettreMasques();construire(vague===0?Math.max(3,P.poses):P.poses);const h=leHeros();if(h&&al()<P.heros){const d=pris(defs);if(d)for(let k=0;k<20;k++)if(!ordonner(h,d.x+(al()-.5)*60,d.y+(al()-.5)*60))break}lancerVague();vu=0}
    tick(1/60);t++;if(phase!=='vague'||t%60)continue;
    const l=ennemis.filter(e=>!e.mort&&e.y>250);vu=l.length>P.groupe?vu+1:0;
    if(vu>P.retard){if(tirsPrets<=0&&acces('artillerie')&&al()<P.art/4){const e=pris(l);artillerie(e.x+(al()-.5)*30,e.y+20)}if(hero&&hero.t<=0&&al()<P.pouv/5)pouvoir();for(const k of cartesP())if(!(attentes[k]>0)&&al()<P.pouv/6){const e=pris(l);jouerCarte(k,e.x,e.y+15)}}
    if(t%900===0&&al()<.5)construire(1)}
  coeurs.push(moral);return{coeurs,vague,moral,argent,min:t/3600,tot:mission.vagues}}
`);
let G = 0, N = 0;
for (const f of ids) { const r = []; for (let i = 1; i <= n; i++) r.push(m.faire(`enfant('${f}',${i * 103})`)); const g = r.filter(x => x.moral > 0).length, moy = k => (r.reduce((a, x) => a + x[k], 0) / n).toFixed(1); G += g; N += n;
  console.log(`${age} ans ${dif}`.padEnd(14), f.padEnd(10), `gagne ${g}/${n}`, '| vagues', r.map(x => x.vague + (x.moral ? '(' + x.moral + ')' : '!')).join(' '), 'sur', r[0].tot, '| caisses en trop', moy('argent'), '| min', moy('min')); }
console.log('TOTAL', age, dif, G + '/' + N);
