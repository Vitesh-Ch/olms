"use client";
import '../lib/polyFill'; // Must be first!
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import Spinner from "@/components/ui/spinner";
import { Privilege, Role } from "@/sharedinterfaces/auth/role.interface";

const Home = () => {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "loading") return;

    if (session?.user) {
      console.log("sessions.user", session);
      switch (session.user.role) {
        case Role.APPLICANT:
          router.push("/applicant/home");
          break;
        case Role.STAFF:
          router.push("/staff/dashboard");
          break;
        case Role.ADMIN:
          const privilegePath = session.user.privileges;
          if (session.user.privileges?.includes(Privilege.SUPER)) {
            router.push(`/admin/dashboard`);
          } else {
            router.push(`/legacy-data}`);
          }
          break;
        default:
          router.push("/auth/login");
      }
    } else {
      router.push("/auth/login");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return <Spinner />;
  }

  return null;
};

export default Home;
