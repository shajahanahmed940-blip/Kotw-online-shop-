import { NextRequest, NextResponse } from "next/server";
export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };

export function middleware(req: NextRequest) {
  const { ADMIN_USER, ADMIN_PASSWORD } = process.env;
  const ok = ADMIN_PASSWORD && req.headers.get("authorization") === "Basic " + btoa(`${ADMIN_USER}:${ADMIN_PASSWORD}`);
  if (!ok) return new NextResponse("Login required", { status: 401, headers: { "WWW-Authenticate": "Basic" } });
  const origin = req.headers.get("origin"); // block cross-site form posts
  if (req.method !== "GET" && (!origin || new URL(origin).host !== req.headers.get("host")))
    return new NextResponse("Forbidden", { status: 403 });
  return NextResponse.next();
}
