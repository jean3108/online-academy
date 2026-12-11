import { NextResponse, type NextRequest } from "next/server";
import { absoluteUrl } from "@/lib/auth/app-url";
import { isOAuthProvider, isProviderEnabled } from "@/lib/auth/providers";
import { peekDevState, startOAuthFlow } from "@/lib/auth/oauth";
import { safeNextPath } from "@/lib/auth/redirect";
import { renderDevForm } from "@/lib/auth/dev-form";

export const dynamic = "force-dynamic";

function redirectTo(path: string): NextResponse {
  return NextResponse.redirect(absoluteUrl(path), 303);
}

/** GET /api/auth/[provider]?next=/chemin&link=1 : démarre la connexion (ou la liaison) avec un fournisseur. */
export async function GET(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  if (!isOAuthProvider(provider) || !isProviderEnabled(provider)) return redirectTo("/connexion?erreur=fournisseur_indisponible");

  const url = request.nextUrl;

  // Fournisseur factice : second temps, affichage du mini-formulaire (le cookie d'état a été posé au premier temps).
  if (provider === "dev" && url.searchParams.get("formulaire") === "1") {
    const state = await peekDevState();
    if (!state) return redirectTo("/connexion?erreur=etat_invalide");
    return new NextResponse(renderDevForm(state), {
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY" },
    });
  }

  const next = safeNextPath(url.searchParams.get("next"));
  const link = url.searchParams.get("link") === "1";
  const result = await startOAuthFlow(provider, { next, link });
  if ("error" in result) return redirectTo(`${link ? "/parametres" : "/connexion"}?erreur=${result.error}`);
  return result.redirectTo.startsWith("/") ? redirectTo(result.redirectTo) : NextResponse.redirect(result.redirectTo, 303);
}
