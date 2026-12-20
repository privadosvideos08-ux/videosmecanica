import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/security";
import { uuidSchema, whatsappNumberSchema } from "@/lib/validators";

const createAccessRequestSchema = z.object({
  videoId: uuidSchema,
  whatsappNumber: whatsappNumberSchema.optional(),
});

export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = createAccessRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Datos inválidos.",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const { videoId, whatsappNumber } = parsed.data;

  // Verificar que el usuario de la sesión siga existiendo en la base de datos actual
  const dbUser = await prisma.user.findUnique({
    where: { id: auth.user.id },
    select: { id: true },
  });
  if (!dbUser) {
    return NextResponse.json(
      { error: "Tu sesión expiró. Cierra sesión e inicia sesión nuevamente." },
      { status: 401 }
    );
  }

  const video = await prisma.video.findFirst({
    where: { id: videoId, isPublished: true },
    select: { id: true, title: true },
  });
  if (!video) {
    return NextResponse.json({ error: "Video no encontrado." }, { status: 404 });
  }

  // Verificar si ya tiene permiso activo
  const existingPermission = await prisma.videoPermission.findUnique({
    where: {
      userId_videoId: {
        userId: auth.user.id,
        videoId,
      },
    },
    select: { isActive: true },
  });
  if (existingPermission?.isActive) {
    return NextResponse.json(
      { error: "Ya tienes autorización aprobada para este video." },
      { status: 409 }
    );
  }

  // Verificar si ya existe una solicitud PENDIENTE (si fue RECHAZADA, sí se permite reintentar)
  const existingPending = await prisma.accessRequest.findFirst({
    where: {
      userId: auth.user.id,
      videoId,
      status: "PENDIENTE",
    },
    select: { id: true },
  });
  if (existingPending) {
    return NextResponse.json(
      { error: "Ya tienes una solicitud pendiente para este video." },
      { status: 409 }
    );
  }

  try {
    const requestRecord = await prisma.$transaction(async (tx) => {
      if (whatsappNumber) {
        await tx.user.update({
          where: { id: auth.user.id },
          data: { whatsappNumber },
        });
      }

      return tx.accessRequest.create({
        data: {
          userId: auth.user.id,
          videoId,
          status: "PENDIENTE",
        },
        select: {
          id: true,
          status: true,
          createdAt: true,
          video: { select: { id: true, title: true } },
        },
      });
    });

    return NextResponse.json({ request: requestRecord }, { status: 201 });
  } catch (error) {
    // Barrera final: índice único parcial en PostgreSQL (P2002)
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Ya tienes una solicitud pendiente para este video." },
        { status: 409 }
      );
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Tu sesión expiró. Cierra sesión e inicia sesión nuevamente." },
        { status: 401 }
      );
    }
    throw error;
  }
}
