import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import React from "react";
import { withPrisma } from "@/utils/connect";
import type { Metadata } from "next";
import { createPageMetadata } from "@/utils/seo";

type Props = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const category = await withPrisma((prisma) =>
    prisma.category.findUnique({ where: { slug: categorySlug } })
  );

  if (!category) {
    return {
      title: "Menu category not found",
      robots: { index: false, follow: false },
    };
  }

  return createPageMetadata({
    title: `${category.title} Menu`,
    description: `${category.desc} Browse the ${category.title} menu at Massimo and order online.`,
    path: `/menu/${category.slug}`,
    image: category.img,
    imageAlt: `${category.title} dishes at Massimo`,
  });
}

const CategoryPage = async ({ params }: Props) => {
  const { category: categorySlug } = await params;
  const { products, category } = await withPrisma(async (prisma) => {
    const products = await prisma.product.findMany({
      where: { catSlug: categorySlug },
    });
    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });

    return { products, category };
  });

  if (!category) {
    notFound();
  }

  return (
    <div className="page-shell">
      <header className="page-header">
        <span className="eyebrow">Made fresh at Massimo</span>
        <h1 className="section-heading">{category.title}</h1>
        <p className="section-copy">{category.desc}</p>
      </header>
      {products.length ? (
        <div className="catalog-grid">
          {products.map((item, index) => (
            <Link className="product-card" href={`/product/${item.id}`} key={item.id}>
              <div className="product-card-image">
                {item.img && (
                  <Image
                    src={item.img}
                    alt={item.title}
                    fill
                    priority={index === 0}
                    unoptimized
                    sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
                  />
                )}
              </div>
              <div className="product-card-copy">
                <h2 className="product-card-title">{item.title}</h2>
                <p className="product-card-description">{item.desc}</p>
                <div className="product-card-bottom">
                  <span className="product-price">${item.price.toNumber().toFixed(2)}</span>
                  <span className="category-card-cta">View dish →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="empty-state">This collection is being prepared. Check back soon.</p>
      )}
    </div>
  );
};

export default CategoryPage;
