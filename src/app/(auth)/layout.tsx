import Link from "next/link";

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-subtle">
      <header className="px-4 py-6 text-center">
        <Link href="/" className="font-display text-xl font-bold text-fg rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Online Academy
        </Link>
      </header>
      <main id="contenu" className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-12">
        {children}
      </main>
    </div>
  );
}
