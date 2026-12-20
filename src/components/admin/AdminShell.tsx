"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  ClipboardList,
  Film,
  Home,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  pendingCount: number;
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Resumen", Icon: Home },
  { href: "/admin/solicitudes", label: "Solicitudes", Icon: ClipboardList },
  { href: "/admin/usuarios", label: "Usuarios", Icon: Users },
  { href: "/admin/videos", label: "Videos", Icon: Film },
  { href: "/admin/permisos", label: "Permisos", Icon: ShieldCheck },
  { href: "/admin/configuracion", label: "Configuración", Icon: Settings },
];

export function AdminShell({
  adminName,
  adminEmail,
  pendingCount,
  signOutAction,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") {
      return pathname === "/admin";
    }
    return pathname.startsWith(href);
  }

  return (
    <div className="relative flex min-h-screen w-full overflow-x-clip bg-gradient-to-br from-white via-[#fbfcfe] to-[#f1f5fb]">
      {/* Overlay móvil */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Barra lateral super premium — base obsidiana 100% opaca */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[280px] shrink-0 flex-col overflow-hidden border-r border-[#d4a243]/25 bg-[#020814] text-white shadow-[10px_0_40px_rgba(2,8,20,0.3)] transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Capas oscuras ricas (zafiro profundo + microtextura arquitectónica, cero blanco) */}
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(170deg,#081c38_0%,#030b1a_46%,#01050d_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(14,165,233,0.18)_0%,transparent_42%),radial-gradient(circle_at_88%_92%,rgba(217,159,44,0.16)_0%,transparent_44%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(255,255,255,0.045)_1px,transparent_0)] [background-size:20px_20px]"
          aria-hidden="true"
        />

        {/* Línea metálica dorada vertical en el borde derecho */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[1px] bg-gradient-to-b from-[#f3ca68]/50 via-[#0ea5e9]/20 to-[#f3ca68]/50"
          aria-hidden="true"
        />

        {/* Curvas luminosas superiores finas */}
        <svg
          viewBox="0 0 280 140"
          className="pointer-events-none absolute inset-x-0 top-0 h-[126px] w-full"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="luxTopGold" x1="0" y1="95" x2="210" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9c6b19" stopOpacity="0.15" />
              <stop offset="48%" stopColor="#ffe28a" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#c48a20" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="luxTopCyan" x1="0" y1="62" x2="220" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.1" />
              <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 54 C54 22, 120 6, 200 0" fill="none" stroke="url(#luxTopCyan)" strokeWidth="1.6" />
          <path d="M0 94 C40 48, 96 18, 184 0" fill="none" stroke="url(#luxTopGold)" strokeWidth="2.4" />
        </svg>

        {/* Encabezado de marca con emblema */}
        <div className="relative z-10 flex shrink-0 items-center justify-between px-5 pb-5 pt-8">
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#f5d073]/55 bg-gradient-to-br from-[#0e2648] to-[#051021] shadow-[0_0_24px_rgba(232,180,78,0.28),inset_0_1px_0_rgba(255,244,200,0.3)]">
              <Film className="h-5 w-5 text-[#f6d378]" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[20px] font-extrabold leading-tight tracking-[-0.025em] text-white">
                Videos{" "}
                <span className="bg-gradient-to-r from-[#ffe49e] via-[#efb94c] to-[#ca8e20] bg-clip-text text-transparent">
                  Privados
                </span>
              </p>
              <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-sky-300/75">
                Panel Administrativo
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú"
            className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Separador dorado sutil bajo marca */}
        <div className="relative z-10 mx-5 mb-4 h-[1px] shrink-0 bg-gradient-to-r from-[#f3ca68]/40 via-white/15 to-transparent" />

        {/* Etiqueta de sección */}
        <p className="relative z-10 mb-2 shrink-0 px-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400/90">
          Menú principal
        </p>

        {/* Navegación principal con profundidad táctil */}
        <nav
          className="relative z-10 min-h-0 flex-1 space-y-1.5 overflow-y-auto px-4 pb-2"
          aria-label="Menú administrativo"
        >
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = isActive(href);
            const showBadge = href === "/admin/solicitudes" && pendingCount > 0;

            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`group flex h-[44px] items-center justify-between rounded-xl px-3 text-[14px] transition-all duration-200 ${
                  active
                    ? "border border-[#fce29a]/65 bg-gradient-to-r from-[#e5aa35] via-[#d39522] to-[#a96e10] font-semibold text-white shadow-[0_10px_28px_rgba(218,160,44,0.32),inset_0_1px_0_rgba(255,248,214,0.65)]"
                    : "border border-transparent font-medium text-slate-200/90 hover:border-white/10 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                      active
                        ? "bg-black/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                        : "border border-white/[0.07] bg-white/[0.04] text-slate-300 group-hover:border-[#f3ca68]/35 group-hover:text-[#f6d378]"
                    }`}
                  >
                    <Icon className="h-[17px] w-[17px]" strokeWidth={active ? 2.15 : 1.85} />
                  </span>
                  <span>{label}</span>
                </span>

                {showBadge ? (
                  <span
                    className={`flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11.5px] font-bold leading-none ${
                      active
                        ? "bg-white text-[#a0680d]"
                        : "bg-[#ef2323] text-white shadow-[0_0_12px_rgba(239,35,35,0.55)]"
                    }`}
                  >
                    {pendingCount}
                  </span>
                ) : active ? (
                  <ChevronRight className="h-4 w-4 text-white/90" strokeWidth={2.4} />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Bloque inferior con tarjeta de perfil cristal oscuro */}
        <div className="relative z-10 mt-auto shrink-0 space-y-2.5 px-4 pb-[58px] pt-2">
          <div
            className="mx-1 mb-1 h-[1px] bg-gradient-to-r from-transparent via-sky-400/35 to-transparent"
            aria-hidden="true"
          />

          <div className="flex items-center gap-3 rounded-2xl border border-[#e8b44e]/25 bg-gradient-to-br from-[#0b1d38] to-[#050f1f] p-3 shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f0c05a]/80 bg-[#061224] text-[#f3ca68] shadow-[0_0_14px_rgba(232,180,78,0.18)]">
              <User className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span
                className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#07152b]"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[13px] font-semibold leading-tight text-white">
                  {adminName}
                </p>
                <span className="shrink-0 rounded bg-[#e8b44e]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#f3ca68]">
                  Admin
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] leading-tight text-slate-400">
                {adminEmail}
              </p>
            </div>
          </div>

          <form action={signOutAction}>
            <button
              type="submit"
              className="flex h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] text-[13.5px] font-medium text-slate-200 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <LogOut className="h-[16px] w-[16px]" strokeWidth={1.9} />
              <span>Cerrar sesión</span>
            </button>
          </form>
        </div>

        {/* Curvas inferiores metálicas */}
        <svg
          viewBox="0 0 280 56"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[48px] w-full"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="luxBotGold" x1="0" y1="48" x2="280" y2="8" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9c6b19" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#ffe28a" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#c48a20" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="luxBotCyan" x1="0" y1="56" x2="280" y2="16" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.1" />
              <stop offset="60%" stopColor="#0ea5e9" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <path d="M0 56 C84 28, 188 52, 280 16 L280 56 Z" fill="url(#luxBotCyan)" />
          <path d="M0 48 C96 18, 192 46, 280 8" fill="none" stroke="url(#luxBotGold)" strokeWidth="2.2" />
        </svg>
      </aside>

      {/* Área principal (desplazada 280px en escritorio por sidebar fixed) */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-x-clip lg:pl-[280px]">
        {/* Ondas decorativas sutiles en la esquina inferior derecha */}
        <svg
          viewBox="0 0 1200 220"
          className="pointer-events-none fixed bottom-0 right-0 z-0 h-[190px] w-full lg:w-[calc(100%-280px)]"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bgWaveClean1" x1="0" y1="220" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#e8eef7" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#d8e3f2" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="bgWaveClean2" x1="0" y1="180" x2="1200" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f1f5fb" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#cedbf0" stopOpacity="0.42" />
            </linearGradient>
            <linearGradient id="bgGoldClean" x1="760" y1="220" x2="1200" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f2d68d" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#dfaa41" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#c58d27" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <path
            d="M0 220 C310 155, 620 215, 900 125 C1045 78, 1135 32, 1200 14 L1200 220 Z"
            fill="url(#bgWaveClean1)"
          />
          <path
            d="M220 220 C480 165, 760 205, 990 120 C1085 84, 1150 48, 1200 32 L1200 220 Z"
            fill="url(#bgWaveClean2)"
          />
          <path
            d="M780 220 C950 175, 1085 95, 1200 26"
            fill="none"
            stroke="url(#bgGoldClean)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>

        {/* Cabecera móvil únicamente (oculta en escritorio) */}
        <header className="relative z-10 flex h-14 items-center px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Abrir menú"
            className="rounded-lg p-2 text-slate-900 transition hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
          </button>
        </header>

        <main className="relative z-10 min-w-0 flex-1 px-4 pb-6 pt-2 lg:px-6 lg:py-6">
          <div className="mx-auto max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
