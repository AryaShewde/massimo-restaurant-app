import Featured from "@/components/Featured";
import Offer from "@/components/Offer";
import Slider from "@/components/Slider";
import { createPageMetadata } from "@/utils/seo";
import { absoluteUrl, siteUrl } from "@/utils/site-url";

export const metadata = createPageMetadata({
  title: "Italian Restaurant and Takeaway",
  description:
    "Discover Italian favourites, seasonal dishes, and takeaway from Massimo. Explore the menu and order your next meal online.",
  path: "/",
});

const restaurantStructuredData = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": `${siteUrl.toString()}#restaurant`,
  name: "Massimo",
  url: siteUrl.toString(),
  description:
    "Seasonal Italian cooking, restaurant dining, and takeaway from Massimo.",
  servesCuisine: ["Italian"],
  image: absoluteUrl("/slide1.png"),
  hasMenu: absoluteUrl("/menu"),
};

export default function Home() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(restaurantStructuredData).replace(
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
