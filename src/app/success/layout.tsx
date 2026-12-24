import { createNoIndexMetadata } from "@/utils/seo";

export const metadata = createNoIndexMetadata(
  "Order Confirmation",
  "Check the status of your Massimo payment and order."
);

export default function SuccessLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
