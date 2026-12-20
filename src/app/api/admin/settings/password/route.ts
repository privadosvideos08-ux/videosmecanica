import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";
import { hashPassword, verifyPassword } from "@/lib/password";
import { setAdminSessionCookie } from "@/lib/admin-session";

const updatePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Ingresa tu contraseña actual."),
    newPassword: z
      .string()
      .min(8, "La nueva contraseña debe tener al menos 8 caracteres.")
      .max(128, "La nueva contraseña no puede superar 128 caracteres."),
    confirmPassword: z
      .string()
      .min(1, "Confirma tu nueva contraseña."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "La nueva contraseña y su confirmación no coinciden.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "La nueva contraseña debe ser diferente a la actual.",
    path: ["newPassword"],
  });

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = updatePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const adminUser = await prisma.user.findUnique({
    where: { id: auth.user.id },
    select: { id: true, role: true, name: true, email: true, passwordHash: true },
  });

  if (!adminUser || adminUser.role !== "ADMIN" || !adminUser.passwordHash) {
    return NextResponse.json(
      { error: "No se pudo verificar la cuenta administrativa." },
      { status: 403 }
    );
  }

  const isCurrentValid = verifyPassword(
    parsed.data.currentPassword,
    adminUser.passwordHash
  );
  if (!isCurrentValid) {
    return NextResponse.json(
      { error: "La contraseña actual es incorrecta." },
      { status: 401 }
    );
  }

  const newHash = hashPassword(parsed.data.newPassword);

  await prisma.user.update({
    where: { id: adminUser.id },
    data: { passwordHash: newHash },
  });

  // Renovar cookie de sesión administrativa
  await setAdminSessionCookie({
    id: adminUser.id,
    name: adminUser.name,
    email: adminUser.email,
  });

  return NextResponse.json({ ok: true });
}
