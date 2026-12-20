import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin-session";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type AuthCheckResult =
  | { ok: true; user: SessionUser }
  | { ok: false; response: NextResponse };

/**
 * Sesión exclusiva de USUARIO (Google OAuth via Auth.js).
 */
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

/**
 * Sesión exclusiva de ADMINISTRADOR (cookie independiente admin_session).
 */
export async function requireAdmin(): Promise<AuthCheckResult> {
  const admin = await getAdminSession();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "No autenticado como administrador." },
        { status: 401 }
      ),
    };
  }
  return {
    ok: true,
    user: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: "ADMIN",
    },
  };
}
