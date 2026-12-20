import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";

const adminCredentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const isGoogleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/",
    error: "/",
  },
  providers: [
    Credentials({
      id: "admin-credentials",
      name: "Administrador",
      credentials: {
        email: { label: "Correo electrónico", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        const parsed = adminCredentialsSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const adminUser = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            passwordHash: true,
            avatarUrl: true,
          },
        });

        if (
          !adminUser ||
          adminUser.role !== "ADMIN" ||
          !adminUser.passwordHash
        ) {
          return null;
        }

        const valid = verifyPassword(
          parsed.data.password,
          adminUser.passwordHash
        );
        if (!valid) {
          return null;
        }

        return {
          id: adminUser.id,
          email: adminUser.email,
          name: adminUser.name,
          image: adminUser.avatarUrl ?? null,
        };
      },
    }),
    ...(isGoogleConfigured
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            authorization: {
              params: {
                scope: "openid email profile",
              },
            },
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // Login administrativo por correo/contraseña ya validado en authorize()
      if (account?.provider === "admin-credentials") {
        return Boolean(user?.id);
      }

      // Login de usuarios exclusivamente con Google OAuth
      if (account?.provider !== "google") {
        return false;
      }

      const email = user.email?.trim().toLowerCase();
      const googleSub =
        typeof profile?.sub === "string"
          ? profile.sub
          : account.providerAccountId;

      if (!email || !googleSub) {
        return false;
      }

      try {
        const existing = await prisma.user.findUnique({
          where: { googleSub },
          select: { id: true },
        });

        if (!existing) {
          const byEmail = await prisma.user.findUnique({
            where: { email },
            select: { id: true },
          });

          if (byEmail) {
            await prisma.user.update({
              where: { id: byEmail.id },
              data: {
                googleSub,
                name: user.name?.trim() || email,
                avatarUrl: user.image ?? null,
              },
            });
          } else {
            await prisma.user.create({
              data: {
                googleSub,
                email,
                name: user.name?.trim() || email,
                avatarUrl: user.image ?? null,
                role: "USER",
              },
            });
          }
        } else {
          await prisma.user.update({
            where: { id: existing.id },
            data: {
              email,
              name: user.name?.trim() || email,
              avatarUrl: user.image ?? null,
            },
          });
        }

        return true;
      } catch (err) {
        console.error("[auth][signIn] Error al guardar usuario en DB:", err);
        return false;
      }
    },

    async jwt({ token, account, profile, user }) {
      const email = (token.email ?? user?.email)?.trim().toLowerCase();
      const googleSub =
        account?.provider === "google"
          ? typeof profile?.sub === "string"
            ? profile.sub
            : account.providerAccountId
          : undefined;
      const userIdFromCredentials =
        account?.provider === "admin-credentials" ? user?.id : undefined;

      if (userIdFromCredentials || googleSub || email) {
        const dbUser = await prisma.user.findFirst({
          where: {
            OR: [
              ...(userIdFromCredentials ? [{ id: userIdFromCredentials }] : []),
              ...(googleSub ? [{ googleSub }] : []),
              ...(email ? [{ email }] : []),
            ],
          },
          select: {
            id: true,
            role: true,
            email: true,
            name: true,
            avatarUrl: true,
          },
        });

        if (dbUser) {
          token.userId = dbUser.id;
          token.role = dbUser.role;
          token.email = dbUser.email;
          token.name = dbUser.name;
          token.picture = dbUser.avatarUrl ?? token.picture;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user && token.userId) {
        session.user.id = token.userId;
        session.user.role = token.role ?? "USER";
      }
      return session;
    },
  },
});

export { isGoogleConfigured };
