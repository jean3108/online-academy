# Guide de rédaction pédagogique des cours

Ce guide fixe le **niveau de qualité** attendu pour tout cours d'Online Academy. Le format technique des fichiers
(YAML, blocs, quiz…) est décrit dans [`CONTENT_FORMAT.md`](./CONTENT_FORMAT.md) : lisez les deux.

## 1. Principes

1. **Un cours = une promesse tenue.** Les `objectives` du cours sont des compétences observables
   (« Écrire une requête SQL avec jointure et agrégat »), et chaque objectif est effectivement travaillé ET évalué.
2. **Réutilisable entre écoles.** Un même cours sert plusieurs maquettes (BUT, BTS SIO, titres pro, bachelors…).
   Ne citez donc jamais une école dans le contenu ; n'écrivez pas « dans votre BTS ». L'alignement sur les maquettes
   se fait dans les parcours (`content/programs/*.yaml`), pas dans les leçons.
3. **Exactitude avant tout.** Tout code présenté doit fonctionner tel quel (versions actuelles : Python 3.12+, ES2023+,
   SQL standard / SQLite pour les bacs à sable, HTML5/CSS modernes). Pas d'approximations techniques, pas de pratiques
   obsolètes (ex. `var`, `mysql_*`, MD5 pour des mots de passe, `float` pour de la monnaie) sauf pour les dénoncer.
4. **Actif plutôt que passif.** L'étudiant doit *faire* quelque chose toutes les 5 minutes : exécuter, prédire, corriger,
   ordonner, compléter, répondre.
5. **Français soigné.** Vouvoiement, phrases courtes, ton direct et bienveillant, pas de jargon non défini, pas d'anglicismes
   inutiles (mais on garde les termes techniques usuels : *commit*, *framework*, *callback*…). Typographie française
   (espaces insécables avant `: ; ! ?`, guillemets « »).

## 2. Structure d'un cours

| Élément | Attendu |
| --- | --- |
| Modules | 3 à 6 modules, progressifs, chacun avec un titre orienté résultat |
| Leçons | 3 à 5 leçons par module (10 à 24 leçons par cours) ; 15 à 35 min chacune |
| Dernière leçon de chaque module | un **quiz de module** (`kind: quiz`, 8 à 12 questions variées) ou un exercice de synthèse |
| Fin de cours | un **mini-projet guidé** (`kind: project`) + un **quiz final** (`kind: quiz`, 12 à 20 questions, `kind: final` dans le bloc quiz) |
| FAQ du cours | 5 à 8 questions réellement fréquentes chez les débutants du sujet, réponses précises |
| Métadonnées | `description` vendeuse mais honnête (4–6 phrases), 4–7 `objectives`, `prerequisites` explicites, `tags`, `durationHours` réaliste |

La première leçon du cours est toujours en `preview: true` (aperçu gratuit).

## 3. Structure d'une leçon (800 à 1 500 mots hors code)

1. **Accroche** (2–4 phrases) : un problème concret, une question, une situation de terrain. Pas de « Dans cette leçon nous allons… ».
2. **Objectifs** de la leçon en 2–4 puces (ce que vous saurez *faire*).
3. **Développement** en 3 à 5 sections `##` :
   - une idée par section ; l'explication **précède** le vocabulaire ;
   - au moins un **exemple concret** par notion (code commenté, schéma Mermaid, tableau comparatif) ;
   - des **encadrés** : `definition` pour le vocabulaire, `tip` pour les bonnes pratiques, `warning` pour les pièges
     classiques, `example` pour les cas réels, `remember` pour l'essentiel ;
   - du **code exécutable** (`run`) dès que le langage le permet (Python, JavaScript, SQL, HTML/CSS) : l'étudiant modifie et relance ;
   - un **diagramme Mermaid** quand une structure, un flux ou une architecture s'y prête.
4. **Pratique intégrée** — au moins **deux** blocs interactifs par leçon, choisis parmi :
   `exercise` (exercice de code auto-corrigé avec `tests`, `hints`, `solution`), `parsons` (remettre le code dans l'ordre),
   `fill` (texte/code à trous), `match` (associer termes et définitions), `flashcards` (5–8 cartes de vocabulaire).
5. **Quiz de fin de leçon** : 3 à 5 questions (`quiz`), de types variés, qui testent la **compréhension** (prédire une sortie,
   repérer un bug, choisir la bonne approche) et non la mémorisation de phrases du cours.
6. **À retenir** : encadré `remember` de 3–5 puces + une phrase d'ouverture vers la leçon suivante.

## 4. Qualité des quiz

- Une seule idée par question ; énoncé sans ambiguïté ; pas de « toutes les réponses ci-dessus ».
- **Distracteurs plausibles** issus d'erreurs réelles d'étudiants (confusion `=`/`==`, off-by-one, portée des variables…).
- Chaque question a une `explanation` qui explique *pourquoi* la bonne réponse est juste **et** pourquoi le distracteur
  principal est faux. Ajoutez un `feedback` sur les choix les plus piégeux.
- Variez les types : `single`, `multiple`, `truefalse`, `short` (sortie d'un programme, commande), `numeric`,
  `ordering` (étapes d'un algorithme, d'un protocole), `matching`.
- Répartition de difficulté d'un quiz final : ~40 % facile, ~40 % moyen, ~20 % difficile (`difficulty`).
- Les réponses `short` listent toutes les variantes raisonnables (`answers`).

## 5. Qualité des exercices de code

- Énoncé précis : entrée, sortie attendue, contraintes, **un exemple**.
- `starter` : squelette qui s'exécute sans erreur (signature de fonction, commentaires `# À compléter`).
- `tests` : 3 à 6 assertions couvrant cas nominal, cas limites, et un piège. Les tests doivent **réussir avec `solution`**
  et **échouer avec `starter`**.
- `hints` : 2 à 3 indices gradués (du rappel de notion à la quasi-solution).
- SQL : toujours fournir `setup` (création + jeu de données réaliste de 5–15 lignes par table).

## 6. Niveau et progressivité

- `debutant` : aucun prérequis technique au-delà de ceux listés ; on explique tout, on avance par petites marches.
- `intermediaire` : on suppose les fondamentaux du domaine ; exemples proches de cas professionnels.
- `avance` : compromis d'architecture, performance, sécurité, cas limites, lecture de documentation/RFC.

## 7. Check-list avant livraison

- [ ] `npm run content:validate -- --course <slug>` passe **sans erreur** (et les avertissements ont été traités ou sont justifiés).
- [ ] Chaque leçon : accroche, objectifs, ≥ 2 blocs interactifs, quiz, « À retenir ».
- [ ] Tout le code a été relu ligne à ligne ; les sorties annoncées sont exactes.
- [ ] Les tests des exercices passent avec la solution.
- [ ] Aucune référence à une école précise ; aucune image externe ; aucun lien mort.
- [ ] Mini-projet et quiz final présents ; FAQ de 5 à 8 entrées.
