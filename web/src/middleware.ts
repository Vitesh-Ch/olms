import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { Privilege, Role } from "@/sharedinterfaces/auth/role.interface";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req });
  const pathname = req.nextUrl.pathname;
  const applicantPaths = ["/applicant"];
  const staffPaths = ["/staff", "/legacy-data"];
  const adminPaths = ["/admin"];
  const legacyDataPath = "/legacy-data";
  const legacySeedsPath = "/legacy-data/legacy-seeds";
  const legacyPesticidesPath = ["/legacy-data/legacy-pesticides", "/legacy-data/legacy-staff"];
  const legacyFertilizersPath = "/legacy-data/legacy-fertilizers";

  const publicPaths = ["/auth/login", "/auth/register", "/license/qrCode"];
  if (!token && publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  if (!token) {
    // If no token, redirect to login with the original URL as callbackUrl
    if (pathname.startsWith("/applicant/qrCode")) {
      // Extract applicant ID from the path
      const parts = pathname.split("/");
      const id = parts[parts.length - 1];
      const redirectUrl = `${process.env.NEXTAUTH_URL}/license/qrCode/${id}`;
      return NextResponse.redirect(redirectUrl);
    }
    const loginUrl = new URL("/auth/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  // Role-based redirection for authenticated users
  if (
    token.role === Role.APPLICANT &&
    !applicantPaths.some((path) => pathname.startsWith(path))
  ) {
    return NextResponse.redirect(new URL("/applicant/home", req.url));
  }

  if (token.role === Role.STAFF) {
    if (staffPaths.some((path) => pathname.startsWith(path))) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/staff/dashboard", req.url));
  }

  if (token.role === Role.ADMIN) {
    if (
      adminPaths.some((path) => pathname.startsWith(path)) ||
      pathname === legacyDataPath
    ) {
      return NextResponse.next();
    }

    if (pathname.startsWith(legacySeedsPath)) {
      if (!token.privileges?.includes(Privilege.SEEDS_LEGACY)) {
        return NextResponse.redirect(new URL("/admin/dashboard", req.url));
      }
    } else if (legacyPesticidesPath.some((path) => pathname.startsWith(path))) {
      if (!token.privileges?.includes(Privilege.PESTICIDES_LEGACY)) {
        return NextResponse.redirect(new URL("/admin/dashboard", req.url));
      }
    } else if (pathname.startsWith(legacyFertilizersPath)) {
      if (!token.privileges?.includes(Privilege.FERTILIZERS_LEGACY)) {
        return NextResponse.redirect(new URL("/admin/dashboard", req.url));
      }
    } else {
      return NextResponse.redirect(new URL("/admin/dashboard", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/auth/:path*", "/applicant/:path*", "/staff/:path*", "/admin/:path*", "/legacy-data/:path*", "/manufacturing/:path*",],
};
