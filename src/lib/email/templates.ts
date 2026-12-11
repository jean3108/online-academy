/**
 * Gabarits HTML des e-mails transactionnels.
 * Mise en page en tableaux + styles en ligne : c'est ce que les clients de messagerie affichent de façon fiable
 * (les variables CSS du site n'y sont pas disponibles, d'où les couleurs écrites en dur ici).
 */

const SITE_NAME = "Online Academy";

const COLORS = {
  page: "#f3f1ea",
  card: "#ffffff",
  border: "#e4e0d5",
  text: "#1c1a17",
  muted: "#5c574d",
  primary: "#3b3bd6",
  primaryText: "#ffffff",
} as const;

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface EmailContent {
  subject: string;
  html: string;
}

interface LayoutOptions {
  /** Texte d'aperçu affiché par les messageries à côté de l'objet. */
  preheader: string;
  heading: string;
  /** Paragraphes (HTML déjà échappé). */
  paragraphs: string[];
  action?: { label: string; url: string };
  /** Texte secondaire sous le bouton (HTML déjà échappé). */
  footnotes?: string[];
}

function paragraph(html: string, color: string = COLORS.text, size = 16): string {
  return `<p style="margin:0 0 16px;font-family:${FONT};font-size:${size}px;line-height:1.55;color:${color};">${html}</p>`;
}

function layout({ preheader, heading, paragraphs, action, footnotes = [] }: LayoutOptions): string {
  const button = action
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
        <tr>
          <td style="border-radius:10px;background:${COLORS.primary};">
            <a href="${escapeHtml(action.url)}" style="display:inline-block;padding:13px 24px;font-family:${FONT};font-size:16px;font-weight:600;color:${COLORS.primaryText};text-decoration:none;border-radius:10px;">${escapeHtml(action.label)}</a>
          </td>
        </tr>
      </table>
      ${paragraph(
        `Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur&nbsp;:<br><a href="${escapeHtml(action.url)}" style="color:${COLORS.primary};word-break:break-all;">${escapeHtml(action.url)}</a>`,
        COLORS.muted,
        13,
      )}`
    : "";

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(heading)}</title>
  </head>
  <body style="margin:0;padding:0;background:${COLORS.page};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.page};">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
            <tr>
              <td style="padding:0 4px 16px;font-family:${FONT};font-size:18px;font-weight:700;color:${COLORS.text};">${SITE_NAME}</td>
            </tr>
            <tr>
              <td style="background:${COLORS.card};border:1px solid ${COLORS.border};border-radius:16px;padding:32px 28px 16px;">
                <h1 style="margin:0 0 20px;font-family:${FONT};font-size:22px;line-height:1.3;color:${COLORS.text};">${escapeHtml(heading)}</h1>
                ${paragraphs.map((p) => paragraph(p)).join("\n                ")}
                ${button}
                ${footnotes.map((f) => paragraph(f, COLORS.muted, 14)).join("\n                ")}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 4px 0;font-family:${FONT};font-size:12px;line-height:1.5;color:${COLORS.muted};">
                Vous recevez ce message parce qu'une action a été effectuée sur ${SITE_NAME} avec cette adresse e-mail.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function firstName(name: string | null | undefined): string {
  const first = name?.trim().split(/\s+/)[0];
  return first ? escapeHtml(first) : "";
}

/** E-mail de réinitialisation de mot de passe (lien à usage unique, valable `expiresInMinutes`). */
export function passwordResetEmail(input: { name?: string | null; url: string; expiresInMinutes: number }): EmailContent {
  const hello = firstName(input.name);
  return {
    subject: `Réinitialisez votre mot de passe ${SITE_NAME}`,
    html: layout({
      preheader: "Choisissez un nouveau mot de passe en un clic.",
      heading: "Réinitialisation de votre mot de passe",
      paragraphs: [
        hello ? `Bonjour ${hello},` : "Bonjour,",
        `Vous avez demandé à réinitialiser le mot de passe de votre compte ${SITE_NAME}. Cliquez sur le bouton ci-dessous pour en choisir un nouveau.`,
      ],
      action: { label: "Choisir un nouveau mot de passe", url: input.url },
      footnotes: [
        `Ce lien est valable ${input.expiresInMinutes} minutes et ne peut servir qu'une seule fois.`,
        "Vous n'êtes pas à l'origine de cette demande&nbsp;? Ignorez simplement ce message&nbsp;: votre mot de passe reste inchangé.",
      ],
    }),
  };
}

/** E-mail de bienvenue ; si `verifyUrl` est fourni, le bouton sert aussi à confirmer l'adresse e-mail. */
export function welcomeEmail(input: { name?: string | null; dashboardUrl: string; verifyUrl?: string }): EmailContent {
  const hello = firstName(input.name);
  return {
    subject: `Bienvenue sur ${SITE_NAME}`,
    html: layout({
      preheader: "Votre compte est prêt : choisissez votre premier cours.",
      heading: hello ? `Bienvenue, ${hello} !` : "Bienvenue !",
      paragraphs: [
        `Votre compte ${SITE_NAME} est créé. Parcours guidés, cours interactifs, quiz et exercices de code vous attendent.`,
        input.verifyUrl
          ? "Pour finir, confirmez votre adresse e-mail&nbsp;: cela sécurise votre compte et permet de le récupérer en cas d'oubli du mot de passe."
          : "Choisissez un premier cours, avancez à votre rythme et retrouvez votre progression sur votre tableau de bord.",
      ],
      action: input.verifyUrl
        ? { label: "Confirmer mon adresse e-mail", url: input.verifyUrl }
        : { label: "Accéder à mon tableau de bord", url: input.dashboardUrl },
      footnotes: input.verifyUrl
        ? [`Ensuite, rendez-vous sur votre <a href="${escapeHtml(input.dashboardUrl)}" style="color:${COLORS.primary};">tableau de bord</a> pour choisir un premier cours.`]
        : ["Bon apprentissage&nbsp;!"],
    }),
  };
}

/** E-mail de (re)vérification de l'adresse. */
export function verifyEmailEmail(input: { name?: string | null; url: string }): EmailContent {
  const hello = firstName(input.name);
  return {
    subject: `Confirmez votre adresse e-mail — ${SITE_NAME}`,
    html: layout({
      preheader: "Un clic pour confirmer votre adresse.",
      heading: "Confirmez votre adresse e-mail",
      paragraphs: [
        hello ? `Bonjour ${hello},` : "Bonjour,",
        `Confirmez que cette adresse est bien la vôtre pour sécuriser votre compte ${SITE_NAME}.`,
      ],
      action: { label: "Confirmer mon adresse e-mail", url: input.url },
      footnotes: ["Ce lien est valable 48 heures. Si vous n'avez pas créé de compte, ignorez ce message."],
    }),
  };
}
