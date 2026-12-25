import Featured from "@/components/Featured";
import Offer from "@/components/Offer";
import Slider from "@/components/Slider";
import type { Metadata } from "next";
import { absoluteUrl, siteUrl } from "@/utils/site-url";

const homepageTitle = "Massimo | Italian Restaurant & Takeaway";
const homepageDescription =
  "Massimo is an Italian-inspired restaurant and takeaway with burgers, pasta, and pizza. Browse dish details and prices, explore the menu, and order online.";

export const metadata: Metadata = {
  title: { absolute: homepageTitle },
  description: homepageDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Massimo",
    title: homepageTitle,
    description: homepageDescription,
    url: siteUrl,
    images: [{ url: "/slide1.png", alt: "Italian dining at Massimo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: homepageTitle,
    description: homepageDescription,
    images: ["/slide1.png"],
  },
};

const homepageStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      name: "Massimo",
      description: homepageDescription,
      url: siteUrl.toString(),
      inLanguage: "en",
      publisher: { "@id": absoluteUrl("/#restaurant") },
    },
    {
      "@type": "Restaurant",
      "@id": absoluteUrl("/#restaurant"),
      name: "Massimo",
      url: siteUrl.toString(),
      description:
        "Massimo is an Italian-inspired restaurant and takeaway featuring burgers, pasta, and pizza. Explore the menu and order online.",
      servesCuisine: ["Italian"],
      image: absoluteUrl("/slide1.png"),
      hasMenu: absoluteUrl("/menu"),
      mainEntityOfPage: { "@id": absoluteUrl("/#website") },
    },
  ],
};

export default function Home() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homepageStructuredData).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />
      <Slider />
      <Featured />
      <Offer />
    </div>
  );
}
