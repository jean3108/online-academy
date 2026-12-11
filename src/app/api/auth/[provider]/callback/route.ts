import { NextResponse, type NextRequest } from "next/server";
import { absoluteUrl } from "@/lib/auth/app-url";
import { handleOAuthCallback, type CallbackParams } from "@/lib/auth/oauth";

export const dynamic = "force-dynamic";

function respond(outcome: Awaited<ReturnType<typeof handleOAuthCallback>>): NextResponse {
  const target = "redirectTo" in outcome ? outcome.redirectTo : `/connexion?erreur=${outcome.error}`;
  // 303 : après un POST (Apple), le navigateur doit suivre la redirection en GET.
  const response = NextResponse.redirect(absoluteUrl(target), 303);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function field(value: FormDataEntryValue | null): string | null {
  return typeof value === "string" ? value : null;
}

/** Retour GET du fournisseur (Google, LinkedIn, Facebook). */
export async function GET(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  if (provider === "apple" || provider === "dev") return respond({ error: "echec" });
  const query = request.nextUrl.searchParams;
  const params: CallbackParams = { code: query.get("code"), state: query.get("state"), error: query.get("error") };
  return respond(await handleOAuthCallback(provider, params));
}

/**
 * Retour POST : Apple (response_mode=form_post) et fournisseur factice.
 * Pas de jeton CSRF classique : la requête vient d'un autre site par construction ; la protection est le
 * paramètre `state`, comparé à celui du cookie d'état (SameSite=None pour Apple) posé au démarrage du flux.
 */
export async function POST(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  if (provider !== "apple" && provider !== "dev") return respond({ error: "echec" });
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond({ error: "echec" });
  }
  const params: CallbackParams = {
    code: field(form.get("code")),
    state: field(form.get("state")),
    error: field(form.get("error")),
    appleUser: field(form.get("user")),
    devEmail: field(form.get("email")),
    devName: field(form.get("name")),
  };
  return respond(await handleOAuthCallback(provider, params));
}
