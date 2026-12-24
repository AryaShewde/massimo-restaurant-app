import DeleteButton from "@/components/DeleteButton";
import Price from "@/components/Price";
import { ProductType } from "@/types/types";
import Image from "next/image";
import { notFound } from "next/navigation";
import React from "react";
import { withPrisma } from "@/utils/connect";
import type { Metadata } from "next";
import { createPageMetadata } from "@/utils/seo";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await withPrisma((prisma) =>
    prisma.product.findUnique({ where: { id } })
  );

  if (!product) {
    return {
      title: "Dish not found",
      robots: { index: false, follow: false },
    };
  }

  return createPageMetadata({
    title: product.title,
    description: `${product.desc} Order ${product.title} online from Massimo.`,
    path: `/product/${product.id}`,
    image: product.img ?? undefined,
    imageAlt: `${product.title} from Massimo`,
  });
}

const SingleProductPage = async ({
  params,
}: ProductPageProps) => {
  const { id } = await params;
  const product = await withPrisma((prisma) =>
    prisma.product.findUnique({
      where: { id },
    })
  );

  if (!product) {
    notFound();
  }

  const singleProduct: ProductType = {
    id: product.id,
    title: product.title,
    desc: product.desc,
    img: product.img ?? undefined,
    price: product.price.toNumber(),
    options: product.options.map((option) => {
      if (
        typeof option !== "object" ||
        option === null ||
        Array.isArray(option) ||
        typeof option.title !== "string" ||
        typeof option.additionalPrice !== "number"
      ) {
        throw new Error(`Invalid product option for product ${product.id}.`);
      }

      return {
        title: option.title,
        additionalPrice: option.additionalPrice,
      };
    }),
  };

  return (
    <div className="page-shell">
      <div className="detail-layout">
        {singleProduct.img && (
          <div className="detail-image">
          <Image
            src={singleProduct.img}
            alt={singleProduct.title}
            fill
            unoptimized
            sizes="(max-width: 900px) 100vw, 55vw"
          />
          </div>
        )}
        <div className="detail-copy">
          <span className="eyebrow">A Massimo favourite</span>
          <h1>{singleProduct.title}</h1>
          <DeleteButton id={singleProduct.id} />
          <p>{singleProduct.desc}</p>
          <Price product={singleProduct} />
        </div>
      </div>
    </div>
  );
};

export default SingleProductPage;
