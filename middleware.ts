import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "./lib/auth";

export async function middleware(req: NextRequest) {
  const session = await auth();
  const { pathname } = req.nextUrl;

  // Protect admin routes - only admins can access
  if (pathname.startsWith("/admin")) {
    if (!session || session.user?.role !== "admin") {
      return NextResponse.redirect(
        new URL("/auth/login?callbackUrl=/admin", req.url),
      );
    }
  }

  // Protect voter dashboard - only voters can access
  if (pathname.startsWith("/dashboard")) {
    if (!session || session.user?.role !== "voter") {
      return NextResponse.redirect(
        new URL("/auth/login?callbackUrl=/dashboard", req.url),
      );
    }
  }

  // Protect voting routes - authenticated users only
  if (pathname.startsWith("/elections") && pathname.includes("/vote")) {
    if (!session) {
      return NextResponse.redirect(
        new URL("/auth/login?callbackUrl=" + pathname, req.url),
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/elections/:path*/vote"],
};
