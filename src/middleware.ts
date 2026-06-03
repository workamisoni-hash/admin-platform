import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") || "";
  const { pathname } = url;
  const isLoggedIn = !!req.auth;

  // Handle standard auth & admin routes
  if (pathname.startsWith("/login") || pathname.startsWith("/api/auth")) {
    if (isLoggedIn && pathname === "/login") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api") || pathname.startsWith("/site") || pathname.startsWith("/_next")) {
    return NextResponse.next();
  }

  // Get the base domain from env, fallback to localhost:3000
  const currentHost = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

  // Check if this is a custom domain or subdomain (not the root domain)
  if (hostname !== currentHost) {
    // Rewrite the request to the dynamic custom domain route
    // e.g. tenant1.localhost:3000 -> /domain/tenant1.localhost:3000/pathname
    return NextResponse.rewrite(new URL(`/domain/${hostname}${pathname === '/' ? '/home' : pathname}`, req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
