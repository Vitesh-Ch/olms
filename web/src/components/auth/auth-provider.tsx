"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useEffect } from "react";

const AuthSessionProvider = ({ children }: { children: React.ReactNode }) => {
    const { data: session, status } = useSession();

    useEffect(() => {
        if (status === "loading") return;

        if (!session) {
            redirect('/auth/login');
        }
    }, [session, status]);

    if (!session) {
        return null;
    }
    return <>{children}</>;
};

export default AuthSessionProvider;
