import { getAuthSession } from "@/utils/auth";
import { withPrisma } from "@/utils/connect";
import { getStripe } from "@/utils/stripe";
import { NextResponse } from "next/server";

export const PUT = async (
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) => {
  try {
    const authSession = await getAuthSession();
    if (!authSession?.user?.email) {
      return NextResponse.json(
        { message: "You must be signed in to confirm this order." },
        { status: 401 }
      );
    }

    const { sessionId } = await params;
    const checkoutSession = await getStripe().checkout.sessions.retrieve(sessionId);

    if (checkoutSession.payment_status !== "paid") {
      return NextResponse.json(
        { message: "This payment has not been completed." },
        { status: 409 }
      );
    }

    const orderId = checkoutSession.metadata?.orderId;
    if (!orderId || checkoutSession.client_reference_id !== orderId) {
      return NextResponse.json(
        { message: "This payment is not linked to a valid order." },
        { status: 400 }
      );
    }

    const order = await withPrisma((prisma) =>
      prisma.order.findUnique({
        where: { id: orderId },
        select: { id: true, userEmail: true },
      })
    );
    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }
    if (order.userEmail !== authSession.user.email) {
      return NextResponse.json(
        { message: "You are not allowed to confirm this order." },
        { status: 403 }
      );
    }

    await withPrisma((prisma) =>
      prisma.order.updateMany({
        where: { id: order.id, status: "Not Paid!" },
        data: { status: "Being prepared!" },
      })
    );

    return NextResponse.json(
      { message: "Order has been updated" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to confirm Stripe Checkout Session:", error);
    return NextResponse.json(
      { message: "We couldn't confirm your payment yet." },
      { status: 500 }
    );
  }
};
