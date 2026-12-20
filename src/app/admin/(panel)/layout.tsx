import { redirect } from "next/navigation";
import {
  clearAdminSessionCookie,
  getAdminSession,
} from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adminSession = await getAdminSession();

  if (!adminSession) {
    redirect("/admin/login");
  }

  const pendingCount = await prisma.accessRequest.count({
    where: { status: "PENDIENTE" },
  });

  async function handleSignOut() {
    "use server";
    await clearAdminSessionCookie();
    redirect("/admin/login");
  }

  return (
    <AdminShell
      adminName={adminSession.name || "Administrador"}
      adminEmail={adminSession.email}
      pendingCount={pendingCount}
      signOutAction={handleSignOut}
    >
      {children}
    </AdminShell>
  );
}
