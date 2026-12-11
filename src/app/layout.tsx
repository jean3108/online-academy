import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { BrandStyle } from "@/components/layout/brand-style";
import { Toaster } from "@/components/ui/toaster";
import { THEME_INIT_SCRIPT } from "@/lib/theme/script";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-oa-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-oa-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-oa-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Online Academy", template: "%s · Online Academy" },
  description: "Formations en informatique : parcours, cours interactifs, quiz et exercices de code.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#100f16" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <BrandStyle />
      </head>
      <body className="min-h-screen bg-bg font-body text-fg antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
