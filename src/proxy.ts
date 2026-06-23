import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/session";

const protectedRoutes = [
  "/dashboard",
  "/claims",
  "/payments",
  "/invoices",
  "/patients",
  "/reports",
  "/analytics",
  "/ai-assistant",
  "/denials",
  "/settings",
  "/admin"
];

export default async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isProtected = protectedRoutes.some((route) => path.startsWith(route));

  const cookie = request.cookies.get("session")?.value;
  const session = await decrypt(cookie);

  if (isProtected && !session) {
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }

  if ((path === "/login" || path === "/register") && session) {
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
