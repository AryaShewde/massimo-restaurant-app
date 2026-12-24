import { getAuthSession } from "@/utils/auth";
import { withPrisma } from "@/utils/connect";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const { id } = await params;
    const product = await withPrisma((prisma) =>
      prisma.product.findUnique({ where: { id } })
    );

    if (!product) {
      return NextResponse.json({ message: "Product not found." }, { status: 404 });
    }
    return NextResponse.json(product);
  } catch (error) {
    console.error("Failed to fetch product:", error);
    return NextResponse.json(
      { message: "We couldn't load the product. Please try again." },
      { status: 500 }
    );
  }
};

export const DELETE = async (
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await getAuthSession();
    if (!session?.user?.isAdmin) {
      return NextResponse.json(
        { message: "Only restaurant administrators can delete products." },
        { status: session ? 403 : 401 }
      );
    }

    const { id } = await params;
    const result = await withPrisma((prisma) =>
      prisma.product.deleteMany({ where: { id } })
    );
    if (!result.count) {
      return NextResponse.json({ message: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Product has been deleted!" });
  } catch (error) {
    console.error("Failed to delete product:", error);
    return NextResponse.json(
      { message: "We couldn't delete the product. Please try again." },
      { status: 500 }
    );
  }
};
