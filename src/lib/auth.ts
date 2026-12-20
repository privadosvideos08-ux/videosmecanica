import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

const isGoogleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

/**
 * Auth.js queda dedicado EXCLUSIVAMENTE a los usuarios finales (Google OAuth).
 * El administrador usa su propia cookie independiente en src/lib/admin-session.ts
 * para que ambas sesiones puedan coexistir en el mismo navegador.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/",
    error: "/",
  },
  providers: isGoogleConfigured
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
    : [],
  callbacks: {
    async signIn({ user, account, profile }) {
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

      if (googleSub || email) {
        const dbUser = await prisma.user.findFirst({
          where: {
            OR: [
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
