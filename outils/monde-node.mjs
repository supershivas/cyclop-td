// Fait tourner la simulation du jeu dans Node, sans écran : tests et mesures d'équilibrage.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const FICHIERS = ['js/atlas.js', 'js/terrain.js', 'data/generique.js', 'js/synthese.js', 'js/generique.js', 'js/son.js', 'data/defenses.js', 'data/heros.js', 'data/ennemis.js', 'data/fronts.js', 'data/ambiances.js', 'data/competences.js', 'data/bonus.js', 'data/campagne.js', 'data/secretes.js', 'data/voies.js', 'data/evenements.js', 'data/deblocages.js', 'js/regles.js', 'js/chemins.js', 'js/relief.js', 'js/evenements-regles.js', 'js/evenements-regles2.js', 'js/evenements.js', 'js/jeu.js'];
export function creerMonde() {
  const ctx = new Proxy({}, { get: () => () => ({}) });
  const w = {}; w.window = w;
  Object.assign(w, { console, Math, Date, document: { createElement: () => ({ getContext: () => ctx }), hidden: false }, setTimeout: () => 0, performance });
  const c = vm.createContext(w);
  for (const f of FICHIERS) vm.runInContext(readFileSync(f, 'utf8'), c, { filename: f });
  return { faire: code => vm.runInContext(code, c), c };
}
