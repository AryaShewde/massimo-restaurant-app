import { createAuthOptions } from "@/utils/auth";
import { withPrisma } from "@/utils/connect";
import NextAuth from "next-auth/next";
import { NextRequest } from "next/server";

const handler = (
  request: NextRequest,
  context: { params: Promise<{ nextauth: string[] }> }
) =>
  withPrisma<Response>((prisma) =>
    NextAuth(request, context, createAuthOptions(prisma))
  );

export { handler as GET, handler as POST };