import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le site est majoritairement dynamique (sessions, progression) : on garde le modèle de rendu
  // classique (pas de cacheComponents) pour rester simple et prévisible.
  serverExternalPackages: ["@libsql/client", "libsql"],
  // Administration : les fichiers lus à l'exécution (content/ pour la synchronisation, research/ pour l'étude de
  // marché) doivent être embarqués dans les fonctions serverless (Vercel).
  outputFileTracingIncludes: {
    "/admin/contenu": ["./content/**/*"],
    "/admin/etude-de-marche": ["./research/**/*.json"],
    "/admin/etude-de-marche/*/*": ["./research/**/*.json"],
    "/admin/ecoles/nouveau": ["./research/**/*.json"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
