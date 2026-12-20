import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";
import { uuidSchema, videoInputSchema } from "@/lib/validators";

const videoPatchSchema = videoInputSchema.partial();

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "ID de video inválido." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = videoPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos inválidos.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.video.findUnique({
    where: { id: parsedId.data },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Video no encontrado." }, { status: 404 });
  }

  const video = await prisma.video.update({
    where: { id: parsedId.data },
    data: {
      ...(parsed.data.title !== undefined && { title: parsed.data.title }),
      ...(parsed.data.description !== undefined && {
        description: parsed.data.description,
      }),
      ...(parsed.data.provider !== undefined && {
        provider: parsed.data.provider,
      }),
      ...(parsed.data.providerVideoId !== undefined && {
        providerVideoId: parsed.data.providerVideoId,
      }),
      ...(parsed.data.thumbnailUrl !== undefined && {
        thumbnailUrl: parsed.data.thumbnailUrl || null,
      }),
      ...(parsed.data.mimeType !== undefined && {
        mimeType: parsed.data.mimeType,
      }),
      ...(parsed.data.isPublished !== undefined && {
        isPublished: parsed.data.isPublished,
      }),
      ...(parsed.data.sortOrder !== undefined && {
        sortOrder: parsed.data.sortOrder,
      }),
    },
  });

  return NextResponse.json({ video });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "ID de video inválido." }, { status: 400 });
  }

  const existing = await prisma.video.findUnique({
    where: { id: parsedId.data },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Video no encontrado." }, { status: 404 });
  }

  await prisma.video.delete({ where: { id: parsedId.data } });
  return NextResponse.json({ ok: true });
}
