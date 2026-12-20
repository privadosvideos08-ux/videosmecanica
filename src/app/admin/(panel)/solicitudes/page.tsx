import { prisma } from "@/lib/prisma";
import {
  RequestsManager,
  type RequestStatus,
} from "@/components/admin/RequestsManager";

export const dynamic = "force-dynamic";

export default async function AdminSolicitudesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const initialFilter: "TODAS" | RequestStatus =
    status === "PENDIENTE" || status === "APROBADA" || status === "RECHAZADA"
      ? status
      : "TODAS";

  const rows = await prisma.accessRequest.findMany({
    orderBy: [{ createdAt: "desc" }],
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

  const initialRequests = rows.map((row) => ({
    id: row.id,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    adminWaOpenedAt: row.adminWaOpenedAt
      ? row.adminWaOpenedAt.toISOString()
      : null,
    approvalWaOpenedAt: row.approvalWaOpenedAt
      ? row.approvalWaOpenedAt.toISOString()
      : null,
    user: row.user,
    video: row.video,
  }));

  const adminWhatsappNumber = process.env.WHATSAPP_ADMIN_NUMBER ?? "";
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.AUTH_URL ??
    "http://localhost:3000";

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
            Solicitudes de autorización
          </h1>
          <p className="mt-1.5 text-[14.5px] text-slate-600">
            Aprueba o rechaza solicitudes. Los botones de WhatsApp abren{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">wa.me</code>{" "}
            con mensajes listos para envío manual.
          </p>
        </div>
      </div>

      <RequestsManager
        initialRequests={initialRequests}
        initialFilter={initialFilter}
        adminWhatsappNumber={adminWhatsappNumber}
        appUrl={appUrl.replace(/\/$/, "")}
      />
    </div>
  );
}
