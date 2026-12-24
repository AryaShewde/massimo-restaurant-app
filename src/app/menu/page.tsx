import Image from "next/image";
import Link from "next/link";
import React from "react";
import { withPrisma } from "@/utils/connect";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Italian Restaurant Menu",
  description:
    "Browse Massimo’s menu of Italian favourites, fresh pasta, pizza, and more. Choose a dish and order online.",
  path: "/menu",
});

const MenuPage = async () => {
  const menu = await withPrisma((prisma) => prisma.category.findMany());
  return (
    <div className="page-shell">
      <header className="page-header">
        <span className="eyebrow">From antipasti to the last bite</span>
        <h1 className="section-heading">The menu</h1>
        <p className="section-copy">
          Italian favourites, made with good ingredients and plenty of care.
          Find something you love.
        </p>
      </header>
      {menu.length ? (
        <div className="category-grid">
          {menu.map((category, index) => (
            <Link
              href={`/menu/${category.slug}`}
              key={category.id}
              className="category-card"
            >
              <Image
                src={category.img}
                alt={`${category.title} menu`}
                fill
                priority={index === 0}
                sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
              />
              <div className="category-card-copy">
                <h2>{category.title}</h2>
                <p>{category.desc}</p>
                <span className="category-card-cta">Explore the collection →</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="empty-state">Our menu is being prepared. Please visit again soon.</p>
      )}
    </div>
  );
};

export default MenuPage;
