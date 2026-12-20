import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/security";
import { computeUserVideoAccessState } from "@/lib/video-access";

export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const [videos, permissions, requests] = await Promise.all([
    prisma.video.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        description: true,
        thumbnailUrl: true,
        mimeType: true,
        sortOrder: true,
        createdAt: true,
        // IMPORTANTE: providerVideoId nunca se expone al usuario final
      },
    }),
    prisma.videoPermission.findMany({
      where: { userId: auth.user.id, isActive: true },
      select: { videoId: true },
    }),
    prisma.accessRequest.findMany({
      where: { userId: auth.user.id },
      orderBy: { createdAt: "desc" },
      select: { videoId: true, status: true, createdAt: true },
    }),
  ]);

  const activeVideoIds = new Set(permissions.map((p) => p.videoId));
  const latestStatusByVideo = new Map<string, (typeof requests)[number]["status"]>();
  for (const req of requests) {
    if (!latestStatusByVideo.has(req.videoId)) {
      latestStatusByVideo.set(req.videoId, req.status);
    }
  }

  const items = videos.map((video) => ({
    ...video,
    accessState: computeUserVideoAccessState({
      hasActivePermission: activeVideoIds.has(video.id),
      latestRequestStatus: latestStatusByVideo.get(video.id) ?? null,
    }),
  }));

  return NextResponse.json({ videos: items });
}
