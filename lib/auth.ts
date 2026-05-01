import { loginSchema } from "@/schema";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "./prisma";

export const runtime = "nodejs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),

  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = loginSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;
        const configuredAdminEmail =
          process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const configuredAdminPassword = process.env.ADMIN_PASSWORD;

        if (
          configuredAdminEmail &&
          configuredAdminPassword &&
          email.trim().toLowerCase() === configuredAdminEmail
        ) {
          if (password !== configuredAdminPassword) {
            return null;
          }

          const adminPasswordHash = await bcrypt.hash(
            configuredAdminPassword,
            10,
          );

          const adminUser = await prisma.user.upsert({
            where: { email: configuredAdminEmail },
            update: {
              name: "Admin User",
              password: adminPasswordHash,
              role: "admin",
            },
            create: {
              name: "Admin User",
              email: configuredAdminEmail,
              password: adminPasswordHash,
              role: "admin",
            },
          });

          return {
            id: adminUser.id,
            name: adminUser.name,
            email: adminUser.email,
            role: adminUser.role,
          };
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.password) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],

  secret: process.env.AUTH_SECRET || "default_secret_key",

  pages: {
    signIn: "/auth/login",
  },

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // If there's a callbackUrl in the URL, use it
      if (url.startsWith(baseUrl)) {
        return url;
      }
      // If it's a relative URL, prepend baseUrl
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }
      // Default to home page
      return baseUrl;
    },
  },
});
