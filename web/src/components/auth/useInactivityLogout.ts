import { useEffect } from "react";
import { setupInactivityLogout } from "./inactivityLogout";
import { signOut } from "next-auth/react";
import { logout } from "@/actions/logout/logout";

const INACTIVITY_TIMEOUT = 30 * 60 * 1000;

export const useInactivityLogout = (session: any) => {
  useEffect(() => {
    if (!session?.accessToken) {
      return;
    }
    checkImmediateInactivity(session);
    const cleanup = setupInactivityLogout(session);
    return cleanup;
  }, [session?.accessToken]);
};

export const checkImmediateInactivity = async (session: any) => {
  if (typeof window === "undefined") {
    return;
  }
  const lastActivityString = localStorage.getItem("lastActivityTime");
  const lastActivity = lastActivityString ? parseInt(lastActivityString, 10) : null;

  if (lastActivity && Date.now() - lastActivity >= INACTIVITY_TIMEOUT) {
    localStorage.removeItem("lastActivityTime");
    localStorage.removeItem("callbackUrl");
    await logout(session?.accessToken as string);
    signOut({ callbackUrl: "/auth/login" });
  }
};