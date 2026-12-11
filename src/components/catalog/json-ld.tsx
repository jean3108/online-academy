/** Données structurées JSON-LD. Les « < » sont échappés pour empêcher toute sortie de la balise <script>. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
