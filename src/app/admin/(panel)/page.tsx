import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Film,
  Info,
  Plus,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { UserAvatar } from "@/components/ui/UserAvatar";

export const dynamic = "force-dynamic";

function formatShortDate(date: Date) {
  return date.toLocaleString("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function StatusDonutChart({
  pending,
  approved,
  rejected,
}: {
  pending: number;
  approved: number;
  rejected: number;
}) {
  const total = pending + approved + rejected;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { label: "Aprobadas", value: approved, color: "#16a34a" },
    { label: "Pendientes", value: pending, color: "#dfa226" },
    { label: "Rechazadas", value: rejected, color: "#e11d48" },
  ];

  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-[156px] w-[156px] shrink-0">
        <svg viewBox="0 0 144 144" className="h-full w-full -rotate-90">
          {/* Anillo base */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            fill="none"
            stroke="#eef2f7"
            strokeWidth="16"
          />
          {total > 0
            ? segments.map((seg) => {
                if (seg.value === 0) return null;
                const dash = (seg.value / total) * circumference;
                const currentOffset = offset;
                offset += dash;
                return (
                  <circle
                    key={seg.label}
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={-currentOffset}
                    strokeLinecap="butt"
                  />
                );
              })
            : null}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[28px] font-extrabold leading-none tracking-[-0.02em] text-[#051226]">
            {total}
          </span>
          <span className="mt-1 text-[11px] font-medium text-slate-500">
            Solicitudes
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-3">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div key={seg.label} className="space-y-1">
              <div className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: seg.color }}
                  />
                  {seg.label}
                </span>
                <span className="font-bold text-slate-900">
                  {seg.value}{" "}
                  <span className="font-normal text-slate-400">({pct}%)</span>
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: seg.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const REQUEST_BADGE = {
  PENDIENTE: {
    label: "PENDIENTE",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    Icon: Clock,
  },
  APROBADA: {
    label: "APROBADA",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Icon: CheckCircle2,
  },
  RECHAZADA: {
    label: "RECHAZADA",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    Icon: XCircle,
  },
} as const;

export default async function AdminDashboardPage() {
  const [
    requestGroups,
    videoGroups,
    totalUsers,
    activePermissions,
    topVideosRaw,
    recentRequests,
    recentUsers,
  ] = await Promise.all([
    prisma.accessRequest.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.video.groupBy({
      by: ["isPublished"],
      _count: { _all: true },
    }),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.videoPermission.count({ where: { isActive: true } }),
    prisma.video.findMany({
      take: 8,
      orderBy: [{ createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        isPublished: true,
        _count: {
          select: {
            permissions: { where: { isActive: true } },
            accessRequests: { where: { status: "PENDIENTE" } },
          },
        },
      },
    }),
    prisma.accessRequest.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        createdAt: true,
        user: { select: { name: true, email: true, avatarUrl: true } },
        video: { select: { title: true } },
      },
    }),
    prisma.user.findMany({
      where: { role: "USER" },
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        createdAt: true,
      },
    }),
  ]);

  const pendingCount =
    requestGroups.find((g) => g.status === "PENDIENTE")?._count._all ?? 0;
  const approvedCount =
    requestGroups.find((g) => g.status === "APROBADA")?._count._all ?? 0;
  const rejectedCount =
    requestGroups.find((g) => g.status === "RECHAZADA")?._count._all ?? 0;

  const publishedVideos =
    videoGroups.find((g) => g.isPublished)?._count._all ?? 0;
  const hiddenVideos =
    videoGroups.find((g) => !g.isPublished)?._count._all ?? 0;
  const totalVideos = publishedVideos + hiddenVideos;

  const totalRequests = pendingCount + approvedCount + rejectedCount;
  const approvalRate =
    totalRequests > 0 ? Math.round((approvedCount / totalRequests) * 100) : 0;

  const topVideos = [...topVideosRaw]
    .sort(
      (a, b) =>
        b._count.permissions +
        b._count.accessRequests -
        (a._count.permissions + a._count.accessRequests)
    )
    .slice(0, 5);

  const maxActivity = Math.max(
    1,
    ...topVideos.map(
      (v) => v._count.permissions + v._count.accessRequests
    )
  );

  const cards = [
    {
      label: "Solicitudes pendientes",
      subtitle: "Por revisar",
      value: String(pendingCount),
      href: "/admin/solicitudes?status=PENDIENTE",
      Icon: ClipboardList,
      iconBg: "bg-[#fcf1d8]",
      iconColor: "text-[#cb921f]",
      bottomBar: "bg-gradient-to-r from-[#d49622] via-[#eab84f] to-[#c98b21]",
    },
    {
      label: "Usuarios registrados",
      subtitle: "Con Google",
      value: String(totalUsers),
      href: "/admin/usuarios",
      Icon: Users,
      iconBg: "bg-[#e8f1ff]",
      iconColor: "text-[#2563eb]",
      bottomBar: "bg-gradient-to-r from-[#1d4ed8] via-[#3b82f6] to-[#2563eb]",
    },
    {
      label: "Videos publicados",
      subtitle: "En catálogo",
      value: `${publishedVideos} / ${totalVideos}`,
      href: "/admin/videos",
      Icon: Film,
      iconBg: "bg-[#f1e9ff]",
      iconColor: "text-[#7b1fe8]",
      bottomBar: "bg-gradient-to-r from-[#6d28d9] via-[#8b5cf6] to-[#7b1fe8]",
    },
    {
      label: "Permisos activos",
      subtitle: "Accesos vigentes",
      value: String(activePermissions),
      href: "/admin/permisos",
      Icon: ShieldCheck,
      iconBg: "bg-[#e3f6ea]",
      iconColor: "text-[#16a34a]",
      bottomBar: "bg-gradient-to-r from-[#15803d] via-[#22c55e] to-[#16a34a]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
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

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/videos"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#041d46] to-[#083e87] px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Gestionar videos
          </Link>
          <Link
            href="/admin/solicitudes"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
          >
            <ClipboardList className="h-4 w-4 text-[#cb921f]" />
            Revisar solicitudes
          </Link>
        </div>
      </div>

      {/* Fila 1: 4 Tarjetas KPI */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map(
          ({ label, subtitle, value, href, Icon, iconBg, iconColor, bottomBar }) => (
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
                <p className="mt-1.5 text-[13px] font-semibold leading-snug text-slate-700">
                  {label}
                </p>
                <p className="text-[11px] text-slate-400">{subtitle}</p>
              </div>

              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition group-hover:bg-slate-200 group-hover:text-slate-700">
                <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
              </span>

              <span
                className={`absolute inset-x-0 bottom-0 h-[4px] ${bottomBar}`}
                aria-hidden="true"
              />
            </Link>
          )
        )}
      </div>

      {/* Fila 2: Gráficos reales (Donut + Barras de videos activos) */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/75 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold text-[#051226]">
                Estado de solicitudes
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Distribución actual de todas las solicitudes registradas.
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              {approvalRate}% aprobadas
            </span>
          </div>

          <StatusDonutChart
            pending={pendingCount}
            approved={approvedCount}
            rejected={rejectedCount}
          />
        </section>

        <section className="rounded-2xl border border-slate-200/75 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold text-[#051226]">
                Videos más activos
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Autorizaciones activas y solicitudes pendientes por video.
              </p>
            </div>
            <Link
              href="/admin/videos"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b4bb3] hover:underline"
            >
              Ver todos
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {topVideos.length === 0 ? (
            <div className="flex h-[156px] items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
              Aún no hay videos registrados en el catálogo.
            </div>
          ) : (
            <div className="space-y-4">
              {topVideos.map((video) => {
                const perms = video._count.permissions;
                const pend = video._count.accessRequests;
                const total = perms + pend;
                const widthPct = Math.max(
                  total > 0 ? 8 : 0,
                  Math.round((total / maxActivity) * 100)
                );

                return (
                  <Link
                    key={video.id}
                    href="/admin/videos"
                    className="block space-y-1.5 rounded-xl p-2 -mx-2 transition hover:bg-slate-50"
                  >
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="truncate font-semibold text-slate-800 first-letter:uppercase">
                        {video.title}
                      </span>
                      <span className="shrink-0 text-[11.5px] text-slate-500">
                        <strong className="text-emerald-700">
                          {perms} act.
                        </strong>{" "}
                        ·{" "}
                        <strong className="text-amber-700">
                          {pend} pend.
                        </strong>
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#041d46] via-[#0b5ed7] to-[#7b1fe8]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Fila 3: Actividad reciente (Últimas solicitudes + Usuarios recientes) */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/75 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-bold text-[#051226]">
                Últimas solicitudes
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Movimientos más recientes de acceso a videos.
              </p>
            </div>
            <Link
              href="/admin/solicitudes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b4bb3] hover:underline"
            >
              Ver todas
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-xs text-slate-500">
              Todavía no hay solicitudes registradas.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentRequests.map((req) => {
                const badge = REQUEST_BADGE[req.status];
                const BadgeIcon = badge.Icon;
                return (
                  <div
                    key={req.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-slate-900 text-white ring-1 ring-slate-200">
                        <UserAvatar
                          src={req.user.avatarUrl}
                          alt={req.user.name}
                          className="h-full w-full"
                          iconClassName="h-4 w-4 text-white"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-slate-900">
                          {req.user.name}
                        </p>
                        <p className="truncate text-[11.5px] text-slate-500">
                          <span className="inline-block first-letter:uppercase">
                            {req.video.title}
                          </span>{" "}
                          · {formatShortDate(req.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${badge.className}`}
                    >
                      <BadgeIcon className="h-3 w-3" />
                      {badge.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/75 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-bold text-[#051226]">
                Usuarios recientes
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Últimas personas registradas con cuenta de Google.
              </p>
            </div>
            <Link
              href="/admin/usuarios"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b4bb3] hover:underline"
            >
              Ver todos
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentUsers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-xs text-slate-500">
              Todavía no hay usuarios registrados.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-slate-900 text-white ring-1 ring-slate-200">
                      <UserAvatar
                        src={u.avatarUrl}
                        alt={u.name}
                        className="h-full w-full"
                        iconClassName="h-4 w-4 text-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-slate-900">
                        {u.name}
                      </p>
                      <p className="truncate text-[11.5px] text-slate-500">
                        {u.email}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {formatShortDate(u.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recordatorio operativo compacto */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-[#f5d78f] bg-[#fff7e3] px-5 py-3.5 shadow-[0_4px_16px_rgba(217,159,44,0.06)]">
        <Info className="h-5 w-5 shrink-0 text-[#d49617]" strokeWidth={1.9} />
        <p className="text-[13px] leading-relaxed text-[#1f2937]">
          <strong className="font-bold text-[#0f172a]">
            Recordatorio operativo:
          </strong>{" "}
          El envío de WhatsApp es 100% manual mediante enlaces{" "}
          <code>wa.me</code>. No existen notificaciones automáticas; revisa
          periódicamente la sección{" "}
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
