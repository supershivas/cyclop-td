// Règle k et dure ensemble pour que le robot soigneux finisse avec une dizaine de cœurs en moyenne.
//   node outils/regler.mjs mission,mission… [parties]     écrit une ligne par essai, et la valeur retenue à la fin. Rien n'est modifié : reporter dans data/campagne.js.
import fs from 'node:fs';
const src = fs.readFileSync('outils/equilibre.mjs', 'utf8');
const corps = src.slice(src.indexOf('m.faire(`') + 9, src.indexOf('`);\nconst ids')).replaceAll('${dif}', 'normal').replaceAll('${borne}', 'false');
const { creerMonde } = await import('./monde-node.mjs');
const m = creerMonde(); m.faire(corps);
const n = +(process.argv[3] || 5);
for (const id of process.argv[2].split(',')) {
  const but = id === 'lisiere' ? 15 : 11; let k = +m.faire(`MISSIONS.${id}.k`), d = +m.faire(`MISSIONS.${id}.dure`), mieux = null, bas = null, haut = null;   // on cherche un niveau l, qui déplace k et dure ensemble
  const k0 = k, d0 = d; let l = 1;
  for (let e = 0; e < 7; e++) {
    k = k0 * (.45 + .55 * l); d = d0 * l * l;
    m.faire(`MISSIONS.${id}.dure=${d};MISSIONS.${id}.k=${k}`);
    const r = []; for (let i = 1; i <= n; i++) r.push(m.faire(`robot('${id}',${i * 137 + 9},1)`));
    const moy = r.reduce((a, x) => a + x.moral, 0) / n;
    console.log(id, 'niveau', l.toFixed(2), 'k', k.toFixed(2), 'dure', d.toFixed(3), 'moyenne', moy.toFixed(1), 'gagne', r.filter(x => x.moral).length + '/' + n, r.map(x => x.vague + ':' + x.coeurs.join(' ')).join(' | '));
    if (!mieux || Math.abs(moy - but) < Math.abs(mieux.moy - but)) mieux = { k, d, moy };
    if (Math.abs(moy - but) < 2.2) break;
    if (moy > but) bas = l; else haut = l;
    l = bas === null ? haut * .72 : haut === null ? bas * 1.3 : (bas + haut) / 2;
  }
  console.log('RETENU', id, mieux.k.toFixed(2), mieux.d.toFixed(3), 'moyenne', mieux.moy.toFixed(1));
}
