import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const HOST_PREFIXES: Record<string, string> = {
  "numination.app": "/",
  "chat.numination.app": "/chat",
  "docs.numination.app": "/docs",
  "status.numination.app": "/status",
  // Desarrollo
  localhost: "/",
  "chat.localhost": "/chat",
  "docs.localhost": "/docs",
  "status.localhost": "/status",
};

const INTERNAL_PREFIXES = ["/chat", "/coder", "/docs", "/status", "/auth"];

function resolveHost(request: NextRequest): string | null {
  const hostHeader = request.headers.get("host");
  if (!hostHeader) {
    return null;
  }
  return hostHeader.split(":")[0].trim().toLowerCase();
}

function isInternalRoute(pathname: string): boolean {
  return INTERNAL_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function proxy(request: NextRequest) {
  const host = resolveHost(request);
  if (host === null) {
    return NextResponse.next();
  }

  const prefix = HOST_PREFIXES[host];
  if (prefix === undefined || prefix === "/") {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  if (isInternalRoute(pathname)) {
    return NextResponse.next();
  }

  const target = pathname === "/" ? prefix : `${prefix}${pathname}`;
  return NextResponse.rewrite(new URL(target, request.url));
}

export const config = {
  matcher: ["/((?!_next|favicon\\.ico|robots\\.txt|sitemap\\.xml|assets/|api/).*)"],
};