# Mission : espace étudiant (tableau de bord, lecteur de leçon, Q&R, notes, certificats, gamification)

## Périmètre de fichiers
`src/app/(app)/**` (sauf `parametres/**`, `entrainement/**` et `layout.tsx`), `src/app/apprendre/**`, `src/app/rejoindre/**`,
`src/app/(public)/certificats/**`, `src/lib/learning/**` (les fichiers `actions.ts` et `render-data.ts` existent déjà :
vous pouvez les compléter), `src/lib/gamification/**`, `src/lib/qa/**`, `src/lib/notifications/**`,
`src/components/learning/**`, `src/components/qa/**`.

## À construire
1. **Lecteur de leçon** `/apprendre/[courseSlug]` (redirige vers la dernière leçon vue ou la première) et
   `/apprendre/[courseSlug]/[lessonSlug]` — mise en page dédiée, concentrée sur la lecture :
   - barre latérale repliable : plan du cours (modules → leçons, coches de complétion, durée, progression globale) ;
   - contenu rendu par `BlockRenderer` + `loadLessonRenderData` (`src/components/blocks`, `src/lib/learning/render-data.ts`) ;
   - onglets **Leçon / Questions / FAQ / Notes** (état dans l'URL `?onglet=`) ;
   - bouton « Marquer comme terminée » (+ complétion automatique quand le quiz d'une leçon `kind: quiz` est réussi),
     navigation précédent/suivant, raccourcis clavier (← →), favori, suivi du temps passé (battement toutes les 30 s) ;
   - accès : inscrit au cours, ou enseignant/admin du cours ; sinon leçon `isPreview` → redirection vers l'aperçu public,
     autre → page du cours. Les leçons `draft` sont invisibles pour les étudiants ;
   - fin de cours : toutes les leçons terminées (et quiz `graded`/`final` réussis) → inscription `completed`,
     **certificat** émis automatiquement, écran de félicitations, invitation à laisser un avis.
2. **Questions / réponses** (`src/lib/qa/`, `src/components/qa/`) : sous chaque leçon et au niveau du cours.
   - poser une question : titre, corps Markdown (aperçu en direct via `MarkdownClient`), **visibilité publique ou privée**
     (privée = visible uniquement par l'auteur et les enseignants du cours — à garantir dans TOUTES les requêtes et actions) ;
   - liste : questions publiques du cours/de la leçon + mes questions privées ; tri (récentes, plus votées, sans réponse),
     recherche, badge « Privée », « Résolue », « Épinglée » ;
   - fil de réponses (Markdown), badge « Enseignant », réponse acceptée (par l'auteur ou un enseignant), vote « utile »
     sur les questions, modification/suppression de ses propres contributions ;
   - notifications à l'auteur quand on lui répond ; XP quand une réponse est acceptée.
   - `/mes-questions` : toutes mes questions et leur état.
3. **FAQ** : onglet FAQ du lecteur (FAQ du cours + FAQ rattachées à la leçon), recherche instantanée.
4. **Notes personnelles** : onglet Notes (enregistrement automatique), `/mes-notes` (toutes les notes groupées par cours,
   recherche, export Markdown).
5. **Tableau de bord** `/tableau-de-bord` : reprendre où j'en étais, mes cours (progression), mes parcours (progression
   par groupe), série de jours / XP / niveau, badges récents, cartes à réviser aujourd'hui, annonces, échéances de mes
   classes, dernières réponses à mes questions, suggestions de cours. États vides engageants pour un nouvel inscrit.
   `/mes-cours` (en cours / terminés / favoris).
6. **Certificats** : `/mes-certificats`, page certificat imprimable (CSS d'impression A4 paysage, bouton « Télécharger en PDF »
   = impression), code de vérification ; page publique `/certificats/[code]` (authenticité, nom, intitulé, date, heures,
   habillage de l'école si `schoolId`). Données figées dans `certificates.data`.
7. **Gamification** (`src/lib/gamification/`) : `awardXp(userId, type, amount, refId)` idempotent par (type, refId),
   mise à jour de la série quotidienne (fuseau Europe/Paris), niveaux, catalogue de ~15 badges (première leçon, série de
   3/7/30 jours, premier quiz parfait, 10 exercices résolus, premier cours terminé, première question, réponse acceptée…)
   attribués automatiquement + notification. Branchez l'XP sur : leçon terminée, quiz réussi, exercice/jeu résolu,
   carte révisée (complétez `src/lib/learning/actions.ts` de façon minimale). `/classement` : XP de la semaine
   (global et par classe), affichage prénom + initiale, option de retrait dans les préférences.
   `/profil` : statistiques, badges, activité.
8. **Révisions** `/revisions` : session de répétition espacée des cartes mémoire dues (toutes leçons des cours suivis),
   à partir du composant de cartes existant et de `reviewFlashcard`.
9. **Classes** `/rejoindre/[code]` : rejoindre une classe (cohorte) → membre, `users.schoolId` = école de la classe
   (active le branding), inscription aux cours de la classe. `/mes-classes` : mes classes, cours assignés et échéances.
10. **Avis** : noter un cours (1–5 + commentaire) à partir de 30 % de progression → met à jour `ratingAvg/ratingCount`.
11. **Notifications** `/notifications` : liste, marquer comme lues (la cloche de l'AppShell lit déjà le compteur).

## Vérification attendue
Avec le cours de démo importé et le compte `etudiant@example.com` : parcours complet réel en Playwright — inscription,
lecture, quiz, exercice, complétion de toutes les leçons → certificat, question publique + privée (vérifier qu'un autre
étudiant ne voit PAS la privée, y compris par URL directe), note, favori, révisions, classement ; mobile 390 px et mode sombre.
