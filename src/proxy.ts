import { clerkMiddleware } from "@clerk/nextjs/server";
import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server";

const clerkHandler = clerkMiddleware();

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.CLERK_SECRET_KEY,
  );

  if (configured === false) {
    const protectedPaths = [
      "/jobs",
      "/cv-studio",
      "/applications",
      "/profile",
      "/account",
      "/job-tracking",
    ];
    if (
      protectedPaths.some(
        (path) =>
          request.nextUrl.pathname === path ||
          request.nextUrl.pathname.startsWith(path + "/"),
      )
    ) {
      const setupUrl = new URL("/", request.url);
      setupUrl.searchParams.set("auth", "setup");
      return NextResponse.redirect(setupUrl);
    }
    return NextResponse.next();
  }

  return clerkHandler(request, event);
}

export const config = {
  matcher: [
    "/",
    "/jobs/:path*",
    "/cv-studio/:path*",
    "/applications/:path*",
    "/profile/:path*",
    "/account/:path*",
    "/api/profile/:path*",
    "/api/applications/:path*",
    "/api/jobs/:path*",
    "/job-tracking/:path*",
    "/api/cv-studio/:path*",
  ],
};
