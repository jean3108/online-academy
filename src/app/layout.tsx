import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Online Academy", template: "%s · Online Academy" },
  description: "Formations en informatique : parcours, cours interactifs, quiz et exercices de code.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
