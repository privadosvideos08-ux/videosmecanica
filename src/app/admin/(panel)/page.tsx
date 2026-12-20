import Link from "next/link";
import {
  ChevronRight,
  ClipboardList,
  Film,
  Info,
  ShieldCheck,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    pendingCount,
    totalUsers,
    totalVideos,
    publishedVideos,
    activePermissions,
  ] = await Promise.all([
    prisma.accessRequest.count({ where: { status: "PENDIENTE" } }),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.video.count(),
    prisma.video.count({ where: { isPublished: true } }),
    prisma.videoPermission.count({ where: { isActive: true } }),
  ]);

  const cards = [
    {
      label: "Solicitudes pendientes",
      value: String(pendingCount),
      href: "/admin/solicitudes?status=PENDIENTE",
      Icon: ClipboardList,
      iconBg: "bg-[#fcf1d8]",
      iconColor: "text-[#cb921f]",
      bottomBar: "bg-gradient-to-r from-[#d49622] via-[#eab84f] to-[#c98b21]",
    },
    {
      label: "Usuarios registrados",
      value: String(totalUsers),
      href: "/admin/usuarios",
      Icon: Users,
      iconBg: "bg-[#e8f1ff]",
      iconColor: "text-[#2563eb]",
      bottomBar: "bg-gradient-to-r from-[#1d4ed8] via-[#3b82f6] to-[#2563eb]",
    },
    {
      label: "Videos publicados",
      value: `${publishedVideos} / ${totalVideos}`,
      href: "/admin/videos",
      Icon: Film,
      iconBg: "bg-[#f1e9ff]",
      iconColor: "text-[#7b1fe8]",
      bottomBar: "bg-gradient-to-r from-[#6d28d9] via-[#8b5cf6] to-[#7b1fe8]",
    },
    {
      label: "Permisos activos",
      value: String(activePermissions),
      href: "/admin/permisos",
      Icon: ShieldCheck,
      iconBg: "bg-[#e3f6ea]",
      iconColor: "text-[#16a34a]",
      bottomBar: "bg-gradient-to-r from-[#15803d] via-[#22c55e] to-[#16a34a]",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Encabezado con barra vertical dorada */}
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
            Resumen
          </h1>
          <p className="mt-1.5 text-[14.5px] text-slate-600">
            Gestiona el catálogo de videos, revisa las solicitudes y controla
            los permisos de acceso.
          </p>
        </div>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, href, Icon, iconBg, iconColor, bottomBar }) => (
          <Link
            key={label}
            href={href}
            className="group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border border-slate-200/75 bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(15,23,42,0.1)]"
          >
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
            >
              <Icon className="h-6 w-6" strokeWidth={2} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[26px] font-extrabold leading-none tracking-[-0.02em] text-[#091220]">
                {value}
              </p>
              <p className="mt-1.5 text-[13px] font-normal leading-snug text-slate-600">
                {label}
              </p>
            </div>

            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition group-hover:bg-slate-200 group-hover:text-slate-700">
              <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
            </span>

            <span
              className={`absolute inset-x-0 bottom-0 h-[4px] ${bottomBar}`}
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>

      {/* Banner de recordatorio operativo */}
      <div className="flex items-center gap-4 rounded-2xl border border-[#f5d78f] bg-[#fff7e3] px-6 py-4.5 shadow-[0_4px_16px_rgba(217,159,44,0.07)]">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center text-[#d49617]">
          <Info className="h-6 w-6" strokeWidth={1.9} />
        </div>
        <div
          className="w-[1px] shrink-0 self-stretch bg-[#f0cd7e]"
          aria-hidden="true"
        />
        <p className="text-[14px] leading-relaxed text-[#1f2937]">
          <strong className="font-bold text-[#0f172a]">
            Recordatorio operativo:
          </strong>{" "}
          El envío de WhatsApp es 100% manual mediante enlaces wa.me. No existen
          notificaciones automáticas; revisa periódicamente la sección{" "}
          <Link
            href="/admin/solicitudes"
            className="font-semibold text-[#c58917] underline decoration-[#d99f2c] underline-offset-2 hover:text-[#a6700f]"
          >
            Solicitudes
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
