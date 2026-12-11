/** Informations sur la requête courante (IP cliente, navigateur) pour la limitation de débit et les sessions. */
import { headers } from "next/headers";

/**
 * Adresse IP du client. Sur Vercel, `x-forwarded-for` est réécrit par la plateforme (non falsifiable par le client) ;
 * la première entrée est l'adresse du client.
 */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || h.get("x-real-ip")?.trim() || "inconnue";
  return ip.slice(0, 64);
}

export async function getUserAgent(): Promise<string | null> {
  const h = await headers();
  return h.get("user-agent")?.slice(0, 400) ?? null;
}

/** Description lisible d'un user-agent (« Chrome sur Windows ») pour la liste des sessions actives. */
export function describeUserAgent(userAgent: string | null | undefined): { browser: string; os: string; isMobile: boolean } {
  const ua = userAgent ?? "";
  let browser = "Navigateur inconnu";
  if (/Edg(e|A|iOS)?\//.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/.test(ua)) browser = "Opera";
  else if (/SamsungBrowser\//.test(ua)) browser = "Samsung Internet";
  else if (/Firefox\/|FxiOS\//.test(ua)) browser = "Firefox";
  else if (/HeadlessChrome\//.test(ua)) browser = "Chrome (automatisé)";
  else if (/Chrome\/|CriOS\//.test(ua)) browser = "Chrome";
  else if (/Safari\//.test(ua) && /Version\//.test(ua)) browser = "Safari";
  else if (/curl\//i.test(ua)) browser = "curl";

  let os = "appareil inconnu";
  if (/iPhone|iPod/.test(ua)) os = "iPhone";
  else if (/iPad/.test(ua)) os = "iPad";
  else if (/Android/.test(ua)) os = "Android";
  else if (/Windows/.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/.test(ua)) os = "macOS";
  else if (/CrOS/.test(ua)) os = "ChromeOS";
  else if (/Linux/.test(ua)) os = "Linux";

  return { browser, os, isMobile: /Mobi|iPhone|iPod|Android/.test(ua) };
}
