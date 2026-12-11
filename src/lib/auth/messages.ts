/**
 * Messages affichés après une redirection (`/connexion?erreur=code`, `/parametres?message=code`…).
 * Seuls des codes connus transitent dans l'URL : aucun texte libre n'est jamais affiché depuis un paramètre.
 */
export const AUTH_ERRORS = {
  annule: "La connexion a été annulée. Vous pouvez réessayer quand vous le souhaitez.",
  etat_invalide: "La demande de connexion a expiré ou n'est plus valide. Veuillez réessayer.",
  fournisseur_indisponible: "Ce mode de connexion n'est pas disponible pour le moment.",
  email_manquant:
    "Ce fournisseur ne nous a pas communiqué d'adresse e-mail. Autorisez le partage de votre e-mail ou inscrivez-vous avec une adresse e-mail et un mot de passe.",
  compte_existant:
    "Un compte existe déjà avec cette adresse e-mail. Connectez-vous avec votre mot de passe, puis liez ce fournisseur depuis vos paramètres.",
  deja_lie: "Ce compte externe est déjà lié à un autre utilisateur.",
  fournisseur_deja_lie: "Un autre compte de ce fournisseur est déjà lié à votre profil. Déliez-le d'abord pour en changer.",
  compte_desactive: "Ce compte a été désactivé. Contactez l'équipe pédagogique si vous pensez qu'il s'agit d'une erreur.",
  session_expiree: "Votre session a expiré. Reconnectez-vous puis réessayez.",
  lien_invalide: "Ce lien n'est plus valide ou a déjà été utilisé.",
  echec: "La connexion a échoué. Veuillez réessayer dans un instant.",
} as const;

export type AuthErrorCode = keyof typeof AUTH_ERRORS;

export const AUTH_NOTICES = {
  mot_de_passe_modifie: "Votre mot de passe a été modifié. Connectez-vous avec le nouveau.",
  email_verifie: "Merci, votre adresse e-mail est confirmée.",
  compte_supprime: "Votre compte et vos données ont été supprimés. À bientôt, peut-être.",
  deconnexion: "Vous êtes déconnecté·e. À bientôt !",
  compte_lie: "Le compte a bien été lié à votre profil.",
  compte_delie: "Le compte a été délié de votre profil.",
} as const;

export type AuthNoticeCode = keyof typeof AUTH_NOTICES;

export function authErrorMessage(code: unknown): string | null {
  return typeof code === "string" && Object.hasOwn(AUTH_ERRORS, code) ? AUTH_ERRORS[code as AuthErrorCode] : null;
}

export function authNoticeMessage(code: unknown): string | null {
  return typeof code === "string" && Object.hasOwn(AUTH_NOTICES, code) ? AUTH_NOTICES[code as AuthNoticeCode] : null;
}
