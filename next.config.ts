import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-host trên Oracle VM: build ra .next/standalone (server.js + node_modules tối thiểu)
  output: "standalone",
  experimental: { globalNotFound: true },
  async redirects() {
    return [
      { source: "/products", destination: "/san-pham", permanent: true },
      {
        source: "/products/:slug",
        destination: "/san-pham/:slug",
        permanent: true,
      },
      { source: "/categories", destination: "/danh-muc", permanent: true },
      { source: "/about", destination: "/gioi-thieu", permanent: true },
      { source: "/contact", destination: "/lien-he", permanent: true },
      { source: "/terms", destination: "/dieu-khoan", permanent: true },
      {
        source: "/privacy",
        destination: "/chinh-sach-bao-mat",
        permanent: true,
      },
      { source: "/blog", destination: "/tin-tuc", permanent: true },
      { source: "/blog/:slug", destination: "/tin-tuc/:slug", permanent: true },
    ];
  },
  async rewrites() {
    // admin.<domain>/x → route nội bộ /admin/x (T-019). Ở đây chứ không ở middleware:
    // NextResponse.rewrite bị coi là rewrite ngoài khi HOSTNAME=127.0.0.1 (proxy → 500).
    // beforeFiles để "/" thắng trang chủ; bỏ api, _next, /admin* (middleware redirect) và file có dấu chấm.
    const adminHost = [{ type: "host" as const, value: "admin\\..+" }];
    const beforeFiles = [
      { source: "/", has: adminHost, destination: "/admin" },
      {
        source: "/:path((?!api/|_next/|admin(?:/|$))[^.]+)",
        has: adminHost,
        destination: "/admin/:path",
      },
    ];
    const afterFiles = [
      { source: "/san-pham", destination: "/products" },
      { source: "/san-pham/:slug", destination: "/products/:slug" },
      { source: "/danh-muc", destination: "/categories" },
      { source: "/gioi-thieu", destination: "/about" },
      { source: "/lien-he", destination: "/contact" },
      { source: "/dieu-khoan", destination: "/terms" },
      { source: "/chinh-sach-bao-mat", destination: "/privacy" },
      { source: "/tin-tuc", destination: "/blog" },
      { source: "/tin-tuc/:slug", destination: "/blog/:slug" },
    ];
    return { beforeFiles, afterFiles };
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "oepinbezzuykjqxxdrzn.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
