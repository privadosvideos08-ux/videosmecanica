import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/security";
import { whatsappNumberSchema } from "@/lib/validators";

const updateWhatsappSchema = z.object({
  whatsappNumber: whatsappNumberSchema,
});

export async function PATCH(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = updateWhatsappSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Número de WhatsApp inválido.",
      },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.user.update({
      where: { id: auth.user.id },
      data: { whatsappNumber: parsed.data.whatsappNumber },
      select: { id: true, whatsappNumber: true },
    });

    return NextResponse.json({ user });
  } catch (error) {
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
