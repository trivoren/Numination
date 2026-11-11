import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

type Service = "chat" | "coder" | "docs" | "status";

const SERVICES: Record<string, Service> = {
  "chat.localhost": "chat",
  "coder.localhost": "coder",
  "docs.localhost": "docs",
  "status.localhost": "status",

  "chat.numination.app": "chat",
  "coder.numination.app": "coder",
  "docs.numination.app": "docs",
  "status.numination.app": "status",
};

const ROOT_HOSTS = new Set(["localhost", "numination.app"]);

const ROOT_ROUTES: Array<{ prefix: string; service: Service }> = [
  { prefix: "/coder", service: "coder" },
  { prefix: "/docs", service: "docs" },
  { prefix: "/status", service: "status" },
];

function getRequestHost(request: NextRequest) {
  return (
    request.headers.get("host") ||
    request.nextUrl.host
  )
    .toLowerCase()
    .replace(/:\d+$/, "");
}

function redirectToService(
  request: NextRequest,
  rootHost: string,
  service: Service,
  pathname: string
) {
  const url = request.nextUrl.clone();

  url.hostname = `${service}.${rootHost}`;
  url.pathname = pathname || "/";

  const response = NextResponse.redirect(url, 307);
  response.headers.set("x-numination-redirect", service);

  return response;
}

function rewriteToService(
  request: NextRequest,
  service: Service,
  destination: string
) {
  const url = request.nextUrl.clone();
  url.pathname = destination;

  const response = NextResponse.rewrite(url);
  response.headers.set("x-numination-service", service);

  return response;
}

export function proxy(request: NextRequest) {
  const hostname = getRequestHost(request);
  const pathname = request.nextUrl.pathname;

  // Recursos estáticos y API no deben cambiar de destino.
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/api/") ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.png"
  ) {
    return NextResponse.next();
  }

  // 1. Mantener las rutas principales en el mismo dominio. Solo se redirigen
  // servicios que siguen teniendo subdominio propio (Coder, Docs y Status).
  if (ROOT_HOSTS.has(hostname)) {
    const match = ROOT_ROUTES.find(
      (route) =>
        pathname === route.prefix ||
        pathname.startsWith(route.prefix + "/")
    );

    if (match) {
      const remainder = pathname.slice(match.prefix.length) || "/";
      return redirectToService(
        request,
        hostname,
        match.service,
        remainder
      );
    }

    return NextResponse.next();
  }

  // 2. Identificar el servicio por hostname.
  const service = SERVICES[hostname];
  if (!service) return NextResponse.next();

  let destination: string | null = null;

  switch (service) {
    case "chat":
      if (
        pathname === "/" ||
        pathname === "/chat" ||
        /^\/c\/[^/]+\/?$/.test(pathname)
      ) {
        destination = "/chat.html";
      } else if (pathname === "/auth/login") {
        destination = "/login.html";
      }
      break;

    case "coder":
      if (
        pathname === "/" ||
        pathname === "/coder" ||
        /^\/c\/[^/]+\/?$/.test(pathname)
      ) {
        destination = "/coder.html";
      }
      break;

    case "docs":
      if (pathname === "/") {
        destination = "/docs";
      } else if (pathname === "/docs") {
        destination = "/docs";
      } else if (!pathname.startsWith("/docs/")) {
        destination = `/docs${pathname}`;
      }
      break;

    case "status":
      if (pathname === "/") {
        destination = "/status";
      } else if (pathname === "/health") {
        destination = "/status/health";
      }
      break;
  }

  if (!destination) return NextResponse.next();

  return rewriteToService(request, service, destination);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|assets/).*)",
  ],
};
