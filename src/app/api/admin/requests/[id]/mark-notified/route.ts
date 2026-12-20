import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";
import { uuidSchema } from "@/lib/validators";

const markSchema = z.object({
  type: z.enum(["admin_request", "user_approval"]),
});

/**
 * Registra únicamente la fecha en que el administrador abrió el enlace manual wa.me.
 * No realiza ningún envío automático.
 */
export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "ID de solicitud inválido." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = markSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Tipo inválido." }, { status: 400 });
  }

  const existing = await prisma.accessRequest.findUnique({
    where: { id: parsedId.data },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Solicitud no encontrada." },
      { status: 404 }
    );
  }

  const now = new Date();
  const updated = await prisma.accessRequest.update({
    where: { id: existing.id },
    data:
      parsed.data.type === "admin_request"
        ? { adminWaOpenedAt: now }
        : { approvalWaOpenedAt: now },
    select: {
      id: true,
      adminWaOpenedAt: true,
      approvalWaOpenedAt: true,
    },
  });

  return NextResponse.json({ request: updated });
}
