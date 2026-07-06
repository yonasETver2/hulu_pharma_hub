import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions, DefaultUser } from "next-auth";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";

export interface MyUser extends DefaultUser {
  id: string;
  user_type?: string;
  requires2FA?: boolean;
  tempUserId?: string;
}

export const authOptions: NextAuthOptions = {
  // ✅ Electron-safe cookie mode
  useSecureCookies: false,

  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
        userType: { label: "User Type", type: "text" },
        deviceId: { label: "Device ID", type: "text" },
        isVerified: { label: "Verified", type: "text" },
      },

      async authorize(credentials) {
        try {
          console.log("LOGIN ATTEMPT:", credentials);

          if (!credentials) {
            // console.log("NO CREDENTIALS");
            return null;
          }

          const email = credentials.email;
          const password = credentials.password;

          // 🔥 FIX: Electron-safe userType handling
          const userTypeRaw = (credentials.userType ?? "").toString().trim();
          const userType = userTypeRaw || "admin";

          const deviceId = credentials.deviceId || "desktop-app";
          const isVerified = credentials.isVerified || "false";

          // console.log("EMAIL:", email);
          // console.log("USERTYPE:", userType);

          // =========================
          // GET USER
          // =========================
          // console.log("STEP 1 - Before DB query");

          const results: any = await query("CALL checkUserMatchUser(?, ?)", [
            email,
            userType,
          ]);

          // console.log("STEP 2 - DB query completed");
          // console.log(results);

          // console.log("DB RESULTS:", results);

          const user = results?.[0]?.[0];

          // console.log("STEP 3 - User:", user);

          if (!user) {
            console.log("USER NOT FOUND");
            return null;
          }

          // console.log("FOUND USER:", user.user_name);

          // =========================
          // PASSWORD CHECK
          // =========================
          const isMatch = await bcrypt.compare(password, user.usr_password);

          // console.log("PASSWORD MATCH:", isMatch);

          if (!isMatch) {
            // console.log("WRONG PASSWORD");
            return null;
          }

          // =========================
          // DEVICE CHECK
          // =========================
          const knownDevice: any = await query(
            "SELECT * FROM user_devices WHERE user_id = ? AND device_id = ?",
            [user.sign_up_id, deviceId],
          );

          // console.log("KNOWN DEVICE:", knownDevice);

          const deviceRows =
            Array.isArray(knownDevice) && Array.isArray(knownDevice[0])
              ? knownDevice[0]
              : [];

          // =========================
          // REQUIRE 2FA
          // =========================
          if (deviceRows.length === 0 && isVerified !== "true") {
            // console.log("2FA REQUIRED");

            return {
              id: String(user.sign_up_id),
              requires2FA: true,
              tempUserId: String(user.sign_up_id),
              email: user.email_adress,
              name: user.user_name,
            } as MyUser;
          }

          // =========================
          // SUCCESS LOGIN
          // =========================
          // console.log("LOGIN SUCCESS");

          return {
            id: String(user.sign_up_id),
            name: user.user_name,
            email: user.email_adress,
            user_type: user.user_type,
          } as MyUser;
        } catch (error) {
          console.error("AUTHORIZE ERROR:", error);
          return null;
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.user_type = (user as MyUser).user_type;
        token.name = user.name;
        token.email = user.email;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.name = token.name;
        session.user.email = token.email;

        (session.user as MyUser).user_type = token.user_type as string;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
  },

  secret: "b2f3d835de9f7c3d9c81bf111da97036816a11df15af8156f5d5ce266f430d6c",
};
