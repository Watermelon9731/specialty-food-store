import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Script from "next/script";
import "../../globals.css";
import { Providers } from "@/components/providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LangProvider } from "@/components/layout/LangProvider";
import { ClientOverlays } from "@/components/layout/ClientOverlays";
import { BASE_OPEN_GRAPH } from "@/constants/seo";

const GA_MEASUREMENT_ID = "G-09RWKSY68P";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://trebinhdinh.com",
  ),
  title: {
    default: "Tre Ba Lien | Handmade Binh Dinh Tre Rom & Nem Cha",
    template: "%s | Tre Ba Lien",
  },
  description:
    "Handmade tre rom, nem cha and cha ram from a home kitchen in Quy Nhon, Binh Dinh. Naturally fermented in guava leaves, no borax, no preservatives. Delivered nationwide.",
  authors: [{ name: "Tre Ba Lien" }],
  creator: "Tre Ba Lien",
  publisher: "Tre Ba Lien",
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: { ...BASE_OPEN_GRAPH, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function EnRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} font-sans antialiased`}>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <Providers>
          <LangProvider lang="en">
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <ClientOverlays />
          </LangProvider>
        </Providers>
      </body>
    </html>
  );
}
