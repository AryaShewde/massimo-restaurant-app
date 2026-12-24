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
    console.error("Failed to fetch categories:", err);
    return new NextResponse(
      JSON.stringify({ message: "We couldn't load the menu. Please try again." }),
      { status: 500 }
    );
  }
};