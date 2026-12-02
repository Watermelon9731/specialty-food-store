import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Script from "next/script";
import "../globals.css";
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
    default: "Tré Bà Liên | Đặc sản Tré Rơm & Chả Nem Bình Định Chính Gốc",
    template: "%s | Tré Bà Liên",
  },
  description:
    "Thưởng thức tinh hoa ẩm thực Xứ Nẫu với Tré rơm Bình Định làm thủ công. Nguyên liệu tươi sạch, lên men tự nhiên bằng lá ổi, không hàn the, không chất bảo quản. Giao hàng toàn quốc.",
  keywords: [
    "Tré Bình Định",
    "Tré rơm",
    "Tré Bà Liên",
    "đặc sản Bình Định",
    "nem chả Bình Định",
    "chả ram tôm đất",
    "tré trộn",
    "mực khô",
    "hải sản Quy Nhơn",
    "đặc sản Xứ Nẫu",
  ],
  authors: [{ name: "Tré Bà Liên" }],
  creator: "Tré Bà Liên",
  publisher: "Tré Bà Liên",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  // Per-page title/description/url come from each page; scrapers fall back to
  // <title>/<meta description>, and X falls back to og:* when twitter:* is absent.
  openGraph: { ...BASE_OPEN_GRAPH, type: "website" },
  twitter: {
    card: "summary_large_image",
  },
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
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
          <LangProvider lang="vi">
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
