import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/security";
import { uuidSchema } from "@/lib/validators";
import { computeUserVideoAccessState } from "@/lib/video-access";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "Identificador de video inválido." },
      { status: 400 }
    );
  }

  const video = await prisma.video.findFirst({
    where: { id: parsedId.data, isPublished: true },
    select: {
      id: true,
      title: true,
      description: true,
      thumbnailUrl: true,
      mimeType: true,
      createdAt: true,
      // IMPORTANTE: providerVideoId nunca se expone al usuario final
    },
  });

  if (!video) {
    return NextResponse.json({ error: "Video no encontrado." }, { status: 404 });
  }

  const [permission, latestRequest] = await Promise.all([
    prisma.videoPermission.findUnique({
      where: {
        userId_videoId: {
          userId: auth.user.id,
          videoId: video.id,
        },
      },
      select: { isActive: true },
    }),
    prisma.accessRequest.findFirst({
      where: { userId: auth.user.id, videoId: video.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, status: true, createdAt: true, reviewedAt: true },
    }),
  ]);

  const accessState = computeUserVideoAccessState({
    hasActivePermission: permission?.isActive === true,
    latestRequestStatus: latestRequest?.status ?? null,
  });

  return NextResponse.json({
    video: {
      ...video,
      accessState,
      latestRequest,
      // Solo se informa la ruta interna del proxy si tiene autorización real
      streamUrl: accessState === "APROBADA" ? `/api/videos/${video.id}/stream` : null,
    },
  });
}
