import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeUserVideoAccessState } from "@/lib/video-access";
import {
  CatalogoClient,
  type CatalogoVideoItem,
} from "@/components/pwa/CatalogoClient";

export const dynamic = "force-dynamic";

export default async function CatalogoPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  const [videos, permissions, requests] = await Promise.all([
    prisma.video.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        description: true,
        thumbnailUrl: true,
      },
    }),
    prisma.videoPermission.findMany({
      where: { userId: session.user.id, isActive: true },
      select: { videoId: true },
    }),
    prisma.accessRequest.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: { videoId: true, status: true },
    }),
  ]);

  const activeSet = new Set(permissions.map((p) => p.videoId));
  const latestStatus = new Map<string, (typeof requests)[number]["status"]>();
  for (const r of requests) {
    if (!latestStatus.has(r.videoId)) {
      latestStatus.set(r.videoId, r.status);
    }
  }

  const items: CatalogoVideoItem[] = videos.map((video) => ({
    id: video.id,
    title: video.title,
    description: video.description,
    thumbnailUrl: video.thumbnailUrl,
    accessState: computeUserVideoAccessState({
      hasActivePermission: activeSet.has(video.id),
      latestRequestStatus: latestStatus.get(video.id) ?? null,
    }),
  }));

  return <CatalogoClient videos={items} />;
}
