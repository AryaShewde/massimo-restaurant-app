import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { NextAuthOptions, User, getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import type { PrismaClient } from "@prisma/client";
import { withPrisma } from "./connect";

declare module "next-auth" {
  interface Session {
    user: User & {
      isAdmin: boolean;
    };
  }
}
declare module "next-auth/jwt" {
  interface JWT {
    isAdmin: boolean;
  }
}

export const createAuthOptions = (prisma: PrismaClient): NextAuthOptions => ({
  adapter: PrismaAdapter(prisma),
  pages: {
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    GoogleProvider({
      // clientId: process.env.GOOGLE_ID as string,
      // clientSecret: process.env.GOOGLE_SECRET as string,
      clientId: process.env.GOOGLE_ID!,
      clientSecret: process.env.GOOGLE_SECRET!,
    }),
  ],
  callbacks: {
    async session({ token, session }) {
      if (token) {
        session.user.isAdmin = token.isAdmin;
      }
      return session;
    },
    async jwt({ token }) {
      if (token.email) {
        const userInDb = await prisma.user.findUnique({
          where: {
            email: token.email,
          },
        });
        token.isAdmin = userInDb?.isAdmin ?? false;
      }
      return token;
    },
  },
});

export const getAuthSession = () =>
  withPrisma((prisma) => getServerSession(createAuthOptions(prisma)));
