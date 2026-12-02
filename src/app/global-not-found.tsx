import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | Tré Bà Liên",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="vi">
      <body>
        <main style={{ padding: "4rem 1rem", textAlign: "center" }}>
          <h1>404</h1>
          <p>Không tìm thấy trang / Page not found.</p>
          <p>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- crossing root layouts needs a full reload */}
            <a href="/">Trang chủ</a> · <a href="/en">English</a>
          </p>
        </main>
      </body>
    </html>
  );
}
