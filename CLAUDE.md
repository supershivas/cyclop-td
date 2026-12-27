@.claude/conventions-jeu.md

# On ne passe pas

## Description

- **Production** : https://supershivas.github.io/cyclop-td/
- **Aperçu** : https://supershivas.github.io/cyclop-td/apercu.html
- **Genre** : tower defense à placement libre, campagne de quinze missions (quatre à huit vagues, 4 à 15 min chacune) sur six fronts, trois arbres de compétences.
- **Vue et rendu** : de trois quarts depuis la 0.20.0 (terrain de dessus, le reste debout), pixel 2D canvas, monde couché (l'ennemi arrive de la droite).
- **Cible** : téléphone en paysage d'abord (tenu droit, la scène pivote), puis bureau. Manette Backbone.
- **Titre** : « On ne passe pas » depuis la 0.14.0, avant « Cyclopéen : tenir la ligne ». Le dépôt, l'adresse et les clés de stockage gardent `cyclop-td` : les changer ferait perdre les parties.
- Jeu à part de « Cyclopéen : la traversée » : même moteur de terrain, mêmes sprites, aucun code partagé à l'exécution.

### Commandes

| Action | Clavier et souris | Doigt | Manette |
|---|---|---|---|
| Construire | clic sur le sol (roue), ou 1 à 7 puis clic | toucher le sol, choisir, valider | A (roue, stick pour choisir), ou L1, R1 puis A |
| Mines | glisser | glisser | A maintenu |
| Annuler | clic droit, Échap | toucher ailleurs | B |
| Améliorer, spécialité, démonter | clic sur la défense ; E, R, X | toucher la défense | A sur la défense ; X améliore |
| Envoyer une unité mobile | clic sur l'unité puis sur le sol, ou G | toucher l'unité puis le sol | A sur l'unité, Envoyer, puis A |
| Faire sauter un pont | clic, E | toucher le pont | A dessus |
| Lancer la vague | Espace | bouton rouge | Y |
| Artillerie | B puis clic | bouton rouge, puis la zone | croix bas, puis A |
| Pouvoir du héros | H | toucher son portrait | R3 |
| Carte pouvoir (choisie avant la mission) | J | rond, puis la zone | croix gauche |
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
- `data/ennemis.js` : aussi les trois difficultés. `data/campagne.js` : les quinze missions, les quatre types, camions et ponts. `data/competences.js` : les trois arbres. `data/bonus.js` : les quinze bonus à trois niveaux, dont quatre cartes pouvoir (`p`). `data/heros.js` : les héros et leurs niveaux. `data/deblocages.js` : ce que chaque victoire donne.
- `data/ambiances.js` : une ambiance par mission (couleurs, arbres, objets, heure, relief, effet de jeu). Elle complète le front : `fr()` rend les deux fondus.
- `data/voies.js` : routes de l'ennemi et emplacements, mission par mission.
- `js/terrain.js` : relief au pixel (`H`), matières, eau, cratères, ligne de vue (`vue`).
- `js/relief.js` : fabrique les six champs de bataille, puis `ouvrages()` ajoute ce que la mission demande (fort, rivière et ponts, route).
- `js/chemins.js` : champ de distances vers la tranchée, cases de 8 px.
- `js/regles.js` : règles pures. `js/jeu.js` : simulation à pas fixe, sans écran.
- `js/rendu.js` : dessin, ne modifie jamais l'état. `js/interface.js` : entrées, menus, sauvegarde. `js/maj.js` : version et mise à jour.
- `data/affiches.js` et `js/affiche.js` : l'illustration de chaque mission (ciel tramé, horizon, ennemi, tranchée), 130 pixels de haut, peinte une fois par écran. `decorer(id)` la place derrière les menus.
- `data/intro.js` (images, généré par `python3 outils/make_intro.py apercu.png`, avec cairocffi, Pillow et fonttools) et `js/intro.js` : l'écran-titre animé. Ne pas éditer `data/intro.js` à la main.
- `js/synthese.js` : fabrique chaque son au chargement, sans fichier. `js/son.js` : le joue (panoramique, voix limitées, limiteur).
- `js/fumee.js` : le simulateur de fumée. `js/volutes.js` : où il sert. `js/vie.js` : bêtes, repos, traces, secrets à l'écran. `js/cartes.js` : illustrations des bonus. `outils/debout_vie.py` : bêtes, Noël, usine.
- `js/foret.js` et `data/essences.js` : chaque arbre pousse (tronc, branches, feuillage selon l'essence). `js/hommes.js` : chaque soldat est quelqu'un. `js/musique.js` : la musique, sans fichier.
- `js/demos.js` : les scènes animées des grandes cartes de nouveautés.
- `js/atlas.js` : généré par `python3 outils/make_atlas.py <dossier>` (écrit atlas.js et atlas.png). Ne pas éditer à la main.

## Vérifier et livrer

```bash
node outils/test-run.mjs          # règles, données, chemins, sauvegarde
node outils/equilibre.mjs 4 tout normal soin   # les cœurs vague par vague ; environ 15 min
node outils/enfants.mjs 5 meuse,fort 6 facile   # trois façons d'enfant de jouer
node outils/regler.mjs fort,oise  # cherche le durcissement d'une mission
node outils/captures.mjs --cibles paysage,bureau
node outils/audit-ecran.mjs
node outils/ecouter.mjs s.wav 40  # enregistre le son d'une vraie bataille, pour le mesurer
node outils/stamp-version.mjs     # après chaque changement de version.json
```

**Équilibrage** : le robot soigneux doit gagner environ 8 à 9 parties sur 10, celui qui pose au hasard rarement après les premières missions. Le robot reçoit l'arsenal et deux étoiles par mission déjà franchie. Le robot reçoit aussi un bonus par mission franchie. Il emmène aussi un héros et joue ses cartes pouvoir. Mesure 0.13.0, normal, robot soigneux, 6 parties : 5 ou 6 victoires par mission. Dur : 13 sur 16 (lisière, col, saillant, oise). Robot `borne` : 2 sur 4 à la Meuse. Un canon et un rythme lents rendent les tirs perdus coûteux : à dégâts par seconde égaux, le jeu devenait injouable, il a fallu monter chaque coup de moitié. Une vague passait de vingt cœurs à zéro d'un coup : `charger()` (contre-attaque, une fois par mission, moral à 8) et `renfort()` (matériel rendu après une vague qui a coûté du moral) amortissent la chute, ce qui permet de monter `dure`. Sans crapouillot dans les ruines d'Ypres, le saillant devient injouable : ne pas le débloquer après la deuxième victoire.

## Travailler avec Jérôme

- Réponses en français, courtes, le résultat d'abord. Il joue sur iPhone et iPad, avec une manette Backbone et des enfants de six à dix ans.
- Travailler sur la branche `vie`. Ne jamais pousser sur `main` (donc en ligne) sans son accord pour cette version précise : un ancien « oui » ne vaut pas pour la suivante.
- Pour un choix de style, montrer des essais filmés ou des captures avant de généraliser.
- Avant de livrer : tests, tuto complet, captures à 844 sur 390, puis `version.json`, `CHANGELOG.md` et `stamp-version`.
- En attente : les voix enregistrées (textes dans le document « Voix du jeu », à découper, nettoyer et brancher sur `lire()`, avec la voix du téléphone en secours) ; la fluidité sur un vrai iPhone ; la simulation `enfants.mjs`, à refaire depuis que l'ennemi tire en arrivant (0.22.0).

## Règles

- Le monde se calcule nord en haut et s'affiche tourné : écran X = HT-1-y, écran Y = x. Un angle du monde devient une rangée de sprite par `dE(a)`.
- Le hasard du jeu passe par `alea` et `rnd` (graine) ; le dessin utilise `alea2`, le son `Math.random`. Mélanger les trois casse « même graine, même bataille ».
- Rien n'est infranchissable dans `chemins.js` (missions sans routes), tout a un coût : un joueur ne peut pas bloquer la carte.
- `fluxSale` se lève dès que le relief ou les défenses changent ; le recalcul (5 ms) est limité à deux par seconde.
- `ENDURCI` rend les hommes plus solides à chaque vague sans augmenter la prime : augmenter seulement `k` donnait plus d'ennemis, donc plus de matériel, et la fin devenait plus facile que le début.
- Les compétences agissent par `MODS`, fixé au départ d'une mission et sauvé avec elle : en changer sur la carte ne touche pas la bataille en cours.
- Routes (`data/voies.js`, 0.24.0, demande de Jérôme : des chemins logiques, comme Kingdom Rush Frontiers). `voies` vaut null dans les missions sans routes : l'ancien système y reste entier. Un champ par route (`fluxR`), que ni les cratères ni les défenses ne changent ; seul un pont tombé envoie par les `liens` de rive. Un pont se pose où une route passe l'eau (`['pont',u]`), jamais au hasard : en 0.23.0 la route peinte butait sur la rivière à la lisière, à la Meuse et à la redoute. Tout calcul de trajet passe par `trajetDe(g)`, `champDe` ou `champE(e)`, jamais par `fluxP` en direct. Une sauvegarde sans `voies` se finit avec les anciennes règles.
- Quinze tracés différents (demande de Jérôme) : départs à droite, en haut (`u` -140) ou en bas (`u` 556), routes qui se rejoignent ou se séparent. Même premier point : une seule arrivée (`entrees`), le groupe se partage entre ses branches (`routesDe`). Chaque assaut prend une autre arrivée ; pour un fort, la première est celle des blindés. Un test compare les quinze.
- Dessin des routes : flèches pleines (`fleche`, `jalons`), tous les vingt pixels, au milieu exact (`auMilieu`), immobiles. Jérôme a refusé les grands chevrons espacés. Chaque ambiance sombre ou enneigée a sa rampe de route (`sols` 4, ou 3 pour les planches), sinon la route ne se voit pas.
- `reserve(x,y,q)` : la distance à la route plafonne à `DV`. Une marge au-delà réservait tout le terrain et la forêt en feu n'avait plus un arbre.
- Champs (`culture`) : un labour, un talus d'herbe, du blé ou des gerbes en rangs, sans arbre dedans. Jérôme prenait l'ancienne trame en biais pour une zone interdite.
- `graine` est l'état du générateur, il avance à chaque tirage : ne jamais en déduire une prévision.
- Emplacements (`places`, les quinze missions depuis la 0.24.0, demande de Jérôme ; les secrètes gardent la pose libre). `preparerVoies()` fait glisser chacun vers la place libre la plus proche. Matière `TERRE`, teinte par mission (`terre` dans `ambiances.js`, `TERRES`). `mesurerVoies()` doit suivre tout `tracerVoies()`, sinon la route de la mission précédente reste en mémoire. défenses fixes sur la terre tassée (`placeA`, `surPlace`), pièges sur la route, unités mobiles et héros partout. `butte` : portée ; `creux` : `ABRI`. La terre est peinte dans le terrain par `poserVoies()`, avec un ou deux sacs lourds (`outils/debout_sacs.py`) et une croix creusée à la pelle, irrégulière (demande de Jérôme, 0.25.0) ; il avait refusé une couronne de sacs avec une croix nette, trop bouton. Pas d'arbre devant (`cache` dans `garnir()`).
- Boucles sur tout le terrain : copier les globales dans des variables locales (`mesurerVoies` : 460 ms sinon, 20 ms ainsi).
- Où va l'ennemi : `buts()` et `arrive()` dans `chemins.js`, selon `mission.type`. Un nouveau type de mission commence là.
- Plein écran : l'API est refusée aux pages sur iPhone, `aidePlein()` y explique l'installation ; les boutons se cachent quand le jeu est installé. Le stockage du jeu installé est distinct de celui de Safari, d'où l'export et l'import.
- Son : pas de bruit blanc brut ni de boucle qui tourne à volume fixe. En 0.3, la pluie partait à son plein volume dès le premier toucher et ne se coupait jamais par temps sec : un souffle à 4 kHz que Jérôme a trouvé très désagréable. Au repos, rester sous -45 dB dans les médiums.
- Arsenal : `acces(id)` dit si une défense, `artillerie`, `niveau2` ou `niveau3` est ouvert. `gagnees` se fixe au départ de la mission et se sauve avec elle ; 99 ouvre tout (essais, parties d'avant la 0.5).
- La roue se redessine d'après l'état (`outil`, `choisie`, `pontChoisi`, `pointRoue`) par `choix()` puis `panneau()` ; on change l'état, jamais le DOM. L'étape du tuto se déduit de la même façon (`tuto()`).
- Style : trois recettes seulement dans `css/style.css`, `.email` et `.sec` (bleu), `.gros` et `.rond` (rouge : l'action principale), `.pose` (disque crème de la roue). Les sprites se lisent sur crème, pas sur bleu.
- Un bouton de jeu passe par `appui()` : après un glissement, le navigateur avale le premier clic.

- Unités mobiles : `mobile:1` dans `DEFENSES`. Elles vivent dans `defs` (tir, niveaux, réparation communs) mais ne comptent ni dans `couts()` ni dans l'écart entre défenses. Ordre par `ordonner()`, marche par `marcher()` avec un champ de distances à elles (`d.flux`, jamais sauvé, un seul recalcul par pas). `e.tenu` : un ennemi retenu au contact.
- Animations : `js/rendu.js` les déduit de l'heure du dernier geste (`tire`, `tirs`, `lance`, `ne`, `trav`), que la simulation note sans jamais les relire. Ces champs ne se sauvent pas.
- Une seule portée globale : deux fonctions du même nom s'écrasent sans erreur (`partir` en 0.6). Un test le vérifie.

- Tuto : il dure toute la première mission tant qu'aucune n'est gagnée (`lecon()`), avec des vagues écrites (`LECON`). `tuto()` rend le nom de l'étape, déduit de la partie ; `GESTES` liste celles qui bloquent le reste ; `DITS` porte les phrases, une par façon de jouer. `arret` fige la bataille pendant la leçon d'artillerie. Lecteur visé : un enfant de six ans, donc une image, une phrase, un verbe.
- Chemins de l'ennemi : des flèches immobiles. En 0.6, des traits orange qui défilaient passaient pour des balles.
- Bords : le terrain fait 704 de large, on se bat entre `X0` et `X1` (416). Le reste est du vrai paysage pour les grands écrans, assombri par `assombrir()`. Toute abscisse du champ s'écrit `OX+…` ; `W` est la largeur du décor. Le miroir de `dessinerSol()` ne sert plus que de filet.
- Roue : `panneau()` met à jour sur place quand la roue n'a pas changé (`roueCle`). La reconstruire à chaque ennemi abattu la faisait clignoter en 0.7.
- Survol : `roue.sel` désigne le disque survolé, `dessinerOutil()` montre alors sa portée et `plaquer()` sa fiche. La portée est un voile (`dessinerPortee`), jamais des points.
- Difficulté : `dif` se fixe au départ de la mission (`DIFFICULTES`). Le levier est `mission.dure` : à partir de la deuxième vague, les hommes durcissent sans rapporter plus. Ajouter des ennemis enrichit le joueur et la partie s'emballe, d'un côté ou de l'autre. Pour régler : `node outils/regler.mjs mission`, puis contrôler avec `equilibre.mjs`, qui joue d'autres graines. Près du seuil, un dixième de `dure` fait passer de 6 victoires sur 6 à 1 sur 6 : garder une marge.
- Ennemis : `teinte`, `txt` et `conseil` sont obligatoires, un test le vérifie. `geant:1` : rien ne l'arrête, il écrase les défenses ; `mission.boss` le place dans la dernière vague.

- Assauts : `assauts()` donne à chacun un secteur différent (haut, centre, bas ; ou un côté du fort) et un rôle (`ROLES`). Demande de Jérôme : ils doivent obliger à une meilleure stratégie, pas faciliter. Preuve à refaire après tout changement de portée ou de secteur : `equilibre.mjs 6 meuse,canal normal soin` doit battre nettement `… borne`, le robot qui entasse tout au centre. En 0.8.1 il gagnait autant, car les portées couvraient tout le champ.
- Ponts : seulement dans les missions « ponts ». Charge du joueur (`minerPont`) ou gros obus (`userPont`, R de 11 et plus) ; le dernier pont tient toujours.

- Bonus : `bon(id)` rend la valeur au niveau courant, 0 sans le bonus. Fixés au départ de la mission (`bonus`) et sauvés avec elle. `bonusDus()` compte les victoires moins les niveaux pris : une vieille campagne récupère ses choix en retard. Le tirage (`offreBonus`) est pur, déduit de `campagne.graine`.
- Tests en mode strict : `outils/monde-node.mjs` garde `'use strict'`. Sans lui, une variable oubliée passait les tests et figeait le jeu dans le navigateur.
- Niveau 2 : une action nouvelle par unité (`NIVEAU2`), jamais une protection contre un danger qui ne viendra peut-être pas (demande de Jérôme). `st(d).appris` dit si l'action est là.
- Événements : `evenement(n)` les donne avant la vague ; tout ce qui frappe doit figurer dans la prévision (`PREVUS`). `mission.ev` les donne vague par vague.
- Pause entre vagues : 35 vraies secondes, hors vitesse x2 ou x3 (boucle de `interface.js`). La première vague attend le joueur.
- Moins de vagues (0.36.0, demande de Jérôme : parties trop longues). `vagues` : le nombre joué ; `av` : l'ancien nombre. `cran(n)` et `foulee()` font avancer chaque vague plus vite dans la même montée (budget, solidité, assauts, camions, chars) et rapportent plus de caisses d'autant : la dernière vague garde la force d'avant. Changer `vagues` suffit donc, puis remesurer.
- Messages (0.36.0, demande de Jérôme : trop de messages en jeu) : pendant une vague, un bandeau seulement pour ce qui est rare et décisif (contre-attaque, géant abattu, fourneau, lanterne). Ni assaut, ni barrage, ni avion, ni perte, ni pouvoir : le dessin et le son suffisent. À la place, `bordsRouges()` : un halo rouge au bord de l'écran, du côté des ennemis hors champ et de l'assaut qui arrive dans sept secondes.
- Défense perdue (0.36.1, demande de Jérôme : savoir où la reconstruire) : `perdue(d)` note la place dans `pertes` (dessin seul, jamais sauvé, un piège ne compte pas). `dessinerPertes` fait trembler et éclater, `bullesPertes` pose une bulle avec l'image de l'unité, au-dessus de la place jusqu'à la reconstruction, ou cinq secondes au bord de l'écran. Un fantôme transparent ne se voyait pas.
- Gaz (0.36.0) : seulement au saillant. Jérôme n'était pas convaincu par les masques à payer : une taxe, pas un choix. Le `gazier` s'arrête à 125 pas d'une défense et ouvre sa bouteille en 5,5 s (`ouvrir`) ; abattu avant, elle éclate sur les siens. `vent` pousse le nuage et tourne toutes les dix secondes environ (`ventTick`) ; il endort l'ennemi et ralentit les défenses (`GAZ`). À l'écran : la manche à air (`manche_air`), des traits de vent, des bulles vertes sur les endormis. Parti : `MASQUES`, le bouton, la compétence, devenue « Tir à volonté » (`volonte`).
- Événements de carte (idées validées par Jérôme, un par carte, qui aide, gêne ou fait les deux) : à faire d'abord, en essais filmés, la tourelle du fort, l'avalanche du col, l'écluse du canal. Ensuite : meules en feu (Meuse), tunnel ennemi (redoute, à la place de la pleine lune), rochers (crêtes), camion de munitions (Verdun), mine géante (coquelicots), vent sur le feu (casemates), fusées dans le brouillard (Somme), boue (bourbier), marée (caillebotis), foudre (dernière crête), traîneau (trêve), pont roulant (usine). Rien à la lisière.
- Rythme de tir : demande de Jérôme, rien ne tire en continu et rien ne se retourne en un instant. Peu de coups qui comptent ; `rafale` et `pause` pour les mitrailleuses, `tour` pour la rotation, `pivoter()` donne l'élan et le freinage, `mire` le temps de visée. Une défense garde sa cible jusqu'au bout (`viser`) et, sans cible, se tourne seule vers l'ennemi le plus proche (`versQui`), ou face au front s'il n'y a personne. Pas de bouton Tourner (0.32.1, demande de Jérôme). Au dernier niveau, le menu de l'unité se ferme (`monter`) ; on la retouche pour l'enlever. `base` est déjà pris : c'est le niveau offert.
- Directions : les hommes ont huit rangées (`dE`), les pièces et les véhicules seize (`dS`).
- Ambiances : demande de Jérôme, quinze cartes qui ne se ressemblent pas. Changer les couleurs ne suffit pas : chacune a son sol (`sols`, `eau6`, `teinte`), ses arbres, ses objets, sa lumière (`heure`, `fixe`, `clair`, `nuitC`, `brumeC`), son relief (`trace`, lu dans `relief.js`) et un seul effet de jeu (`sable`, `brasier`, nuit et `prete`). `palette()` remet toutes les rampes à zéro : une ambiance ne doit jamais déteindre sur la suivante, un test le vérifie.
- Trame : une brume au-dessus de .15 en plein jour pose une grille de points visible sur le sable et l'eau. Le vent de sable reste à .12.
- Forêt en feu : en préparation, les arbres allumés ne se consument pas. Un houppier roux se lit comme l'automne ; il faut du noir, des braises et de vraies flammes.

- Héros : un par mission (`campagne.hero`), expérience gardée dans `campagne.heros`, gagnée même après une défaite. Ils sont dans `DEFENSES` en propriétés non énumérables : lisibles par `DEFENSES[id]`, absents de l'arsenal et de la roue. Dans la partie, `hero` porte le niveau, l'attente et la blessure ; le corps vit dans `defs`. Un héros blessé revient à la vague suivante, jamais perdu. `f:1` accorde les textes au féminin. Cinq héros (victoires 1, 3, 4, 6, 8) ; une recrue arrive avec `xpRecrue`. Un nouveau héros demande : `HEROS`, un bloc dans `pouvoir()` et `refusPouvoir()`, ses silhouettes dans `make_atlas.py`, son visage et ses habits dans `intro_visages.py`, son appel dans `make_intro.py`, `CADRES`, `CIELS` et `REGARDS`. L'unité `sapeurs` existe : le héros s'appelle le dynamiteur. Le grand ennemi est le colosse : le héros s'appelle le costaud. L'infirmière porte un cœur, jamais la croix rouge (emblème protégé), et ne tire pas. `e.sonne` : ennemi étourdi, il ne fait plus rien.
- Auras (`AURAS`, `dessinerAuras`) : demande de Jérôme, le pouvoir d'un héros doit se voir. Halo sous chaque unité aidée, cerné d'encre (l'or seul se perd sur les blés) ; la zone entière seulement quand on choisit ou déplace le héros, ou qu'on pose une défense. `flammes()` : l'aura d'animé pendant le Cri de guerre.
- Barres (`jauge`, `barre_`, 0.34.0, demande de Jérôme) : vie rouge pour tous, visible dès qu'on est blessé ; le héros montre toujours la sienne et, dessous, l'or de son expérience.
- Expérience : `gagnerXp` la donne ennemi par ennemi (`xpVague` par vague, `XP_ETOILE` par étoile à la fin), le niveau monte pendant la bataille (`hero.monte`, `dessinerMontee`, `suivreNiveau`) et se garde à chaque vague (`verserXp`, `hero.verse`), sinon abandonner reprenait un niveau déjà fêté.
- Mots : « cœurs » et « caisses » partout à l'écran, jamais « moral » ni « matériel » (gardés dans le code). Une fiche tient en deux phrases courtes. `dureeLue()` règle la durée d'un message, `hautParleur()` et `lire()` la voix. Un test compte les mots.
- Enfants : `node outils/enfants.mjs 5 meuse,fort 6 facile` simule trois âges. Mesure 0.18.0 : facile 29 et 31 sur 35 ; normal 14 et 16 sur 35, un mur dès la quatrième mission, d'où « Plus facile » après deux défaites (`campagne.echecs`).
- Mesure 0.35.0, robot soigneux, normal : canal 9 sur 10, col 9 sur 10, casemates 4 sur 6 (comme avant). La part du sapeur est revenue aux fantassins : sinon les grenadiers montaient et le canal tombait à 2 sur 4.
- Plus de barbelés (0.35.0, demande de Jérôme : pas très utiles, et ces touchers gênaient les caisses bonus et la pose des unités). Partis avec eux : le sapeur ennemi, la compétence « Fil épais » (`fils`, devenue « Équipe de nuit », `nuit` ; `compsDe` convertit les vieilles parties) et la pose en glissant du tuto. L'abri des sapeurs de niveau 2 pose deux mines (`minerAutour`). Restent hors des emplacements : mines, unités mobiles, héros, tirs de zone. Les barbelés du décor et des illustrations restent.
- Équilibrage avec routes et emplacements (0.24.1) : les enfants perdaient dès les premières vagues quand le robot soigneux gardait vingt cœurs. Le levier est donc moins de `k` et plus de `dure`. Mesure : 6 ans facile, 5 sur 6 au moins au col, casemates, Oise, caillebotis, crête ; 8 ans normal, 4 sur 6 au moins (caillebotis : 6 sur 10 en tout, la plus dure). Choix : ne pas durcir ce qu'un bon joueur trouve facile, le mode Dur est là pour lui. `mission.geant` et `mission.passe` : solidité du Colosse et cœurs qu'il coûte, par difficulté ; avant, un enfant perdait ses vingt cœurs d'un coup à la dernière vague.
- Tests : lancer toute la suite d'un seul tenant avant de pousser sur `main`. Les tests partagent un même monde : un `const` de même nom dans deux tests passe groupe par groupe et bloque le déploiement (0.24.0).
- Corps : `fin` les efface après 2,6 s dans un nuage. En 0.18, plus de cent s'entassaient sur le terrain.
- Trois quarts (depuis la 0.20.0) : les quinze missions. `js/debout.js` et `js/debout-atlas.js`, généré par `python3 outils/make_debout.py` (hommes et héros ; `debout_engins.py` : chars et colosse ; `debout_decor.py` : arbres et objets ; `debout_ouvrages.py` : tourelle du fort et péniche, au pixel ; `debout_chevaux.py` : les cavaliers ; environ une minute). Le terrain reste vu de dessus, ce qui a une hauteur est debout. Mêmes noms et mêmes rangées que l'atlas : `spr()` est détourné, la simulation ne change pas. Un homme : 17 pixels, demande de Jérôme. Les héros de face et de dos : `debout_faces.py`, une grille de dix-sept colonnes chacun, et leurs gestes dans `gestes()`. Images posées de l'arrière vers l'avant (`poserDebout`), ombres en un seul voile. Le bouton « Essai : toutes les missions » n'apparaît qu'avec `#toutes` au bout de l'adresse, et n'enregistre rien (`essai_`).
- Arbres : neuf essences, cinq états (jeune, adulte, vieux, mort, brûlé), quatre images de vent. `BOIS_DE` donne les essences et les âges d'une mission ; `nomArbre()` tire l'arbre de sa place, donc rien ne se sauve. Demande de Jérôme : on doit reconnaître l'essence.
- Décor : `DEBOUT.var` donne le nombre de variantes, quatre images chacune ; `LENT` règle la vitesse, `PLATS` ce qui se pose à même le sol. Un test refuse un objet sans ses quatre images, ou une mission dont un objet n’est pas dessiné debout.
- Munitions et feux : `js/feux.js`, images par `outils/debout_feux.py`. Chaque munition a sa silhouette et sa couleur (demande de Jérôme : les distinguer d'un coup d'œil). La simulation pose seulement une étiquette `n` (`fusil`, `mitr`, `oeuf`, `manche`, `bombe`, `obus`, `gros`, `dynamite`), qu'elle ne relit jamais. Les fonctions `dessiner…` ne connaissent que l'écran : la bible les reprend. Flammes : cinq tailles, huit images. Lueurs réduites de jour.
- Carte de campagne : `js/carte.js`. Un paysage peint à l'ouverture (`preparerCarte`, gardé tant que les étoiles ne changent pas), puis animé (`animerCarte`). `FLORE` dit ce qui pousse autour de chaque mission. Les boutons `.noeud` restent du DOM pour le clavier et la manette ; le canvas lit leur place.
- Murs : `hautMur()` donne la hauteur au pixel (jusqu'à seize ; six devant un emplacement, sinon il cache la croix), `faceMur()` la brique, l'enduit, les fenêtres ou les créneaux du fort. `monterMurs()` relève la pierre à chaque bloc repeint, `poserMurs()` la range avec les hommes.
- Missions sombres (oise, bourbier, caillebotis, crete) : `sombre` teinte une copie de l'atlas pour le décor seul, `noir` et `averse` ne changent que le dessin. Les hommes gardent leurs couleurs, et la vue des défenses ne change pas.
- Cartes pouvoir : `cartesP()` les liste, `jouerCarte(id,x,y)` agit. On peut toutes les gagner, une seule part en mission (0.29.0, demande de Jérôme : pas de pouvoirs à l'infini) : `campagne.carteP`, choisie sur l'écran des héros (`choixPouvoir`), sinon celle d'avant (`carteDe`, `bonusPour`). Une bataille sauvée avec deux cartes les garde. Celles à zone reprennent l'outil artillerie avec `zone`. L'attente ne baisse que pendant les vagues.
- Bords de l'écran : `--g`, `--d`, `--b` et `--h` (haut : la barre d'état de l'iPad, vue en 0.18.0 par-dessus les boutons). Tout ce qui se colle en haut ajoute `var(--h)`. Se simule dans Chromium par `Emulation.setSafeAreaInsetsOverride`.
- Taille de l'écran : toujours `fenetre()`, jamais `innerHeight`, qui oublie la barre d'état quand le jeu est installé sur iPhone.
- Vérifier aussi dans WebKit, le moteur de Safari (paquet Ubuntu `gir1.2-webkit2-4.1`), à 1280, 1512 et 1728 de large : Chromium ne montre pas ses défauts.
- Intro (`js/intro.js`) : 2,75 s, un toucher la passe ; au retour au titre, on reprend à l'arrivée des héros. Une seule image blanche, jamais deux de suite : pas de clignotement. `peindreIntro(t)` ne dépend que de `t`, donc se capture à n'importe quel instant. Le jeu ne se dessine pas pendant ce temps. Animations réduites : l'image finale, fixe.
- Style manga 90 : bloc en fin de `css/style.css`. Encre `--ink` autour de tout, aplats coupés net, titres `h2` penchés en dégradé (`--titre`), trame de points sur les panneaux. Jamais de `text-shadow` sur un titre en dégradé : il passe devant les lettres ; l'encre vient de `filter: drop-shadow`.
- Scènes (`ouvrirScene`, `peindreScene`) : entrée en mission, victoire, défaite, sur le canvas `#intro`. `bandeau_(qui)` : un regard traverse l'écran 0,9 s (pouvoir d'un héros, arrivée du colosse), le jeu continue dessous. Portraits `p_…` : cadrés dans les dessins de l'intro (`CADRES`).
- Affiches : entrée en mission (`annoncer`, `patienter` : 4 s ou un toucher), carte, fins de bataille (`issue` : `gagne` plante le drapeau, `perdu` assombrit). Une nouvelle mission a son entrée dans `AFFICHES`, un test le vérifie.
- Cartes à jouer (`carteJeu`) : cinq sur sept, héros quatre sur cinq, tout se mesure en `--u`, un centième de la hauteur, posé par `calibrer()`. Ni `cqh` ni `zoom` : Safari les multiplie l'un par l'autre et le texte débordait en 0.14.0. L'enveloppe ne bouge pas, seul `.corps` s'incline : sinon la carte fuit sous le pointeur et tremble. Bordure d'or au niveau 3. `ajuster()` pose `--f` pour réduire le texte d'une carte qui déborde : l'appeler après tout affichage de carte.
- Compétences : des médaillons, trois états (`acquise`, à prendre, `fermee`, plus `chere` quand il manque des étoiles), et la carte de celle qu'on regarde. Les textes tiennent en trois lignes environ : au-delà, ils sortent de la carte.
- Ombres portées (`ombres`) : un seul voile pour toutes, sinon elles noircissent en se croisant ; leur longueur suit l'heure de la mission. Lueurs (`lueurs`) en mode `lighter`, plafonnées, jamais tout l'écran.
- Nouveautés (0.33.0, demande de Jérôme : elles ne se voyaient pas assez) : `aVoir` est rempli par `ui.fin`, `decouvrir(l,apres)` montre une grande carte par nouveauté (`#decouv`), puis va où le joueur allait. Une nouvelle défense, un nouveau héros ou un nouveau `don` demande sa scène dans `DEMOS` et son `geste` dans `DEBLOCAGES` ; un test le vérifie. Une scène ne dépend que de `T` ; seule la fumée a une mémoire. Le décor est celui des cartes bonus, en plus large.
- Leçons : après la première mission, `nouvelleLecon()` montre chaque nouveauté une seule fois, le jour où elle sert (`vus.l_…`). Toute nouvelle action du joueur doit y avoir sa leçon. La contre-attaque aussi (`charge`, 0.35.0) : Jérôme ne trouvait la règle nulle part.

- Fumée (`js/fumee.js`, demande de Jérôme : un vrai simulateur, organique, dans le style manga). Une grille d'air (chaleur, tourbillons, pression, inertie) porte des volutes ; chacune est un cœur et six bourgeons, peints en quatre aplats cernés d'encre. `new Fumee(l,h)`, `emettre(genre,x,y,{…})`, `souffle(x,y,force,rayon)`, `pas(dt)`, `peindre(g,ox,oy,l,h)`. Elle ne connaît que des pixels et a son propre hasard. `js/volutes.js` dit qui fume : bataille (`fumees_`, une grille sur tout le terrain, sources hors champ ignorées), rien d'autre ; la carte et les cartes bonus ont leur exemplaire. Jérôme a refusé les petites volutes devant les illustrations (« cheap ») : pas de fumée dans les scènes ni les écrans de choix. À l'écran-titre, de grosses colonnes (`fumeeIntro`, seize teintes `colonne0` à `colonne15`), couleur de feu à la base et noires en haut, qui ne dépendent que de `t`. Elles montent à huit ou neuf pixels par seconde. La forme d'une volute (`s`) ne change jamais pendant sa vie : en 0.22.0 elle suivait la hauteur, et la fumée bouillonnait à toute vitesse. Coût : environ 0,5 ms de calcul et 1,5 ms de dessin. Une fumée ne s'éteint pas en transparence : elle se troue et s'effiloche.
- Échappements (`ECHAP`, `echapper`, genre `echap`, 0.35.0, demande de Jérôme) : fumée noire violacée, d'un seul tuyau par engin, grosse pour le Colosse. Les places sont mesurées sur les dessins : les refaire si un engin change dans `debout_engins.py`.
- Vie (`js/vie.js`) : hommes au repos (`auRepos` : fume, mange, salue, se couche sous l'obus, saute de joie), bêtes par mission (`FAUNE`), traces de pas et ornières, fuyards. Dessin seul, hasard `alea2`. Peu de bêtes, à l'échelle des hommes (un lapin : cinq pixels, un chien : sept), et toutes s'enfuient dès que la vague part : demandes de Jérôme.
- Chevaux (`outils/debout_chevaux.py`) : un squelette en volume, tourné dans la vraie direction, peint au pixel. Trois robes (`ROBES`, tirées de `e.k`), huit images de galop, le pas sur place, le cabré au contact, la chute. Les silhouettes de l'affiche de la lisière (`PANTIN.cavalier`) viennent du même dessin.
- Pause (`#regl`) : demande de Jérôme, aucun défilement, tout est là dès l'ouverture. Le reste est dans des pages (`pageReglages` : Options, Commandes, Nouveautés) ; Retour, Échap et B remontent d'un cran. À vérifier jusqu'à 667 sur 331.
- Passage (`js/passage.js`) : de l'illustration à la bataille, une explosion troue l'image (boule de neige à la trêve). Choix de Jérôme parmi quatre essais filmés. L'interface attend la fin (`.passe_`), la pause y met fin.
- Tir ennemi : l'homme s'arrête 0,6 s pour tirer (`e.halte`), à 92 pas, et ne se retourne plus sur une position dépassée. En 0.21.0, plus de la moitié des tirs partaient dans le dos des défenses.
- Missions secrètes (`data/secretes.js`) : propriétés non énumérables de `MISSIONS` et d'`AMBIANCES`, donc hors des quinze, des 45 étoiles et des bonus dus. La trêve de Noël s'ouvre avec cinq lanternes (`LANTERNES`, `campagne.lanternes`) ; `mission.neige` change tirs, explosions, sons et chutes, personne n'y meurt. L'usine demande la dernière mission et dix-huit étoiles ; `fours` : trois fourneaux, chacun fabrique les ennemis de son couloir, un fourneau éteint ne produit plus, trois appellent le Colosse. Étoiles : une par fourneau. `cadeauxDe` : bonnets et petit robot (`DEFENSES.robot`), fixés au départ dans `cadeaux`.
- Dessins neufs : ils n'existent que dans l'atlas debout ; `F[n]` les reprend (`neuf`), `icone()` et les fiches les trouvent donc par leur nom.
- Cartes bonus (`js/cartes.js`) : une scène animée par bonus et par niveau, cadre bleu, argent, puis or et rouge. Niveau 1 de près et de jour, niveau 3 large sous un ciel de feu. Un nouveau bonus demande son entrée dans `SCENES_B` et `CADRE_B`.
- Étoiles dépensées : elles volent du compteur au médaillon (`volEtoiles`) et reviennent quand on oublie. « Reprendre » puis « Oublier » n'étaient pas compris : « Récupérer 2 ★ » et « Tout récupérer » (0.34.0, demande de Jérôme) sont de petits boutons discrets (`.discret`), sous une compétence apprise seulement. Le compteur (`compteurE`) est ce qu'on voit d'abord.
- Caisses bonus (0.25.0, `COLIS`, `lacherColis`, `ramasser`) : un ennemi sur onze, compté et non tiré au sort, donc même graine, même bataille. Le robot d'équilibrage ne les ramasse pas : c'est un petit plus pour l'enfant qui regarde le terrain. Jamais pendant le tuto. Leçon `l_colis`.
- Soldats : `qui_(k,arme)` annonce l'homme avant `spr()` ; `ARMES_` dit qui n'a pas de fusil (1 : artilleurs, avec leur uniforme ; 2 : servants et sapeurs). `imageHomme` remplace des couleurs exactes : changer une teinte dans `make_debout.py` demande de changer `js/hommes.js`. Tout appel doit finir par `qui_(null)`.
- Servants (`servirCanon`, `servirMitrailleuse`, `servirCrapouillot`, `servirProjecteur`) : tout se déduit de `d.cd` et `d.tire`. On doit voir l'obus passer du râtelier aux bras, puis dans le tube (demande de Jérôme).
- Arbres : poussés au fil des images, avec un budget (`budgetA`), sinon l'ouverture d'une mission se fige (6 ms par arbre).
- Morts (`debout_morts.py`) : un corps, casque et fusil à côté, jamais de sang. À l'échelle d'un homme debout (dix-sept pixels) : `KL` et `KR` ; Jérôme les a trouvés trop grands deux fois.
- `routes` : la clé du dessin doit contenir la mission. En 0.24.1, les flèches de la mission d'avant restaient à l'écran et l'ennemi semblait marcher hors du chemin.
- Boutons et emplacements : rien au milieu de l'écran en préparation. L'annonce de la vague est dans la barre du haut ; `bienCadrer()` ouvre la carte là où les boutons cachent le moins de places ; `voiler()` rend transparente une étiquette posée sur une place.
- Icônes des améliorations : `outils/intro_icones.py`, quarante-huit pixels, noms `k_…`, rangées dans l'image de l'intro ; `F[n].intro` les fait passer par `icone()`. Un test refuse une amélioration sans icône.
- Visages (`outils/intro_visages.py`, 0.30.0, demande de Jérôme : s'inspirer des shônen) : peints trois fois trop grands puis réduits à la teinte majoritaire (`reduit`). `trait` : un coup de plume, fin aux bouts ; `meche` : large, attachée au crâne ; `sourire` : une seule rangée blanche. Il a refusé les dents séparées, les mèches qui partent de nulle part et les coiffures posées à plat. Les habits (`habit_…`, `echarpe`) sont au même endroit. Ni mains ni objets (0.32.0, demande de Jérôme : « catastrophiques »). Le cimier du costaud se calcule sur la ligne du milieu du crâne (`mil`). `closC` et `closT` : la bande des yeux clos, pour le clignement de l'accueil.
- Portraits : `p_…` cadre la tête seule ; Jérôme a refusé les bustes sur les cartes de héros. `finir()` dans `make_intro.py` ajoute demi-teintes, traits colorés et contre-jour. Les yeux en sont exclus : ils se délavaient.
- Carte : une mission fermée n'apparaît pas, ni son décor ni sa route. La fumée qui la cache défile sans arrêt (`peindreMer` : trois bancs sans raccord, un pochoir, des volutes en lisière) ; `campagne.vuC` retient ce qui était ouvert, et le vent chasse la fumée des missions neuves (`mer.part`). Des boules cernées une à une ressemblaient à des galets : une volute est une grappe avec un seul contour. Coût : 6 ms par image, treize fois par seconde.
- Un seul chemin (0.27.0, demande de Jérôme) : `ouverte()` n'ouvre que les suites de la mission gagnée la plus avancée (`etapeDe`). Rien de plus ne se sauve. Perdre ne ferme rien ; une bataille en cours se finit toujours (`ouv`). Conséquences : neuf missions, vingt-sept étoiles, `ETOILES_USINE` à 18 (30 était devenu impossible), une lanterne à chaque étape des deux côtés. Un test parcourt tous les chemins.
- Croix des places (`croixTerre`) : couleur de terre, dessinée par-dessus le sol, sinon la brique du Saillant et les obus l'effacent. Le jaune vif de la 0.27.0 a été essayé puis refusé par Jérôme : trop explicite.
- Voir ses unités (0.31.0, demande de Jérôme) : `solCalme` pose une terre lisse par-dessus le terrain à chaque place, les petits objets en restent à 42 pas ; `lisere` cerne nos unités d'un pixel clair (jamais l'ennemi). Coût : moins d'une milliseconde par image.
- Enlever une unité : deux gestes, `oter()` (croix rouge, puis « Enlever ? » ou « Garder »), au clavier aussi (X deux fois). Jérôme en perdait par erreur.
- Musique : ambient électronique minimale (demande de Jérôme), 96 battements, humeur lue dans l'état (`humeurDe`). Rien au-dessus de 4 kHz.
- Cartes bonus : décor peint une fois par carte et par niveau (`peindreFondB`), avec de vrais arbres ; `LIEU_B` dit le lieu.
- Trous d'obus (`bombarder`, `trous_`, 0.25.1, demande de Jérôme) : un obus dans un trou l'agrandit. Les volumes s'additionnent, donc racine cubique, 32 pas au plus. Deux trous voisins gardent chacun leur place mais leurs contours se fondent (`fondre`, `creuser_`) : la cloison s'effondre. `cratere()` seul sert au relief de départ. `trous_` se sauve avec la partie.
- Sons (0.25.1, demande de Jérôme : « organiques et naturels mais abstraits ») : trois matières dans `synthese.js`, `air`, `bois` et `peau`, accordées au ré de la musique. Il a refusé le sifflet d'arbitre et le sifflement joué à chaque obus : jamais de note tenue dans l'aigu, et `siffle` au plus toutes les 2,6 s.
- Engins (`debout_engins.py`) : la boue, la rouille et la peinture écaillée se calculent dans le repère de l'engin (`peau`), donc elles tournent avec lui. `phaseDe(e)` : une phase par tiers de vie perdu (demande de Jérôme). Chars : `…_x`, troué et sans équipage, dès la phase 1, en feu à la phase 2 (`volutes.js`). Colosse : `e_colosse_1`, `_2`, puis `ep_colosse` (quatre images de braises, trois de chute, d'après `d.ne`) ; `debout()` multiplie sa rangée par quatre. Une seule grosse croix, sur le plastron : il a refusé les petites. `arracher()` fait voler les plaques. `palette_()` limite chaque engin à une cinquantaine de couleurs : sans elle, l'atlas passait de 1,5 à 2,3 Mo.

## Exceptions aux conventions

- Scripts classiques et non modules ES : moteur repris de La traversée, qui partage une portée commune (y compris les tests, par `outils/monde-node.mjs`).
- Pas de `<dialog>` : la scène pivote quand le téléphone est tenu droit, et un dialogue sortirait de la rotation.
