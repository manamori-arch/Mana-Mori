import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionJwtEdge } from "@/lib/auth/jwt-middleware";

const COOKIE = "convo_session";

export async function middleware(req: NextRequest) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE)?.value;
  const loginUrl = new URL("/login", req.url);
  loginUrl.searchParams.set("from", req.nextUrl.pathname);

  if (!token) {
    return NextResponse.redirect(loginUrl);
  }

  const ok = await verifySessionJwtEdge(token, secret);
  if (!ok) {
    const res = NextResponse.redirect(loginUrl);
    res.cookies.delete(COOKIE);
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/profile", "/speaker-search", "/results/:path*"],
};
