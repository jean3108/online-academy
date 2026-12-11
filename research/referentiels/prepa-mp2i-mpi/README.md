# Classes préparatoires MP2I / MPI : programme d'informatique (1re et 2e années)

- Autorité : Ministère de l'Enseignement supérieur et de la Recherche : BO spécial n°1 du 11 février 2021, Annexe 1 (Programmes d'informatique), voies MP2I et MPI
- Niveau : Bac+1 à Bac+2 (CPGE scientifique)

## Sources

- https://cache.media.education.gouv.fr/file/SPE1-MEN-MESRI-4-2-2021/64/6/spe777_annexe_1373646.pdf
- https://www.enseignementsup-recherche.gouv.fr/fr/bo/21/Special1/ESRS2035777A.htm

Fichiers : sources/spe777.pdf

## Note
Un seul programme d'informatique couvre MP2I (S1, S2) et MPI (2e année, S3-4) ; les repères S1/S2/S3-4 figurent dans les intitulés. Langages : C, OCaml, SQL. Le PDF contient aussi le programme de physique-chimie MP2I (hors périmètre). L'ancienne option informatique MPSI/MP (programme 2013) a été remplacée par MP2I/MPI à la rentrée 2021 : non téléchargée.

## Unités

| Groupe | Code | Unité | Notions principales |
|---|---|---|---|
| Méthodes de programmation et récursivité (S1 à S3-4) | 1.1 | Algorithmes et programmes (S1) | Notion de programme comme mise en œuvre d'un algorithme; Paradigmes impératif structuré, déclaratif fonctionnel, logique (observés sur des exemples, pas de théorie générale ; GOTO hors programme ; le  |
| Méthodes de programmation et récursivité (S1 à S3-4) | 1.2 | Discipline de programmation (S1, S2, S3-4) | Spécification des entrées/sorties ; signatures de fonctions toujours précisées; Annotation par précondition, postcondition, propriété invariante (commentaires); Programmation défensive, assertions, so |
| Méthodes de programmation et récursivité (S1 à S3-4) | 1.3 | Validation, test (S1) | Jeu de tests écrit à la main (entrées et sorties attendues), partitionnement des domaines d'entrée, test des limites; Graphe de flot de contrôle ; chemins faisables ; couverture des sommets (instructi |
| Méthodes de programmation et récursivité (S1 à S3-4) | 2 | Récursivité et induction (S1, S2) | Récursivité d'une fonction, récursivité croisée, arbre des activations en cas d'appels multiples (S1); Récurrences usuelles T(n)=T(n-1)+an, T(n)=aT(n/2)+b, T(n)=2T(n/2)+f(n) (encadrements ad hoc, pas  |
| Structures de données (S1, S2, S3-4) | 3.1 | Types et abstraction (S1) | Types prédéfinis (booléen, entier, flottant), pointeur, type paramétré (tableau), type composé, tableaux statiques; Allocation (malloc) et désallocation (free) dynamique; Structure de données abstrait |
| Structures de données (S1, S2, S3-4) | 3.2 | Structures de données séquentielles (S1, S2) | Liste : implémentation par tableau (taille maximale, redimensionnement évoqué) ou maillons chaînés ; coût des opérations (S1); Pile et file : par tableau ou maillons chaînés (S1); Tableau associatif p |
| Structures de données (S1, S2, S3-4) | 3.3 | Structures de données hiérarchiques (S2, S3-4) | Définition inductive de l'arbre binaire ; vocabulaire : nœud, nœud interne, racine, feuille, fils, père, hauteur (arbre vide = -1), profondeur, étiquette, sous-arbre ; arbre complet dans un tableau; A |
| Structures de données (S1, S2, S3-4) | 3.4 | Structures de données relationnelles : graphes (S2) | Graphe orienté / non orienté G=(S,A), sommet, arc, arête, boucle, degrés d+(s) et d-(s), chemin, cycle; Connexité, forte connexité, graphe orienté acyclique (DAG), arbre = graphe connexe acyclique, fo |
| Algorithmique (S2, S3-4) | 4.1 | Algorithmes probabilistes et d'approximation (S3-4) | Algorithme déterministe, probabiliste (Las Vegas, Monte Carlo) ; exemples : k-ième minimum d'un tableau non trié, huit reines, nombre premier cryptographique; Problème de décision / d'optimisation, in |
| Algorithmique (S2, S3-4) | 4.2 | Exploration exhaustive (S2, S3-4) | Recherche par force brute ; retour sur trace (backtracking) (S2); Séparation et évaluation (branch and bound), relaxation continue évoquée (S3-4) |
| Algorithmique (S2, S3-4) | 4.3 | Décomposition d'un problème en sous-problèmes (S2, S3-4) | Algorithme glouton exact : codage de Huffman, sélection d'activité, ordonnancement de tâches unitaires avec pénalités (S2); Glouton d'approximation : couverture de sommets, sac à dos (S3-4); Diviser p |
| Algorithmique (S2, S3-4) | 4.4 | Algorithmique des textes (S2) | Recherche dans un texte : Boyer-Moore (version simplifiée), Rabin-Karp; Compression : algorithme de Huffman, Lempel-Ziv-Welch, décompression associée |
| Algorithmique (S2, S3-4) | 4.5 | Algorithmique des graphes (S2, S3-4) | Parcours en largeur, en profondeur, arborescence d'un parcours ; cycle, bicolorabilité, plus courts chemins en distance unitaire (S2); Accessibilité, tri topologique par parcours en profondeur, compos |
| Algorithmique (S2, S3-4) | 4.6 | Algorithmique pour l'IA et l'étude des jeux (S3-4) | Apprentissage supervisé : k plus proches voisins (distance euclidienne), arbres k-dimensionnels, ID3 (arbres binaires), matrice de confusion, sur-apprentissage; Apprentissage non supervisé : classific |
| Gestion des ressources de la machine (S1, S3-4) | 5.1 | Gestion de la mémoire d'un programme (S1) | Pile et tas d'un programme compilé, bloc d'activation; Portée syntaxique, durée de vie, variables globales/locales/paramètres; Allocation dynamique en C : malloc/free, pointeur nul, void*, transtypage |
| Gestion des ressources de la machine (S1, S3-4) | 5.2 | Gestion des fichiers et entrées-sorties (S1) | Interface de fichiers : taille, accès séquentiel; Implémentation : blocs, inodes, liens physiques et symboliques, espace de nommage hiérarchique; Accès, droits, attributs ; montage d'un support amovib |
| Gestion des ressources de la machine (S1, S3-4) | 5.3 | Concurrence et synchronisation (S3-4) | Fils d'exécution (pthread en C / Thread en OCaml), création et attente de terminaison, non-déterminisme; Atomicité, mutex, sémaphores ; algorithme de Peterson (2 fils) ; boulangerie de Lamport; Rendez |
| Logique (S2, S3-4) | 6.1 | Syntaxe des formules logiques (S2) | Variables propositionnelles, connecteurs ¬ ∨ ∧ → ↔, arité; Formules par induction, représentation en arbre, sous-formule, taille et hauteur; Quantificateurs ∀ ∃, variables libres/liées, portée, substi |
| Logique (S2, S3-4) | 6.2 | Sémantique du calcul propositionnel (S2) | Valuations, valeur de vérité; Satisfiabilité, modèle, tautologie, antilogie, ⊤ et ⊥; Équivalence (De Morgan, tiers exclu, décomposition de l'implication), conséquence logique Γ ⊧ φ |
| Logique (S2, S3-4) | 6.3 | Déduction naturelle (S3-4) | Règle d'inférence, dérivation, séquent H1..Hn ⊢ C (modus ponens, syllogisme Barbara); Arbre de preuve (définition inductive); Règles d'introduction/élimination pour ∧ ∨ ¬ →, correction ; règles pour q |
| Bases de données (S2) | 7 | Bases de données et SQL | Tables/relations, attributs, domaine, schéma, enregistrements; Clé primaire (éventuellement multi-attributs) ; index hors programme; Modèle entité-association 1-1, 1-*, *-* ; clé étrangère ; diagramme |
| Langages formels, calculabilité et complexité (S3-4) | 8.1 | Langages réguliers | Alphabet, mot, préfixe, suffixe, facteur, sous-mot, mot vide ε; Langage, union, concaténation, étoile de Kleene, définition inductive des langages réguliers; Expressions régulières (∅, ε, /, étoile),  |
| Langages formels, calculabilité et complexité (S3-4) | 8.2 | Automates finis | Automate fini déterministe, état accessible/co-accessible, émondé, langage reconnu; ε-transitions, automate non déterministe, déterminisation, construction de Thompson sur exemples; Automate de Glushk |
| Langages formels, calculabilité et complexité (S3-4) | 8.3 | Grammaires non contextuelles | Symbole initial, non-terminal, terminal, règle de production, dérivation (⇒, ⇒*), langage engendré, non-contextualité des langages réguliers; Arbre d'analyse, dérivations gauche/droite, ambiguïté, équ |
| Langages formels, calculabilité et complexité (S3-4) | 9 | Décidabilité et classes de complexité | Problème de décision, taille d'instance, opération élémentaire, complexité en temps, classe P; Réduction polynomiale; Certificat, classe NP, P ⊆ NP |
| Annexes : langages C et OCaml | A.1 | Langage C : à connaître (C99+) | Typage statique, passage par valeur, portées par accolades, fonctions à nombre de paramètres fixé, pile/tas, allocation statique/dynamique, durée de vie; Types int8_t/int32_t/int64_t, uint8_t/uint32_t |
| Annexes : langages C et OCaml | A.2 | Langage C : utilisable après rappel | #define/#ifndef/#endif (gardes d'en-tête), argc/argv, atoi, initialisateurs de tableaux et de structures, compilation séparée; fopen (r/w), fclose, fscanf, fprintf; pthread_create, pthread_join ; pthr |
| Annexes : langages C et OCaml | B.1 | Langage OCaml : à connaître (4+) | Typage statique avec inférence, polymorphisme naïf, passage par valeur, portée lexicale, curryfication, ordre supérieur, mémoire automatique; let, let rec, let rec ... and ..., fun, let ... in, if the |
| Annexes : langages C et OCaml | B.2 | Langage OCaml : utilisable après rappel | mod signes quelconques, **, enregistrements (mutables ou non); List : mem, exists, for_all, filter, map, iter ; Array : make_matrix, init, mem, exists, for_all, map, iter; Queue et Stack (create, is_e |
