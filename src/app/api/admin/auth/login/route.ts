import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { setAdminSessionCookie } from "@/lib/admin-session";

const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido."),
  password: z.string().min(1, "Ingresa tu contraseña."),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Credenciales inválidas. Verifica tu correo y contraseña." },
      { status: 400 }
    );
  }

  const adminUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      passwordHash: true,
    },
  });

  if (!adminUser || adminUser.role !== "ADMIN" || !adminUser.passwordHash) {
    return NextResponse.json(
      { error: "Credenciales inválidas. Verifica tu correo y contraseña." },
      { status: 401 }
    );
  }

  const isValid = verifyPassword(parsed.data.password, adminUser.passwordHash);
  if (!isValid) {
    return NextResponse.json(
      { error: "Credenciales inválidas. Verifica tu correo y contraseña." },
      { status: 401 }
    );
  }

  await setAdminSessionCookie({
    id: adminUser.id,
    email: adminUser.email,
    name: adminUser.name,
  });

  return NextResponse.json({
    admin: {
      id: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: "ADMIN",
    },
  });
}
