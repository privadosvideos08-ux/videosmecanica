import { prisma } from "@/lib/prisma";
import { UsersManager } from "@/components/admin/UsersManager";

export const dynamic = "force-dynamic";

export default async function AdminUsuariosPage() {
  const rows = await prisma.user.findMany({
    where: { role: "USER" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
      whatsappNumber: true,
      createdAt: true,
      _count: {
        select: {
          accessRequests: true,
          videoPermissions: { where: { isActive: true } },
        },
      },
      accessRequests: {
        where: { status: "PENDIENTE" },
        select: { id: true },
      },
    },
  });

  const initialUsers = rows.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    avatarUrl: u.avatarUrl,
    whatsappNumber: u.whatsappNumber,
    createdAt: u.createdAt.toISOString(),
    pendingRequestsCount: u.accessRequests.length,
    totalRequestsCount: u._count.accessRequests,
    activePermissionsCount: u._count.videoPermissions,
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
            Usuarios registrados
          </h1>
          <p className="mt-1.5 text-[14.5px] text-slate-600">
            Consulta las personas que iniciaron sesión con Google, su número de
            WhatsApp y sus permisos activos.
          </p>
        </div>
      </div>

      <UsersManager initialUsers={initialUsers} />
    </div>
  );
}
