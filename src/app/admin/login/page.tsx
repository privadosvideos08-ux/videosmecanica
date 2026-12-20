import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

function ClapperboardIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-11 w-11"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="clapGold" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff3cf" />
          <stop offset="50%" stopColor="#f0cb7e" />
          <stop offset="100%" stopColor="#c89440" />
        </linearGradient>
      </defs>
      {/* Tapa superior inclinada de la claqueta */}
      <g transform="rotate(-14 14 26)">
        <rect
          x="12"
          y="14"
          width="38"
          height="10"
          rx="2.5"
          fill="#071525"
          stroke="url(#clapGold)"
          strokeWidth="2.4"
        />
        <path d="M18 14L14 24" stroke="url(#clapGold)" strokeWidth="3.2" />
        <path d="M27 14L23 24" stroke="url(#clapGold)" strokeWidth="3.2" />
        <path d="M36 14L32 24" stroke="url(#clapGold)" strokeWidth="3.2" />
        <path d="M45 14L41 24" stroke="url(#clapGold)" strokeWidth="3.2" />
      </g>
      {/* Cuerpo principal de la claqueta */}
      <rect
        x="12"
        y="27"
        width="40"
        height="24"
        rx="4"
        fill="#071525"
        stroke="url(#clapGold)"
        strokeWidth="2.4"
      />
      {/* Triángulo de reproducción */}
      <path
        d="M28 33.2L40.2 39L28 44.8V33.2Z"
        fill="#fff8e7"
      />
    </svg>
  );
}

export default async function AdminLoginPage() {
  const session = await auth();
  if (session?.user?.id && session.user.role === "ADMIN") {
    redirect("/admin");
  }

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#020813] bg-cover bg-center bg-no-repeat px-4 py-10"
      style={{ backgroundImage: "url('/fondo_cinematografico.webp')" }}
    >
      {/* Suave viñeta para mantener el contraste sin apagar la portada */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(2,10,24,0.18)_0%,rgba(2,8,18,0.45)_100%)]"
        aria-hidden="true"
      />

      {/* Contenedor glassmorphism principal */}
      <div className="relative z-10 w-full max-w-[520px]">
        {/* Reflejo cálido sutil debajo de la tarjeta */}
        <div
          className="pointer-events-none absolute -bottom-7 left-1/2 h-14 w-3/5 -translate-x-1/2 rounded-full bg-amber-400/20 blur-2xl"
          aria-hidden="true"
        />

        {/* Destellos de luz azul en los bordes */}
        <div
          className="pointer-events-none absolute -top-[1px] left-12 h-[2px] w-44 rounded-full bg-gradient-to-r from-transparent via-sky-300 to-transparent shadow-[0_0_16px_3px_rgba(56,189,248,0.9)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-[1px] left-1/2 h-[2px] w-48 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-[0_0_16px_3px_rgba(56,189,248,0.85)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-[1px] top-1/2 h-40 w-[2px] -translate-y-1/2 rounded-full bg-gradient-to-b from-transparent via-sky-400 to-transparent shadow-[0_0_14px_2px_rgba(56,189,248,0.75)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-[1px] bottom-16 h-36 w-[2px] rounded-full bg-gradient-to-b from-transparent via-sky-400 to-transparent shadow-[0_0_14px_2px_rgba(56,189,248,0.75)]"
          aria-hidden="true"
        />

        <div className="rounded-[24px] border border-sky-200/30 bg-[#071222]/82 px-8 py-10 shadow-[0_28px_80px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(186,230,253,0.2)] backdrop-blur-[18px] sm:px-11 sm:py-12">
          <div className="text-center">
            {/* Icono de claqueta con halo azul */}
            <div className="relative mx-auto flex h-[76px] w-[76px] items-center justify-center rounded-[20px] border border-sky-400/75 bg-[#061425]/95 shadow-[0_0_28px_rgba(14,165,233,0.45),inset_0_0_18px_rgba(56,189,248,0.22)]">
              <ClapperboardIcon />
            </div>

            <h1 className="mt-7 text-[31px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[36px]">
              Acceso{" "}
              <span className="bg-gradient-to-r from-[#fae2a4] via-[#ebb961] to-[#c9933f] bg-clip-text text-transparent">
                Administrativo
              </span>
            </h1>
            <p className="mt-2 text-[14.5px] font-normal text-[#d4dce7] sm:text-[15.5px]">
              Panel de gestión de videos y autorizaciones
            </p>
          </div>

          <AdminLoginForm />
        </div>
      </div>
    </div>
  );
}
