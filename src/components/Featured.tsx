import Image from "next/image";
import React from "react";
import { withPrisma } from "@/utils/connect";
import Link from "next/link";

const Featured = async () => {
  const featuredProducts = await withPrisma((prisma) =>
    prisma.product.findMany({
      where: { isFeatured: true },
    })
  );

  return (
    <section className="featured-section">
      <div className="section-topline">
        <div>
          <span className="eyebrow">From our kitchen</span>
          <h2 className="section-heading">A few house favourites</h2>
        </div>
        <Link href="/menu" className="button-secondary">View the full menu</Link>
      </div>
      {featuredProducts.length ? (
        <div className="product-grid">
          {featuredProducts.map((item) => (
            <Link href={`/product/${item.id}`} key={item.id} className="product-card">
              <div className="product-card-image">
                {item.img && (
                  <Image
                    src={item.img}
                    alt={item.title}
                    fill
                    unoptimized
                    sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
                  />
                )}
              </div>
              <div className="product-card-copy">
                <h3 className="product-card-title">{item.title}</h3>
                <p className="product-card-description">{item.desc}</p>
                <div className="product-card-bottom">
                  <span className="product-price">${item.price.toNumber().toFixed(2)}</span>
                  <span className="category-card-cta">Discover dish →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="empty-state">Our kitchen is preparing the menu. Please check back soon.</p>
      )}
    </section>
  );
};

export default Featured;
