import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";
import { videoInputSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const videos = await prisma.video.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      _count: {
        select: {
          accessRequests: { where: { status: "PENDIENTE" } },
          permissions: { where: { isActive: true } },
        },
      },
    },
  });

  return NextResponse.json({ videos });
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = videoInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos del video inválidos.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const video = await prisma.video.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      provider: parsed.data.provider,
      providerVideoId: parsed.data.providerVideoId,
      thumbnailUrl: parsed.data.thumbnailUrl || null,
      mimeType: parsed.data.mimeType,
      isPublished: parsed.data.isPublished,
      sortOrder: parsed.data.sortOrder,
    },
  });

  return NextResponse.json({ video }, { status: 201 });
}
