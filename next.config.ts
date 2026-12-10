import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le site est majoritairement dynamique (sessions, progression) : on garde le modèle de rendu
  // classique (pas de cacheComponents) pour rester simple et prévisible.
  serverExternalPackages: ["@libsql/client", "libsql"],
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
