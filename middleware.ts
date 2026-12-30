import { NextResponse, type NextRequest } from "next/server";

const LANG_COOKIE = "zf_lang";

function isStagingHost(req: NextRequest): boolean {
  const raw = (req.headers.get("x-forwarded-host") || req.headers.get("host") || req.nextUrl.hostname || "").toLowerCase();
  const host = raw.split(",")[0]!.trim().split(":")[0]!;
  return host.endsWith(".vercel.app");
}

function applyRobots(res: NextResponse, req: NextRequest): NextResponse {
  if (isStagingHost(req)) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Never intercept admin, API, Next internals, or static files.
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/icon.png" ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return applyRobots(NextResponse.next(), req);
  }

  // Next.js re-invokes middleware after NextResponse.rewrite(). Preserve the Arabic
  // locale headers set during the /ar -> / rewrite so pass 2 does not reset them to "en".
  const prevLang = req.headers.get("x-zf-lang");
  const prevPath = req.headers.get("x-zf-path") ?? "";
  if (prevLang === "ar" && (prevPath === "/ar" || prevPath.startsWith("/ar/"))) {
    const reqHeaders = new Headers(req.headers);
    reqHeaders.set("x-zf-lang", "ar");
    reqHeaders.set("x-zf-path", prevPath);
    return applyRobots(NextResponse.next({ request: { headers: reqHeaders } }), req);
  }

  // Internal Arabic route prefix: /ar and /ar/... rewrite to the matching English route
  // while keeping the URL on the current domain and setting locale = "ar".
  if (pathname === "/ar" || pathname.startsWith("/ar/")) {
    const stripped = pathname === "/ar" ? "/" : pathname.slice(3) || "/";
    const url = req.nextUrl.clone();
    url.pathname = stripped;

    const reqHeaders = new Headers(req.headers);
    reqHeaders.set("x-zf-lang", "ar");
    reqHeaders.set("x-zf-path", pathname);

    const res = NextResponse.rewrite(url, { request: { headers: reqHeaders } });
    res.cookies.set(LANG_COOKIE, "ar", { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
    return applyRobots(res, req);
  }

  const reqHeaders = new Headers(req.headers);
  reqHeaders.set("x-zf-lang", "en");
  reqHeaders.set("x-zf-path", pathname);
  const res = NextResponse.next({ request: { headers: reqHeaders } });
  // Persist explicit English visits when coming from Arabic.
  if (req.cookies.get(LANG_COOKIE)?.value === "ar" && req.nextUrl.searchParams.get("lang") === "en") {
    res.cookies.set(LANG_COOKIE, "en", { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  }
  return applyRobots(res, req);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
