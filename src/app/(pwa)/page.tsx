import Link from "next/link";
import { redirect } from "next/navigation";
import { Film, Lock } from "lucide-react";
import { auth } from "@/lib/auth";

export default async function WelcomePage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/catalogo");
  }

  return (
    <div className="flex min-h-[82vh] flex-col items-center justify-center">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
          <Film className="h-7 w-7" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
          JHESRKA DEVELOPER
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Plataforma Privada de Videos
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Accede al catálogo privado de videos con tu cuenta de Google y
          solicita autorización para los contenidos que necesites visualizar.
        </p>

        <Link
          href="/login"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          <Lock className="h-4 w-4" />
          Ingresar a la plataforma
        </Link>

        <p className="mt-4 text-xs text-slate-400">
          Tecnología para tu negocio
        </p>
      </div>
    </div>
  );
}
