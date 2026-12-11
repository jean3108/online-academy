/**
 * Mini-formulaire du fournisseur OAuth factice (OAUTH_DEV_MOCK=1, jamais en production).
 * Il joue le rôle de la page du fournisseur puis soumet vers le callback habituel, qui applique la logique commune.
 */
import { escapeHtml } from "@/lib/email/templates";

export function renderDevForm(state: string): string {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Compte de test (dev)</title>
<style>
  body{font-family:system-ui,sans-serif;background:#f6f7fb;color:#1b2033;margin:0;display:grid;min-height:100vh;place-items:center;padding:1rem}
  main{background:#fff;border:1px solid #d9dce8;border-radius:12px;padding:2rem;max-width:26rem;width:100%}
  h1{font-size:1.25rem;margin:0 0 .5rem}
  p{color:#5a6178;font-size:.9rem;margin:0 0 1.25rem}
  label{display:block;font-weight:600;font-size:.9rem;margin:.75rem 0 .25rem}
  input{width:100%;box-sizing:border-box;padding:.6rem .75rem;border:1px solid #9aa0b5;border-radius:8px;font:inherit}
  input:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid #4f46e5;outline-offset:2px}
  button{margin-top:1.25rem;width:100%;padding:.7rem;border:0;border-radius:8px;background:#4338ca;color:#fff;font:inherit;font-weight:600;cursor:pointer}
  a{display:block;text-align:center;margin-top:1rem;color:#4338ca;font-size:.9rem}
</style>
</head>
<body>
<main>
  <h1>Compte de test (dev)</h1>
  <p>Ce fournisseur factice simule Google, LinkedIn… pour les essais locaux. Il n'existe pas en production.</p>
  <form method="post" action="/api/auth/dev/callback">
    <input type="hidden" name="state" value="${escapeHtml(state)}">
    <label for="email">Adresse e-mail</label>
    <input id="email" name="email" type="email" required autocomplete="off" placeholder="prenom@exemple.fr">
    <label for="name">Nom affiché</label>
    <input id="name" name="name" type="text" autocomplete="off" placeholder="Prénom Nom">
    <button type="submit">Continuer</button>
  </form>
  <a href="/connexion">Annuler</a>
</main>
</body>
</html>`;
}
