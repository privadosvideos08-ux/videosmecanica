import { redirect } from "next/navigation";
import { AlertCircle, Lock } from "lucide-react";
import { auth, isGoogleConfigured, signIn } from "@/lib/auth";

export const dynamic = "force-dynamic";

function VideoUsersIcon() {
  return (
    <svg
      viewBox="0 0 80 80"
      className="h-14 w-14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="userGold" x1="20" y1="36" x2="60" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff0c4" />
          <stop offset="48%" stopColor="#f2be54" />
          <stop offset="100%" stopColor="#c48628" />
        </linearGradient>
        <linearGradient id="screenStroke" x1="16" y1="16" x2="64" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="50%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>

      {/* Marco de pantalla de video */}
      <rect
        x="16"
        y="16"
        width="48"
        height="30"
        rx="8"
        fill="#061426"
        stroke="url(#screenStroke)"
        strokeWidth="3.2"
      />
      {/* Triángulo play */}
      <path d="M35 23.5L47.5 31L35 38.5V23.5Z" fill="#f8fafc" />

      {/* Silueta izquierda */}
      <circle cx="24" cy="48.5" r="5" fill="url(#userGold)" opacity="0.92" />
      <path
        d="M15.5 61.5C15.5 56.8 19.3 54 24 54C26.5 54 28.7 54.8 30.2 56.2"
        fill="url(#userGold)"
        opacity="0.9"
      />

      {/* Silueta derecha */}
      <circle cx="56" cy="48.5" r="5" fill="url(#userGold)" opacity="0.92" />
      <path
        d="M64.5 61.5C64.5 56.8 60.7 54 56 54C53.5 54 51.3 54.8 49.8 56.2"
        fill="url(#userGold)"
        opacity="0.9"
      />

      {/* Silueta central */}
      <circle cx="40" cy="45.5" r="6.5" fill="url(#userGold)" stroke="#061426" strokeWidth="1.2" />
      <path
        d="M27.5 63C27.5 56.7 32.9 53 40 53C47.1 53 52.5 56.7 52.5 63V64.5H27.5V63Z"
        fill="url(#userGold)"
        stroke="#061426"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function GoogleLogo() {
  return (
    <svg className="h-[22px] w-[22px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
      />
    </svg>
  );
}

export default async function HomeLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/catalogo");
  }

  const { error } = await searchParams;

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#020813] bg-cover bg-center bg-no-repeat px-4 py-10"
      style={{ backgroundImage: "url('/fondo_cinematografico.webp')" }}
    >
      {/* Viñeta sutil para mantener contraste sin apagar la portada */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(2,10,24,0.16)_0%,rgba(2,8,18,0.44)_100%)]"
        aria-hidden="true"
      />

      {/* Contenedor glassmorphism principal */}
      <div className="relative z-10 w-full max-w-[560px]">
        {/* Reflejo cálido inferior debajo de la tarjeta */}
        <div
          className="pointer-events-none absolute -bottom-7 left-1/2 h-14 w-3/5 -translate-x-1/2 rounded-full bg-amber-400/22 blur-2xl"
          aria-hidden="true"
        />

        {/* Destellos de luz azul en los bordes */}
        <div
          className="pointer-events-none absolute -top-[1px] left-14 h-[2px] w-44 rounded-full bg-gradient-to-r from-transparent via-sky-300 to-transparent shadow-[0_0_16px_3px_rgba(56,189,248,0.9)]"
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

        <div className="rounded-[24px] border border-sky-200/35 bg-[#061222]/80 px-7 py-10 text-center shadow-[0_28px_80px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(186,230,253,0.22)] backdrop-blur-[18px] sm:px-14 sm:py-12">
          {/* Ícono superior */}
          <div className="relative mx-auto flex h-[86px] w-[86px] items-center justify-center rounded-[22px] border border-sky-400/75 bg-[#061526]/95 shadow-[0_0_30px_rgba(14,165,233,0.48),inset_0_0_20px_rgba(56,189,248,0.22)]">
            <VideoUsersIcon />
          </div>

          <h1 className="mt-7 text-[31px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[38px]">
            Acceso de{" "}
            <span className="bg-gradient-to-r from-[#fae2a4] via-[#ebb961] to-[#c9933f] bg-clip-text text-transparent">
              Usuario
            </span>
          </h1>
          <p className="mx-auto mt-2.5 max-w-[360px] text-[15px] leading-[1.45] text-[#d4dce7] sm:text-[16px]">
            Ingresa con tu cuenta de Google para acceder a los videos
            autorizados.
          </p>

          {error ? (
            <div className="mx-auto mt-5 flex max-w-[400px] items-start gap-2 rounded-[10px] border border-rose-400/40 bg-rose-950/60 px-3.5 py-2.5 text-left text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>
                No se pudo iniciar sesión con Google. Verifica tu conexión e
                intenta nuevamente.
              </span>
            </div>
          ) : null}

          <div className="mx-auto mt-8 max-w-[400px]">
            {isGoogleConfigured ? (
              <form
                action={async () => {
                  "use server";
                  await signIn("google", { redirectTo: "/catalogo" });
                }}
              >
                <button
                  type="submit"
                  className="flex h-[54px] w-full items-center justify-center gap-3 rounded-[12px] bg-white px-5 text-[16px] font-semibold text-[#111827] shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition hover:bg-slate-50 active:scale-[0.99]"
                >
                  <GoogleLogo />
                  <span>Continuar con Google</span>
                </button>
              </form>
            ) : (
              <button
                type="button"
                disabled
                title="Falta configurar GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en .env"
                className="flex h-[54px] w-full cursor-not-allowed items-center justify-center gap-3 rounded-[12px] bg-white px-5 text-[16px] font-semibold text-[#111827] shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
              >
                <GoogleLogo />
                <span>Continuar con Google</span>
              </button>
            )}
          </div>

          {/* Separador horizontal con candado */}
          <div className="mx-auto mt-9 flex max-w-[400px] items-center gap-4">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-slate-400/35" />
            <Lock
              className="h-[18px] w-[18px] text-[#9fb0c7]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-slate-400/35" />
          </div>

          <p className="mt-3 text-[13.5px] font-normal text-[#b3c0d1]">
            Acceso privado
          </p>

          {!isGoogleConfigured ? (
            <p className="mt-2 text-[11px] text-amber-300/75">
              Falta configurar GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en las
              variables de entorno
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
