import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, Film } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeUserVideoAccessState } from "@/lib/video-access";
import { AccessBadge } from "@/components/pwa/AccessBadge";

export const dynamic = "force-dynamic";

export default async function CatalogoPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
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

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Catálogo de videos</h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Selecciona un video para ver su estado de acceso o solicitar
          autorización.
        </p>
      </div>

      {videos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Film className="mx-auto h-9 w-9 text-slate-400" />
          <p className="mt-3 text-sm font-medium text-slate-700">
            Aún no hay videos publicados.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Cuando el administrador publique contenido aparecerá aquí.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {videos.map((video) => {
            const state = computeUserVideoAccessState({
              hasActivePermission: activeSet.has(video.id),
              latestRequestStatus: latestStatus.get(video.id) ?? null,
            });

            return (
              <Link
                key={video.id}
                href={`/videos/${video.id}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-300"
              >
                <div className="relative aspect-video w-full bg-slate-900">
                  {video.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <Film className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-slate-900 group-hover:text-blue-700">
                        {video.title}
                      </h2>
                      {video.description ? (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {video.description}
                        </p>
                      ) : null}
                    </div>
                    <ChevronRight className="mt-0.5 h-5 w-5 shrink-0 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <div className="mt-3">
                    <AccessBadge state={state} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
