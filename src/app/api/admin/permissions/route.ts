import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const permissions = await prisma.videoPermission.findMany({
    orderBy: [{ isActive: "desc" }, { grantedAt: "desc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          whatsappNumber: true,
        },
      },
      video: {
        select: {
          id: true,
          title: true,
        },
      },
      grantedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return NextResponse.json({ permissions });
}
