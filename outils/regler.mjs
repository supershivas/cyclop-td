// Règle k et dure ensemble pour que le robot soigneux gagne au moins huit fois sur dix, mais en perdant des cœurs (11 à 16 restants en moyenne).
//   node outils/regler.mjs mission,mission… [parties]     écrit une ligne par essai, et la valeur retenue à la fin. Rien n'est modifié : reporter dans data/campagne.js.
import fs from 'node:fs';
const src = fs.readFileSync('outils/equilibre.mjs', 'utf8');
const corps = src.slice(src.indexOf('m.faire(`') + 9, src.indexOf('`);\nconst ids')).replaceAll('${dif}', 'normal').replaceAll('${borne}', 'false');
const { creerMonde } = await import('./monde-node.mjs');
const m = creerMonde(); m.faire(corps);
const n = +(process.argv[3] || 5);
for (const id of process.argv[2].split(',')) {
  let k = +m.faire(`MISSIONS.${id}.k`), d = +m.faire(`MISSIONS.${id}.dure||0`), mieux = null, bas = null, haut = null;   // on cherche un niveau l : il durcit surtout les hommes (dure), et change peu leur nombre (k)
  const k0 = k, d0 = d + .02; let l = 1; const [mini, maxi] = id === 'lisiere' ? [16, 19] : [11, 16];
  for (let e = 0; e < 7; e++) {
    k = k0 * (.8 + .2 * l); d = d0 * l * l - .02 * (l === 1);
    m.faire(`MISSIONS.${id}.dure=${d};MISSIONS.${id}.k=${k}`);
    const r = []; for (let i = 1; i <= n; i++) r.push(m.faire(`robot('${id}',${i * 137 + 9},1)`));
    const g = r.filter(x => x.moral).length, moy = r.reduce((a, x) => a + Math.min(20, x.moral), 0) / n, dur = moy < mini || g < n * .8, facile = !dur && moy > maxi, ecart = Math.abs(moy - (mini + maxi) / 2) + (g < n * .8 ? 4 : 0);
    console.log(id, 'niveau', l.toFixed(2), 'k', k.toFixed(2), 'dure', d.toFixed(3), 'moyenne', moy.toFixed(1), 'gagne', g + '/' + n, 'min', (r.reduce((a, x) => a + x.min, 0) / n).toFixed(1), r.map(x => x.vague + ':' + x.coeurs.join(' ')).join(' | '));
    if (!mieux || ecart < mieux.ecart) mieux = { k, d, moy, g, ecart };
    if (!dur && !facile) break;
    if (facile) bas = l; else haut = l;
    l = bas === null ? haut * .8 : haut === null ? bas * 1.3 : (bas + haut) / 2;
  }
  console.log('RETENU', id, mieux.k.toFixed(2), mieux.d.toFixed(3), 'moyenne', mieux.moy.toFixed(1), 'gagne', mieux.g + '/' + n);
}
