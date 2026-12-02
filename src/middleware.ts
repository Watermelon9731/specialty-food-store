import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PATH } from "@/constants/path";
import { TOKEN } from "@/constants/token";

const BLOG_RATE_WINDOW_MS = 60_000;
const BLOG_RATE_MAX_REQUESTS = 120;
const BLOG_BURST_WINDOW_MS = 10_000;
const BLOG_BURST_MAX_REQUESTS = 60; // khớp Cloudflare rule (60/10s); 1 lượt load /tin-tuc ≈ 8 req do Link prefetch
const BLOG_BLOCK_MS = 60_000;
const BLOG_CACHE_HEADER = "public, s-maxage=300, stale-while-revalidate=3600";
const RATE_LIMIT_TTL_MS = 10 * 60_000;
const RATE_LIMIT_MAX_ENTRIES = 5_000;
const TRUSTED_CRAWLER_PATTERN =
  /(googlebot|bingbot|duckduckbot|yandexbot|baiduspider|slurp|applebot)/i;

type BlogRateLimitState = {
  windowStart: number;
  requestCount: number;
  burstStart: number;
  burstCount: number;
  blockedUntil: number;
  lastSeen: number;
};

const rateLimitGlobal = globalThis as typeof globalThis & {
  __blogRateLimiter?: Map<string, BlogRateLimitState>;
};

const blogRateLimiter =
  rateLimitGlobal.__blogRateLimiter ?? new Map<string, BlogRateLimitState>();

if (!rateLimitGlobal.__blogRateLimiter) {
  rateLimitGlobal.__blogRateLimiter = blogRateLimiter;
}

function isBlogPath(pathname: string) {
  return (
    pathname === PATH.BLOG.ALL ||
    pathname.startsWith(`${PATH.BLOG.ALL}/`) ||
    pathname === "/blog" ||
    pathname.startsWith("/blog/") ||
    pathname === "/en/blog" ||
    pathname.startsWith("/en/blog/")
  );
}

function getClientFingerprint(req: NextRequest) {
  const forwardedFor = req.headers.get("x-forwarded-for");
  const ipFromForwarded = forwardedFor?.split(",")[0]?.trim();
  const ip = ipFromForwarded || req.headers.get("x-real-ip") || "unknown-ip";
  const userAgent = (req.headers.get("user-agent") || "unknown-ua")
    .toLowerCase()
    .slice(0, 120);
  return `${ip}:${userAgent}`;
}

function pruneRateLimiter(now: number) {
  for (const [fingerprint, state] of blogRateLimiter) {
    if (now - state.lastSeen > RATE_LIMIT_TTL_MS) {
      blogRateLimiter.delete(fingerprint);
    }
  }

  if (blogRateLimiter.size <= RATE_LIMIT_MAX_ENTRIES) {
    return;
  }

  let overflow = blogRateLimiter.size - RATE_LIMIT_MAX_ENTRIES;
  for (const key of blogRateLimiter.keys()) {
    blogRateLimiter.delete(key);
    overflow -= 1;
    if (overflow <= 0) {
      break;
    }
  }
}

function evaluateBlogRateLimit(fingerprint: string, now: number) {
  const state = blogRateLimiter.get(fingerprint) ?? {
    windowStart: now,
    requestCount: 0,
    burstStart: now,
    burstCount: 0,
    blockedUntil: 0,
    lastSeen: now,
  };

  if (state.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((state.blockedUntil - now) / 1000),
      remaining: 0,
    };
  }

  if (now - state.windowStart >= BLOG_RATE_WINDOW_MS) {
    state.windowStart = now;
    state.requestCount = 0;
  }

  if (now - state.burstStart >= BLOG_BURST_WINDOW_MS) {
    state.burstStart = now;
    state.burstCount = 0;
  }

  state.requestCount += 1;
  state.burstCount += 1;
  state.lastSeen = now;

  if (
    state.requestCount > BLOG_RATE_MAX_REQUESTS ||
    state.burstCount > BLOG_BURST_MAX_REQUESTS
  ) {
    state.blockedUntil = now + BLOG_BLOCK_MS;
    blogRateLimiter.set(fingerprint, state);

    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(BLOG_BLOCK_MS / 1000),
      remaining: 0,
    };
  }

  blogRateLimiter.set(fingerprint, state);

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(BLOG_RATE_MAX_REQUESTS - state.requestCount, 0),
  };
}

const ADMIN_HOST_PREFIX = "admin.";
const ADMIN_ROUTE = "/admin";

// Ghi dữ liệu admin: mọi /api/admin/* và các method ghi của products/categories.
function isAdminApi(req: NextRequest, pathname: string) {
  if (pathname === "/api/admin" || pathname.startsWith("/api/admin/")) {
    return true;
  }
  const isWrite = req.method !== "GET" && req.method !== "HEAD";
  return (
    isWrite && (pathname === "/api/products" || pathname === "/api/categories")
  );
}

async function hasAdminSession(token: string | undefined) {
  if (!token) return false;
  const payload = await verifyToken(token); // null khi token sai/hết hạn
  return Boolean(payload?.admin);
}

export async function middleware(req: NextRequest) {
  const adminToken = req.cookies.get(TOKEN.ADMIN)?.value;

  const url = req.nextUrl.clone();
  const { pathname, search } = url;
  const host = req.headers.get("host") ?? url.host;
  const proto =
    req.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const isAdminHost = host.startsWith(ADMIN_HOST_PREFIX);
  // Trang admin nằm ở src/app/admin (route nội bộ /admin/*), URL public là admin.<domain>/*.
  const isAdminRoute =
    pathname === ADMIN_ROUTE || pathname.startsWith(`${ADMIN_ROUTE}/`);
  const isPublicBlogPath = isBlogPath(pathname);

  if (isAdminApi(req, pathname)) {
    if (!(await hasAdminSession(adminToken))) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // URL cũ có /admin (domain chính hoặc host admin) → admin.<domain> không prefix (T-019).
  if (isAdminRoute) {
    const adminHost = isAdminHost ? host : `${ADMIN_HOST_PREFIX}${host}`;
    const cleanPath = pathname.slice(ADMIN_ROUTE.length) || "/";
    return NextResponse.redirect(`${proto}://${adminHost}${cleanPath}${search}`);
  }

  if (isAdminHost) {
    // Cookie _at là host-only của host admin.
    const isAuthed = await hasAdminSession(adminToken);
    const isLoginPath = pathname === PATH.ADMIN.LOGIN;

    if (!isLoginPath && !isAuthed) {
      url.pathname = PATH.ADMIN.LOGIN;
      return NextResponse.redirect(url);
    }

    if (isLoginPath && isAuthed) {
      url.pathname = PATH.ADMIN.DASHBOARD;
      return NextResponse.redirect(url);
    }

    // Rewrite sang /admin/* nằm ở next.config.ts (beforeFiles), không ở đây.
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  if (
    isPublicBlogPath &&
    (req.method === "GET" || req.method === "HEAD") &&
    !TRUSTED_CRAWLER_PATTERN.test(req.headers.get("user-agent") || "")
  ) {
    const now = Date.now();
    pruneRateLimiter(now);

    const fingerprint = getClientFingerprint(req);
    const result = evaluateBlogRateLimit(fingerprint, now);

    if (!result.allowed) {
      return new NextResponse(
        "Bạn đang truy cập quá nhanh, hãy chậm lại và thử lại sau ít phút.",
        {
          status: 429,
          headers: {
            "Retry-After": String(result.retryAfterSeconds),
            "Cache-Control": "public, max-age=0, must-revalidate",
            "Content-Type": "text/plain; charset=utf-8",
          },
        },
      );
    }

    const response = NextResponse.next();
    response.headers.set("Cache-Control", BLOG_CACHE_HEADER);
    response.headers.set("X-RateLimit-Limit", String(BLOG_RATE_MAX_REQUESTS));
    response.headers.set("X-RateLimit-Remaining", String(result.remaining));
    return response;
  }

  if (isPublicBlogPath) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", BLOG_CACHE_HEADER);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  // Mọi page + API (host admin cần auth mọi path); bỏ asset tĩnh.
  matcher: ["/((?!_next/|.*\\..*).*)"],
};
