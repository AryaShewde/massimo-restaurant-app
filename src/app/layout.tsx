import Notification from "@/components/Notification";
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AuthProvider from "@/components/AuthProvider";
import QueryProvider from "@/components/QueryProvider";
import { ToastContainer } from "react-toastify";
import { siteUrl } from "@/utils/site-url";
import 'react-toastify/dist/ReactToastify.css';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Massimo | Italian Restaurant & Takeaway",
    template: "%s | Massimo",
  },
  description:
    "Massimo is an Italian-inspired restaurant and takeaway with burgers, pasta, and pizza. Browse dish details and prices, explore the menu, and order online.",
  applicationName: "Massimo",
  verification: {
    google: "1lO_L04aPVwvuEch8j66Il0KUDJINu_pSLu1loCExac",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Massimo",
    title: "Massimo | Italian Restaurant & Takeaway",
    description:
      "Massimo is an Italian-inspired restaurant and takeaway with burgers, pasta, and pizza. Browse dish details and prices, explore the menu, and order online.",
    url: siteUrl,
    images: [
      {
        url: "/slide1.png",
        alt: "Italian dining at Massimo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Massimo | Italian Restaurant & Takeaway",
    description:
      "Massimo is an Italian-inspired restaurant and takeaway with burgers, pasta, and pizza. Browse dish details and prices, explore the menu, and order online.",
    images: ["/slide1.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <QueryProvider>
            <div className="site-frame">
              <Notification />
              <Navbar />
              <main className="site-main">{children}</main>
              <Footer />
              <ToastContainer position="bottom-right" theme="dark" autoClose={3000}/>
            </div>
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
