import type { Metadata } from "next";
import { LegalPage, LegalSection, LegalValue } from "@/components/catalog/legal";
import { getLegalSettings } from "@/lib/catalog/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Mentions légales", description: "Éditeur, hébergeur et informations légales d'Online Academy.", alternates: { canonical: "/mentions-legales" } };

export default async function LegalNoticePage() {
  const l = await getLegalSettings();
  return (
    <LegalPage title="Mentions légales" updated="décembre 2026">
      <LegalSection title="Éditeur du site">
        <ul>
          <li><strong>Dénomination :</strong> <LegalValue value={l.name} /></li>
          <li><strong>Forme juridique :</strong> <LegalValue value={l.legalForm} /></li>
          <li><strong>Adresse :</strong> <LegalValue value={l.address} /></li>
          <li><strong>SIRET :</strong> <LegalValue value={l.siret} /></li>
          <li><strong>Directeur de la publication :</strong> <LegalValue value={l.director} /></li>
          <li><strong>Contact :</strong> <LegalValue value={l.email} />{l.phone ? ` · ${l.phone}` : ""}</li>
        </ul>
      </LegalSection>
      <LegalSection title="Hébergement">
        <p>
          Le site est servi par un hébergeur d&apos;applications web ; les données sont conservées dans une base de données hébergée par un prestataire distinct.
        </p>
        <ul>
          <li><strong>Hébergeur :</strong> <LegalValue value={l.hostName} /></li>
          <li><strong>Adresse de l&apos;hébergeur :</strong> <LegalValue value={l.hostAddress} /></li>
        </ul>
      </LegalSection>
      <LegalSection title="Propriété intellectuelle">
        <p>
          Les contenus pédagogiques, textes, logiciels et éléments graphiques du site sont protégés par le droit de la propriété intellectuelle. Toute reproduction
          ou diffusion non autorisée, totale ou partielle, est interdite sans l&apos;accord préalable de leurs auteurs. Les contenus publiés par les enseignants
          restent la propriété de leurs auteurs.
        </p>
      </LegalSection>
      <LegalSection title="Indépendance vis-à-vis des établissements">
        <p>
          Certains parcours reprennent la structure d&apos;un programme public d&apos;établissement. Online Academy est indépendant et n&apos;est affilié à aucun de ces
          établissements. Leurs noms ne sont cités qu&apos;à titre d&apos;information ; leurs logos officiels ne sont pas utilisés.
        </p>
      </LegalSection>
      <LegalSection title="Responsabilité">
        <p>
          Nous apportons le plus grand soin aux contenus publiés mais ne garantissons pas leur exhaustivité ni l&apos;absence d&apos;erreur. Les liens vers des sites
          tiers sont fournis à titre indicatif ; nous ne sommes pas responsables de leur contenu.
        </p>
      </LegalSection>
      <LegalSection title="Données personnelles">
        <p>
          Le traitement de vos données est décrit dans notre <a href="/confidentialite">politique de confidentialité</a>. Pour toute demande, écrivez à{" "}
          <LegalValue value={l.dpoEmail ?? l.email} />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
