import { createNoIndexMetadata } from "@/utils/seo";

export const metadata = createNoIndexMetadata(
  "Secure Checkout",
  "Complete your Massimo order using secure online checkout."
);

export default function PayLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
