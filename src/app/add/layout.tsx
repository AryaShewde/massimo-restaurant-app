import { createNoIndexMetadata } from "@/utils/seo";

export const metadata = createNoIndexMetadata(
  "Menu Management",
  "Restaurant administrator menu management."
);

export default function AddLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
