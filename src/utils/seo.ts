import type { Metadata } from "next";
import { absoluteImageUrl, absoluteUrl } from "./site-url";

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
};

export const createPageMetadata = ({
  title,
  description,
  path,
  image = "/slide1.png",
  imageAlt = "Italian dining at Massimo",
}: PageMetadataOptions): Metadata => {
  const summary = description.trim().slice(0, 160);
  const imageUrl = absoluteImageUrl(image);

  return {
    title,
    description: summary,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Massimo",
      title,
      description: summary,
      url: absoluteUrl(path),
      ...(imageUrl ? { images: [{ url: imageUrl, alt: imageAlt }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: summary,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
};

export const createNoIndexMetadata = (
  title: string,
  description: string
): Metadata => ({
  title,
  description,
  robots: { index: false, follow: false },
});
