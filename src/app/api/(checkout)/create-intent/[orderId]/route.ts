import { withPrisma } from "@/utils/connect";
import { NextRequest, NextResponse } from "next/server";

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params;

  const order = await withPrisma((prisma) =>
    prisma.order.findUnique({
      where: {
        id: orderId,
      },
    })
  );

  if (order) {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.price.toNumber() * 100),
      currency: "usd",
      automatic_payment_methods: {
        enabled: true,
      },
    });

    await withPrisma((prisma) =>
      prisma.order.update({
        where: {
          id: orderId,
        },
        data: { intent_id: paymentIntent.id },
      })
    );

    return new NextResponse(
      JSON.stringify({ clientSecret: paymentIntent.client_secret }),
      { status: 200 }
    );
  }
  return new NextResponse(
    JSON.stringify({ message:"Order not found!" }),
    { status: 404 }
  );
}