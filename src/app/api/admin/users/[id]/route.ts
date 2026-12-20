import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";
import { uuidSchema } from "@/lib/validators";

/**
 * Elimina FÍSICAMENTE un usuario (role: USER) de PostgreSQL.
 * Por onDelete: Cascade en Prisma/PostgreSQL, también se eliminan
 * todas sus solicitudes (access_requests) y permisos (video_permissions).
 */
export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "ID de usuario inválido." },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { id: parsedId.data },
    select: { id: true, role: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Usuario no encontrado." },
      { status: 404 }
    );
  }

  if (existing.role !== "USER") {
    return NextResponse.json(
      { error: "No se permite eliminar cuentas administrativas desde aquí." },
      { status: 403 }
    );
  }

  await prisma.user.delete({
    where: { id: existing.id },
  });

  return NextResponse.json({ ok: true, deletedUserId: existing.id });
}
