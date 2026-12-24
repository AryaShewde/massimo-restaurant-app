import { getAuthSession } from "@/utils/auth";
import { withPrisma } from "@/utils/connect";
import { getStripe } from "@/utils/stripe";
import { stripeShippingCountries } from "@/utils/stripe-shipping-countries";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const authSession = await getAuthSession();
    if (!authSession?.user?.email) {
      return NextResponse.json(
        { message: "You must be signed in to pay for this order." },
        { status: 401 }
      );
    }

    const { orderId } = await params;
    const order = await withPrisma((prisma) =>
      prisma.order.findUnique({
        where: { id: orderId },
      })
    );

    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }
    if (order.userEmail !== authSession.user.email) {
      return NextResponse.json(
        { message: "You are not allowed to pay for this order." },
        { status: 403 }
      );
    }
    if (order.status !== "Not Paid!") {
      return NextResponse.json(
        { message: "This order is no longer awaiting payment." },
        { status: 409 }
      );
    }

    const amount = Math.round(order.price.toNumber() * 100);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return NextResponse.json(
        { message: "This order has an invalid payment amount." },
        { status: 400 }
      );
    }

    const stripe = getStripe();
    const baseUrl = new URL(process.env.NEXTAUTH_URL ?? request.url).origin;
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      ui_mode: "elements",
      client_reference_id: order.id,
      customer_email: order.userEmail,
      metadata: { orderId: order.id },
      return_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      shipping_address_collection: {
        allowed_countries: stripeShippingCountries,
      },
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: `Massimo order ${order.id}` },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
    });

    if (!checkoutSession.client_secret) {
      throw new Error("Stripe did not return a Checkout Session client secret.");
    }

    return NextResponse.json(
      { clientSecret: checkoutSession.client_secret },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to create Stripe Checkout Session:", error);
    return NextResponse.json(
      { message: "We couldn't prepare your payment. Please try again." },
      { status: 500 }
    );
  }
}
