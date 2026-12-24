import { getAuthSession } from "@/utils/auth";
import { withPrisma } from "@/utils/connect";
import { NextRequest, NextResponse } from "next/server";

export const PUT = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await getAuthSession();
    if (!session?.user?.isAdmin) {
      return NextResponse.json(
        { message: "Only restaurant administrators can update order status." },
        { status: session ? 403 : 401 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { message: "Order status must be valid JSON." },
        { status: 400 }
      );
    }
    if (typeof body !== "string" || !body.trim() || body.trim().length > 80) {
      return NextResponse.json(
        { message: "Enter an order status between 1 and 80 characters." },
        { status: 400 }
      );
    }
    const orderStatus = body.trim();

    const { id } = await params;
    const result = await withPrisma((prisma) =>
      prisma.order.updateMany({
        where: { id },
        data: { status: orderStatus },
      })
    );
    if (!result.count) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Order has been updated!" });
  } catch (error) {
    console.error("Failed to update order status:", error);
    return NextResponse.json(
      { message: "We couldn't update the order. Please try again." },
      { status: 500 }
    );
  }
};
