import { NextResponse } from "next/server";
import type { AccessRequestStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/security";

const statusQuerySchema = z.enum(["PENDIENTE", "APROBADA", "RECHAZADA"]);

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(req.url);
  const statusParam = searchParams.get("status");

  let statusFilter: AccessRequestStatus | undefined;
  if (statusParam) {
    const parsed = statusQuerySchema.safeParse(statusParam);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Estado de filtro inválido." },
        { status: 400 }
      );
    }
    statusFilter = parsed.data;
  }

  const requests = await prisma.accessRequest.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    orderBy: [{ createdAt: "desc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          whatsappNumber: true,
          avatarUrl: true,
        },
      },
      video: {
        select: {
          id: true,
          title: true,
          thumbnailUrl: true,
        },
      },
      reviewedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      permission: {
        select: {
          id: true,
          isActive: true,
          grantedAt: true,
          revokedAt: true,
        },
      },
    },
  });

  return NextResponse.json({ requests });
}
