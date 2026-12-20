import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uuidSchema } from "@/lib/validators";
import { computeUserVideoAccessState } from "@/lib/video-access";
import { VideoDetailClient } from "@/components/pwa/VideoDetailClient";

export const dynamic = "force-dynamic";

export default async function VideoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const video = await prisma.video.findFirst({
    where: { id: parsedId.data, isPublished: true },
    select: {
      id: true,
      title: true,
      description: true,
      thumbnailUrl: true,
      mimeType: true,
    },
  });

  if (!video) {
    notFound();
  }

  const [permission, latestRequest, currentUser] = await Promise.all([
    prisma.videoPermission.findUnique({
      where: {
        userId_videoId: {
          userId: session.user.id,
          videoId: video.id,
        },
      },
      select: { isActive: true },
    }),
    prisma.accessRequest.findFirst({
      where: { userId: session.user.id, videoId: video.id },
      orderBy: { createdAt: "desc" },
      select: { status: true },
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { whatsappNumber: true },
    }),
  ]);

  const accessState = computeUserVideoAccessState({
    hasActivePermission: permission?.isActive === true,
    latestRequestStatus: latestRequest?.status ?? null,
  });

  return (
    <div className="space-y-4">
      <Link
        href="/catalogo"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      <VideoDetailClient
        video={video}
        initialState={accessState}
        initialWhatsappNumber={currentUser?.whatsappNumber ?? null}
      />
    </div>
  );
}
