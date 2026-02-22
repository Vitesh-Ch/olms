import { logout } from "@/actions/logout/logout";
import { signOut } from "next-auth/react";

const INACTIVITY_TIMEOUT = 30 * 60 * 1000;
let lastActivityTime = Date.now();

const updateActivityTime = () => {
  lastActivityTime = Date.now();
  localStorage.setItem("lastActivityTime", lastActivityTime.toString());
};

const checkInactivity = async (session: any) => {
  const currentTime = Date.now();
  const storedTimeRaw = localStorage.getItem("lastActivityTime");
  if (!storedTimeRaw) {
    return;
  }
  const storedTime = parseInt(storedTimeRaw, 10);
  const timeDiff = currentTime - storedTime;

  if (timeDiff >= INACTIVITY_TIMEOUT) {
    localStorage.removeItem("lastActivityTime");
    localStorage.removeItem("callbackUrl");
    await logout(session?.accessToken);
    signOut({ callbackUrl: "/auth/login" });
  } else {
    // console.log("User still active");
  }
};

const handleVisibilityChange = (session: any) => {
  if (document.visibilityState === "visible") {
    updateActivityTime();
    checkInactivity(session);
  }
};

const handleBeforeUnload = () => {
  localStorage.setItem("lastActivityTime", Date.now().toString());
};

export const setupInactivityLogout = (session: any) => {
  updateActivityTime();

  window.addEventListener("click", updateActivityTime);
  window.addEventListener("mousemove", updateActivityTime);
  window.addEventListener("scroll", updateActivityTime);
  document.addEventListener("visibilitychange", () => handleVisibilityChange(session));
  window.addEventListener("beforeunload", handleBeforeUnload);

  const intervalId = setInterval(() => checkInactivity(session), 5000);

  return () => {
    window.removeEventListener("click", updateActivityTime);
    window.removeEventListener("mousemove", updateActivityTime);
    window.removeEventListener("scroll", updateActivityTime);
    document.removeEventListener("visibilitychange", () => handleVisibilityChange(session));
    window.removeEventListener("beforeunload", handleBeforeUnload);
    clearInterval(intervalId);
  };
};