import Link from "next/link";
import { createNoIndexMetadata } from "@/utils/seo";

export const metadata = createNoIndexMetadata(
  "Page Not Found",
  "The page you requested could not be found."
);

export default function NotFound() {
  return (
    <section className="success-card">
      <span className="eyebrow">A wrong turn on the way to dinner</span>
      <h1 className="section-heading">This page isn’t on the menu.</h1>
      <p className="section-copy">
        The address may have changed, but there’s still plenty to enjoy.
      </p>
      <Link href="/menu" className="button-primary">Browse the menu</Link>
    </section>
  );
}
