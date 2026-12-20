import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";
import { uuidSchema } from "@/lib/validators";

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
      { error: "ID de permiso inválido." },
      { status: 400 }
    );
  }

  const existing = await prisma.videoPermission.findUnique({
    where: { id: parsedId.data },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Permiso no encontrado." },
      { status: 404 }
    );
  }

  const permission = await prisma.videoPermission.update({
    where: { id: parsedId.data },
    data: {
      isActive: false,
      revokedAt: new Date(),
    },
  });

  return NextResponse.json({ permission });
}
