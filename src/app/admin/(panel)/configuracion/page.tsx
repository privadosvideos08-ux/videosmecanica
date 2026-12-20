import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminConfiguracionPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.id },
    select: { name: true, email: true },
  });

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-stretch gap-4">
        <div
          className="w-[4.5px] shrink-0 rounded-full bg-gradient-to-b from-[#d2941f] via-[#e8b648] to-[#f2cd72]"
          aria-hidden="true"
        />
        <div className="py-0.5">
          <p className="text-[13.5px] font-medium leading-tight text-slate-500">
            Panel Administrativo
          </p>
          <h1 className="mt-1 text-[32px] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#051226] sm:text-[36px]">
            Configuración
          </h1>
          <p className="mt-1.5 text-[14.5px] text-slate-600">
            Administra tus credenciales de acceso y la seguridad de tu cuenta.
          </p>
        </div>
      </div>

      <AdminSettingsClient initialName={admin.name} initialEmail={admin.email} />
    </div>
  );
}
