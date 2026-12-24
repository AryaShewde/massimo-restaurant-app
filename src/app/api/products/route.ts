import { getAuthSession } from "@/utils/auth";
import { withPrisma } from "@/utils/connect";
import type { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type ProductOptionInput = {
  title: string;
  additionalPrice: number | string;
};

const isProductOption = (value: unknown): value is ProductOptionInput => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const option = value as Record<string, unknown>;
  const additionalPrice =
    typeof option.additionalPrice === "number"
      ? option.additionalPrice
      : typeof option.additionalPrice === "string" &&
          option.additionalPrice.trim()
        ? Number(option.additionalPrice)
        : Number.NaN;

  return (
    typeof option.title === "string" &&
    option.title.trim().length > 0 &&
    Number.isFinite(additionalPrice) &&
    additionalPrice >= 0
  );
};

const isProductOptions = (value: unknown): value is ProductOptionInput[] =>
  Array.isArray(value) && value.every(isProductOption);

const isHttpUrl = (value: unknown): value is string => {
  if (typeof value !== "string") {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

// FETCH ALL PRODUCTS
export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const cat = searchParams.get("cat");

  try {
    const products = await withPrisma((prisma) =>
      prisma.product.findMany({
        where: {
          ...(cat ? { catSlug: cat } : { isFeatured: true }),
        },
      })
    );
    return new NextResponse(JSON.stringify(products), { status: 200 });
  } catch (err) {
    console.error("Failed to fetch products:", err);
    return new NextResponse(
      JSON.stringify({ message: "We couldn't load the menu. Please try again." }),
      { status: 500 }
    );
  }
};
export const POST = async (req: NextRequest) => {
  try {
    const session = await getAuthSession();
    if (!session?.user?.isAdmin) {
      return NextResponse.json(
        { message: "Only restaurant administrators can add products." },
        { status: session ? 403 : 401 }
      );
    }

    const body = await req.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Product details are required." },
        { status: 400 }
      );
    }

    const { title, desc, price, img, catSlug, options } = body as Record<
      string,
      unknown
    >;
    const parsedPrice =
      typeof price === "number"
        ? price
        : typeof price === "string" && price.trim()
          ? Number(price)
          : Number.NaN;
    const submittedOptions = options === undefined ? [] : options;

    if (typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { message: "Enter a product title." },
        { status: 400 }
      );
    }

    if (typeof desc !== "string") {
      return NextResponse.json(
        { message: "Enter a product description." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json(
        { message: "Enter a price greater than zero." },
        { status: 400 }
      );
    }

    if (typeof catSlug !== "string" || !catSlug.trim()) {
      return NextResponse.json(
        { message: "Select a product category." },
        { status: 400 }
      );
    }

    if (!isHttpUrl(img)) {
      return NextResponse.json(
        { message: "Enter a valid image URL beginning with http:// or https://." },
        { status: 400 }
      );
    }

    if (!isProductOptions(submittedOptions)) {
      return NextResponse.json(
        { message: "Product options need a name and a valid additional price." },
        { status: 400 }
      );
    }

    const normalizedCatSlug = catSlug.trim().toLowerCase();
    const productOptions: Prisma.InputJsonObject[] = submittedOptions.map(
      (option) => ({
      title: option.title.trim(),
        additionalPrice: Number(option.additionalPrice),
      })
    );

    const product = await withPrisma(async (prisma) => {
      const category = await prisma.category.findUnique({
        where: { slug: normalizedCatSlug },
        select: { slug: true },
      });

      if (!category) {
        return null;
      }

      return prisma.product.create({
        data: {
          title: title.trim(),
          desc: desc.trim(),
          price: parsedPrice,
          img: img.trim(),
          catSlug: normalizedCatSlug,
          options: productOptions,
        },
      });
    });

    if (!product) {
      return NextResponse.json(
        {
          message: `Category "${normalizedCatSlug}" does not exist. Select a listed category.`,
        },
        { status: 400 }
      );
    }
    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Product details must be valid JSON." },
        { status: 400 }
      );
    }
    console.error("Failed to create product:", err);
    return NextResponse.json(
      { message: "We couldn't save the product. Please try again." },
      { status: 500 }
    );
  }
};
