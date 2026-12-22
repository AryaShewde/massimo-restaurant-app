import { withPrisma } from "@/utils/connect";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// FETCH ALL CATEGORIES
export const GET = async () => {
  try {
    const categories = await withPrisma((prisma) =>
      prisma.category.findMany()
    );
    return new NextResponse(JSON.stringify(categories), { status: 200 });
  } catch (err) {
    console.log(err);
    return new NextResponse(
      JSON.stringify({ message: "Something went wrong!" }),
      { status: 500 }
    );
  }
};