@.claude/conventions-jeu.md

# Cyclopéen : tenir la ligne

## Description

- **Production** : https://supershivas.github.io/cyclop-td/
- **Aperçu** : https://supershivas.github.io/cyclop-td/apercu.html
- **Genre** : tower defense à placement libre, six batailles de douze vagues (environ 10 min chacune).
- **Vue et rendu** : de dessus, pixel 2D canvas, monde couché (l'ennemi arrive de la droite).
- **Cible** : téléphone en paysage d'abord (tenu droit, la scène pivote), puis bureau. Manette Backbone.
- Jeu à part de « Cyclopéen : la traversée » : même moteur de terrain, mêmes sprites, aucun code partagé à l'exécution.

### Commandes

| Action | Clavier et souris | Doigt | Manette |
|---|---|---|---|
| Choisir une défense | 1 à 8, clic | toucher la carte | L1, R1 |
| Poser | clic | glisser, puis Poser | A |
| Barbelés, fougasses | glisser | glisser | A maintenu |
| Annuler | clic droit, Échap | Annuler | B |
| Améliorer, démonter | E, X | toucher la défense | X, croix gauche |
| Lancer la vague | Espace | bouton | Y |
| Artillerie | B | bouton, puis Feu | croix bas, puis A |
| Vitesse | V | bouton x1 | croix haut |
| Carte, zoom | flèches ou ZQSD, molette | un doigt, deux doigts | stick droit, L2 et R2 |
| Pause | Échap, P | roue dentée | Menu |

## Stack

- Vanilla JS sans build ni dépendance, GitHub Pages par `.github/workflows/pages.yml` (tests d'abord).
- Police Atkinson Hyperlegible dans `assets/polices/` (licence OFL jointe), jamais chargée d'un CDN.
- Partie en cours : IndexedDB `cyclop-td` (le relief pèse trop pour localStorage). Réglages et records : `cyclop-td:prefs`.

## Structure

- `data/` : tout le réglage. `defenses.js` (prix, portée, cadence, niveaux), `ennemis.js`, `fronts.js` (terrain, troupes, événements, budget des vagues).
- `js/terrain.js` : relief au pixel (`H`), matières, eau, cratères, ligne de vue (`vue`).
- `js/relief.js` : fabrique les six champs de bataille.
- `js/chemins.js` : champ de distances vers la tranchée, cases de 8 px.
- `js/regles.js` : règles pures. `js/jeu.js` : simulation à pas fixe, sans écran.
- `js/rendu.js` : dessin, ne modifie jamais l'état. `js/interface.js` : entrées, menus, sauvegarde. `js/maj.js` : version et mise à jour.
- `js/atlas.js` : généré par `python3 outils/make_atlas.py <dossier>` (écrit atlas.js et atlas.png). Ne pas éditer à la main.

## Vérifier et livrer

```bash
node outils/test-run.mjs          # règles, données, chemins, sauvegarde
node outils/equilibre.mjs 4       # deux robots sur chaque front, environ 4 min
node outils/captures.mjs --cibles paysage,bureau
node outils/audit-ecran.mjs
node outils/stamp-version.mjs     # après chaque changement de version.json
```

**Équilibrage** : le robot soigneux doit gagner environ 8 parties sur 10, celui qui pose au hasard presque jamais (sauf aux Ardennes, front d'entrée). Mesure 0.1.0, 4 parties par front : soigneux 21 sur 24, hasard 3 sur 24.

## Règles

- Le monde se calcule nord en haut et s'affiche tourné : écran X = HT-1-y, écran Y = x. Un angle du monde devient une rangée de sprite par `dE(a)`.
- Le hasard du jeu passe par `alea` et `rnd` (graine) ; le dessin utilise `alea2`, le son `Math.random`. Mélanger les trois casse « même graine, même bataille ».
- Rien n'est infranchissable dans `chemins.js`, tout a un coût : un joueur ne peut pas bloquer la carte.
- `fluxSale` se lève dès que le relief, les fils ou les défenses changent ; le recalcul (5 ms) est limité à deux par seconde.
- Un bouton de jeu passe par `appui()` : après un glissement, le navigateur avale le premier clic.

## Exceptions aux conventions

- Scripts classiques et non modules ES : moteur repris de La traversée, qui partage une portée commune (y compris les tests, par `outils/monde-node.mjs`).
- Pas de `<dialog>` : la scène pivote quand le téléphone est tenu droit, et un dialogue sortirait de la rotation.
- Pas de volume « Musique » : il n'y a pas de musique. Le second curseur règle l'ambiance (pluie).
