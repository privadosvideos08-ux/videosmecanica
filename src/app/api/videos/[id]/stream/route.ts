import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/security";
import { uuidSchema } from "@/lib/validators";
import {
  fetchDriveVideoStream,
  isGoogleDriveConfigured,
} from "@/lib/google-drive";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  // 1. Autenticación obligatoria (401 si no hay sesión)
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  // 1b. Bloqueo suave de apertura directa como documento para descargar
  const secFetchDest = req.headers.get("sec-fetch-dest");
  if (secFetchDest === "document") {
    return NextResponse.json(
      { error: "Reproducción permitida únicamente dentro de la plataforma." },
      { status: 403 }
    );
  }

  // 2. Validación estricta del ID de video
  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "Identificador de video inválido." },
      { status: 400 }
    );
  }

  // 3. Verificar que el video exista y esté publicado
  const video = await prisma.video.findFirst({
    where: {
      id: parsedId.data,
      isPublished: true,
    },
    select: {
      id: true,
      provider: true,
      providerVideoId: true,
      mimeType: true,
    },
  });

  if (!video) {
    return NextResponse.json({ error: "Video no encontrado." }, { status: 404 });
  }

  // 4. Verificación estricta de autorización individual en PostgreSQL (403 sin permiso)
  const permission = await prisma.videoPermission.findUnique({
    where: {
      userId_videoId: {
        userId: auth.user.id,
        videoId: video.id,
      },
    },
    select: { isActive: true },
  });

  if (!permission?.isActive) {
    return NextResponse.json(
      { error: "No tienes autorización para reproducir este video." },
      { status: 403 }
    );
  }

  // 5. Validar que la Service Account de Google Drive esté configurada
  if (!isGoogleDriveConfigured()) {
    return NextResponse.json(
      {
        error:
          "El almacenamiento privado de Google Drive aún no está configurado en el servidor.",
      },
      { status: 503 }
    );
  }

  // 6. Proxy autenticado con soporte HTTP Range Requests (206 Partial Content)
  try {
    const rangeHeader = req.headers.get("range");
    const driveResponse = await fetchDriveVideoStream({
      fileId: video.providerVideoId,
      rangeHeader,
    });

    if (!driveResponse.ok && driveResponse.status !== 206) {
      // No filtrar IDs ni URLs de Google Drive en la respuesta
      const status =
        driveResponse.status === 416
          ? 416
          : driveResponse.status === 404
            ? 404
            : driveResponse.status === 429
              ? 429
              : 502;

      return NextResponse.json(
        {
          error:
            status === 429
              ? "Límite temporal de lectura en Google Drive alcanzado. Intenta en unos minutos."
              : status === 404
                ? "El archivo de video no está disponible en el almacenamiento privado."
                : "No se pudo reproducir el video en este momento.",
        },
        { status }
      );
    }

    const headers = new Headers();
    const contentType =
      driveResponse.headers.get("content-type") || video.mimeType || "video/mp4";
    headers.set("Content-Type", contentType);
    headers.set("Accept-Ranges", "bytes");
    headers.set("Content-Disposition", "inline");
    headers.set("Cache-Control", "private, no-store");
    headers.set("X-Content-Type-Options", "nosniff");

    const contentLength = driveResponse.headers.get("content-length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    const contentRange = driveResponse.headers.get("content-range");
    if (contentRange) {
      headers.set("Content-Range", contentRange);
    }

    return new Response(driveResponse.body, {
      status: driveResponse.status,
      headers,
    });
  } catch {
    return NextResponse.json(
      { error: "Error al conectar con el almacenamiento privado." },
      { status: 502 }
    );
  }
}
