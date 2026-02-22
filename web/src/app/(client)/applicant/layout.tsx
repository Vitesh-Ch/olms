"use client";

import "@/app/globals.css";
import AuthSessionProvider from "@/components/auth/auth-provider";
import { useInactivityLogout } from "@/components/auth/useInactivityLogout";
import NavBar from "@/components/shared/nav-bar";
import DashboardNavbar from "@/components/shared/dashboardNavbar";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const {data: session} = useSession();
  const pathname = usePathname();
  const entireHide = pathname.startsWith("/applicant/qrCode")
  const hideNav = pathname.startsWith("/applicant/pesticides/applicant-form/manufacturing/qrCode") || pathname.startsWith("/applicant/home") || pathname.startsWith("/applicant/my-licence");
  useInactivityLogout(session);
  return (
    <div className="relative min-h-screen w-full">
      <AuthSessionProvider>
        <div className="min-h-screen flex flex-col ">
        {!entireHide && (
            <>
              {!hideNav && <NavBar />}
              {hideNav && <DashboardNavbar />}
            </>
          )}
          <div className="bottom-0 w-full h-1/4 bg-[url(/api/image?name=farmerBackground.png)] bg-auto bg-no-repeat    bg-bottom flex-grow">
            {children}
          </div>

          <footer className="relative z-10 h-[60px] bg-[#2F4859] opacity-100 text-white flex items-center justify-center">
            © 2025 Department of Agriculture, Government of Andhra Pradesh. All
            rights reserved. |{" "}
            <Link href="/terms-conditions">
              <span className="ml-2 text-[#4BBA5C] hover:underline">Terms & conditions</span>
            </Link>
          </footer>
        </div>
      </AuthSessionProvider>
    </div>
  );
}
