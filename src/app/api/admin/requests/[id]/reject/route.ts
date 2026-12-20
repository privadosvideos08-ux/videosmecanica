import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";
import { uuidSchema } from "@/lib/validators";

const rejectBodySchema = z
  .object({
    adminNote: z.string().trim().max(500).optional(),
  })
  .optional();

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

  let adminNote: string | undefined;
  try {
    const raw = await req.text();
    if (raw) {
      const parsedBody = rejectBodySchema.safeParse(JSON.parse(raw));
      if (!parsedBody.success) {
        return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
      }
      adminNote = parsedBody.data?.adminNote;
    }
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const existing = await prisma.accessRequest.findUnique({
    where: { id: parsedId.data },
    select: { id: true, userId: true, videoId: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Solicitud no encontrada." },
      { status: 404 }
    );
  }

  const updatedRequest = await prisma.$transaction(async (tx) => {
    const now = new Date();

    const reqUpdated = await tx.accessRequest.update({
      where: { id: existing.id },
      data: {
        status: "RECHAZADA",
        reviewedAt: now,
        reviewedById: auth.user.id,
        ...(adminNote !== undefined && { adminNote }),
      },
      include: {
        user: { select: { id: true, name: true, email: true, whatsappNumber: true } },
        video: { select: { id: true, title: true } },
      },
    });

    // Garantizar que una solicitud rechazada nunca conceda acceso
    await tx.videoPermission.updateMany({
      where: {
        userId: existing.userId,
        videoId: existing.videoId,
        isActive: true,
      },
      data: {
        isActive: false,
        revokedAt: now,
      },
    });

    return reqUpdated;
  });

  return NextResponse.json({ request: updatedRequest });
}
