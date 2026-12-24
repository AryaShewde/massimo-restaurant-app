import { getAuthSession } from "@/utils/auth";
import { withPrisma } from "@/utils/connect";
import type { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

type CartOrderItemInput = {
  id: string;
  price: number;
  quantity: number;
  optionTitle?: string;
};

class InvalidCartError extends Error {}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isCartOrderItem = (value: unknown): value is CartOrderItemInput => {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    value.id.length <= 100 &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    Number.isSafeInteger(value.quantity) &&
    Number(value.quantity) > 0 &&
    (value.optionTitle === undefined ||
      typeof value.optionTitle === "string")
  );
};

export const GET = async (_request: NextRequest) => {
  try {
    const session = await getAuthSession();
    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Sign in to view your orders." },
        { status: 401 }
      );
    }

    const orders = await withPrisma((prisma) =>
      prisma.order.findMany({
        where: session.user.isAdmin ? {} : { userEmail: session.user.email! },
      })
    );
    return NextResponse.json(orders);
  } catch (error) {
    console.error("Failed to fetch orders:", error);
    return NextResponse.json(
      { message: "We couldn't load the orders. Please try again." },
      { status: 500 }
    );
  }
};

export const POST = async (request: NextRequest) => {
  try {
    const session = await getAuthSession();
    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Sign in before placing an order." },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Your order request must contain valid JSON." },
        { status: 400 }
      );
    }
    if (
      !isRecord(body) ||
      !Array.isArray(body.products) ||
      !body.products.length
    ) {
      return NextResponse.json(
        { message: "Your cart is empty or invalid." },
        { status: 400 }
      );
    }
    if (!body.products.every(isCartOrderItem)) {
      return NextResponse.json(
        { message: "One or more cart items are invalid. Please refresh your cart." },
        { status: 400 }
      );
    }

    const requestedItems = body.products;
    const order = await withPrisma(async (prisma) => {
      const productIds = Array.from(
        new Set(requestedItems.map((item) => item.id))
      );
      const catalogProducts = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, title: true, price: true, img: true, options: true },
      });
      const catalogById = new Map(
        catalogProducts.map((product) => [product.id, product])
      );
      let totalCents = 0;
      const orderProducts: Prisma.InputJsonObject[] = [];

      for (const item of requestedItems) {
        const product = catalogById.get(item.id);
        if (!product) {
          throw new InvalidCartError(
            "A cart item is no longer available. Remove it and try again."
          );
        }

        if (product.options.length && !item.optionTitle) {
          throw new InvalidCartError(
            `Select an option for ${product.title} and try again.`
          );
        }

        let additionalPrice = 0;
        if (item.optionTitle) {
          const option = product.options.find(
            (candidate) =>
              isRecord(candidate) &&
              candidate.title === item.optionTitle &&
              typeof candidate.additionalPrice === "number" &&
              Number.isFinite(candidate.additionalPrice) &&
              candidate.additionalPrice >= 0
          );
          if (!option || !isRecord(option)) {
            throw new InvalidCartError(
              `The selected option for ${product.title} is unavailable.`
            );
          }
          if (typeof option.additionalPrice !== "number") {
            throw new Error(`Product option price is invalid for ${product.title}.`);
          }
          additionalPrice = option.additionalPrice;
        }

        const unitPriceCents = Math.round(
          (product.price.toNumber() + additionalPrice) * 100
        );
        const itemPriceCents = unitPriceCents * item.quantity;
        if (!Number.isSafeInteger(itemPriceCents) || itemPriceCents <= 0) {
          throw new InvalidCartError(`The price for ${product.title} is invalid.`);
        }
        if (Math.round(item.price * 100) !== itemPriceCents) {
          throw new InvalidCartError(
            `The price or option for ${product.title} has changed. Remove it from your cart and add it again.`
          );
        }

        totalCents += itemPriceCents;
        orderProducts.push({
          id: product.id,
          title: product.title,
          ...(product.img ? { img: product.img } : {}),
          ...(item.optionTitle ? { optionTitle: item.optionTitle } : {}),
          quantity: item.quantity,
          price: itemPriceCents / 100,
        });
      }

      if (!Number.isSafeInteger(totalCents) || totalCents <= 0) {
        throw new InvalidCartError("The order total is invalid.");
      }

      return prisma.order.create({
        data: {
          userEmail: session.user.email!,
          price: totalCents / 100,
          products: orderProducts,
          status: "Not Paid!",
        },
      });
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    if (error instanceof InvalidCartError) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    console.error("Failed to create order:", error);
    return NextResponse.json(
      { message: "We couldn't create your order. Please try again." },
      { status: 500 }
    );
  }
};
