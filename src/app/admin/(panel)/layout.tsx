import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/admin/login");
  }

  if (session.user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Acceso denegado
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Tu cuenta ({session.user.email}) no tiene permisos de administrador
            para acceder a este panel.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/catalogo"
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Volver al catálogo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = await prisma.accessRequest.count({
    where: { status: "PENDIENTE" },
  });

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  return (
    <AdminShell
      adminName={session.user.name || "Administrador"}
      adminEmail={session.user.email}
      pendingCount={pendingCount}
      signOutAction={handleSignOut}
    >
      {children}
    </AdminShell>
  );
}
