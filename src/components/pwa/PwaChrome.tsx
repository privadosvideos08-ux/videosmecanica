"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutGrid, LogOut, User } from "lucide-react";
import { InstallAppButton } from "./InstallAppButton";

interface PwaChromeProps {
  user: {
    name: string;
    email: string;
    avatarUrl?: string | null;
  };
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}

function BrandVideoIcon() {
  return (
    <svg viewBox="0 0 28 28" className="h-6 w-6" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="5.5"
        width="22"
        height="17"
        rx="4"
        stroke="white"
        strokeWidth="2.1"
      />
      <path d="M12 10.2L18 14L12 17.8V10.2Z" fill="white" />
    </svg>
  );
}

export function PwaChrome({ user, signOutAction, children }: PwaChromeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const initial = (user.name || user.email || "U").slice(0, 1).toUpperCase();

  return (
    <div className="min-h-screen bg-[#f4f8fd] pb-10">
      {/* Header superior premium azul noche con curva y acento dorado fino */}
      <header className="relative bg-gradient-to-r from-[#020d22] via-[#042152] to-[#063274] pb-9 pt-4 text-white shadow-[0_10px_28px_rgba(3,18,45,0.22)]">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-sky-400/15 blur-2xl" />
          <div className="absolute -left-10 bottom-0 h-28 w-28 rounded-full bg-blue-500/15 blur-2xl" />
        </div>

        <div className="relative z-20 mx-auto flex max-w-lg items-center justify-between px-4">
          <Link href="/catalogo" className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] border border-sky-300/35 bg-gradient-to-br from-[#1b7fff] to-[#0642a3] shadow-[0_6px_18px_rgba(14,116,255,0.42),inset_0_1px_0_rgba(255,255,255,0.35)]">
              <BrandVideoIcon />
            </span>
            <div>
              <p className="text-[18px] font-extrabold leading-tight tracking-[-0.02em] text-white">
                Videos{" "}
                <span className="bg-gradient-to-r from-[#fae2a4] to-[#e7b552] bg-clip-text text-transparent">
                  Privados
                </span>
              </p>
              <p className="text-[11.5px] font-medium leading-tight text-blue-100/75">
                Plataforma de contenido seguro
              </p>
            </div>
          </Link>

          {/* Menú desplegable de perfil (incluye Cerrar sesión) */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Abrir menú de perfil"
              className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.08] p-1 pr-2 text-white backdrop-blur-sm transition hover:border-white/35 hover:bg-white/[0.14]"
            >
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[13px] font-bold text-[#041d46] ring-2 ring-[#f3ca68]/50">
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initial
                )}
                <span
                  className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#10b981] ring-2 ring-[#042152]"
                  aria-hidden="true"
                />
              </span>
              <ChevronDown
                className={`h-4 w-4 text-blue-100/90 transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-60 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 text-slate-900 shadow-[0_20px_50px_rgba(4,25,58,0.22)]"
              >
                <div className="mb-1 rounded-xl bg-gradient-to-br from-[#f4f8fd] to-white px-3 py-2.5">
                  <p className="truncate text-[13.5px] font-bold text-[#07152c]">
                    {user.name}
                  </p>
                  <p className="truncate text-[11.5px] text-slate-500">
                    {user.email}
                  </p>
                </div>

                <Link
                  href="/catalogo"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#041d46]"
                >
                  <LayoutGrid className="h-4 w-4 text-slate-400" />
                  <span>Catálogo</span>
                </Link>

                <Link
                  href="/perfil"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#041d46]"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span>Mi perfil</span>
                </Link>

                <InstallAppButton
                  variant="menu"
                  onAfterClick={() => setMenuOpen(false)}
                />

                <div className="my-1 h-[1px] bg-slate-100" />

                <form action={signOutAction}>
                  <button
                    type="submit"
                    role="menuitem"
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Cerrar sesión</span>
                  </button>
                </form>
              </div>
            ) : null}
          </div>
        </div>

        {/* Curva inferior con filo dorado metálico sutil */}
        <svg
          viewBox="0 0 420 36"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[30px] w-full"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pwaHeaderGold" x1="0" y1="20" x2="420" y2="14" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#d49622" stopOpacity="0" />
              <stop offset="35%" stopColor="#f5d073" stopOpacity="0.85" />
              <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 24 Q130 6, 260 22 T420 14"
            fill="none"
            stroke="url(#pwaHeaderGold)"
            strokeWidth="2.2"
          />
          <path
            d="M0 26 Q130 8, 260 24 T420 16 L420 36 L0 36 Z"
            fill="#f4f8fd"
          />
        </svg>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-3">{children}</main>
    </div>
  );
}
