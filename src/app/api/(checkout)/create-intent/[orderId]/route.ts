import { withPrisma } from "@/utils/connect";
import Stripe from "stripe";
import { NextResponse } from "next/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const order = await withPrisma((prisma) =>
      prisma.order.findUnique({
        where: {
          id: orderId,
        },
      })
    );

    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error("STRIPE_SECRET_KEY is not configured.");
    }

    const amount = Math.round(order.price.toNumber() * 100);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return NextResponse.json(
        { message: "This order has an invalid payment amount." },
        { status: 400 }
      );
    }

    const stripe = new Stripe(secretKey, {
      apiVersion: "2022-11-15",
      httpClient: Stripe.createFetchHttpClient(),
    });
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "usd",
      automatic_payment_methods: {
        enabled: true,
      },
    });

    await withPrisma(async (prisma) =>
      prisma.order.update({
        where: {
          id: orderId,
        },
        data: { intent_id: paymentIntent.id },
      })
    );

    if (!paymentIntent.client_secret) {
      throw new Error("Stripe did not return a payment client secret.");
    }

    return NextResponse.json(
      { clientSecret: paymentIntent.client_secret },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to create Stripe payment intent:", error);
    return NextResponse.json(
      { message: "We couldn't prepare your payment. Please try again." },
      { status: 500 }
    );
  }
}