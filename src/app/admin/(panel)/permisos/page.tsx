import { prisma } from "@/lib/prisma";
import { PermissionsManager } from "@/components/admin/PermissionsManager";

export const dynamic = "force-dynamic";

export default async function AdminPermisosPage() {
  const rows = await prisma.videoPermission.findMany({
    orderBy: [{ isActive: "desc" }, { grantedAt: "desc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          whatsappNumber: true,
        },
      },
      video: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  const initialPermissions = rows.map((row) => ({
    id: row.id,
    isActive: row.isActive,
    grantedAt: row.grantedAt.toISOString(),
    revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
    user: row.user,
    video: row.video,
  }));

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
            Permisos de visualización
          </h1>
          <p className="mt-1.5 text-[14.5px] text-slate-600">
            Consulta y revoca las autorizaciones otorgadas a los usuarios.
          </p>
        </div>
      </div>

      <PermissionsManager initialPermissions={initialPermissions} />
    </div>
  );
}
