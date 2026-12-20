import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { auth } from "@/lib/auth";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type AuthCheckResult =
  | { ok: true; user: SessionUser }
  | { ok: false; response: NextResponse };

export async function getCurrentSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return null;
  }
  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name || session.user.email,
    role: session.user.role ?? "USER",
  };
}

export async function requireUser(): Promise<AuthCheckResult> {
  const user = await getCurrentSessionUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "No autenticado. Inicia sesión con Google para continuar." },
        { status: 401 }
      ),
    };
  }
  return { ok: true, user };
}

export async function requireAdmin(): Promise<AuthCheckResult> {
  const result = await requireUser();
  if (!result.ok) {
    return result;
  }
  if (result.user.role !== "ADMIN") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Acceso denegado. Se requieren permisos de administrador." },
        { status: 403 }
      ),
    };
  }
  return result;
}
