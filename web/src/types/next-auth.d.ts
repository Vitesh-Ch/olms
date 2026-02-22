import { Privilege } from "@/sharedinterfaces/auth/role.interface";
import NextAuth from "next-auth";
declare module "next-auth" {
  interface Session {
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    error?: string;
    user: {
      id: string;
      role: string;
      name: string;
      phoneNumber?: string;
      privileges?: Privilege[];
      username?: string;
      designation?: string[];
    };
    sessionCreatedAt?: number;
    lastLoginTime?: Date;
  }
  interface User {
    id: string;
    role: string;
    name: string;
    phoneNumber?: string;
    privileges?: Privilege[];
    username?: string;
    designation?: string[];
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    sessionCreatedAt?: number;
    lastLoginTime?: Date;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    name: string;
    phoneNumber?: string;
    privileges?: Privilege[];
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    error?: string;
    username?: string;
    designation?: string[];
    sessionCreatedAt?: number;
    lastLoginTime?: Date;
  }
}