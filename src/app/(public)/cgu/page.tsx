import type { Metadata } from "next";
import { LegalPage, LegalSection, LegalValue } from "@/components/catalog/legal";
import { getLegalSettings } from "@/lib/catalog/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Conditions générales d'utilisation", description: "Règles d'utilisation de la plateforme Online Academy.", alternates: { canonical: "/cgu" } };

export default async function TermsPage() {
  const l = await getLegalSettings();
  return (
    <LegalPage title="Conditions générales d'utilisation" updated="décembre 2026">
      <LegalSection title="Objet">
        <p>
          Les présentes conditions encadrent l&apos;utilisation de la plateforme Online Academy, éditée par <LegalValue value={l.name} /> (<LegalValue value={l.address} />),
          qui propose des cours, parcours, quiz et exercices en informatique.
        </p>
      </LegalSection>
      <LegalSection title="Compte">
        <p>
          La création d&apos;un compte est gratuite. Vous vous engagez à fournir des informations exactes, à protéger vos identifiants et à nous signaler toute
          utilisation frauduleuse. Vous pouvez supprimer votre compte à tout moment depuis la page Paramètres.
        </p>
      </LegalSection>
      <LegalSection title="Utilisation du service">
        <ul>
          <li>Le contenu est destiné à un usage personnel et pédagogique.</li>
          <li>Il est interdit d&apos;extraire massivement le contenu, de contourner les mécanismes de sécurité ou de perturber le service.</li>
          <li>Les questions et commentaires publiés doivent rester respectueux et légaux ; les contenus illicites ou offensants peuvent être supprimés.</li>
          <li>Le code saisi dans les exercices est exécuté dans votre navigateur ; vous restez responsable de ce que vous y écrivez.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Contenus des enseignants">
        <p>
          Les enseignants demeurent auteurs de leurs contenus et garantissent disposer des droits nécessaires pour les publier. Ils concèdent à la plateforme le droit de
          les diffuser aux étudiants inscrits.
        </p>
      </LegalSection>
      <LegalSection title="Certificats">
        <p>
          Un certificat atteste du suivi et de la réussite d&apos;un cours ou parcours de la plateforme. Il n&apos;a pas valeur de diplôme d&apos;État ni de titre délivré par
          un établissement tiers, avec lequel Online Academy n&apos;est pas affilié.
        </p>
      </LegalSection>
      <LegalSection title="Responsabilité">
        <p>
          Le service est fourni « en l&apos;état », sans garantie de disponibilité continue. Notre responsabilité ne saurait être engagée pour des dommages indirects ni
          pour l&apos;usage que vous faites des connaissances acquises.
        </p>
      </LegalSection>
      <LegalSection title="Données personnelles">
        <p>Le traitement de vos données est détaillé dans la <a href="/confidentialite">politique de confidentialité</a>.</p>
      </LegalSection>
      <LegalSection title="Modification et droit applicable">
        <p>
          Nous pouvons faire évoluer ces conditions ; la version en vigueur est celle publiée sur cette page. Elles sont soumises au droit français. En cas de litige,
          une solution amiable sera recherchée avant toute action judiciaire. Contact : <LegalValue value={l.email} />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
