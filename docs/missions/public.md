# Mission : site public (vitrine, catalogue, pages cours / parcours / écoles)

## Périmètre de fichiers
`src/app/(public)/**` (sauf `certificats/**`), `src/lib/catalog/**`, `src/components/catalog/**`, `src/app/sitemap.ts`,
`src/app/robots.ts`, `src/app/opengraph-image.tsx`. Vous pouvez ajuster `src/app/(public)/layout.tsx` si nécessaire.

## À construire
1. **Couche de données** `src/lib/catalog/` : `listCourses({q, category, level, sort, page})`, `getCourseBySlug(slug)`
   (cours + modules + leçons (sans blocs) + FAQ + avis + auteur + parcours qui l'utilisent), `listPrograms()`,
   `getProgramBySlug(slug)` (groupes → cours avec `labelOverride`), `listSchools()`, `getSchoolBySlug(slug)`,
   `searchAll(q)` (cours, parcours, leçons), `getHomeData()`. Seuls les contenus `published` sont publics.
   **Visibilité des écoles** : une école `isPublic = false` et ses parcours n'apparaissent jamais sur le site public
   (ils servent de démonstration de branding côté enseignant/admin). Un enseignant/admin connecté peut les voir
   avec un bandeau « Aperçu privé ».
2. **Actions** `src/lib/catalog/actions.ts` : `enrollInCourseAction(courseId, {programId?, schoolId?})` (crée l'inscription
   si absente, incrémente `enrollmentCount`, redirige vers `/apprendre/<slug>`), `enrollInProgramAction(programId)`
   (inscrit au parcours + à tous ses cours). Non connecté → redirection `/inscription?next=...`.
3. **Pages**
   - `/` : page d'accueil ambitieuse — hero (proposition de valeur claire : apprendre l'informatique par la pratique,
     parcours alignés sur les référentiels officiels BUT / BTS SIO / titres pro / NSI), **démo interactive réelle**
     (un mini bac à sable Python ou un mini quiz jouable, en réutilisant les composants de `src/components/playground`
     / `src/components/quiz`), parcours et cours à la une (requêtes réelles ; réglage `siteSettings.featured` s'il existe,
     sinon les plus suivis), « comment ça marche », fonctionnalités (quiz, exercices auto-corrigés, Q&R avec l'enseignant,
     certificats, révisions espacées), section enseignants/écoles (cours « habillables » aux couleurs d'une école),
     chiffres réels issus de la base (nombre de cours, de leçons, de quiz), extrait de la FAQ du site, appel à l'action.
     **Aucun faux témoignage, aucun faux logo de partenaire, aucun chiffre inventé.**
   - `/cours` : catalogue avec recherche, filtres (catégorie, niveau, durée), tri, pagination, état vide soigné.
   - `/cours/[slug]` : en-tête (titre, sous-titre, niveau, durée, note, nb d'inscrits, bouton S'inscrire / Continuer),
     objectifs, prérequis, **programme détaillé** (modules repliables → leçons avec durée, type, badge « Aperçu »),
     FAQ du cours, avis, enseignant, parcours contenant ce cours, CTA collant sur mobile. Données structurées JSON-LD `Course`.
   - `/cours/[slug]/apercu/[lessonSlug]` : lecture publique des leçons `isPreview` via `BlockRenderer` (mode `preview`,
     voir `src/components/blocks`), avec incitation à s'inscrire.
   - `/parcours`, `/parcours/[slug]` : parcours avec ses groupes (semestres / blocs), cours listés avec leur intitulé de
     maquette (`labelOverride`) et le cours réel, durée totale, compétences visées (`outcomes`), intitulé officiel visé,
     bouton d'inscription au parcours, progression si connecté.
   - `/ecoles`, `/ecoles/[slug]` : la page d'une école applique **son thème** (tokens surchargés localement sur la page,
     cf. `themeToCss` de `src/lib/theme`), présente ses parcours alignés, et propose « Voir tout le site aux couleurs de
     cette école » (lien vers `/api/brand?ecole=<slug>&next=...`). Mention obligatoire et visible :
     « Parcours aligné sur le programme public de l'établissement. Online Academy est indépendant et n'est pas affilié à cet établissement. »
     N'utilisez jamais le logo officiel d'un établissement réel : monogramme généré à partir du nom.
   - `/recherche?q=` : recherche globale. `/faq` : FAQ du site (`faqs.courseId IS NULL`). `/a-propos`.
   - `/mentions-legales`, `/confidentialite` (RGPD : données collectées, base légale, durée, droits, sous-traitants
     hébergement/base/e-mail/IA, cookies strictement nécessaires uniquement), `/cgu` : gabarits sérieux dont les champs
     propres à l'éditeur (nom, adresse, SIRET, contact) proviennent de `siteSettings` (clé `legal`) avec repli « à compléter ».
4. **SEO** : `generateMetadata` partout, `sitemap.ts`, `robots.ts`, image Open Graph générée (`next/og`).
5. Composants réutilisables dans `src/components/catalog/` : `CourseCard`, `ProgramCard`, `SchoolCard`, `LevelBadge`,
   `RatingStars`, `CourseSyllabus`, `FaqList`.

## Vérification attendue
Importer le contenu de démo (`npm run content:sync`) puis tester réellement chaque page (Playwright, 1440 et 390 px,
clair et sombre), l'inscription à un cours et à un parcours avec `etudiant@example.com` / `demo1234`, la recherche,
les états vides, une école non publique (invisible en public, visible pour un admin).
