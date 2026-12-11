# Mission : espace d'administration

## Périmètre de fichiers
`src/app/admin/**` (sauf `layout.tsx`), `src/lib/admin/**`, `src/components/admin/**`.

## À construire (toutes les actions exigent `requireRole('admin')` et écrivent dans `audit_log` via un utilitaire `logAudit`)
1. `/admin` : vue d'ensemble — indicateurs (utilisateurs, actifs 7 j, inscriptions, cours terminés, questions ouvertes,
   usage IA), courbes simples en SVG (inscriptions et activité par jour sur 30 j), dernières inscriptions, alertes
   (cours importés modifiés dans l'app, e-mails en échec…).
2. `/admin/utilisateurs` : recherche, filtres (rôle, statut), pagination ; changer le rôle (étudiant / enseignant / admin),
   désactiver / réactiver, déconnecter partout (invalider les sessions), créer un compte (ex. inviter un enseignant avec
   mot de passe provisoire), fiche détaillée (inscriptions, activité, classes), export CSV. Garde-fous : impossible de se
   rétrograder soi-même ou de supprimer le dernier admin.
3. `/admin/ecoles` : CRUD des écoles + **éditeur de thème (branding)** : préréglage de départ (`src/lib/theme/presets.ts`),
   couleur primaire et d'accent, rayon, polices (liste de Google Fonts), URL du logo (ou monogramme généré), slogan ;
   **aperçu en direct** (carte de cours, boutons, extrait de leçon avec code et encadré, en clair et sombre) ;
   avertissements de contraste AA ; bascule « publique » ; bouton « Prévisualiser tout le site avec cet habillage »
   (`/api/brand?ecole=<slug>`) ; lien vers la fiche de l'étude de marché (`researchRef`).
4. `/admin/parcours` et `/admin/cours` : listes globales, changement de statut, réattribution de l'auteur,
   mise à la une (réglage `siteSettings.featured`), liens vers le constructeur enseignant.
5. `/admin/contenu` : synchronisation du contenu fichiers → base : état de chaque cours de `content/`
   (nouveau / modifié / à jour / modifié dans l'app) en s'appuyant sur `src/lib/content` (`syncContent`), lancement de
   l'import (global ou par cours, option forcer), journal du dernier import. Prévoir le fonctionnement en production sur
   Vercel (fichiers `content/**` inclus dans la fonction via `outputFileTracingIncludes` dans `next.config.ts` pour cette route).
6. `/admin/faq` : FAQ du site (CRUD + ordre). `/admin/annonces` : annonces globales. `/admin/moderation` : dernières
   questions / réponses / avis avec suppression. `/admin/emails` : boîte d'envoi (`email_outbox`). `/admin/journal` : journal d'audit filtrable.
7. `/admin/parametres` : réglages du site dans `site_settings` — nom du site, inscriptions ouvertes ou non, IA activée +
   quotas quotidiens, thème par défaut (préréglage), contenus à la une, e-mail de contact, informations légales de
   l'éditeur (clé `legal`, utilisées par les pages légales). Fournir `getSiteSettings()` typé (zod, valeurs par défaut)
   dans `src/lib/admin/settings.ts`, réutilisable par les autres espaces.
8. `/admin/etude-de-marche` : navigateur de l'étude de marché à partir des fichiers `research/**/index.json` et
   `research/**/*/establishment.json` (s'ils existent ; structure tolérante) : liste des établissements (Montpellier /
   France à distance) avec filtres, fiche (formations, cours, offres d'emploi d'intervenant avec liens, sources),
   action « Créer l'école à partir de cette fiche » (pré-remplit `/admin/ecoles`), et tableau de correspondance
   établissement → nos parcours. Inclure les JSON de `research/` dans le traçage des fichiers pour Vercel.

## Vérification attendue
Avec `admin@example.com` / `demo1234` : chaque page testée réellement (Playwright), changement de rôle, création d'école
avec thème + prévisualisation du site brandé, synchronisation du contenu, réglages. Vérifier qu'un enseignant et un
étudiant ne peuvent accéder à AUCUNE page ni action d'administration. Desktop + 390 px, clair + sombre.
