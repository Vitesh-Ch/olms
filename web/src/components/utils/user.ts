import { useSession } from "next-auth/react";

const {data : session} = useSession() ;

export const getUser = async() => {
    return session?.user;
} 