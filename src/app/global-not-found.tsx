import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | Trẻ Bình Định",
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
            <a href="/">Trang chủ</a> · <a href="/en">English</a>
          </p>
        </main>
      </body>
    </html>
  );
}
