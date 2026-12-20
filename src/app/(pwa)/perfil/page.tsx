import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WhatsappProfileForm } from "@/components/pwa/WhatsappProfileForm";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";

export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  const [user, authorizedCount, pendingCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        avatarUrl: true,
        whatsappNumber: true,
      },
    }),
    prisma.videoPermission.count({
      where: { userId: session.user.id, isActive: true },
    }),
    prisma.accessRequest.count({
      where: { userId: session.user.id, status: "PENDIENTE" },
    }),
  ]);

  if (!user) {
    redirect("/");
  }

  const initial = (user.name || user.email || "U").slice(0, 1).toUpperCase();

  return (
    <div className="space-y-4">
      <Link
        href="/catalogo"
        className="inline-flex items-center gap-2 rounded-full border border-slate-200/85 bg-white px-4 py-2 text-[13px] font-semibold text-[#0b1f3f] shadow-[0_4px_14px_rgba(15,23,42,0.05)] transition hover:border-blue-200 hover:bg-blue-50/40"
      >
        <ArrowLeft className="h-4 w-4 text-[#0b4bb3]" strokeWidth={2.2} />
        <span>Volver al catálogo</span>
      </Link>

      {/* Tarjeta principal de perfil en azul noche premium */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#04193a] via-[#06295e] to-[#083e87] p-5 text-white shadow-[0_14px_32px_rgba(4,25,58,0.22)]">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sky-400/15 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-[#f3ca68]/15 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 rounded-full bg-white p-0.5 ring-2 ring-[#f3ca68]/70 shadow-lg">
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#0d3a7a] to-[#04193a] text-xl font-bold text-white">
                {initial}
              </div>
            )}
            <span
              className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-[#10b981] ring-2 ring-[#06295e]"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-white">
              {user.name}
            </h1>
            <p className="mt-0.5 truncate text-[13px] text-blue-100/80">
              {user.email}
            </p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-100 backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-[#f5d073]" />
              Cuenta Google verificada
            </span>
          </div>
        </div>
      </section>

      {/* Resumen rápido de la cuenta */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-[0_8px_22px_rgba(4,25,58,0.06)]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f9ef] text-[#059669]">
            <CheckCircle2 className="h-5 w-5" strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            <p className="text-[20px] font-extrabold leading-none text-[#07152c]">
              {authorizedCount}
            </p>
            <p className="mt-1 truncate text-[11.5px] font-medium text-slate-500">
              Autorizados
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-[0_8px_22px_rgba(4,25,58,0.06)]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            <p className="text-[20px] font-extrabold leading-none text-[#07152c]">
              {pendingCount}
            </p>
            <p className="mt-1 truncate text-[11.5px] font-medium text-slate-500">
              Pendientes
            </p>
          </div>
        </div>
      </div>

      {/* Formulario de WhatsApp */}
      <section className="rounded-[22px] border border-slate-100 bg-white p-5 shadow-[0_12px_32px_rgba(4,25,58,0.07)]">
        <WhatsappProfileForm initialValue={user.whatsappNumber} />
      </section>

      {/* Botón instalar PWA (solo si no está instalada) */}
      <InstallAppButton variant="profile" />

      {/* Cerrar sesión */}
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-rose-200/80 bg-white px-4 text-[14px] font-semibold text-rose-600 shadow-[0_4px_14px_rgba(15,23,42,0.04)] transition hover:bg-rose-50"
        >
          <LogOut className="h-4 w-4" strokeWidth={2.1} />
          <span>Cerrar sesión</span>
        </button>
      </form>
    </div>
  );
}
