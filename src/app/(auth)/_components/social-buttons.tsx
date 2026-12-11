import { getEnabledProviders, oauthStartPath, type EnabledProvider } from "@/lib/auth/providers";

const ICONS: Record<EnabledProvider["id"], React.ReactNode> = {
  google: (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.27-2.09 3.57-5.17 3.57-8.8Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.87-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.27a12 12 0 0 0 0 10.78l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4 3.1C6.22 6.86 8.87 4.75 12 4.75Z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path fill="#fff" d="M7.1 9.6H4.4V19h2.7V9.6ZM5.75 5a1.57 1.57 0 1 0 0 3.14A1.57 1.57 0 0 0 5.75 5ZM19.6 13.7c0-2.5-1.33-4.3-3.6-4.3-1.2 0-2 .6-2.4 1.2V9.6H10.9V19h2.7v-5c0-1.3.6-2.1 1.7-2.1 1 0 1.6.7 1.6 2.1V19h2.7v-5.3Z" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path fill="#fff" d="M16.67 15.47 17.2 12h-3.33V9.75c0-.95.47-1.88 1.96-1.88h1.52V4.92s-1.38-.24-2.7-.24c-2.75 0-4.55 1.67-4.55 4.68V12H7.04v3.47h3.06V24a12.2 12.2 0 0 0 3.77 0v-8.53h2.8Z" />
    </svg>
  ),
  apple: (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
      <path d="M16.37 12.6c-.03-2.66 2.17-3.94 2.27-4-1.24-1.8-3.16-2.05-3.84-2.08-1.63-.17-3.19.96-4.02.96-.83 0-2.1-.94-3.46-.91-1.78.03-3.42 1.04-4.34 2.63-1.85 3.2-.47 7.94 1.33 10.54.88 1.27 1.93 2.7 3.3 2.65 1.33-.05 1.83-.86 3.43-.86 1.6 0 2.05.86 3.46.83 1.43-.02 2.33-1.29 3.2-2.57 1.01-1.48 1.43-2.91 1.45-2.98-.03-.01-2.77-1.06-2.8-4.21ZM13.74 4.77c.73-.89 1.22-2.11 1.09-3.34-1.05.04-2.32.7-3.07 1.58-.67.78-1.26 2.04-1.1 3.24 1.17.09 2.35-.6 3.08-1.48Z" />
    </svg>
  ),
  dev: (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m16 18 6-6-6-6" />
      <path d="m8 6-6 6 6 6" />
    </svg>
  ),
};

/** Boutons « Continuer avec… » : uniquement les fournisseurs dont les variables d'environnement sont renseignées. */
export function SocialButtons({ next }: { next?: string | null }) {
  const providers = getEnabledProviders();
  if (providers.length === 0) return null;
  return (
    <div>
      <ul className="grid gap-2">
        {providers.map((provider) => (
          <li key={provider.id}>
            {/* Lien classique (pas next/link) : c'est un Route Handler qui redirige hors de l'application. */}
            <a
              href={oauthStartPath(provider.id, { next })}
              className="flex w-full items-center justify-center gap-3 rounded-md border border-border-strong bg-surface px-4 py-2.5 font-medium text-fg shadow-sm hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {ICONS[provider.id]}
              <span>{provider.id === "dev" ? provider.label : `Continuer avec ${provider.label}`}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="my-6 flex items-center gap-3 text-sm text-muted" role="separator" aria-label="ou">
        <span className="h-px flex-1 bg-border" />
        <span>ou avec votre e-mail</span>
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
