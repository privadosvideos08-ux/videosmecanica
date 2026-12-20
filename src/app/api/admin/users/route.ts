import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const users = await prisma.user.findMany({
    where: { role: "USER" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
      whatsappNumber: true,
      createdAt: true,
      // IMPORTANTE: nunca exponer passwordHash ni googleSub
      _count: {
        select: {
          accessRequests: true,
          videoPermissions: { where: { isActive: true } },
        },
      },
      accessRequests: {
        where: { status: "PENDIENTE" },
        select: { id: true },
      },
    },
  });

  const formatted = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    avatarUrl: u.avatarUrl,
    whatsappNumber: u.whatsappNumber,
    createdAt: u.createdAt,
    pendingRequestsCount: u.accessRequests.length,
    totalRequestsCount: u._count.accessRequests,
    activePermissionsCount: u._count.videoPermissions,
  }));

  return NextResponse.json({ users: formatted });
}
