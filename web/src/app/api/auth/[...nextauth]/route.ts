import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { verifyApplicantForLogin } from "@/actions/applicant/login";
import { verifyStaffForLogin } from "@/actions/staff/login";
import { verifyAdminForLogin } from "@/actions/admin/login";
import { jwtDecode } from "jwt-decode";
import { Privilege, Role } from "@/sharedinterfaces/auth/role.interface";
import { LoginType } from "@/sharedinterfaces/staff/staff.interface";
import  {scheduleLicenseRemainderJob } from "../../../../actions/cronJobSchedule/cronJobAction"
import { refreshAccessToken } from "@/actions/token/refreshAccessToken";

export const authOptions: NextAuthOptions = {
  providers: [
    // Applicant OTP-based login
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        phoneNumber: { label: "Phone Number", type: "text" },
        otp: { label: "OTP", type: "text" },
        isLoginStr: { label: "Is Login", type: "text" },
      },
      async authorize(credentials) {
        try {
          const { phoneNumber, otp, isLoginStr } = credentials || {};
          if (!phoneNumber || !otp) {
            throw new Error("Phone number and OTP are required.");
          }
          const isLoginBool = isLoginStr === 'true';
          const tokens = await verifyApplicantForLogin(phoneNumber, otp, isLoginBool);
          if (!tokens) {
            throw new Error("Invalid login credentials.");
          }

          const decodedToken = jwtDecode<{ exp: number }>(tokens.accessToken);
          return {
            id: tokens.userId,
            role: tokens.role,
            name: tokens.fullName,
            phoneNumber,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            accessTokenExpires: decodedToken.exp * 1000,
            sessionCreatedAt: Date.now(),
            lastLoginTime: tokens.lastLoginTime
          };
        } catch (error) {
          throw new Error(
            error instanceof Error ? error.message : "An unknown error occurred."
          );
        }
      },
    }),

    // Staff OTP-based login
    CredentialsProvider({
      id: "staff-credentials",
      name: "Staff Credentials OTP",
      credentials: {
        phoneNumber: { label: "Phone Number", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        try {
          const { phoneNumber, otp } = credentials || {};
          if (!phoneNumber || !otp) {
            throw new Error("Phone number and OTP are required.");
          }

          const tokens = await verifyStaffForLogin(phoneNumber, otp, LoginType.OTP);
          if (!tokens) throw new Error("Invalid login credentials.");

          const decodedToken = jwtDecode<{ exp: number }>(tokens.accessToken);
          return {
            id: tokens.userId,
            role: Role.STAFF,
            name: tokens.fullName,
            phoneNumber,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            privileges: tokens.privileges as Privilege[] | undefined,
            accessTokenExpires: decodedToken.exp * 1000,
            username: tokens.username,
            designation: tokens.designation,
            sessionCreatedAt: Date.now(),
            lastLoginTime: tokens.lastLoginTime
          };
        } catch (error) {
          throw new Error(
            error instanceof Error ? error.message : "An unknown error occurred."
          );
        }
      },
    }),

    // Staff Username/Password-based login
    CredentialsProvider({
      id: "staff-username-credentials",
      name: "Staff Username Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
        recaptchaToken: { label: "recaptchaToken", type: "text" },
      },
      async authorize(credentials) {
        try {
          const { username, password, recaptchaToken } = credentials || {};
          if (!username || !password || !recaptchaToken) {
            throw new Error("Username and password are required.");
          }
          const tokens = await verifyStaffForLogin(
            username,
            password,
            LoginType.USERNAME_PASSWORD,
            recaptchaToken
          );
          console.log('Tokens from staff username/password login:', tokens);
          if (!tokens) throw new Error("Invalid login credentials.");
          const decodedToken = jwtDecode<{ exp: number }>(tokens.accessToken);
          return {
            id: tokens.userId,
            role: Role.STAFF,
            name: tokens.fullName,
            privileges: tokens.privileges as Privilege[] | undefined,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            accessTokenExpires: decodedToken.exp * 1000,
            username: tokens.username,
            designation: tokens.designation,
            sessionCreatedAt: Date.now(),
            lastLoginTime: tokens.lastLoginTime
          };
        } catch (error) {
          throw new Error(
            error instanceof Error ? error.message : "An unknown error occurred."
          );
        }
      },
    }),

    // Admin Username/Password-based login
    CredentialsProvider({
      id: "admin-credentials",
      name: "Admin Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
        recaptchaToken: { label: "recaptchaToken", type: "text" },
      },
      async authorize(credentials) {
        try {
          const { username, password, recaptchaToken } = credentials || {};
          if (!username || !password || !recaptchaToken) {
            throw new Error("Username and password are required.");
          }

          const tokens = await verifyAdminForLogin(username, password, recaptchaToken);
          if (!tokens) throw new Error("Invalid login credentials.");

          const decodedToken = jwtDecode<{ exp: number }>(tokens.accessToken);
          return {
            id: tokens.userId,
            role: tokens.role,
            name: tokens.fullName,
            privileges: tokens.privileges as Privilege[] | undefined,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            accessTokenExpires: decodedToken.exp * 1000,
            username: tokens.username,
            designation: tokens.designation,
            sessionCreatedAt: Date.now(),
            lastLoginTime: tokens.lastLoginTime

          };
        } catch (error) {
          throw new Error(
            error instanceof Error ? error.message : "An unknown error occurred."
          );
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },

  callbacks: {

    jwt: async ({ token, user }) => {
      // Initial sign-in: store user details in token
      if (user) {
        console.log('User at sign-in:', user);
        return {
          id: user.id,
          role: user.role,
          name: user.name,
          phoneNumber: user.phoneNumber,
          privileges: user.privileges,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          accessTokenExpires: user.accessTokenExpires,
          username: user.username,
          designation: user.designation,
          sessionCreatedAt: user.sessionCreatedAt,
          lastLoginTime: user.lastLoginTime
        };
      }

      const bufferTime = 3 * 60 * 1000;
      if (token.accessTokenExpires && Date.now() > token.accessTokenExpires - bufferTime) {
        const refreshedToken = await refreshAccessToken(token.refreshToken);
        const decodedRefreshedToken = jwtDecode<{
          exp: number;
          error?: string;
          refreshToken?: string;
        }>(refreshedToken);
        if (decodedRefreshedToken.error) {
          return { ...token, error: decodedRefreshedToken.error };
        }
        return {
          ...token,
          accessToken: refreshedToken,
          refreshToken: decodedRefreshedToken.refreshToken || token.refreshToken,
          accessTokenExpires: decodedRefreshedToken.exp * 1000,
          error: undefined,
        };
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (token.error === "SessionExpired" || token.error === "AccessTokenExpired") {
        return {
          ...session,
          error: token.error,
          user: {
            id: "",
            role: undefined,
            name: "",
          },
        };
      }

      // Attach user details to session
      session.user = {
        id: token.id,
        role: token.role,
        name: token.name,
        phoneNumber: token.phoneNumber,
        privileges: token.privileges,
        designation: token.designation,
        username: token.username,
      };
      session.accessToken = token.accessToken;
      session.refreshToken = token.refreshToken;
      session.accessTokenExpires = token.accessTokenExpires;
      session.lastLoginTime = token.lastLoginTime
      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

await scheduleLicenseRemainderJob();
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };