import type { MetadataRoute } from "next";
import { withPrisma } from "@/utils/connect";
import { absoluteImageUrl, absoluteUrl } from "@/utils/site-url";

export const dynamic = "force-dynamic";

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories, products } = await withPrisma(async (prisma) => {
    const [categories, products] = await Promise.all([
      prisma.category.findMany({
        select: { slug: true },
      }),
      prisma.product.findMany({
        select: { id: true, img: true },
      }),
    ]);

    return { categories, products };
  });

  return [
    {
      url: escapeXml(absoluteUrl("/")),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: escapeXml(absoluteUrl("/menu")),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...categories.map(({ slug }) => ({
      url: escapeXml(absoluteUrl(`/menu/${slug}`)),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...products.map(({ id, img }) => {
      const imageUrl = img ? absoluteImageUrl(img) : null;
      return {
        url: escapeXml(absoluteUrl(`/product/${id}`)),
        changeFrequency: "monthly" as const,
        priority: 0.6,
        ...(imageUrl ? { images: [escapeXml(imageUrl)] } : {}),
      };
    }),
  ];
}
