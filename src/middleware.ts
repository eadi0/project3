import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const isAdmin = req.nextauth.token?.role === "ADMIN";
    if (req.nextUrl.pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/?error=forbidden", req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: { authorized: ({ token }) => !!token },
    pages: { signIn: "/signin" },
  }
);

export const config = { matcher: ["/account/:path*", "/checkout/:path*", "/admin/:path*", "/order-confirmation/:path*"] };
