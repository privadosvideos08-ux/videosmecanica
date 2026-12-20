import type { Metadata } from "next";
import Link from "next/link";
import { Film, User } from "lucide-react";
import { auth } from "@/lib/auth";
import { SwRegister } from "@/components/pwa/SwRegister";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Videos Privados",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
};

export default async function PwaLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  const isAuthenticated = Boolean(session?.user?.id);

  return (
    <div className={isAuthenticated ? "min-h-screen bg-slate-50 pb-20" : "min-h-screen"}>
      <SwRegister />

      {isAuthenticated ? (
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
            <Link
              href="/catalogo"
              className="flex items-center gap-2 text-sm font-bold text-slate-900"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Film className="h-4 w-4" />
              </span>
              <span>Videos Privados</span>
            </Link>
            <Link
              href="/perfil"
              className="rounded-full bg-slate-100 p-2 text-slate-700 hover:bg-slate-200"
              aria-label="Mi perfil"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </header>
      ) : null}

      {isAuthenticated ? (
        <main className="mx-auto max-w-2xl px-4 py-5">{children}</main>
      ) : (
        <main className="min-h-screen w-full">{children}</main>
      )}

      {isAuthenticated ? (
        <nav
          className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur"
          aria-label="Navegación principal"
        >
          <div className="mx-auto grid max-w-2xl grid-cols-2">
            <Link
              href="/catalogo"
              className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-slate-700 hover:text-blue-600"
            >
              <Film className="h-5 w-5" />
              Catálogo
            </Link>
            <Link
              href="/perfil"
              className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-slate-700 hover:text-blue-600"
            >
              <User className="h-5 w-5" />
              Perfil
            </Link>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
