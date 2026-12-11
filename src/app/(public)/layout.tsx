import type { Metadata } from "next";
import { getAppUrl } from "@/lib/auth/app-url";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = { metadataBase: new URL(getAppUrl()) };

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenu" className="sr-only-focusable fixed left-3 top-3 z-[60] rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-fg focus:not-sr-only">
        Aller au contenu
      </a>
      <SiteHeader />
      <main id="contenu" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
