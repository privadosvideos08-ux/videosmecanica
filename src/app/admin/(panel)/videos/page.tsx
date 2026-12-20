import { prisma } from "@/lib/prisma";
import { VideosManager } from "@/components/admin/VideosManager";

export const dynamic = "force-dynamic";

export default async function AdminVideosPage() {
  const rows = await prisma.video.findMany({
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

  const initialVideos = rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    provider: row.provider,
    providerVideoId: row.providerVideoId,
    thumbnailUrl: row.thumbnailUrl,
    mimeType: row.mimeType,
    isPublished: row.isPublished,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    pendingCount: row._count.accessRequests,
    activePermissionsCount: row._count.permissions,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-stretch gap-4">
        <div
          className="w-[4.5px] shrink-0 rounded-full bg-gradient-to-b from-[#d2941f] via-[#e8b648] to-[#f2cd72]"
          aria-hidden="true"
        />
        <div className="py-0.5">
          <p className="text-[13.5px] font-medium leading-tight text-slate-500">
            Panel Administrativo
          </p>
          <h1 className="mt-1 text-[32px] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#051226] sm:text-[36px]">
            Gestión de videos
          </h1>
          <p className="mt-1.5 text-[14.5px] text-slate-600">
            Registra exclusivamente videos almacenados en Google Drive. El ID
            del archivo nunca se expone a los usuarios.
          </p>
        </div>
      </div>

      <VideosManager initialVideos={initialVideos} />
    </div>
  );
}
