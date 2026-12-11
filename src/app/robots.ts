import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/auth/app-url";

export default function robots(): MetadataRoute.Robots {
  const base = getAppUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/enseignant", "/tableau-de-bord", "/apprendre/", "/parametres", "/connexion", "/inscription", "/recherche", "/dev/"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
