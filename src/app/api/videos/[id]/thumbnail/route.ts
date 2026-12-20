import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/security";
import { uuidSchema } from "@/lib/validators";
import {
  fetchDriveThumbnail,
  isGoogleDriveConfigured,
} from "@/lib/google-drive";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

  if (!isGoogleDriveConfigured()) {
    return NextResponse.json({ error: "No disponible." }, { status: 404 });
  }

  const video = await prisma.video.findFirst({
    where: { id: parsedId.data, isPublished: true },
    select: { providerVideoId: true },
  });

  if (!video) {
    return NextResponse.json({ error: "Video no encontrado." }, { status: 404 });
  }

  try {
    const thumbRes = await fetchDriveThumbnail(video.providerVideoId);
    if (!thumbRes || !thumbRes.body) {
      return NextResponse.json(
        { error: "Miniatura no disponible." },
        { status: 404 }
      );
    }

    const headers = new Headers();
    headers.set(
      "Content-Type",
      thumbRes.headers.get("content-type") || "image/jpeg"
    );
    headers.set("Cache-Control", "private, max-age=3600");
    headers.set("X-Content-Type-Options", "nosniff");

    return new Response(thumbRes.body, {
      status: 200,
      headers,
    });
  } catch {
    return NextResponse.json(
      { error: "Error al cargar miniatura." },
      { status: 502 }
    );
  }
}
