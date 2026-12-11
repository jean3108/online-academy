# Mission : espace enseignant — constructeur de cours, éditeur de blocs, FAQ, parcours, classes, suivi

## Périmètre de fichiers
`src/app/enseignant/**` (sauf `cours/[id]/quiz/**`, `questions/**` et `layout.tsx`), `src/lib/teaching/**`,
`src/components/editor/**`. Un autre agent écrit en parallèle l'éditeur de quiz (`/enseignant/cours/[id]/quiz/[quizId]`),
l'assistant IA et la boîte de réception des questions : contentez-vous de faire des liens vers ces routes.

## À construire
1. `/enseignant` : tableau de bord (mes cours, étudiants inscrits, questions en attente, progression moyenne, activité récente).
2. `/enseignant/cours` : liste (brouillon/publié/archivé, recherche), création (`/enseignant/cours/nouveau`), duplication,
   archivage, suppression (confirmation). Un admin voit tous les cours. Toute action vérifie `canManageCourse`.
3. `/enseignant/cours/[id]` — constructeur à onglets (sous-routes) :
   - **Informations** : titre, slug, sous-titre, description (Markdown + aperçu), niveau, durée, catégorie, emoji, tags,
     objectifs, prérequis ; publication / dépublication avec contrôles préalables (au moins une leçon publiée, description…) ;
     co-enseignants (ajout par e-mail).
   - **Programme** : arbre modules → leçons avec **glisser-déposer** (@dnd-kit) pour réordonner et déplacer une leçon d'un
     module à l'autre (+ boutons clavier), ajout / renommage / suppression de module, ajout de leçon (titre, type),
     duplication, bascule aperçu gratuit / brouillon.
   - **Éditeur de leçon** `/enseignant/cours/[id]/lecons/[lessonId]` — éditeur **par blocs** :
     menu « Ajouter un bloc » (tous les types de `BLOCK_LABELS`, insertion entre deux blocs), réordonnancement (glisser +
     monter/descendre), duplication, suppression avec annulation ; formulaire d'édition par type :
     texte (Markdown avec barre d'outils et **aperçu en direct** côte à côte via `MarkdownClient`), encadré, code
     (CodeMirror, langage, nom de fichier, exécutable), vidéo, image, **quiz** (choisir un quiz existant du cours ou en
     créer un → redirige vers l'éditeur de quiz), exercice de code (énoncé, code de départ, solution, tests, indices,
     bouton « Tester la solution » qui exécute réellement), cartes mémoire, diagramme Mermaid (aperçu), contenu intégré,
     fichier, sections repliables, jeux (parsons, match, fill). Paramètres de la leçon (titre, slug, résumé, durée, type,
     aperçu, statut). **Enregistrement automatique** (anti-rebond) + indicateur d'état + protection contre la perte de
     modifications ; **« Aperçu étudiant »** fidèle via `BlockRenderer` (mode `preview`). Validation serveur des blocs
     avec `blocksSchema` (zod). Toute modification d'un cours `source = 'file'` renseigne `courses.appEditedAt`.
   - **FAQ** : CRUD des FAQ du cours (question, réponse Markdown, réordonnancement, rattachement optionnel à une leçon).
   - **Étudiants** : inscrits, progression, dernier accès, moyenne aux quiz ; détail par étudiant ; export CSV.
   - **Statistiques** : complétion par leçon (entonnoir), scores des quiz, questions les plus ratées, notes/avis.
   - **Annonces** : publier une annonce (notifie les inscrits via la table `notifications`).
   - **Devoirs** : créer un devoir (consigne Markdown, barème, échéance), consulter les rendus, noter et commenter.
     Côté étudiant, ajoutez la page de rendu `src/app/(app)/devoirs/**` (liste de mes devoirs, dépôt en Markdown, note reçue).
   - **Paramètres** : export du cours (JSON), zone de danger.
4. `/enseignant/parcours` : CRUD des parcours (cursus) — métadonnées, école associée, intitulé officiel, groupes
   (ex. « Semestre 1 ») et cours ordonnés par glisser-déposer avec `labelOverride` (intitulé de la maquette de l'école),
   publication. C'est la notion de **cursus composé de plusieurs cours**.
5. `/enseignant/classes` : CRUD des classes (cohortes) — nom, école, parcours, **code/lien d'invitation**
   (`/rejoindre/<code>`), cours assignés avec échéances, membres et leur progression, retrait d'un membre, annonce à la classe.

## Vérification attendue
Avec `prof@example.com` / `demo1234` : créer un cours complet de bout en bout dans l'interface (2 modules, 3 leçons avec
chaque famille de blocs), réordonner, prévisualiser, publier, puis le suivre comme étudiant ; modifier un cours importé
(vérifier `appEditedAt`) ; créer un parcours et une classe, rejoindre la classe comme étudiant. Playwright réel,
desktop + 390 px, clair + sombre. Vérifier qu'un autre enseignant ne peut PAS modifier mon cours (actions + URL directes).
