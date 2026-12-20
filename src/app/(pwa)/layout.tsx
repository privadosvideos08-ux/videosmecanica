import type { Metadata } from "next";
import { auth, signOut } from "@/lib/auth";
import { SwRegister } from "@/components/pwa/SwRegister";
import { PwaInstallProvider } from "@/components/pwa/PwaInstallProvider";
import { PwaChrome } from "@/components/pwa/PwaChrome";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Videos Privados",
  },
  icons: {
    icon: [
      { url: "/favicon.svg?v=2", type: "image/svg+xml" },
      { url: "/icons/icon-192.png?v=2", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/icons/icon-192.png?v=2",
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

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  if (!isAuthenticated || !session?.user) {
    return (
      <PwaInstallProvider>
        <div className="min-h-screen">
          <SwRegister />
          <main className="min-h-screen w-full">{children}</main>
        </div>
      </PwaInstallProvider>
    );
  }

  return (
    <PwaInstallProvider>
      <SwRegister />
      <PwaChrome
        user={{
          name: session.user.name || "Usuario",
          email: session.user.email || "",
          avatarUrl: session.user.image ?? null,
        }}
        signOutAction={handleSignOut}
      >
        {children}
      </PwaChrome>
    </PwaInstallProvider>
  );
}
