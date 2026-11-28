export const SITE_NAME = "Tré Bà Liên";

// Site-wide OG defaults. No title/description/url here: those are per page,
// and anything set in the layout leaks into every page that doesn't override it.
export const BASE_OPEN_GRAPH = {
  siteName: SITE_NAME,
  locale: "vi_VN",
  images: [
    {
      url: "/og-image.jpg",
      width: 1200,
      height: 630,
      alt: "Tré Bà Liên - Đặc sản Bình Định",
    },
  ],
};

// The root title template already appends the brand; strip it if CMS data repeats it.
export const stripBrandSuffix = (title: string) =>
  title.replace(/\s*\|\s*Tré Bà Liên\s*$/i, "").trim();
