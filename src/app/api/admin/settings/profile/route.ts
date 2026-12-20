import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";
import { verifyPassword } from "@/lib/password";
import { setAdminSessionCookie } from "@/lib/admin-session";

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(80, "El nombre no puede superar 80 caracteres."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ingresa un correo electrónico válido."),
  currentPassword: z
    .string()
    .min(1, "Debes ingresar tu contraseña actual para confirmar."),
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

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const adminUser = await prisma.user.findUnique({
    where: { id: auth.user.id },
    select: { id: true, role: true, email: true, name: true, passwordHash: true },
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

  if (parsed.data.email !== adminUser.email) {
    const emailTaken = await prisma.user.findFirst({
      where: {
        email: parsed.data.email,
        NOT: { id: adminUser.id },
      },
      select: { id: true },
    });
    if (emailTaken) {
      return NextResponse.json(
        { error: "Ya existe otra cuenta registrada con ese correo." },
        { status: 409 }
      );
    }
  }

  const updated = await prisma.user.update({
    where: { id: adminUser.id },
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
    },
    select: { id: true, name: true, email: true },
  });

  // Renovar la cookie admin_session con los nuevos datos
  await setAdminSessionCookie({
    id: updated.id,
    name: updated.name,
    email: updated.email,
  });

  return NextResponse.json({ admin: updated });
}
