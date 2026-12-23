@.claude/conventions-jeu.md

# Cyclopéen : tenir la ligne

## Description

- **Production** : https://supershivas.github.io/cyclop-td/
- **Aperçu** : https://supershivas.github.io/cyclop-td/apercu.html
- **Genre** : tower defense à placement libre, campagne de quinze missions (4 à 11 min chacune) sur six fronts, trois arbres de compétences.
- **Vue et rendu** : de dessus, pixel 2D canvas, monde couché (l'ennemi arrive de la droite).
- **Cible** : téléphone en paysage d'abord (tenu droit, la scène pivote), puis bureau. Manette Backbone.
- Jeu à part de « Cyclopéen : la traversée » : même moteur de terrain, mêmes sprites, aucun code partagé à l'exécution.

### Commandes

| Action | Clavier et souris | Doigt | Manette |
|---|---|---|---|
| Construire | clic sur le sol (roue), ou 1 à 8 puis clic | toucher le sol, choisir, valider | A (roue, stick pour choisir), ou L1, R1 puis A |
| Barbelés, fougasses | glisser | glisser | A maintenu |
| Annuler | clic droit, Échap | toucher ailleurs | B |
| Améliorer, spécialité, démonter | clic sur la défense ; E, R, X | toucher la défense | A sur la défense ; X améliore |
| Faire sauter un pont | clic, E | toucher le pont | A dessus |
| Lancer la vague | Espace | bouton rouge | Y |
| Artillerie | B puis clic | bouton rouge, puis la zone | croix bas, puis A |
| Vitesse | V | bouton x1 | croix haut |
| Carte, zoom | flèches ou ZQSD, molette | un doigt, deux doigts | stick droit, L2 et R2 |
| Plein écran | F | bouton du titre ou de la pause | bouton de la pause |
| Pause | Échap, P | roue dentée | Menu |

## Stack

- Vanilla JS sans build ni dépendance, GitHub Pages par `.github/workflows/pages.yml` (tests d'abord).
- Polices dans `assets/polices/` (licences OFL jointes), jamais d'un CDN : Barlow Condensed pour l'interface, Atkinson Hyperlegible pour les textes longs.
- Partie en cours : IndexedDB `cyclop-td` (le relief pèse trop pour localStorage). Réglages et records : `cyclop-td:prefs`.

## Structure

- `data/` : tout le réglage. `defenses.js` (prix, portée, cadence, niveaux), `ennemis.js`, `fronts.js` (terrain, troupes, événements, budget des vagues).
- `data/campagne.js` : les quinze missions, les quatre types, camions et ponts. `data/competences.js` : les trois arbres. `data/deblocages.js` : ce que chaque victoire donne.
- `js/terrain.js` : relief au pixel (`H`), matières, eau, cratères, ligne de vue (`vue`).
- `js/relief.js` : fabrique les six champs de bataille, puis `ouvrages()` ajoute ce que la mission demande (fort, rivière et ponts, route).
- `js/chemins.js` : champ de distances vers la tranchée, cases de 8 px.
- `js/regles.js` : règles pures. `js/jeu.js` : simulation à pas fixe, sans écran.
- `js/rendu.js` : dessin, ne modifie jamais l'état. `js/interface.js` : entrées, menus, sauvegarde. `js/maj.js` : version et mise à jour.
- `js/synthese.js` : fabrique chaque son au chargement, sans fichier. `js/son.js` : le joue (panoramique, voix limitées, limiteur).
- `js/atlas.js` : généré par `python3 outils/make_atlas.py <dossier>` (écrit atlas.js et atlas.png). Ne pas éditer à la main.

## Vérifier et livrer

```bash
node outils/test-run.mjs          # règles, données, chemins, sauvegarde
node outils/equilibre.mjs 4       # deux robots sur chaque front, environ 4 min
node outils/captures.mjs --cibles paysage,bureau
node outils/audit-ecran.mjs
node outils/ecouter.mjs s.wav 40  # enregistre le son d'une vraie bataille, pour le mesurer
node outils/stamp-version.mjs     # après chaque changement de version.json
```

**Équilibrage** : le robot soigneux doit gagner environ 8 à 9 parties sur 10, celui qui pose au hasard rarement après les premières missions. Le robot reçoit l'arsenal et deux étoiles par mission déjà franchie. Mesure 0.5.0, 4 parties par mission : soigneux 55 sur 60, hasard 16 sur 56 (dont 11 sur les trois premières missions ; lisière et Meuse adoucies ensuite).

## Règles

- Le monde se calcule nord en haut et s'affiche tourné : écran X = HT-1-y, écran Y = x. Un angle du monde devient une rangée de sprite par `dE(a)`.
- Le hasard du jeu passe par `alea` et `rnd` (graine) ; le dessin utilise `alea2`, le son `Math.random`. Mélanger les trois casse « même graine, même bataille ».
- Rien n'est infranchissable dans `chemins.js`, tout a un coût : un joueur ne peut pas bloquer la carte.
- `fluxSale` se lève dès que le relief, les fils ou les défenses changent ; le recalcul (5 ms) est limité à deux par seconde.
- `ENDURCI` rend les hommes plus solides à chaque vague sans augmenter la prime : augmenter seulement `k` donnait plus d'ennemis, donc plus de matériel, et la fin devenait plus facile que le début.
- Les compétences agissent par `MODS`, fixé au départ d'une mission et sauvé avec elle : en changer sur la carte ne touche pas la bataille en cours.
- Où va l'ennemi : `buts()` et `arrive()` dans `chemins.js`, selon `mission.type`. Un nouveau type de mission commence là.
- Plein écran : l'API est refusée aux pages sur iPhone, `aidePlein()` y explique l'installation ; les boutons se cachent quand le jeu est installé. Le stockage du jeu installé est distinct de celui de Safari, d'où l'export et l'import.
- Son : pas de bruit blanc brut ni de boucle qui tourne à volume fixe. En 0.3, la pluie partait à son plein volume dès le premier toucher et ne se coupait jamais par temps sec : un souffle à 4 kHz que Jérôme a trouvé très désagréable. Au repos, rester sous -45 dB dans les médiums.
- Arsenal : `acces(id)` dit si une défense, `artillerie`, `niveau2` ou `niveau3` est ouvert. `gagnees` se fixe au départ de la mission et se sauve avec elle ; 99 ouvre tout (essais, parties d'avant la 0.5).
- La roue se redessine d'après l'état (`outil`, `choisie`, `pontChoisi`, `pointRoue`) par `choix()` puis `panneau()` ; on change l'état, jamais le DOM. L'étape du tuto se déduit de la même façon (`tuto()`).
- Style : trois recettes seulement dans `css/style.css`, `.email` et `.sec` (bleu), `.gros` et `.rond` (rouge : l'action principale), `.pose` (disque crème de la roue). Les sprites se lisent sur crème, pas sur bleu.
- Un bouton de jeu passe par `appui()` : après un glissement, le navigateur avale le premier clic.

## Exceptions aux conventions

- Scripts classiques et non modules ES : moteur repris de La traversée, qui partage une portée commune (y compris les tests, par `outils/monde-node.mjs`).
- Pas de `<dialog>` : la scène pivote quand le téléphone est tenu droit, et un dialogue sortirait de la rotation.
- Pas de volume « Musique » : il n'y a pas de musique. Le second curseur règle l'ambiance (pluie, canonnade lointaine).
