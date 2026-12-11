---
title: Les critères DICP
summary: Disponibilité, intégrité, confidentialité, preuve — savoir ce qu'une attaque met en cause.
duration: 25
kind: lesson
---

Trois incidents dans la même semaine : un hôpital ne peut plus consulter les dossiers patients, un prix a été modifié à 1 € dans une boutique en ligne, et une liste d'adresses de clients circule sur un forum. Les trois sont des « problèmes de sécurité », mais ce ne sont pas les mêmes propriétés qui ont été atteintes. Pour décider quoi protéger et comment, on s'appuie sur quatre critères.

Dans cette leçon, vous saurez :

- définir la **disponibilité**, l'**intégrité**, la **confidentialité** et la **preuve** ;
- rattacher un incident au(x) critère(s) touché(s) ;
- calculer une empreinte pour contrôler l'intégrité d'un fichier ;
- exprimer un besoin de sécurité de façon mesurable.

## Disponibilité : pouvoir utiliser le service

La **disponibilité** garantit que les ressources sont accessibles quand on en a besoin. On la mesure souvent en pourcentage de temps de fonctionnement : 99 % de disponibilité par an autorise encore près de 3,65 jours d'arrêt, alors que 99,99 % n'en autorise que 52 minutes environ.

Elle est menacée par les pannes matérielles, les erreurs d'exploitation, les catastrophes (incendie, inondation), mais aussi par les attaques : le **déni de service** (saturer un service pour le rendre inutilisable) et le **rançongiciel** (chiffrer les données pour les rendre inaccessibles).

Mesures typiques : redondance des équipements, sauvegardes, supervision, plans de reprise d'activité.

## Intégrité : des données exactes et non altérées

L'**intégrité** garantit que l'information n'a pas été modifiée de manière non autorisée, ni par accident ni par malveillance. Un virement dont on a changé l'IBAN, un programme modifié pour y glisser du code malveillant, un journal d'événements « nettoyé » par un intrus : ce sont des atteintes à l'intégrité.

Le moyen technique classique est l'**empreinte** (hachage) : on calcule une valeur courte à partir du contenu ; si le contenu change d'un seul bit, l'empreinte change complètement. Exécutez le code suivant et observez.

```python run
import hashlib

def empreinte(texte: str) -> str:
    """Renvoie l'empreinte SHA-256 d'un texte (en hexadécimal)."""
    return hashlib.sha256(texte.encode("utf-8")).hexdigest()

virement_1 = "Virement de 100 EUR vers FR7612345"
virement_2 = "Virement de 900 EUR vers FR7612345"

print(empreinte(virement_1))
print(empreinte(virement_2))
print("Identiques ?", empreinte(virement_1) == empreinte(virement_2))
```

Les deux empreintes n'ont rien en commun alors que le texte ne diffère que d'un caractère. Nous creuserons le hachage dans une leçon dédiée.

## Confidentialité : seuls les bons yeux

La **confidentialité** garantit que l'information n'est accessible qu'aux personnes autorisées. Une fuite de données, un courriel envoyé au mauvais destinataire, un ordinateur portable volé non chiffré, un mot de passe écrit sur un papier collé à l'écran : autant d'atteintes à la confidentialité.

Mesures typiques : contrôle d'accès, chiffrement, cloisonnement des réseaux, classification des informations (public, interne, confidentiel…), clauses de confidentialité.

:::warning Confidentialité et vie privée
La confidentialité est une propriété technique de sécurité. Les **données personnelles** relèvent en plus d'obligations légales (RGPD) que nous verrons en fin de cours.
:::

## Preuve : pouvoir démontrer ce qui s'est passé

Le quatrième critère, la **preuve** (on parle aussi de traçabilité et de non-répudiation), garantit qu'on peut établir **qui a fait quoi et quand**, et que l'auteur d'une action ne peut pas la nier. Une signature électronique, des journaux d'événements horodatés et protégés, un accusé de réception : ce sont des éléments de preuve.

Sans preuve, impossible de reconstituer une attaque, de sanctionner une fraude ou de démontrer sa bonne foi en cas de litige. C'est pour cela qu'on protège les journaux en intégrité, qu'on synchronise les horloges des machines, et qu'on interdit les comptes partagés : si dix personnes utilisent le compte `admin`, personne ne répond de rien.

:::definition DICP
Acronyme français des quatre critères : **D**isponibilité, **I**ntégrité, **C**onfidentialité, **P**reuve. On rencontre aussi la **triade CIA** en anglais (*Confidentiality, Integrity, Availability*), qui ne contient pas la preuve.
:::

```mermaid
%% caption: Les quatre critères DICP et leurs menaces typiques
flowchart TB
  D[Disponibilité] --- d1[Déni de service]
  D --- d2[Rançongiciel, panne]
  I[Intégrité] --- i1[Falsification de données]
  I --- i2[Code malveillant injecté]
  C[Confidentialité] --- c1[Fuite de données]
  C --- c2[Vol de poste non chiffré]
  P[Preuve] --- p1[Journaux effacés]
  P --- p2[Comptes partagés]
```

## Évaluer un besoin de sécurité

Tous les actifs n'ont pas les mêmes besoins. Un site vitrine tolère une indisponibilité d'une heure, mais pas une modification de ses mentions légales. Une base de dossiers médicaux exige une confidentialité extrême. Une salle de marché a besoin d'une disponibilité quasi totale.

On exprime donc, pour chaque actif, un **niveau** par critère, par exemple de 1 (faible) à 4 (critique), et on en déduit les mesures proportionnées.

| Actif | D | I | C | P |
| --- | --- | --- | --- | --- |
| Site vitrine | 2 | 3 | 1 | 1 |
| Base de paie | 2 | 4 | 4 | 3 |
| Boutique en ligne | 4 | 4 | 3 | 3 |

:::tip Pensez en scénarios
Pour évaluer un critère, imaginez le pire plausible : « Si ce service est indisponible 24 h, que se passe-t-il ? Si ces données sont modifiées sans qu'on le sache ? Si elles sont publiées ? Si on ne peut pas prouver qui a fait l'action ? » Les réponses guident le niveau à retenir.
:::

```match
title: Incident et critère touché
instructions: Associez chaque incident au critère principalement atteint.
pairs:
  - [Un site de vente est saturé de requêtes et devient inaccessible, Disponibilité]
  - [Un attaquant modifie les prix dans la base de données, Intégrité]
  - [Une liste de clients est publiée sur un forum, Confidentialité]
  - [Un salarié nie avoir validé un paiement et aucun journal ne le contredit, Preuve]
```

```fill
title: Compléter avec les critères
instructions: Complétez avec le bon critère.
text: |-
  Une sauvegarde hors ligne protège principalement la {{disponibilité|disponibilite}}.
  Le chiffrement d'un disque protège la {{confidentialité|confidentialite}}.
  Une empreinte de fichier permet de contrôler l'{{intégrité|integrite}}.
  Des journaux horodatés et protégés apportent la {{preuve}}.
```

## Quiz de fin de leçon

```quiz
title: Quiz — les critères DICP
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Un attaquant modifie discrètement un fichier de configuration pour rediriger des paiements. Quel critère est d'abord atteint ?
    choices:
      - text: La disponibilité
      - text: L'intégrité
        correct: true
      - text: La confidentialité
        feedback: Aucune information n'a été divulguée ici ; elle a été altérée.
      - text: La preuve
    explanation: Une modification non autorisée d'une donnée ou d'une configuration est une atteinte à l'intégrité.
    difficulty: facile
  - type: numeric
    prompt: Un service garanti à 99,9 % de disponibilité sur une année de 365 jours peut être indisponible combien d'heures par an, au maximum ? (arrondi à l'entier le plus proche)
    answer: 9
    tolerance: 0.5
    unit: heures
    explanation: 0,1 % de 8 760 heures (365 × 24) vaut 8,76 heures, soit environ 9 heures.
    difficulty: moyen
  - type: truefalse
    prompt: Un compte administrateur partagé entre cinq personnes facilite la traçabilité des actions.
    answer: false
    explanation: C'est l'inverse. Avec un compte partagé, on ne sait pas laquelle des cinq personnes a agi, ce qui détruit la preuve.
    difficulty: facile
  - type: multiple
    prompt: Quels critères un rançongiciel met-il en cause ?
    choices:
      - text: La disponibilité
        correct: true
      - text: La confidentialité (en cas de vol de données avant chiffrement)
        correct: true
      - text: L'intégrité
        correct: true
      - text: Aucun, car les fichiers restent sur le disque
        feedback: Des fichiers chiffrés sont inutilisables ; ils ne sont plus disponibles ni intègres.
    explanation: Les données chiffrées sont inaccessibles (disponibilité), modifiées (intégrité) et, avec la double extorsion, souvent exfiltrées (confidentialité).
    difficulty: difficile
```

:::remember À retenir
- **DICP** : disponibilité, intégrité, confidentialité, preuve.
- Chaque actif a un besoin différent pour chaque critère ; on protège proportionnellement.
- L'empreinte contrôle l'intégrité ; les journaux protégés apportent la preuve.
- Un même incident peut toucher plusieurs critères à la fois.

Passons maintenant aux menaces concrètes qui s'attaquent à ces critères, avec le panorama des attaques les plus fréquentes.
:::
