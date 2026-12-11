import type { Metadata } from "next";
import { LegalPage, LegalSection, LegalValue } from "@/components/catalog/legal";
import { getLegalSettings } from "@/lib/catalog/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Politique de confidentialité", description: "Données collectées, finalités, durées de conservation, vos droits RGPD et sous-traitants.", alternates: { canonical: "/confidentialite" } };

export default async function PrivacyPage() {
  const l = await getLegalSettings();
  const contact = l.dpoEmail ?? l.email;
  return (
    <LegalPage title="Politique de confidentialité" updated="décembre 2026">
      <LegalSection title="Responsable du traitement">
        <p>
          Le responsable du traitement est <LegalValue value={l.name} />, <LegalValue value={l.address} />. Contact pour toute question relative aux données personnelles :{" "}
          <LegalValue value={contact} />.
        </p>
      </LegalSection>
      <LegalSection title="Données collectées et finalités">
        <ul>
          <li><strong>Compte :</strong> nom, adresse e-mail, mot de passe (stocké haché, jamais en clair), rôle, photo et présentation facultatives. Finalité : créer et sécuriser votre compte. Base légale : exécution du contrat.</li>
          <li><strong>Connexion sociale (facultative) :</strong> identifiant et adresse e-mail fournis par Google, LinkedIn, Facebook ou Apple si vous choisissez ce mode de connexion. Base légale : exécution du contrat.</li>
          <li><strong>Apprentissage :</strong> inscriptions, progression, résultats de quiz et d&apos;exercices, notes, questions posées aux enseignants, avis, certificats. Finalité : vous fournir le service et suivre votre progression. Base légale : exécution du contrat.</li>
          <li><strong>Sécurité :</strong> sessions de connexion (navigateur), adresse IP et compteurs de limitation de débit pour prévenir les abus. Base légale : intérêt légitime.</li>
          <li><strong>E-mails de service :</strong> confirmation, réinitialisation de mot de passe, notifications que vous avez activées. Base légale : exécution du contrat ou consentement pour les notifications facultatives.</li>
          <li><strong>Fonctions d&apos;IA (enseignants) :</strong> les textes saisis pour générer des quiz sont transmis au prestataire d&apos;IA ; ils ne contiennent pas de données de compte. Base légale : exécution du contrat.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Durées de conservation">
        <ul>
          <li>Données de compte et d&apos;apprentissage : pendant la durée de vie du compte, puis suppression à la fermeture du compte.</li>
          <li>Sessions : durée de validité de la session (quelques semaines au plus), puis suppression.</li>
          <li>Jetons de réinitialisation et de vérification : quelques heures au plus.</li>
          <li>Certificats : conservés sous forme d&apos;instantané pour rester vérifiables ; vous pouvez demander leur suppression.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Sous-traitants">
        <p>Nous faisons appel aux catégories de prestataires suivantes, liés par un engagement de confidentialité et de sécurité :</p>
        <ul>
          <li><strong>Hébergement de l&apos;application :</strong> <LegalValue value={l.hostName} />.</li>
          <li><strong>Base de données :</strong> prestataire de base de données hébergée (libSQL / Turso).</li>
          <li><strong>Envoi d&apos;e-mails :</strong> prestataire d&apos;e-mail transactionnel.</li>
          <li><strong>Intelligence artificielle :</strong> prestataire d&apos;IA générative, pour les seules fonctions réservées aux enseignants.</li>
        </ul>
        <p>Certains prestataires peuvent traiter des données hors de l&apos;Union européenne ; dans ce cas, des garanties appropriées (clauses contractuelles types) encadrent le transfert.</p>
      </LegalSection>
      <LegalSection title="Cookies">
        <p>
          Le site n&apos;utilise que des <strong>cookies strictement nécessaires</strong> à son fonctionnement : cookie de session (connexion), cookie de préférence de
          thème et cookie du branding d&apos;école choisi. Ils ne servent ni à la publicité ni au suivi statistique et ne nécessitent donc pas de consentement.
        </p>
      </LegalSection>
      <LegalSection title="Vos droits">
        <p>
          Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation, d&apos;opposition et de portabilité de vos données. Vous pouvez
          modifier votre profil et supprimer votre compte depuis la page Paramètres, ou écrire à <LegalValue value={contact} />. En cas de difficulté, vous pouvez
          introduire une réclamation auprès de la <a href="https://www.cnil.fr" rel="noopener noreferrer">CNIL</a>.
        </p>
      </LegalSection>
      <LegalSection title="Sécurité">
        <p>
          Les mots de passe sont hachés, les sessions sont protégées par des cookies httpOnly, les échanges sont chiffrés (HTTPS) et les accès aux données sont limités
          selon le rôle de chacun.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
